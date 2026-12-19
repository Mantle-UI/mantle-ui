/* Packed VirtualScroller behavior with real wheel input, imperative API and controlled lazy loading. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const delay = Number(process.env.MANTLE_TEST_VIRTUAL_DELAY ?? 0);
const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { VirtualScroller } from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const rows=Array.from({length:300},(_,i)=>i);
const grid=Array.from({length:100},(_,y)=>Array.from({length:120},(_,x)=>[y,x]));
const vertical=(value)=>h('div',{style:{height:'30px'}},'Item '+value);
const horizontal=(value)=>h('span',{style:{display:'inline-block',width:'70px',flexShrink:0}},'Column '+value);
function Fixture() {
 const y=useRef();
 const xy=useRef();
 const [loaded,setLoaded]=useState(Array.from({length:300}));
 const [range,setRange]=useState('');
 const [loading,setLoading]=useState(false);
 const lazy=({first,last})=>{
   setRange(first+':'+last);
   setLoading(true);
   setTimeout(()=>{
      setLoaded(current=>current.map((value,index)=>index>=first&&index<last?index:value));
      setLoading(false);
   },180);
 };
 const itemGrid=(row)=>h('div',{style:{height:'30px',display:'flex'}},row.map(([y,x])=>h('span',{key:x,style:{width:'70px',flexShrink:0}},y+':'+x)));
 return h('section',null,
    h('button',{id:'jump-y',onClick:()=>y.current.scrollToIndex(120)},'Jump to 120'),
    h(VirtualScroller,{id:'provided-scroll-y',pt:{root:{id:'scroll-y'}},ref:y,items:rows,itemSize:30,style:{width:'280px',height:'140px'},itemTemplate:vertical}),
    h(VirtualScroller,{id:'provided-scroll-x',pt:{root:{id:'scroll-x'}},items:rows,itemSize:70,orientation:'horizontal',style:{width:'280px',height:'70px'},itemTemplate:horizontal}),
    h('button',{id:'jump-xy',onClick:()=>xy.current.scrollToIndex([36,20])},'Jump grid'),
    h(VirtualScroller,{id:'provided-scroll-xy',pt:{root:{id:'scroll-xy'}},ref:xy,items:grid,itemSize:[30,70],orientation:'both',style:{width:'280px',height:'140px'},itemTemplate:itemGrid}),
    h(VirtualScroller,{id:'provided-scroll-lazy',pt:{root:{id:'scroll-lazy'}},items:loaded,itemSize:30,style:{width:'280px',height:'140px'},itemTemplate:value=>value===undefined?null:vertical(value),lazy:true,step:20,delay:LAZY_DELAY,loading,showLoader:true,onLazyLoad:lazy}),
    h('output',{id:'lazy-range'},range));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const y = page.locator('#scroll-y');
    const x = page.locator('#scroll-x');
    const xy = page.locator('#scroll-xy');
    const lazy = page.locator('#scroll-lazy');
    const range = page.locator('#lazy-range');
    await y.getByText('Item 0', { exact: true }).waitFor();
    assert.ok((await y.locator('.p-virtualscroller-content > *').count()) < 40, 'rendered window must be a subset');
    await page.locator('#jump-y').click();
    await y.getByText('Item 120', { exact: true }).waitFor();
    assert.ok(await y.evaluate((el) => el.scrollTop > 3000));
    assert.equal(await y.getByText('Item 0', { exact: true }).count(), 0);
    await x.scrollIntoViewIfNeeded();
    let bounds = await x.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.wheel(1750, 0);
    await page.waitForFunction(() => document.getElementById('scroll-x').scrollLeft >= 1000);
    await x.getByText('Column 25', { exact: true }).waitFor();
    assert.equal(await x.getByText('Column 0', { exact: true }).count(), 0);
    await page.locator('#jump-xy').click();
    await page.waitForFunction(() => {
        const el = document.getElementById('scroll-xy');
        return el.scrollTop >= 900 && el.scrollLeft >= 1000;
    });
    await xy.getByText('36:20', { exact: true }).waitFor();
    assert.equal(await xy.getByText('0:0', { exact: true }).count(), 0);
    await range.filter({ hasText: '0:20' }).waitFor();
    await lazy.getByText('Item 0', { exact: true }).waitFor();
    await lazy.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    bounds = await lazy.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.wheel(0, 1800);
    await page.waitForFunction(() => document.getElementById('scroll-lazy').scrollTop >= 1700);
    const rangeAdvanced = await page
        .waitForFunction(() => document.getElementById('lazy-range').textContent !== '0:20', undefined, { timeout: 800 })
        .then(
            () => true,
            () => false
        );
    if (!rangeAdvanced && !delay) assert.fail('lazy step scroller did not request offscreen data');
    if (rangeAdvanced) {
        const [first, last] = (await range.textContent()).split(':').map(Number);
        assert.ok(first >= 40 && last > first);
        await lazy.locator('.p-virtualscroller-loader').waitFor();
        await lazy.locator('.p-virtualscroller-loader').waitFor({ state: 'hidden' });
        await lazy.getByText('Item ' + Math.max(first, 60), { exact: true }).waitFor();
    }
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        observed: { delay, rangeAdvanced, directIdForwarded: (await page.locator('#provided-scroll-y').count()) > 0 },
        checks: [
            'imperative vertical scrollToIndex updates mounted range',
            'real horizontal wheel mounts offscreen columns',
            'imperative two-axis index brings grid target into range',
            rangeAdvanced && 'lazy range event changes, custom loading visible then loaded items appear'
        ].filter(Boolean)
    };
}
await runPackedAuraBrowser({ fixture: fixture.replace('LAZY_DELAY', String(delay)), verify: run, name: 'virtual-scroller' });
