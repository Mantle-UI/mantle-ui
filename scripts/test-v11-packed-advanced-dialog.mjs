/* Exact packed controlled Dialog states plus nested portals from a real detached window. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dialog} from '@mantle-ui/react/dialog';
import {InputText} from '@mantle-ui/react/inputtext';
import {Dropdown} from '@mantle-ui/react/dropdown';
IMPORT_PRESET
function Fixture(){
 const [visible,show]=useState(false);
 const [minimized,setMinimized]=useState(false);
 const [maximized,setMaximized]=useState(false);
 const [detached,setDetached]=useState(false);
 const [nested,toggleNested]=useState(false);
 const [choice,setChoice]=useState(null);
 const [events,setEvents]=useState([]);
 const log=event=>setEvents(current=>[...current,event]);
 const nestedButton=useRef(null);
 const getDialogDocument=()=>nestedButton.current.ownerDocument;
 const popupOwnerBody=()=>getDialogDocument().body;
 const hideOuter=()=>{log('hide outer');toggleNested(false);setDetached(false);show(false);};
 return h('main',{style:{minHeight:'190vh'}},
  h('button',{id:'open-outer',onClick:()=>show(true)},'Open workspace'),
  h('button',{id:'against-mask',style:{position:'fixed',bottom:'14px',left:'14px'},onClick:()=>log('background click')},'Background action'),
  h(Dialog,{id:'working-dialog',header:'Workspace editor',visible,modal:true,blockScroll:true,closeOnEscape:true,draggable:true,resizable:true,
    maximizable:true,maximized,onMaximize:event=>{setMaximized(event.maximized);log('max '+event.maximized);},
    minimizable:true,minimized,onMinimize:event=>{setMinimized(event.minimized);log('min '+event.minimized);},
    detached,detachable:true,onDetachedChange:next=>{setDetached(next);log('detached '+next);},onDetach:()=>log('moved to popup'),onAttach:()=>log('returned to opener'),
    onHide:hideOuter,style:{width:'500px',height:'340px'},footer:h('button',{id:'outer-footer'},'Save the draft')},
       h(InputText,{id:'draft',defaultValue:'seed'}),
       h('button',{id:'open-child',ref:nestedButton,onClick:()=>toggleNested(true)},'Open advanced options'),
       h(Dialog,{id:'child-dialog',header:'Advanced options',visible:nested,appendTo:popupOwnerBody,modal:true,blockScroll:true,closeOnEscape:true,
          onHide:()=>{toggleNested(false);log('hide child');},style:{width:'360px'},footer:h('button',{id:'child-footer'},'Confirm advanced')},
          h(Dropdown,{id:'child-select',inputId:'child-select-input',appendTo:popupOwnerBody,options:['First choice','Second choice'],
            value:choice,onChange:event=>{setChoice(event.value);log('selected '+event.value);}})
       )
  ),
  h('output',null,events.join(' / ')));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function exerciseWindowState(page) {
    const dialog = page.locator('#working-dialog');
    const launcher = page.locator('#open-outer');
    const atPage = page.locator('#against-mask');
    const log = page.locator('output');
    const draft = page.locator('#draft');
    const maximize = dialog.locator('.p-dialog-header-maximize');
    await launcher.click();
    await dialog.waitFor();
    await draft.fill('draft retained across state changes');
    const original = await dialog.boundingBox();
    await maximize.click();
    await dialog.and(page.locator('.p-dialog-maximized')).waitFor();
    const fullscreen = await dialog.boundingBox();
    assert.ok(fullscreen.width > original.width && fullscreen.height > original.height);
    await page.setViewportSize({ width: 860, height: 660 });
    const resized = await dialog.boundingBox();
    assert.ok(resized.width < fullscreen.width && resized.height < fullscreen.height);
    await dialog.getByRole('button', { name: 'Minimize' }).press('Enter');
    await dialog.and(page.locator('.p-dialog-minimized')).waitFor();
    await draft.waitFor({ state: 'hidden' });
    assert.equal(await dialog.getAttribute('aria-modal'), null);
    assert.equal(await dialog.getByRole('button', { name: 'Detach dialog' }).count(), 0);
    assert.equal(await maximize.count(), 0);
    await page.waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'));
    await atPage.click();
    await log.filter({ hasText: 'background click' }).waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await dialog.isVisible(), 'minimized dialog does not intercept page Escape');
    await dialog.locator('[aria-expanded=false]').click();
    await draft.waitFor();
    assert.equal(await draft.inputValue(), 'draft retained across state changes');
    await dialog.and(page.locator('.p-dialog-maximized')).waitFor();
    assert.equal(await dialog.getAttribute('aria-modal'), 'true');
    await maximize.click();
    await dialog.and(page.locator('.p-dialog-maximized')).waitFor({ state: 'hidden' });
    assert.ok(Math.abs((await dialog.boundingBox()).width - original.width) <= 2);
    assert.equal(await draft.inputValue(), 'draft retained across state changes');
    const [popup] = await Promise.all([page.waitForEvent('popup'), dialog.getByRole('button', { name: 'Detach dialog' }).click()]);
    await popup.locator('#working-dialog').waitFor();
    assert.equal(await popup.locator('#draft').inputValue(), 'draft retained across state changes');
    assert.equal(await popup.locator('.p-dialog-header-maximize').count(), 0);
    assert.equal(await popup.getByRole('button', { name: 'Minimize' }).count(), 0);
    await popup.getByRole('button', { name: 'Attach dialog' }).click();
    await dialog.waitFor();
    assert.equal(await draft.inputValue(), 'draft retained across state changes');
    await log.filter({ hasText: 'returned to opener' }).waitFor();
    await page.waitForFunction(() => document.body.classList.contains('p-overflow-hidden'));
    const [closingPopup] = await Promise.all([page.waitForEvent('popup'), dialog.getByRole('button', { name: 'Detach dialog' }).click()]);
    await closingPopup.locator('#working-dialog').waitFor();
    await closingPopup.close();
    await log.filter({ hasText: 'hide outer' }).waitFor();
    const callbacks = (await log.textContent()).split(' / ');
    assert.equal(callbacks.filter((message) => message === 'hide outer').length, 1);
    assert.deepEqual(
        callbacks.filter((message) => message.startsWith('detached ')),
        ['detached true', 'detached false', 'detached true', 'detached false']
    );
    await launcher.click();
    await dialog.waitFor();
    assert.equal(await dialog.getByRole('button', { name: 'Detach dialog' }).count(), 1);
    assert.equal(await dialog.getAttribute('data-mantle-detached-dialog'), null);
    return 'Controlled Dialog maximize, responsive resize and minimize restore original state; draft survives minimizing/attaching, native close calls onHide once and next open starts attached';
}
async function exerciseDetachedChild(page) {
    const outer = page.locator('#working-dialog');
    const log = page.locator('output');
    await page.locator('#open-outer').click();
    await outer.waitFor();
    const [popup] = await Promise.all([page.waitForEvent('popup'), outer.getByRole('button', { name: 'Detach dialog' }).click()]);
    popup.setDefaultTimeout(4000);
    const child = popup.locator('#child-dialog');
    const opener = popup.locator('#open-child');
    await opener.click();
    await child.waitFor();
    const installed = await child.evaluate((el) => el.ownerDocument === document && el.parentElement.parentElement === document.body);
    assert.ok(installed, 'explicit appendTo mounts nested Dialog to popup body');
    assert.equal(await page.locator('#child-dialog').count(), 0);
    const lockState = (window, expected) =>
        window
            .waitForFunction((wanted) => document.body.classList.contains('p-overflow-hidden') === wanted, expected, { timeout: 800 })
            .then(
                () => true,
                () => false
            );
    const focusBackInPopup = () =>
        popup
            .waitForFunction(() => document.activeElement?.id === 'open-child', null, { timeout: 800 })
            .then(
                () => true,
                () => false
            );
    const popupLocked = await lockState(popup, true);
    const openerWindowUnlocked = await lockState(page, false);
    // Exercise appearance mirroring while the child holds its own lock, not only at popup creation.
    await page.evaluate(() => document.body.setAttribute('data-overlay-sync-probe', 'changed'));
    await popup.waitForFunction(() => document.body.getAttribute('data-overlay-sync-probe') === 'changed');
    const lockSurvivesAppearanceSync = await lockState(popup, true);
    const childLocksOnlyPopup = popupLocked && openerWindowUnlocked && lockSurvivesAppearanceSync;
    const selectable = popup.locator('#child-select-input');
    await selectable.press('Space');
    const list = popup.locator('.p-dropdown-panel');
    await list.waitFor();
    assert.equal(await page.locator('.p-dropdown-panel').count(), 0);
    await selectable.press('ArrowDown');
    await selectable.press('Enter');
    await log.filter({ hasText: 'selected First choice' }).waitFor();
    await selectable.press('Space');
    await list.waitFor();
    await popup.keyboard.press('Escape');
    await list.waitFor({ state: 'hidden' });
    assert.ok(await child.isVisible(), 'selector escape must not hide nested modal');
    await popup.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await selectable.focus();
    await popup.keyboard.press('Escape');
    const nestedEscapeWhileClosedDropdownFocused = await child.waitFor({ state: 'hidden', timeout: 500 }).then(
        () => true,
        () => false
    );
    const restoredFocusAfterClosedDropdownEscape = nestedEscapeWhileClosedDropdownFocused && (await focusBackInPopup());
    if (nestedEscapeWhileClosedDropdownFocused) {
        await opener.click();
        await child.waitFor();
    }
    await popup.locator('#child-footer').focus();
    for (let index = 0; index < 3; index++) {
        await popup.keyboard.press('Tab');
        assert.ok(await child.evaluate((el) => el.contains(document.activeElement)), 'nested modal focus trap keeps the keyboard inside its popup scope');
    }
    await popup.locator('#child-footer').focus();
    assert.equal(await popup.locator('#child-footer').evaluate((el) => el === document.activeElement), true);
    await popup.keyboard.press('Escape');
    const nestedEscapeClosed = await child.waitFor({ state: 'hidden', timeout: 1200 }).then(
        () => true,
        () => false
    );
    if (!nestedEscapeClosed && process.env.MANTLE_TEST_ADVANCED_DIALOG_OBSERVE === '1') {
        const parentVisible = await popup.locator('#working-dialog').isVisible();
        await child.locator('.p-dialog-header-close').click();
        await child.waitFor({ state: 'hidden' });
        throw Error('Escape from a focused, non-selector footer in popup left nested modal open; parent was visible: ' + parentVisible + '; mouse close still worked.');
    }
    assert.ok(nestedEscapeClosed, 'Escape in nested popup modal must dismiss nested only');
    await log.filter({ hasText: 'hide child' }).waitFor();
    assert.ok(await popup.locator('#working-dialog').isVisible(), 'nested Escape must not hide detached parent');
    assert.equal((await log.textContent()).includes('hide outer'), false);
    const restoredFocusAfterFooterEscape = await focusBackInPopup();
    const popupLockReleased = await lockState(popup, false);
    if (process.env.MANTLE_TEST_ADVANCED_DIALOG_EXPECT_NESTED_ESCAPE === '1') {
        assert.ok(nestedEscapeWhileClosedDropdownFocused, 'Escape on the closed Dropdown must reach the nested dialog');
        assert.ok(restoredFocusAfterClosedDropdownEscape && restoredFocusAfterFooterEscape, 'The nested dialog restores focus to its opener in the popup document');
        assert.ok(childLocksOnlyPopup && popupLockReleased, 'Only the popup document is locked while its child dialog is open, and its own body unlocks on close');
    }
    return {
        check: 'Nested Dialog and keyboard Dropdown in same detached document; the open selector consumes Escape while closing the nested modal returns focus',
        nestedEscapeWhileClosedDropdownFocused,
        restoredFocusAfterClosedDropdownEscape,
        restoredFocusAfterFooterEscape,
        childLocksOnlyPopup,
        popupLocked,
        openerWindowUnlocked,
        lockSurvivesAppearanceSync,
        popupLockReleased
    };
}
async function verify(page, url, mode, scheme) {
    const failures = [],
        checks = [];
    const errors = [];
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('popup', (popup) => popup.on('pageerror', (error) => errors.push(error.message)));
    await page.setViewportSize({ width: 1280, height: 770 });
    for (const [name, scenario] of Object.entries({ windowState: exerciseWindowState, detachedChild: exerciseDetachedChild })) {
        if (process.env.MANTLE_TEST_ADVANCED_DIALOG_CASE && process.env.MANTLE_TEST_ADVANCED_DIALOG_CASE !== name) continue;
        const errorsBefore = errors.length;
        await page.goto(url);
        try {
            const verified = await scenario(page);
            assert.deepEqual(errors.slice(errorsBefore), []);
            if (typeof verified === 'string') {
                checks.push(verified);
            } else {
                const { check, ...rest } = verified;
                checks.push(check);
                observations[name] = rest;
            }
        } catch (error) {
            if (process.env.MANTLE_TEST_ADVANCED_DIALOG_OBSERVE !== '1') throw error;
            failures.push({ name, error: error.message, pageErrors: errors.slice(errorsBefore) });
        } finally {
            for (const detached of page
                .context()
                .pages()
                .filter((candidate) => candidate !== page))
                await detached.close();
        }
    }
    return { mode, scheme, checks, failures, observations };
}
await runPackedAuraBrowser({ fixture, verify, name: 'advanced-dialog' });
