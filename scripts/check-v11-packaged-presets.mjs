import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(process.argv[2]);
const requireFromPackage = createRequire(path.join(root, 'package.json'));
const { createPresetCss, definePreset, resolvePreset } = requireFromPackage(path.join(root, 'themes'));
const manifest = JSON.parse(readFileSync(path.join(root, 'themes/presets.json'), 'utf8'));
const baseline = process.argv[3] ? path.resolve(process.argv[3], 'resources/themes') : path.resolve(import.meta.dirname, '../public/themes');
const legacy = readdirSync(baseline, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(baseline, entry.name, 'theme.css')))
    .map((entry) => entry.name)
    .sort();
assert.deepEqual(manifest.map(({ name }) => name).sort(), legacy);

const read = (filename) => readFileSync(path.join(root, filename), 'utf8');
for (const { name, exportName, colorScheme, fonts } of manifest) {
    const module = requireFromPackage(path.join(root, 'themes', name));
    const preset = module[exportName];
    assert.equal(preset, module.default);
    const resolved = resolvePreset(preset, colorScheme);
    assert.ok(resolved['primary.color'], name + ' primary color');
    assert.equal(resolvePreset(preset, 'light')['primary.color'], resolvePreset(preset, 'dark')['primary.color'], name + ' fixed color scheme');
    const customize = definePreset(preset, { components: { button: { root: { paddingX: '2.1rem' } } } });
    assert.equal(resolvePreset(customize, colorScheme)['button.root.paddingX'], '2.1rem', name + ' still supports overrides');
    const css = read('themes/' + name + '.css');
    assert.ok(css.includes('@import "./components.css";'), name + ' references the shared component stylesheet');
    assert.ok(css.includes('--mantle-primary-color: ' + resolved['primary.color'] + ';'), name + ' static CSS matches its runtime preset');
    assert.ok(read('themes/' + name + '/index.d.ts').includes('export declare const ' + exportName + ': MantleThemePreset'), name + ' types');
    assert.ok(read('resources/themes/' + name + '/theme.css').includes('themes/' + name + '.css'), name + ' v10 import alias');
    assert.ok(createPresetCss(preset).includes('--mantle-primary-color: ' + resolved['primary.color'] + ';'), name + ' runtime CSS');
    assert.equal(css.includes(name + '.fonts.css'), fonts, name + ' font CSS link');
    if (fonts) {
        const fontCss = read('themes/' + name + '.fonts.css');
        for (const [, asset] of fontCss.matchAll(/url\((["']?\.\.\/resources\/[^)]+)\)/g)) {
            const file = path.resolve(root, 'themes', asset.trim().replace(/^["']|["']$/g, ''));
            assert.ok(existsSync(file), name + ' font asset ' + file);
        }
    }
}
assert.ok(read('themes/aura.css').includes('prefers-color-scheme: dark'), 'Aura detects the user’s preferred scheme');
console.log('Verified ' + manifest.length + ' fixed presets (common rules, runtime and static values, types, assets and aliases).');

// CDN consumers also keep the default script small and can load a separate
// themes script. The pair must share the same bridge, not merely the same API.
for (const suffix of ['', '.min']) {
    const sandbox = vm.createContext({
        React: requireFromPackage('react'),
        ReactDOM: requireFromPackage('react-dom'),
        ReactTransitionGroup: requireFromPackage('react-transition-group'),
        setTimeout,
        clearTimeout
    });

    vm.runInContext(read('mantle-ui-react.all' + suffix + '.js'), sandbox);
    assert.equal(sandbox.MantleUI.themebridge.getThemeCompiler(), undefined);
    vm.runInContext(read('themes/themes' + suffix + '.js'), sandbox);
    const { Aura, applyPreset } = sandbox.MantleUI.themes;
    assert.equal(applyPreset(Aura), Aura);
    assert.equal(sandbox.MantleUI.themebridge.Theme.preset, Aura, 'CDN modules must share the bridge');
}
console.log('Verified the regular and minified CDN builds share their optional theme bridge.');
