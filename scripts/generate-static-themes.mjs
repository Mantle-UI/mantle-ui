import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import { planAppearanceFragments, selectAppearanceFragments } from './appearance-fragments.mjs';
import { getFixedAuraPresetOverrides, readLegacyFontFaceRules } from './generate-legacy-presets.mjs';
import { loadModule } from './load-theme-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'components/lib');
const docs = process.argv.includes('--docs');
const distribution = docs ? path.join(root, 'public/v11-themes') : path.resolve(root, process.env.OUTPUT_DIR || 'dist');
const output = path.join(distribution, 'themes');
const { Aura } = loadModule(path.join(source, 'themes/Aura.js'));
const { createComponentStyles } = loadModule(path.join(source, 'componentbase/appearance/ComponentStyles.js'));
const { createPresetCssWithStyles } = loadModule(path.join(source, 'themeinternals/themeinternals.js'));
const { createLegacyPresetFromOverrides } = loadModule(path.join(source, 'themes/LegacyPresetsCore.js'));
const { legacyThemeNames, getLegacyPresetOverrides } = loadModule(path.join(source, 'themes/LegacyPresets.js'));

const header = '/* Generated from Mantle component rules and theme tokens. Do not edit directly. */\n';
fs.mkdirSync(output, { recursive: true });

const write = (name, css) => fs.writeFileSync(path.join(output, name + '.css'), header + css);
const sharedStyles = createComponentStyles();
write('components', sharedStyles);

// Fixed Aura has historical document-selection colors separate from component selection tokens.
function readAuraDocsSelection(colorScheme) {
    const file = path.join(root, 'public/themes', 'aura-' + colorScheme + '-emerald', 'theme.css');
    const declarations = {};

    postcss.parse(fs.readFileSync(file, 'utf8'), { from: file }).walkDecls(/^--highlight-(bg|text-color)$/, ({ prop, value }) => {
        declarations[prop] = value;
    });

    if (!declarations['--highlight-bg'] || !declarations['--highlight-text-color']) {
        throw new Error('Missing document selection colors in ' + file);
    }

    return ':root { --docs-selection-background: ' + declarations['--highlight-bg'] + '; --docs-selection-color: ' + declarations['--highlight-text-color'] + '; }';
}

const auraDocsSelection = docs ? { light: readAuraDocsSelection('light'), dark: readAuraDocsSelection('dark') } : {};

// One CSS import for consumers; multiple presets share the same rule file.
const writePreset = (name, preset, { fonts, docsSelection, ...options } = {}) =>
    write(name, '@import "./components.css";\n' + (fonts ? '@import "./' + name + '.fonts.css";\n' : '') + createPresetCssWithStyles(preset, { compactDarkVariables: true, ...options }) + (docsSelection ? '\n' + docsSelection + '\n' : ''));
writePreset('aura', Aura, { docsSelection: docs ? auraDocsSelection.light + '\n@media (prefers-color-scheme: dark) { ' + auraDocsSelection.dark + ' }' : undefined });

// Experimental, explicitly closed set for the v11 size pilot. Known related
// classes are retained, and the original source order is not reconstructed.
if (!docs) {
    const packages = fs
        .readdirSync(source, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);
    const pilotComponents = ['button', 'dialog', 'ripple', 'tooltip', 'badge'];
    const fragments = planAppearanceFragments(sharedStyles, packages, { compact: true });
    const selected = selectAppearanceFragments(fragments, pilotComponents);
    const tokens = Object.fromEntries(Object.entries(Aura.components).filter(([name]) => pilotComponents.includes(name.toLowerCase())));
    write(
        'aura-button-dialog',
        createPresetCssWithStyles({ ...Aura, components: tokens }, { compactDarkVariables: true }, () => selected.map(({ css }) => css).join('\n'))
    );
}

// Keep preset data in independent package entries. The common runtime module
// and Aura base are resolved once when multiple variants are used together.
const presetManifest = [];

function writeVariant(name, data, fontCss, docsSelection) {
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) {
        throw new Error('Invalid Mantle preset name: ' + name);
    }

    const binding = name
        .split('-')
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join('');
    const destination = path.join(output, name);
    const serialized = JSON.stringify(data);
    const declaration = "import type { MantleThemePreset } from '../themes';\nexport declare const " + binding + ': MantleThemePreset;\nexport default ' + binding + ';\n';
    const esm = "import { __createLegacyPresetFromOverrides } from '../themes.esm.js';\nexport const " + binding + ' = /*#__PURE__*/ __createLegacyPresetFromOverrides(' + serialized + ');\nexport default ' + binding + ';\n';
    const cjs = "const { __createLegacyPresetFromOverrides } = require('../themes.cjs.js');\nconst preset = __createLegacyPresetFromOverrides(" + serialized + ');\nexports.' + binding + ' = preset;\nexports.default = preset;\n';

    if (!docs) {
        fs.mkdirSync(destination, { recursive: true });
        fs.writeFileSync(path.join(destination, 'index.d.ts'), declaration);
        fs.writeFileSync(path.join(destination, 'index.esm.js'), esm);
        fs.writeFileSync(path.join(destination, 'index.cjs.js'), cjs);
        fs.writeFileSync(path.join(destination, 'package.json'), JSON.stringify({ main: './index.cjs.js', module: './index.esm.js', types: './index.d.ts', sideEffects: false }) + '\n');
    }

    if (fontCss) write(name + '.fonts', fontCss);

    writePreset(name, createLegacyPresetFromOverrides(data), { darkModeSelector: false, fonts: !!fontCss, docsSelection });
    if (!docs) {
        const old = path.join(distribution, 'resources/themes', name);
        fs.mkdirSync(old, { recursive: true });
        fs.writeFileSync(path.join(old, 'theme.css'), header + '@import "../../../themes/' + name + '.css";\n');
    }
    presetManifest.push({ name, exportName: binding, colorScheme: data.colorScheme, fonts: !!fontCss });
}

for (const name of legacyThemeNames) {
    const fontCss = readLegacyFontFaceRules(name)
        .map(({ sourceTheme, css }) => css.replace(/url\(\s*(['"]?)(?:\.\/)?fonts\//g, (_, quote) => 'url(' + quote + (docs ? '../../themes/' : '../resources/themes/') + sourceTheme + '/fonts/'))
        .join('\n');
    writeVariant(name, getLegacyPresetOverrides(name), fontCss);
}

for (const colorScheme of ['light', 'dark']) {
    writeVariant('aura-' + colorScheme + '-emerald', getFixedAuraPresetOverrides(colorScheme), undefined, auraDocsSelection[colorScheme]);
}

fs.writeFileSync(path.join(output, 'presets.json'), JSON.stringify(presetManifest, null, 4) + '\n');
