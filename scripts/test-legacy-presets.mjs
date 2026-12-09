import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import postcss from 'postcss';
import { generateLegacyPresets, readLegacyFontFaceRules } from './generate-legacy-presets.mjs';
import { loadModule } from './load-theme-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'public/themes');
const modules = path.join(root, 'components/lib');
const load = (reference) => loadModule(path.join(modules, reference));
const { createLegacyPreset, getLegacyPresetOverrides, legacyThemeNames } = load('themes/LegacyPresets.js');
const { definePreset, createPresetCssWithStyles, resolvePreset } = load('themeinternals/themeinternals.js');
const { createComponentStyles } = load('componentbase/appearance/ComponentStyles.js');
const { createRuntimeAppearance } = load('themes/RuntimeAppearance.js');
const { legacyFlexAliases } = load('componentbase/appearance/LegacyFlexAliasesCss.js');
const { Aura } = load('themes/Aura.js');
const assertFlexPalette = async (name, tokens) => {
    const expected = new Map();

    postcss.parse(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8')).walkRules(':root', (rule) => {
        rule.walkDecls(/^--/, ({ prop, value }) => expected.set(prop, value.trim()));
    });

    if (name === 'viva-dark') {
        assert.equal(expected.get('--surface-hover'), 'rgba($primaryColor, 0.08)');
        assert.equal(expected.get('--primary-color'), '#9eade6');
        expected.set('--surface-hover', 'rgba(158, 173, 230, 0.08)');
    }

    for (const [alias, keys] of legacyFlexAliases) {
        const name = '--' + alias;

        assert.ok(expected.has(name), name + ' missing from original fixture');
        assert.equal(tokens['legacyFlex.' + keys.join('.')], expected.get(name), name);
    }
};

assert.equal(await generateLegacyPresets({ check: true }), legacyThemeNames.length);
assert.throws(() => getLegacyPresetOverrides('toString'), RangeError);
assert.throws(() => getLegacyPresetOverrides('nonexistent'), RangeError);

