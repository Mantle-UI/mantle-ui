/* Packed Checkbox-controlled behavior and real browser appearance states. */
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
import {Checkbox} from '@mantle-ui/react/checkbox';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent='body{margin:0;font:15px system-ui}.canvas{margin:12px}.matrix{display:grid;grid-template-columns:repeat(3,minmax(170px,1fr));gap:16px}.case{display:flex;align-items:center;gap:8px;min-height:38px;padding:7px}.case[dir=rtl]{justify-content:flex-end}.form-area{margin-top:12px;display:flex;gap:10px;align-items:center}.markers{display:flex;gap:8px}'; document.head.append(styles);
window.events={};
function Field({id,label,initial=false,options={},icon,dir}) {
 const [checked,update]=useState(initial);
 const ref=useRef(null), native=useRef(null);
 useEffect(()=>{
   window.api ||= {};
   window.api[id]={
     focus:()=>ref.current.focus(),
     refs:()=>[ref.current.getElement().getAttribute('data-audit-root'),ref.current.getInput().id,native.current?.id]
   };
 },[id]);
 const pt={root:{'data-audit-root':id},input:{'data-audit-input':id},box:{'data-audit-box':id},icon:{'data-audit-icon':id}};
 return h('div',{className:'case',id:'case-'+id,dir},
  h(Checkbox,{checked,ref,inputRef:native,inputId:id,id:id+'-root',pt,icon,
      onChange:e=>{
       (window.events[id] ||= []).push({checked:e.checked, value:e.value, target:e.target, native:e.originalEvent.target.type});
       update(e.checked);
      },...options}),
  h('label',{htmlFor:id},label||id));
}
function Group(){
 const [selected,setSelected]=useState(['readonly','disabled']);
 function option(value,flags={}){
  return h('div',{className:'case',id:'case-group-'+value,key:value},
     h(Checkbox,{inputId:'group-'+value,name:'options',value,checked:selected.includes(value),
      onChange:e=>{
       (window.events.group ||= []).push([e.value,e.checked]);
       setSelected(prev=>e.checked?[...prev,e.value]:prev.filter(item=>item!==e.value));
      },...flags}),
     h('label',{htmlFor:'group-'+value},value));
 }
 return h('form',{id:'group'},
    h('fieldset',null,h('legend',null,'Independent options'),h('div',{className:'matrix'},
       option('alpha'),option('beta'),option('readonly',{readOnly:true}),option('disabled',{disabled:true}))),
    h('output',null,JSON.stringify(selected)));
}
const iconElement=h('svg',{viewBox:'0 0 16 16','data-custom-glyph':'element'},h('path',{d:'M2 8h12',stroke:'currentColor'}));
const iconTemplate=(options)=>h('svg',{...options.iconProps,viewBox:'0 0 16 16','data-custom-glyph':'template'},h('path',{d:'M2 8l4 4 8-8',stroke:'currentColor',fill:'none'}));
function Scene(){
 return h(Card,{className:'canvas'},
   h('div',{className:'markers'},h('button',{id:'before',type:'button'},'Before checkbox'),h('button',{id:'outside',type:'button'},'Move focus outside')),
   h('div',{className:'matrix'},
     h(Field,{id:'normal',label:'Accept terms',options:{name:'consent',value:'optional'}}),
     h(Field,{id:'invalid',options:{invalid:true,required:true}}),
     h(Field,{id:'invalid-checked',initial:true,options:{invalid:true}}),
     h(Field,{id:'filled',options:{variant:'filled'}}),
     h(Field,{id:'filled-checked',initial:true,options:{variant:'filled'}}),
     h(Field,{id:'disabled',options:{disabled:true}}),
     h(Field,{id:'disabled-checked',initial:true,options:{disabled:true}}),
     h(Field,{id:'readonly',options:{readOnly:true}}),
     h(Field,{id:'readonly-checked',initial:true,options:{readOnly:true}}),
     h(Field,{id:'values',label:'Nonboolean values',initial:0,options:{trueValue:'approved',falseValue:0,name:'workflow',value:'row-a'}}),
     h(Field,{id:'element-icon',icon:iconElement,initial:true}),
     h(Field,{id:'template-icon',icon:iconTemplate,initial:true}),
     h(Field,{id:'class-icon',icon:'audit-glyph-class',initial:true}),
     h(Field,{id:'scoped',initial:true,options:{style:{'--mantle-checkbox-root-checked-background':'rgb(22, 111, 74)','--mantle-checkbox-root-focus-border-color':'rgb(203, 47, 91)','--mantle-checkbox-root-checked-color':'rgb(255, 244, 36)'}}}),
     h(Field,{id:'rtl',label:'RTL',dir:'rtl',initial:true}),
     h(Field,{id:'unstyled',options:{unstyled:true}}),
     h('div',{className:'case',id:'case-without-controlled-value'},
       h(Checkbox,{inputId:'without-controlled-value',onChange:e=>(window.events.omitted ||= []).push(e.checked)}),
       h('label',{htmlFor:'without-controlled-value'},'Omitted controlled value')),
     h('div',{className:'case',id:'case-rejected'},h(Checkbox,{inputId:'rejected',checked:false,onChange:e=>{e.preventDefault();(window.events.rejected ||= []).push(e.checked)}}),h('label',{htmlFor:'rejected'},'Vetoed change'))),
   h(Group));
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
    const frames = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const check = async (label, action) => {
        try {
            await action();
            checks.push(label);
        } catch (error) {
            findings.push({ label, error: String(error.message).split('\n').slice(0, 7).join('\n') });
        }
    };
    const positionFocus = async (id) => {
        await outside.focus();
        await page.keyboard.press('Tab');
        await input(id).focus();
        assert.ok(await input(id).evaluate((node) => node === document.activeElement && node.matches(':focus-visible')));
    };
    const capture = async (id, label) => {
        await frames();
        const sample = row(id);
        const metrics = await sample.evaluate((node) => {
            const read = (element) => {
                if (!element) {
                    return null;
                }

                const css = getComputedStyle(element);
                const r = element.getBoundingClientRect();

                return { background: css.backgroundColor, foreground: css.color, border: css.borderTopColor, opacity: css.opacity, outline: css.outline, shadow: css.boxShadow, width: r.width, height: r.height, appearance: css.appearance };
            };
            const box = node.querySelector('[data-audit-box], .p-checkbox-box');
            const input = node.querySelector('input');
            const local = node.querySelector('[data-audit-root], .p-checkbox');
            const label = node.querySelector('label');
            const boxRect = box?.getBoundingClientRect();

            return {
                box: read(box),
                icon: read(box?.querySelector('svg')),
                input: read(input),
                root: read(local),
                canvas: getComputedStyle(node.closest('.p-card') ?? document.body).backgroundColor,
                hover: input.matches(':hover'),
                keyboardFocus: input.matches(':focus-visible'),
                checked: input.checked,
                disabled: input.disabled,
                invalid: input.getAttribute('aria-invalid'),
                direction: getComputedStyle(node).direction,
                gap: boxRect ? (getComputedStyle(node).direction === 'rtl' ? boxRect.left - label.getBoundingClientRect().right : label.getBoundingClientRect().left - boxRect.right) : null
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

    await check('controlled boolean label, pointer, sequential Tab, keyboard Space, checked native event and ref', async () => {
        assert.equal(await row('normal').getByRole('checkbox', { name: 'Accept terms' }).count(), 1);
        assert.deepEqual(await page.evaluate(() => window.api.normal.refs()), ['normal', 'normal', 'normal']);
        assert.equal(await input('normal').isChecked(), false);
        await capture('normal', 'unchecked');
        await input('normal').hover();
        assert.equal((await capture('normal', 'unchecked-hover')).hover, true);
        await page.mouse.move(1010, 830);
        await before.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        assert.ok(await input('normal').evaluate((node) => node === document.activeElement && node.matches(':focus-visible')));
        assert.equal((await capture('normal', 'unchecked-keyboard-focus')).keyboardFocus, true);
        await page.keyboard.press('Space');
        assert.equal(await input('normal').isChecked(), true);
        await outside.click();
        await capture('normal', 'checked');
        await input('normal').hover();
        const hover = await capture('normal', 'checked-hover');

        assert.equal(hover.checked && hover.hover, true);
        await page.mouse.move(1010, 830);
        await positionFocus('normal');
        assert.ok((await capture('normal', 'checked-keyboard-focus')).keyboardFocus);
        await row('normal').locator('label').click();
        assert.equal(await input('normal').isChecked(), false);
        assert.deepEqual(await events('normal'), [
            { checked: true, value: 'optional', target: { type: 'checkbox', name: 'consent', id: 'normal-root', value: 'optional', checked: true }, native: 'checkbox' },
            { checked: false, value: 'optional', target: { type: 'checkbox', name: 'consent', id: 'normal-root', value: 'optional', checked: false }, native: 'checkbox' }
        ]);
        await page.evaluate(() => window.api.normal.focus());
        assert.ok(await input('normal').evaluate((node) => node === document.activeElement));
    });

    await check('invalid checked/unchecked and filled checked/unchecked render, invalid focus, and required native validity', async () => {
        assert.equal(await input('invalid').getAttribute('aria-invalid'), 'true');
        assert.equal(await input('invalid-checked').getAttribute('aria-invalid'), 'true');
        assert.equal(await input('invalid').evaluate((node) => node.validity.valueMissing), true);
        await outside.click();
        await capture('invalid', 'invalid-unchecked');
        await capture('invalid-checked', 'invalid-checked');
        await input('invalid-checked').hover();
        await capture('invalid-checked', 'invalid-checked-hover');
        await page.mouse.move(1010, 830);
        await positionFocus('invalid');
        await capture('invalid', 'invalid-focus');
        await positionFocus('invalid-checked');
        await capture('invalid-checked', 'invalid-checked-focus');
        await row('invalid').locator('label').click();
        assert.equal(await input('invalid').evaluate((node) => node.validity.valueMissing), false);
        await outside.click();
        assert.ok(
            await row('filled')
                .locator('[data-audit-root]')
                .evaluate((node) => node.classList.contains('p-variant-filled'))
        );
        assert.ok(
            await row('filled-checked')
                .locator('[data-audit-root]')
                .evaluate((node) => node.classList.contains('p-variant-filled'))
        );
        await capture('filled', 'filled-unchecked');
        await capture('filled-checked', 'filled-checked');
    });

    await check('disabled and read-only never mutate through pointer/keyboard, and native disabled tab and group semantics', async () => {
        for (const [id, checked] of [
            ['disabled', false],
            ['disabled-checked', true],
            ['readonly', false],
            ['readonly-checked', true]
        ]) {
            const disabled = id.startsWith('disabled');
            assert.equal(await input(id).isDisabled(), disabled);
            await row(id).locator('label').click({ force: disabled });
            assert.equal(await input(id).isChecked(), checked);
            if (disabled) {
                await input(id).evaluate((node) => node.focus());
                assert.ok(await input(id).evaluate((node) => node !== document.activeElement));
            } else {
                assert.equal(await input(id).evaluate((node) => node.readOnly), true);
                await input(id).press('Space');
                assert.equal(await input(id).isChecked(), checked);
            }
            assert.deepEqual(await events(id), []);
            await outside.focus();
            await capture(id, id);
        }
        await row('group-alpha').locator('label').click();
        await input('group-beta').press('Space');
        await row('group-readonly').locator('label').click();
        await row('group-disabled').locator('label').click({ force: true });
        assert.deepEqual(await events('group'), [
            ['alpha', true],
            ['beta', true]
        ]);
        assert.deepEqual(await page.locator('#group').evaluate((form) => Array.from(new FormData(form).getAll('options'))), ['alpha', 'beta', 'readonly']);
        await input('group-alpha').press('Space');
        assert.equal(await input('group-beta').isChecked(), true);
        await capture('group-beta', 'group-selected');
    });

    await check('trueValue/falseValue event identity, prevented intent, and omitted checked stays controlled by design', async () => {
        await row('values').locator('label').click();
        await input('values').press('Space');
        assert.deepEqual(await events('values'), [
            { checked: 'approved', value: 'row-a', target: { type: 'checkbox', name: 'workflow', id: 'values-root', value: 'row-a', checked: 'approved' }, native: 'checkbox' },
            { checked: 0, value: 'row-a', target: { type: 'checkbox', name: 'workflow', id: 'values-root', value: 'row-a', checked: 0 }, native: 'checkbox' }
        ]);
        await input('without-controlled-value').click();
        await input('without-controlled-value').press('Space');
        assert.equal(await input('without-controlled-value').isChecked(), false);
        assert.deepEqual(await events('omitted'), [true, true]);
        await input('rejected').click();
        assert.equal(await input('rejected').isChecked(), false);
        assert.deepEqual(await events('rejected'), [true]);
    });

    await check('native unstyled, scoped CSS tokens, pass-through and template icons, RTL gaps', async () => {
        for (const [id, iconType] of [
            ['element-icon', 'element'],
            ['template-icon', 'template']
        ]) {
            assert.equal(
                await row(id)
                    .locator('[data-custom-glyph="' + iconType + '"]')
                    .count(),
                1
            );
            if (iconType === 'template') {
                assert.equal(
                    await row(id)
                        .locator('[data-audit-icon="' + id + '"]')
                        .count(),
                    1
                );
            }
            await capture(id, id);
            await row(id).locator('label').click();
            assert.equal(await row(id).locator('[data-custom-glyph]').count(), 0);
            await row(id).locator('label').click();
            assert.equal(await row(id).locator('[data-custom-glyph]').count(), 1);
        }
        assert.equal(await row('class-icon').locator('span.audit-glyph-class[data-audit-icon="class-icon"]').count(), 1);
        await capture('class-icon', 'class-icon');
        await outside.click();
        const scope = await capture('scoped', 'scoped-checked');

        assert.equal(scope.box.background, 'rgb(22, 111, 74)');
        assert.equal(scope.icon.foreground, 'rgb(255, 244, 36)');
        assert.notEqual(paint.checked.box.background, scope.box.background);
        await positionFocus('scoped');
        const scopeFocused = await capture('scoped', 'scoped-keyboard-focus');

        assert.ok([scopeFocused.box.border, scopeFocused.box.outline, scopeFocused.box.shadow].some((value) => value.includes('rgb(203, 47, 91)')));
        await outside.click();
        const rtl = await capture('rtl', 'rtl-checked');

        assert.equal(rtl.direction, 'rtl');
        assert.ok(rtl.gap >= 7);
        await row('rtl').locator('label').click();
        assert.equal(await input('rtl').isChecked(), false);
        assert.equal(await row('unstyled').locator('.p-checkbox').count(), 0);
        const native = await capture('unstyled', 'unstyled');
        assert.notEqual(native.input.appearance, 'none');
        await row('unstyled').locator('label').click();
        assert.equal(await input('unstyled').isChecked(), true);
        await capture('unstyled', 'unstyled-checked');
    });

    assert.deepEqual(pageErrors, []);
    return { checks, findings, images, paint };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'checkbox-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_CHECKBOX_BASELINE_CSS,
    pageOptions: { viewport: { width: 1020, height: 850 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), findings: findings.length, examples: findings.slice(0, 6) }));
if (process.env.MANTLE_TEST_CHECKBOX_OBSERVE !== '1') {
    assert.equal(findings.length, 0);
}
