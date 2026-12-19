/* Lazy VirtualScroller and DataTable controlled loading in an exact package. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {VirtualScroller} from '@mantle-ui/react/virtualscroller';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET
const values=Array.from({length:300},(_,index)=>({id:index,name:'Item '+index}));
const renderRow=value=>h('div',{style:{height:'30px'}},value.name);
function Standalone({id,delay,step,showLoader}){
 const [requests,setRequests]=useState([]);
 return h('div',{id},
   h(VirtualScroller,{items:values,style:{width:'280px',height:'146px'},itemSize:30,lazy:true,step,delay,showLoader,itemTemplate:renderRow,onLazyLoad:({first,last})=>setRequests(current=>[...current,first+':'+last])}),
   h('output',null,requests.join(',')));
}
function Table(){
 const [loading,setLoading]=useState(false);
 const [requests,setRequests]=useState([]);
 const timer=useRef(null);
 const lazy=({first,last})=>{
   setRequests(current=>[...current,first+':'+last]);
   setLoading(true);
   clearTimeout(timer.current);
   timer.current=setTimeout(()=>setLoading(false),700);
 };
 return h('section',{id:'table'},
   h(DataTable,{value:values,scrollable:true,scrollHeight:'170px',virtualScrollerOptions:{itemSize:46,lazy:true,delay:260,loading,showLoader:true,onLazyLoad:lazy,loadingTemplate:()=>h('span',{'data-table-loader':true},'Loading data')}},
      h(Column,{field:'name',header:'Record',style:{height:'46px'}})),
   h('output',null,requests.join(',')+' / '+String(loading)));
}
function Fixture(){
 return h('main',null,
   h(Standalone,{id:'delayed-step',delay:260,step:20,showLoader:false}),
   h(Standalone,{id:'zero-step',delay:0,step:20,showLoader:false}),
   h(Standalone,{id:'internal-loader',delay:260,showLoader:true}),
   h(Table));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function wheel(page, scroller, delta) {
    await scroller.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const bounds = await scroller.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.wheel(0, delta);
}
async function waitForProgress(page, selector, old, timeout = 1700) {
    return page
        .waitForFunction(({ selector, old }) => document.querySelector(selector).textContent !== old, { selector, old }, { timeout })
        .then(
            () => true,
            () => false
        );
}
async function run(page, url, mode, scheme) {
    const red = process.env.MANTLE_TEST_SCROLL_DEBOUNCE_BASELINE === '1';
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const observed = {};
    for (const id of ['delayed-step', 'zero-step', 'internal-loader']) {
        const root = page.locator('#' + id);
        const scroller = root.locator('.p-virtualscroller');
        const out = root.locator('output');
        const loader = scroller.locator('.p-virtualscroller-loader');
        await root.getByText('Item 0', { exact: true }).waitFor();
        const old = await out.textContent();
        assert.ok(old.startsWith('0:'));
        await wheel(page, scroller, 1800);
        await page.waitForFunction((id) => document.querySelector('#' + id + ' .p-virtualscroller').scrollTop >= 1600, id);
        if (id === 'internal-loader') await loader.waitFor();
        const advanced = await waitForProgress(page, '#' + id + ' output', old);
        const cleared =
            id !== 'internal-loader' ||
            (await loader.waitFor({ state: 'hidden', timeout: 1200 }).then(
                () => true,
                () => false
            ));
        observed[id] = { advanced, cleared, firstFollowup: (await out.textContent()).split(',').at(-1) };
        if (!red || id === 'zero-step') {
            assert.ok(advanced, id + ' must request the incoming range');
            assert.ok(cleared, id + ' must not stick showing the previous range loader');
            assert.ok(Number(observed[id].firstFollowup.split(':')[0]) >= 40);
            await root.getByText('Item 60', { exact: true }).waitFor();
            const latest = await out.textContent();
            await wheel(page, scroller, 1800);
            assert.equal(await waitForProgress(page, '#' + id + ' output', latest), true);
            if (id === 'internal-loader') await loader.waitFor({ state: 'hidden' });
            await root.getByText('Item 120', { exact: true }).waitFor();
        }
    }
    const table = page.locator('#table');
    const scroller = table.locator('.p-virtualscroller');
    const loader = table.locator('[data-table-loader]').first();
    await table.getByText('Item 0', { exact: true }).waitFor();
    const oldTable = await table.locator('output').textContent();
    await wheel(page, scroller, 2000);
    await table.locator('output').filter({ hasText: '/ true' }).waitFor();
    await loader.waitFor();
    await page.waitForTimeout(320);
    assert.ok(await loader.isVisible(), 'controlled loader remains until consumer fetch resolves; debounce cannot clear it');
    await table.locator('output').filter({ hasText: '/ false' }).waitFor();
    await loader.waitFor({ state: 'hidden' });
    const nowTable = await table.locator('output').textContent();
    assert.notEqual(nowTable, oldTable);
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        observed,
        checks: red
            ? []
            : [
                  'Standalone lazy 20-item steps advance with delay and with zero delay over two actual wheel ranges',
                  'Standalone lazy unowned loader mounts during positive delay and clears after each of two wheel ranges',
                  'DataTable explicitly controlled loading stays visible through the debounce and clears only when the consumer resolves it'
              ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'virtual-delay' });
