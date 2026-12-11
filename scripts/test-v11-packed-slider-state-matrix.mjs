/* Documented Slider keyboard, mouse, touch and app-owned paint in an installed package. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const root = resolve(process.argv[2] ?? '');
const output = process.env.MANTLE_TEST_OUTPUT;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const archive = process.env.MANTLE_TEST_ARCHIVE_SHA256;
const browser = process.env.MANTLE_TEST_BROWSER;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output && screenshots && consumer && browser && existsSync(browser));
assert.match(browser, /Google[\\/]Chrome[\\/]Application[\\/]chrome\.exe$/i);
assert.match(archive, /^[a-f0-9]{64}$/i);
assert.equal(createRequire(join(consumer, 'package.json'))('react/package.json').version, '19.3.1');

function App() {
    const [single, setSingle] = useState(40);
    const [range, setRange] = useState([-10, 20]);
    const [vertical, setVertical] = useState(10);
    const [touch, setTouch] = useState(20);
    const [held, setHeld] = useState(30);
    const ref = useRef(null);
    window.sliderRef = ref;
    window.sliderLog ??= [];
    const log = (id, stage, handler) => (event) => {
        window.sliderLog.push({ id, stage, value: event.value, type: event.originalEvent.type });
        handler?.(event.value);
    };
    const fields = (id, onChange) => ({ onChange: log(id, 'change', onChange), onSlideEnd: log(id, 'end') });
    const wrapper = (id, label, opts) => h('section', { id: id + '-row', key: id }, h('h2', { id: id + '-label' }, label), h(Slider, { id, ...opts }));
    const styles = h(
        'style',
        null,
        'body{margin:0} #board{display:grid;grid-template-columns:repeat(3,240px);gap:10px;padding:12px;font:14px Arial;}' +
            '#board section{border:1px solid currentColor;padding:10px;min-height:110px;} #board h2{font-size:14px;margin:0 0 30px;}' +
            '#board button{justify-self:start;align-self:start;}' +
            '#touch-row{touch-action:none;} #owned{position:relative;height:9px;background:#a5adbf;overflow:visible;}' +
            '#owned [data-own-range]{top:0;left:0;height:100%;background:#6937aa;}' +
            '#owned [data-own-handle]{top:50%;width:20px;height:20px;transform:translate(-50%,-50%);border-radius:50%;background:#b63377;}'
    );
    const scoped = {
        root: { background: '#344f68', hoverBackground: '#49647d', size: '10px' },
        range: { background: '#6937aa', hoverBackground: '#834bbb' },
        handle: {
            background: '#b63377',
            hoverBackground: '#a44764',
            activeBackground: '#2c4fa1',
            borderColor: '#214a6c',
            hoverBorderColor: '#385684',
            activeBorderColor: '#233661',
            width: '20px',
            height: '22px',
            focusRing: { width: '3px', style: 'dashed', color: '#385684', offset: '3px' }
        }
    };
    return h(
        'div',
        null,
        styles,
        h(Card, { id: 'surface', style: { position: 'absolute', width: '0px', height: '0px', visibility: 'hidden', overflow: 'hidden' } }),
        h(
            'div',
            { id: 'board' },
            h('button', { id: 'before', type: 'button' }, 'Before sliders'),
            h('button', { id: 'change', type: 'button', onClick: () => setHeld(70) }, 'Parent sets value to 70'),
            h('output', { id: 'native', style: { color: 'inherit' } }, 'State samples'),
            wrapper('single', 'Horizontal single', {
                value: single,
                ref,
                step: 5,
                ...fields('single', setSingle),
                'aria-labelledby': 'single-label',
                pt: { root: { 'data-host': 'yes' }, range: { 'data-fill': 'yes' }, handle: { 'data-thumb': 'yes' } }
            }),
            wrapper('range', 'Signed range', { value: range, range: true, min: -20, max: 40, step: 5, ...fields('range', setRange), 'aria-label': 'Signed range' }),
            wrapper('disabled', 'Disabled', { value: 35, disabled: true, ...fields('disabled'), 'aria-label': 'Disabled' }),
            wrapper('vertical', 'Vertical', { value: vertical, orientation: 'vertical', style: { height: '95px' }, min: -20, max: 40, step: 5, ...fields('vertical', setVertical), 'aria-label': 'Vertical' }),
            wrapper('touch', 'Touch drag', { value: touch, step: 5, ...fields('touch', setTouch), 'aria-label': 'Touch drag' }),
            wrapper('held', 'Controlled', { value: held, step: 5, ...fields('held'), 'aria-label': 'Controlled' }),
            wrapper('empty', 'Default min', { min: -10, max: 40, 'aria-label': 'Default min' }),
            wrapper('scope', 'Scoped tokens', { value: 40, 'aria-label': 'Scoped tokens', dt: scoped }),
            wrapper('owned', 'App-owned unstyled', { value: 35, 'aria-label': 'App-owned unstyled', unstyled: true, pt: { root: { 'data-own-root': 'yes' }, range: { 'data-own-range': 'yes' }, handle: { 'data-own-handle': 'yes' } } })
        )
    );
}

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { Slider } from '@mantle-ui/react/slider';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    App.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));"
].join('\n');

const phases = ['rest', 'focus', 'minimum', 'maximum', 'scope-hover', 'scope-active', 'range-meet', 'touch-drag', 'controlled-update', 'forced'];
await mkdir(screenshots, { recursive: true });
const manifest = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map((row) => row.name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? manifest;

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const frames = {};
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const board = page.locator('#board');
    await board.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('surface')).backgroundColor !== 'rgba(0, 0, 0, 0)');
    await board.evaluate((node) => {
        const palette = getComputedStyle(document.getElementById('surface'));
        node.style.backgroundColor = palette.backgroundColor;
        node.style.color = palette.color;
        document.body.style.backgroundColor = palette.backgroundColor;
    });
    const thumb = (id, index = 0) => page.locator('#' + id + ' [role="slider"]').nth(index);
    const val = async (id, index = 0) => Number(await thumb(id, index).getAttribute('aria-valuenow'));
    const logs = () => page.evaluate(() => window.sliderLog);
    const painted = (id, index = 0) =>
        thumb(id, index).evaluate((node) => {
            const host = node.parentElement;
            const box = host.getBoundingClientRect();
            const knob = node.getBoundingClientRect();
            const root = getComputedStyle(host);
            const handle = getComputedStyle(node);
            const range = getComputedStyle(host.firstElementChild);
            return {
                track: [root.backgroundColor, root.borderRadius, root.width, root.height, root.opacity],
                range: [range.backgroundColor, range.width, range.height, range.left, range.bottom],
                handle: [handle.backgroundColor, handle.borderColor, handle.borderRadius, handle.width, handle.height],
                ring: [handle.outlineStyle, handle.outlineWidth, handle.outlineColor, handle.outlineOffset, handle.boxShadow],
                pct: [Number((((knob.x + knob.width / 2 - box.x) / box.width) * 100).toFixed(2)), Number((((box.bottom - knob.y - knob.height / 2) / box.height) * 100).toFixed(2))],
                focused: node.matches(':focus-visible')
            };
        });
    const capture = async (phase) => {
        const file = join(screenshots, [theme, scheme, mode, phase].join('-') + '.png');
        const image = await board.screenshot({ path: file, animations: 'disabled' });
        frames[phase] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const rgb = (actual, expected) => assert.deepEqual(actual, expected);
    assert.equal(await page.getByRole('slider', { name: 'Horizontal single' }).count(), 1);
    assert.equal(await page.getByRole('slider', { name: 'Signed range' }).count(), 2);
    assert.equal(await thumb('single').getAttribute('aria-labelledby'), 'single-label');
    assert.equal(await thumb('vertical').getAttribute('aria-orientation'), 'vertical');
    assert.equal(await thumb('vertical').getAttribute('aria-valuemin'), '-20');
    assert.equal(await thumb('vertical').getAttribute('aria-valuemax'), '40');
    assert.equal(await thumb('single').getAttribute('aria-orientation'), 'horizontal');
    assert.equal(await page.evaluate(() => window.sliderRef.current.getElement() === document.querySelector('#single')), true);
    assert.equal(await page.locator('#single[data-host] [data-fill]').count(), 1);
    assert.equal(await thumb('single').getAttribute('data-thumb'), 'yes');
    assert.deepEqual(await Promise.all([val('range', 0), val('range', 1), val('vertical'), val('empty')]), [-10, 20, 10, -10]);
    const own = await painted('owned');
    assert.equal(await page.locator('#owned .p-slider-handle').count(), 0);
    assert.equal(await thumb('owned').getAttribute('data-own-handle'), 'yes');
    rgb([own.track[0], own.range[0], own.handle[0]], ['rgb(165, 173, 191)', 'rgb(105, 55, 170)', 'rgb(182, 51, 119)']);
    if (mode === 'static') {
        await page.locator('#scope').evaluate((node) => {
            const tokens = {
                'root-background': '#344f68',
                'root-hover-background': '#49647d',
                'root-size': '10px',
                'range-background': '#6937aa',
                'range-hover-background': '#834bbb',
                'handle-background': '#b63377',
                'handle-hover-background': '#a44764',
                'handle-active-background': '#2c4fa1',
                'handle-border-color': '#214a6c',
                'handle-hover-border-color': '#385684',
                'handle-active-border-color': '#233661',
                'handle-width': '20px',
                'handle-height': '22px',
                'handle-focus-ring-width': '3px',
                'handle-focus-ring-style': 'dashed',
                'handle-focus-ring-color': '#385684',
                'handle-focus-ring-offset': '3px'
            };
            for (const [name, value] of Object.entries(tokens)) {
                node.style.setProperty('--mantle-slider-' + name, value);
            }
        });
    }
    observations.rest = { single: await painted('single'), range: [await painted('range'), await painted('range', 1)], vertical: await painted('vertical'), disabled: await painted('disabled'), scope: await painted('scope'), own };
    assert.ok(Math.abs(observations.rest.single.pct[0] - 40) < 1);
    assert.ok(Math.abs(observations.rest.vertical.pct[1] - 50) < 2);
    if (!legacy) {
        rgb(
            [observations.rest.scope.track[0], observations.rest.scope.range[0], observations.rest.scope.handle[0], observations.rest.scope.handle[3], observations.rest.scope.handle[4]],
            ['rgb(52, 79, 104)', 'rgb(105, 55, 170)', 'rgb(182, 51, 119)', '20px', '22px']
        );
    }
    await capture('rest');
    await page.locator('#change').focus();
    await page.keyboard.press('Tab');
    assert.equal(await thumb('single').evaluate((node) => node === document.activeElement), true);
    observations.focus = await painted('single');
    assert.ok(observations.focus.focused);
    if (observations.focus.ring[0] === 'none' && observations.focus.ring[4] === 'none') {
        findings.push('no-distinct-keyboard-focus');
    }
    await capture('focus');
    for (const [key, expected] of [
        ['ArrowRight', 45],
        ['ArrowUp', 50],
        ['ArrowLeft', 45],
        ['ArrowDown', 40],
        ['PageUp', 90],
        ['PageDown', 40],
        ['Home', 0]
    ]) {
        await page.keyboard.press(key);
        assert.equal(await val('single'), expected, key);
    }
    await capture('minimum');
    await page.keyboard.press('End');
    assert.equal(await val('single'), 100);
    await capture('maximum');
    assert.equal((await logs()).filter((x) => x.id === 'single' && x.stage === 'end').length, 0);
    await thumb('vertical').press('ArrowUp');
    assert.equal(await val('vertical'), 15);
    await thumb('vertical').press('ArrowDown');
    assert.equal(await val('vertical'), 10);

    await thumb('scope').hover();
    observations.hover = await painted('scope');
    if (!legacy) {
        rgb([observations.hover.track[0], observations.hover.range[0], observations.hover.handle[0]], ['rgb(73, 100, 125)', 'rgb(131, 75, 187)', 'rgb(164, 71, 100)']);
    }
    await capture('scope-hover');
    await page.mouse.down();
    observations.active = await painted('scope');
    if (!legacy) {
        assert.equal(observations.active.handle[0], 'rgb(44, 79, 161)');
    }
    await capture('scope-active');
    await page.mouse.up();
    await page.mouse.move(2, 2);
    await thumb('scope').press('ArrowRight');
    observations.scopedFocus = await painted('scope');
    if (!legacy) {
        assert.deepEqual(observations.scopedFocus.ring.slice(0, 4), ['dashed', '3px', 'rgb(56, 86, 132)', '3px']);
    }

    await thumb('range').press('End');
    assert.equal(await val('range', 0), 20);
    assert.equal(await val('range', 1), 20);
    await thumb('range', 1).press('Home');
    assert.equal(await val('range', 1), 20);
    await capture('range-meet');
    if ((await thumb('disabled').getAttribute('aria-disabled')) !== 'true') {
        findings.push('disabled-aria-state-absent');
    }
    await thumb('disabled').press('ArrowRight');
    assert.equal(await val('disabled'), 35);
    assert.equal((await logs()).filter((x) => x.id === 'disabled').length, 0);
    await thumb('held').press('ArrowRight');
    assert.equal(await val('held'), 30);
    assert.equal((await logs()).filter((x) => x.id === 'held').at(-1)?.value, 35);
    await page.locator('#change').click();
    assert.equal(await val('held'), 70);
    await capture('controlled-update');

    const cdp = await page.context().newCDPSession(page);
    const bar = await page.locator('#touch').boundingBox();
    assert.ok(bar);
    const at = (ratio) => ({ x: bar.x + bar.width * ratio, y: bar.y + bar.height / 2 });
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    try {
        await send('touchStart', [at(0.2)]);
        await send('touchMove', [at(0.45)]);
        await send('touchMove', [at(0.7)]);
        await send('touchMove', [at(0.87)]);
        await send('touchEnd', []);
        assert.equal(await val('touch'), 85);
        const touchEvents = (await logs()).filter((x) => x.id === 'touch');
        assert.ok(touchEvents.filter((x) => x.stage === 'change').length >= 2);
        assert.deepEqual(
            touchEvents.filter((x) => x.stage === 'end').map((x) => [x.value, x.type]),
            [[85, 'touchend']]
        );
        await capture('touch-drag');
    } finally {
        await cdp.detach();
    }
    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#change').focus();
    await page.keyboard.press('Tab');
    await board.evaluate((node) => {
        node.style.backgroundColor = 'Canvas';
        node.style.color = 'CanvasText';
        document.body.style.backgroundColor = 'Canvas';
    });
    observations.forced = { single: await painted('single'), scope: await painted('scope'), disabled: await painted('disabled'), own: await painted('owned') };
    await capture('forced');
    assert.deepEqual(errors, []);
    return { observations, frames, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'slider-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { viewport: { width: 790, height: 690 }, deviceScaleFactor: 1, hasTouch: true }
});
assertPackedFrames(report, phases, ({ frames }) => frames);
const paired = report
    .filter((row) => row.mode === 'static')
    .map(({ theme, scheme, frames, observations }) => {
        const runtime = report.find((row) => row.mode === 'runtime' && row.theme === theme && row.scheme === scheme);
        assert.ok(runtime);
        return { theme, scheme, computedMatches: JSON.stringify(observations) === JSON.stringify(runtime.observations), differentFrames: phases.filter((phase) => frames[phase].sha256 !== runtime.frames[phase].sha256) };
    });
await writeFile(
    output + '.summary.json',
    JSON.stringify({ archive, contexts: report.length, screenshots: report.length * phases.length, comparisons: paired, findings: report.flatMap((row) => row.findings.map((kind) => [row.theme, row.scheme, row.mode, kind])) }, null, 2)
);
