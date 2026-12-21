import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Tree } from '@mantle-ui/react/tree';
IMPORT_PRESET
const nodes = [
    { key: 'ordinary', label: 'Ordinary icon', icon: 'probe-icon' },
    { key: 'mantle', label: 'Fixed-width icon', icon: 'mi mi-fw' },
    { key: 'legacy', label: 'Legacy fixed-width icon', icon: 'pi pi-fw' }
];
createRoot(document.getElementById('app')).render(
    h(MantleProvider, { themeMode: 'controlled', value: { theme: PRESET, cssTransition: false } },
        h(Tree, { value: nodes, style: { '--mantle-tree-node-icon-size': '24px' } })
    )
);
`;

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    const icons = page.locator('.p-treenode-icon');
    await icons.last().waitFor({ state: 'attached' });
    const measurements = {};

    for (const order of ['icons-first', 'icons-last']) {
        await page.evaluate((position) => {
            document.getElementById('fixed-width-utilities')?.remove();
            const style = document.createElement('style');
            style.id = 'fixed-width-utilities';
            style.textContent = '.mi-fw, .pi-fw { width: 1.28571em; text-align:center; }';

            if (position === 'icons-first') {
                document.head.prepend(style);
            } else {
                document.body.append(style);
            }
        }, order);

        const sizes = await icons.evaluateAll((elements) => elements.map((element) => {
            const style = getComputedStyle(element);
            const box = element.getBoundingClientRect();

            return { width: box.width, height: box.height, fontSize: style.fontSize };
        }));
        const label = [theme, mode, scheme, order].join(' ');
        assert.equal(sizes.length, 3, label);
        assert.equal(sizes[0].width, 24, label + ': ordinary icon follows the size token');

        for (const size of sizes.slice(1)) {
            assert.ok(Math.abs(size.width - 24 * 1.28571) < 0.1, label + ': fixed-width utility scales with token font-size');
        }

        for (const size of sizes) {
            assert.equal(size.height, 24, label + ': all icon heights follow the size token');
            assert.equal(size.fontSize, '24px', label + ': all icon fonts follow the size token');
        }

        measurements[order] = sizes;
    }

    assert.deepEqual(measurements['icons-first'], measurements['icons-last']);

    return { passed: true, measurements };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'tree-fixed-width-icons',
    presetNames: process.env.MANTLE_TEST_THEMES?.split(',').map((theme) => theme.trim()) ?? ['aura-light-emerald', 'aura-dark-emerald', 'lara-light-indigo', 'lara-dark-indigo']
});

assert.equal(report.filter(({ passed }) => passed).length, report.length);
