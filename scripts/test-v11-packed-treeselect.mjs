/* Exercise packed TreeSelect checkbox propagation, filtering, asynchronous expansion and keyboard focus. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { TreeSelect } from '@mantle-ui/react/treeselect';
IMPORT_PRESET
const nodes = [{key:'folder',label:'Folder',children:[{key:'apple',label:'Apple'},{key:'banana',label:'Banana'}]},{key:'lazy',label:'Remote folder',leaf:false}];
function AsyncTree() {
 const [value,setValue] = useState({});
 const [options,setOptions] = useState(nodes);
 const [expandedKeys,setExpanded] = useState({folder:true});
 const [state,setState] = useState('');
 const expand = ({node}) => {
    if(node.key==='lazy' && !node.children) {
       setState('loading');
       setTimeout(()=>{
         setOptions(options=>options.map(option=>option.key==='lazy'?{...option,children:[{key:'remote',label:'Remote child'}]}:option));
         setState('loaded');
       },150);
    }
 };
 return h('section',{id:'tree'},
   h(TreeSelect,{id:'tree-select',inputId:'tree-select-input',filter:true,filterInputAutoFocus:true,resetFilterOnHide:true,
          selectionMode:'checkbox',value,options,expandedKeys,onToggle:event=>setExpanded(event.value),onNodeExpand:expand,onChange:event=>setValue(event.value),placeholder:'Select folder'}),
   h('output',{id:'tree-state'},state),
   h('output',{id:'tree-value'},JSON.stringify(value)));
}
function PlainTree(){
 const [value,setValue] = useState({});
 const options = [{key:'start',label:'Start'},{key:'available',label:'Available'}];
 return h('section',{id:'plain-tree'},
   h(TreeSelect,{id:'plain-select',inputId:'plain-select-input',selectionMode:'checkbox',value,options,onChange:event=>setValue(event.value),placeholder:'Select unfiltered item'}),
   h('output',{id:'plain-value'},JSON.stringify(value)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(AsyncTree),h(PlainTree)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const trigger = page.locator('#tree-select .p-treeselect-trigger');
    const input = page.locator('#tree-select-input');
    const panel = page.locator('.p-treeselect-panel');
    const filtered = panel.locator('input[type=text]');
    const tree = panel.getByRole('tree');
    const node = (name) => tree.getByRole('treeitem', { name, exact: true });
    const check = (name) => node(name).locator('input[type=checkbox]').first();
    const state = (wanted) => page.locator('#tree-state').filter({ hasText: wanted }).waitFor();
    const value = async () => JSON.parse(await page.locator('#tree-value').textContent());
    await trigger.click();
    await panel.waitFor();
    assert.equal(await panel.evaluate((el) => !document.getElementById('app').contains(el)), true);
    await check('Apple').click();
    let selected = await value();
    assert.equal(selected.apple.checked, true);
    assert.deepEqual(selected.folder, { checked: false, partialChecked: true });
    assert.equal(await node('Folder').locator('[data-p-partialchecked=true]').count(), 1);
    await check('Banana').click();
    selected = await value();
    assert.deepEqual(selected.folder, { checked: true, partialChecked: false });
    await check('Folder').click();
    assert.deepEqual(await value(), {});
    await filtered.fill('Apple');
    await node('Apple').waitFor();
    await node('Banana').waitFor({ state: 'hidden' });
    await filtered.press('ArrowDown');
    assert.ok(await tree.evaluate((el) => el.contains(document.activeElement)));
    await page.keyboard.press('Space');
    selected = await value();
    assert.equal(selected.apple?.checked, true);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await input.evaluate((el) => document.activeElement === el), true);
    await trigger.click();
    await panel.waitFor();
    assert.equal(await filtered.inputValue(), '');
    await node('Remote folder').locator('button').first().click();
    await state('loading');
    await state('loaded');
    await node('Remote child').waitFor();
    await check('Remote child').click();
    selected = await value();
    assert.equal(selected.remote.checked, true);
    assert.equal(selected.lazy.checked, true);
    await trigger.click();
    await panel.waitFor({ state: 'hidden' });
    await page.locator('#plain-select .p-treeselect-trigger').click();
    await panel.waitFor();
    assert.ok(await tree.evaluate((el) => el.contains(document.activeElement)), 'An unfiltered popup moves focus into the tree.');
    await page.keyboard.press('ArrowDown');
    assert.ok(await node('Available').evaluate((el) => el === document.activeElement));
    await page.keyboard.press('Space');
    assert.equal(JSON.parse(await page.locator('#plain-value').textContent()).available?.checked, true);
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.ok(await page.locator('#plain-select-input').evaluate((el) => el === document.activeElement));
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'portaled tree; child selection marks parent partially then fully checked, parent uncheck cascades',
            'filter hides siblings, ArrowDown focuses results, Space toggles; Escape restores focus and filter resets',
            'lazy expand callback loads child; selecting loaded child updates controlled parent state',
            'unfiltered pointer-open supports ArrowDown/Space selection and Escape restores trigger focus'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'treeselect' });
