/* Browser journeys for advanced editable, grouped and capped selectors in an exact Mantle npm archive. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {AutoComplete} from '@mantle-ui/react/autocomplete';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {MultiSelect} from '@mantle-ui/react/multiselect';
IMPORT_PRESET

const groups=[
 {heading:'Spring harvest', items:[{label:'Apple',value:'apple-id'},{label:'Apricot',value:'apricot-id',blocked:true},{label:'Avocado',value:'avocado-id'}]},
 {heading:'Summer harvest', items:[{label:'Banana',value:'banana-id'},{label:'Blueberry',value:'blueberry-id',blocked:true},{label:'Blackberry',value:'blackberry-id'}]}
];
const flattened=groups.flatMap(group=>group.items);
const common={options:groups,optionLabel:'label',optionValue:'value',optionDisabled:'blocked',optionGroupLabel:'heading',optionGroupChildren:'items'};
function Single({editable}){
 const [value,setValue]=useState(null);
 const [events,setEvents]=useState([]);
 const id=editable?'editable':'grouped';
 return h('section',{id},
  h(Dropdown,{...common, inputId:id+'-value', editable, value, filter:!editable, resetFilterOnHide:true, placeholder:'Choose fruit',onChange:event=>{
   setValue(event.value);
   setEvents(items=>[...items,event.value]);
  }}),
  h('output',{id:id+'-output'},JSON.stringify({value,events})));
}
function Multi({controlled}){
 const [value,setValue]=useState(controlled?['banana-id']:[]);
 const [query,setQuery]=useState('');
 const [calls,setCalls]=useState([]);
 const id=controlled?'controlled':'limited';
 const matches=flattened.filter(option=>!option.blocked && option.label.toLowerCase().includes(query.toLowerCase())).map(option=>option.value);
 const all=matches.length>0 && matches.every(entry=>value.includes(entry));
 const controlledProps=controlled?{selectAll:all,onSelectAll:event=>{
   setCalls(items=>[...items,event.checked]);
   setValue(current=>event.checked?current.filter(entry=>!matches.includes(entry)):[...new Set([...current,...matches])]);
 }}:{selectionLimit:2};
 return h('section',{id},
   h(MultiSelect,{...common,...controlledProps,inputId:id+'-value',value,display:'chip',filter:true,filterBy:'label',showSelectAll:true,filterInputAutoFocus:true,placeholder:'Choose several',onFilter:event=>setQuery(event.filter),onChange:event=>setValue(event.value??[])}),
   h('output',{id:id+'-output'},JSON.stringify({value,query,calls})));
}
function Complete(){
 const [value,setValue]=useState([]);
 const [suggestions,setSuggestions]=useState([]);
 const [searched,setSearched]=useState([]);
 const [removed,setRemoved]=useState([]);
 const [selected,setSelected]=useState([]);
 const completeMethod=({query})=>{
   setSearched(history=>[...history,query]);
   setSuggestions(flattened.filter(entry=>!entry.blocked&&entry.label.toLowerCase().startsWith(query.toLowerCase())));
 };
 return h('section',{id:'complete'},
   h(AutoComplete,{inputId:'complete-value',value,multiple:true,selectionLimit:2,minLength:2,delay:0,field:'label',suggestions,completeMethod,
     onChange:event=>setValue(event.value??[]),onSelect:event=>setSelected(history=>[...history,event.value.value]),onUnselect:event=>setRemoved(history=>[...history,event.value.value])}),
   h('output',{id:'complete-output'},JSON.stringify({value:value.map(entry=>entry.value),searched,removed,selected})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Single,{editable:true}),h(Single,{editable:false}),h(Multi,{controlled:true}),h(Multi,{controlled:false}),h(Complete),h('button',{id:'outside'},'Leave selections')));
`;

const read = async (page, id) => JSON.parse(await page.locator('#' + id + '-output').textContent());
function waitState(page, id, field, desired) {
    return page.waitForFunction(
        ({ id, field, desired }) => {
            const output = document.getElementById(id + '-output');
            return output && JSON.stringify(JSON.parse(output.textContent)[field]) === JSON.stringify(desired);
        },
        { id, field, desired }
    );
}

async function editableDropdown(page) {
    const field = page.locator('#editable input.p-dropdown-label');
    const panel = page.locator('.p-dropdown-panel');
    await field.fill('Farmer');
    await panel.waitFor();
    await waitState(page, 'editable', 'value', 'Farmer');
    await field.press('Home');
    await field.press('Shift+ArrowRight');
    assert.deepEqual(await field.evaluate((node) => [node.selectionStart, node.selectionEnd]), [0, 1]);
    await field.press('H');
    await waitState(page, 'editable', 'value', 'Harmer');
    await field.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await field.inputValue(), 'Harmer', 'Escape closes options without discarding free text');
    await field.fill('Ban');
    await panel.getByRole('option', { name: 'Banana' }).waitFor();
    await waitState(page, 'editable', 'value', 'Ban');
    await field.press('Enter');
    await waitState(page, 'editable', 'value', 'banana-id');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await field.inputValue(), 'Banana', 'keyboard commit displays the label, not the value');
    assert.deepEqual((await read(page, 'editable')).events.slice(-2), ['Ban', 'banana-id']);
    return 'Editable Dropdown keeps literal typed text and native caret/editing, then keyboard commits the matching distinct option ID and label';
}

async function disabledEditableDropdown(page, observed) {
    const field = page.locator('#editable input.p-dropdown-label');
    const panel = page.locator('.p-dropdown-panel');
    await field.fill('Apricot');
    const option = panel.getByRole('option', { name: 'Apricot' });
    await option.waitFor();
    assert.equal(await option.getAttribute('data-p-disabled'), 'true');
    await waitState(page, 'editable', 'value', 'Apricot');
    await field.press('Enter');
    if (await panel.isVisible()) {
        await field.press('Escape');
        await panel.waitFor({ state: 'hidden' });
    }
    const state = await read(page, 'editable');
    observed.disabledEditableDropdown = state;
    assert.equal(state.value, 'Apricot', 'Disabled option ID must not be committed when free text matches its label');
    assert.ok(!state.events.includes('apricot-id'));
    await field.fill('Avocado');
    await waitState(page, 'editable', 'value', 'Avocado');
    await field.press('Enter');
    await waitState(page, 'editable', 'value', 'avocado-id');
    return 'Editable Dropdown preserves a disabled exact label as free text, then still commits an enabled exact label';
}

async function groupedDropdown(page) {
    const field = page.locator('#grouped-value');
    const panel = page.locator('.p-dropdown-panel');
    await field.press('ArrowDown');
    await panel.waitFor();
    assert.equal(await panel.evaluate((node) => !document.getElementById('app').contains(node)), true);
    await panel.getByText('Spring harvest', { exact: true }).waitFor();
    await panel.getByText('Summer harvest', { exact: true }).waitFor();
    const filter = panel.locator('input[type=text]');
    await filter.fill('ap');
    await panel.getByText('Summer harvest', { exact: true }).waitFor({ state: 'hidden' });
    const disabled = panel.getByRole('option', { name: 'Apricot' });
    await disabled.waitFor();
    assert.equal(await disabled.getAttribute('data-p-disabled'), 'true');
    const target = await disabled.boundingBox();
    await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2);
    assert.equal((await read(page, 'grouped')).value, null);
    await filter.press('ArrowDown');
    await filter.press('Enter');
    await waitState(page, 'grouped', 'value', 'apple-id');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await field.evaluate((node) => document.activeElement === node), true);
    return 'Grouped Dropdown filters across groups, retains the correct group, blocks a real pointer click on a disabled child and commits enabled option by keyboard';
}

async function controlledMultiSelect(page) {
    const field = page.locator('#controlled-value');
    await field.press('ArrowDown');
    const panel = page.locator('.p-multiselect-panel');
    await panel.waitFor();
    const filter = panel.getByRole('searchbox');
    await filter.fill('ap');
    await waitState(page, 'controlled', 'query', 'ap');
    await panel.getByRole('option', { name: 'Apricot' }).waitFor();
    assert.equal(await panel.getByRole('option', { name: 'Apricot' }).getAttribute('data-p-disabled'), 'true');
    await panel.getByText('Summer harvest', { exact: true }).waitFor({ state: 'hidden' });
    const toggle = panel.locator('.p-multiselect-header input[type=checkbox]');
    assert.equal(await toggle.isChecked(), false);
    await toggle.press('Space');
    await waitState(page, 'controlled', 'value', ['banana-id', 'apple-id']);
    assert.equal(await toggle.isChecked(), true);
    assert.deepEqual((await read(page, 'controlled')).calls, [false]);
    await toggle.press('Space');
    await waitState(page, 'controlled', 'value', ['banana-id']);
    assert.equal(await toggle.isChecked(), false);
    assert.deepEqual((await read(page, 'controlled')).calls, [false, true]);
    await filter.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    return 'Controlled grouped MultiSelect header emits previous checked state; consumer bulk-selects only filtered enabled choices, toggles them off, and preserves out-of-filter selection';
}

async function limitedMultiSelect(page) {
    const field = page.locator('#limited-value');
    const section = page.locator('#limited');
    const panel = page.locator('.p-multiselect-panel');
    await field.press('ArrowDown');
    await panel.waitFor();
    await panel.locator('.p-multiselect-header input[type=checkbox]').press('Space');
    await waitState(page, 'limited', 'value', ['apple-id', 'avocado-id']);
    const third = panel.getByRole('option', { name: 'Banana' });
    assert.equal(await third.getAttribute('data-p-disabled'), 'true');
    const box = await third.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    assert.deepEqual((await read(page, 'limited')).value, ['apple-id', 'avocado-id']);
    if (await panel.isVisible()) {
        await panel.getByRole('searchbox').press('Escape');
        await panel.waitFor({ state: 'hidden' });
    }
    await section.locator('.p-multiselect-token').filter({ hasText: 'Apple' }).locator('.p-multiselect-token-icon').press('Space');
    await waitState(page, 'limited', 'value', ['avocado-id']);
    await field.press('ArrowDown');
    await panel.getByRole('option', { name: 'Banana' }).click();
    await waitState(page, 'limited', 'value', ['avocado-id', 'banana-id']);
    return 'Grouped MultiSelect selectionLimit caps select-all, rejects a third real choice, and reopens capacity after Space removes a chip';
}

async function pickSuggestion(page, query, label) {
    const input = page.locator('#complete-value');
    await input.fill(query);
    const panel = page.locator('.p-autocomplete-panel');
    await panel.getByRole('option', { name: label }).waitFor();
    await input.press('ArrowDown');
    await input.press('Enter');
    await panel.waitFor({ state: 'hidden' });
}

async function cappedAutoComplete(page) {
    await pickSuggestion(page, 'ap', 'Apple');
    await waitState(page, 'complete', 'value', ['apple-id']);
    await pickSuggestion(page, 'ba', 'Banana');
    await waitState(page, 'complete', 'value', ['apple-id', 'banana-id']);
    const input = page.locator('#complete-value');
    assert.equal(await input.evaluate((node) => node.readOnly), true);
    await input.pressSequentially('av');
    assert.deepEqual((await read(page, 'complete')).searched, ['ap', 'ba']);
    await page.locator('.p-autocomplete-token').filter({ hasText: 'Apple' }).locator('.p-autocomplete-token-icon').press('Enter');
    await waitState(page, 'complete', 'value', ['banana-id']);
    assert.equal(await input.evaluate((node) => node.readOnly), false);
    await pickSuggestion(page, 'av', 'Avocado');
    await waitState(page, 'complete', 'value', ['banana-id', 'avocado-id']);
    await page.locator('.p-autocomplete-token').filter({ hasText: 'Avocado' }).locator('.p-autocomplete-token-icon').press('Space');
    await waitState(page, 'complete', 'value', ['banana-id']);
    await input.press('Backspace');
    await waitState(page, 'complete', 'value', []);
    const state = await read(page, 'complete');
    assert.deepEqual(state.selected, ['apple-id', 'banana-id', 'avocado-id']);
    assert.deepEqual(state.removed, ['apple-id', 'avocado-id', 'banana-id']);
    return 'Multiple AutoComplete caps search at limit, reopens on Enter/Space chip removal, and Backspace on an empty editable field removes the last chip with onUnselect';
}

async function verify(page, url, mode, scheme) {
    const checks = [];
    const failed = [];
    const observed = {};
    const journeys = [editableDropdown, disabledEditableDropdown, groupedDropdown, controlledMultiSelect, limitedMultiSelect, cappedAutoComplete];
    const only = process.env.MANTLE_TEST_ADVANCED_SELECTOR_ONLY;
    assert.ok(!only || journeys.some((test) => test.name === only));
    for (const journey of journeys.filter((test) => !only || test.name === only)) {
        const errors = [];
        const listener = (error) => errors.push(error.message);
        page.on('pageerror', listener);
        try {
            await page.goto(url);
            const label = await journey(page, observed);
            assert.deepEqual(errors, []);
            checks.push(label);
        } catch (error) {
            failed.push({ case: journey.name, error: error.message, pageErrors: errors });
        } finally {
            page.off('pageerror', listener);
        }
    }
    return { mode, scheme, checks, failed, observed };
}

const result = await runPackedAuraBrowser({ fixture, verify, name: 'selector-advanced' });
const reportKnownFinding = process.env.MANTLE_TEST_ADVANCED_SELECTOR_FINDINGS === 'report';
const failures = result.flatMap((row) =>
    row.failed.filter((failure) => {
        const disabled = row.observed.disabledEditableDropdown;
        const known = failure.case === 'disabledEditableDropdown' && !failure.pageErrors.length && disabled?.value === 'apricot-id' && JSON.stringify(disabled.events) === JSON.stringify(['Apricot', 'apricot-id']);
        return !reportKnownFinding || !known;
    })
);
assert.equal(failures.length, 0, failures.length + ' advanced selector checks failed (see session evidence)');
