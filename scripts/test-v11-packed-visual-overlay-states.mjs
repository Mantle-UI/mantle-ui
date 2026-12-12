/* Visual and behavioral checkpoints for published confirmation, help and feedback overlays.
 * Set MANTLE_TEST_SCREENSHOTS to retain each PNG; MANTLE_TEST_THEMES can select a subset.
 */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {ConfirmDialog,confirmDialog} from '@mantle-ui/react/confirmdialog';
import {ConfirmPopup,confirmPopup} from '@mantle-ui/react/confirmpopup';
import {InputText} from '@mantle-ui/react/inputtext';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
import {Toast} from '@mantle-ui/react/toast';
import {Tooltip} from '@mantle-ui/react/tooltip';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='body{margin:0;font:16px system-ui}.scene{padding:42px;width:max-content}.scene h1{margin-top:0}.scene-row{display:flex;align-items:center;gap:12px;padding:12px 0}.fixture-outside{position:absolute;bottom:30px;left:42px}.fixture-log{min-height:20px;margin-top:8px;display:block}';
document.head.append(shim);
function App(){
 const panel=useRef();
 const toast=useRef();
 const rtlPanel=useRef();
 const plainPanel=useRef();
 const [last,setLast]=useState('');
 const request=(event,type)=>{
   const open=type==='modal'?confirmDialog:confirmPopup;
   open({group:type,target:event.currentTarget,header:'Publish changes',message:type==='modal'?'Replace the public version?':'Publish only this item?',
     defaultFocus:'reject',acceptLabel:'Publish',rejectLabel:'Keep draft',
     accept:()=>setLast(type+' published'),reject:()=>setLast(type+' rejected')});
 };
 const toastItems=[{severity:'success',summary:'Changes saved',detail:'The draft is up to date.'},
   {severity:'warn',summary:'Unpublished draft',detail:'Review before publishing.'}];
 return h('section',{className:'scene'},
   h('h1',null,'Publishing workspace'),
   h('div',{className:'scene-row'},
      h(Button,{id:'popup-trigger',label:'Quick publish',onClick:event=>request(event,'popup')}),
      h(Button,{id:'modal-trigger',label:'Publish project',severity:'secondary',onClick:event=>request(event,'modal')}),
      h(Button,{id:'panel-trigger',label:'Inspect details',outlined:true,onClick:event=>panel.current.toggle(event,event.currentTarget)})),
   h('div',{className:'scene-row'},
      h(Button,{id:'hover-help',label:'Publication help','aria-describedby':'base-hint',text:true}),
      h(Button,{id:'focus-help',label:'Accessibility help',text:true}),
      h(Button,{id:'show-toast',label:'Save draft',onClick:()=>toast.current.show(toastItems.map(item=>({...item,sticky:true})))})),
   h('div',{className:'scene-row'},
      h(Button,{id:'rtl-panel-trigger',label:'RTL details',outlined:true,onClick:event=>rtlPanel.current.toggle(event,event.currentTarget)}),
      h(Button,{id:'plain-panel-trigger',label:'No close icon',outlined:true,onClick:event=>plainPanel.current.toggle(event,event.currentTarget)}),
      h(Button,{id:'disabled-panel-trigger',label:'Unavailable details',outlined:true,disabled:true,onClick:event=>plainPanel.current.toggle(event,event.currentTarget)})),
   h('span',{id:'base-hint',hidden:true},'Publishing rules apply.'),
   h(Button,{id:'outside',className:'fixture-outside',severity:'secondary',text:true,label:'Outside'}),
   h('output',{className:'fixture-log',id:'outcome'},last),
   h(ConfirmPopup,{group:'popup',dismissable:true,closeOnEscape:true}),
   h(ConfirmDialog,{group:'modal',closeOnEscape:true}),
   h(Tooltip,{target:'#hover-help',content:'Changes go live immediately.',position:'bottom'}),
   h(Tooltip,{target:'#focus-help',content:'Help is also available on focus.',event:'focus',position:'bottom'}),
   h(OverlayPanel,{ref:panel,dismissable:true,showCloseIcon:true},
      h('label',{htmlFor:'detail-title'},'Draft title '),
      h(InputText,{id:'detail-title',defaultValue:'Release notes'})),
   h(OverlayPanel,{id:'rtl-panel',ref:rtlPanel,dismissable:true,showCloseIcon:true,pt:{root:{dir:'rtl'}},style:{'--mantle-overlaypanel-close-button-size':'2.75rem'}},h('p',null,'RTL details')),
   h(OverlayPanel,{id:'plain-panel',ref:plainPanel,showCloseIcon:false},h('p',null,'No close icon here')),
   h(Toast,{ref:toast,appendTo:document.body,position:'top-right',onRemove:item=>setLast('closed '+item.summary)})
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const paintProperties = ['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    const outside = page.locator('#outside');
    const outcome = page.locator('#outcome');
    const focus = (locator) => locator.and(page.locator(':focus')).waitFor({ state: 'attached' });
    const placement = (button) =>
        button.evaluate((element) => {
            const panel = element.closest('.p-overlaypanel');
            const buttonBox = element.getBoundingClientRect();
            const panelBox = panel.getBoundingClientRect();
            const direction = getComputedStyle(panel).direction;
            const inlineEnd = direction === 'rtl' ? panelBox.left : panelBox.right;
            return {
                position: getComputedStyle(element).position,
                direction,
                width: buttonBox.width,
                inlineDeviation: Math.abs(buttonBox.x + buttonBox.width / 2 - inlineEnd),
                blockDeviation: Math.abs(buttonBox.y + buttonBox.height / 2 - panelBox.top)
            };
        });
    const checkPlacement = (result, direction) => {
        assert.equal(result.direction, direction);
        assert.equal(result.position, 'absolute', 'OverlayPanel close control must not occupy a row below the content.');
        assert.ok(result.inlineDeviation <= 2 && result.blockDeviation <= 2, 'Close button should straddle the top inline-end corner: ' + JSON.stringify(result));
    };
    const settlePaint = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    await outside.waitFor();
    await settlePaint();
    const expectPortal = async (target) => {
        assert.equal(await target.evaluate((element) => document.body.contains(element) && !document.getElementById('app').contains(element)), true);
    };
    const close = async (locator) => {
        await locator.waitFor({ state: 'hidden' });
    };
    const snapshot = async (name, targets) => {
        await settlePaint();
        images[name] = Object.fromEntries(
            await Promise.all(
                Object.entries(targets).map(async ([label, locator]) => [
                    label,
                    await locator.evaluate((element, properties) => {
                        const style = getComputedStyle(element);
                        return Object.fromEntries(properties.map((property) => [property, style[property]]));
                    }, paintProperties)
                ])
            )
        );
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;
        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled' });
            frames++;
        }
    };
    const check = async (name, run) => {
        try {
            await run();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
            await page.goto(url);
            await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
        }
    };

    for (const [type, selector] of [
        ['popup', '.p-confirm-popup'],
        ['modal', '.p-confirm-dialog']
    ]) {
        await check(type, async () => {
            const trigger = page.locator('#' + type + '-trigger');
            const overlay = page.locator(selector);
            const reject = overlay.getByRole('button', { name: 'Keep draft' });
            const accept = overlay.getByRole('button', { name: 'Publish' });
            await trigger.press('Enter');
            await overlay.waitFor();
            await expectPortal(overlay);
            await focus(reject);
            await snapshot(type + '-reject-focus', { overlay, reject, accept });
            await accept.hover();
            await snapshot(type + '-accept-hover', { overlay, reject, accept });
            await accept.click();
            await close(overlay);
            await focus(trigger);
            await outcome.filter({ hasText: type + ' published' }).waitFor();
            await trigger.press('Enter');
            await focus(reject);
            await page.keyboard.press('Escape');
            await close(overlay);
            await focus(trigger);
            assert.equal(await outcome.textContent(), type + ' published', 'Escape must not run a button action');
            if (type === 'modal') await close(page.locator('.p-dialog-mask'));
            await snapshot(type + '-dismissed', { trigger });
        });
    }

    await check('tooltip', async () => {
        const mouse = page.locator('#hover-help');
        const keys = page.locator('#focus-help');
        const tooltip = page.getByRole('tooltip');
        await mouse.hover();
        await tooltip.getByText('Changes go live immediately.').waitFor();
        await expectPortal(tooltip);
        const firstId = await tooltip.getAttribute('id');
        assert.ok(firstId);
        assert.ok((await mouse.getAttribute('aria-describedby'))?.split(/\s+/).includes(firstId));
        await snapshot('tooltip-hover', { tooltip: tooltip.locator('.p-tooltip-text') });
        await page.mouse.move(800, 550);
        await close(tooltip);
        await page.waitForFunction(() => document.getElementById('hover-help')?.getAttribute('aria-describedby') === 'base-hint');
        await keys.focus();
        await tooltip.getByText('Help is also available on focus.').waitFor();
        await expectPortal(tooltip);
        const secondId = await tooltip.getAttribute('id');
        assert.ok(secondId);
        assert.ok((await keys.getAttribute('aria-describedby'))?.split(/\s+/).includes(secondId));
        await snapshot('tooltip-focus', { tooltip: tooltip.locator('.p-tooltip-text'), trigger: keys });
        await page.keyboard.press('Tab');
        await close(tooltip);
    });

    await check('overlay-panel', async () => {
        const trigger = page.locator('#panel-trigger');
        const panel = page.locator('.p-overlaypanel').filter({ has: page.locator('#detail-title') });
        const input = panel.getByRole('textbox', { name: 'Draft title' });
        const closeButton = panel.getByRole('button', { name: /close/i });
        await trigger.click();
        await panel.waitFor();
        await expectPortal(panel);
        await input.focus();
        await focus(input);
        await input.click();
        assert.ok(await panel.isVisible(), 'Normal inside click must keep OverlayPanel open.');
        const ltr = await placement(closeButton);
        await snapshot('panel-input-focus', { panel, input, closeButton });
        await closeButton.hover();
        await snapshot('panel-close-hover', { panel, closeButton });
        await closeButton.click();
        await close(panel).catch((error) => {
            throw new Error('Close icon did not dismiss OverlayPanel.', { cause: error });
        });
        await trigger.click();
        await panel.waitFor();
        // The outside listener binds on the next timer after the enter callback.
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await outside.click();
        await close(panel).catch((error) => {
            throw new Error('First outside click did not dismiss reopened OverlayPanel.', { cause: error });
        });
        await snapshot('panel-dismissed', { trigger });
        checkPlacement(ltr, 'ltr');

        assert.ok(await page.locator('#disabled-panel-trigger').isDisabled());
        await page.locator('#plain-panel-trigger').click();
        const plain = page.locator('#plain-panel');
        await plain.waitFor();
        assert.equal(await plain.getByRole('button', { name: /close/i }).count(), 0);
        await snapshot('panel-no-close-control', { panel: plain });
        await page.keyboard.press('Escape');
        await close(plain);

        await page.locator('#rtl-panel-trigger').click();
        const rtl = page.locator('#rtl-panel');
        const rtlClose = rtl.getByRole('button', { name: /close/i });
        await rtl.waitFor();
        const positioned = await placement(rtlClose);
        checkPlacement(positioned, 'rtl');
        assert.equal(positioned.width, 44, 'Position is derived from the overridden close-button size.');
        await snapshot('panel-rtl-size-override', { panel: rtl, closeButton: rtlClose });
        await rtlClose.click();
        await close(rtl);
    });

    await check('toast', async () => {
        const launcher = page.locator('#show-toast');
        const done = page.getByRole('alert').filter({ hasText: 'Changes saved' });
        const draft = page.getByRole('alert').filter({ hasText: 'Unpublished draft' });
        const dismiss = draft.getByRole('button', { name: /close/i });
        await launcher.click();
        await done.waitFor();
        await draft.waitFor();
        await expectPortal(done);
        assert.equal(await done.getAttribute('aria-live'), 'assertive');
        await dismiss.hover();
        await snapshot('toast-severity-hover', { success: done, warning: draft, dismiss });
        assert.notEqual(images['toast-severity-hover'].success.backgroundColor, images['toast-severity-hover'].warning.backgroundColor);
        await dismiss.click();
        await close(draft);
        await done.waitFor();
        await outcome.filter({ hasText: 'closed Unpublished draft' }).waitFor();
        await snapshot('toast-one-dismissed', { success: done });
        await done.getByRole('button', { name: /close/i }).click();
        await close(done);
    });

    return { mode, scheme, images, checks, failures, errors, frames };
}

const names = [
    'aura',
    ...JSON.parse(await readFile(join(process.argv[2], 'themes/presets.json'), 'utf8'))
        .map(({ name }) => name)
        .sort()
];
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? names;
assert.ok(presetNames.length && new Set(presetNames).size === presetNames.length && presetNames.every((name) => names.includes(name)));
const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-overlay-states', presetNames, pageOptions: { viewport: { width: 940, height: 720 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const differences = [];
        const keys = new Set([...Object.keys(base.images), ...Object.keys(runtime?.images || {})]);
        for (const state of keys) {
            const a = base.images[state];
            const b = runtime?.images[state];
            if (!a || !b) {
                differences.push({ state, missingIn: a ? 'runtime' : 'static' });
                continue;
            }
            for (const [target, sample] of Object.entries(a)) {
                for (const [property, staticValue] of Object.entries(sample)) {
                    const runtimeValue = b[target][property];
                    if (staticValue !== runtimeValue) differences.push({ state, target, property, staticValue, runtimeValue });
                }
            }
        }
        return { theme: base.theme, scheme: base.scheme, differences };
    });
const summary = {
    presets: presetNames.length,
    contexts: report.length,
    journeysAttempted: report.length * 5,
    journeysPassed: report.reduce((total, result) => total + result.checks.length, 0),
    browserErrors: report.reduce((total, result) => total + result.errors.length, 0),
    screenshots: report.reduce((total, result) => total + result.frames, 0),
    matchingPairs: pairs.filter(({ differences }) => !differences.length).length,
    pairs,
    failures: report.filter(({ failures }) => failures.length).map(({ theme, mode, scheme, failures }) => ({ theme, mode, scheme, failures }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }));
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
