/* Packed hierarchy and multi-step workflows. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { CascadeSelect } from '@mantle-ui/react/cascadeselect';
import { Stepper } from '@mantle-ui/react/stepper';
import { StepperPanel } from '@mantle-ui/react/stepperpanel';
import { Steps } from '@mantle-ui/react/steps';
import { Tree } from '@mantle-ui/react/tree';
IMPORT_PRESET
const options=[{name:'World',regions:[{name:'Europe',towns:[{town:'Dortmund'},{town:'Madrid'}]},{name:'Asia',towns:[{town:'Tokyo'}]}]}];
const hierarchy=[{key:'root',label:'Machines',children:[{key:'sensor',label:'Sensor'},{key:'alarm',label:'Alarm'}]}];
const labels=[{label:'Request'},{label:'Unavailable',disabled:true},{label:'Review'}];
function Fixture(){
 const wizard=useRef();
 const [city,setCity]=useState(null);
 const [step,setStep]=useState(0);
 const [active,setActive]=useState(0);
 const [depth,setDepth]=useState({});
 const [selected,setSelected]=useState(null);
 const [query,setQuery]=useState('');
 return h('section',null,
  h('div',{id:'fixture-cascade'},h(CascadeSelect,{ariaLabel:'Region',value:city,options,optionLabel:'town',optionGroupLabel:'name',optionGroupChildren:['regions','towns'],
    placeholder:'Choose town',onChange:event=>setCity(event.value)}),h('output',null,city?.town??'')),
  h('div',{id:'fixture-tree'},h(Tree,{value:hierarchy,expandedKeys:depth,onToggle:event=>setDepth(event.value),selectionMode:'checkbox',
     selectionKeys:selected,onSelectionChange:event=>setSelected(event.value),filter:true,filterMode:'strict',filterValue:query,onFilterValueChange:event=>setQuery(event.value)}),
     h('output',null,JSON.stringify(selected))),
  h('div',{id:'fixture-stepper'},h(Stepper,{ref:wizard,orientation:'vertical',linear:true,activeStep:step,onChangeStep:event=>setStep(event.index)},
    h(StepperPanel,{header:'Prepare'},h('button',{onClick:()=>wizard.current.nextCallback()},'Next stage')),
    h(StepperPanel,{header:'Validate'},h('button',{onClick:()=>wizard.current.prevCallback()},'Previous stage'),h('button',{onClick:()=>wizard.current.nextCallback()},'Finalize')),
    h(StepperPanel,{header:'Finish'},h('p',null,'Workflow finalized'))),h('output',null,step)),
  h('div',{id:'fixture-steps'},h(Steps,{model:labels,activeIndex:active,readOnly:false,onSelect:event=>setActive(event.index)}),h('output',null,active))
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const cascade = page.locator('#fixture-cascade');
    const combo = cascade.locator('.p-cascadeselect');
    await combo.click();
    const popup = page.locator('div.p-cascadeselect-panel[data-pc-section=panel]');
    await popup.waitFor();
    assert.ok(await popup.evaluate((el) => !document.getElementById('app').contains(el)));
    await popup.getByText('World', { exact: true }).click();
    await popup.getByText('Europe', { exact: true }).click();
    await popup.getByText('Madrid', { exact: true }).click();
    await popup.waitFor({ state: 'hidden' });
    assert.equal(await cascade.locator('output').textContent(), 'Madrid');
    await combo.press('Space');
    await popup.waitFor();
    const claimedCombobox = await cascade.getByRole('combobox').count();
    await page.keyboard.press('Escape');
    const escapeFromTrigger = await popup.waitFor({ state: 'hidden', timeout: 600 }).then(
        () => true,
        () => false
    );
    if (!escapeFromTrigger) {
        await page.keyboard.press('ArrowDown');
        await page.waitForFunction(() => document.querySelector('div.p-cascadeselect-panel[data-pc-section=panel]')?.contains(document.activeElement));
        await page.keyboard.press('Escape');
        await popup.waitFor({ state: 'hidden' });
    }
    assert.equal(await cascade.locator('output').textContent(), 'Madrid');

    if (process.env.MANTLE_TEST_CASCADE_ONLY === '1') return { mode, scheme, claimedCombobox, escapeFromTrigger, checks: [] };
    const tree = page.locator('#fixture-tree');
    await tree.locator('.p-tree-toggler').first().click();
    const sensor = tree.getByText('Sensor', { exact: true });
    const alarm = tree.getByText('Alarm', { exact: true });
    await sensor.waitFor();
    const maze = await sensor.evaluate((el) => {
        const row = el.getBoundingClientRect();
        const parent = el.closest('.p-treenode-children')?.parentElement.querySelector('.p-treenode-label')?.getBoundingClientRect();
        return parent ? row.left > parent.left : false;
    });
    assert.ok(maze, 'tree subnode text renders indented');
    await sensor.click();
    const first = JSON.parse(await tree.locator('output').textContent());
    assert.equal(first.root.partialChecked, true);
    assert.equal(first.sensor.checked, true);
    await alarm.click();
    const all = JSON.parse(await tree.locator('output').textContent());
    assert.equal(all.root.checked, true);
    const filter = tree.locator('input[type=text]');
    await filter.fill('sensor');
    await alarm.waitFor({ state: 'hidden' });
    await sensor.waitFor();
    await filter.fill('');
    await alarm.waitFor();

    const wizard = page.locator('#fixture-stepper');
    const finalize = wizard.getByRole('button', { name: 'Finalize' });
    const finish = wizard.getByText('Finish', { exact: true });
    const finishBox = await finish.boundingBox();
    await page.mouse.click(finishBox.x + finishBox.width / 2, finishBox.y + finishBox.height / 2);
    assert.equal(await wizard.locator('output').textContent(), '0');
    await wizard.getByRole('button', { name: 'Next stage' }).press('Enter');
    await finalize.waitFor();
    assert.equal(await wizard.locator('output').textContent(), '1');
    await wizard.getByRole('button', { name: 'Previous stage' }).click();
    await wizard.getByRole('button', { name: 'Next stage' }).click();
    await finalize.click();
    await wizard.getByText('Workflow finalized').waitFor();
    assert.equal(await wizard.locator('output').textContent(), '2');

    const steps = page.locator('#fixture-steps');
    const unavailable = steps.getByText('Unavailable', { exact: true });
    const unavailableBox = await unavailable.boundingBox();
    await page.mouse.click(unavailableBox.x + unavailableBox.width / 2, unavailableBox.y + unavailableBox.height / 2);
    assert.equal(await steps.locator('output').textContent(), '0');
    await steps.getByText('Review', { exact: true }).click();
    assert.equal(await steps.locator('output').textContent(), '2');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        claimedCombobox,
        escapeFromTrigger,
        checks: [
            'CascadeSelect grouped body portal: pointer commit and list-focused Escape preserve choice; trigger focus and semantics recorded separately',
            'Tree controlled expansion, measured child indent, partial/full checkbox propagation and strict filter',
            'Vertical linear Stepper blocks jumping and permits imperative Next/Back with active callbacks',
            'Steps controlled pointer selection while a disabled step cannot activate'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'tree-and-workflows' });
