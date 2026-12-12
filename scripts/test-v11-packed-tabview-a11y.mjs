import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { TabView, TabPanel } from '@mantle-ui/react/tabview';
IMPORT_PRESET
function Tabs({ id, eager = false, unstyled = false }) {
    return h('section', { id }, h(TabView, { id: id + '-view', unstyled, ...(eager ? { renderActiveOnly: false } : {}) },
        h(TabPanel, { header: 'Overview' }, h('input', { 'aria-label': 'Draft', defaultValue: 'Initial' })),
        h(TabPanel, { header: 'Details' }, 'More details'),
        h(TabPanel, { header: 'Blocked', disabled: true }, 'Disabled panel content'),
        h(TabPanel, { header: 'Invisible', visible: false }, 'Invisible panel content')
    ));
}
createRoot(document.getElementById('app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme: PRESET, cssTransition: false } },
    h(Tabs, { id: 'lazy' }), h(Tabs, { id: 'eager', eager: true }), h(Tabs, { id: 'unstyled', unstyled: true })
));
`;

const panelStates = (view) =>
    view.getByRole('tab').evaluateAll((tabs) =>
        tabs.map((tab) => {
            const id = tab.getAttribute('aria-controls');
            const matches = [...document.querySelectorAll('[id]')].filter((node) => node.id === id);
            const panel = matches[0];

            return {
                name: tab.textContent.trim(),
                selected: tab.getAttribute('aria-selected') === 'true',
                target: id,
                unique: matches.length === 1,
                role: panel?.getAttribute('role'),
                linked: panel?.getAttribute('aria-labelledby') === tab.id,
                hidden: panel?.hidden,
                visible: Boolean(panel?.getClientRects().length),
                children: panel?.childNodes.length,
                marker: panel?.dataset.fixtureMarker
            };
        })
    );

function verifyPanels(panels, selectedIndex, eager) {
    assert.equal(panels.length, 3, 'Invisible tabs have no rendered tab or panel');
    for (const [index, panel] of panels.entries()) {
        const selected = index === selectedIndex;
        assert.ok(panel.target && panel.unique, panel.name + ' must control exactly one real panel');
        assert.equal(panel.role, 'tabpanel');
        assert.equal(panel.linked, true);
        assert.equal(panel.selected, selected);
        assert.equal(panel.hidden, !selected);
        assert.equal(panel.visible, selected);
        assert.equal(Boolean(panel.children), selected || eager);
    }
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    const checks = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    for (const id of ['lazy', 'eager', 'unstyled']) {
        const view = page.locator('#' + id);
        const eager = id === 'eager';
        const overview = view.getByRole('tab', { name: 'Overview', exact: true });
        const details = view.getByRole('tab', { name: 'Details', exact: true });
        const draft = view.getByLabel('Draft', { exact: true });

        await draft.fill('Unsaved');
        const before = await panelStates(view);
        verifyPanels(before, 0, eager);
        assert.equal(await view.getByRole('tabpanel').count(), 1);
        await page.evaluate(
            (ids) => {
                for (const id of ids) {
                    document.getElementById(id).dataset.fixtureMarker = id;
                }
            },
            before.map(({ target }) => target)
        );

        await overview.focus();
        await page.keyboard.press('ArrowRight');
        assert.ok(await details.evaluate((tab) => tab === document.activeElement));
        await page.keyboard.press('Enter');
        const current = view.getByRole('tabpanel', { name: 'Details', exact: true });
        await current.waitFor();
        assert.match(await current.ariaSnapshot(), /tabpanel "Details"/);

        const after = await panelStates(view);
        verifyPanels(after, 1, eager);
        assert.deepEqual(
            after.map(({ target, marker }) => [target, marker]),
            before.map(({ target }) => [target, target])
        );
        assert.equal(await view.getByRole('tabpanel').count(), 1);
        assert.equal(await draft.count(), eager ? 1 : 0);
        if (eager) {
            assert.equal(await draft.isVisible(), false);
        }

        await overview.click();
        assert.equal(await draft.inputValue(), eager ? 'Unsaved' : 'Initial');
        checks.push({ id, linkedTabPanels: after.length, panelIdentityRetained: true, draftRetained: eager });
    }

    assert.deepEqual(errors, []);
    return { mode, scheme, checks };
}

await runPackedAuraBrowser({ fixture, verify, name: 'tabview-a11y' });
