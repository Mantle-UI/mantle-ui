// Real same-window and native-window Escape ownership, including the shared ConfirmPopup bucket.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ConfirmPopup,confirmPopup} from '@mantle-ui/react/confirmpopup';
import {Dialog} from '@mantle-ui/react/dialog';
IMPORT_PRESET
function App() {
    const [host,setHost]=useState(false),[child,setChild]=useState(false),[log,setLog]=useState([]);
    const record=value=>setLog(items=>[...items,value]);
    return h('section',null,
        h('button',{id:'show-host',onClick:()=>setHost(true)},'Open host'),
        h('button',{id:'show-child',onClick:()=>setChild(true)},'Open other dialog'),
        h(Dialog,{id:'host',header:'Host dialog',visible:host,modal:true,blockScroll:true,onHide:()=>{record('host');setHost(false)}},
            h('input',{id:'host-focus','aria-label':'Host draft'}),
            h('button',{id:'show-confirm',onClick:(event)=>{
                confirmPopup({target:event.currentTarget,message:'Confirm action',defaultFocus:'reject',onHide:reason=>record('confirm '+reason)});
            }},'Open popup')),
        h(Dialog,{id:'child',header:'Detachable dialog',visible:child,detachable:true,modal:true,blockScroll:true,
            onShow:()=>record('child shown'),onHide:()=>{record('child');setChild(false)}},
            h('input',{id:'child-focus','aria-label':'Detached draft'})),
        h(ConfirmPopup),
        h('output',{id:'events'},JSON.stringify(log))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const activeInside = (page, selector) => page.waitForFunction((wanted) => document.querySelector(wanted)?.contains(document.activeElement), selector);
const events = async (page) => JSON.parse(await page.locator('#events').textContent());
const locked = (page) => page.evaluate(() => document.body.classList.contains('p-overflow-hidden'));
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const host = page.locator('#host');
    const child = page.locator('#child');
    const confirm = page.locator('.p-confirm-popup');
    const hostOpener = page.locator('#show-host');
    const nativeDocuments = process.env.MANTLE_TEST_DIALOG_NATIVE_DOCUMENTS === '1';

    if (!nativeDocuments) {
        await hostOpener.press('Enter');
        await activeInside(page, '#host');
        await page.locator('#show-confirm').press('Enter');
        await activeInside(page, '.p-confirm-popup');
        await page.keyboard.press('Escape');
        try {
            await confirm.waitFor({ state: 'hidden' });
        } catch (error) {
            throw new Error(JSON.stringify({ events: await events(page), hostVisible: await host.isVisible() }), { cause: error });
        }
        assert.ok((await host.isVisible()) && (await locked(page)), 'Newest confirmation closes, not the underlying Dialog.');
        assert.deepEqual(await events(page), ['confirm hide']);
        await page.keyboard.press('Escape');
        await host.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => document.activeElement?.id === 'show-host');
    }

    if (nativeDocuments) {
        // There is no host modal trapping focus while opening the detachable dialog.
        const childOpener = page.locator('#show-child');
        await childOpener.press('Enter');
        await activeInside(page, '#child');
        const [popup] = await Promise.all([page.waitForEvent('popup'), child.getByRole('button', { name: 'Detach dialog' }).click()]);
        popup.on('pageerror', (error) => errors.push(error.message));
        await popup.locator('#child').waitFor();
        assert.equal(await child.count(), 0, 'The child is genuinely portaled into a separate document.');
        await popup.locator('#child-focus').fill('keep native draft');
        await page.bringToFront();
        await hostOpener.press('Enter');
        await activeInside(page, '#host');
        await page.keyboard.press('Escape');
        await host.waitFor({ state: 'hidden' });
        assert.ok(!popup.isClosed() && (await popup.locator('#child').isVisible()), 'Escape at the host document does not close the detached child.');
        await hostOpener.press('Enter');
        await activeInside(page, '#host');
        await popup.bringToFront();
        await popup.locator('#child-focus').focus();
        assert.equal(await popup.locator('#child-focus').inputValue(), 'keep native draft');
        const close = popup.waitForEvent('close');
        await popup.keyboard.press('Escape').catch((error) => {
            if (!popup.isClosed()) throw error;
        });
        await close;
        await page.waitForFunction(() => JSON.parse(document.querySelector('#events').textContent).includes('child'));
        assert.ok((await host.isVisible()) && (await locked(page)), 'Escape in the detached document does not reach the host dialog.');
        await page.bringToFront();
        await page.locator('#host-focus').focus();
        await page.keyboard.press('Escape');
        await host.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'));
        assert.equal((await events(page)).filter((event) => event === 'child').length, 1, 'Detached onHide must fire once.');
    }

    assert.deepEqual(errors, []);
    return { mode, scheme, nativeDocuments: process.env.MANTLE_TEST_DIALOG_NATIVE_DOCUMENTS === '1', events: await events(page) };
}

await runPackedAuraBrowser({ fixture, verify, name: 'dialog-escape-documents' });
