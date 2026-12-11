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

const variants = [
    ['ordinary', {}],
    ['checked', { checked: true }],
    ['invalid', { invalid: true }],
    ['checked-invalid', { checked: true, invalid: true }],
    ['disabled', { disabled: true }],
    ['checked-disabled', { checked: true, disabled: true }],
    ['readonly', { readOnly: true }],
    ['checked-readonly', { checked: true, readOnly: true }]
];

function Fixture() {
    const [main, setMain] = useState('first');
    const [other, setOther] = useState('first');
    const [empty, setEmpty] = useState('');
    const [nativeValue, setNativeValue] = useState('a');
    const [rtl, setRtl] = useState('a');
    const ref = useRef(null);
    const inputRef = useRef(null);
    window.logs ??= [];
    window.refs = { ref, inputRef };
    const studio = { root: { background: '#eaf3fb', borderColor: '#334455', width: '26px', height: '26px' } };
    const record = (from, setValue) => (event) => {
        window.logs.push([from, event.value, event.checked, event.target.type, event.target.name, event.target.id]);
        setValue(event.value);
    };
    function radio(id, options, label = id) {
        return h('label', { className: 'cell', key: id, htmlFor: id }, h(RadioButton, { id: id + '-root', inputId: id, ...options }), h('span', null, label));
    }
    function group(id, name, choices, current, onChange, extras = {}) {
        return h(
            'fieldset',
            { id, dir: extras.dir },
            h('legend', null, id),
            choices.map(([value, props]) =>
                radio(
                    id + '-' + value,
                    {
                        name,
                        value,
                        checked: current === value,
                        onChange: record(id, onChange),
                        required: extras.required,
                        ...(extras.nativeNoValue ? {} : { pt: { input: { value } } }),
                        ...props
                    },
                    value
                )
            )
        );
    }
    return h(
        'section',
        { id: 'board' },
        h('button', { id: 'before', type: 'button' }, 'Before'),
        h(
            'div',
            { id: 'plate' },
            ...['outlined', 'filled'].map((variant) =>
                h(
                    'fieldset',
                    { id: variant, key: variant },
                    h('legend', null, variant),
                    variants.map(([name, props]) => radio(variant + '-' + name, { ...props, variant }, name))
                )
            )
        ),
        h(
            'div',
            { id: 'forms' },
            h(
                'form',
                {
                    id: 'primary',
                    onReset: () => {
                        setMain('first');
                        setEmpty('');
                    }
                },
                group('main', 'choice', [['first'], ['second'], ['locked', { readOnly: true }], ['disabled', { disabled: true }]], main, setMain),
                group('empty', 'required', [['a'], ['b']], empty, setEmpty, { required: true }),
                h('button', { id: 'reset', type: 'reset' }, 'Reset form')
            ),
            h('form', { id: 'secondary' }, group('other', 'choice', [['first'], ['second']], other, setOther), group('value', 'native-value', [['a'], ['b']], nativeValue, setNativeValue, { nativeNoValue: true })),
            group('rtl', 'rtl', [['a'], ['b']], rtl, setRtl, { dir: 'rtl' })
        ),
        h(
            'fieldset',
            { id: 'api' },
            h('legend', null, 'API'),
            h('span', { id: 'nameBy' }, 'Labelled by'),
            radio(
                'named',
                { 'aria-labelledby': 'nameBy', 'aria-describedby': 'help', name: 'named', ref, inputRef, pt: { root: { 'data-part': 'root' }, input: { 'data-part': 'input' }, box: { 'data-part': 'box' }, icon: { 'data-part': 'icon' } } },
                'named'
            ),
            h('span', { id: 'help' }, 'Help text'),
            radio('aria', { 'aria-label': 'Explicit accessible label' }, 'label'),
            radio('unstyled', { unstyled: true, checked: true, name: 'native-only' }, 'unstyled'),
            radio('scoped', { dt: studio, name: 'scoped' }, 'scoped'),
            radio('ordinary', { name: 'normal-control' }, 'comparison'),
            radio('reject', { checked: false, value: 'reject', onChange: record('reject', () => {}) }, 'parent declines'),
            radio(
                'prevent',
                {
                    checked: false,
                    value: 'prevent',
                    onChange: (event) => {
                        window.logs.push(['prevent']);
                        event.preventDefault();
                    }
                },
                'parent cancels'
            ),
            radio('checked-callback', { checked: true, value: 'selected', onChange: record('checked-callback', () => {}) }, 'selected again')
        )
    );
}

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { RadioButton } from '@mantle-ui/react/radiobutton';",
    'IMPORT_PRESET',
    'const variants = ' + JSON.stringify(variants) + ';',
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));"
].join('\n');

