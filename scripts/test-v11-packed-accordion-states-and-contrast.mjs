import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(screenshots);
await mkdir(screenshots, { recursive: true });
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {definePreset} from '@mantle-ui/react/themes';
import {Accordion,AccordionTab} from '@mantle-ui/react/accordion';
IMPORT_PRESET
const style=document.createElement('style');style.textContent='body{margin:0;padding:16px;font:1rem system-ui}main{max-width:760px;margin:0 auto}h1{font-size:20px}';document.head.append(style);
window.log=[];
const log=(owner,event,index)=>window.log.push({owner,event,index:index??null});
const options=(id)=>({timeout:{enter:340, exit:340},onEnter:()=>log(id,'enter'),onEntered:()=>log(id,'entered'),onExit:()=>log(id,'exit'),onExited:()=>log(id,'exited')});
const heading=(text)=>h('span',{'data-template':text},h('strong',null,text),h('span',{'aria-hidden':'true'},' ·'));
function Group({id,kids,initial=null,multiple=false}) {
 const [active,setActive]=useState(initial);
 return h(Accordion,{id,multiple,activeIndex:active,onTabChange:e=>{setActive(e.index);log(id,'change',e.index)},onTabOpen:e=>log(id,'open',e.index),onTabClose:e=>log(id,'close',e.index),transitionOptions:options(id)},...kids);
}
function Nested(){
 return h(Group,{id:'inner',multiple:true,initial:[],kids:[
  h(AccordionTab,{key:0,header:'Inner disabled start',disabled:true},'disabled'),
  h(AccordionTab,{key:1,header:'Inner first'},h('p',null,'Inner first content')),
  h(AccordionTab,{key:2,header:'Inner last'},h('p',null,'Inner last content')),
  h(AccordionTab,{key:3,header:'Inner disabled end',disabled:true},'disabled')
 ]});
}
const baseTheme=PRESET, themeConfig=baseTheme;
const overrideTokens={components:{accordion:{header:{activeColor:'#640c91',activeHoverColor:'#543385'},icon:{activeColor:'#16365a'}}}};
function Overridden(){
 const customTheme=baseTheme&&{preset:definePreset(baseTheme.preset,overrideTokens)};
 const testStyle=baseTheme?null:{'--mantle-accordion-header-active-color':'#640c91','--mantle-accordion-header-active-hover-color':'#543385','--mantle-accordion-icon-active-color':'#16365a'};
 return h(MantleProvider,{themeMode:'controlled',value:{theme:customTheme,cssTransition:true,ripple:false}},h('section',{id:'override-tokens',style:testStyle},h(Accordion,{id:'override',activeIndex:0},h(AccordionTab,{header:'Overridden tab'},'Overridden content'))));
}
function Scene(){
 return h('section',{id:'stage'},h('h1',null,'Accordion custom headings and transitions'),h(Group,{id:'outer',kids:[
  h(AccordionTab,{key:0,header:'Outer disabled start',disabled:true},'disabled'),
  h(AccordionTab,{key:1,header:'Override source',headerTemplate:props=>heading(props.header==='Override source'?'Template first':'Bad props'),pt:{headerAction:{'aria-label':'Custom first action','data-test-action':'custom-first'}}},h(Nested)),
  h(AccordionTab,{key:2,headerTemplate:heading('Template last')},h('p',null,'Outer last content')),
  h(AccordionTab,{key:3,header:'Outer disabled end',disabled:true},'disabled')
 ]}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,cssTransition:true,ripple:false}},h(Scene),h(Overridden)));
