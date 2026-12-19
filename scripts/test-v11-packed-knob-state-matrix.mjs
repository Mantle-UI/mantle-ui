/* Documented Knob keyboard/pointer/touch, accessibility, and exact painted state in an installed package. */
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
    const [value, setValue] = useState(-20);
    const [touch, setTouch] = useState(20);
    const [held, setHeld] = useState(25);
    const [blocked, setBlocked] = useState(0);
    const reference = useRef(null);
    window.knobRef = reference;
    window.knobLog ??= [];
    const select = (name, set) => (event) => {
        window.knobLog.push({ name, event });
        set?.(event.value);
    };
    const stop = () => setBlocked((current) => current + 1);
    const dial = (id, label, options) => h('section', { key: id, id: id + '-row' }, h('h2', { id: id + '-label' }, label), h(Knob, { id, ...options }));
    const sticky = h(
        'style',
        null,
        '#board{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px;font:14px Arial;}#board section{border:1px solid currentColor;padding:8px;min-height:110px;} #board h2{font-size:14px;margin:0 0 6px;} #board button{justify-self:start;align-self:start;} #board #touch-row{touch-action:none;} #board svg{display:block;} #custom .custom-range,#custom .custom-value{fill:none;}'
    );
    const slots = {
        root: { 'data-part': 'host' },
        svg: { 'data-part': 'dial' },
        range: { 'data-part': 'track', stroke: '#5783aa' },
        value: { 'data-part': 'progress' },
        label: { 'data-part': 'caption', fill: '#b63377' }
    };
    return h(
        'div',
        null,
        sticky,
        h(Card, { id: 'surface', style: { position: 'absolute', width: '0px', height: '0px', visibility: 'hidden', overflow: 'hidden' } }),
        h(
            'div',
            { id: 'board' },
            h('button', { id: 'before', type: 'button' }, 'Before'),
            h('button', { id: 'update', type: 'button', onClick: () => setHeld(75) }, 'Set controlled value to 75'),
            h('output', { id: 'blocked' }, blocked),
            h('span', { id: 'canvas-text', style: { color: 'CanvasText' } }, 'System text reference'),
            dial('main', 'Setpoint', { ariaLabelledby: 'main-label', ref: reference, size: 130, min: -100, max: 100, step: 5, value, valueTemplate: '{value} °C', name: 'setpoint', onChange: select('main', setValue), pt: slots }),
            dial('disabled', 'Disabled', { ariaLabel: 'Disabled', size: 80, value: 35, disabled: true, onChange: stop }),
            dial('readonly', 'Read-only', { ariaLabel: 'Read-only', size: 80, value: 35, readOnly: true, onChange: stop }),
            dial('touch', 'Touch device', { ariaLabel: 'Touch device', size: 120, min: 0, max: 100, step: 5, value: touch, onChange: select('touch', setTouch) }),
            dial('held', 'Controlled', { ariaLabel: 'Controlled', size: 80, value: held, strokeWidth: 7, onChange: select('held') }),
            dial('hidden', 'Without caption', { ariaLabel: 'Without caption', size: 95, value: 60, showValue: false, strokeWidth: 5 }),
            dial('painted', 'Explicit colors', { ariaLabel: 'Explicit colors', size: 115, value: 66, rangeColor: '#a5adbf', valueColor: '#9b31f5', textColor: '#8d25db' }),
            dial('unstyled', 'Unstyled', {
                ariaLabel: 'Unstyled',
                size: 80,
                value: 35,
                unstyled: true,
                pt: { root: { 'data-unstyled': 'yes' }, svg: { 'data-plain-svg': 'yes' }, range: { 'data-plain-range': 'yes' }, value: { 'data-plain-value': 'yes' }, label: { 'data-plain-label': 'yes' } }
            }),
            dial('default', 'Default colors', { ariaLabel: 'Default colors', size: 100, value: 40 }),
            dial('scope', 'Scoped tokens', { ariaLabel: 'Scoped tokens', size: 100, value: 40, dt: { range: { color: '#344f68', hoverColor: '#49647d' }, value: { color: '#6937aa', hoverColor: '#834bbb' }, text: { color: '#345f7e' } } }),
            h('button', { id: 'after', type: 'button' }, 'After')
        )
    );
}
const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { Knob } from '@mantle-ui/react/knob';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    App.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));"
].join('\n');

