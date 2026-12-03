import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { planAppearanceFragments } from './appearance-fragments.mjs';
import { loadModule } from './load-theme-source.mjs';

const prefix = 'mantle-runtime-template-prefix';
const selector = '.mantle-runtime-template-selector';
const register = 'registerPackagedAppearance';
// This remains a free identifier until an application bundler explicitly replaces it.
// Undefined means enabled for existing consumers, native Node and browser scripts.
const enabled = '(typeof __MANTLE_UI_RUNTIME_APPEARANCE__ === "undefined" || __MANTLE_UI_RUNTIME_APPEARANCE__)';
const compactCss = (css) => css.replaceAll(prefix, '§').replaceAll(selector, '¶');

/**
 * Attach the matching stylesheet records to the component modules that reach the
 * consumer. The full stylesheet remains available to the explicit theme compiler.
 */
export function createComponentAppearancePlugin(sourceRoot, outputRoot) {
    const directory = path.resolve(sourceRoot);
    const normalize = (id) => id.replaceAll('\\', '/');
    const root = normalize(directory) + '/';
    const packageFiles = new Map();
    const cache = new Map();
    let shared;

    function prepare() {
        if (shared) return;

        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;

            const folder = path.join(directory, entry.name);

            for (const file of fs.readdirSync(folder, { withFileTypes: true })) {
                if (file.isFile() && file.name.toLowerCase() === entry.name + '.js') {
                    packageFiles.set(normalize(path.join(folder, file.name)), entry.name);
                }
            }
        }

        const { createComponentStyles } = loadModule(path.join(directory, 'componentbase/appearance/ComponentStyles.js'));
        const appearance = createComponentStyles({ prefix, selector });
        const fragments = planAppearanceFragments(appearance, [...packageFiles.values()], { compact: true });
        shared = fragments.filter(({ owners }) => owners.length === 0).map(({ index, css }) => [index, compactCss(css)]);

        const groups = new Map();

        for (const { index, css, owners, key } of fragments) {
            if (!owners.length) continue;
            if (!groups.has(key)) groups.set(key, { owners, records: [] });
            groups.get(key).records.push([index, compactCss(css)]);
        }

        for (const [key, { owners, records }] of groups) {
            const id = createHash('sha256').update(key).digest('hex').slice(0, 16);
            const directory = path.resolve(outputRoot, 'themeappearance', id);
            const packageFile = '@mantle-ui/react/themeappearance/' + id;
            const data = JSON.stringify(records);

            // The same record can belong to both sides of a composite.
            // Address it as a module so consuming bundlers include it once.
            fs.mkdirSync(directory, { recursive: true });
            fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ main: './records.cjs', module: './records.mjs', sideEffects: false }) + '\n');
            fs.writeFileSync(path.join(directory, 'records.mjs'), 'export default ' + data + ';\n');
            fs.writeFileSync(path.join(directory, 'records.cjs'), 'module.exports = ' + data + ';\n');
            for (const owner of owners) {
                if (!cache.has(owner)) cache.set(owner, []);
                cache.get(owner).push(packageFile);
            }
        }
    }

    return {
        name: 'mantle-component-appearance',
        transform(code, id) {
            const file = normalize(id);

            if (!file.startsWith(root)) return null;

            if (file === root + 'themeinternals/themeinternals.js') {
                prepare();
                return code
                    .replace('const packagedSharedAppearance = [];', 'const packagedSharedAppearance = ' + enabled + ' ? ' + JSON.stringify(shared) + ' : [];')
                    .replace(
                        'export const assertRuntimeAppearance = () => {};',
                        'export const assertRuntimeAppearance = (options) => { if (!' + enabled + " && !options?.variablesOnly) throw new Error('Mantle runtime appearance was disabled at build time. Enable it or use a static stylesheet.'); };"
                    );
            }

            if (file === root + 'themes/Aura.js') {
                return code
                    .replace("import { createRuntimeAppearance } from './RuntimeAppearance';\n", '')
                    .replace('import { definePreset, withPresetStyles }', 'import { createPackagedAppearance as createRuntimeAppearance, definePreset, withPresetStyles }');
            }

            if (file === root + 'themes/Theme.js') {
                return code
                    .replace('import { assertRuntimeAppearance, createPresetCssWithStyles,', 'import { assertRuntimeAppearance, createPackagedAppearance, createPresetCssWithStyles,')
                    .replace('withPresetStyles(preset, createRuntimeAppearance)', 'withPresetStyles(preset, createPackagedAppearance)');
            }

            if (file === root + 'api/MantleContext.js') {
                return code
                    .replace('import { assertRuntimeAppearance, createPresetCssWithStyles,', 'import { assertRuntimeAppearance, createPackagedAppearance, createPresetCssWithStyles,')
                    .replace('const appearance = getPresetStyles(theme.preset);', 'const appearance = getPresetStyles(theme.preset) || createPackagedAppearance;')
                    .replace('if (!appearance && !options.variablesOnly) {', 'if (false) {');
            }

            // The common path first rules out modules without a top-level package owner.
            const local = file.slice(root.length);
            const [folder, filename, ...tail] = local.split('/');
            if (tail.length || filename?.toLowerCase() !== folder + '.js') return null;

            prepare();
            const fragments = cache.get(packageFiles.get(file));
            if (!fragments?.length) return null;

            const imports = fragments.map((file, index) => 'import mantleAppearance' + index + " from '" + file + "';");
            const registerCalls = fragments.map((_, index) => register + '(mantleAppearance' + index + ');');

            return 'import { ' + register + " } from '../themeinternals/themeinternals';\n" + imports.join('\n') + '\n' + code + '\nif (' + enabled + ') {\n' + registerCalls.join('\n') + '\n}\n';
        }
    };
}
