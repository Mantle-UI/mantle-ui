/* Packed Menu and TieredMenu: real keyboard navigation through popup groups and submenu levels. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Menu } from '@mantle-ui/react/menu';
import { TieredMenu } from '@mantle-ui/react/tieredmenu';
IMPORT_PRESET
function Fixture() {
 const compact=useRef();
 const tiered=useRef();
 const [action,setAction]=useState('');
 const command=(label,disabled=false)=>({label,disabled,command:()=>setAction(label)});
 return h('section',null,
  h('button',{id:'open-menu',onClick:e=>compact.current.toggle(e)},'Open menu'),
  h(Menu,{popup:true,id:'compact',ref:compact,model:[{label:'Workspace',items:[command('Unavailable',true),command('Open workspace')]},{label:'Tasks',items:[command('Manage tasks')]}]}),
  h('button',{id:'open-tiered',onClick:e=>tiered.current.toggle(e)},'Open tiered menu'),
  h(TieredMenu,{popup:true,id:'tiered',ref:tiered,model:[{label:'Project',items:[command('Disabled child',true),{label:'Advanced',items:[command('Run locally'),command('Plan only')]}]},command('Direct')]}),
  h('output',{id:'command'},action));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
const activeLabel = (page) =>
    page.evaluate(() => {
        const active = document.activeElement;
        const descendant = active?.getAttribute('aria-activedescendant');
        const focused = (descendant && document.getElementById(descendant)) || document.querySelector('.p-menuitem.p-focus');
        return focused?.getAttribute('aria-label') || focused?.querySelector('.p-menuitem-text')?.textContent || '';
    });
const waitActive = async (page, expected) => {
    for (let attempt = 0; attempt < 30; attempt++) {
        if ((await activeLabel(page)) === expected) return;
        await page.waitForTimeout(25);
    }
    assert.equal(await activeLabel(page), expected);
};
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const openMenu = page.locator('#open-menu');
    const menu = page.locator('#compact');
    const executed = page.locator('#command');
    await openMenu.click();
    await menu.waitFor();
    assert.equal(await menu.evaluate((el) => !document.getElementById('app').contains(el)), true);
    await page.keyboard.press('Home');
    await waitActive(page, 'Open workspace');
    await page.keyboard.press('ArrowDown');
    await waitActive(page, 'Manage tasks');
    await page.keyboard.press('Enter');
    await executed.filter({ hasText: 'Manage tasks' }).waitFor();
    await menu.waitFor({ state: 'hidden' });

    const openTiered = page.locator('#open-tiered');
    const tiered = page.locator('#tiered');
    await openTiered.click();
    await tiered.waitFor();
    assert.equal(await tiered.evaluate((el) => !document.getElementById('app').contains(el)), true);
    await page.keyboard.press('Home');
    await waitActive(page, 'Project');
    await page.keyboard.press('ArrowRight');
    await tiered.getByText('Advanced', { exact: true }).waitFor();
    await waitActive(page, 'Advanced');
    assert.equal(await tiered.getByRole('menuitem', { name: 'Disabled child' }).getAttribute('aria-disabled'), 'true');
    await page.keyboard.press('ArrowRight');
    await tiered.getByText('Run locally', { exact: true }).waitFor();
    await waitActive(page, 'Run locally');
    await page.keyboard.press('ArrowLeft');
    await tiered.getByText('Run locally', { exact: true }).waitFor({ state: 'hidden' });
    await waitActive(page, 'Advanced');
    await page.keyboard.press('ArrowRight');
    await waitActive(page, 'Run locally');
    await page.keyboard.press('Enter');
    await executed.filter({ hasText: 'Run locally' }).waitFor();
    await tiered.waitFor({ state: 'hidden' });
    await openTiered.click();
    await tiered.waitFor();
    await page.keyboard.press('Escape');
    await tiered.waitFor({ state: 'hidden' });
    assert.equal(await openTiered.evaluate((el) => document.activeElement === el), true);
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: ['grouped Menu body portal, disabled item skipped, Home/ArrowDown/Enter execute correct command', 'TieredMenu body portal, disabled nested item skipped, arrows enter/leave two levels, Enter command and Escape restore focus']
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'menus' });