`;
const own = (page, id, index) => page.locator('#' + id + ' > .p-accordion-tab > .p-accordion-header > .p-accordion-header-link').nth(index);
const styleSnap = (locator) =>
    locator.evaluate((e) => {
        const css = getComputedStyle(e);
        const b = e.getBoundingClientRect();
        const under = [];
        for (let p = e.parentElement; p; p = p.parentElement) under.unshift(getComputedStyle(p).backgroundColor);
        return {
            background: css.backgroundColor,
            under,
            color: css.color,
            border: css.borderTopColor,
            outline: css.outlineColor,
            outlineWidth: css.outlineWidth,
            boxShadow: css.boxShadow,
            opacity: css.opacity,
            width: b.width,
            height: b.height,
            focusVisible: e.matches(':focus-visible'),
            glyph: e.querySelector('svg') ? getComputedStyle(e.querySelector('svg')).color : null
        };
    });
const rgba = (v) => {
    const a = v.match(/[.\d]+/g).map(Number);
    return v.startsWith('color(srgb') ? [a[0], a[1], a[2], a[3] ?? 1] : [a[0] / 255, a[1] / 255, a[2] / 255, a[3] ?? 1];
};
const over = (top, bottom) =>
    top
        .slice(0, 3)
        .map((v, i) => v * top[3] + bottom[i] * (1 - top[3]))
        .concat(1);
const luma = (c) =>
    c
        .slice(0, 3)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (s, foreground = s.color) => {
    const background = [...s.under, s.background].map(rgba).reduce((bottom, top) => over(top, bottom), [1, 1, 1, 1]);
    const a = luma(over(rgba(foreground), background)),
        b = luma(background);
    return Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(3));
};
const settlePaint = (el) =>
    el.evaluate(async (e) => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.allSettled(e.getAnimations({ subtree: true }).map((a) => a.finished));
    });
function suffix(theme, mode, scheme) {
    return theme + '-' + mode + '-' + scheme;
}
async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        findings = [],
        checks = [],
        images = [],
        colors = {};
    const same = (name, actual, expected) => {
        checks.push(name);
        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };
    const focus = (el) => el.evaluate((e) => document.activeElement === e);
    const expanded = (el) => el.getAttribute('aria-expanded');
    const region = (page, id, index) => page.locator('#' + id + '_content_' + index);
    const log = () => page.evaluate(() => window.log.slice());
    const waitEvent = (owner, event, count = 1) => page.waitForFunction(([owner, event, count]) => window.log.filter((x) => x.owner === owner && x.event === event).length >= count, [owner, event, count]);
    const photo = async (label) => {
        const file = suffix(theme, mode, scheme) + '-' + label + '.png';
        await page.locator('#stage').screenshot({ path: join(screenshots, file), animations: 'allow' });
        images.push(file);
    };
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(url);
    await page.locator('#outer_header_1').waitFor();
    await page.evaluate(() => {
        for (const node of document.querySelectorAll('head style')) if (node.textContent.includes('transition:none!important')) node.remove();
        const header = document.querySelector('#outer_header_1');
        const colors = getComputedStyle(header);
        document.body.style.color = colors.color;
        document.body.style.backgroundColor = colors.backgroundColor;
    });
    const first = own(page, 'outer', 1),
        last = own(page, 'outer', 2),
        start = own(page, 'outer', 0),
        end = own(page, 'outer', 3);
    same('function template receives tab props and renders visible custom heading', await first.locator('[data-template]').textContent(), 'Template first ·');
    same('node template renders visible custom heading', await last.locator('[data-template]').textContent(), 'Template last ·');
    same('PT attributes reach actual header action', await first.getAttribute('data-test-action'), 'custom-first');
    same('accessible button uses consumer label', await page.getByRole('button', { name: 'Custom first action', exact: true }).count(), 1);
    same('both disabled boundary entries not focusable with Tab', [await start.getAttribute('tabindex'), await end.getAttribute('tabindex')], ['-1', '-1']);
    await first.focus();
    await page.keyboard.press('End');
    same('End skips trailing disabled outer tab', await focus(last), true);
    await page.keyboard.press('Home');
    same('Home skips leading disabled outer tab', await focus(first), true);
    await page.keyboard.press('ArrowUp');
    same('reverse wraps to last enabled outer header', await focus(last), true);
    await page.keyboard.press('ArrowDown');
    same('forward wraps to first enabled outer header', await focus(first), true);
    same('navigating focus alone does not open tabs', [await expanded(first), await expanded(last)], ['false', 'false']);
    await first.evaluate(async (e) => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.allSettled(e.getAnimations().map((a) => a.finished));
    });
    colors.outerFocused = await styleSnap(first);
    colors.outerDisabled = await styleSnap(start);
    await photo('keyboard-focus-collapsed');
    await first.locator('strong').click();
    same('pointer click on nested decorative heading opens its section', await expanded(first), 'true');
    same('header aria controls points at inserted region', await first.getAttribute('aria-controls'), await region(page, 'outer', 1).getAttribute('id'));
    same('region labels itself with action', await region(page, 'outer', 1).getAttribute('aria-labelledby'), await first.getAttribute('id'));
    same('opening contains actual active transition class', await region(page, 'outer', 1).evaluate((e) => e.classList.contains('p-toggleable-content-enter-active')), true);
    same(
        'outer opening uses a real CSS transition',
        await region(page, 'outer', 1).evaluate((e) =>
            getComputedStyle(e)
                .transitionDuration.split(',')
                .some((t) => parseFloat(t) > 0)
        ),
        true
    );
    await waitEvent('outer', 'entered');
    const one = own(page, 'inner', 1),
        two = own(page, 'inner', 2);
    await one.focus();
    await page.keyboard.press('End');
    same('nested End stays in inner accordion and skips disabled', await focus(two), true);
    await page.keyboard.press('Home');
    same('nested Home stays in inner accordion and skips disabled', await focus(one), true);
    await page.keyboard.press('Space');
    await waitEvent('inner', 'entered');
    same('nested keyboard activation keeps outer open', [await expanded(one), await expanded(first)], ['true', 'true']);
    await two.click();
    await waitEvent('inner', 'entered', 2);
    same('nested multiple parent independently exposes both panels', [await region(page, 'inner', 1).isVisible(), await region(page, 'inner', 2).isVisible()], [true, true]);
    await two.hover();
    await two.evaluate(async (e) => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.allSettled(e.getAnimations().map((a) => a.finished));
    });
    colors.innerHovered = await styleSnap(two);
    colors.outerExpanded = await styleSnap(first);
    await photo('nested-multiple-open');
    await two.press('Enter');
    same('closing child sets aria expanded false right away', await expanded(two), 'false');
    same('closing child uses active exit transition class', await region(page, 'inner', 2).evaluate((e) => e.classList.contains('p-toggleable-content-exit-active')), true);
    await waitEvent('inner', 'exited');
    await region(page, 'inner', 2).waitFor({ state: 'detached' });
    same('closing one child leaves sibling and parent open', [await expanded(one), await expanded(first)], ['true', 'true']);
    await first.click();
    same('closing outer sets aria expanded false right away', await expanded(first), 'false');
    same('nested child remains mounted until outer exit completes', await region(page, 'inner', 1).count(), 1);
    await waitEvent('outer', 'exited');
    await region(page, 'outer', 1).waitFor({ state: 'detached' });
    same('outer exit removes nested subtree', await page.locator('#inner').count(), 0);
    await first.press('Space');
    await waitEvent('outer', 'entered', 2);
    same('unmounted nested accordion remounts with initial state', [await expanded(one), await expanded(two)], ['false', 'false']);
    await last.click();
    await waitEvent('outer', 'entered', 3);
    await waitEvent('outer', 'exited', 2);
    same('opening second outer single panel closes first', [await expanded(first), await expanded(last)], ['false', 'true']);
    same('outer single shows only the second content', [await region(page, 'outer', 1).count(), await region(page, 'outer', 2).isVisible()], [0, true]);
    await photo('sibling-single-open');
    await page.mouse.move(18, 18);
    await first.focus();
    await page.keyboard.press('End');
    await settlePaint(last);
    colors.activeKeyboardFocus = await styleSnap(last);
    same('active header receives keyboard focus-visible state', colors.activeKeyboardFocus.focusVisible, true);
    await photo('active-keyboard-focus');
    const override = own(page, 'override', 0);
    await override.scrollIntoViewIfNeeded();
    await settlePaint(override);
    const overridePaint = await styleSnap(override);
    same('active header foreground consumer override wins', overridePaint.color, 'rgb(100, 12, 145)');
    same('active icon can still be overridden independently', overridePaint.glyph, 'rgb(22, 54, 90)');
    await override.hover();
    await settlePaint(override);
    same('active hover foreground consumer override wins', (await styleSnap(override)).color, 'rgb(84, 51, 133)');
    const ratios = Object.fromEntries(['outerFocused', 'outerExpanded', 'innerHovered', 'activeKeyboardFocus'].map((key) => [key, { text: contrast(colors[key]), glyph: contrast(colors[key], colors[key].glyph) }]));
    for (const [state, pair] of Object.entries(ratios)) same(state + ' default heading text contrast ≥ 4.5:1', pair.text >= 4.5, true);
    const events = await log();
    await end.click({ force: true });
    same('disabled pointer activation leaves single selection unchanged', await expanded(last), 'true');
    same(
        'disabled headers never emit selection events',
        (await log()).filter((e) => (e.event === 'open' || e.event === 'close') && (e.index === 0 || e.index === 3)),
        []
    );
    same(
        'nested selector changes never emit outer change callbacks',
        events.filter((e) => e.owner === 'outer' && e.event === 'change').map((x) => x.index),
        [1, null, 1, 2]
    );
    same('clean browser console errors', errors, []);
    return { checks, findings, images, colors, ratios, events };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'accordion-expanded-followup', useInstalledPackage: false, pageOptions: { viewport: { width: 960, height: 720 } } });
console.log(JSON.stringify({ scenarios: report.length, checks: report.reduce((s, x) => s + x.checks.length, 0), findings: report.flatMap((x) => x.findings) }));
assert.equal(report.flatMap((x) => x.findings).length, 0);
