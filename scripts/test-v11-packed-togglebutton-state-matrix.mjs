/* ToggleButton's actual browser-facing contract and CSS/runtime paint parity. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}

const fixture = `
import {createElement as h,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {ToggleButton} from '@mantle-ui/react/togglebutton';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent='body{margin:0;font:15px system-ui}.canvas{margin:12px}.matrix{display:grid;grid-template-columns:repeat(4,minmax(170px,1fr));gap:16px}.case{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px}.case[dir=rtl]{justify-content:flex-end}.markers{display:flex;gap:8px;margin-bottom:12px}'; document.head.append(styles);
window.events={};
window.focuses={};
window.api={};
const icon=(name,path)=>(options)=>h('svg',{...options.iconProps,viewBox:'0 0 16 16','data-glyph':name},h('path',{d:path,stroke:'currentColor',fill:'none'}));
const yes=icon('on','M2 8l4 4 8-8'), no=icon('off','M2 8h12');
const iconPair={onIcon:yes,offIcon:no};
function Field({id,initial=false,options={},dir,scope=false,reject=false}){
 const [checked,update]=useState(initial);
 const ref=useRef(null);
 useEffect(()=>{
   window.api[id]={focus:()=>ref.current.focus(), root:()=>ref.current.getElement().getAttribute('data-audit-root'),set:checked=>update(checked)};
 },[id]);
 const scopedStyles=scope?{'--mantle-toggle-button-root-selected-background':'rgb(22,111,74)','--mantle-toggle-button-root-selected-color':'rgb(255,244,36)','--mantle-toggle-button-label-selected-color':'rgb(255,244,36)'}:undefined;
 const pt={root:{'data-audit-root':id,style:scopedStyles},input:{'data-audit-input':id,...options.inputPT},box:{'data-audit-box':id},label:{'data-audit-label':id},icon:{'data-audit-icon':id},tooltip:{root:{'data-audit-tooltip':id}}};
 const {inputPT,...fields}=options;
 return h('div',{className:'case',id:'case-'+id,dir},
  h(ToggleButton,{checked,ref,inputId:id,id:id+'-root',pt,name:id+'-name','aria-label':'Toggle '+id,
      onChange:e=>{
       (window.events[id] ||= []).push({value:e.value,target:e.target,type:e.originalEvent.type,stop:typeof e.stopPropagation,prevent:typeof e.preventDefault});
       if(reject){e.preventDefault();return;}
       update(e.value);
      },onFocus:()=>{(window.focuses[id] ||= []).push('focus')},onBlur:()=>{(window.focuses[id] ||= []).push('blur')},...fields}));
}
function Scene(){
 return h(Card,{className:'canvas'},
   h('div',{className:'markers'},h('button',{id:'outside',type:'button'},'Outside'),h('button',{id:'before',type:'button'},'Before ToggleButton')),
   h('form',{id:'form'},
    h('div',{className:'matrix'},
     h(Field,{id:'normal',options:{...iconPair,onLabel:'Enabled',offLabel:'Paused'}}),
     h(Field,{id:'invalid',options:{invalid:true,required:true,inputPT:{name:'audit-required',required:true}}}),
     h(Field,{id:'invalid-checked',initial:true,options:{invalid:true}}),
     h(Field,{id:'disabled',options:{disabled:true}}),
     h(Field,{id:'disabled-checked',initial:true,options:{disabled:true,inputPT:{name:'audit-disabled'}}}),
     h(Field,{id:'readonly',options:{readonly:true}}),
     h(Field,{id:'readonly-checked',initial:true,options:{readonly:true,inputPT:{name:'audit-readonly'}}}),
     h(Field,{id:'rejected',reject:true}),
     h(Field,{id:'right',initial:true,options:{...iconPair,iconPos:'right','aria-label':undefined,'aria-labelledby':'external-label'}}),
     h('span',{id:'external-label'},'Externally labelled'),
     h(Field,{id:'icon-only',options:{...iconPair,onLabel:'',offLabel:''}}),
     h(Field,{id:'rtl',dir:'rtl',initial:true,options:{...iconPair,iconPos:'left'}}),
     h(Field,{id:'scoped',scope:true,initial:true}),
     h(Field,{id:'native',options:{unstyled:true}}),
     h(Field,{id:'tooltip',options:{tooltip:'Toggle button help',tooltipOptions:{showDelay:0,hideDelay:0}}}),
     h('div',{id:'case-omitted',className:'case'},h(ToggleButton,{inputId:'omitted','aria-label':'Omitted checked',onChange:e=>{(window.events.omitted ||= []).push(e.value)}})))));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const checks = [];
    const paint = {};
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(url);
    const row = (id) => page.locator('#case-' + id);
    const input = (id) => page.locator('input[id="' + id + '"]');
    const before = page.locator('#before');
    const outside = page.locator('#outside');
    const events = (id) => page.evaluate((id) => window.events[id] ?? [], id);
    const focused = (id) => input(id).evaluate((node) => node === document.activeElement && node.matches(':focus-visible'));
    const quiet = async () => {
        await outside.click();
        await page.mouse.move(1010, 830);
    };
    const positionFocus = async (id) => {
        await outside.focus();
        await page.keyboard.press('Tab');
        await input(id).focus();
        assert.ok(await focused(id));
    };
    const check = async (label, action) => {
        try {
            await action();
            checks.push(label);
        } catch (error) {
            findings.push({ label, error: String(error.message).split('\n').slice(0, 7).join('\n') });
        }
    };
    const capture = async (id, label) => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const sample = row(id);
        const metrics = await sample.evaluate((node) => {
            const read = (element) => {
                if (!element) {
                    return null;
                }
                const css = getComputedStyle(element);
                const r = element.getBoundingClientRect();
                return {
                    background: css.backgroundColor,
                    foreground: css.color,
                    border: css.borderTopColor,
                    opacity: css.opacity,
                    outline: css.outline,
                    shadow: css.boxShadow,
                    padding: css.padding,
                    radius: css.borderRadius,
                    width: r.width,
                    height: r.height,
                    appearance: css.appearance
                };
            };
            const box = node.querySelector('[data-audit-box], .p-togglebutton > .p-button');
            const local = node.querySelector('[data-audit-root], .p-togglebutton');
            const label = node.querySelector('[data-audit-label], .p-button-label');
            const input = node.querySelector('input');
            const icon = node.querySelector('svg');
            const canvas = node.closest('.p-card') ?? document.body;
            const tooltip = document.querySelector('[role=tooltip]');
            return {
                box: read(box),
                icon: read(icon),
                input: read(input),
                root: read(local),
                label: read(label),
                tooltip: read(tooltip),
                canvas: getComputedStyle(canvas).backgroundColor,
                direction: getComputedStyle(node).direction,
                iconLeft: icon && label ? icon.getBoundingClientRect().left < label.getBoundingClientRect().left : null,
                hover: input.matches(':hover'),
                active: input.matches(':active'),
                keyboardFocus: input.matches(':focus-visible'),
                checked: input.checked,
                disabled: input.disabled,
                readonly: input.readOnly,
                invalid: input.getAttribute('aria-invalid')
            };
        });
        paint[label] = metrics;
        if (directory) {
            const file = [theme, mode, scheme, label].join('-') + '.png';
            await sample.screenshot({ path: join(directory, file) });
            images.push(file);
        }
        return metrics;
    };

    await check('controlled on/off pointer, Tab/Space, Enter non-activation, pointer pressed, labels/icons, event methods, and callback order', async () => {
        assert.equal(await row('normal').getByRole('checkbox', { name: 'Toggle normal' }).count(), 1);
        assert.equal(await page.evaluate(() => window.api.normal.root()), 'normal');
        assert.equal(await row('normal').locator('[data-audit-label]').textContent(), 'Paused');
        assert.equal(await row('normal').locator('svg[data-glyph="off"][data-audit-icon="normal"]').count(), 1);
        const off = await capture('normal', 'off-rest');
        assert.equal(off.checked, false);
        await input('normal').hover();
        assert.equal((await capture('normal', 'off-hover')).hover, true);
        await page.mouse.down();
        assert.equal((await capture('normal', 'off-pressed')).active, true);
        await page.mouse.up();
        assert.equal(await input('normal').isChecked(), true);
        assert.equal(await row('normal').locator('[data-audit-label]').textContent(), 'Enabled');
        assert.equal(await row('normal').locator('svg[data-glyph="on"][data-audit-icon="normal"]').count(), 1);
        assert.equal((await capture('normal', 'on-hover')).hover, true);
        await page.mouse.down();
        assert.equal((await capture('normal', 'on-pressed')).active, true);
        await page.mouse.up();
        assert.equal(await input('normal').isChecked(), false);
        await quiet();
        await before.focus();
        await page.keyboard.press('Tab');
        assert.ok(await focused('normal'));
        assert.equal((await capture('normal', 'off-keyboard-focus')).keyboardFocus, true);
        await page.keyboard.press('Enter');
        assert.equal(await input('normal').isChecked(), false);
        await page.keyboard.press('Space');
        assert.equal(await input('normal').isChecked(), true);
        assert.equal((await capture('normal', 'on-keyboard-focus')).keyboardFocus, true);
        await quiet();
        const on = await capture('normal', 'on-rest');
        assert.equal(on.checked, true);
        assert.ok(on.box && off.box && on.box.width > 0 && off.box.width > 0);
        const observed = await events('normal');
        assert.deepEqual(
            observed.map(({ value, target, stop, prevent }) => [value, target.id, target.name, target.value, stop, prevent]),
            [true, false, true].map((value) => [value, 'normal-root', 'normal-name', value, 'function', 'function'])
        );
        assert.deepEqual(
            observed.map(({ type }) => type),
            ['change', 'change', 'keydown']
        );
        assert.deepEqual(await page.evaluate(() => window.focuses.normal.slice(-2)), ['focus', 'blur']);
    });
    await check('disabled and readonly on/off never mutate, disabled excluded from Tab, and read-only focus handle works', async () => {
        for (const [id, checked] of [
            ['disabled', false],
            ['disabled-checked', true],
            ['readonly', false],
            ['readonly-checked', true]
        ]) {
            await quiet();
            const disabled = id.startsWith('disabled');
            assert.equal(await input(id).isDisabled(), disabled);
            await capture(id, id + '-rest');
            if (disabled) {
                const target = await input(id).boundingBox();
                assert.ok(target);
                await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
            } else {
                await input(id).hover();
            }
            await capture(id, id + '-hover');
            if (disabled) {
                assert.equal(await input(id).getAttribute('tabindex'), '-1');
                await input(id).click({ force: true });
                await input(id).focus();
                assert.equal(await focused(id), false);
            } else {
                await input(id).click();
                await positionFocus(id);
                await capture(id, id + '-focus');
                await page.keyboard.press('Space');
                await page.keyboard.press('Enter');
            }
            assert.deepEqual(await events(id), []);
            assert.equal(await input(id).isChecked(), checked);
        }
        await positionFocus('invalid-checked');
        await page.keyboard.press('Tab');
        assert.ok(await focused('readonly'));
        await quiet();
        await page.evaluate(() => window.api.readonly.focus());
        assert.equal(await input('readonly').evaluate((node) => node === document.activeElement), true);
    });
    await check('invalid checked/unchecked and keyboard focus; native PT required validation and FormData', async () => {
        await quiet();
        for (const id of ['invalid', 'invalid-checked']) {
            const invalid = await capture(id, id + '-rest');
            assert.equal(invalid.invalid, 'true');
            await input(id).hover();
            await capture(id, id + '-hover');
            await quiet();
            await positionFocus(id);
            await capture(id, id + '-keyboard-focus');
            await quiet();
        }
        assert.equal(await input('invalid').evaluate((element) => element.validity.valueMissing), true);
        await input('invalid').click();
        assert.equal(await input('invalid').evaluate((element) => element.validity.valueMissing), false);
        assert.deepEqual(await page.locator('#form').evaluate((form) => Array.from(new FormData(form).entries())), [
            ['audit-required', 'true'],
            ['audit-readonly', 'true']
        ]);
        assert.equal(await input('normal').getAttribute('name'), null);
    });
    await check('icon position, icon-only, accessible external name, RTL, unstyled native and scoped tokens', async () => {
        await quiet();
        assert.equal(await row('right').getByRole('checkbox', { name: 'Externally labelled' }).count(), 1);
        assert.equal((await capture('right', 'icon-right')).iconLeft, false);
        assert.equal(await row('icon-only').getByRole('checkbox', { name: 'Toggle icon-only' }).count(), 1);
        await capture('icon-only', 'icon-only-off');
        await input('icon-only').click();
        await quiet();
        assert.equal((await capture('icon-only', 'icon-only-on')).checked, true);
        const rtl = await capture('rtl', 'rtl-on');
        assert.equal(rtl.direction, 'rtl');
        assert.equal(rtl.iconLeft, false);
        await input('rtl').click();
        await quiet();
        assert.equal((await capture('rtl', 'rtl-off')).checked, false);
        const scoped = await capture('scoped', 'scoped-on');
        if (mode !== 'v10-static' && process.env.MANTLE_TEST_TOGGLEBUTTON_OBSERVE !== '1') {
            assert.equal(scoped.box.background, 'rgb(22, 111, 74)');
            assert.equal(scoped.box.foreground, 'rgb(255, 244, 36)');
            assert.equal(scoped.label.foreground, 'rgb(255, 244, 36)');
            assert.notEqual(paint['on-rest'].box.background, scoped.box.background);
        }
        assert.equal(await row('native').locator('.p-togglebutton').count(), 0);
        const native = await capture('native', 'unstyled-off');
        assert.notEqual(native.input.appearance, 'none');
        await positionFocus('native');
        await page.keyboard.press('Space');
        await quiet();
        assert.equal((await capture('native', 'unstyled-on')).checked, true);
    });
    await check('controlled veto and omission; tooltip hover and dismissal', async () => {
        await input('rejected').click();
        assert.equal(await input('rejected').isChecked(), false);
        assert.equal((await events('rejected')).at(-1).value, true);
        await input('omitted').click();
        assert.equal(await input('omitted').isChecked(), false);
        assert.deepEqual(await events('omitted'), [true]);
        await input('tooltip').hover();
        const tooltip = page.getByRole('tooltip', { name: 'Toggle button help' });
        await tooltip.waitFor({ state: 'visible', timeout: 1700 });
        assert.equal(await tooltip.getAttribute('data-audit-tooltip'), 'tooltip');
        await capture('tooltip', 'tooltip-hover');
        if (directory) {
            const tooltipImage = [theme, mode, scheme, 'tooltip-popup'].join('-') + '.png';
            await tooltip.screenshot({ path: join(directory, tooltipImage) });
            images.push(tooltipImage);
        }
        await quiet();
        await tooltip.waitFor({ state: 'hidden', timeout: 1700 });
    });

    assert.deepEqual(pageErrors, []);
    return { checks, findings, images, paint };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'togglebutton-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_TOGGLEBUTTON_BASELINE_CSS,
    pageOptions: { viewport: { width: 1020, height: 850 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), images: report.reduce((n, r) => n + r.images.length, 0), findings: findings.length, examples: findings.slice(0, 8) }));
if (process.env.MANTLE_TEST_TOGGLEBUTTON_OBSERVE !== '1') {
    assert.equal(findings.length, 0);
}
