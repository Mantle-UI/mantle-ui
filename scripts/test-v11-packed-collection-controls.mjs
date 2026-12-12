/* Packed DataView, DataScroller and Paginator interaction outside their docs demos. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { DataView, DataViewLayoutOptions } from '@mantle-ui/react/dataview';
import { DataScroller } from '@mantle-ui/react/datascroller';
import { Paginator } from '@mantle-ui/react/paginator';
IMPORT_PRESET
const values=Array.from({length:9},(_,i)=>i+1);
function Fixture() {
    const [layout,setLayout]=useState('list');
    const [page,setPage]=useState(0);
    const [limit,setLimit]=useState(2);
    const [results,setResults]=useState([]);
    const [fetchState,setFetchState]=useState('');
    const scroller=useRef();
    return h('section',null,
      h('div',{id:'data-view'},h(DataViewLayoutOptions,{layout,onChange:event=>setLayout(event.value)}),
          h(DataView,{layout,value:values.slice(0,3),itemTemplate:(item,mode)=>h('div',{'data-layout':mode},mode+' '+item)})),
      h('div',{id:'manual-scroller'},
          h(DataScroller,{ref:scroller,loader:true,lazy:true,rows:2,value:results,itemTemplate:item=>h('p',null,'Loaded '+item),
            onLazyLoad:({first,rows})=>{setFetchState('request '+first);setTimeout(()=>{setResults(items=>[...items,...values.slice(first,first+rows)]);setFetchState('ready '+first);},150);}}),
          h('button',{id:'load-next',onClick:()=>scroller.current.load()},'Load next records'),
          h('output',null,fetchState)),
      h('div',{id:'page-control'},
          h(Paginator,{first:page,rows:limit,totalRecords:9,rowsPerPageOptions:[2,4],template:'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',onPageChange:event=>{setPage(event.first);setLimit(event.rows);}}),
          h('output',null,page+':'+limit)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const view = page.locator('#data-view');
    const layoutControls = view.getByRole('button');
    await view.getByText('list 1', { exact: true }).waitFor();
    await layoutControls.last().click();
    await view.getByText('grid 1', { exact: true }).waitFor();
    assert.equal(await view.locator('[data-layout=grid]').count(), 3);
    await layoutControls.first().press('Enter');
    await view.getByText('list 1', { exact: true }).waitFor();

    const loaded = page.locator('#manual-scroller');
    const load = page.locator('#load-next');
    await loaded.getByText('Loaded 2', { exact: true }).waitFor();
    assert.equal(await loaded.locator('output').textContent(), 'ready 0');
    await load.press('Enter');
    await loaded.getByText('Loaded 4', { exact: true }).waitFor();
    assert.equal(await loaded.locator('output').textContent(), 'ready 2');
    await load.click();
    await loaded.getByText('Loaded 6', { exact: true }).waitFor();
    assert.equal(await loaded.locator('output').textContent(), 'ready 4');
    assert.equal(await loaded.getByText('Loaded 1', { exact: true }).count(), 1);

    const pageControl = page.locator('#page-control');
    const current = pageControl.locator('output');
    const prev = pageControl.locator('.p-paginator-prev');
    const next = pageControl.locator('.p-paginator-next');
    assert.ok(await prev.isDisabled());
    await next.press('Space');
    assert.equal(await current.textContent(), '2:2');
    await pageControl.locator('.p-paginator-last').click();
    assert.equal(await current.textContent(), '8:2');
    assert.ok(await next.isDisabled());
    await pageControl.locator('.p-dropdown').click();
    await page.getByRole('option', { name: '4', exact: true }).click();
    assert.equal(await current.textContent(), '0:4');
    assert.ok(await prev.isDisabled());
    assert.ok(await next.isEnabled());
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: ['DataView layout buttons change all rendered items between list and grid', 'DataScroller public load() triggers distinct lazy ranges and retains prior rows', 'Paginator keyboard next, pointer last, edge disabled and page-size reset']
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'collection-controls' });
