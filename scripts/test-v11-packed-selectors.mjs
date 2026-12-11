/* Exercise selector async, keyboard and portal behavior against the packed public entries. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { AutoComplete } from '@mantle-ui/react/autocomplete';
import { Dropdown } from '@mantle-ui/react/dropdown';
import { MultiSelect } from '@mantle-ui/react/multiselect';
IMPORT_PRESET
const choices = [{ label:'Apple',value:'apple' },{ label:'Apricot',value:'apricot',disabled:true },{ label:'Banana',value:'banana' }];
function AsyncAutoComplete() {
 const [value,setValue] = useState('');
 const [events,setEvents] = useState('');
 const [suggestions,setSuggestions] = useState([]);
 const fetchSuggestions = ({query}) => {
    setEvents('loading '+query);
    setTimeout(()=>{
       setSuggestions(choices.filter(choice=>choice.label.toLowerCase().startsWith(query.toLowerCase())).map(choice=>choice.label));
       setEvents('loaded '+query);
    },180);
 };
 return h('section', { id:'async' },
    h(AutoComplete,{inputId:'async-input',value,suggestions,onChange:event=>setValue(event.value),completeMethod:fetchSuggestions,delay:70,minLength:2,showEmptyMessage:true,emptyMessage:'No matches',forceSelection:true}),
    h('output',{'data-field':'events'},events),
    h('output',{'data-field':'value'},String(value??'')),
    h('button',{id:'outside'},'Outside'));
}
function ChoiceFixture({ multi }) {
 const [value,setValue] = useState(multi?[]:null);
 return h('section',{id:multi?'multi':'single'},
   h(multi?MultiSelect:Dropdown,{inputId:multi?'multi-value':'single-value',value,options:choices,onChange:event=>setValue(event.value),optionDisabled:'disabled',filter:true,filterBy:'label',filterInputAutoFocus:true,resetFilterOnHide:true,placeholder:'Select'}),
   h('output',{'data-field':'value'},multi?value.join(', '):String(value??'')));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(AsyncAutoComplete),h(ChoiceFixture,{multi:false}),h(ChoiceFixture,{multi:true})));
`;
const field = (page, id, name) => page.locator('#' + id + ' output[data-field=' + name + ']');
async function waitOutput(page, id, name, wanted) {
    const target = field(page, id, name);
    if (!wanted) await page.waitForFunction(({ id, name }) => document.querySelector('#' + id + ' output[data-field=' + name + ']')?.textContent === '', { id, name });
    else await target.filter({ hasText: wanted }).waitFor();
    assert.equal(await target.textContent(), wanted);
}
async function run(page, url, mode, scheme) {
    const errors = [];
    const result = { mode, scheme, checks: [] };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const input = page.locator('#async-input');
    const aPanel = page.locator('.p-autocomplete-panel');
    await input.fill('a');
    await page.waitForTimeout(100);
    await waitOutput(page, 'async', 'events', '');
    assert.equal(await aPanel.count(), 0);
    await input.fill('ap');
    await waitOutput(page, 'async', 'events', 'loading ap');
    await waitOutput(page, 'async', 'events', 'loaded ap');
    await aPanel.waitFor();
    assert.equal(await aPanel.evaluate((el) => !document.getElementById('app').contains(el)), true);
    assert.deepEqual(await aPanel.getByRole('option').allTextContents(), ['Apple', 'Apricot']);
    await input.press('ArrowDown');
    await input.press('Enter');
    await waitOutput(page, 'async', 'value', 'Apple');
    await aPanel.waitFor({ state: 'hidden' });
    result.checks.push('minimum input length, delayed async results, body portal and keyboard selection');
    await input.fill('zz');
    await waitOutput(page, 'async', 'events', 'loaded zz');
    await aPanel.getByText('No matches', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Outside' }).click();
    await waitOutput(page, 'async', 'value', '');
    assert.equal(await input.inputValue(), '');
    await aPanel.waitFor({ state: 'hidden' });
    result.checks.push('force-selection clears invalid query on blur; no-match message rendered');
    for (const [id, panelClass] of [
        ['single', '.p-dropdown-panel'],
        ['multi', '.p-multiselect-panel']
    ]) {
        const fixtureRoot = page.locator('#' + id);
        const control = fixtureRoot.locator('#' + id + '-value');
        const panel = page.locator(panelClass);
        await control.focus();
        await page.keyboard.press('ArrowDown');
        await panel.waitFor();
        assert.equal(await panel.evaluate((el) => !document.getElementById('app').contains(el)), true);
        const filter = panel.locator('input[type=text]');
        await filter.fill('Apr');
        const disabled = panel.getByText('Apricot', { exact: true });
        await disabled.waitFor();
        await panel.getByText('Apple', { exact: true }).waitFor({ state: 'hidden' });
        await disabled.click({ force: true });
        assert.equal(await field(page, id, 'value').textContent(), '');
        await filter.fill('Ban');
        const choice = panel.getByRole('option', { name: 'Banana' });
        await choice.waitFor();
        await filter.press('ArrowDown');
        await page.keyboard.press('Enter');
        await waitOutput(page, id, 'value', 'banana');
        if (id === 'multi') await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        assert.equal(await control.evaluate((el) => document.activeElement === el), true);
        await control.focus();
        await page.keyboard.press('ArrowDown');
        await panel.waitFor();
        assert.equal(await panel.locator('input[type=text]').inputValue(), '');
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        result.checks.push(id + ' filter, disabled option click ignored, keyboard selection, Escape and focus restoration, reset filter');
    }
    assert.deepEqual(errors, []);
    return result;
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'selectors' });
