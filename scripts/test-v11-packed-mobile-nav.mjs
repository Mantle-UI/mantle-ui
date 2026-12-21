/* Packed MobileNav layout and navigation interactions at a compact browser viewport. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { MobileNav } from '@mantle-ui/react/mobilenav';
IMPORT_PRESET
function Fixture() {
    const [visible,show]=useState(false);
    const [picked,setPicked]=useState('');
    const nav=[
       {id:'tools',label:'Engineering',items:[{id:'deep',label:'Deep tools',url:'#deep',items:[{id:'active',label:'Active route',url:'#active'}]}]},
       {id:'settings',label:'Settings',items:[
          {id:'disabled',label:'Disabled action',disabled:true,command:()=>setPicked('disabled')},
          {id:'action',label:'Apply setting',command:()=>setPicked('applied')}
       ]}
    ];
    return h('section',null,h('button',{id:'trigger',onClick:()=>show(true)},'Open navigation'),
      h(MobileNav,{id:'navigation',ariaLabel:'Product navigation',visible,activeItem:'active',model:nav,blockScroll:true,onHide:()=>show(false)}),
      h('output',{id:'action'},picked));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 740 });
    await page.goto(url);
    const launch = page.locator('#trigger');
    const menu = page.getByRole('navigation', { name: 'Product navigation' });
    const body = page.locator('body');
    const settings = menu.getByRole('button', { name: 'Settings' });
    const parent = menu.getByRole('button', { name: 'Engineering' });
    const child = menu.getByRole('button', { name: 'Deep tools' });
    const route = menu.getByRole('link', { name: 'Active route' });
    const action = menu.getByRole('link', { name: 'Apply setting' });
    await launch.click();
    await menu.waitFor();
    assert.equal(await parent.getAttribute('aria-expanded'), 'true');
    assert.equal(await child.getAttribute('aria-expanded'), 'true');
    assert.equal(await route.getAttribute('aria-current'), 'page');
    assert.ok(await body.evaluate((el) => el.classList.contains('p-overflow-hidden')));
    for (const branch of [parent, child, settings]) {
        const hit = await branch.evaluate((el) => {
            const icon = el.querySelector('.p-mobilenav-toggle-icon');
            const label = el.querySelector('.p-mobilenav-label,.p-mobilenav-item-label,[data-pc-section=label]');
            const row = el.getBoundingClientRect(),
                arrow = icon.getBoundingClientRect();
            return {
                width: arrow.width,
                centered: Math.abs((row.top + row.bottom - arrow.top - arrow.bottom) / 2),
                inset: row.right - arrow.right,
                labelEdge: label?.getBoundingClientRect().right ?? row.left,
                arrowLeft: arrow.left,
                viewport: window.innerWidth,
                right: arrow.right
            };
        });
        assert.ok(hit.width > 5 && hit.centered < 2, 'arrow fits and stays centered on its own row');
        assert.ok(hit.inset >= 0 && hit.inset < 32 && hit.labelEdge <= hit.arrowLeft + 1 && hit.right <= hit.viewport, 'arrow stays at trailing edge without overlapping its label');
    }
    const icon = settings.locator('.p-mobilenav-toggle-icon');
    const before = await icon.evaluate((el) => getComputedStyle(el).transform);
    await settings.press('Enter');
    assert.equal(await settings.getAttribute('aria-expanded'), 'true');
    assert.notEqual(await icon.evaluate((el) => getComputedStyle(el).transform), before);
    await action.waitFor();
    const disabled = menu.getByRole('link', { name: 'Disabled action' });
    assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
    const wanted = await action.evaluate((el) => el.textContent.trim());
    await page.waitForFunction((wanted) => {
        const el = [...document.querySelectorAll('.p-mobilenav a')].find((a) => a.textContent.trim() === wanted);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return Boolean(hit && el.contains(hit));
    }, wanted);
    const disabledBox = await disabled.boundingBox();
    assert.ok(disabledBox && disabledBox.y + disabledBox.height / 2 < 740 && disabledBox.y >= 0);
    await page.mouse.click(disabledBox.x + disabledBox.width / 2, disabledBox.y + disabledBox.height / 2);
    assert.equal(await page.locator('#action').textContent(), '');
    for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
        assert.ok(await menu.evaluate((el) => el.contains(document.activeElement) || el.parentElement.contains(document.activeElement)), 'drawer keeps keyboard focus');
    }
    await action.click();
    await menu.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#action').textContent(), 'applied');
    await page.waitForFunction(() => document.activeElement?.id === 'trigger');
    await page.locator('#navigation').waitFor({ state: 'detached' });
    await launch.click();
    await menu.waitFor();
    await page.waitForFunction(() => document.getElementById('navigation')?.contains(document.activeElement));
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'trigger');
    assert.equal(await body.evaluate((el) => el.classList.contains('p-overflow-hidden')), false);
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'MobileNav active route reveals ancestor tree and gets aria-current',
            'disclosure arrow remains centered and clear of text across depths in 390px viewport; keyboard disclosure rotates it',
            'disabled command, actual selection dismisses drawer and restores focus; Tab stays within drawer, Escape cleans scroll lock'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'mobile-nav' });
