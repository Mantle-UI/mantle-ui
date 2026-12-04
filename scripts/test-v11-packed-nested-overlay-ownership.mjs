/* Exact archive test of focus, parent/child portals, and body-scroll ownership. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dialog} from '@mantle-ui/react/dialog';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
import {Sidebar} from '@mantle-ui/react/sidebar';
IMPORT_PRESET
const choices=[{name:'Disabled choice',disabled:true},{name:'First enabled'},{name:'Second enabled'}];
function Fixture(){
 const [parent,setParent]=useState(false),[nested,setNested]=useState(false),[sibling,setSibling]=useState(false),[sidebar,setSidebar]=useState(false);
 const [value,setValue]=useState(null);
 const panel=useRef();
 const appendTo='PORTAL_DESTINATION' === 'local' ? () => document.querySelector('#app') : undefined;
 const makeChoice=(id,disabled=false)=>h(Dropdown,{id,appendTo,inputId:id+'-input',options:choices,optionLabel:'name',optionDisabled:'disabled',disabled,value,onChange:e=>setValue(e.value)});
 return h('main',{style:{minHeight:'215vh'}},
  h('button',{id:'opener',onClick:()=>setParent(true)},'Open parent'),
  h(Dialog,{id:'parent',appendTo,header:'Parent',visible:parent,modal:true,blockScroll:true,onHide:()=>setParent(false)},
   h('button',{id:'nested-opener',onClick:()=>setNested(true)},'Open nested'),
   h('button',{id:'sibling-opener',onClick:()=>setSibling(true)},'Open sibling'),
   h('button',{id:'sidebar-opener',onClick:()=>setSidebar(true)},'Open sidebar'),
   h('button',{id:'panel-opener',onClick:e=>panel.current.toggle(e)},'Open editable panel'),
   h('button',{id:'outside-panel',style:{position:'absolute',right:'8px',bottom:'8px'}},'Outside panel'),
   h('div',{style:{height:'205px'}}),
   h(OverlayPanel,{ref:panel,appendTo,dismissable:true,showCloseIcon:true},
      h('input',{'aria-label':'Panel draft'}), makeChoice('panel-select')),
   h(Dialog,{id:'nested',appendTo,header:'Nested',visible:nested,modal:true,blockScroll:true,onHide:()=>setNested(false)},
      makeChoice('enabled'),makeChoice('disabled',true),h('button',{id:'nested-footer'},'Footer'))),
  h(Dialog,{id:'sibling',appendTo,header:'Sibling',visible:sibling,modal:true,blockScroll:true,onHide:()=>setSibling(false)},h('input',{'aria-label':'Sibling input'})),
  h(Sidebar,{id:'sidebar',appendTo,position:'right',visible:sidebar,modal:true,blockScroll:true,onHide:()=>setSidebar(false)},h('input',{'aria-label':'Sidebar input'})),
  h('output',null,value?.name??''));
}
if ('RTL_SCOPE' === 'scoped') document.querySelector('#app').dir='rtl';
else if ('DOCUMENT_DIRECTION' === 'rtl') document.documentElement.dir='rtl';
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

const active = (locator) => locator.evaluate((el) => el === document.activeElement);
const focusReturns = (page, selector) =>
    page
        .waitForFunction((wanted) => document.activeElement?.matches(wanted), selector, { timeout: 800 })
        .then(
            () => true,
            () => false
        );
const locked = (page) => page.evaluate(() => document.body.classList.contains('p-overflow-hidden'));
const hidden = (locator) =>
    locator.waitFor({ state: 'hidden', timeout: 800 }).then(
        () => true,
        () => false
    );
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const parent = page.locator('#parent');
    const nested = page.locator('#nested');
    const sibling = page.locator('#sibling');
    const panel = page.locator('.p-overlaypanel');
    const comboPanel = page.locator('.p-dropdown-panel');
    const opener = page.locator('#opener');
    const activate = (locator) => (process.env.MANTLE_TEST_KEYBOARD_OPENERS === '1' ? locator.press('Enter') : locator.click());
    await activate(opener);
    await parent.waitFor();
    const scopedRtl = process.env.MANTLE_TEST_NESTED_SCOPED_RTL === '1';
    const localPortal = process.env.MANTLE_TEST_NESTED_PORTAL_LOCAL === '1';
    const direction = scopedRtl ? (localPortal ? 'rtl' : 'ltr') : process.env.MANTLE_TEST_NESTED_DIRECTION || 'ltr';
    assert.equal(await opener.evaluate((el) => getComputedStyle(el).direction), scopedRtl ? 'rtl' : direction);
    assert.equal(await parent.evaluate((el) => getComputedStyle(el).direction), direction);
    assert.ok(await parent.evaluate((el) => el.contains(document.activeElement)));
    assert.equal(await parent.evaluate((el) => document.getElementById('app').contains(el)), localPortal);
    assert.ok(await locked(page));

    const nestedOpener = parent.locator('#nested-opener');
    await activate(nestedOpener);
    await nested.waitFor();
    assert.equal(await nested.evaluate((el) => getComputedStyle(el).direction), direction);
    assert.ok(await nested.evaluate((el) => el.contains(document.activeElement)));
    assert.equal(await nested.evaluate((el) => document.getElementById('app').contains(el)), localPortal);
    assert.ok(await locked(page));
    const disabled = nested.locator('#disabled-input');
    assert.equal(await disabled.getAttribute('tabindex'), '-1');
    await disabled.evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })));
    assert.equal(await comboPanel.count(), 0, 'disabled keyboard path cannot open options');
    for (let index = 0; index < 6; index++) {
        await page.keyboard.press('Tab');
        assert.ok(await nested.evaluate((element) => element.contains(document.activeElement)));
        assert.equal(await active(disabled), false, 'Tab skips a disabled dropdown');
    }
    const enabled = nested.locator('#enabled-input');
    await enabled.focus();
    await page.keyboard.press('Space');
    await comboPanel.waitFor();
    assert.ok(await comboPanel.evaluate((el) => !document.querySelector('#nested').contains(el)));
    assert.equal(await comboPanel.evaluate((el) => getComputedStyle(el).direction), direction);
    assert.equal(await comboPanel.evaluate((el) => document.getElementById('app').contains(el)), localPortal);
    const position = await comboPanel.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, width: innerWidth };
    });
    assert.ok(position.left >= -1 && position.right <= position.width + 1, 'portaled options stay within the physical viewport');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.locator('output').filter({ hasText: 'First enabled' }).waitFor();
    await page.keyboard.press('Space');
    await comboPanel.waitFor();
    await page.keyboard.press('Escape');
    await comboPanel.waitFor({ state: 'hidden' });
    assert.ok(await nested.isVisible());
    assert.ok(await active(enabled));
    await page.keyboard.press('Escape');
    const closedDropdownEscapesDialog = await hidden(nested);
    if (!closedDropdownEscapesDialog) {
        await nested.locator('#nested-footer').focus();
        await page.keyboard.press('Escape');
        await nested.waitFor({ state: 'hidden' });
    }
    const restoredNested = await focusReturns(page, '#nested-opener');
    assert.ok(await parent.isVisible());
    assert.ok(await locked(page));

    const siblingOpener = parent.locator('#sibling-opener');
    await activate(siblingOpener);
    await sibling.waitFor();
    assert.ok(await locked(page));
    // Visibility alone precedes the on-entered focus handoff in some engines.
    // Wait for that handoff before sending the keyboard event for this settled-dialog test.
    await page.waitForFunction(() => document.getElementById('sibling')?.contains(document.activeElement));
    const beforeSiblingEscape = await page.evaluate(() => {
        window.siblingEscapeEvents = [];
        const record = (event) => {
            if (event.key === 'Escape' || event.code === 'Escape') {
                window.siblingEscapeEvents.push({
                    code: event.code,
                    key: event.key,
                    prevented: event.defaultPrevented,
                    phase: event.eventPhase,
                    owner: event.target.closest?.('[role="dialog"]')?.id
                });
            }
        };
        document.addEventListener('keydown', record, true);
        window.addEventListener('keydown', record);

        return [...document.querySelectorAll('[role="dialog"]')].map((dialog) => dialog.id);
    });
    if (process.env.MANTLE_TEST_SIBLING_ESCAPE_DELAY) {
        await page.waitForTimeout(Number(process.env.MANTLE_TEST_SIBLING_ESCAPE_DELAY));
    }
    await page.keyboard.press('Escape');
    try {
        await sibling.waitFor({ state: 'hidden' });
    } catch (error) {
        const afterSiblingEscape = await page.evaluate(() => ({
            remaining: [...document.querySelectorAll('[role="dialog"]')].map((dialog) => dialog.id),
            events: window.siblingEscapeEvents,
            focus: document.activeElement?.outerHTML.slice(0, 120)
        }));
        throw new Error(JSON.stringify({ beforeSiblingEscape, afterSiblingEscape, errors }), { cause: error });
    }
    const retainedAfterSibling = await locked(page);
    const restoredSibling = await focusReturns(page, '#sibling-opener');

    await parent.locator('#sidebar-opener').click();
    const sidebar = page.locator('#sidebar');
    await sidebar.waitFor();
    assert.ok(await locked(page));
    await sidebar.locator('.p-sidebar-close').click();
    await sidebar.waitFor({ state: 'hidden' });
    const retainedAfterSidebar = await locked(page);

    const panelOpener = parent.locator('#panel-opener');
    await panelOpener.click();
    await panel.waitFor();
    assert.equal(await panel.evaluate((el) => getComputedStyle(el).direction), direction);
    const textbox = panel.getByRole('textbox', { name: 'Panel draft' });
    await textbox.click();
    await textbox.fill('Draft in a different DOM subtree');
    assert.ok(await panel.isVisible());
    await parent.locator('#outside-panel').click();
    const firstOutsideAfterTextbox = await hidden(panel);
    if (!firstOutsideAfterTextbox) {
        await parent.locator('#outside-panel').click();
        await panel.waitFor({ state: 'hidden' });
    }
    await panelOpener.click();
    await panel.waitFor();
    assert.equal(await panel.evaluate((el) => getComputedStyle(el).direction), direction);
    await panel.locator('#panel-select-input').press('Space');
    await comboPanel.waitFor();
    assert.ok(await comboPanel.evaluate((el) => !document.querySelector('.p-overlaypanel').contains(el)));
    await comboPanel.getByText('Second enabled', { exact: true }).click();
    await comboPanel.waitFor({ state: 'hidden' });
    await page.locator('output').filter({ hasText: 'Second enabled' }).waitFor();
    const retainedDuringChildPortalClick = await panel.isVisible();
    if (retainedDuringChildPortalClick) {
        await parent.locator('#outside-panel').click();
        await panel.waitFor({ state: 'hidden' });
    }
    await parent.locator('#outside-panel').focus();
    await page.keyboard.press('Escape');
    await parent.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'), null, { timeout: 1000 });
    const restoredParent = await focusReturns(page, '#opener');
    await page.mouse.move(640, 450);
    await page.mouse.wheel(0, 270);
    await page.waitForFunction(() => window.scrollY > 0);
    assert.deepEqual(errors, []);
    const observed = { closedDropdownEscapesDialog, restoredNested, retainedAfterSibling, restoredSibling, retainedAfterSidebar, firstOutsideAfterTextbox, retainedDuringChildPortalClick, restoredParent };
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_NESTED_LOCKS_OBSERVE !== '1') {
        assert.ok(Object.values(observed).every(Boolean), JSON.stringify(observed));
    }
    return { mode, scheme, checks: [], observed, rtl: { scoped: scopedRtl, portalDirection: direction, localPortal } };
}

await runPackedAuraBrowser({
    fixture: fixture
        .replace('DOCUMENT_DIRECTION', process.env.MANTLE_TEST_NESTED_DIRECTION || 'ltr')
        .replace('RTL_SCOPE', process.env.MANTLE_TEST_NESTED_SCOPED_RTL === '1' ? 'scoped' : 'document')
        .replace('PORTAL_DESTINATION', process.env.MANTLE_TEST_NESTED_PORTAL_LOCAL === '1' ? 'local' : 'body'),
    verify,
    name: 'nested-overlay-ownership'
});
