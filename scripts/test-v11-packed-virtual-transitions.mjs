/* Props that change on a mounted VirtualScroller; compare actual rendered content, ranges, and node identity. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {VirtualScroller} from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const rows=Array.from({length:120},(_,i)=>i);
const matrix=rows.slice(0,40).map(r=>rows.slice(0,50).map(c=>r+'-'+c));
const geo=(value,key)=>h('span',{key,'data-cell':value,style:{display:'inline-block',width:'44px',flex:'0 0 44px'}},String(value));
const row=(value,options)=>h('div',{'data-row':value,'data-index':options.index,style:{height:'24px'}},String(value));
const grid=(cells)=>h('div',{style:{display:'flex',height:'24px'}},Array.isArray(cells)?cells.map(geo):null);
function Orientation(){
 const ref=useRef();
 const [mode,setMode]=useState('vertical');
 const [dir,setDir]=useState('ltr');
 const [snapshot,setSnapshot]=useState('');
 const both=mode==='both';
 const read=()=>setSnapshot(JSON.stringify(ref.current.getRenderedRange()));
 return h('section',{id:'layout',style:{direction:dir}},
  h(VirtualScroller,{ref,orientation:mode,items:both?matrix:rows,itemSize:both?[24,44]:mode==='horizontal'?44:24,itemTemplate:both?grid:mode==='horizontal'?geo:row,
   scrollHeight:'96px',scrollWidth:'220px',style:{width:'220px',height:'96px'}}),
  h('button',{className:'vertical',onClick:()=>setMode('vertical')},'Vertical'),
  h('button',{className:'both',onClick:()=>setMode('both')},'Both'),
  h('button',{className:'horizontal',onClick:()=>setMode('horizontal')},'Horizontal'),
  h('button',{className:'rtl',onClick:()=>setDir('rtl')},'Right-to-left'),
  h('button',{className:'ltr',onClick:()=>setDir('ltr')},'Left-to-right'),
  h('button',{className:'jump',onClick:()=>ref.current.scrollToIndex(both?[18,24]:24)},'Jump'),
  h('button',{className:'measure',onClick:read},'Measure'),
  h('output',null,snapshot)
 );
}
function AppendLoader(){
 const [loading,setLoading]=useState(false);
 const [step,setStep]=useState(12);
 const [events,setEvents]=useState([]);
 const ref=useRef();
 return h('section',{id:'append-loader'},
  h(VirtualScroller,{ref,items:rows,itemSize:24,itemTemplate:row,appendOnly:true,lazy:true,showLoader:true,delay:35,loading,step,
   scrollHeight:'96px',style:{width:'220px',height:'96px'},onLazyLoad:range=>setEvents(old=>[...old,range])}),
  h('button',{className:'show',onClick:()=>setLoading(true)},'Show loader'),
  h('button',{className:'clear',onClick:()=>setLoading(false)},'Clear loader'),
  h('button',{className:'jump',onClick:()=>ref.current.scrollTo({top:960})},'Jump'),
  h('button',{className:'step',onClick:()=>setStep(7)},'Change step'),
  h('button',{className:'next',onClick:()=>ref.current.scrollTo({top:1560})},'Next'),
  h('output',null,JSON.stringify(events))
 );
}
function ScrollLoader(){
 const ref=useRef();
 return h('section',{id:'append-local-loader'},
  h(VirtualScroller,{ref,items:rows,itemSize:24,itemTemplate:row,appendOnly:true,showLoader:true,delay:480,
    scrollHeight:'96px',style:{width:'220px',height:'96px'}}),
  h('button',{className:'jump',onClick:()=>ref.current.scrollTo({top:960})},'Jump in local list')
 );
}
function App(){return h('main',null,h(Orientation),h(AppendLoader),h(ScrollLoader));}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;
const settle = (page) => page.waitForTimeout(100);
const physical = (zone, sel) =>
    zone.locator('.p-virtualscroller').evaluate((node, selector) => {
        const cell = node.querySelector(selector);
        const a = node.getBoundingClientRect();
        const b = cell?.getBoundingClientRect();
        return { top: node.scrollTop, left: node.scrollLeft, dir: getComputedStyle(node).direction, viewport: !!b && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 };
    }, sel);
async function verify(page, url, mode, scheme) {
    const faults = [];
    page.on('pageerror', (error) => faults.push(error.message));
    await page.goto(url);
    const defects = [];
    const observed = {};
    const layout = page.locator('#layout');
    await layout.locator('[data-row="0"]').waitFor({ state: 'attached' });
    const go = (zone, klass) => zone.locator('button.' + klass).click();
    await go(layout, 'jump');
    await settle(page);
    const initial = await physical(layout, '[data-row="24"]');
    assert.ok(initial.viewport && initial.top >= 576);
    await go(layout, 'rtl');
    await go(layout, 'horizontal');
    if (!faults.length) {
        await go(layout, 'jump');
        await settle(page);
        observed.rtl = await physical(layout, '[data-cell="24"]');
        if (!observed.rtl.viewport || observed.rtl.left >= 0) defects.push('vertical-to-horizontal-rtl');
        await go(layout, 'ltr');
        await go(layout, 'jump');
        await settle(page);
        observed.ltr = await physical(layout, '[data-cell="24"]');
        if (!observed.ltr.viewport || observed.ltr.left <= 0) defects.push('horizontal-direction-switch');
        await go(layout, 'both');
        await settle(page);
    }
    if (!faults.length) {
        await go(layout, 'jump');
        await settle(page);
        observed.grid = await physical(layout, '[data-cell="18-24"]');
        if (!observed.grid.viewport) defects.push('horizontal-to-both');
        await go(layout, 'vertical');
        await settle(page);
    }
    if (!faults.length) {
        await go(layout, 'jump');
        await settle(page);
        observed.vertical = await physical(layout, '[data-row="24"]');
        if (!observed.vertical.viewport) defects.push('both-to-vertical');
    }
    if (faults.length) defects.push('orientation-exception');
    const append = page.locator('#append-loader');
    if (await append.count()) {
        const first = append.locator('[data-row="0"]');
        await first.waitFor({ state: 'attached' });
        const original = await first.elementHandle();
        await go(append, 'jump');
        await settle(page);
        const firstForward = await first.evaluate((node, was) => node === was, original);
        await go(append, 'show');
        await append.locator('.p-virtualscroller-loader').waitFor();
        const during = await original.evaluate((node) => node.isConnected);
        await go(append, 'clear');
        await append.locator('.p-virtualscroller-loader').waitFor({ state: 'hidden' });
        const after = await first.evaluate((node, was) => node === was, original);
        await original.dispose();
        await go(append, 'step');
        await go(append, 'next');
        await settle(page);
        const events = JSON.parse(await append.locator('output').textContent());
        const final = events.at(-1);
        observed.append = { firstForward, during, after, events, visible: await physical(append, '[data-row="65"]') };
        if (!firstForward || !during || !after) defects.push('append-only-controlled-loader-remount');
        if (!final || final.last - final.first !== 7 || !observed.append.visible.viewport) defects.push('changed-step-range');
    }
    const local = page.locator('#append-local-loader');
    if (await local.count()) {
        const first = local.locator('[data-row="0"]');
        await first.waitFor();
        const original = await first.elementHandle();
        await go(local, 'jump');
        const loader = local.locator('.p-virtualscroller-loader');
        await loader.waitFor();
        const during = await original.evaluate((node) => node.isConnected);
        await loader.waitFor({ state: 'hidden' });
        const after = await first.evaluate((node, was) => node === was, original);
        await original.dispose();
        const visible = await physical(local, '[data-row="40"]');
        observed.localLoader = { during, after, visible };
        if (!during || !after) defects.push('append-only-local-loader-remount');
        if (!visible.viewport) defects.push('append-only-local-loader-destination');
    }
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_SCROLL_TRANSITIONS_STRICT === '1') assert.deepEqual(defects, []);
    return { mode, scheme, observed, defects, faults };
}
await runPackedAuraBrowser({ fixture, verify, name: 'virtual-transitions' });
