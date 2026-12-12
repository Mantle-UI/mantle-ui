/* Packed mixed legacy overlay ownership and drawer Escape regression. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {BlockUI} from '@mantle-ui/react/blockui';
import {MobileNav} from '@mantle-ui/react/mobilenav';
import {Sidebar} from '@mantle-ui/react/sidebar';
import {Calendar} from '@mantle-ui/react/calendar';
import {Dialog} from '@mantle-ui/react/dialog';
IMPORT_PRESET
function App(){
 const [blocked,setBlocked]=useState(false),[blockMounted,setBlockMounted]=useState(true),[blockMask,setBlockMask]=useState(false);
 const [nav,setNav]=useState(false),[navMounted,setNavMounted]=useState(true),[sidebar,setSidebar]=useState(false);
 const [calendarMounted,setCalendarMounted]=useState(true),[dialog,setDialog]=useState(false);
 const ref=useRef();
 useEffect(()=>{
   window.changeOverlays={setBlocked,setBlockMounted,setNav,setNavMounted,setCalendarMounted,showCalendar:()=>ref.current.show()};
   return ()=>{delete window.changeOverlays;};
 },[]);
 const calendar=(id,props={})=>h(Calendar,{id,inputId:id+'-input',showIcon:true,touchUI:true,viewDate:new Date(2026,1,1),...props});
 return h('main',{style:{minHeight:'215vh'}},
  h('button',{id:'show-nav',onClick:()=>setNav(true)},'Show nav'),
  h('button',{id:'show-sidebar',onClick:()=>setSidebar(true)},'Show sidebar'),
  h('button',{id:'show-dialog',onClick:()=>setDialog(true)},'Show dialog'),
  calendarMounted&&calendar('calendar',{ref}),
  blockMounted&&h(BlockUI,{id:'full-block',fullScreen:true,blocked,onBlocked:()=>setBlockMask(true),onUnblocked:()=>setBlockMask(false)}),
  navMounted&&h(MobileNav,{id:'nav',ariaLabel:'Overlay nav',model:[{label:'Nav item',url:'#nav-item'}],visible:nav,blockScroll:true,onHide:()=>setNav(false)}),
  h(Sidebar,{id:'drawer',visible:sidebar,modal:true,blockScroll:true,onHide:()=>setSidebar(false)},
    h('button',{id:'raise-nav',onClick:()=>setNav(true)},'Raise nav over sidebar')),
  h(Dialog,{id:'dialog',header:'Calendar host',modal:true,blockScroll:true,visible:dialog,onHide:()=>setDialog(false)},calendar('nested-calendar')),
  h('output',{'data-block-mounted':blockMask}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const set = (page, action, arg) => page.evaluate(([key, value]) => window.changeOverlays[key](value), [action, arg]);
const isState = (locator, state = 'visible', timeout = 800) =>
    locator.waitFor({ state, timeout }).then(
        () => true,
        () => false
    );
const lock = (page, expected) =>
    page
        .waitForFunction((value) => document.body.classList.contains('p-overflow-hidden') === value, expected, { timeout: 850 })
        .then(
            () => true,
            () => false
        );
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const fresh = async () => {
        await page.goto('about:blank');
        await page.goto(url);
    };
    const mask = page.locator('.p-datepicker-mask-scrollblocker');
    const nav = page.getByRole('navigation', { name: 'Overlay nav' });
    const calendar = page.locator('#calendar .p-datepicker-trigger');
    await fresh();
    await calendar.click();
    await mask.waitFor();
    assert.ok(await lock(page, true));
    await set(page, 'setBlockMounted', false);
    await page.waitForFunction(() => !document.getElementById('full-block'));
    const calendarKeepsLockWhenIdleBlockRemoved = (await mask.isVisible()) && (await lock(page, true));
    await fresh();
    await calendar.click();
    await mask.waitFor();
    assert.ok(await lock(page, true));
    await set(page, 'setCalendarMounted', false);
    const calendarMaskRemovedOnUnmount = await isState(mask, 'detached');
    const calendarReleasesLastLockOnUnmount = await lock(page, false);

    await fresh();
    await calendar.click();
    await mask.waitFor();
    await set(page, 'setBlocked', true);
    await page.waitForFunction(() => document.querySelector('output').dataset.blockMounted === 'true');
    assert.ok(await lock(page, true));
    await set(page, 'setBlocked', false);
    await page.waitForFunction(() => document.querySelector('output').dataset.blockMounted === 'false');
    const calendarKeepsLockAfterBlock = (await mask.isVisible()) && (await lock(page, true));

    await fresh();
    await page.locator('#show-nav').click();
    await nav.waitFor();
    await set(page, 'showCalendar');
    await mask.waitFor();
    assert.ok(await nav.isVisible());
    assert.ok(await lock(page, true));
    await set(page, 'setCalendarMounted', false);
    const navKeepsLockAfterCalendarUnmount = (await nav.isVisible()) && (await lock(page, true));
    await fresh();
    await page.locator('#show-nav').click();
    await nav.waitFor();
    assert.ok(await lock(page, true));
    await set(page, 'setNavMounted', false);
    const navReleasesLastLockOnUnmount = await lock(page, false);

    await fresh();
    await page.locator('#show-dialog').click();
    await page.locator('#dialog').waitFor();
    const nestedTrigger = page.locator('#nested-calendar .p-datepicker-trigger');
    await nestedTrigger.click();
    await mask.waitFor();
    const nestedInput = page.locator('#nested-calendar-input');
    await nestedInput.focus();
    await page.keyboard.press('Escape');
    const calendarClosedOnEscape = await isState(mask, 'hidden');
    const calendarDialogSurvivesEscape = await page.locator('#dialog').isVisible();
    const calendarDialogRetainsLock = await lock(page, true);
    let subsequentEscapeClosesDialog = false;
    if (calendarDialogSurvivesEscape) {
        await nestedInput.focus();
        await page.keyboard.press('Escape');
        subsequentEscapeClosesDialog = (await isState(page.locator('#dialog'), 'hidden')) && (await lock(page, false));
    }

    await fresh();
    await page.locator('#show-sidebar').click();
    const sidebar = page.locator('#drawer');
    await sidebar.waitFor();
    await sidebar.locator('#raise-nav').click();
    const navOpened = await isState(nav);
    let drawerEscapeOrder = false;
    if (navOpened) {
        await page.keyboard.press('Escape');
        const navClosed = await isState(nav, 'hidden', 1200);
        const sidebarRetained = (await sidebar.isVisible()) && (await lock(page, true));
        await page.keyboard.press('Escape');
        const sidebarClosed = await isState(sidebar, 'hidden', 1200);
        drawerEscapeOrder = navClosed && sidebarRetained && sidebarClosed && (await lock(page, false));
    }
    const observed = {
        calendarKeepsLockWhenIdleBlockRemoved,
        calendarMaskRemovedOnUnmount,
        calendarReleasesLastLockOnUnmount,
        calendarKeepsLockAfterBlock,
        navKeepsLockAfterCalendarUnmount,
        navReleasesLastLockOnUnmount,
        calendarClosedOnEscape,
        calendarDialogSurvivesEscape,
        calendarDialogRetainsLock,
        subsequentEscapeClosesDialog,
        drawerEscapeOrder
    };
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_LEGACY_OWNERSHIP_OBSERVE !== '1') {
        assert.deepEqual(errors, []);
        assert.ok(Object.values(observed).every(Boolean), JSON.stringify(observed));
    }
    return { mode, scheme, checks: [], observed, errors };
}
await runPackedAuraBrowser({ fixture, verify, name: 'legacy-lock-ownership' });
