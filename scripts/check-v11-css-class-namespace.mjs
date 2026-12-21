import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';

const root = path.resolve(process.argv[2] || process.env.OUTPUT_DIR || 'dist');
const read = (file) => readFile(path.join(root, file), 'utf8');
const components = path.resolve(import.meta.dirname, '../components/lib');
const entries = JSON.parse(await read('themes/presets.json'));
const allowedHelpers = new Set(['p-float-label', 'p-fluid', 'p-input-filled']);
const staticAssets = ['components.css', 'aura.css', 'aura-button-dialog.css', ...entries.map(({ name }) => name + '.css')];
const canonical = new Set();

for (const name of staticAssets) {
    const css = await read('themes/' + name);
    const parsed = postcss.parse(css, { from: name });

    parsed.walkAtRules(/^(?:-webkit-)?keyframes$/, ({ params }) => {
        assert.match(params, /^mantle-/, name + ' defines a non-Mantle animation: ' + params);
    });
    parsed.walkDecls(({ prop, value }) => {
        assert.doesNotMatch(prop + ': ' + value, /--p-[\w-]+/, name + ' still uses a legacy CSS custom property');
        if (/^(?:-webkit-)?animation(?:-name)?$/.test(prop)) {
            assert.doesNotMatch(value, /\bp-[\w-]+/, name + ' still references a legacy animation');
        }
    });
    parsed.walkRules(({ selector }) => {
        assert.doesNotMatch(selector, /\[data-(?:p-|pc-|pd-)/, name + ' still styles a legacy data attribute');
        assert.doesNotMatch(selector, /\[class[^\]]*=["']p-[\w-]+/, name + ' still styles a legacy class attribute');
        for (const [className] of selector.matchAll(/(?<=\.)p-[\w-]+/g)) {
            assert.ok(allowedHelpers.has(className), name + ' still styles ' + className);
        }

        for (const [className] of selector.matchAll(/(?<=\.)mantle-[\w-]+/g)) {
            canonical.add(className);
        }
    });
}

// Component-injected Base styles are not all part of the shared static presets.
const sourceFiles = await readdir(components, { recursive: true });
for (const filename of sourceFiles.filter((file) => file.endsWith('.js') && !file.endsWith('.spec.js'))) {
    const source = await readFile(path.join(components, filename), 'utf8');
    assert.doesNotMatch(source, /--p-[\w-]+/, filename + ' still uses a legacy CSS custom property');
    assert.doesNotMatch(source, /@(?:-webkit-)?keyframes\s+(?!mantle-)[\w-]+/, filename + ' defines a non-Mantle animation');
}

for (const { name } of entries) {
    assert.match(await read('themes/' + name + '.css'), /^\/\*.*\*\/\n@import "\.\/components\.css";/);
    assert.ok((await read('resources/themes/' + name + '/theme.css')).includes('../../../themes/' + name + '.css'));
}

for (const name of ['mantle-button', 'mantle-multi-select-token', 'mantle-datatable', 'mantle-calendar', 'mantle-menubar']) {
    assert.ok(canonical.has(name), name + ' is missing from generated styles');
}

console.log('Verified', entries.length + 1, 'presets and', canonical.size, 'canonical selectors, including the legacy CSS entrypoints.');