const all = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald'] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const states = ['normal', 'unchecked-hover', 'checked-hover', 'active-press', 'keyboard-focus', 'selected', 'forced-colors'];
assert.equal(all.length, legacy ? 1 : 59);
assert.ok(themes.every((name) => all.includes(name)));
await mkdir(screenshots, { recursive: true });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const board = page.locator('#board');
    await board.waitFor();
    await board.evaluate((node) => {
        node.style.cssText = 'padding:14px;font:14px Arial;max-width:866px';
        const paint = getComputedStyle(node.querySelector('.p-radiobutton'));
        node.style.backgroundColor = paint.getPropertyValue('--mantle-surface-ground').trim() || paint.getPropertyValue('--surface-ground').trim() || '#ffffff';
        node.style.color = paint.getPropertyValue('--mantle-text-color').trim() || paint.getPropertyValue('--text-color').trim() || '#111111';
        const css = document.createElement('style');
        css.textContent =
            '#board button{font:14px Arial;background:#fff;color:#111;border:1px solid #888;padding:4px} #board fieldset{margin:8px 0;border:1px solid #80808056;padding:7px;min-width:0} #forms{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px} #board .cell{display:inline-flex;align-items:center;gap:5px;margin:6px;min-height:27px}';
        document.head.append(css);
    });
    if (!legacy && mode === 'static') {
        await page.locator('#scoped-root').evaluate((node) => {
            node.style.setProperty('--mantle-radiobutton-root-width', '26px');
            node.style.setProperty('--mantle-radiobutton-root-height', '26px');
            node.style.setProperty('--mantle-radiobutton-root-background', '#eaf3fb');
            node.style.setProperty('--mantle-radiobutton-root-border-color', '#334455');
        });
    }
    const input = (id) => page.locator('#' + id);
    const label = (id) => page.locator('label[for="' + id + '"]');
    const logs = () => page.evaluate(() => window.logs);
    const formData = (id) => input(id).evaluate((form) => Object.fromEntries(new FormData(form)));
    const paint = (id) =>
        input(id).evaluate((node) => {
            const owner = node.closest('.p-radiobutton');
            const box = owner?.querySelector('.p-radiobutton-box');
            let dot = owner?.querySelector('.p-radiobutton-icon');
            const boxStyle = box ? getComputedStyle(box) : null;
            const text = boxStyle ? boxStyle.color : null;
            const dotStyle = dot ? getComputedStyle(dot) : null;
            const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            function color(style) {
                swatch.clearRect(0, 0, 1, 1);
                swatch.fillStyle = style;
                swatch.fillRect(0, 0, 1, 1);
                return Array.from(swatch.getImageData(0, 0, 1, 1).data);
            }
            const over = (fg, bg) => fg.slice(0, 3).map((value, index) => (value * fg[3] + bg[index] * (255 - fg[3])) / 255);
            const light = (rgb) =>
                rgb.reduce((sum, value, index) => {
                    const component = value / 255;
                    return sum + [0.2126, 0.7152, 0.0722][index] * (component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4);
                }, 0);
            let dotContrast = null;
            if (boxStyle && dotStyle) {
                const fill = over(color(boxStyle.backgroundColor), color(getComputedStyle(node.closest('#board')).backgroundColor));
                const shades = [light(fill), light(over(color(dotStyle.backgroundColor), fill))].sort((a, b) => b - a);
                const matrix = dotStyle.transform === 'none' ? null : new DOMMatrix(dotStyle.transform);
                dotContrast = dotStyle.visibility === 'visible' && Number(dotStyle.opacity) > 0 && parseFloat(dotStyle.width) > 0 && (!matrix || matrix.a > 0) ? Number(((shades[0] + 0.05) / (shades[1] + 0.05)).toFixed(3)) : null;
            }

            if (dot && !dot.className.includes('radiobutton-icon')) {
                dot = null;
            }

            return {
                native: node.checked,
                disabled: node.disabled,
                readOnly: node.readOnly,
                visibleChecked: owner?.classList.contains('p-highlight') ?? null,
                variant: owner?.classList.contains('p-variant-filled') ?? null,
                box: boxStyle ? [boxStyle.width, boxStyle.height, boxStyle.borderRadius, boxStyle.borderTopColor, boxStyle.backgroundColor, text, boxStyle.boxShadow, boxStyle.outlineStyle, boxStyle.outlineWidth] : null,
                dot: dot ? [getComputedStyle(dot).backgroundColor, getComputedStyle(dot).opacity, getComputedStyle(dot).visibility, getComputedStyle(dot).width, getComputedStyle(dot).transform] : null,
                dotContrast,
                ownerOpacity: owner ? getComputedStyle(owner).opacity : null,
                focused: node.matches(':focus-visible'),
                inputOpacity: getComputedStyle(node).opacity,
                direction: getComputedStyle(node).direction
            };
        });
    const check = (id) => input(id).isChecked();
    const findings = [];
    const metrics = {};
    const captures = {};
    async function capture(state, details) {
        metrics[state] = details;
        const path = join(screenshots, [theme, scheme, mode, state].join('-') + '.png');
        const buffer = await board.screenshot({ path, animations: 'disabled' });
        captures[state] = { path, sha256: createHash('sha256').update(buffer).digest('hex') };
    }
    const raster = (o) => JSON.stringify([o.box, o.dot, o.ownerOpacity]);
    const paints = async () => Object.fromEntries(await Promise.all(['outlined', 'filled'].flatMap((variant) => variants.map(([name]) => variant + '-' + name)).map(async (id) => [id, await paint(id)])));

    await page.mouse.move(2, 2);
    const normal = await paints();
    for (const [id, snap] of Object.entries(normal)) {
        const [variant, ...state] = id.split('-');
        assert.equal(snap.native, state.includes('checked'), id);
        assert.equal(snap.disabled, state.includes('disabled'), id);
        assert.equal(snap.readOnly, state.includes('readonly'), id);
        assert.equal(snap.visibleChecked, snap.native, id);
        assert.ok(parseFloat(snap.box[0]) > 0 && parseFloat(snap.box[1]) > 0);
        if (!legacy) {
            assert.equal(snap.variant, variant === 'filled', id);
        }
    }
    for (const variant of ['outlined', 'filled']) {
        assert.notEqual(raster(normal[variant + '-ordinary']), raster(normal[variant + '-checked']));
        assert.notEqual(normal[variant + '-invalid'].box[3], normal[variant + '-ordinary'].box[3]);
        assert.ok(Number(normal[variant + '-disabled'].ownerOpacity) < 1);
    }
    assert.equal(await page.getByRole('radio', { name: 'Labelled by' }).count(), 1);
    assert.equal(await page.getByRole('radio', { name: 'Explicit accessible label' }).count(), 1);
    assert.deepEqual(
        await input('named-root')
            .locator('[data-part]')
            .evaluateAll((nodes) => nodes.map((node) => node.dataset.part)),
        ['input', 'box', 'icon']
    );
    assert.equal(await input('named-root').getAttribute('data-part'), 'root');
    assert.equal(await input('named').getAttribute('aria-describedby'), 'help');
    assert.equal(await page.evaluate(() => window.refs.ref.current.getInput() === window.refs.inputRef.current), true);
    assert.equal(await page.evaluate(() => window.refs.ref.current.getElement().id), 'named-root');
    assert.equal(await input('unstyled').evaluate((node) => !node.classList.contains('p-radiobutton-input') && getComputedStyle(node).opacity === '1'), true);

    if (!legacy) {
        const scoped = await paint('scoped');
        const other = await paint('ordinary');
        assert.deepEqual(scoped.box.slice(0, 5), ['26px', '26px', other.box[2], 'rgb(51, 68, 85)', 'rgb(234, 243, 251)']);
        assert.notEqual(other.box[4], scoped.box[4]);
    }
    if (raster(normal['outlined-ordinary']) === raster(normal['filled-ordinary'])) {
        findings.push('filled-outline-computed-paint-identical');
    }
    for (const variant of ['outlined', 'filled']) {
        const ratio = normal[variant + '-checked'].dotContrast;
        if (ratio === null || ratio < 3) {
            findings.push(variant + '-checked-dot-low-contrast');
        }
    }
    await capture('normal', normal);

    await input('outlined-ordinary').hover();
    await capture('unchecked-hover', await paint('outlined-ordinary'));
    await input('filled-checked').hover();
    await capture('checked-hover', await paint('filled-checked'));
    await page.mouse.down();
    await capture('active-press', await paint('filled-checked'));
    await page.mouse.move(2, 2);
    await page.mouse.up();
    const beforeFocus = await paint('main-first');
    await input('before').focus();
    await input('main-first').press('Tab');
    await input('main-first').focus();
    assert.equal((await paint('main-first')).focused, true);
    const focused = await paint('main-first');
    if (raster(beforeFocus) === raster(focused)) {
        findings.push('ordinary-keyboard-focus-no-visible-indicator');
    }
    await capture('keyboard-focus', focused);

    assert.equal(await input('primary').evaluate((form) => form.checkValidity()), false);
    await input('main-first').press('ArrowRight');
    assert.equal(await check('main-second'), true);
    assert.equal(await check('other-first'), true);
    assert.deepEqual((await logs()).at(-1), ['main', 'second', true, 'radio', 'choice', 'main-second-root']);
    if (!legacy) {
        const count = (await logs()).length;
        for (const activation of [() => input('main-locked').click(), () => label('main-locked').click(), () => input('main-locked').press('Space'), () => input('main-second').press('ArrowRight')]) {
            await activation();
            assert.equal(await check('main-locked'), false);
            assert.equal(await check('main-second'), true);
            assert.equal((await logs()).length, count);
        }
    }
    await label('main-disabled').click({ force: true });
    assert.equal(await check('main-disabled'), false);
    await label('main-first').click();
    assert.equal(await check('main-first'), true);
    await input('main-first').press('Tab');
    assert.equal(await input('empty-a').evaluate((node) => document.activeElement === node), true);
    await page.keyboard.press('Space');
    assert.equal(await check('empty-a'), true);
    assert.deepEqual(await formData('primary'), { choice: 'first', required: 'a' });
    assert.equal(await input('primary').evaluate((form) => form.checkValidity()), true);
    await input('rtl-a').press('ArrowDown');
    assert.equal(await check('rtl-b'), true);
    assert.equal((await paint('rtl-b')).direction, 'rtl');
    await input('rtl-b').press('ArrowUp');
    assert.equal(await check('rtl-a'), true);
    await label('other-second').click();
    await input('reset').click();
    assert.deepEqual(await formData('primary'), { choice: 'first' });
    assert.equal(await check('other-second'), true);

    const usualNativeValue = await formData('secondary');
    if (usualNativeValue['native-value'] !== 'a') {
        findings.push('value-prop-not-reflected-in-native-form-data');
    }
    const beforeClick = (await logs()).length;
    await input('checked-callback').click();
    assert.equal((await logs()).length, beforeClick);
    await input('prevent').click();
    assert.equal(await check('prevent'), false);
    await input('reject').click();
    if (await check('reject')) {
        findings.push('declined-controlled-selection-leaves-native-checked');
    }
    await capture('selected', { first: await paint('main-first'), second: await paint('other-second'), form: await formData('primary'), usualNativeValue });

    await page.emulateMedia({ forcedColors: 'active' });
    await page.keyboard.press('Tab');
    await input('outlined-checked').focus();
    const forced = { checked: await paint('outlined-checked'), unchecked: await paint('outlined-ordinary') };
    assert.equal(forced.checked.focused, true);
    await capture('forced-colors', forced);
    if ((forced.checked.box[7] === 'none' || forced.checked.box[8] === '0px') && forced.checked.box[6] === 'none' && forced.checked.box[3] === forced.unchecked.box[3]) {
        findings.push('forced-colors-focus-box-has-no-outline');
    }
    if (forced.checked.box[4] === forced.unchecked.box[4] && (forced.checked.dotContrast === null || forced.checked.dotContrast < 3)) {
        findings.push('forced-colors-selected-dot-matches-background');
    }
    assert.deepEqual(errors, []);
    return { captures, metrics, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'radiobutton-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 910, height: 740 } }
});

assertPackedFrames(report, states, ({ captures }) => captures);

const comparisons = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const paired = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        assert.ok(paired);
        const differentFrames = states.filter((state) => base.captures[state].sha256 !== paired.captures[state].sha256);
        return { theme: base.theme, scheme: base.scheme, differentFrames, computedMatches: JSON.stringify(base.metrics) === JSON.stringify(paired.metrics) };
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((kind) => ({ kind, theme, mode, scheme })));
await writeFile(output + '.summary.json', JSON.stringify({ archive, contexts: report.length, screenshots: report.length * states.length, comparisons, findings }, null, 2));
