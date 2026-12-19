// Press the actual SVG, not an arbitrary point on the root; it is replaced as the popup opens.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Dropdown } from '@mantle-ui/react/dropdown';
IMPORT_PRESET
function App() {
    return h('section', {style:{margin:'2rem'}}, h(Dropdown, {
        id:'picker', inputId:'focus-picker', placeholder:'Dropdown', options:['First option','Second option'],
        dropdownIcon:h('svg',{viewBox:'0 0 16 16', width:16, height:16},h('path',{d:'M0 0h16v16H0z'})),
        collapseIcon:h('span', null,'^')
    }),h('button',{id:'outside'},'Outside'));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

async function verify(page, url, mode, scheme) {
    await page.goto(url);
    const trigger = page.getByRole('button', { name: 'Dropdown' });
    const outside = page.locator('#outside');
    const list = page.getByRole('listbox');
    await trigger.waitFor();
    await page.evaluate(() => {
        window.actualClicks = [];
        document.addEventListener(
            'click',
            (event) => {
                const trigger = event.composedPath().some((node) => node.classList?.contains('p-dropdown-trigger'));
                const root = event.composedPath().some((node) => node.id === 'picker');
                window.actualClicks.push({ trigger, root, target: event.target.localName });
            },
            true
        );
    });

    await trigger.locator('svg path').click();
    const actualClick = await page.evaluate(() => window.actualClicks.at(-1));

    assert.deepEqual(actualClick, { trigger: true, root: true, target: 'path' }, 'A genuine pointer click landed on the replaceable path.');
    const opened = await list
        .waitFor({ timeout: 1500 })
        .then(() => true)
        .catch(() => false);
    if (opened) {
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        await outside.click();
        await list.waitFor({ state: 'hidden' });
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false', 'A truly external click still dismisses the active popup.');
    }
    await page.locator('#focus-picker').press('Space');
    await list.waitFor();
    await page.locator('#focus-picker').press('Escape');
    await list.waitFor({ state: 'hidden' });
    return { mode, scheme, opened, actualClick };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'dropdown-trigger-svg', v10CssPath: 'resources/themes/nano/theme.css' });
if (process.env.MANTLE_TEST_EXPECT_TRIGGER_REPRO === '1') {
    assert.ok(
        report.every(({ opened }) => !opened),
        'Expected to reproduce SVG click dismissing the opening popup.'
    );
} else {
    assert.ok(
        report.every(({ opened }) => opened),
        'Clicking a replaceable SVG path must not be reclassified as outside.'
    );
}
