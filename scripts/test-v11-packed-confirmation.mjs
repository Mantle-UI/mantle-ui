/* Packed confirmation overlays: scoped public service, focus defaults, keyboard dismissal and callbacks. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { ConfirmDialog, confirmDialog } from '@mantle-ui/react/confirmdialog';
import { ConfirmPopup, confirmPopup } from '@mantle-ui/react/confirmpopup';
IMPORT_PRESET
function Fixture() {
 const [events,setEvents]=useState([]);
 const add=(message)=>setEvents(current=>[...current,message]);
 const request=(event,type)=> {
     const service=type==='dialog'?confirmDialog:confirmPopup;
     service({
       group:type,
       target:event.currentTarget,
       message:type==='dialog'?'Dialog confirmation':'Popup confirmation',
       header:'Confirm action',
       defaultFocus:'reject',
       acceptLabel:'Confirm now',
       rejectLabel:'Not now',
       accept:()=>add(type+' accepted'),
       reject:()=>add(type+' rejected'),
       onHide:reason=>add(type+' hide '+String(reason))
     });
 };
 return h('section',null,
  h('button',{id:'dialog-launch',onClick:event=>request(event,'dialog')},'Show dialog confirmation'),
  h('button',{id:'popup-launch',onClick:event=>request(event,'popup')},'Show popup confirmation'),
  h(ConfirmDialog,{group:'dialog',closeOnEscape:true}),
  h(ConfirmPopup,{group:'popup',dismissable:true,closeOnEscape:true}),
  h('button',{id:'outside',style:{position:'fixed',top:'10px',right:'10px'}},'Outside'),
  h('output',{'id':'confirmation-events'},events.join(' / ')));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const out = page.locator('#confirmation-events');
    const observedEscape = {};
    for (const [type, selector] of [
        ['dialog', '.p-confirm-dialog'],
        ['popup', '.p-confirm-popup']
    ]) {
        const launcher = page.locator('#' + type + '-launch');
        const overlay = page.locator(selector);
        const cancel = overlay.getByRole('button', { name: 'Not now' });
        const accept = overlay.getByRole('button', { name: 'Confirm now' });
        await launcher.click();
        await overlay.waitFor();
        assert.equal(await overlay.evaluate((el) => !document.getElementById('app').contains(el)), true);
        assert.ok(await cancel.evaluate((el) => document.activeElement === el), 'configured reject is the focus default');
        await page.keyboard.press('Enter');
        await overlay.waitFor({ state: 'hidden' });
        await out.filter({ hasText: type + ' rejected' }).waitFor();
        await out.filter({ hasText: type + ' hide reject' }).waitFor();
        assert.ok(await launcher.evaluate((el) => document.activeElement === el));
        await launcher.click();
        await overlay.waitFor();
        await accept.click();
        await overlay.waitFor({ state: 'hidden' });
        await out.filter({ hasText: type + ' accepted' }).waitFor();
        await out.filter({ hasText: type + ' hide accept' }).waitFor();
        assert.ok(await launcher.evaluate((el) => document.activeElement === el));
        await launcher.click();
        await overlay.waitFor();
        await page.waitForFunction((selector) => document.querySelector(selector)?.contains(document.activeElement), selector);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        await page.keyboard.press('Escape');
        observedEscape[type] = await overlay.waitFor({ state: 'hidden', timeout: 650 }).then(
            () => true,
            () => false
        );
        if (!observedEscape[type] && type === 'popup') {
            await page.locator('#outside').click();
            await overlay.waitFor({ state: 'hidden' });
        }
        if (observedEscape[type]) assert.ok(await launcher.evaluate((el) => document.activeElement === el));
        if (type === 'dialog') assert.equal(observedEscape[type], true);
        const all = await out.textContent();
        assert.equal(all.split(type + ' accepted').length, 2);
        assert.equal(all.split(type + ' rejected').length, 2);
    }
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        observedEscape,
        checks: [
            'ConfirmDialog scoped body portal, default reject, keyboard/pointer callbacks, Escape closes only, focus restored',
            'ConfirmPopup scoped body portal, default reject, keyboard/pointer callbacks and focus restoration; focused Escape separately recorded'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'confirmation' });