async function point(knob, angle) {
    const box = await knob.boundingBox();
    assert.ok(box);
    const radians = (angle * Math.PI) / 180;
    return { x: Math.round(box.x + box.width * (0.5 + 0.39 * Math.cos(radians))), y: Math.round(box.y + box.height * (0.5 - 0.39 * Math.sin(radians))) };
}

const phases = ['rest', 'focus', 'minimum', 'maximum', 'held-update', 'touch-drag', 'forced'];
await mkdir(screenshots, { recursive: true });
const manifest = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map((row) => row.name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? manifest;

async function verify(page, url, mode, scheme, theme) {
    const observations = {};
    const findings = [];
    const frames = {};
    const errors = [];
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
    const slider = (id) => page.locator('#' + id + ' svg');
    const status = async (id) => Number(await slider(id).getAttribute('aria-valuenow'));
    const record = () => page.evaluate(() => window.knobLog);
    const paint = (id) =>
        slider(id).evaluate((node) => {
            const current = getComputedStyle(node);
            const box = node.getBoundingClientRect();
            const stroke = [...node.querySelectorAll('path')].map((path) => {
                const p = getComputedStyle(path);
                return { stroke: p.stroke, fill: p.fill, geom: path.getAttribute('d'), width: p.strokeWidth };
            });
            const text = node.querySelector('text');
            return {
                size: [box.width, box.height],
                opacity: getComputedStyle(node.parentElement).opacity,
                stroke,
                label: text ? { content: text.textContent, fill: getComputedStyle(text).fill, font: getComputedStyle(text).fontSize } : null,
                ring: [current.outlineStyle, current.outlineColor, current.outlineWidth, current.outlineOffset, current.boxShadow],
                visibleFocus: node.matches(':focus-visible')
            };
        });
    const shot = async (phase) => {
        const file = join(screenshots, [theme, scheme, mode, phase].join('-') + '.png');
        const png = await board.screenshot({ path: file, animations: 'disabled' });
        frames[phase] = { file, sha256: createHash('sha256').update(png).digest('hex') };
    };
    const main = slider('main');
    const disabled = slider('disabled');
    const readonly = slider('readonly');
    assert.equal(await page.getByRole('slider', { name: 'Setpoint' }).count(), 1);
    assert.deepEqual(await main.evaluate((node) => [node.getAttribute('aria-valuemin'), node.getAttribute('aria-valuemax'), node.getAttribute('aria-labelledby')]), ['-100', '100', 'main-label']);
    assert.equal(await status('main'), -20);
    assert.equal(await page.evaluate(() => window.knobRef.current.getElement() === document.querySelector('#main')), true);
    assert.equal(await page.locator('#main').getAttribute('data-part'), 'host');
    assert.equal(await main.getAttribute('data-part'), 'dial');
    assert.equal(await main.locator('path[data-part="track"]').count(), 1);
    assert.equal(await main.locator('path[data-part="progress"]').count(), 1);
    assert.equal(await main.locator('text[data-part="caption"][name="setpoint"]').textContent(), '-20 °C');
    assert.equal(await page.locator('#unstyled .p-knob-text').count(), 0);
    assert.equal(await slider('unstyled').locator('[data-plain-label]').count(), 1);
    assert.equal(await slider('hidden').locator('text').count(), 0);
    assert.equal(await slider('hidden').locator('path[stroke-width="5"]').count(), 2);
    const labels = { main: '-20 °C', held: '25', painted: '66', default: '40' };
    for (const id of Object.keys(labels)) {
        assert.equal(await slider(id).locator('text').textContent(), labels[id]);
    }
    const explicit = await paint('painted');
    assert.deepEqual(
        explicit.stroke.map((part) => part.stroke),
        ['rgb(165, 173, 191)', 'rgb(155, 49, 245)']
    );
    assert.equal(explicit.label.fill, 'rgb(141, 37, 219)');
    if (mode === 'static') {
        await page.locator('#scope').evaluate((node) => {
            const palette = { 'range-color': '#344f68', 'range-hover-color': '#49647d', 'value-color': '#6937aa', 'value-hover-color': '#834bbb', 'text-color': '#345f7e' };
            for (const [name, value] of Object.entries(palette)) {
                node.style.setProperty('--mantle-knob-' + name, value);
            }
        });
    }
    if (!legacy) {
        const scope = await paint('scope');
        assert.deepEqual(
            scope.stroke.map((part) => part.stroke),
            ['rgb(52, 79, 104)', 'rgb(105, 55, 170)']
        );
        assert.equal(scope.label.fill, 'rgb(52, 95, 126)');
    }
    observations.rest = await paint('default');
    observations.scope = await paint('scope');
    observations.disabled = await paint('disabled');
    observations.readonly = await paint('readonly');
    if ((await readonly.getAttribute('aria-readonly')) !== 'true') {
        findings.push('readonly-aria-state-absent');
    }
    if ((await disabled.getAttribute('aria-disabled')) !== 'true') {
        findings.push('disabled-aria-state-absent');
    }
    await shot('rest');

    await page.locator('#update').focus();
    await page.keyboard.press('Tab');
    assert.equal(await main.evaluate((node) => node === document.activeElement), true);
    observations.focus = await paint('main');
    assert.ok(observations.focus.visibleFocus);
    if (observations.focus.ring[0] === 'none' && observations.focus.ring[4] === 'none') {
        findings.push('keyboard-focus-no-distinct-ring');
    }
    await shot('focus');
    for (const [key, expected] of [
        ['ArrowRight', -15],
        ['ArrowUp', -10],
        ['ArrowLeft', -15],
        ['ArrowDown', -20],
        ['PageUp', 30],
        ['PageDown', -20],
        ['Home', -100]
    ]) {
        await page.keyboard.press(key);
        assert.equal(await status('main'), expected, key);
    }
    observations.min = await paint('main');
    await shot('minimum');
    await page.keyboard.press('End');
    assert.equal(await status('main'), 100);
    observations.max = await paint('main');
    await shot('maximum');
    assert.notEqual(observations.min.stroke[1].geom, observations.max.stroke[1].geom);
    assert.match(observations.max.stroke[1].geom, /^M [\d.]+ [\d.]+ A /);
    await page.keyboard.press('ArrowUp');
    assert.equal(await status('main'), 100);
    const recent = (await record()).filter((row) => row.name === 'main');
    assert.deepEqual(
        recent.map((row) => row.event.value),
        [-15, -10, -15, -20, 30, -20, -100, 100, 100]
    );
    assert.deepEqual(Object.keys(recent[0].event), ['value']);

    await page.keyboard.press('Tab');
    assert.equal(await readonly.evaluate((node) => node === document.activeElement), true);
    await readonly.press('PageDown');
    await disabled.press('End');
    assert.equal(await status('readonly'), 35);
    assert.equal(await status('disabled'), 35);
    assert.equal(await page.locator('#blocked').textContent(), '0');
    await slider('held').press('ArrowUp');
    assert.equal(await status('held'), 25, 'The owning application can reject a proposed value');
    await page.locator('#update').click();
    assert.equal(await status('held'), 75);
    await shot('held-update');

    const cdp = await page.context().newCDPSession(page);
    const touch = slider('touch');
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    try {
        await send('touchStart', [await point(touch, 180)]);
        await send('touchMove', [await point(touch, 130)]);
        await send('touchMove', [await point(touch, 40)]);
        await send('touchMove', [await point(touch, 0)]);
        await send('touchEnd', []);
        assert.equal(await status('touch'), 80);
        assert.ok((await record()).filter((x) => x.name === 'touch').length >= 2);
        await shot('touch-drag');
    } finally {
        await cdp.detach();
    }

    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#update').focus();
    await page.keyboard.press('Tab');
    const themeCanvas = await board.evaluate((node) => {
        node.style.backgroundColor = 'Canvas';
        node.style.color = 'CanvasText';
        document.body.style.backgroundColor = 'Canvas';
        return getComputedStyle(node).backgroundColor;
    });
    observations.forced = { canvas: themeCanvas, default: await paint('default'), keyboard: await paint('main'), explicit: await paint('painted') };
    await shot('forced');
    assert.deepEqual(errors, []);
    return { observations, frames, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'knob-state-matrix',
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
