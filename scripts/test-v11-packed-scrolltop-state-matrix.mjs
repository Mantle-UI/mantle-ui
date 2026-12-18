import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
const oldPackage = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS to an audit directory.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable), 'Use explicit non-Edge Chromium.');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(output, { recursive: true });

const css = [
    'html,body{margin:0;overscroll-behavior:none;background:var(--audit-surface,#fff);}',
    '#audit{height:2400px;}',
    '#outside-anchor,#parent-anchor,#bare-anchor{position:fixed;top:2px;left:2px;width:2px;height:2px;opacity:0;}',
    '#parent,#bare{position:fixed;top:28px;left:30px;width:320px;height:184px;overflow:auto;overscroll-behavior:contain;background:var(--audit-surface,#fff);}',
    '#bare{left:405px;}',
    '.audit-content{height:900px;}',
    '.audit-bare-button{position:sticky;bottom:0;display:flex;width:34px;height:34px;background:#d0f0d7;color:#111;align-items:center;justify-content:center;}'
].join('\n');

const fixture = [
    "import { createElement as h, useState, createRef, version } from 'react';",
    "import { version as domVersion } from 'react-dom';",
    "import { createRoot } from 'react-dom/client';",
    "import { ScrollTop } from '@mantle-ui/react/scrolltop';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    'const config=[PRESET,null][0];',
    "const sheet=document.createElement('style'); sheet.textContent=" + JSON.stringify(css) + '; document.head.append(sheet);',
    "const refs=Object.fromEntries(['window','parent','bare'].map(which=>[which,createRef()]));",
    'const audit=globalThis.scrollAudit={events:[],samples:[],versions:[version,domVersion],element:(which)=>refs[which].current?.getElement(),calls:[]};',
    "const windowScroll=window.scroll.bind(window); window.scroll=(options)=>{audit.calls.push(['window',options.top,options.behavior]); return windowScroll(options);};",
    "window.addEventListener('scroll',()=>audit.samples.push(window.scrollY),{passive:true});",
    'function mark(which,phase){audit.events.push([which,phase,performance.now()]);}',
    "function customIcon({iconProps}){return h('svg',{...iconProps,'data-audit-custom-icon':'yes','aria-hidden':'true',viewBox:'0 0 16 16',width:16,height:16},h('path',{d:'M3 9 8 4 13 9 M8 4 V13',fill:'none',stroke:'currentColor',strokeWidth:1.75}));}",
    'function Demo(){const [custom,setCustom]=useState(false);const [rtl,setRtl]=useState(false);const [bare,setBare]=useState(false);',
    'globalThis.setScrollAudit=(options)=>{setCustom(!!options.custom);setRtl(!!options.rtl);setBare(!!options.bare);};',
    "function make(which,options){const target=which==='window'?{}:{target:'parent'};return h(ScrollTop,{ref:refs[which],...target,onShow:()=>mark(which,'shown'),onHide:()=>mark(which,'hidden'),",
    "pt:{root:({state})=>({'data-audit-button':which,'data-audit-visible':state.visible}),icon:{'data-audit-default-icon':which},transition:{onEntering:()=>mark(which,'pt-entering'),onExiting:()=>mark(which,'pt-exiting')}},",
    "transitionOptions:{onEntering:()=>mark(which,'options-entering'),onExiting:()=>mark(which,'options-exiting')},...options});}",
    "const scoped=custom&&config?{dt:{root:{background:'#124377',color:'#fefefe',hoverBackground:'#1e5281',activeBackground:'#284f78',size:'48px'},icon:{size:'20px',color:'#fefefe'}}}:custom?{style:{'--mantle-scrolltop-root-background':'#124377','--mantle-scrolltop-root-color':'#fefefe','--mantle-scrolltop-root-hover-background':'#1e5281','--mantle-scrolltop-root-active-background':'#284f78','--mantle-scrolltop-root-size':'48px','--mantle-scrolltop-icon-size':'20px','--mantle-scrolltop-icon-color':'#fefefe'}}:{};",
    "return h('main',{id:'audit',dir:rtl?'rtl':'ltr','data-custom':custom,'data-bare':bare},h('button',{id:'outside-anchor',type:'button'},'Window anchor'),",
    "make('window',{}),",
    "h('section',{id:'parent'},h('button',{id:'parent-anchor',type:'button'},'Parent anchor'),h('div',{className:'audit-content'}),",
    "make('parent',{threshold:100,behavior:'auto','aria-label':'Return to the container top',...(custom?{icon:customIcon}:{}),...scoped})),",
    "bare&&h('section',{id:'bare'},h('button',{id:'bare-anchor',type:'button'},'Unstyled anchor'),h('div',{className:'audit-content'}),",
    "make('bare',{threshold:100,behavior:'auto',unstyled:true,icon:customIcon,'aria-label':'Unstyled return to top',className:'audit-bare-button'})));}",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:config,cssTransition:true,ripple:false}},h(Demo)));"
].join('\n');

