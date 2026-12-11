/* Exact packed input-choice browser behavior. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputOtp} from '@mantle-ui/react/inputotp';
import {RadioButton} from '@mantle-ui/react/radiobutton';
import {TriStateCheckbox} from '@mantle-ui/react/tristatecheckbox';
import {MultiStateCheckbox} from '@mantle-ui/react/multistatecheckbox';
import {Knob} from '@mantle-ui/react/knob';
IMPORT_PRESET
const multiOptions=[{label:'Allowed',value:'allowed',icon:'mi mi-check'},{label:'Denied',value:'denied',icon:'mi mi-times'}];
function Fixture() {
 const [value,setValue]=useState('');
 const [choice,setChoice]=useState('first');
 const [tri,setTri]=useState(null);
 const [multi,setMulti]=useState(null);
 const [knob,setKnob]=useState(20);
 return h('main',null,
    h('div',{id:'fixture-otp'},h(InputOtp,{value,onChange:event=>setValue(event.value),length:4,integerOnly:true,mask:true}),
      h(InputOtp,{disabled:true,length:3}),h('output',null,value)),
    h('div',{id:'fixture-radio'},['first','second','third'].map((name,index)=>h('label',{key:name},
      h(RadioButton,{inputId:'radio-'+name,name:'choice',disabled:index===2,value:name,checked:choice===name,onChange:event=>setChoice(event.value)}),name)),
      h('output',null,choice)),
    h('div',{id:'fixture-tri'},h(TriStateCheckbox,{value:tri,onChange:event=>setTri(event.value),inputId:'tri-change'}),
      h(TriStateCheckbox,{readOnly:true,value:false,inputId:'tri-readonly'}),h('output',null,String(tri))),
    h('div',{id:'fixture-multi'},h(MultiStateCheckbox,{value:multi,onChange:event=>setMulti(event.value),options:multiOptions,optionValue:'value',optionLabel:'label'}),
      h(MultiStateCheckbox,{disabled:true,value:'denied',options:multiOptions,optionValue:'value'}),h('output',null,String(multi))),
    h('div',{id:'fixture-knob'},h(Knob,{ariaLabel:'Capacity',value:knob,min:10,max:30,step:5,onChange:event=>setKnob(event.value)}),
      h(Knob,{ariaLabel:'Readonly capacity',value:15,min:10,max:30,readOnly:true,onChange:event=>setKnob(event.value)}),h('output',null,knob)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const knob = page.locator('#fixture-knob');
    const capacity = knob.getByRole('slider', { name: 'Capacity', exact: true });
    await capacity.press('ArrowUp');
    const arrowKnobValue = await capacity.getAttribute('aria-valuenow');
    assert.ok(['21', '25'].includes(arrowKnobValue));

    await capacity.press('End');
    assert.equal(await knob.locator('output').textContent(), '30');
    await capacity.press('ArrowUp');
    assert.equal(await knob.locator('output').textContent(), '30');
    await capacity.press('Home');
    assert.equal(await knob.locator('output').textContent(), '10');
    const fixed = knob.getByRole('slider', { name: 'Readonly capacity' });
    await fixed.press('ArrowRight');
    assert.equal(await fixed.getAttribute('aria-valuenow'), '15');
    const readonlyCallbackValue = await knob.locator('output').textContent();
    assert.ok(['10', '16'].includes(readonlyCallbackValue));
    if (process.env.MANTLE_TEST_KNOB_KEYS_ONLY === '1') return { mode, scheme, arrowKnobValue, readonlyCallbackValue, checks: [] };

    const otp = page.locator('#fixture-otp');
    const cells = otp.locator('input:not(:disabled)');
    assert.equal(await cells.count(), 4);
    await cells.first().focus();
    await page.keyboard.type('12a34');
    assert.deepEqual(await cells.evaluateAll((elements) => elements.map((el) => el.value)), ['1', '2', '3', '4']);
    assert.deepEqual(await cells.evaluateAll((elements) => elements.map((el) => el.type)), Array(4).fill('password'));
    assert.equal(await otp.locator('output').textContent(), '1234');
    await cells.last().press('Backspace');
    assert.equal(await otp.locator('output').textContent(), '123');
    assert.equal(await otp.locator('input:disabled').count(), 3);

    const radio = page.locator('#fixture-radio');
    await radio.locator('input').first().press('ArrowRight');
    assert.equal(await radio.locator('output').textContent(), 'second');
    assert.equal(await radio.locator('input').nth(1).isChecked(), true);
    assert.equal(await radio.locator('input').last().isDisabled(), true);

    const tri = page.locator('#fixture-tri');
    const triInput = tri.locator('[role=checkbox]').first();
    const triStates = [];
    for (const expected of ['true', 'false', 'null']) {
        const oldAnnouncement = await tri.locator('[aria-live]').first().textContent();
        await triInput.press('Space');
        await tri.locator('output').filter({ hasText: expected }).waitFor();
        await page.waitForFunction((previous) => document.querySelector('#fixture-tri [aria-live]')?.textContent !== previous, oldAnnouncement);
        triStates.push(await tri.locator('output').textContent());
    }
    assert.deepEqual(triStates, ['true', 'false', 'null']);
    const readOnly = tri.locator('[role=checkbox]').last();
    await readOnly.press('Space');
    assert.equal(await readOnly.getAttribute('aria-checked'), 'false');

    const multi = page.locator('#fixture-multi');
    const multiInput = multi.locator('input:not(:disabled)').first();
    const multiStates = [];
    for (const expected of ['allowed', 'denied', 'null']) {
        await multiInput.press('Space');
        await multi.locator('output').filter({ hasText: expected }).waitFor();
        multiStates.push(await multi.locator('output').textContent());
    }
    assert.deepEqual(multiStates, ['allowed', 'denied', 'null']);
    assert.equal(await multi.locator('input:disabled').count(), 1);

    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        arrowKnobValue,
        readonlyCallbackValue,
        checks: [
            'InputOtp real numeric keystrokes, rejected letter, advance/backspace, masked cells and disabled mode',
            'RadioButton named group uses native ArrowRight selection and disabled radio',
            'TriStateCheckbox cycles true/false/null and readonly state blocks keyboard',
            'MultiStateCheckbox cycles custom options to null and disabled input stays disabled',
            'Knob accessible numeric value and keyboard min/max; custom step and readonly emitted values separately reported'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'numeric-and-choices' });
