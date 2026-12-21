/* Packed form controls: native and themed interaction, joined InputGroup paint, bounds and masking. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { InputSwitch } from '@mantle-ui/react/inputswitch';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputNumber } from '@mantle-ui/react/inputnumber';
import { InputMask } from '@mantle-ui/react/inputmask';
import { Panel } from '@mantle-ui/react/panel';
IMPORT_PRESET
function Binary({kind,id,...props}) {
    const [value,setValue]=useState(false);
    const control=kind==='switch'?InputSwitch:Checkbox;
    return h('section',{id}, h(control,{inputId:id+'-control',checked:value,onChange:e=>setValue(e.checked??e.value),...props}),
     h('label',{htmlFor:id+'-control'},id),h('output',null,String(value)));
}
function Group({scoped=false}) {

    return h('div',{id:scoped?'scoped-group':'raw-group',className:'p-inputgroup',style:{maxWidth:'350px'}},
        h('span',{className:'p-inputgroup-addon'},'$'),
        h(InputText,{'aria-label':'Joined amount',defaultValue:'42'}),
        h(Button,{label:'Apply'}));
}
function Fixture() {
    const [number,setNumber]=useState(2);
    const [completed,setCompleted]=useState(0);
    return h('section',null,
      h(Binary,{kind:'checkbox',id:'check-active'}),
      h(Binary,{kind:'checkbox',id:'check-disabled',disabled:true}),
      h(Binary,{kind:'checkbox',id:'check-readonly',readOnly:true}),
      h(Binary,{kind:'checkbox',id:'check-invalid',invalid:true,variant:'filled'}),
      h(Binary,{kind:'switch',id:'switch-active'}),
      h(Binary,{kind:'switch',id:'switch-disabled',disabled:true}),
      h(Binary,{kind:'switch',id:'switch-invalid',invalid:true}),
      h(InputText,{id:'text-normal',defaultValue:'Normal'}),
      h(InputText,{id:'text-invalid',invalid:true,variant:'filled',defaultValue:'Invalid'}),
      h(InputText,{id:'text-disabled',disabled:true,defaultValue:'Disabled value'}),
      h(InputText,{id:'text-readonly',readOnly:true,defaultValue:'Read only'}),
      h(Group),h(Panel,{header:'Themed group'},h(Group,{scoped:true})),
      h(InputNumber,{id:'range',inputId:'number-range',value:number,onValueChange:e=>setNumber(e.value),showButtons:true,min:1,max:3,step:1}),
      h(InputNumber,{id:'num-invalid',inputId:'number-invalid',value:1,invalid:true,showButtons:true}),
      h(InputNumber,{id:'num-disabled',inputId:'number-disabled',value:1,disabled:true,showButtons:true}),
      h(InputNumber,{id:'num-readonly',inputId:'number-readonly',value:2,readOnly:true,showButtons:true}),
      h(InputMask,{id:'mask-edit',mask:'99/99',onComplete:()=>setCompleted(n=>n+1)}),
      h(InputMask,{id:'mask-invalid',mask:'99/99',invalid:true,placeholder:'Invalid mask'}),
      h(InputMask,{id:'mask-disabled',mask:'99/99',disabled:true}),
      h(InputMask,{id:'mask-readonly',mask:'99/99',readOnly:true,value:'12/34'}),
      h('output',{id:'completed'},String(completed)),
      h('button',{id:'outside'},'Outside')
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
const actual = (locator, key) => locator.evaluate((node, key) => getComputedStyle(node)[key], key);
const assertPaint = async (locator, key, token) => {
    const pair = await locator.evaluate(
        (node, [key, token]) => {
            const effective = getComputedStyle(node);
            const raw = effective.getPropertyValue('--mantle-' + token).trim();
            const probe = document.createElement('span');
            probe.style.color = raw;
            node.parentElement.appendChild(probe);
            const expected = getComputedStyle(probe).color;
            probe.remove();
            return { raw, actual: effective[key], expected };
        },
        [key, token]
    );
    assert.ok(pair.raw, 'Expected token ' + token + ' in selected scope');
    assert.equal(pair.actual, pair.expected, key + ' must use ' + token);
};
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const field = (id) => page.locator('#' + id);
    const state = (id) => page.locator('#' + id + ' output');
    const observedFocus = [];
    const focusPaint = (locator) =>
        locator.evaluate((node) =>
            [getComputedStyle(node), getComputedStyle(node.parentElement), getComputedStyle(node, '::before')].map((style) => ({
                background: style.backgroundColor,
                border: style.borderTopColor,
                shadow: style.boxShadow,
                outline: style.outlineStyle,
                outlineColor: style.outlineColor
            }))
        );
    for (const [id, paint] of [
        ['check-active', '.p-checkbox-box'],
        ['switch-active', '.p-inputswitch-slider']
    ]) {
        const input = field(id + '-control');
        const box = field(id).locator(paint);
        const unchecked = await actual(box, 'backgroundColor');
        const beforeFocus = await focusPaint(box);
        assert.equal(await input.isChecked(), false);
        await input.press('Space');
        assert.ok(await input.isChecked());
        assert.equal(await state(id).textContent(), 'true');
        assert.notEqual(await actual(box, 'backgroundColor'), unchecked);
        assert.ok(await input.evaluate((el) => el.matches(':focus-visible')));
        await input.press('Space');
        assert.equal(await state(id).textContent(), 'false');
        const focused = await focusPaint(box);
        const visible = JSON.stringify(beforeFocus) !== JSON.stringify(focused);
        assert.ok(visible, id + ' keyboard focus must change the outline, shadow, border or surface');
        observedFocus.push({ id, visible, before: beforeFocus, focused });
    }
    for (const id of ['check-disabled', 'switch-disabled', 'check-readonly']) {
        const input = field(id + '-control');
        if (!id.endsWith('readonly')) assert.ok(await input.isDisabled());
        await field(id).locator('label').click({ force: true });
        assert.equal(await state(id).textContent(), 'false');
    }
    assert.equal(await field('check-invalid-control').getAttribute('aria-invalid'), 'true');
    await assertPaint(field('check-invalid').locator('.p-checkbox-box'), 'borderTopColor', 'checkbox-root-invalid-border-color');
    await assertPaint(field('switch-invalid').locator('.p-inputswitch-slider'), 'borderTopColor', 'inputswitch-root-invalid-border-color');
    for (const variant of [
        ['text-invalid', 'inputtext-root-invalid-border-color'],
        ['number-invalid', 'inputnumber-root-invalid-border-color'],
        ['mask-invalid', 'inputmask-root-invalid-border-color']
    ]) {
        await assertPaint(field(variant[0]), 'borderTopColor', variant[1]);
    }
    await assertPaint(field('text-invalid'), 'backgroundColor', 'inputtext-root-filled-background');
    for (const name of ['text', 'number', 'mask']) {
        assert.ok(await field(name + '-disabled').isDisabled());
        const readonly = field(name + '-readonly');
        const before = await readonly.inputValue();
        assert.equal(await readonly.getAttribute('readonly'), '');
        await readonly.press('9');
        assert.equal(await readonly.inputValue(), before);
    }
    const number = field('number-range');
    assert.equal(await number.inputValue(), '2');
    await number.press('ArrowUp');
    assert.equal(await number.inputValue(), '3');
    await number.press('ArrowUp');
    assert.equal(await number.inputValue(), '3');
    await number.press('ArrowDown');
    assert.equal(await number.inputValue(), '2');
    await number.press('ArrowDown');
    await number.press('ArrowDown');
    assert.equal(await number.inputValue(), '1');
    const input = field('mask-edit');
    await input.focus();
    await page.keyboard.type('7');
    await field('outside').click();
    assert.equal(await input.inputValue(), '');
    await input.focus();
    await page.keyboard.type('1122');
    await field('outside').click();
    assert.equal(await input.inputValue(), '11/22');
    assert.equal(await field('completed').textContent(), '1');
    const scoped = field('scoped-group');
    await assertPaint(scoped.locator('.p-inputgroup-addon'), 'backgroundColor', 'inputgroup-addon-background');
    assert.equal(await actual(scoped.locator('input'), 'borderTopLeftRadius'), '0px');
    assert.equal(await actual(scoped.locator('input'), 'borderTopRightRadius'), '0px');
    assert.equal(await actual(scoped.locator('button'), 'borderTopLeftRadius'), '0px');
    const groupBackground = await actual(field('raw-group').locator('.p-inputgroup-addon'), 'backgroundColor');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        observedFocus,
        checks: [
            'checkbox and switch toggle with Space and checked paint; disabled/read-only block selection; focus paint tracked separately',
            'invalid borders and filled InputText skin resolve from the expected tokens',
            'disabled untouched and read-only text/number/mask noneditable',
            'InputNumber keyboard clamps at bounds; InputMask clears incomplete and reports completion',
            'InputGroup scoped addon paint and joined corners'
        ],
        rawGroupBackground: groupBackground,
        scopedGroupBackground: await actual(scoped.locator('.p-inputgroup-addon'), 'backgroundColor')
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'form-controls' });