const references = new Map();

const button = (page, which) => page.locator('[data-audit-button="' + which + '"]');
const eventCount = (page, which, phase) => page.evaluate(([which, phase]) => globalThis.scrollAudit.events.filter(([id, type]) => id === which && type === phase).length, [which, phase]);
const waitForPhase = (page, which, phase, after) => page.waitForFunction(([which, phase, after]) => globalThis.scrollAudit.events.filter(([id, type]) => id === which && type === phase).length > after, [which, phase, after]);

const position = (page, which) => page.evaluate((which) => (which === 'window' ? window.scrollY : document.getElementById(which).scrollTop), which);
const setPosition = async (page, which, top) => {
    await page.evaluate(([which, top]) => (which === 'window' ? window.scrollTo({ top, behavior: 'instant' }) : (document.getElementById(which).scrollTop = top)), [which, top]);
    await page.waitForFunction(([which, top]) => (which === 'window' ? window.scrollY : document.getElementById(which).scrollTop) === top, [which, top]);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
};

const stableFocus = async (page, which) => {
    const anchor = which === 'window' ? 'outside-anchor' : which + '-anchor';
    await page.locator('#' + anchor).evaluate((element) => element.focus({ preventScroll: true }));
    await page.keyboard.press('Tab');
    assert.equal(await button(page, which).evaluate((element) => document.activeElement === element && element.matches(':focus-visible')), true, which + ' native Tab focus');
};

