/* Native popup retains the active static Lara stylesheet and live draft during a theme swap. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const lightSheet = '/lara-light-blue.css';
const darkSheet = '/lara-dark-blue.css';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Dialog } from '@mantle-ui/react/dialog';
import { Dropdown } from '@mantle-ui/react/dropdown';
function DetachableFixture() {
    const [visible,setVisible] = useState(true);
    const [value,setValue] = useState(null);
    return h(Dialog,{
        id:'static-detachable',header:'Static Lara dialog',visible,detachable:true,blockScroll:true,onHide:()=>setVisible(false)
    },h('input',{id:'live-draft',defaultValue:'original draft'}),h(Dropdown,{
        id:'popup-dropdown',inputId:'popup-dropdown-input',value,options:['First choice','Second choice'],onChange:event=>setValue(event.value)
    }));
}
createRoot(document.getElementById('app')).render(h(DetachableFixture));
`;

const cssLoaded = async (page, pathname) => {
    await page.waitForFunction((want) => {
        const link = [...document.querySelectorAll('head link[rel=stylesheet]')].find((node) => new URL(node.href).pathname === want);
        if (!link?.sheet?.cssRules.length) return false;
        return [...link.sheet.cssRules].some((rule) => rule.href?.endsWith('components.css') && rule.styleSheet?.cssRules.length > 0);
    }, pathname);
};

const swapStylesheet = async (page) => {
    await page.evaluate(
        ([before, after]) => {
            const link = [...document.querySelectorAll('head link[rel=stylesheet]')].find((node) => new URL(node.href).pathname === before);
            if (!link) throw new Error('Missing original Lara stylesheet.');
            link.href = after;
        },
        [lightSheet, darkSheet]
    );
    await cssLoaded(page, darkSheet);
};

async function colors(page) {
    const paint = (selector) =>
        page.locator(selector).evaluate((node) => {
            const style = getComputedStyle(node);
            return { background: style.backgroundColor, foreground: style.color, border: style.borderTopColor };
        });
    return { dialog: await paint('#static-detachable'), dropdown: await paint('.p-dropdown-panel') };
}

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await cssLoaded(page, lightSheet);
    const dialog = page.locator('#static-detachable');
    await dialog.waitFor();
    await page.locator('#live-draft').fill('unsaved draft before detaching');
    await page.locator('#popup-dropdown').click();
    await page.locator('.p-dropdown-panel').waitFor();
    const lightAttached = await colors(page);
    assert.equal(lightAttached.dialog.background, 'rgb(255, 255, 255)');
    await page.getByRole('option', { name: 'First choice' }).click();
    await page.locator('.p-dropdown-panel').waitFor({ state: 'hidden' });
    const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Detach dialog' }).click()]);
    popup.on('pageerror', (error) => errors.push(error.message));
    await popup.locator('#static-detachable').waitFor();
    assert.equal(await popup.opener(), page);
    assert.equal(await dialog.count(), 0, 'Native document owns the detached dialog');
    await cssLoaded(popup, lightSheet);
    assert.equal(await popup.locator('#live-draft').inputValue(), 'unsaved draft before detaching');
    await popup.locator('#popup-dropdown').click();
    await popup.locator('.p-dropdown-panel').waitFor();
    assert.equal(await page.locator('.p-dropdown-panel').count(), 0);
    assert.deepEqual(await colors(popup), lightAttached);

    await swapStylesheet(page);
    await cssLoaded(popup, darkSheet);
    assert.equal(await popup.locator('head link[href$="lara-light-blue.css"]').count(), 0);
    assert.equal(await popup.locator('style[data-mantle-theme]').count(), 0, 'Static-only popup must not need a runtime preset sheet');
    const comparison = await page.context().browser().newPage({ colorScheme: scheme });
    let darkAttached;
    try {
        await comparison.goto(url);
        await cssLoaded(comparison, lightSheet);
        await swapStylesheet(comparison);
        await comparison.locator('#popup-dropdown').click();
        await comparison.locator('.p-dropdown-panel').waitFor();
        darkAttached = await colors(comparison);
    } finally {
        await comparison.close();
    }
    assert.equal(darkAttached.dialog.background, 'rgb(31, 41, 55)');
    assert.notEqual(darkAttached.dropdown.background, lightAttached.dropdown.background);
    await popup.waitForFunction(
        ({ dialog, dropdown }) => getComputedStyle(document.querySelector('#static-detachable')).backgroundColor === dialog.background && getComputedStyle(document.querySelector('.p-dropdown-panel')).backgroundColor === dropdown.background,
        darkAttached
    );
    const darkDetached = await colors(popup);
    assert.deepEqual(darkDetached, darkAttached);
    await popup.getByRole('option', { name: 'Second choice' }).click();
    await popup.locator('#live-draft').fill('unsaved draft inside the detached window');

    await Promise.all([popup.waitForEvent('close'), popup.getByRole('button', { name: 'Attach dialog' }).click()]);
    await dialog.waitFor();
    assert.equal(await page.locator('#live-draft').inputValue(), 'unsaved draft inside the detached window');
    assert.equal(await page.locator('#popup-dropdown .p-dropdown-label').innerText(), 'Second choice');
    await page.locator('#popup-dropdown').click();
    assert.deepEqual(await colors(page), darkAttached);
    assert.equal(await page.locator('style[data-mantle-theme]').count(), 0);
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        lightAttached,
        darkAttached,
        darkDetached,
        checks: [
            'native popup loads copied Lara light and nested panel paints identically to the opener',
            'still-open native popup loads cloned Lara dark CSS and repaints Dialog and Dropdown (background/foreground/border) as a separately attached dark reference',
            'reattach closes native popup, keeps selected option and unsaved draft, and remains dark without runtime engine'
        ]
    };
}

await runPackedAuraBrowser({
    fixture,
    verify: run,
    name: 'detachable-static',
    presetNames: ['lara-light-blue'],
    modes: ['static'],
    extraCss: ['lara-dark-blue.css', 'lara-dark-blue.fonts.css']
});
