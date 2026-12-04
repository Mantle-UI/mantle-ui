/* Packed list and tree controls: filter, transfer/reorder, and lazy tree selection. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { OrderList } from '@mantle-ui/react/orderlist';
import { PickList } from '@mantle-ui/react/picklist';
import { TreeTable } from '@mantle-ui/react/treetable';
import { Column } from '@mantle-ui/react/column';
IMPORT_PRESET
const sample=[{id:1,label:'Alpha'},{id:2,label:'Beta'},{id:3,label:'Gamma'}];
const label=item=>h('span',null,item.label);
function Fixture() {
  const [order,setOrder]=useState(sample);
  const [source,setSource]=useState(sample.slice(0,2));
  const [target,setTarget]=useState(sample.slice(2));
  const [tree,setTree]=useState([{key:'root',data:{name:'Remote node'},leaf:false}]);
  const [expanded,setExpanded]=useState({});
  const [selected,setSelected]=useState(null);
  const [status,setStatus]=useState('');
  return h('section',null,
    h('div',{id:'order'},h(OrderList,{value:order,onChange:event=>setOrder(event.value),dataKey:'id',itemTemplate:label,filter:true,filterBy:'label',filterPlaceholder:'Filter order'}),h('output',null,order.map(x=>x.label).join(','))),
    h('div',{id:'pick'},h(PickList,{source,target,onChange:event=>{setSource(event.source);setTarget(event.target);},dataKey:'id',itemTemplate:label,filter:true,filterBy:'label',sourceFilterPlaceholder:'Filter source',targetFilterPlaceholder:'Filter target',showSourceControls:false,showTargetControls:false}),h('output',null,source.map(x=>x.label).join(',')+' -> '+target.map(x=>x.label).join(','))),
    h('div',{id:'tree-table'},
      h(TreeTable,{value:tree,lazy:true,expandedKeys:expanded,onToggle:event=>setExpanded(event.value),selectionMode:'single',selectionKeys:selected,onSelectionChange:event=>setSelected(event.value),
          onExpand:({node})=>{if(!node.children){setStatus('loading');setTimeout(()=>{setTree(rows=>rows.map(item=>item.key===node.key?{...item,children:[{key:'child',data:{name:'Fetched child'},leaf:true}]}:item));setStatus('loaded');},180);}}},
          h(Column,{field:'name',header:'Name',expander:true})),
      h('output',null,status+' '+(selected??''))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const order = page.locator('#order');
    const filter = order.getByPlaceholder('Filter order');
    const moveUp = order.getByRole('button', { name: /move up/i });
    await filter.waitFor();
    assert.ok(await moveUp.isDisabled());
    await filter.fill('Beta');
    await order.getByRole('option', { name: 'Beta' }).waitFor();
    await order.getByRole('option', { name: 'Alpha' }).waitFor({ state: 'hidden' });
    await filter.fill('');
    const beta = order.getByRole('option', { name: 'Beta' });
    await beta.click();
    assert.equal(await beta.getAttribute('aria-selected'), 'true');
    await moveUp.click();
    assert.equal(await order.locator('output').textContent(), 'Beta,Alpha,Gamma');
    assert.equal(await order.getByRole('option').first().innerText(), 'Beta');
    const pick = page.locator('#pick');
    const list = pick.getByRole('listbox');
    const source = list.first();
    const target = list.last();
    const filterSource = pick.getByPlaceholder('Filter source');
    await filterSource.fill('Beta');
    await source.getByRole('option', { name: 'Beta' }).waitFor();
    await source.getByRole('option', { name: 'Alpha' }).waitFor({ state: 'hidden' });
    await source.getByRole('option', { name: 'Beta' }).click();
    await pick.getByRole('button', { name: /move to target/i }).click();
    await target.getByRole('option', { name: 'Beta' }).waitFor();
    assert.equal(await pick.locator('output').textContent(), 'Alpha -> Gamma,Beta');
    await target.getByRole('option', { name: 'Beta' }).click();
    await pick.getByRole('button', { name: /move to source/i }).click();
    await source.getByRole('option', { name: 'Beta' }).waitFor();
    assert.equal(await pick.locator('output').textContent(), 'Alpha,Beta -> Gamma');
    const tt = page.locator('#tree-table');
    const toggler = tt.locator('.p-treetable-toggler').first();
    await toggler.click();
    await tt.locator('output').filter({ hasText: 'loading' }).waitFor();
    const child = tt.getByRole('row').filter({ hasText: 'Fetched child' });
    await child.waitFor();
    await child.click();
    await tt.locator('output').filter({ hasText: 'loaded child' }).waitFor();
    assert.equal(await child.getAttribute('aria-selected'), 'true');
    await toggler.click();
    await child.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: ['OrderList filters and controls track selection and reorder the actual item order', 'PickList filtered transfer and reverse transfer maintain both controlled lists', 'TreeTable lazy async expand, selecting loaded row, and collapse']
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'lists-and-tree-table' });
