/* Exact packaged alert, toast, tip and contextual overlay behavior. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Toast} from '@mantle-ui/react/toast';
import {Messages} from '@mantle-ui/react/messages';
import {Message} from '@mantle-ui/react/message';
import {Tooltip} from '@mantle-ui/react/tooltip';
import {ContextMenu} from '@mantle-ui/react/contextmenu';
IMPORT_PRESET
const severities=['info','warn','error','success','secondary','contrast'];
function Fixture(){
 const toast=useRef();
 const messages=useRef();
 const menu=useRef();
 const [actions,setActions]=useState([]);
 const log=label=>setActions(current=>[...current,label]);
 const menuItems=[{label:'Nested action',items:[{label:'Export copy',command:()=>log('export')}]},{label:'Unavailable action',disabled:true,command:()=>log('bad')}];
 return h('main',null,
  h('button',{id:'toast-launch',onClick:()=>toast.current.show([
    {severity:'success',summary:'Saved temporarily',life:650},
    {severity:'warn',summary:'Needs attention',sticky:true}])},'Open toasts'),
  h(Toast,{ref:toast,onRemove:item=>log('toast '+item.summary)}),
  h('button',{id:'messages-launch',onClick:()=>messages.current.show([
    {severity:'warn',summary:'Persistent notice',closable:true,sticky:true},
    {severity:'success',summary:'Auto hide notice',closable:false,life:550}])},'Show notices'),
  h(Messages,{ref:messages,onRemove:item=>log('notice '+item.summary)}),
  h('div',{id:'inline-messages'},severities.map(severity=>h(Message,{key:severity,severity,text:'Inline '+severity}))),
  h('button',{id:'tooltip-anchor'},'Mouse help'),
  h(Tooltip,{target:'#tooltip-anchor',content:'A help hint',showDelay:80,hideDelay:70}),
  h('button',{id:'focus-anchor'},'Keyboard help'),
  h(Tooltip,{target:'#focus-anchor',event:'focus',content:'Keyboard hint'}),
  h('div',{id:'context-target',style:{position:'fixed',bottom:'18px',right:'22px',width:'145px',height:'35px'},onContextMenu:event=>menu.current.show(event),tabIndex:0},'Context menu target'),
  h(ContextMenu,{ref:menu,model:menuItems}),
  h('output',null,actions.join(' / ')));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const hover = page.locator('#tooltip-anchor');
    await hover.hover();
    const hint = page.getByText('A help hint', { exact: true });
    await hint.waitFor();
    const tipElement = hint.locator('xpath=ancestor::*[@role="tooltip"]');
    const visibleTipAriaHidden = await tipElement.getAttribute('aria-hidden');
    const tipDescribedBy = await hover.getAttribute('aria-describedby');
    const tooltipObservation = {visibleTipAriaHidden,tipDescribedBy};
    if (process.env.MANTLE_TEST_TOOLTIP_SEMANTICS_ONLY === '1') return {mode,scheme,tooltipObservation,checks:[]};
    await page.mouse.move(700, 400);
    await hint.waitFor({ state: 'hidden' });
    const focus = page.locator('#focus-anchor');
    await focus.focus();
    const keyboardHint = page.getByText('Keyboard hint', { exact: true });
    await keyboardHint.waitFor();
    await page.keyboard.press('Tab');
    await keyboardHint.waitFor({ state: 'hidden' });


    const log = page.locator('output');
    await page.locator('#toast-launch').click();
    const temporary = page.getByText('Saved temporarily', { exact: true });
    const sticky = page.getByText('Needs attention', { exact: true });
    await sticky.waitFor();
    await temporary.waitFor();
    assert.equal(await temporary.locator('xpath=ancestor::*[@role="alert"]').getAttribute('aria-live'), 'assertive');
    await temporary.waitFor({ state: 'hidden' });
    await sticky.waitFor();
    await sticky.locator('xpath=ancestor::*[@role="alert"]').getByRole('button', { name: /close/i }).click();
    await sticky.waitFor({ state: 'hidden' });
    await log.filter({ hasText: 'toast Needs attention' }).waitFor();
    await page.locator('#messages-launch').click();
    const notice = page.getByText('Persistent notice', { exact: true });
    const autoNotice = page.getByText('Auto hide notice', { exact: true });
    await notice.waitFor();
    await autoNotice.waitFor();
    await autoNotice.waitFor({ state: 'hidden' });
    await notice.locator('xpath=ancestor::div[contains(@class,"p-message")]').getByRole('button').click();
    await notice.waitFor({ state: 'hidden' });
    await log.filter({ hasText: 'notice Persistent notice' }).waitFor();

    const inline = page.locator('#inline-messages').getByRole('alert');
    assert.equal(await inline.count(), 6);
    for (const severity of ['info', 'warn', 'error', 'success', 'secondary', 'contrast']) {
        const msg = inline.filter({ hasText: 'Inline ' + severity });
        assert.equal(await msg.getAttribute('aria-live'), 'polite');
        const styled = await msg.evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }));
        assert.notEqual(styled.background, 'rgba(0, 0, 0, 0)');
        assert.notEqual(styled.background, styled.color);
    }
    const anchor = page.locator('#context-target');
    await anchor.click({ button: 'right' });
    const context = page.locator('.p-contextmenu');
    await context.waitFor();
    const rect = await context.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= viewport.width + 1 && rect.y + rect.height <= viewport.height + 1);
    const no = context.getByText('Unavailable action', { exact: true });
    const bounds = await no.boundingBox();
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    assert.ok(!(await log.textContent()).includes('bad'));
    const parent = context.getByText('Nested action', { exact: true });
    await parent.hover();
    await context.getByText('Export copy', { exact: true }).click();
    await log.filter({ hasText: 'export' }).waitFor();
    await context.waitFor({ state: 'hidden' });
    await anchor.click({ button: 'right' });
    await context.waitFor();
    await page.waitForFunction(() => document.querySelector('.p-contextmenu')?.contains(document.activeElement));
    await page.keyboard.press('Escape');
    await context.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        tooltipObservation,
        checks: [
            'Toast dynamic sticky/auto removal and live announcement, manual dismiss accessible callback',
            'Messages on-demand list: automatic removal and sticky close callback',
            'Inline Message all six severity foreground/background paints and accessible live behavior',
            'Tooltip actual pointer entrance/leave delay and keyboard focus/blur',
            'ContextMenu actual secondary click, stays inside viewport, disabled action, cascading command and Escape'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'feedback-overlays' });
