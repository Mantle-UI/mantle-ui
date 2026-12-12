import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import postcss from 'postcss';

const distribution = path.resolve(process.argv[2] || 'dist');
const read = (file) => fs.readFileSync(path.join(distribution, file), 'utf8');
const readJson = (file) => JSON.parse(read(file));
const manifest = readJson('static/aura/manifest.json');
const additions = readJson('static/exports.json');
const packageMetadata = readJson('package.json');
const req = createRequire(path.join(distribution, 'package.json'));
const rootDefaults = (stylesheet) => {
    const properties = new Map();

    postcss.parse(stylesheet).walkDecls((declaration) => {
        assert.match(declaration.prop, /^--mantle-/);
        assert.equal(declaration.parent.selector, ':root', 'Defaults must not mask tokens inherited from an app ancestor.');
        const enclosing = [];
        let rule = declaration.parent.parent;

        while (rule?.type !== 'root') {
            assert.equal(rule.type, 'atrule');
            enclosing.unshift(rule.name + ' ' + rule.params);
            rule = rule.parent;
        }

        const key = enclosing.filter((item) => item !== 'layer mantle-preset-values').join('/') + '/' + declaration.prop;
        assert.ok(!properties.has(key), 'Duplicate CSS property and media scope: ' + key);
        properties.set(key, declaration.value + (declaration.important ? ' !important' : ''));
    });

    return properties;
};

assert.ok(manifest.verified.includes('button') && manifest.verified.includes('calendar') && manifest.verified.includes('dialog') && manifest.verified.includes('datatable'));
assert.ok(manifest.entries.button && manifest.entries.calendar && manifest.entries.dialog && manifest.entries.datatable);
assert.deepEqual(manifest.entries.datatable.exports, ['DataTable', 'Column']);
assert.deepEqual(
    Object.keys(additions).sort(),
    Object.keys(manifest.entries)
        .map((name) => './static/aura/' + name)
        .sort()
);

const legacy = rootDefaults(read('themes/aura.css'));
const baseCss = read('static/aura/base.css');
const base = rootDefaults(baseCss);

assert.match(baseCss, /^\/\*[^]*?\*\/\n@import "\.\.\/\.\.\/themes\/components\.css";\n@layer mantle-preset-values/);
assert.ok(base.size > 0 && base.size < legacy.size, 'Common defaults must not include every component.');

for (const [key, value] of base) {
    assert.equal(value, legacy.get(key), 'Shared values must preserve exact defaults from stock Aura: ' + key);
}

for (const [name, entry] of Object.entries(manifest.entries)) {
    const subpath = './static/aura/' + name;
    const metadata = additions[subpath];
    const browserEntry = read(metadata.browser);
    const nodeEntry = read(metadata.node.import);

    assert.equal(metadata['react-server'], metadata.browser, 'A server component must get a client reference, not a component hook on the server.');
    assert.equal(metadata.default, metadata.browser, 'A non-Node bundler must receive the CSS-bearing module even without a browser condition.');
    assert.match(browserEntry, /^'use client';\nimport "\.\/base\.css";\n/);
    assert.doesNotMatch(nodeEntry + read(metadata.node.require), /\.css['"]/);
    assert.deepEqual(packageMetadata.exports[subpath], metadata, 'The package must publish the exact static export.');
    assert.ok(fs.existsSync(path.join(distribution, metadata.types)), 'Types must be shipped.');
    assert.ok(
        entry.owners.every((owner) => !manifest.common.includes(owner)),
        'No shared values are duplicated in a leaf.'
    );

    for (const owner of entry.owners) {
        const ownerCss = read('static/aura/tokens/' + owner + '.css');

        assert.ok(browserEntry.includes('import "./tokens/' + owner + '.css";'));
        assert.match(ownerCss, /@layer mantle-preset-values/);

        for (const [key, value] of rootDefaults(ownerCss)) {
            assert.equal(value, legacy.get(key), 'Owner values must preserve exact defaults from stock Aura: ' + key);
        }
    }

    const binding = req('@mantle-ui/react/' + subpath.slice(2));
    const legacyBinding = req('@mantle-ui/react/' + name);

    for (const name of entry.exports) {
        const original = name === 'Column' && subpath.endsWith('/datatable') ? req('@mantle-ui/react/column').Column : legacyBinding[name];

        assert.ok(binding[name], 'Missing native Node export: ' + subpath + ' ' + name);
        assert.equal(binding[name], original, 'The static entry must retain the original component identity.');
    }
}

assert.ok(manifest.entries.calendar.owners.includes('inputtext') || manifest.common.includes('inputtext'));
assert.ok(manifest.entries.datatable.owners.includes('paginator') || manifest.common.includes('paginator'));
assert.ok(manifest.entries.datatable.owners.includes('dropdown') || manifest.common.includes('dropdown'));

for (const name of ['button', 'dialog']) {
    assert.ok(!manifest.entries[name].owners.includes('datatable') && !manifest.common.includes('datatable'), 'Simple entries must not load DataTable defaults.');
}

console.log('Verified ' + Object.keys(manifest.entries).length + ' available Aura static entrypoints against the published assets.');
