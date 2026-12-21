/* Packed split/dropdown command, SpeedDial layout and dismissal, and modal focus/overlay stack. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { SplitButton } from '@mantle-ui/react/splitbutton';
import { SpeedDial } from '@mantle-ui/react/speeddial';
import { Dialog } from '@mantle-ui/react/dialog';
import { Dropdown } from '@mantle-ui/react/dropdown';
IMPORT_PRESET
function Fixture() {
    const [calls,setCall]=useState('');
    const [open,setOpen]=useState(false);
    const [nested,setNested]=useState(false);
    const [selection,setSelection]=useState(null);
    const cmd=(label,disabled=false)=>({label,disabled,command:()=>setCall(label)});
    const dialItems=[cmd('Dial first'),cmd('Dial blocked',true),cmd('Dial last')];
    return h('main',null,
       h(SplitButton,{id:'split',label:'Primary action',severity:'secondary',onClick:()=>setCall('primary'),
          menuButtonProps:{'aria-label':'Open split menu'},model:[cmd('Split blocked',true),cmd('Split alternate')]}),
       h(SplitButton,{id:'split-basic',label:'Basic split',model:[cmd('Basic alternate')]}),
       h(SplitButton,{id:'split-icon',label:'Small icon split',size:'small',icon:h('span',{'aria-hidden':true},'✦'),model:[cmd('Icon alternate')]}),
       h(SplitButton,{id:'split-outlined',label:'Outlined split',outlined:true,rounded:true,severity:'danger',model:[cmd('Outlined alternate')]}),
       h(SplitButton,{id:'split-disabled',label:'Disabled split',disabled:true,model:[cmd('Never')]}),
       h('div',{style:{position:'relative',height:'140px'}},
          h(SpeedDial,{id:'dial','aria-label':'Open speed dial',model:dialItems,direction:'right',mask:true,style:{top:20,left:10}})),
       h('div',{style:{position:'relative',height:'65px'}},
          h(SpeedDial,{id:'dial-disabled','aria-label':'Disabled speed dial',model:dialItems,disabled:true,style:{left:10}})),
       h('button',{id:'launch-modal',onClick:()=>setOpen(true)},'Launch modal'),
       h(Dialog,{id:'outer-dialog',header:'Outer modal',visible:open,modal:true,blockScroll:true,dismissableMask:false,onHide:()=>setOpen(false)},
          h('input',{'aria-label':'Modal draft',defaultValue:'Inside'}),
          h(Dropdown,{id:'modal-dropdown',inputId:'modal-dropdown-input',value:selection,options:['Modal first','Modal second'],onChange:e=>setSelection(e.value)}),
          h('button',{id:'launch-nested',onClick:()=>setNested(true)},'Launch nested'),
          h(Dialog,{id:'inner-dialog',header:'Inner modal',visible:nested,modal:true,blockScroll:true,onHide:()=>setNested(false)},
            h('input',{'aria-label':'Inner draft'}))),
       h('output',{id:'calls'},calls));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
const inFocus = (locator) => locator.evaluate((el) => el.contains(document.activeElement));
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const split = page.locator('#split');
    const primary = split.getByRole('button', { name: 'Primary action' });
    const splitTrigger = split.getByRole('button', { name: 'Open split menu' });
    const result = page.locator('#calls');
    await primary.waitFor();
    const joined = await split.locator('button').evaluateAll(([a, b]) => {
        const x = a.getBoundingClientRect(),
            y = b.getBoundingClientRect();
        return { gap: y.left - x.right, trailing: getComputedStyle(a).borderTopRightRadius, leading: getComputedStyle(b).borderTopLeftRadius };
    });
    assert.ok(joined.gap >= -0.5 && joined.gap <= 1, 'SplitButton segment edges align without overlap');
    if (joined.trailing !== '0px' || joined.leading !== '0px') {
        const diagnostics = await split.locator('button').evaluateAll((buttons) =>
            buttons.map((button) => {
                const matches = [];
                const walk = (rules, source) => {
                    for (const rule of rules) {
                        if (rule.selectorText && button.matches(rule.selectorText) && [...rule.style].some((name) => name.startsWith('border') && name.endsWith('radius'))) {
                            matches.push({ source, selector: rule.selectorText, style: rule.style.cssText });
                        }
                        if (rule.cssRules) walk(rule.cssRules, source);
                    }
                };
                for (const sheet of document.styleSheets) {
                    try {
                        walk(sheet.cssRules, sheet.ownerNode?.getAttribute('data-mantle-theme') || sheet.href || sheet.ownerNode?.id || 'style');
                    } catch {}
                }
                return { markup: button.outerHTML.slice(0, 550), matches };
            })
        );
        console.log(JSON.stringify({ mode, scheme, joined, diagnostics }));
    }
    assert.equal(joined.trailing, '0px');
    assert.equal(joined.leading, '0px');
    for (const id of ['split-basic', 'split-icon', 'split-outlined']) {
        const parts = await page.locator('#' + id + ' button').evaluateAll(([first, last]) => {
            const a = first.getBoundingClientRect();
            const b = last.getBoundingClientRect();
            return { gap: b.left - a.right, first: getComputedStyle(first).borderTopRightRadius, last: getComputedStyle(last).borderTopLeftRadius };
        });
        assert.ok(parts.gap >= -0.5 && parts.gap <= 1, id + ' remains joined without overlap');
        assert.equal(parts.first, '0px', id + ' left inner corner');
        assert.equal(parts.last, '0px', id + ' right inner corner');
    }
    await primary.click();
    assert.equal(await result.textContent(), 'primary');
    await splitTrigger.click();
    const menu = page.locator('#' + (await splitTrigger.getAttribute('aria-controls')));
    await menu.waitFor();
    assert.equal(await menu.evaluate((el) => !document.getElementById('app').contains(el)), true);
    const blocked = menu.getByRole('menuitem', { name: 'Split blocked' });
    assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
    await blocked.click({ force: true });
    assert.equal(await result.textContent(), 'primary');
    await menu.getByRole('menuitem', { name: 'Split alternate' }).click();
    await result.filter({ hasText: 'Split alternate' }).waitFor();
    await menu.waitFor({ state: 'hidden' });
    await splitTrigger.click();
    await menu.waitFor();
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    assert.ok(await inFocus(splitTrigger));
    assert.deepEqual(await page.locator('#split-disabled button').evaluateAll((items) => items.map((b) => b.disabled)), [true, true]);

    const dialButton = page.getByRole('button', { name: 'Open speed dial' });
    const dial = page.locator('#dial');
    const dialShape = await dialButton.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const radius = getComputedStyle(el).borderTopLeftRadius;
        return { width: box.width, height: box.height, radius };
    });
    assert.ok(Math.abs(dialShape.width - dialShape.height) < 1, 'SpeedDial trigger must be square before radius');
    assert.ok(dialShape.radius.endsWith('%') ? parseFloat(dialShape.radius) >= 50 : parseFloat(dialShape.radius) >= dialShape.width / 2, 'SpeedDial trigger must render round');
    assert.ok(await page.getByRole('button', { name: 'Disabled speed dial' }).isDisabled());
    await dialButton.press('Space');
    assert.equal(await dialButton.getAttribute('aria-expanded'), 'true');
    const actions = dial.getByRole('menu');
    const first = actions.getByLabel('Dial first');
    const dialBlocked = actions.getByLabel('Dial blocked');
    const last = actions.getByLabel('Dial last');
    await first.waitFor();
    assert.ok((await first.boundingBox()).x >= (await dialButton.boundingBox()).x, 'action follows right direction');
    await dialBlocked.click({ force: true });
    assert.equal(await result.textContent(), 'Split alternate');
    await last.click();
    assert.equal(await result.textContent(), 'Dial last');
    assert.equal(await dialButton.getAttribute('aria-expanded'), 'false');
    await dialButton.click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#dial button')?.getAttribute('aria-expanded') === 'false');

    const launch = page.locator('#launch-modal');
    await launch.click();
    const outer = page.locator('#outer-dialog');
    await outer.waitFor();
    assert.equal(await outer.getAttribute('aria-modal'), 'true');
    assert.equal(await outer.evaluate((el) => !document.getElementById('app').contains(el)), true);
    assert.ok(await inFocus(outer), 'modal initial focus moves inside');
    const mask = outer.locator('..');
    const bounds = await mask.boundingBox();
    await page.mouse.click(bounds.x + 4, bounds.y + 4);
    assert.ok(await outer.isVisible(), 'non-dismissable mask click does not close');
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        assert.ok(await inFocus(outer), 'focus remains trapped by modal');
    }
    const modalDropdown = page.locator('#modal-dropdown');
    const beforeClick = await modalDropdown.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);

        return { markup: el.outerHTML, hit: hit?.outerHTML.slice(0, 400), focus: document.activeElement?.outerHTML.slice(0, 400) };
    });
    await modalDropdown.click();
    const panel = page.locator('.p-dropdown-panel');

    try {
        await panel.waitFor();
    } catch (error) {
        const afterClick = await modalDropdown.evaluate((el) => ({
            markup: el.outerHTML,
            focus: document.activeElement?.outerHTML.slice(0, 400),
            popupCount: document.querySelectorAll('.p-dropdown-panel').length,
            modalCount: document.querySelectorAll('[role="dialog"]').length
        }));

        throw new Error(JSON.stringify({ beforeClick, afterClick }), { cause: error });
    }
    await page.locator('#modal-dropdown-input').press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.ok(await outer.isVisible(), 'Escape dismissed dropdown only');
    await page.locator('#launch-nested').click();
    const inner = page.locator('#inner-dialog');
    await inner.waitFor();
    assert.ok(await inFocus(inner));
    await page.keyboard.press('Escape');
    await inner.waitFor({ state: 'hidden' });
    assert.ok(await outer.isVisible(), 'Escape dismissed inner modal only');
    await page.waitForFunction(() => document.activeElement?.id === 'launch-nested', null, { timeout: 1000 });
    await page.keyboard.press('Escape');
    await outer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'launch-modal', null, { timeout: 1000 });
    await page.waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'), null, { timeout: 1000 });
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'Basic, icon/small, severity and outlined/rounded SplitButton without overlap, joined borders and distinct default/menu commands; disabled, portal, Escape and focus restore',
            'SpeedDial true circle, right direction, disabled command and trigger, activation and Escape',
            'Dialog body portal, non-dismissible mask, focus trap, nested Dropdown and modal dismissal order, focus return and scroll unlock'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'compound-overlays' });
