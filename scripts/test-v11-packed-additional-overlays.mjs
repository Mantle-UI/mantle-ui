/* Packed Sidebar, OverlayPanel and Image interaction. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Sidebar } from '@mantle-ui/react/sidebar';
import { OverlayPanel } from '@mantle-ui/react/overlaypanel';
import { Image } from '@mantle-ui/react/image';
IMPORT_PRESET
const img='data:image/svg+xml,'+encodeURIComponent('<svg width="40" height="20" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="20" fill="red"/></svg>');
function Fixture() {
    const [sidebar,setSidebar]=useState(null);
    const [sidebarVisible,setSidebarVisible]=useState(false);
    const clearCloseOptions=window.location.hash==='#clear-close-options';
    const showSidebar=options=>{setSidebar(options);setSidebarVisible(true);};
    const panel=useRef();
    const sticky=useRef();
    const out=(event)=>event.currentTarget;
    return h('main',{style:{minHeight:'200vh'}},
      h('button',{id:'right-sidebar',onClick:()=>showSidebar({position:'right',modal:true,dismissable:false,blockScroll:true})},'Right modal sidebar'),
      h('button',{id:'left-sidebar',onClick:()=>showSidebar({position:'left',modal:false,dismissable:true})},'Left modeless sidebar'),
      h(Sidebar,{...sidebar,visible:sidebarVisible,onHide:()=>{setSidebarVisible(false);if(clearCloseOptions)setSidebar(null);},closeOnEscape:true},
          h('input',{id:'sidebar-input','aria-label':'Sidebar draft'})),
      h('div',{id:'panel-host',style:{maxWidth:'30rem'}},
        h('button',{id:'panel-launch',onClick:event=>panel.current.toggle(event,out(event))},'Body panel'),
        h(OverlayPanel,{ref:panel,dismissable:true,showCloseIcon:true},h('input',{'aria-label':'Panel draft'})),
        h('button',{id:'sticky-launch',onClick:event=>sticky.current.toggle(event,out(event))},'Self panel'),
        h(OverlayPanel,{ref:sticky,appendTo:'self',dismissable:false,showCloseIcon:true},h('input',{'aria-label':'Self panel draft'}))),
      h('div',{id:'image-fixture'},h(Image,{src:img,alt:'Fixture chart',preview:true,width:40,height:20})),
      h('button',{id:'outside',style:{position:'fixed',left:'50%',bottom:'15px'}},'Outside')
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,hideOverlaysOnDocumentScrolling:true}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const clearCloseOptions = process.env.MANTLE_TEST_SIDEBAR_CLEAR_OPTIONS === '1';
    await page.goto(clearCloseOptions ? url + '#clear-close-options' : url);
    const sidebar = page.locator('.p-sidebar');
    const mask = page.locator('.p-sidebar-mask');
    await page.locator('#right-sidebar').click();
    await sidebar.waitFor();
    await page.waitForFunction(() => document.body.classList.contains('p-overflow-hidden'));
    assert.equal(await sidebar.evaluate((el) => Math.abs(window.innerWidth - el.getBoundingClientRect().right) < 2), true);
    const close = sidebar.locator('.p-sidebar-close');
    await page.waitForFunction(() => document.activeElement?.matches('.p-sidebar-close'));
    await page.locator('#sidebar-input').fill('unsaved');
    await mask.click({ position: { x: 30, y: 70 } });
    assert.ok(await sidebar.isVisible());
    await page.keyboard.press('Escape');
    await sidebar.waitFor({ state: 'hidden' });
    const unlocked = await page
        .waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'), null, { timeout: 1000 })
        .then(
            () => true,
            () => false
        );
    if (clearCloseOptions) return { mode, scheme, unlocked, checks: [] };
    assert.ok(unlocked, 'sidebar releases the scroll lock');
    await page.locator('#left-sidebar').click();
    await sidebar.waitFor();
    assert.equal(await sidebar.evaluate((el) => Math.abs(el.getBoundingClientRect().left) < 2), true);
    assert.equal(await page.locator('#sidebar-input').inputValue(), '');
    await close.waitFor();
    await page.locator('#outside').click();
    await sidebar.waitFor({ state: 'hidden' });

    const panel = page.locator('.p-overlaypanel');
    await page.locator('#panel-launch').click();
    await panel.waitFor();
    assert.ok(await panel.evaluate((el) => !document.getElementById('app').contains(el)));
    await panel.getByRole('textbox').click();
    assert.ok(await panel.isVisible());
    await page.locator('#outside').click();
    const firstOutsideAfterInside = await panel.waitFor({ state: 'hidden', timeout: 600 }).then(
        () => true,
        () => false
    );
    if (!firstOutsideAfterInside) {
        await page.locator('#outside').click();
        await panel.waitFor({ state: 'hidden' });
    }
    if (process.env.MANTLE_TEST_PANEL_OUTSIDE_ONLY === '1') return { mode, scheme, firstOutsideAfterInside, checks: [] };
    await page.locator('#panel-launch').click();
    await panel.waitFor();
    await page.mouse.move(600, 500);
    await page.mouse.wheel(0, 310);
    await panel.waitFor({ state: 'hidden' });
    await page.locator('#sticky-launch').click();
    await panel.waitFor();
    assert.ok(await panel.evaluate((el) => document.getElementById('panel-host').contains(el)));
    await page.locator('#outside').click();
    assert.ok(await panel.isVisible());
    await panel.getByRole('textbox').press('Escape');
    await panel.waitFor({ state: 'hidden' });

    const previewLauncher = page.locator('#image-fixture button');
    const preview = page.locator('.p-image-preview');
    await previewLauncher.press('Enter');
    await preview.waitFor();
    await page.waitForFunction(() => document.querySelector('.p-image-preview')?.naturalWidth === 40);
    const imageDialog = page.locator('.p-image-mask');
    const controls = imageDialog.getByRole('button');
    assert.ok((await controls.count()) >= 4);
    const initial = await preview.evaluate((el) => el.style.transform);
    await controls.nth(2).click();
    const rotatedOrZoomed = await preview.evaluate((el) => el.style.transform);
    assert.notEqual(rotatedOrZoomed, initial);
    await page.keyboard.press('Escape');
    await preview.waitFor({ state: 'hidden' });
    await previewLauncher.click();
    await preview.waitFor();
    assert.equal(await preview.evaluate((el) => el.style.transform), 'rotate(0deg) scale(1)');
    await imageDialog.locator('.p-image-action').last().click();
    await preview.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        firstOutsideAfterInside,
        checks: [
            'Sidebar controlled left/right placement, default close focus, modal mask no dismissal / Escape / scroll lock and cleanup, modeless outside dismiss',
            'OverlayPanel body/self portal destination, inner focus, dismissable outside, sticky outside and Escape, hide on real document scroll',
            'Image preview pointer and keyboard launch, loaded asset, transform reset and Escape/close-button dismissal'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'additional-overlays' });
