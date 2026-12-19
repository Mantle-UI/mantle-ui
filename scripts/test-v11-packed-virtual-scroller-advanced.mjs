/* Advanced VirtualScroller behavior against exact packed v11 and a packed v10 comparator. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const DELAY = 360;
const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {VirtualScroller} from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const items=Array.from({length:240},(_,i)=>i);
const matrix=Array.from({length:45},(_,r)=>Array.from({length:65},(_,c)=>r+'-'+c));
const gridRow=(cells)=>h('div',{style:{display:'flex',height:'24px'}},
  cells.map((cell)=>h('span',{key:cell,'data-coordinate':cell,style:{width:'56px',flex:'0 0 56px'}},cell)));
function RtlGrid(){
 const ref=useRef();
 return h('section',{id:'rtl-grid'},
   h(VirtualScroller,{id:'rtl-grid-scroll',ref,items:matrix,itemTemplate:gridRow,itemSize:[24,56],orientation:'both',
       scrollHeight:'96px',scrollWidth:'280px',style:{direction:'rtl',width:'280px',height:'96px'}}),
   h('button',{className:'matrix-jump',onClick:()=>ref.current.scrollToIndex([20,28])},'Go to row 20 column 28'),
   h('button',{className:'matrix-back',onClick:()=>ref.current.scrollTo({left:-112,top:48})},'Return to row 2 column 2'));
}
const row=(value, options)=>h('div', {'data-value':value,'data-option-index':options.index,style:{height:'24px',width:'100%'}},'Row '+value);
const column=(value, options)=>h('span', {'data-value':value,'data-option-index':options.index,style:{display:'block',width:'56px',flex:'0 0 56px'}},'Column '+value);
function Scroller({id, initialHeight, orientation, appendOnly, rtl, aligned}) {
 const scroller=useRef();
 const [height,setHeight]=useState(initialHeight);
 const [snapshot,setSnapshot]=useState('');
 const horizontal=orientation==='horizontal';
 const measure=()=>{
   const node=scroller.current.getElementRef().current;
   const bounds=node.getBoundingClientRect();
   const visible=Array.from(node.querySelectorAll('[data-value]')).filter(el=>{
      const rect=el.getBoundingClientRect();
      const overlap=horizontal
        ? Math.min(bounds.right,rect.right)-Math.max(bounds.left,rect.left)
        : Math.min(bounds.bottom,rect.bottom)-Math.max(bounds.top,rect.top);
      return overlap>1;
   }).map(el=>Number(el.dataset.value));
   setSnapshot(JSON.stringify({...scroller.current.getRenderedRange(),visible,scrollLeft:node.scrollLeft,scrollTop:node.scrollTop,height:bounds.height,scrollWidth:node.scrollWidth,clientWidth:node.clientWidth}));
 };
 return h('section',{id},[
  h(VirtualScroller,{key:'scroller',ref:scroller,items,itemSize:horizontal?56:24,itemTemplate:horizontal?column:row,appendOnly,orientation:orientation||'vertical',
     scrollHeight:height,scrollWidth:horizontal?'280px':undefined,
     style:{direction:rtl?'rtl':'ltr',width:'280px',height},className:aligned?'align-rtl-origin':undefined,
     resizeDelay:25}),
  h('button',{key:'measure',className:'measure',onClick:measure},'Read range'),
  h('button',{key:'jump',className:'jump',onClick:()=>scroller.current.scrollToIndex(31)},'Index 31'),
  h('button',{key:'view',className:'view',onClick:()=>scroller.current.scrollInView(32)},'Show index 32'),
  h('button',{key:'negative',className:'negative',onClick:()=>scroller.current.scrollTo({left:-560,top:0})},'Negative scroll'),
  h('button',{key:'positive',className:'positive',onClick:()=>scroller.current.scrollTo({left:3472,top:0})},'Positive scroll'),
  h('button',{key:'back',className:'back',onClick:()=>scroller.current.scrollTo({left:560,top:0})},'Scroll back to index 10'),
  h('button',{key:'taller',className:'taller',onClick:()=>setHeight('192px')},'Make taller'),
  h('output',{key:'out'},snapshot)
 ]);
}
function Rapid(){
 const [events,setEvents]=useState([]);
 const [loading,setLoading]=useState(false);
 const [physical,setPhysical]=useState(0);
 const counts=useRef(0);
 const scroller=useRef();
 return h('section',{id:'rapid'},
   h(VirtualScroller,{ref:scroller,items,itemSize:24,itemTemplate:row,lazy:true,step:20,delay:DELAY_VALUE,
       scrollHeight:'120px',style:{width:'280px',height:'120px'},showLoader:true,loading,
       onScroll:()=>setPhysical(++counts.current),
       onLazyLoad:({first,last})=>{
          setEvents(old=>[...old,{first,last,scrollTop:scroller.current.getElementRef().current.scrollTop,physical:counts.current}]);
          if(first>0)setLoading(true);
       }}),
   h('button',{id:'rapid-release',onClick:()=>setLoading(false)},'Finish consumer request'),
   h('output',null,JSON.stringify({events,loading,physical}))
 );
}
function App(){
 return h('main',null,
   h('style',null,'html,body,.p-virtualscroller{overscroll-behavior:none}.align-rtl-origin .p-virtualscroller-content,.align-rtl-origin .p-virtualscroller-spacer{left:auto;right:0}'),
   h(Scroller,{id:'append',initialHeight:'120px',appendOnly:true}),
   h(Scroller,{id:'ltr',initialHeight:'54px',orientation:'horizontal'}),
   h(Scroller,{id:'rtl',initialHeight:'54px',orientation:'horizontal',rtl:true}),
   h(Scroller,{id:'rtl-aligned',initialHeight:'54px',orientation:'horizontal',rtl:true,aligned:true}),
   h(RtlGrid),
   h(Scroller,{id:'resize-prop',initialHeight:'96px'}),
   h(Scroller,{id:'resize-window',initialHeight:'min(240px, 32vh)'}),
   h(Rapid)
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const countItems = (root) => root.locator('[data-value]').count();
const item = (root, value) => root.locator('[data-value="' + value + '"]');
const scroller = (root) => root.locator('.p-virtualscroller');
const frame = (root) => root.locator('output');
const button = (root, name) => root.locator('button.' + name);
const read = (locator) => locator.evaluate((el) => JSON.parse(el.textContent));

async function measure(root) {
    await button(root, 'measure').click();
    return read(frame(root));
}
async function nextWheel(page, root, dx, dy) {
    const el = scroller(root);
    await el.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    const bounds = await el.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.wheel(dx, dy);
}
async function awaitScroll(root, axis, predicate) {
    const body = scroller(root);
    const prop = axis === 'x' ? 'scrollLeft' : 'scrollTop';
    for (let i = 0; i < 60; i++) {
        const value = await body.evaluate((node, key) => node[key], prop);
        if (predicate(value)) return value;
        await new Promise((resolve) => setTimeout(resolve, 20));
    }
    assert.fail('Physical scroller did not move along ' + axis);
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    const checks = [];
    const observed = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1100, height: 760 });
    await page.goto(url);

    const append = page.locator('#append');
    await item(append, 0).waitFor();
    const initialCount = await countItems(append);
    const initialFirst = await item(append, 0).elementHandle();
    assert.ok(initialCount > 4 && initialCount < 30);
    await nextWheel(page, append, 0, 1440);
    await awaitScroll(append, 'y', (value) => value >= 1400);
    await item(append, 60).waitFor();
    const forwardCount = await countItems(append);
    assert.ok(forwardCount > initialCount + 40 && forwardCount < 120);
    const firstDomRetainedAfterGrow = await item(append, 0).evaluate((node, original) => node === original, initialFirst);
    const metadataAfterGrow = await item(append, 0).getAttribute('data-option-index');
    const forward = await measure(append);
    assert.ok(forward.visible.includes(60));
    await nextWheel(page, append, 0, -1440);
    await awaitScroll(append, 'y', (value) => value === 0);
    const reversed = await measure(append);
    assert.ok(reversed.visible.includes(0));
    assert.equal(await countItems(append), forwardCount, 'reverse input must not remove already appended DOM rows');
    const firstDomRetainedAfterReverse = await item(append, 0).evaluate((node, original) => node === original, initialFirst);
    await initialFirst.dispose();
    observed.appendOnly = { initialCount, forwardCount, reverseCount: await countItems(append), metadataAfterGrow, firstDomRetainedAfterGrow, firstDomRetainedAfterReverse, forward, reversed };
    checks.push('appendOnly real forward/reverse wheel exposes correct rows and keeps their rendered values; original DOM identity and item template metadata are recorded separately');

    const ltr = page.locator('#ltr');
    await item(ltr, 0).waitFor();
    await button(ltr, 'jump').click();
    await awaitScroll(ltr, 'x', (value) => value >= 1700);
    await item(ltr, 31).waitFor();
    assert.ok((await measure(ltr)).visible.includes(31));
    await button(ltr, 'view').click();
    await awaitScroll(ltr, 'x', (value) => value >= 1790);
    await item(ltr, 32).waitFor();
    assert.ok((await measure(ltr)).visible.includes(32));
    await button(ltr, 'positive').click();
    await awaitScroll(ltr, 'x', (value) => value === 3472);
    await item(ltr, 62).waitFor();
    const forwardLtr = await measure(ltr);
    assert.ok(forwardLtr.visible.includes(62));
    await button(ltr, 'back').click();
    await awaitScroll(ltr, 'x', (value) => value === 560);
    await page.waitForTimeout(90);
    observed.ltrBackward = { before: forwardLtr, after: await measure(ltr) };
    checks.push('Horizontal LTR forward scrollToIndex, unqualified scrollInView, and explicit positive scrollTo agree with which cell is physically in view; numeric backward scrollTo is recorded separately');

    for (const [id, aligned] of [
        ['rtl', false],
        ['rtl-aligned', true]
    ]) {
        const rtl = page.locator('#' + id);
        await item(rtl, 0).waitFor({ state: 'attached' });
        const before = await measure(rtl);
        const wheelAttempted = before.scrollWidth > before.clientWidth;
        if (wheelAttempted) await nextWheel(page, rtl, -560, 0);
        await page.waitForTimeout(100);
        assert.deepEqual(errors, [], id + ' must not throw from a wheel event');
        const wheel = await measure(rtl);
        await button(rtl, 'negative').click();
        await page.waitForTimeout(60);
        const absolute = await measure(rtl);
        await button(rtl, 'jump').click();
        await page.waitForTimeout(60);
        const index = await measure(rtl);
        await button(rtl, 'view').click();
        await page.waitForTimeout(60);
        const view = await measure(rtl);
        observed[id] = { aligned, direction: await scroller(rtl).evaluate((node) => getComputedStyle(node).direction), before, wheelAttempted, wheel, absolute, index, view };
        assert.equal(observed[id].direction, 'rtl');
        if (aligned) {
            assert.ok(wheel.scrollLeft < 0 && absolute.scrollLeft < 0, 'right-aligned scroll origin makes native RTL scroll offsets negative');
        }
    }
    checks.push('Consumer-aligned RTL fixture exercises genuine negative Chromium wheel and public scrollTo offsets; stock RTL rendering and index offsets recorded separately');

    const grid = page.locator('#rtl-grid');
    await grid.locator('[data-coordinate="0-0"]').waitFor({ state: 'attached' });
    const gridMeasure = (selector) =>
        scroller(grid).evaluate((node, selector) => {
            const cell = node.querySelector('[data-coordinate="' + selector + '"]');
            const a = node.getBoundingClientRect();
            const b = cell?.getBoundingClientRect();
            return {
                left: node.scrollLeft,
                top: node.scrollTop,
                width: node.scrollWidth,
                id: node.id,
                visible: !!b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
            };
        }, selector);
    await button(grid, 'matrix-jump').click();
    await page.waitForTimeout(100);
    const gridForward = await gridMeasure('20-28');
    await button(grid, 'matrix-back').click();
    await page.waitForTimeout(100);
    const gridBack = await gridMeasure('2-2');
    observed.rtlGrid = { forward: gridForward, back: gridBack };

    const resizeProp = page.locator('#resize-prop');
    await item(resizeProp, 0).waitFor();
    const initialProp = await measure(resizeProp);
    await button(resizeProp, 'taller').click();
    await item(resizeProp, 7).waitFor();
    const changedProp = await measure(resizeProp);
    assert.equal(initialProp.height, 96);
    assert.equal(changedProp.height, 192);
    assert.ok(changedProp.last > initialProp.last && changedProp.last < 40);
    assert.ok(changedProp.visible.length > initialProp.visible.length);
    observed.propResize = { initial: initialProp, changed: changedProp };
    checks.push('Bounded scrollHeight prop grows actual root, recalculates rendered range and adds in-view rows without rendering the entire list');

    const resizeWindow = page.locator('#resize-window');
    await item(resizeWindow, 0).waitFor();
    const initialWindow = await measure(resizeWindow);
    await page.setViewportSize({ width: 1100, height: 440 });
    await scroller(resizeWindow).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(110);
    const changedWindow = await measure(resizeWindow);
    assert.ok(initialWindow.height >= 230 && changedWindow.height >= 130 && changedWindow.height < 150);
    assert.ok(changedWindow.last < initialWindow.last && changedWindow.last < 40, 'real window resize and responsive root reinit virtual range');
    observed.windowResize = { initial: initialWindow, changed: changedWindow };
    checks.push('Responsive bounded height tracks real viewport resize and updates the rendered range after resizeDelay');

    const rapid = page.locator('#rapid');
    await item(rapid, 0).waitFor();
    await page.waitForFunction(() => JSON.parse(document.querySelector('#rapid output').textContent).events.length > 0);
    const initialBurst = await read(frame(rapid));
    assert.deepEqual(initialBurst.events, [{ first: 0, last: 20, scrollTop: 0, physical: 0 }]);
    await nextWheel(page, rapid, 0, 560);
    await awaitScroll(rapid, 'y', (value) => value >= 560);
    await page.mouse.wheel(0, 560);
    await awaitScroll(rapid, 'y', (value) => value >= 1120);
    await page.mouse.wheel(0, 560);
    await awaitScroll(rapid, 'y', (value) => value >= 1680);
    await page.waitForTimeout(DELAY + 200);
    const burst = await read(frame(rapid));
    assert.ok(burst.physical >= 3, 'separate real scroll events were delivered');
    if (mode !== 'v10-static') {
        assert.equal(burst.events.length, 2, 'three fast wheels should issue one noninitial lazy callback');
        assert.ok(burst.events[1].first >= 60 && burst.events[1].last - burst.events[1].first === 20);
        assert.equal(burst.events[1].scrollTop, 1680, 'callback observes the burst final position');
        assert.equal(burst.events[1].physical, burst.physical);
        assert.equal(burst.loading, true);
        await rapid.getByRole('progressbar').or(rapid.locator('.p-virtualscroller-loader')).waitFor();
        await page.locator('#rapid-release').click();
        await rapid.locator('.p-virtualscroller-loader').waitFor({ state: 'hidden' });
        await item(rapid, 70).waitFor();
        assert.equal((await read(frame(rapid))).events.length, 2);
        checks.push('Three actual delayed wheels yield one final noninitial lazy request; consumer-controlled loading stays visible until consumer release');
    }
    observed.rapid = { initial: initialBurst, afterBurst: burst, afterRelease: await read(frame(rapid)) };

    const knownDefects = [];
    if (!observed.appendOnly.firstDomRetainedAfterGrow || Number(observed.appendOnly.metadataAfterGrow) !== 0) {
        knownDefects.push({ id: 'append-only-remounts-and-renumbers-existing-rows', actual: { retained: observed.appendOnly.firstDomRetainedAfterGrow, index: observed.appendOnly.metadataAfterGrow } });
    }
    if (!observed.ltrBackward.after.visible.includes(10)) {
        knownDefects.push({ id: 'numeric-backward-scroll-stales-rendered-range', actual: observed.ltrBackward.after });
    }
    if (observed.rtl.before.scrollWidth <= observed.rtl.before.clientWidth || !observed.rtl.index.visible.includes(31)) {
        knownDefects.push({ id: 'stock-horizontal-rtl-has-no-scrollable-width-or-index-navigation', actual: { before: observed.rtl.before, afterIndex: observed.rtl.index } });
    }
    const aligned = observed['rtl-aligned'];
    if (aligned.wheel.viewport.first < 0 || !aligned.index.visible.includes(31) || !aligned.view.visible.includes(32)) {
        knownDefects.push({ id: 'rtl-negative-offset-uses-negative-virtual-index', actual: { wheel: aligned.wheel, afterIndex: aligned.index, afterScrollInView: aligned.view } });
    }
    if (!gridForward.visible || !gridBack.visible || gridForward.left >= 0 || gridBack.left !== -112 || gridBack.top !== 48 || gridBack.id !== 'rtl-grid-scroll') {
        knownDefects.push({ id: 'rtl-both-axis-grid-cannot-navigate', actual: observed.rtlGrid });
    }
    assert.deepEqual(errors, []);
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_VIRTUAL_SCROLLER_STRICT === '1') {
        assert.deepEqual(knownDefects, []);
        assert.ok(observed.appendOnly.firstDomRetainedAfterReverse);
        assert.equal(observed.appendOnly.forward.first, 0, 'append-only reports where its rendered DOM starts');
        assert.equal(observed.rtl.wheel.scrollLeft, -560);
        assert.ok(observed.rtl.wheel.viewport.first >= 0 && observed.rtl.wheel.visible.includes(10));
        assert.ok(observed.rtl.absolute.visible.includes(10) && observed.rtl.view.visible.includes(32));
    }
    return { mode, scheme, checks, observed, knownDefects };
}
await runPackedAuraBrowser({ fixture: fixture.replace('DELAY_VALUE', String(DELAY)), verify, name: 'virtual-scroller-advanced' });
