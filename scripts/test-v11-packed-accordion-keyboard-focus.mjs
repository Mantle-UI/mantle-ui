import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(screenshots, 'Set MANTLE_TEST_SCREENSHOTS for Accordion keyboard-focus captures');
await mkdir(screenshots, { recursive: true });
const baseline = process.env.MANTLE_TEST_ACCORDION_FOCUS_BASELINE === '1';
const legacyCss = process.env.MANTLE_TEST_V10_STATIC === '1';

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Accordion,AccordionTab} from '@mantle-ui/react/accordion';
DEFINE_PRESET_IMPORT
IMPORT_PRESET
const theme=PRESET, themeConfig=theme;
const style=document.createElement('style');style.textContent='body{margin:0;padding:16px;font:1rem system-ui}main{max-width:740px;margin:0 auto}section{margin-bottom:20px}';document.head.append(style);
const overrideShadow='inset 0 0 0 2px rgb(34, 79, 156)';
const panel=(id)=>h(Accordion,{id,activeIndex:0},h(AccordionTab,{header:'Expanded example'},'Open panel'),h(AccordionTab,{header:'Collapsed example'},'Hidden panel'));
const overrideCss=theme?undefined:{'--mantle-accordion-header-focus-shadow':overrideShadow};
const overrideTheme=theme?{preset:definePreset(theme.preset,{components:{accordion:{header:{focusShadow:overrideShadow}}}})}:null;
const config=(t)=>({theme:t,cssTransition:false,ripple:false});
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:config(themeConfig)},h('section',{id:'main-focus'},
 h('button',{id:'before',type:'button'},'Before accordion'), panel('scope-main')), OVERRIDE_SCENE
));
`
    .replace('DEFINE_PRESET_IMPORT', legacyCss ? '' : "import {definePreset} from '@mantle-ui/react/themes';")
    .replace(
        'OVERRIDE_SCENE',
        legacyCss ? 'null' : "h(MantleProvider,{themeMode:'controlled',value:config(overrideTheme)},h('section',{id:'scope-custom',style:overrideCss},h('button',{id:'custom-before',type:'button'},'Before custom accordion'),panel('override-focus')))"
    );
const header = (page, id, index) => page.locator('#' + id + ' > .p-accordion-tab > .p-accordion-header > .p-accordion-header-link').nth(index);

const measure = (locator) =>
    locator.evaluate((element) => {
        const properties = ['backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderTopStyle', 'outlineColor', 'outlineWidth', 'outlineStyle', 'outlineOffset', 'boxShadow', 'color', 'textDecoration', 'filter', 'opacity'];
        const css = getComputedStyle(element);
        const states = [element, element.parentElement, element.parentElement.parentElement, ...element.querySelectorAll('svg')].map((node) => Object.fromEntries(properties.map((key) => [key, getComputedStyle(node)[key]])));
        const layers = [];
        for (let node = element; node; node = node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor);
        return {
            focusVisible: element.matches(':focus-visible'),
            active: document.activeElement === element,
            expanded: element.getAttribute('aria-expanded'),
            layers,
            states,
            expectedBoxShadow: (() => {
                const expected = document.createElement('span');
                expected.style.boxShadow = css.getPropertyValue('--mantle-accordion-header-focus-shadow').trim();
                element.appendChild(expected);
                const result = getComputedStyle(expected).boxShadow;
                expected.remove();
                return result;
            })(),
            token: css.getPropertyValue('--mantle-accordion-header-focus-shadow').trim()
        };
    });
const focusPadding = 12;
const materialInsets = /^(?:md|mdc)-(?:light|dark)-(?:indigo|deeppurple)$/;

const allPixels = (page, images) =>
    page.evaluate(
        async ({ photos, padding }) => {
            const load = async (data) => {
                const image = new Image();
                image.src = 'data:image/png;base64,' + data;
                await image.decode();
                const canvas = document.createElement('canvas');
                canvas.width = image.width;
                canvas.height = image.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(image, 0, 0);
                return [image.width, image.height, ctx.getImageData(0, 0, image.width, image.height).data];
            };
            const [a, b] = await Promise.all(photos.map(load));
            if (a[0] !== b[0] || a[1] !== b[1]) return { sameDimensions: false, pixels: null };
            let n = 0,
                delta = 0;
            for (let i = 0; i < a[2].length; i += 4) {
                const max = Math.max(...a[2].slice(i, i + 4).map((v, j) => Math.abs(v - b[2][i + j])));
                if (max) {
                    n++;
                    delta = Math.max(delta, max);
                }
            }
            const luminance = (pixels, offset) =>
                [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
                    const value = pixels[offset + channel] / 255;
                    return sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
                }, 0);
            // External outlines and glows are real focus paint too. Sample both sides
            // of each edge without counting centered labels or rounded corner pixels.
            const [width, height] = a;
            const edgeDepth = padding + 6;
            const ratios = [];
            const ratioAt = (x, y) => {
                const offset = (y * width + x) * 4;
                const aLight = luminance(a[2], offset);
                const bLight = luminance(b[2], offset);

                return (Math.max(aLight, bLight) + 0.05) / (Math.min(aLight, bLight) + 0.05);
            };

            for (const fraction of [0.35, 0.5, 0.65]) {
                const x = Math.floor(width * fraction);
                const y = Math.floor(height * fraction);
                let peak = 1;

                for (let offset = 0; offset < edgeDepth; offset++) {
                    peak = Math.max(peak, ratioAt(offset, y), ratioAt(width - 1 - offset, y), ratioAt(x, offset), ratioAt(x, height - 1 - offset));
                }

                ratios.push(peak);
            }

            // Require at least two separated edge samples, not a single lucky pixel.
            const edgeContrast = ratios.sort((first, second) => first - second)[1];

            return { sameDimensions: true, pixels: n, maxChannelDelta: delta, edgeContrast };
        },
        { photos: images.map((x) => x.toString('base64')), padding: focusPadding }
    );
const settle = (locator) =>
    locator.evaluate(async (el) => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
    });

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        checks = [],
        images = [],
        observations = {};
    const same = (name, value, expected) => {
        checks.push(name);
        try {
            assert.deepEqual(value, expected);
        } catch {
            findings.push({ name, actual: value, expected });
        }
    };
    const capture = async (target, label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        images.push(file);
        const bounds = await target.boundingBox();

        assert.ok(bounds, label + ' has visible header bounds');
        const left = Math.floor(bounds.x) - focusPadding;
        const top = Math.floor(bounds.y) - focusPadding;

        assert.ok(left >= 0 && top >= 0, label + ' has room for exterior focus paint');

        return page.screenshot({
            path: join(screenshots, file),
            animations: 'allow',
            clip: { x: left, y: top, width: Math.ceil(bounds.x + bounds.width) + focusPadding - left, height: Math.ceil(bounds.y + bounds.height) + focusPadding - top }
        });
    };
    const state = (id, i) => header(page, id, i);
    page.on('pageerror', (error) => findings.push({ name: 'browser console error', actual: error.message }));
    await page.goto(url);
    const first = state('scope-main', 0),
        second = state('scope-main', 1),
        before = page.locator('#before');
    await first.waitFor();
    await page.evaluate(() => {
        document.body.style.backgroundColor = getComputedStyle(document.querySelector('.p-accordion-header-link')).backgroundColor;
    });
    await before.focus();
    const opening = await measure(first);
    const closing = await measure(second);
    const baseOpen = await capture(first.locator('..'), 'expanded-unfocused');
    const baseClosed = await capture(second.locator('..'), 'collapsed-unfocused');
    await page.keyboard.press('Tab');
    await settle(first);
    const keyOpen = await measure(first);
    const focusOpen = await capture(first.locator('..'), 'expanded-keyboard');
    await page.keyboard.press('Tab');
    await settle(second);
    const keyClosed = await measure(second);
    const focusClosed = await capture(second.locator('..'), 'collapsed-keyboard');
    const opened = await allPixels(page, [baseOpen, focusOpen]),
        closed = await allPixels(page, [baseClosed, focusClosed]);
    observations.keyboard = { opening, closing, keyOpen, keyClosed, opened, closed };
    same('keyboard reaches expanded focus-visible', [keyOpen.active, keyOpen.focusVisible, keyOpen.expanded], [true, true, 'true']);
    same('keyboard reaches collapsed focus-visible', [keyClosed.active, keyClosed.focusVisible, keyClosed.expanded], [true, true, 'false']);
    same('focus does not shift header dimensions', [opened.sameDimensions, closed.sameDimensions], [true, true]);
    if (!baseline && !legacyCss) {
        same('expanded keyboard focus visibly changes pixels', opened.pixels > 20, true);
        same('collapsed keyboard focus visibly changes pixels', closed.pixels > 20, true);
        same('painted focus edge differs by at least 3:1 from its unfocused pixels', [opened.edgeContrast >= 3, closed.edgeContrast >= 3], [true, true]);
        same('both focus states honor the public heading focusShadow token', [keyOpen.states[0].boxShadow, keyClosed.states[0].boxShadow], [keyOpen.expectedBoxShadow, keyClosed.expectedBoxShadow]);
        if (materialInsets.test(theme)) {
            same('Material focus indicator is visibly painted as an inset shadow', keyOpen.states[0].boxShadow.includes('inset') && keyClosed.states[0].boxShadow.includes('inset'), true);
        }
    }
    await first.click();
    await page.mouse.move(2, 2);
    await settle(first);
    const pointer = await measure(first);
    await before.focus();
    await settle(first);
    const blurred = await measure(first);
    observations.pointer = { pointer, blurred };
    if (!legacyCss) {
        same('real pointer activation does not paint a keyboard ring', pointer.focusVisible, false);
        same('pointer focus and blur have equal visual paint after pointer leaves', pointer.states, blurred.states);
        const override = state('override-focus', 0);
        await page.locator('#custom-before').focus();
        await page.keyboard.press('Tab');
        await settle(override);
        const custom = await measure(override);
        observations.custom = custom;
        same('existing public focusShadow override is applied', custom.states[0].boxShadow, 'rgb(34, 79, 156) 0px 0px 0px 2px inset');
    }
    return { checks, findings, images, observations };
}

const legacyTheme = (process.env.MANTLE_TEST_THEMES || 'md-light-indigo').split(',')[0];
const report = await runPackedAuraBrowser({ fixture, verify, name: 'accordion-keyboard-focus-visual', v10CssPath: 'resources/themes/' + legacyTheme + '/theme.css', pageOptions: { viewport: { width: 960, height: 720 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

console.log(JSON.stringify({ scenarios: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), findings }));
assert.equal(findings.length, 0);