for (const name of legacyThemeNames) {
    const { colorScheme } = getLegacyPresetOverrides(name);
    const preset = createLegacyPreset(name);
    const light = resolvePreset(preset, 'light');
    const dark = resolvePreset(preset, 'dark');
    const report = (token) => name + ': ' + token;

    assert.deepEqual(light, dark, report('legacy variant must not switch when the system scheme changes'));
    assert.ok(colorScheme === 'light' || colorScheme === 'dark', report('fixed visual scheme'));
    const declared = postcss.parse(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8'));
    const shades = [];
    declared.walkDecls('color-scheme', (declaration) => {
        if (declaration.parent.selector === ':root') {
            shades.push(declaration.value);
        }
    });
    assert.equal(light.colorSchemeValue, shades.at(-1) ?? colorScheme, report('original browser color-scheme hint'));
    const unresolved = Object.entries(light).filter(([, value]) => typeof value === 'string' && /\{[\w.-]+\}/.test(value));

    assert.deepEqual(unresolved, [], report('all token aliases resolve'));
    assert.deepEqual(
        Object.entries(light).filter(([, value]) => typeof value === 'string' && /\$[a-z]/i.test(value)),
        [],
        report('no literal Sass variables')
    );
    for (const token of ['typography.fontFamily', 'primary.color', 'primary.contrastColor', 'text.color', 'surface.ground', 'button.root.paddingX', 'dialog.root.borderRadius', 'formField.background']) {
        assert.match(light[token], /^[^{}]+$/, report(token));
    }

    await assertFlexPalette(name, light);

    const fontRules = readLegacyFontFaceRules(name);
    for (const { css, family, sourceTheme } of fontRules) {
        assert.equal(sourceTheme, name);
        assert.ok(family);
        for (const [, localPath] of css.matchAll(/url\(['"]?(\.\/[^'")]+)['"]?\)/g)) {
            assert.ok(existsSync(path.resolve(source, sourceTheme, localPath)), name + ': ' + localPath);
        }
    }
}

await assertFlexPalette('aura-light-emerald', resolvePreset(Aura, 'light'));
await assertFlexPalette('aura-dark-emerald', resolvePreset(Aura, 'dark'));

const lara = resolvePreset(createLegacyPreset('lara-light-blue'));
const bootstrap = resolvePreset(createLegacyPreset('bootstrap4-light-blue'));
const fluent = resolvePreset(createLegacyPreset('fluent-light'));
const laraDark = resolvePreset(createLegacyPreset('lara-dark-blue'));
assert.equal(lara['button.root.borderRadius'], '6px');
assert.equal(bootstrap['button.root.borderRadius'], '4px');
assert.equal(fluent['button.root.borderRadius'], '2px');
assert.equal(lara['button.root.paddingX'], '1.25rem');
assert.equal(lara['button.label.fontWeight'], '700');
assert.equal(laraDark['button.label.fontWeight'], '700');
assert.equal(fluent['button.label.fontWeight'], '600');
assert.equal(bootstrap['button.root.paddingX'], '0.75rem');
assert.match(lara['button.root.focusShadow'], /0 0 0 2px.*0 0 0 4px/);
assert.match(lara['dropdown.root.focusShadow'], /^0 0 0 0\.2rem /);
assert.match(laraDark['dropdown.root.focusShadow'], /^0 0 0 0\.2rem rgba\(/);
assert.equal(bootstrap['dropdown.root.focusShadow'], '0 0 0 0.2rem rgba(38, 143, 255, 0.5)');
assert.equal(bootstrap['dropdown.panel.borderColor'], 'rgba(0, 0, 0, 0.15)');
assert.equal(bootstrap['dropdown.header.borderColor'], '#dee2e6');
assert.equal(laraDark['dropdown.panel.borderWidth'], '1px');
assert.equal(lara['dropdown.panel.borderWidth'], '0');
const vivaDropdownTokens = resolvePreset(createLegacyPreset('viva-dark'), 'dark');

assert.equal(vivaDropdownTokens['dropdown.root.focusShadow'], 'none');
assert.equal(vivaDropdownTokens['dropdown.root.borderWidth'], '2px');
assert.match(fluent['button.root.focusShadow'], /^inset/);
assert.equal(fluent['inputtext.root.disabledBackground'], '#f3f2f1');
assert.equal(fluent['inputtext.root.disabledBorderColor'], '#f3f2f1');
assert.equal(fluent['inputtext.root.disabledColor'], '#a19f9d');
assert.equal(fluent['inputtext.root.disabledOpacity'], '1');
assert.notEqual(lara['dialog.content.background'], laraDark['dialog.content.background']);
assert.equal(lara['dialog.root.borderStyle'], 'none');
assert.equal(laraDark['dialog.root.borderStyle'], 'solid');

const brand = definePreset(createLegacyPreset('lara-dark-blue'), { semantic: { primary: { color: '#123456' } }, components: { button: { root: { paddingX: '0.5rem' } } } });

assert.equal(resolvePreset(brand, 'dark')['button.root.background'], '#123456');
assert.equal(resolvePreset(brand, 'light')['button.root.paddingX'], '0.5rem');
process.stdout.write('All ' + legacyThemeNames.length + ' fixed variants, generated assets, draft customization and representative token values passed.\n');

if (process.argv.includes('--browser')) {
    const loadFrom = path.resolve(process.env.MANTLE_TEST_PLAYWRIGHT_FROM || process.cwd());
    const requireFromTest = createRequire(path.join(loadFrom, 'package.json'));
    const { chromium } = requireFromTest('playwright-core');
    const executablePath = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((name) => name && existsSync(name));
    const browser = await chromium.launch({ executablePath });
    const markup =
        '<button id="sample-button" class="p-button p-component"><span id="sample-button-label" class="p-button-label">Save</span></button>' +
        '<input id="sample-input" type="text" class="p-inputtext p-component" value="Docs">' +
        '<div id="sample-dropdown-rest" class="p-dropdown p-component"><span class="p-dropdown-label p-inputtext">Docs</span></div>' +
        '<div id="sample-dropdown-focus" class="p-dropdown p-component p-focus"><span class="p-dropdown-label p-inputtext">Docs</span></div>' +
        '<div id="sample-dropdown-panel" class="p-dropdown-panel p-component"></div>' +
        '<div class="p-dialog-mask p-component-overlay"><div id="sample-dialog" class="p-dialog p-component"><div id="sample-header" class="p-dialog-header"><span class="p-dialog-title">Dialog</span><div class="p-dialog-header-icons"><button class="p-dialog-header-icon">Close</button></div></div><div id="sample-content" class="p-dialog-content">Preview</div><div id="sample-footer" class="p-dialog-footer">Save</div></div></div>';
    const properties = {
        'sample-button': ['backgroundColor', 'color', 'fontFamily', 'fontSize', 'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'borderRadius', 'paddingLeft', 'paddingTop', 'boxShadow'],
        'sample-button-label': ['fontWeight'],
        'sample-input': ['backgroundColor', 'color', 'fontFamily', 'borderRadius', 'paddingLeft', 'paddingTop'],
        'sample-dropdown-rest': ['borderTopWidth', 'boxShadow'],
        'sample-dropdown-focus': ['borderTopColor', 'borderTopWidth', 'boxShadow'],
        'sample-dropdown-panel': ['borderTopColor', 'borderTopWidth', 'borderTopStyle'],
        'sample-dialog': ['borderTopWidth', 'borderTopStyle', 'borderRadius', 'boxShadow'],
        'sample-header': ['backgroundColor', 'color', 'paddingLeft', 'paddingTop'],
        'sample-content': ['backgroundColor', 'color', 'paddingBottom'],
        'sample-footer': ['backgroundColor', 'color', 'paddingBottom']
    };
    const fixtures = legacyThemeNames;
    const regressions = [];
    let compared = 0;

    try {
        const page = await browser.newPage({ colorScheme: 'dark' });

        const read = async (css) => {
            await page.setContent('<style>' + css + '\n*{transition:none!important;animation:none!important}</style>' + markup);
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'sample-button');
            return page.evaluate(
                (properties) =>
                    Object.fromEntries(
                        Object.entries(properties).map(([id, names]) => {
                            const style = window.getComputedStyle(document.getElementById(id));

                            return [id, Object.fromEntries(names.map((name) => [name, style[name]]))];
                        })
                    ),
                properties
            );
        };

        for (const name of fixtures) {
            const baseline = await read(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8'));
            const preset = createLegacyPreset(name);
            const next = await read(createPresetCssWithStyles(preset, { darkModeSelector: false }, createComponentStyles));
            const runtime = await read(createPresetCssWithStyles(preset, { darkModeSelector: false }, createRuntimeAppearance));

            for (const [part, styles] of Object.entries(baseline)) {
                if (part.startsWith('sample-dropdown-')) {
                    assert.deepEqual(runtime[part], next[part], name + ' CSS/runtime ' + part);
                }

                for (const [property, value] of Object.entries(styles)) {
                    if (part === 'sample-dropdown-panel' && styles.borderTopWidth === '0px' && property !== 'borderTopWidth') {
                        continue;
                    }
                    compared++;

                    if (next[part][property] !== value) {
                        regressions.push({ name, part, property, expected: value, actual: next[part][property] });
                    }
                }
            }
        }
        process.stdout.write('Browser checked ' + compared + ' legacy Button/InputText/Dropdown/Dialog properties across ' + fixtures.length + ' variants.\n');

        if (regressions.length) {
            console.table(regressions);

            if (!process.argv.includes('--report-only')) {
                assert.fail(regressions.length + ' legacy properties differ');
            }
        }
    } finally {
        await browser.close();
    }
}
