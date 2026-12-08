import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const isV10Static = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32', 'Run this Windows acceptance fixture locally.');
await access(chrome);
assert.ok(screenshots, 'Set MANTLE_TEST_SCREENSHOTS.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(screenshots, { recursive: true });

const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Accordion,AccordionTab} from '@mantle-ui/react/accordion';
import {Button} from '@mantle-ui/react/button';
IMPORT_PRESET
const theme=PRESET, themeConfig=theme;
// This fixture intentionally tests the component's real motion, not the helper's visual capture reset.
for(const sheet of document.head.querySelectorAll('style')) {
 if(sheet.textContent==='*, *::before, *::after {transition:none!important;}') sheet.remove();
}
const styles=document.createElement('style');
styles.textContent='html,body{margin:0} #scene{font:16px system-ui;max-width:740px;padding:20px;margin:auto} #scene button[id]{appearance:none;font:14px system-ui;color:#222;background:#eee;border:1px solid #444;border-radius:4px;padding:4px 8px}';
document.head.append(styles);
function Run({ripple}) {
 const [events,setEvents]=useState([]);
 const phases=['Enter','Entering','Entered','Exit','Exiting','Exited'];
 const transitionOptions=Object.fromEntries(phases.map(phase=>['on'+phase,()=>setEvents(previous=>[...previous,phase])]));
 transitionOptions.timeout={enter:65,exit:65};
 return h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,ripple,cssTransition:true}},
 h('section',{id:'accordion-probe',dir:'rtl'},
  h('button',{id:'before-probe',type:'button'},'Before'),
  h(Accordion,{transitionOptions},
   h(AccordionTab,{header:'First RTL tab'},'RTL first panel'),
   h(AccordionTab,{header:'Disabled RTL tab',disabled:true},'Hidden'),
   h(AccordionTab,{header:'Last RTL tab'},'RTL last panel')),
  h('button',{id:'after-probe',type:'button'},'After'),
  h(Button,{label:'Provider control'}),
  h('output',{'data-events':''},JSON.stringify(events))));
}
createRoot(document.getElementById('app')).render(h('main',{id:'scene'},h(Run,{ripple:location.hash==='#ripple-on'})));
`;

function transitionMs(value) {
    return Math.max(
        ...value.split(',').map((part) => {
            const duration = part.trim();

            return Number.parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
        })
    );
}

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const findings = [];
    const images = [];
    const errors = [];
    const observations = {};

    const same = (name, actual, expected) => {
        checks.push(name);

        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };

    const off = page.locator('#accordion-probe');
    const header = (section, name) => section.getByRole('button', { name, exact: true });
    const first = header(off, 'First RTL tab');
    const last = header(off, 'Last RTL tab');
    const active = (locator) => locator.evaluate((node) => node === document.activeElement);
    const expanded = (locator) => locator.getAttribute('aria-expanded');
    const panel = (id) => page.locator('#' + id);
    const events = (section) => section.locator('[data-events]').textContent().then(JSON.parse);

    const initial = async (enableRipple = false) => {
        await page.goto('about:blank');
        await page.goto(url + (enableRipple ? '#ripple-on' : ''));
        await first.waitFor();
        await page.evaluate(() => {
            const scene = document.getElementById('scene');
            const paint = getComputedStyle(document.querySelector('.p-accordion-header-link'));

            Object.assign(scene.style, { color: paint.color, backgroundColor: paint.backgroundColor });
            document.body.style.backgroundColor = paint.backgroundColor;
        });
    };

    const capture = async (label, element = off) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await element.screenshot({ path: join(screenshots, name) });
        images.push(name);
    };

    const waitPhase = async (needle) => {
        await page.waitForFunction((wanted) => {
            const output = document.querySelector('#accordion-probe [data-events]');

            return JSON.parse(output.textContent).includes(wanted);
        }, needle);
    };

    const geometry = (locator) =>
        locator.evaluate((node) => {
            const icon = node.querySelector('.p-accordion-toggle-icon');
            const text = node.querySelector('.p-accordion-header-text');
            const iconRect = icon.getBoundingClientRect();
            const textRect = text.getBoundingClientRect();

            return { direction: getComputedStyle(node).direction, iconOnRight: iconRect.left >= textRect.right - 1, iconTransform: getComputedStyle(icon).transform };
        });

    page.on('pageerror', (err) => errors.push(err.message));
    await initial();
    const ltrOriginal = await first.evaluate((node) => {
        const section = node.closest('section');

        section.dir = 'ltr';
        const icon = node.querySelector('.p-accordion-toggle-icon');
        const computed = getComputedStyle(icon).transform;

        section.dir = 'rtl';

        return computed;
    });

    observations.rtl = { visual: await geometry(first), ltrIconTransform: ltrOriginal };
    same('RTL places icon on the inline start (right)', [observations.rtl.visual.direction, observations.rtl.visual.iconOnRight], ['rtl', true]);
    await page.locator('#after-probe').focus();
    await page.keyboard.press('Shift+Tab');
    same('reverse Tab returns from next external control to last header', await active(last), true);
    await page.keyboard.press('Shift+Tab');
    same('reverse Tab skips disabled header', await active(first), true);
    await page.keyboard.press('Shift+Tab');
    same('reverse Tab returns to previous external control', await active(page.locator('#before-probe')), true);
    await page.keyboard.press('Tab');
    same('forward Tab enters first RTL header', await active(first), true);
    await page.keyboard.press('End');
    same('End focuses last RTL header', await active(last), true);
    await page.keyboard.press('Home');
    same('Home focuses first RTL header', await active(first), true);
    await page.keyboard.press('ArrowDown');
    same('vertical RTL navigation skips disabled header', await active(last), true);
    await page.keyboard.press('ArrowUp');
    same('vertical reverse RTL navigation skips disabled header', await active(first), true);
    await capture('rtl-closed-focused');

    await page.keyboard.press('Enter');
    const firstId = await first.getAttribute('aria-controls');

    await waitPhase('Entered');
    same('documented enter lifecycle order', await events(off), ['Enter', 'Entering', 'Entered']);
    same('RTL expanded state and region label', [await expanded(first), await panel(firstId).getAttribute('aria-labelledby')], ['true', await first.getAttribute('id')]);
    await capture('rtl-open');
    await page.keyboard.press('Space');
    await waitPhase('Exited');
    same('documented exit lifecycle order', await events(off), ['Enter', 'Entering', 'Entered', 'Exit', 'Exiting', 'Exited']);
    same('RTL keyboard collapses and unmounts', [await expanded(first), await panel(firstId).count()], ['false', 0]);

    // Check provider values in separate pages so Mantle's global provider fallback
    // cannot leak between the enabled and disabled scenarios.
    for (const enabled of [false, true]) {
        await initial(enabled);

        const canary = off.getByRole('button', { name: 'Provider control', exact: true });

        same('provider ripple canary reflects setting ' + enabled, await canary.locator('[data-pc-name="ripple"]').count(), Number(enabled));
        await first.click();
        same('Accordion pointer click works with provider ripple ' + enabled, await expanded(first), 'true');
        same('Accordion does not attach unsupported ripple ' + enabled, await first.locator('[data-pc-name="ripple"]').count(), 0);
    }

    // Emulate forced-colors on this isolated page, preserving production declarations.
    await page.emulateMedia({ forcedColors: 'active' });
    await initial();
    await capture('forced-colors-unfocused');
    await page.locator('#before-probe').focus();
    await page.keyboard.press('Tab');
    same('forced colors preserves keyboard focus navigation', await active(first), true);
    const outline = await first.evaluate((node) => {
        const style = getComputedStyle(node);
        const probe = document.createElement('i');

        probe.style.color = 'Canvas';
        node.append(probe);
        const canvas = getComputedStyle(probe).color;

        probe.remove();

        return { active: matchMedia('(forced-colors: active)').matches, outline: style.outlineStyle, width: style.outlineWidth, color: style.outlineColor, background: style.backgroundColor, canvas, shadow: style.boxShadow };
    });

    observations.forcedColors = outline;
    const ring = !['none', 'hidden'].includes(outline.outline) && Number.parseFloat(outline.width) >= 1 && outline.color !== outline.background && outline.color !== outline.canvas;

    same('forced colors paints a visible keyboard outline after box shadow is suppressed', [outline.active, ring], [true, true]);
    await capture('forced-colors-focused');
    await page.keyboard.press('Enter');
    await waitPhase('Entered');
    same('forced colors keeps expanded content visible', await panel(await first.getAttribute('aria-controls')).isVisible(), true);
    await capture('forced-colors-open');

    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' });
    await initial();
    await first.focus();
    await page.keyboard.press('Enter');
    const reducedId = await first.getAttribute('aria-controls');

    await waitPhase('Entered');
    same('reduced motion selection and enter callbacks remain correct', [await expanded(first), await events(off)], ['true', ['Enter', 'Entering', 'Entered']]);
    // The shared transition style uses these classes; inserting them on an isolated probe
    // measures the reduced-motion policy without relying on a timeout-sensitive screenshot.
    const transition = await panel(reducedId).evaluate((node) => {
        const probe = document.createElement('div');

        probe.className = 'p-toggleable-content p-toggleable-content-enter-active';
        node.parentNode.append(probe);
        const style = getComputedStyle(probe);
        const result = { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, duration: style.transitionDuration, animation: style.animationDuration };

        probe.remove();

        return result;
    });

    observations.reducedMotion = transition;
    same('reduced motion suppresses the nonessential Accordion transition', [transition.reduced, transitionMs(transition.duration) <= 1, transitionMs(transition.animation) <= 1], [true, true, true]);
    await capture('reduced-motion-open');
    same('no unhandled browser errors', errors, []);

    return { checks, findings, images, observations };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'accordion-environment-states', useInstalledPackage: !isV10Static, v10CssPath: process.env.MANTLE_TEST_V10_ACCORDION_CSS, pageOptions: { viewport: { width: 1000, height: 980 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ cases: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'Accordion environment state findings');
