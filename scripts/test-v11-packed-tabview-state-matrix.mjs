/* Installed TabView coverage for keyboard, checked presentation, templates, and controlled tab lifecycles. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `

import {cloneElement,createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {TabView,TabPanel} from '@mantle-ui/react/tabview';
IMPORT_PRESET
const theme=PRESET, cssTransition=false;
const side=(which)=>h('svg',{viewBox:'0 0 12 12',width:12,height:12,'data-side':which,'aria-hidden':true},h('circle',{cx:6,cy:6,r:which==='left'?4:2,fill:'currentColor'}));
const badge=h('span',{className:'count','aria-hidden':true,'data-test':'badge'},'2');
const control=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
const write=(id,data)=>h('output',{id,hidden:true},JSON.stringify(data));
const pane=(id,header,props={},children)=>h(TabPanel,{key:id,header,...props},children??h('p',null,header+' panel'));
const tabs=(rootProps,rows)=>h(TabView,rootProps,rows);
const sheet=document.createElement('style');
sheet.textContent='*{scroll-behavior:auto!important}body{margin:0;color-scheme:light}.stage{color:var(--audit-fg);background:var(--audit-bg);width:655px;padding:14px;box-sizing:border-box;font:14px/1.35 system-ui}.stage h1{font:600 16px system-ui;margin:0 0 8px}.stage p{margin:0;line-height:24px}.stage label,.stage input,.stage button{font:inherit;color:inherit}.stage button:not([class]){background:transparent;border:1px solid currentColor}.stage output{display:none}.control{display:flex;gap:7px;align-items:center;margin:0 0 9px}.fixture{padding:10px 0}.fixture + .fixture{border-top:1px solid #6b7280}.fixture h2{font:600 14px system-ui;margin:0 0 6px}.count{margin-inline-start:.35rem;font-size:.95em}.slot{outline:2px solid #6c63cb;outline-offset:-2px}.resize{width:277px}.resize.expanded{width:600px}.bare [role=tab]{padding:4px 7px;border:1px solid currentColor}.bare [role=tablist]{display:flex;gap:4px;padding-inline-start:0;list-style-type:none}.bare [role=tab][aria-selected=true]{font-weight:bold}.bare [role=tabpanel]:not([hidden]){padding:.35rem}.probe{--mantle-tabview-header-selected-color:#5533aa}';
document.head.append(sheet);
const labeledPT=(key)=>({nav:{'aria-labelledby':key+'-name'},root:{'data-pt':'root'},navContent:{'data-pt':'strip'},panelContainer:{'data-pt':'panel-container'},inkbar:{'data-pt':'ink'}});
function Controlled(){
 const [active,setActive]=useState(0),[events,add]=useState([]);
 const ref=useRef(null);
 window.controlledHost=()=>ref.current.getElement().id;
 const record=(name,e)=>add(v=>[...v,[name,e.index,e.originalEvent?.nativeEvent?.isTrusted??e.originalEvent?.isTrusted??null]]);
 const setup={id:'controlled-view',ref,activeIndex:active,onTabChange:e=>{record('change',e);setActive(e.index);},onBeforeTabChange:e=>{record('before',e);return e.index!==4;},pt:labeledPT('controlled')};
 const special=(options)=>cloneElement(options.element,{'data-index':options.index,'data-links':options.ariaControls,'data-selected-template':String(options.selected),className:options.element.props.className+' slot',children:[...options.element.props.children,badge]});
 return h('section',{id:'controlled',className:'fixture'},h('h2',{id:'controlled-name'},'Controlled and template'),
  h('div',{className:'control'},control('controlled-start','Focus start',()=>{}),control('controlled-external','Details from outside',()=>setActive(3)),control('controlled-return','Overview from outside',()=>setActive(0))),
  tabs(setup,[
   pane('0','Overview'),
   pane('1','Disabled',{disabled:true}),
   pane('2','Invisible',{visible:false}),
   pane('3','Details',{headerTemplate:special,leftIcon:side('left'),rightIcon:side('right'),pt:{header:{'data-tab-pt':'header'},headerAction:{'data-tab-pt':'action'},content:{'data-tab-pt':'content'}}}),
   pane('4','Veto')
  ]),write('controlled-events',{active,events}));
}
function CloseCases({id,stringKeys=false,disabledClose=false}){
 const ref=useRef(null);
 const [active,setActive]=useState(1),[events,add]=useState([]),[allow,setAllow]=useState(false);
 const collect=(name,e)=>add(rows=>[...rows,[name,e.index,e.originalEvent?.nativeEvent?.isTrusted??e.originalEvent?.isTrusted??null]]);
 const key=n=>stringKeys? ['overview','draft','blocked','done'][n]:String(n);
 return h('section',{id,className:'fixture'},
  h('h2',{id:id+'-name'},'Close '+id),
  h('div',{className:'control'},control(id+'-allow','Allow closing',()=>setAllow(true)),control(id+'-reset','Restore tabs',()=>ref.current.reset())),
  tabs({id:id+'-view',ref,activeIndex:active,onBeforeTabClose:e=>{collect('before-close',e);return allow;},onTabClose:e=>collect('close',e),onTabChange:e=>{collect('change',e);setActive(e.index);},pt:labeledPT(id)},[
   pane(key(0),'Overview'),
   pane(key(1),'Draft',{closable:true}),
   pane(key(2),'Blocked',{disabled:true,closable:disabledClose}),
   pane(key(3),'Done')
  ]),write(id+'-events',{events,active}));
}
function MountCases({id,eager=false,unstyled=false}){
 return h('section',{id,className:'fixture'+(unstyled?' bare':'')},h('h2',{id:id+'-name'},id),
  tabs({id:id+'-view',unstyled,renderActiveOnly:!eager,pt:labeledPT(id)},[
   pane('0','Original',{},h('label',null,'Draft entry ',h('input',{defaultValue:'Seed'}))),
   pane('1','Alternate',{},'Other panel')]));
}
function Overflow({id,rtl=false}){
 const [active,setActive]=useState(0),[wide,setWide]=useState(false),[extra,setExtra]=useState(true);
 const list=Array.from({length:extra?7:2},(_,i)=>pane(String(i),'Sample tab '+(i+1),{disabled:i===1},h('p',null,'Sample text '+(i+1))));
 return h('section',{id,className:'fixture',dir:rtl?'rtl':undefined},
  h('h2',{id:id+'-name'},rtl?'Scrollable RTL':'Scrollable LTR'),
  h('div',{className:'control'},control(id+'-shrink-tabs','Two tabs',()=>setExtra(false)),control(id+'-restore-tabs','Seven tabs',()=>setExtra(true)),control(id+'-wide','Widen',()=>setWide(true))),
  h('div',{className:'resize'+(wide?' expanded':'')},tabs({id:id+'-view',scrollable:true,activeIndex:active,onTabChange:e=>setActive(e.index),pt:{...labeledPT(id),prevButton:{'data-nav':'prev'},nextButton:{'data-nav':'next'}}},list)));
}
function Override(){
 const custom=theme?{header:{selectedColor:'#5533aa'}}:undefined;
 return h('section',{id:'override',className:'fixture '+(!theme?'probe':'')},h('h2',{id:'override-name'},'Authored token'),
  tabs({id:'override-view',pt:labeledPT('override'),dt:custom},[pane('0','Colored tab'),pane('1','Sibling')]));
}
const App=()=>h('div',{className:'stage'},h('h1',null,'TabView installed component state matrix'),
 h(Controlled),h(CloseCases,{id:'close'}),h(CloseCases,{id:'keyed',stringKeys:true,disabledClose:true}),
 h(MountCases,{id:'eager',eager:true}),h(MountCases,{id:'lazy'}),h(MountCases,{id:'unstyled',unstyled:true}),
 h(Overflow,{id:'ltr'}),h(Overflow,{id:'rtl',rtl:true}),h(Override));
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition}},h(App)));

`;

async function verify(page, url, mode, scheme, theme) {
    const old = mode === 'v10-static';
    const checks = [],
        failures = [],
        errors = [],
        knownDefects = [],
        frames = {},
        observations = {};
    page.on('pageerror', (err) => errors.push(err.message));
    const area = (id) => page.locator('#' + id);
    const tab = (areaId, name) => area(areaId).getByRole('tab', { name, exact: true });
    const selected = (id) => area(id).locator('[role=tab][aria-selected="true"]');
    const active = (id) => area(id).getByRole('tabpanel');
    const tracked = (id) => page.locator('#' + id + '-events').evaluate((node) => JSON.parse(node.textContent));
    const inspect = (node) =>
        node.evaluate((element) => {
            const properties = ['backgroundColor', 'borderBottomColor', 'borderBottomWidth', 'color', 'fontWeight', 'outlineColor', 'outlineStyle', 'outlineWidth', 'opacity', 'boxShadow'];
            const computed = getComputedStyle(element);
            const box = element.getBoundingClientRect();

            const actual = element.querySelector('.p-tabview-title') || element;
            const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            function channels(color) {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = color;
                ctx.fillRect(0, 0, 1, 1);
                return [...ctx.getImageData(0, 0, 1, 1).data].map((x) => x / 255);
            }
            const blend = (over, base) => [0, 1, 2].map((i) => over[i] * over[3] + base[i] * (1 - over[3])).concat(1);
            const luma = (pixels) =>
                pixels
                    .slice(0, 3)
                    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
            let chain = [];
            for (let item = actual; item; item = item.parentElement) chain.unshift(getComputedStyle(item).backgroundColor);
            const backdrop = chain.reduce((base, c) => blend(channels(c), base), [1, 1, 1, 1]);
            const text = getComputedStyle(actual).color;
            const bg = luma(backdrop),
                fg = luma(blend(channels(text), backdrop));

            return {
                style: Object.fromEntries(properties.map((key) => [key, computed[key]])),
                position: { width: box.width, height: box.height },
                actualFocus: element === document.activeElement,
                ariaSelected: element.getAttribute('aria-selected'),
                paintContrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05),
                textColor: text
            };
        });
    const check = async (name, run) => {
        try {
            await run();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };
    const physical = async (node, type = 'click') => {
        await node.scrollIntoViewIfNeeded();
        const b = await node.boundingBox();
        if (type === 'hover') {
            await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        } else {
            await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
        }
    };
    const actualText = () => page.evaluate(() => document.activeElement?.textContent?.trim());
    const makeVisible = async (node) => {
        await node.scrollIntoViewIfNeeded();
        await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    };
    const save = async (id, state, node) => {
        await makeVisible(area(id));
        if (node && (await node.count())) {
            frames[state] = await inspect(node);
        } else {
            frames[state] = null;
        }
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;
        if (!folder) return;
        await mkdir(folder, { recursive: true });
        await area(id).screenshot({ path: join(folder, [theme, scheme, mode, state].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
    };
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    await page.goto(url);
    await page.addStyleTag({ content: dark ? ':root{--audit-bg:#25282e;--audit-fg:#f3f5f8}' : ':root{--audit-bg:#fafbfc;--audit-fg:#252931}' });
    await area('controlled').waitFor();
    await check('controlled-veto-click-keyboard-disabled-and-external', async () => {
        const id = 'controlled',
            details = tab(id, 'Details'),
            overview = tab(id, 'Overview'),
            disabled = tab(id, 'Disabled');
        const tablist = area(id).getByRole('tablist');
        observations.controlled = {};
        const init = await tracked(id);
        await save(id, 'controlled-initial', overview);
        await save(id, 'controlled-unselected-rest', details);
        await physical(details, 'hover');
        await save(id, 'controlled-unselected-hover', details);
        await physical(disabled);
        assert.equal(await (await selected(id)).textContent(), 'Overview');
        assert.deepEqual(await tracked(id), init);
        assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
        assert.equal(await disabled.getAttribute('tabindex'), '-1');
        assert.equal(await tab(id, 'Invisible').count(), 0);
        await save(id, 'controlled-disabled', disabled);
        await page.locator('#controlled-return').focus();
        await page.keyboard.press('Tab');
        observations.controlled.tabStart = await actualText();
        await overview.focus();
        await page.keyboard.press('ArrowRight');
        observations.controlled.arrowRight = await actualText();
        await save(id, 'controlled-focused', details);
        if (!old) assert.match(observations.controlled.arrowRight, /^Details/);
        await details.focus();
        await page.keyboard.press('Space');
        assert.equal(await selected(id).count(), 1);
        assert.match((await selected(id).textContent()).trim(), /^Details/);
        assert.equal(await active(id).count(), 1);
        await save(id, 'controlled-activated', details);
        await physical(details, 'hover');
        await save(id, 'controlled-selected-hover', details);
        await page.keyboard.press('End');
        observations.controlled.end = await actualText();
        await page.keyboard.press('Enter');
        assert.match((await selected(id).textContent()).trim(), /^Details/);
        await save(id, 'controlled-veto', tab(id, 'Veto'));
        await page.keyboard.press('Home');
        observations.controlled.home = await actualText();
        await page.locator('#controlled-return').click();
        assert.equal(await selected(id).textContent(), 'Overview');
        await page.locator('#controlled-external').click();
        assert.match((await selected(id).textContent()).trim(), /^Details/);
        const records = await tracked(id);
        const layout = await details.evaluate((t) => ({
            id: t.id,
            links: t.getAttribute('aria-controls'),
            template: t.getAttribute('data-links'),
            selected: t.getAttribute('data-selected-template'),
            index: t.getAttribute('data-index'),
            linked: document.getElementById(t.getAttribute('aria-controls'))?.getAttribute('aria-labelledby') === t.id,
            decorations: [...t.querySelectorAll('svg[data-side]')].map((e) => e.dataset.side)
        }));
        observations.controlled.callbacks = records;
        observations.controlled.template = layout;
        observations.controlled.tablistName = await tablist.ariaSnapshot();
        if (!old) {
            assert.equal(observations.controlled.tabStart, 'Overview');
            assert.equal(observations.controlled.home, 'Overview');
            assert.equal(observations.controlled.end, 'Veto');
            assert.equal(await tablist.getAttribute('aria-labelledby'), 'controlled-name');
            assert.equal(await page.evaluate(() => window.controlledHost()), 'controlled-view');
            assert.equal(await details.getAttribute('data-tab-pt'), 'action');
            assert.equal(await active(id).getAttribute('data-tab-pt'), 'content');
            assert.equal(layout.linked, true);
            assert.equal(layout.links, layout.template);
            assert.deepEqual(layout.decorations, ['left', 'right']);
            assert.equal(layout.index, '3');
            assert.equal(layout.selected, 'true');
        }
        assert.deepEqual(records, {
            active: 3,
            events: [
                ['before', 3, true],
                ['change', 3, true],
                ['before', 4, true]
            ]
        });
    });
    await check('close-veto-keyboard-callbacks-reset-and-key-identity', async () => {
        const id = 'close';
        const closable = (id, name) => area(id).getByRole('tab', { name: new RegExp('^' + name + '(?: |$)') });
        const close = (id, tabName) => closable(id, tabName).locator('.p-tabview-close');
        const icon = close(id, 'Draft');
        await icon.press('Space');
        assert.equal(await closable(id, 'Draft').count(), 1);
        assert.deepEqual((await tracked(id)).events, [['before-close', 1, true]]);
        await save(id, 'close-vetoed', closable(id, 'Draft'));
        await page.locator('#close-allow').click();
        await icon.press('Enter');
        assert.equal(await closable(id, 'Draft').count(), 0);
        await tab(id, 'Done').waitFor({ state: 'visible', timeout: 2500 });
        await page.waitForFunction(() => document.querySelector('#close [role=tab][aria-selected=true]')?.textContent === 'Done');
        const fallback = await selected(id).allTextContents();
        assert.deepEqual(fallback, ['Done']);
        await save(id, 'close-neighbor', tab(id, 'Done'));
        const after = await tracked(id);
        assert.deepEqual(after.events, [
            ['before-close', 1, true],
            ['before-close', 1, true],
            ['close', 1, true],
            ['change', 3, null]
        ]);
        await page.locator('#close-reset').click();
        assert.equal(await closable(id, 'Draft').count(), 1);
        await save(id, 'close-reset', closable(id, 'Draft'));
        const keyed = 'keyed';
        await page.locator('#keyed-allow').click();
        const disabledIcon = close(keyed, 'Blocked');
        const disabledBefore = await tracked(keyed);
        await disabledIcon.press('Space');
        const disabledAfter = await tracked(keyed);
        const keptDisabled = (await closable(keyed, 'Blocked').count()) === 1;
        if (!keptDisabled || disabledAfter.events.length !== disabledBefore.events.length) {
            knownDefects.push({ name: 'disabled-closable-keyboard-removes-tab', disabledBefore, disabledAfter, keptDisabled });
        }
        await close(keyed, 'Draft').press('Enter');
        const keyedAfter = { tabCount: await closable(keyed, 'Draft').count(), selected: await selected(keyed).allTextContents(), visible: await active(keyed).count(), events: await tracked(keyed) };
        observations.keyed = keyedAfter;
        await save(keyed, 'string-key-close', selected(keyed));
        if (keyedAfter.selected[0] !== 'Done' || keyedAfter.visible !== 1) {
            knownDefects.push({ name: 'closing-active-string-key-leaves-no-panel', keyedAfter });
        }
    });
    await check('lazy-and-eager-render-ownership-and-unstyled', async () => {
        for (const [id, eager] of [
            ['eager', true],
            ['lazy', false],
            ['unstyled', false]
        ]) {
            const original = tab(id, 'Original'),
                alternate = tab(id, 'Alternate');
            const input = area(id).getByLabel('Draft entry');
            await input.fill('Ephemeral input');
            await original.focus();
            await page.keyboard.press('ArrowRight');
            assert.equal(await actualText(), 'Alternate');
            await page.keyboard.press('Enter');
            assert.equal(await active(id).count(), 1);
            assert.equal(await input.count(), eager ? 1 : 0);
            await save(id, id + '-alternate', alternate);
            await original.click();
            assert.equal(await input.inputValue(), eager ? 'Ephemeral input' : 'Seed');
            if (id === 'unstyled') {
                assert.doesNotMatch((await area(id).locator('#unstyled-view').getAttribute('class')) || '', /p-tabview/);
            }
            await save(id, id + '-return', original);
        }
    });
    const overflowGeometry = (id) =>
        area(id)
            .locator('.p-tabview-nav-content')
            .evaluate((box) => {
                const style = getComputedStyle(box),
                    rect = box.getBoundingClientRect(),
                    t = document.activeElement,
                    tab = t?.closest('[role=tab]')?.getBoundingClientRect();
                return {
                    offset: Math.round(box.scrollLeft),
                    extent: box.scrollWidth - box.clientWidth,
                    width: box.clientWidth,
                    direction: style.direction,
                    selected: tab ? Math.round(tab.left - rect.left) : null,
                    contained: tab ? tab.left >= rect.left - 1 && tab.right <= rect.right + 1 : null
                };
            });
    for (const id of ['ltr', 'rtl']) {
        await check(id + '-overflow-keyboard-mouse-and-responsive', async () => {
            const root = area(id),
                home = tab(id, 'Sample tab 1'),
                last = tab(id, 'Sample tab 7'),
                next = root.locator('[data-nav=next]'),
                prev = root.locator('[data-nav=prev]');
            await home.scrollIntoViewIfNeeded();
            await home.focus();
            await next.waitFor();
            const before = await overflowGeometry(id);
            await next.click();
            await page.waitForFunction(([id, value]) => Math.abs(document.querySelector('#' + id + ' .p-tabview-nav-content').scrollLeft) > Math.abs(value), [id, before.offset]);
            await prev.waitFor();
            await save(id, id + '-mouse-scroll', next);
            await home.focus();
            await page.keyboard.press('End');
            await makeVisible(root);
            const end = await overflowGeometry(id);
            assert.equal(await actualText(), 'Sample tab 7');
            if (!old) assert.equal(end.contained, true, JSON.stringify(end));
            await save(id, id + '-keyboard-end', last);
            await page.keyboard.press('Enter');
            assert.equal(await selected(id).textContent(), 'Sample tab 7');
            await page.keyboard.press('Home');
            await makeVisible(root);
            const start = await overflowGeometry(id);
            assert.equal(await actualText(), 'Sample tab 1');
            if (!old) assert.equal(start.contained, true, JSON.stringify(start));
            await page.keyboard.press('Space');
            assert.equal(await selected(id).textContent(), 'Sample tab 1');
            await page.keyboard.press('ArrowRight');
            const arrow = await actualText();
            if (!old) assert.equal(arrow, 'Sample tab 3');
            await save(id, id + '-keyboard-focus', tab(id, 'Sample tab 3'));
            await page.locator('#' + id + '-wide').click();
            await page.locator('#' + id + '-shrink-tabs').click();
            await next.waitFor({ state: 'hidden', timeout: 2500 });
            await prev.waitFor({ state: 'hidden', timeout: 2500 });
            await save(id, id + '-content-now-fits', home);
            observations[id] = { before, end, start, arrow };
        });
    }
    await check('app-css-or-dt-scope', async () => {
        const colored = tab('override', 'Colored tab');
        const ink = await colored.evaluate((t) => getComputedStyle(t).color);
        observations.override = ink;
        await save('override', 'app-token', colored);
        if (!old) assert.equal(ink, 'rgb(85, 51, 170)');
    });
    return { checks, failures, errors, knownDefects, frames, observations };
}

await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'tabview-state-matrix',
    v10CssPath: process.env.MANTLE_TEST_LEGACY_CSS || 'resources/themes/lara-light-indigo/theme.css',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    pageOptions: { viewport: { width: 720, height: 920 } }
});