const paint = (element) =>
    element.evaluate((root) => {
        const colorProperties = [
            'color',
            'backgroundColor',
            'borderTopColor',
            'borderTopWidth',
            'borderRadius',
            'outlineColor',
            'outlineWidth',
            'outlineStyle',
            'outlineOffset',
            'boxShadow',
            'position',
            'width',
            'height',
            'bottom',
            'right',
            'opacity',
            'direction'
        ];
        const collect = (element) => {
            const style = getComputedStyle(element);
            return Object.fromEntries(colorProperties.map((prop) => [prop, style[prop]]));
        };
        const icon = root.querySelector('[data-audit-custom-icon], svg, [data-audit-default-icon]');
        return { root: collect(root), icon: icon ? collect(icon) : null };
    });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    const findings = [];
    const state = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#audit').waitFor();
    assert.ok((await page.evaluate(() => globalThis.scrollAudit.versions)).every((version) => /^19\./.test(version)));
    await page.evaluate(() => document.fonts.ready);

    const mark = [theme, scheme, mode].join('-');
    const key = [theme, scheme].join('/');
    if (mode !== 'runtime') {
        const surface = await page.evaluate((oldPackage) => {
            const probe = document.createElement('span');
            probe.style.color = oldPackage ? 'var(--surface-ground, Canvas)' : 'var(--mantle-surface-ground, Canvas)';
            document.body.append(probe);
            const color = getComputedStyle(probe).color;
            probe.remove();
            return color;
        }, oldPackage);
        references.set(key, surface);
    }
    const surface = references.get(key);
    assert.ok(surface, 'Record the classic reference canvas first.');
    await page.evaluate((surface) => document.documentElement.style.setProperty('--audit-surface', surface), surface);

    const snapshot = async (label, which) => {
        const file = mark + '-' + label + '.png';
        const bytes = await page.screenshot({ path: path.join(output, file), caret: 'hide' });
        snapshots[label] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
        if (which) {
            state[label] = await paint(button(page, which));
        }
    };
    const animation = async (which, reduced, callback) => {
        await page.evaluate(
            ([which, reduced]) => {
                const audit = globalThis.scrollAudit;
                audit.animationWatch?.disconnect();
                audit.animation = [];
                const observer = new MutationObserver(() => {
                    const node = document.querySelector('[data-audit-button="' + which + '"]');
                    if (node?.classList.contains('p-scrolltop-enter-active') || node?.classList.contains('p-scrolltop-exit-active')) {
                        const css = getComputedStyle(node);
                        audit.animation.push({ name: css.animationName, duration: css.animationDuration, opacity: css.opacity, reduced });
                    }
                });
                observer.observe(document.getElementById('audit'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
                audit.animationWatch = observer;
            },
            [which, reduced]
        );
        await callback();
        if (oldPackage) {
            return;
        }
        const observed = await page.evaluate(() => globalThis.scrollAudit.animation);
        if (!observed.length || (reduced ? observed.some(({ name }) => name !== 'none') : !observed.some(({ name }) => name === 'mantle-scrolltop-fade-in'))) {
            findings.push({ kind: reduced ? 'reduced-motion' : 'enter-transition', target: which, observed });
        }
    };

    const mounted = async (which, after) => {
        await waitForPhase(page, which, 'shown', after);
        const control = button(page, which);
        assert.equal(await control.getAttribute('data-audit-visible'), 'true');
        assert.equal(await control.getAttribute('type'), 'button');
        assert.equal(await page.evaluate((which) => globalThis.scrollAudit.element(which) === document.querySelector('[data-audit-button="' + which + '"]'), which), true, which + ' imperative ref');
        assert.equal(await control.isVisible(), true);
    };
    const unmounted = async (which, after) => {
        await waitForPhase(page, which, 'hidden', after);
        assert.equal(await button(page, which).count(), 0, which + ' detaches below threshold');
        assert.equal(await page.evaluate((which) => globalThis.scrollAudit.element(which) == null, which), true, which + ' ref clears');
    };

    assert.equal(await button(page, 'window').count(), 0);
    assert.equal(await button(page, 'parent').count(), 0);
    for (const boundary of [399, 400]) {
        await setPosition(page, 'window', boundary);
        assert.equal(await button(page, 'window').count(), 0, 'Window threshold is strictly greater than 400px.');
    }
    await animation('window', false, async () => {
        await page.mouse.move(655, 350);
        await page.mouse.wheel(0, 120);
        await mounted('window', 0);
    });
    assert.ok((await position(page, 'window')) > 400, 'Real wheel scrolled the viewport.');
    assert.equal(await button(page, 'parent').count(), 0, 'Window scrolling does not show the parent control.');
    const windowName = await button(page, 'window').getAttribute('aria-label');
    assert.ok(windowName?.trim(), 'Locale supplies an accessible window control name.');
    assert.equal(await button(page, 'window').locator('[data-audit-default-icon="window"]').count(), 1);
    await page.mouse.move(600, 235);
    await snapshot('window-rest', 'window');
    const restPosition = await button(page, 'window').boundingBox();
    assert.ok(restPosition && restPosition.x > 660 && restPosition.y > 485, 'Window ScrollTop is pinned inside viewport end corner.');
    await stableFocus(page, 'window');
    await snapshot('window-focus', 'window');
    const focused = state['window-focus'].root;
    if ((focused.outlineStyle === 'none' || Number.parseFloat(focused.outlineWidth) === 0) && ['backgroundColor', 'color', 'boxShadow', 'borderTopColor'].every((name) => focused[name] === state['window-rest'].root[name])) {
        findings.push({ kind: 'keyboard-focus-paint', target: 'window', rest: state['window-rest'], actual: state['window-focus'] });
    }

    for (const boundary of [99, 100]) {
        await setPosition(page, 'parent', boundary);
        assert.equal(await button(page, 'parent').count(), 0, 'Parent threshold is strictly greater than 100px.');
    }
    await setPosition(page, 'parent', 101);
    await mounted('parent', 0);
    assert.equal(await button(page, 'parent').getAttribute('aria-label'), 'Return to the container top');
    assert.equal(await button(page, 'parent').locator('[data-audit-default-icon="parent"]').count(), 1);
    const parentBox = await page.locator('#parent').boundingBox();
    const sticky = await button(page, 'parent').boundingBox();
    assert.ok(parentBox && sticky && sticky.y >= parentBox.y && sticky.y + sticky.height <= parentBox.y + parentBox.height + 1);
    await stableFocus(page, 'parent');
    const windowBefore = await position(page, 'window');
    await page.keyboard.press('Enter');
    await unmounted('parent', 0);
    assert.equal(await position(page, 'parent'), 0, 'Enter jumps the parent to top.');
    assert.equal(await position(page, 'window'), windowBefore, 'Parent ScrollTop must leave window unchanged.');

    await page.locator('#parent').hover();
    await page.mouse.wheel(0, 180);
    await mounted('parent', 1);
    await page.mouse.move(650, 400);
    await stableFocus(page, 'parent');
    await page.keyboard.down('Space');
    try {
        assert.ok((await position(page, 'parent')) > 100, 'Space does not activate before keyup.');
        assert.equal(await button(page, 'parent').evaluate((element) => element.matches(':active')), true);
        await snapshot('parent-keyboard-active', 'parent');
    } finally {
        await page.keyboard.up('Space');
    }
    await unmounted('parent', 1);
    assert.equal(await position(page, 'parent'), 0, 'Space returns parent to top.');
    assert.equal(await position(page, 'window'), windowBefore);

    await button(page, 'window').hover();
    await snapshot('window-hover', 'window');
    await page.mouse.down();
    try {
        assert.equal(await button(page, 'window').evaluate((element) => element.matches(':active')), true);
        assert.equal(await position(page, 'window'), windowBefore, 'Pointer does not activate on press.');
        await snapshot('window-pointer-active', 'window');
    } finally {
        await page.mouse.up();
    }
    await page.waitForFunction(() => window.scrollY === 0);
    await unmounted('window', 0);
    if (!oldPackage && !(await page.evaluate(() => globalThis.scrollAudit.animation.some(({ name }) => name === 'mantle-scrolltop-fade-out')))) {
        findings.push({ kind: 'exit-transition', target: 'window' });
    }
    const calls = await page.evaluate(() => ({ last: globalThis.scrollAudit.calls.at(-1), motion: globalThis.scrollAudit.samples.some((position) => position > 0 && position < 350) }));
    assert.deepEqual(calls.last, ['window', 0, 'smooth'], 'Default viewport click requests native smooth scrolling.');
    assert.equal(calls.motion, true, 'Native scroll returned through intermediate offsets.');

    await page.evaluate(() => globalThis.setScrollAudit({ rtl: true, custom: true, bare: true }));
    await page.waitForFunction(() => document.querySelector('#audit').dir === 'rtl' && document.querySelector('#audit').dataset.bare === 'true');
    await setPosition(page, 'parent', 140);
    await mounted('parent', 2);
    assert.equal(await button(page, 'parent').locator('[data-audit-custom-icon="yes"]').count(), 1);
    await page.mouse.move(630, 400);
    await snapshot('rtl-custom-scoped', 'parent');
    if (!oldPackage) {
        assert.equal(state['rtl-custom-scoped'].root.backgroundColor, 'rgb(18, 67, 119)', 'Scoped background override.');
        assert.equal(state['rtl-custom-scoped'].root.width, '48px', 'Scoped sizing override.');
        assert.equal(state['rtl-custom-scoped'].root.direction, 'rtl');
        assert.equal(state['rtl-custom-scoped'].icon.width, '20px', 'Default icon token applies to a custom icon honoring iconProps.');
        assert.equal(state['rtl-custom-scoped'].icon.color, 'rgb(254, 254, 254)', 'Scoped custom icon color.');
        if (mode === 'runtime') {
            assert.ok(await button(page, 'parent').getAttribute('data-mantle-theme-instance'), 'Public dt applies to this instance only.');
        }
    }
    await setPosition(page, 'bare', 170);
    await mounted('bare', 0);
    const bare = button(page, 'bare');
    assert.equal(await bare.evaluate((element) => !element.classList.contains('p-scrolltop') && element.classList.contains('audit-bare-button')), true, 'Unstyled does not emit default component class.');
    assert.equal((await paint(bare)).root.backgroundColor, 'rgb(208, 240, 215)', 'App styling remains possible.');
    // Unstyled intentionally uses app/native styles. Keep the unnormalized host observation,
    // then compare on the same explicit app color-scheme.
    const nativeUnstyled = await bare.evaluate((element) => {
        const style = getComputedStyle(element);
        const observed = { colorScheme: style.colorScheme, border: style.borderTopColor };
        element.style.colorScheme = 'light';
        return observed;
    });
    await snapshot('unstyled', 'bare');
    await stableFocus(page, 'bare');
    await page.keyboard.press('Enter');
    await unmounted('bare', 0);
    assert.equal(await position(page, 'bare'), 0);
    assert.equal(await position(page, 'parent'), 140, 'Unstyled sibling activation is scoped to its own scroll target.');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await animation('window', true, async () => {
        await setPosition(page, 'window', 401);
        await mounted('window', 1);
    });
    if (!oldPackage) {
        const windowTokens = await paint(button(page, 'window'));
        assert.equal(windowTokens.root.backgroundColor, state['window-rest'].root.backgroundColor, 'Parent override must not leak to viewport sibling.');
    }
    await setPosition(page, 'window', 400);
    await unmounted('window', 1);
    if (!oldPackage && (await page.evaluate(() => globalThis.scrollAudit.animation.some(({ name }) => name !== 'none')))) {
        findings.push({ kind: 'reduced-motion-exit', target: 'window' });
    }
    assert.ok((await eventCount(page, 'window', 'options-entering')) > 0, 'A theme does not suppress transition callbacks.');
    assert.ok((await eventCount(page, 'window', 'options-exiting')) > 0);
    assert.ok((await eventCount(page, 'window', 'pt-entering')) > 0, 'Transition PT entering hook.');
    assert.ok((await eventCount(page, 'window', 'pt-exiting')) > 0, 'Transition PT exiting hook.');
    assert.deepEqual(errors, []);
    return { surface, snapshots, state, findings, nativeUnstyled, interactions: 'window and parent thresholds, pointer, Enter, Space, smooth and auto, exit, both transitions, RTL, unstyled, scoped override, ARIA, PT, getElement' };
}

const named = oldPackage ? [] : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
if (!oldPackage) {
    assert.equal(named.length, 58);
}
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named.sort()];
const result = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'scrolltop-component-state-matrix',
    presetNames,
    v10CssPath: process.env.MANTLE_TEST_V10_THEME_CSS,
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    pageOptions: { viewport: { width: 830, height: 640 }, deviceScaleFactor: 1 }
});
const pairs = result
    .filter(({ mode }) => mode === 'static')
    .map((css) => {
        const runtime = result.find((row) => row.theme === css.theme && row.scheme === css.scheme && row.mode === 'runtime');
        assert.ok(runtime);
        return {
            theme: css.theme,
            scheme: css.scheme,
            pixelDifferences: Object.keys(css.snapshots).filter((label) => css.snapshots[label].sha256 !== runtime.snapshots[label].sha256),
            paintDifferences: Object.keys(css.state).filter((label) => JSON.stringify(css.state[label]) !== JSON.stringify(runtime.state[label]))
        };
    });
