/* InputText size tokens must not replace the ordinary author cascade. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { definePreset } from '@mantle-ui/react/themes';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputTextarea } from '@mantle-ui/react/inputtextarea';
import { AutoComplete } from '@mantle-ui/react/autocomplete';
import { InputNumber } from '@mantle-ui/react/inputnumber';
import { Password } from '@mantle-ui/react/password';
IMPORT_PRESET
const selected = PRESET, custom = {
    small: { fontSize: '11px', paddingX: '9px', paddingY: '7px' },
    large: { fontSize: '24px', paddingX: '15px', paddingY: '12px' }
};
const customTheme = selected ? { preset: definePreset(selected.preset, { components: { inputtext: custom } }) } : undefined;
const customCss = selected ? {} : Object.fromEntries(Object.entries(custom).flatMap(([name, value]) => [
    ['--mantle-inputtext-' + name + '-font-size', value.fontSize],
    ['--mantle-inputtext-' + name + '-padding-x', value.paddingX],
    ['--mantle-inputtext-' + name + '-padding-y', value.paddingY]
]));
const css = document.createElement('style');
css.textContent =
    'body{margin:0}#capture{width:1100px;padding:20px;box-sizing:border-box;font:14px system-ui}' +
    '.plate{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-block:12px}' +
    '.plate label{display:grid;justify-items:start;align-content:start;gap:4px}.plate input,.plate textarea{max-width:100%}' +
    '.consumer-typography.author .p-component{font-size:21px;padding:4px 17px}' +
    '.consumer-typography.author .inline-size{font-size:23px!important;padding:2px 6px!important}';
document.head.append(css);

function fields(prefix, extras) {
    const field = (name, props = {}) => [name, h(InputText, { id: prefix + name, placeholder: name, ...props })];
    const entries = [
        field('normal'),
        field('small', { size: 'small' }),
        field('large', { className: 'p-inputtext-lg' }),
        field('inline', { size: 'small', className: 'inline-size', style: { fontSize: '22px', padding: '3px 8px' } }),
        ...(extras ? [
            field('native', { size: 7 }),
            field('bare', { size: 'small', unstyled: true }),
            ['raw', h('input', { id: prefix + 'raw', className: 'p-inputtext p-component p-inputtext-sm', placeholder: 'Raw input' })],
            ['textarea', h(InputTextarea, { id: prefix + 'textarea', className: 'p-inputtext-sm', placeholder: 'Textarea', rows: 1 })],
            ['autocomplete', h(AutoComplete, { inputId: prefix + 'autocomplete', placeholder: 'AutoComplete', suggestions: [] })],
            ['number', h(InputNumber, { inputId: prefix + 'number', placeholder: 'InputNumber' })],
            ['password', h(Password, { inputId: prefix + 'password', placeholder: 'Password', feedback: false })]
        ] : [])
    ];

    return entries.map(([name, input]) => h('label', { key: name, htmlFor: prefix + name }, h('span', null, name), input));
}

function plate(prefix, options, style, extras) {
    return h(MantleProvider, { themeMode: 'controlled', value: { theme: options } },
        h('section', { id: prefix + 'plate', className: 'plate consumer-typography', style }, ...fields(prefix, extras)));
}

createRoot(document.getElementById('app')).render(h('main', { id: 'capture' },
    h('h2', null, 'Stock size tokens'), plate('stock-', selected, {}, true),
    h('h2', null, 'Explicit consumer size tokens'), plate('custom-', customTheme, customCss, false)));
`;

const consumer = process.env.MANTLE_TEST_VITE_FROM;
const browser = process.env.MANTLE_TEST_BROWSER;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const presetNames = ['aura', 'aura-light-emerald', 'aura-dark-emerald', 'lara-light-indigo', 'bootstrap4-dark-blue'];

assert.ok(process.argv[2] && consumer && browser && screenshots);
assert.match(browser, /(?:chrome|chrome-headless-shell)\.exe$/i);
assert.ok(existsSync(browser), 'Use the explicit Chrome executable, never a fallback browser.');
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE ?? 'chromium', 'chromium');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
const load = createRequire(join(consumer, 'package.json'));

assert.match(load('react/package.json').version, /^19\./);
assert.match(load('react-dom/package.json').version, /^19\./);
await mkdir(screenshots, { recursive: true });

function dimensions(field) {
    return [field.font, field.padding, field.height];
}

const result = await runPackedAuraBrowser({
    fixture,
    presetNames,
    useInstalledPackage: true,
    name: 'inputtext-size-cascade',
    pageOptions: { viewport: { width: 1140, height: 840 } },
    async verify(page, url, mode, scheme, theme) {
        const description = [theme, scheme, mode].join('-');
        const aura = theme === 'aura' || theme.startsWith('aura-');

        await page.goto(url);
        await page.locator('#custom-large').waitFor();
        await page.evaluate(() => document.fonts.ready);

        const sample = () =>
            page.locator('#capture input,#capture textarea').evaluateAll((fields) =>
                Object.fromEntries(
                    fields.map((el) => {
                        const style = getComputedStyle(el);
                        const box = el.getBoundingClientRect();

                        return [el.id, { font: style.fontSize, padding: style.padding, height: box.height, width: box.width, size: el.getAttribute('size') }];
                    })
                )
            );

        const photograph = async (frame) => {
            const path = join(screenshots, description + '-' + frame + '.png');

            await page.locator('#capture').screenshot({ path, animations: 'disabled' });

            return path;
        };

        const stock = await sample();
        const normal = stock['stock-normal'];

        assert.equal(normal.font, '16px');
        assert.equal(stock['stock-native'].size, '7');

        // Raw classes are styled by classic CSS, but only mounted components opt into runtime styling.
        if (mode === 'static') {
            assert.deepEqual(dimensions(stock['stock-raw']), dimensions(normal));
        } else {
            assert.deepEqual(dimensions(stock['stock-raw']), dimensions(stock['stock-bare']));
        }

        assert.deepEqual(dimensions(stock['stock-native']), dimensions(normal));
        assert.ok(stock['stock-native'].width < normal.width, 'Native HTML size continues to affect the width.');

        if (aura) {
            assert.equal(normal.height, 47, description);
            assert.deepEqual(dimensions(stock['stock-small']), dimensions(normal));
            assert.deepEqual(dimensions(stock['stock-large']), dimensions(normal));
        } else {
            assert.deepEqual([stock['stock-small'].font, stock['stock-large'].font], ['14px', '20px']);
            assert.ok(stock['stock-small'].height < normal.height && stock['stock-large'].height > normal.height, description);
        }

        assert.deepEqual(dimensions(stock['custom-normal']), dimensions(normal));
        assert.deepEqual([stock['custom-small'].font, stock['custom-small'].padding], ['11px', '7px 9px']);
        assert.deepEqual([stock['custom-large'].font, stock['custom-large'].padding], ['24px', '12px 15px']);

        for (const prefix of ['stock', 'custom']) {
            assert.deepEqual([stock[prefix + '-inline'].font, stock[prefix + '-inline'].padding], ['22px', '3px 8px']);
        }

        const images = [await photograph('stock-and-custom')];

        await page.locator('#capture').evaluate((host) => {
            host.style.fontSize = '19px';
        });
        const host = await sample();

        for (const key of ['normal', 'small', 'large', 'native', 'raw', 'textarea', 'autocomplete', 'number', 'password']) {
            assert.deepEqual(dimensions(host['stock-' + key]), dimensions(stock['stock-' + key]), key + ' must not acquire host font size');
        }

        await page.locator('#stock-normal, #stock-small, #stock-large').evaluateAll((fields) => {
            fields.forEach((field) => field.style.setProperty('--mantle-typography-font-size', '18px'));
        });
        const typography = await sample();

        assert.equal(typography['stock-normal'].font, '18px');

        if (aura) {
            assert.deepEqual(dimensions(typography['stock-small']), dimensions(typography['stock-normal']));
            assert.deepEqual(dimensions(typography['stock-large']), dimensions(typography['stock-normal']));
        } else {
            assert.deepEqual([typography['stock-small'].font, typography['stock-large'].font], ['14px', '20px']);
        }

        for (const key of ['native', 'bare', 'raw', 'textarea', 'autocomplete', 'number', 'password']) {
            assert.deepEqual(typography['stock-' + key], host['stock-' + key]);
        }

        await page.locator('.consumer-typography').evaluateAll((plates) => plates.forEach((plate) => plate.classList.add('author')));
        const authored = await sample();

        for (const prefix of ['stock', 'custom']) {
            assert.deepEqual([authored[prefix + '-normal'].font, authored[prefix + '-normal'].padding], ['21px', '4px 17px']);
            assert.deepEqual(dimensions(authored[prefix + '-small']), dimensions(authored[prefix + '-normal']));
            assert.deepEqual(dimensions(authored[prefix + '-large']), dimensions(authored[prefix + '-normal']));
            assert.deepEqual([authored[prefix + '-inline'].font, authored[prefix + '-inline'].padding], ['23px', '2px 6px']);
        }

        assert.deepEqual(authored['stock-bare'], typography['stock-bare']);
        assert.equal(authored['stock-native'].size, '7');
        images.push(await photograph('author-priority'));

        return { stock, host, typography, authored, images };
    }
});

const equivalent = (row) =>
    [row.stock, row.host, row.typography, row.authored].map((frame) =>
        Object.fromEntries(
            Object.entries(frame)
                .filter(([field]) => field !== 'stock-raw')
                .map(([field, value]) => [field, { dimensions: dimensions(value), size: value.size }])
        )
    );

assert.equal(result.length, process.env.MANTLE_TEST_FIXED_SCHEME_ONCE === '1' ? 12 : 20);

for (const context of result.filter((row) => row.mode === 'static')) {
    const runtime = result.find((row) => row.mode === 'runtime' && row.theme === context.theme && row.scheme === context.scheme);

    assert.ok(runtime);
    assert.deepEqual(equivalent(runtime), equivalent(context), context.theme + '/' + context.scheme);
}
