import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';

const root = path.resolve(process.argv[2] || process.env.OUTPUT_DIR || 'dist');
const read = (file) => readFile(path.join(root, file), 'utf8');
const entries = JSON.parse(await read('themes/presets.json'));
const allowedHelpers = new Set(['p-float-label', 'p-fluid', 'p-input-filled']);
const staticAssets = ['components.css', 'aura.css', 'aura-button-dialog.css', ...entries.map(({ name }) => name + '.css')];
const canonical = new Set();

for (const name of staticAssets) {
    const css = await read('themes/' + name);
    const parsed = postcss.parse(css, { from: name });

    parsed.walkRules(({ selector }) => {
        for (const [className] of selector.matchAll(/(?<=\.)p-[\w-]+/g)) {
            assert.ok(allowedHelpers.has(className), name + ' still styles ' + className);
        }

        for (const [className] of selector.matchAll(/(?<=\.)mantle-[\w-]+/g)) {
            canonical.add(className);
        }
    });
}

for (const { name } of entries) {
    assert.match(await read('themes/' + name + '.css'), /^\/\*.*\*\/\n@import "\.\/components\.css";/);
    assert.ok((await read('resources/themes/' + name + '/theme.css')).includes('../../../themes/' + name + '.css'));
}

for (const name of ['mantle-button', 'mantle-multi-select-token', 'mantle-datatable', 'mantle-calendar', 'mantle-menubar']) {
    assert.ok(canonical.has(name), name + ' is missing from generated styles');
}

console.log('Verified', entries.length + 1, 'presets and', canonical.size, 'canonical selectors, including the legacy CSS entrypoints.');