const findings = result.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...finding })));
const legacyInteractionPalettes = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'mira',
    'saga-orange',
    'soho-dark',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'viva-dark'
]);

const parseColor = (value) => {
    const rgb = /^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\s*\)$/.exec(value);
    const srgb = /^color\(srgb\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)(?:\s*\/\s*([-\d.]+))?\s*\)$/.exec(value);
    const values = rgb ?? srgb;
    assert.ok(values, 'Unsupported computed ScrollTop color: ' + value);
    return values
        .slice(1, 4)
        .map((channel) => Number(channel) * (rgb ? 1 : 255))
        .concat(Number(values[4] ?? 1));
};
const composite = (color, surface) => color.slice(0, 3).map((channel, i) => channel * color[3] + surface[i] * (1 - color[3]));
const luminance = (channels) =>
    channels.slice(0, 3).reduce((sum, channel, i) => {
        const value = channel / 255;
        return sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    }, 0);
const interactionContrast = result
    .filter(({ theme }) => !oldPackage && legacyInteractionPalettes.has(theme))
    .flatMap((row) => {
        const states = row.theme === 'mira' ? ['window-hover'] : ['window-hover', 'window-pointer-active', 'parent-keyboard-active'];
        return states.map((state) => {
            const frame = row.state[state];
            const background = composite(parseColor(frame.root.backgroundColor), parseColor(row.surface));
            const arrow = composite(parseColor(frame.icon.color), background);
            const l1 = luminance(arrow) + 0.05;
            const l2 = luminance(background) + 0.05;
            return { theme: row.theme, mode: row.mode, scheme: row.scheme, state, ratio: Math.max(l1, l2) / Math.min(l1, l2) };
        });
    });
findings.push(...interactionContrast.filter(({ ratio }) => ratio < 3).map((finding) => ({ kind: 'legacy-interaction-icon-contrast', ...finding })));
const summary = { archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256, contexts: result.length, screenshots: result.reduce((sum, row) => sum + Object.keys(row.snapshots).length, 0), pairs, findings, interactionContrast };
await writeFile(path.join(output, 'scrolltop-state-matrix.summary.json'), JSON.stringify(summary, null, 2));
if (!oldPackage) {
    assert.equal(pairs.flatMap(({ paintDifferences }) => paintDifferences).length, 0, 'Static/runtime ScrollTop computed styles differ.');
}
assert.equal(findings.length, 0, 'Visible keyboard/transition behavior findings need classification and resolution.');
