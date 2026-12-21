/* Packed MegaMenu template and navigation interaction. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { MegaMenu } from '@mantle-ui/react/megamenu';
import { Button } from '@mantle-ui/react/button';
IMPORT_PRESET
function Fixture() {
    const [used,setUsed]=useState('');
    const template=(item,options)=>h('div',{className:'promotion'},
      h('p',null,'Package promotion'),h(Button,{label:item.label,outlined:true,onClick:options.onClick}));
    const model=[
      {label:'Products',items:[[{label:'Catalog',items:[
        {label:'Enabled product',command:()=>setUsed('enabled')},
        {label:'Disabled product',disabled:true,command:()=>setUsed('disabled')}
      ]}],[{label:'Promotions',items:[{label:'View promotion',template,command:()=>setUsed('promotion')}]}]]},
      {label:'Contact',command:()=>setUsed('contact')}
    ];
    return h('main',null,h(MegaMenu,{model,start:h('span',null,'Start brand'),end:h('span',null,'End tools'),breakpoint:'700px'}),
      h('button',{id:'outside'},'Outside'),h('output',null,used));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:true}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const root = page.locator('.p-megamenu');
    await root.waitFor();
    await root.getByText('Start brand').waitFor();
    await root.getByText('End tools').waitFor();
    const products = root.getByText('Products', { exact: true });
    const panel = root.locator('.p-megamenu-panel');
    const disabled = root.getByText('Disabled product', { exact: true });
    const out = page.locator('output');
    await products.click();
    await panel.waitFor();
    const box = await disabled.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(await out.textContent(), '');
    const cta = root.getByRole('button', { name: 'View promotion' });
    await cta.hover();
    const paint = await cta.evaluate((el) => ({
        button: getComputedStyle(el).borderRadius,
        clipped: getComputedStyle(el).overflow,
        ripple: el.querySelector('.p-ink') ? getComputedStyle(el.querySelector('.p-ink')).borderRadius : null
    }));
    assert.notEqual(paint.button, '');
    assert.ok(paint.ripple, 'template button renders Mantle ripple');
    assert.equal(paint.clipped, 'hidden', 'ripple cannot paint outside hovered button corners');
    await cta.click();
    await out.filter({ hasText: 'promotion' }).waitFor();
    await panel.waitFor({ state: 'hidden' });
    await products.click();
    await panel.waitFor();
    await root.getByText('Enabled product', { exact: true }).click();
    await out.filter({ hasText: 'enabled' }).waitFor();
    await panel.waitFor({ state: 'hidden' });
    await page.mouse.move(600, 600);
    await page.reload();
    const menu = root.getByRole('menubar');
    await menu.focus();
    await page.waitForFunction(() => {
        const activeId = document.querySelector('[role=menubar]')?.getAttribute('aria-activedescendant');
        return activeId && document.getElementById(activeId)?.textContent.includes('Products');
    });
    await page.keyboard.press('ArrowDown');
    await panel.waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 390, height: 700 });
    const toggle = root.locator('.p-megamenu-button');
    await toggle.waitFor();
    await toggle.click();
    await products.waitFor();
    await root.getByText('Contact', { exact: true }).click();
    await out.filter({ hasText: 'contact' }).waitFor();
    assert.deepEqual(errors, []);
    return { mode, scheme, paint, checks: ['MegaMenu grouped columns, disabled item, custom template command and contained ripple', 'MegaMenu desktop keyboard open/Escape and responsive mobile command activation'] };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'mega-menu' });
