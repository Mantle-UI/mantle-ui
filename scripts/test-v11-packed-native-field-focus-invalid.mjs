import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

// These native fields share structural CSS, but each owns its theme values.
const specimen = String.raw`
import { createElement as h, version } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { AutoComplete } from '@mantle-ui/react/autocomplete';
import { InputMask } from '@mantle-ui/react/inputmask';
import { InputNumber } from '@mantle-ui/react/inputnumber';
import { InputOtp } from '@mantle-ui/react/inputotp';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputTextarea } from '@mantle-ui/react/inputtextarea';
import { Mention } from '@mantle-ui/react/mention';
import { Password } from '@mantle-ui/react/password';
IMPORT_PRESET
const config = { theme: PRESET, cssTransition: false, ripple: false };
const fields = [
    ['inputtext', InputText],
    ['inputtextarea', InputTextarea],
    ['inputmask', InputMask, { mask: '99/99' }],
    ['inputnumber', InputNumber],
    ['inputotp', InputOtp, { length: 4 }],
    ['password', Password, { feedback: false }],
    ['autocomplete', AutoComplete, { suggestions: [] }],
    ['mention', Mention, { suggestions: [] }]
];
const modes = ['normal', 'invalid', 'filled', 'filled-invalid'];
function Field({ name, Component, props, mode }) {
    const id = name + '-' + mode;
    const invalid = mode.endsWith('invalid');
    const filled = mode.startsWith('filled');
    const fieldProps = { ...props, invalid, variant: filled ? 'filled' : 'outlined' };
    // Mention does not expose a stock invalid prop; the other rows test real component error states.
    return h(
        'section',
        { 'data-case': id, className: filled ? 'p-input-filled' : undefined },
        h('button', { type: 'button', 'data-before': true }, 'Before ' + id),
        h('div', { 'data-field': true }, h(Component, name === 'mention' ? { ...props, inputClassName: invalid ? 'p-invalid' : undefined } : fieldProps))
    );
}
const style = document.createElement('style');
style.textContent = 'html{font-size:14px} body{margin:0} #matrix{padding:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font:14px system-ui} [data-case]{display:grid;justify-items:start;gap:6px;min-width:0} [data-field]{max-width:100%;padding:5px;min-height:44px} #outside{margin:10px} [data-field] input,[data-field] textarea{caret-color:transparent}';
document.head.append(style);
createRoot(document.querySelector('#app')).render(h(MantleProvider, { themeMode: 'controlled', value: config },
    h('button', { type: 'button', id: 'outside' }, 'Outside'),
    h('div', { id: 'matrix', 'data-react-version': version }, fields.flatMap(([name, Component, props]) => modes.map((mode) =>
        h(Field, { key: name + '-' + mode, name, Component, props, mode }))))
));
`;

const location = process.argv[2];
assert.ok(location, 'Pass the extracted package or its installation path.');
const packageRoot = path.resolve(location);
const baselineMode = process.env.MANTLE_TEST_V10_STATIC === '1';
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const visualThemes = new Set((process.env.MANTLE_TEST_VISUAL_THEMES || 'lara-dark-cyan,lara-light-indigo,aura-dark-emerald,mdc-light-indigo').split(','));
const fields = (process.env.MANTLE_TEST_FIELDS || 'inputtext,inputtextarea,inputmask,inputnumber,inputotp,password,autocomplete,mention').split(',');
assert.ok(fields.every((name) => /^[a-z]+$/.test(name)));
if (screenshots) await mkdir(screenshots, { recursive: true });

const known = new Set(['normal', 'invalid', 'filled', 'filled-invalid']);

const readPaint = (field) =>
    field.evaluate((node) => {
        const style = getComputedStyle(node);
        return {
            active: node === document.activeElement,
            ariaInvalid: node.getAttribute('aria-invalid'),
            border: ['Top', 'Right', 'Bottom', 'Left'].map((side) => [style['border' + side + 'Color'], style['border' + side + 'Style'], style['border' + side + 'Width']]),
            shadow: style.boxShadow,
            outline: [style.outlineColor, style.outlineStyle, style.outlineWidth, style.outlineOffset]
        };
    });

const verify = async (page, url, delivery, scheme, theme) => {
    await page.goto(url);
    const matrix = page.locator('#matrix');
    assert.match(await matrix.getAttribute('data-react-version'), /^19\./);
    await page.evaluate(() => document.fonts.ready);
    const outside = page.locator('#outside');
    const outcome = {};
    for (const name of fields) {
        for (const mode of known) {
            const id = name + '-' + mode;
            const section = matrix.locator('[data-case=' + id + ']');
            const wrapper = section.locator('[data-field]');
            const field = section.locator('input:not([type=hidden]), textarea').first();
            const anchor = section.locator('[data-before]');
            await section.scrollIntoViewIfNeeded();
            await outside.focus();
            await page.mouse.move(0, 0);
            const rest = await readPaint(field);
            if (mode.endsWith('invalid')) {
                assert.equal(rest.ariaInvalid === 'true' || (await wrapper.locator('.p-invalid').count()) > 0, true, id + ' is visibly marked invalid');
            }
            await field.hover();
            const hover = await readPaint(field);
            await field.click();
            const click = await readPaint(field);
            assert.ok(click.active, id + ' receives actual pointer focus');
            await anchor.focus();
            await page.mouse.move(0, 0);
            await page.keyboard.press('Tab');
            const tab = await readPaint(field);
            assert.ok(tab.active, id + ' is reachable with Tab');
            if (screenshots && visualThemes.has(theme) && !mode.startsWith('filled')) {
                await wrapper.screenshot({ animations: 'disabled', path: path.join(screenshots, [theme, scheme, delivery, id, 'tab'].join('-') + '.png') });
            }
            outcome[id] = { rest, hover, click, tab };
        }
    }
    return { outcome };
};

const manifest = baselineMode ? null : JSON.parse(await readFile(path.join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const presetNames = process.env.MANTLE_TEST_THEMES ? undefined : baselineMode ? undefined : [...manifest.map(({ name }) => name), 'aura'];
assert.ok(!baselineMode || (process.env.MANTLE_TEST_THEMES || '').split(',').length === 1, 'Run one v10 theme per invocation.');
const result = await runPackedAuraBrowser({
    fixture: specimen,
    verify,
    name: 'form-focus-invalid',
    presetNames,
    useInstalledPackage: !baselineMode,
    pageOptions: { viewport: { width: 1400, height: 900 } },
    v10CssPath: 'resources/themes/' + process.env.MANTLE_TEST_THEMES + '/theme.css'
});
const differences = [];
if (!baselineMode) {
    for (const fixed of result.filter(({ mode }) => mode === 'static')) {
        const adaptive = result.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === fixed.theme && scheme === fixed.scheme);
        assert.ok(adaptive);
        for (const field of Object.keys(fixed.outcome)) {
            for (const state of Object.keys(fixed.outcome[field])) {
                const before = fixed.outcome[field][state];
                const after = adaptive.outcome[field][state];
                if (!isDeepStrictEqual(before, after)) {
                    differences.push({ theme: fixed.theme, scheme: fixed.scheme, field, state, before, after });
                }
            }
        }
    }
}
const summary = { scenes: result.length, observedPerScene: fields.length * known.size * 4, differences };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.exitCode = differences.length ? 1 : 0;
