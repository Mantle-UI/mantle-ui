import assert from 'node:assert/strict';
import test from 'node:test';
import { inflateRawSync } from 'node:zlib';
import { readdir } from 'node:fs/promises';
import { planAppearanceFragments, selectAppearanceFragments } from './appearance-fragments.mjs';
import { appearanceData } from '../components/lib/themes/runtime-appearance.data.js';

test('preserves the original stylesheet and selector dependencies', () => {
    const css = ':root { color-scheme: dark; }\n.p-button, .p-dialog .p-inputtext { color: red; }\n@media (min-width: 20px) { .p-dropdown-panel { color: blue; } }\n.p-buttonset { display:flex; }\n';
    const packages = ['button', 'dialog', 'dropdown', 'inputtext'];
    const plan = planAppearanceFragments(css, packages);

    assert.equal(plan.map((fragment) => fragment.css).join(''), css);
    assert.deepEqual(plan[1].owners, ['button', 'dialog', 'inputtext']);
    assert.deepEqual(plan[2].owners, ['dropdown']);
    assert.equal(
        selectAppearanceFragments(plan, ['dialog']).some((fragment) => fragment.css.includes('.p-dropdown-panel')),
        false
    );
    assert.equal(
        selectAppearanceFragments(plan, ['inputtext']).some((fragment) => fragment.css.includes('.p-dialog')),
        true
    );
    assert.equal(
        selectAppearanceFragments(plan, []).some((fragment) => fragment.css.includes('.p-buttonset')),
        true
    );
});

test('the full generated stylesheet can be reconstructed exactly and split without losing the source order', async () => {
    const directory = new URL('../components/lib/', import.meta.url);
    const packages = (await readdir(directory, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const css = inflateRawSync(Buffer.from(appearanceData, 'base64')).toString('utf8');
    const plan = planAppearanceFragments(css, packages);
    assert.equal(plan.map((fragment) => fragment.css).join(''), css);
    const shards = selectAppearanceFragments(plan, ['button', 'tooltip', 'inputtext', 'iconfield', 'inputicon', 'dropdown', 'dialog']);
    const scoped = shards.map((fragment) => fragment.css).join('');
    assert.ok(scoped.includes('.p-dialog'));
    assert.ok(scoped.includes('.p-dropdown-panel'));
    assert.ok(scoped.length < css.length / 2);
    assert.deepEqual(
        shards.map(({ index }) => index),
        shards.map(({ index }) => index).toSorted((a, b) => a - b)
    );
});
