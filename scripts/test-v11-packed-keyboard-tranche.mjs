/* Packed regressions for Slider/Knob keyboard boundaries and CascadeSelect trigger Escape. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Slider} from '@mantle-ui/react/slider';
import {Knob} from '@mantle-ui/react/knob';
import {CascadeSelect} from '@mantle-ui/react/cascadeselect';
IMPORT_PRESET
const regions=[{name:'Region',cities:[{name:'City A'},{name:'City B'}]}];
function App(){
 const [low,setLow]=useState([7,19]),[high,setHigh]=useState([7,19]),
       [single,setSingle]=useState(26),[knob,setKnob]=useState(20),[knobPage,setKnobPage]=useState(25);
 const [blocked,setBlocked]=useState([]);
 const range=(id,val,set)=>h('section',{id,style:{width:320}},
   h(Slider,{range:true,value:val,min:3,max:30,step:2,onChange:e=>set(e.value)}),h('output',null,JSON.stringify(val)));
 const cascade=(id,props={})=>h(CascadeSelect,{id,inputId:id+'-input',placeholder:'Choose',ariaLabel:'Choose region',options:regions,optionLabel:'name',optionGroupLabel:'name',optionGroupChildren:['cities'],...props});
 return h('main',null,range('lower',low,setLow),range('upper',high,setHigh),
   h('section',{id:'single',style:{width:320}},h(Slider,{value:single,min:5,max:45,step:7,onChange:e=>setSingle(e.value)}),h('output',null,single)),
   h('section',{id:'knobs'},
     h(Knob,{value:knob,ariaLabel:'Stepped',min:10,max:100,step:5,onChange:e=>setKnob(e.value)}),
     h(Knob,{value:knobPage,ariaLabel:'Page stepped',min:10,max:100,step:5,onChange:e=>setKnobPage(e.value)}),
     h(Knob,{value:15,ariaLabel:'Readonly',readOnly:true,min:10,max:30,onChange:e=>setBlocked(list=>[...list,e.value])}),
     h(Knob,{value:15,ariaLabel:'Disabled',disabled:true,min:10,max:30,onChange:e=>setBlocked(list=>[...list,e.value])}),h('output',null,JSON.stringify(blocked))),
   cascade('cascade'),cascade('cascade-disabled',{disabled:true}),cascade('cascade-loading',{loading:true}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const read = (page, id) => page.locator('#' + id + ' output').evaluate((el) => JSON.parse(el.textContent));
const hidden = (locator) =>
    locator.waitFor({ state: 'hidden', timeout: 450 }).then(
        () => true,
        () => false
    );

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const single = page.locator('#single [role=slider]');
    await single.press('Home');
    const singleHome = await read(page, 'single');
    await single.press('End');
    const singleEnd = await read(page, 'single');
    const lower = page.locator('#lower [role=slider]').first();
    const upper = page.locator('#upper [role=slider]').last();
    await lower.press('Home');
    const lowerHome = await read(page, 'lower');
    await lower.press('End');
    const lowerEnd = await read(page, 'lower');
    await upper.press('Home');
    const upperHome = await read(page, 'upper');
    await upper.press('End');
    const upperEnd = await read(page, 'upper');

    const knob = page.getByRole('slider', { name: 'Stepped', exact: true });
    await knob.press('ArrowUp');
    const knobArrow = Number(await knob.getAttribute('aria-valuenow'));
    await knob.press('ArrowLeft');
    const knobBack = Number(await knob.getAttribute('aria-valuenow'));
    const pageKnob = page.getByRole('slider', { name: 'Page stepped' });
    await pageKnob.press('PageUp');
    const knobPage = Number(await pageKnob.getAttribute('aria-valuenow'));
    await pageKnob.press('PageDown');
    const knobPageBack = Number(await pageKnob.getAttribute('aria-valuenow'));
    for (const name of ['Readonly', 'Disabled']) {
        const target = page.getByRole('slider', { name, exact: true });
        await target.press('ArrowRight');
        await target.press('Home');
    }
    const blockedEmissions = await read(page, 'knobs');

    const input = page.locator('#cascade-input');
    const panel = page.locator('div.p-cascadeselect-panel[data-pc-section=panel]');
    await input.focus();
    await page.keyboard.press('Space');
    await panel.waitFor();
    const controls = await input.getAttribute('aria-controls');
    const role = await input.getAttribute('role');
    const expanded = await input.getAttribute('aria-expanded');
    const identifiesList = controls && (await panel.getByRole('listbox').first().getAttribute('id')) === controls;
    await page.keyboard.press('Escape');
    let fastEscapeMisses = 0;
    if (!(await hidden(panel))) {
        fastEscapeMisses++;
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
    }
    for (let index = 0; index < 16; index++) {
        await page.keyboard.press('Space');
        await page.keyboard.press('Escape');
        if (!(await hidden(panel))) {
            fastEscapeMisses++;
            await page.keyboard.press('Escape');
            await panel.waitFor({ state: 'hidden' });
        }
    }
    assert.ok(await input.evaluate((el) => el === document.activeElement));
    const loadingInput = page.locator('#cascade-loading-input');
    await loadingInput.press('Space');
    const loadingWasBlocked = await hidden(panel);
    if (!loadingWasBlocked) {
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
    }
    assert.ok(await page.locator('#cascade-disabled-input').isDisabled());
    assert.deepEqual(errors, []);
    const observed = { singleHome, singleEnd, lowerHome, lowerEnd, upperHome, upperEnd, knobArrow, knobBack, knobPage, knobPageBack, blockedEmissions, role, controls: !!identifiesList, expanded, fastEscapeMisses, loadingWasBlocked };
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_KEYBOARD_TRANCHE_OBSERVE !== '1') {
        assert.deepEqual(observed, {
            singleHome: 5,
            singleEnd: 45,
            lowerHome: [3, 19],
            lowerEnd: [19, 19],
            upperHome: [7, 7],
            upperEnd: [7, 30],
            knobArrow: 25,
            knobBack: 20,
            knobPage: 75,
            knobPageBack: 25,
            blockedEmissions: [],
            role: 'combobox',
            controls: true,
            expanded: 'true',
            fastEscapeMisses: 0,
            loadingWasBlocked: true
        });
    }
    return { mode, scheme, checks: [], observed };
}
await runPackedAuraBrowser({ fixture, verify, name: 'keyboard-tranche' });
