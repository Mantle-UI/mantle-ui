/* Packed DataView / DataScroller / OrganizationChart states that complement collection baseline tests. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_COLLECTION_SHOT_DIR || (await mkdtemp(path.join(os.tmpdir(), 'mantle-collections-visual-')));
await mkdir(outputDir, { recursive: true });

const fixture = [
    "import {Component,createElement as h,useRef,useState} from 'react';",
    "import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    "import {DataView,DataViewLayoutOptions} from '@mantle-ui/react/dataview';",
    "import {DataScroller} from '@mantle-ui/react/datascroller';",
    "import {OrganizationChart} from '@mantle-ui/react/organizationchart';",
    'IMPORT_PRESET',
    "const catalog=[{id:'three',label:'Charger',rank:3},{id:'one',label:'Adapter',rank:1},{id:'two',label:'Battery',rank:2}];",
    "const catalogItem=(item,layout)=>h('article',{'data-layout':layout,'data-item':item.id},item.label);",
    "const chart=[{key:'root',label:'Fleet office',expanded:true,children:[{key:'lead',label:'Practice lead',selectable:false,expanded:false,children:[{key:'tech',label:'Field technician'}]},{key:'coordinator',label:'Coordinator'}]}];",
    'const absent=[];',
    "class Contain extends Component{state={failed:false};static getDerivedStateFromError(){return {failed:true}};render(){return this.state.failed?h('output',{'data-caught':true},'Chart did not render'):this.props.children}}",
    "const control=(id,label,onClick,disabled=false)=>h('button',{id,type:'button',onClick,disabled,className:'scene-control'},label);",
    "const css='.collections-fixture{background:var(--shot-ground,#f4f4f7);color:var(--shot-text,#222);max-width:980px;padding:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;font:14px var(--shot-font,Arial)}.collections-fixture section{background:var(--shot-card,#fff);padding:14px;min-width:0}.collections-fixture h2{margin:0 0 12px}.collections-fixture .wide{grid-column:span 2}.collections-fixture article,.fixture-row{padding:9px 10px}.collections-fixture .scene-control{border:1px solid #888;background:#ddd;color:#222;font:13px Arial;padding:4px 7px;margin:0 7px 8px 0}.collections-fixture .scene-control:disabled{background:#aaa;color:#444}.collections-fixture output{display:block;margin:10px 0}.collections-fixture .p-dataview-content{min-height:84px}';",
    'function Scene(){',
    "const [layout,setLayout]=useState('list'), [catalogState,setCatalog]=useState(catalog), [loading,setLoading]=useState(false),[lazyRows,setRows]=useState([]),[calls,setCalls]=useState([]),[lazyPending,setPending]=useState(false),[selected,setSelected]=useState([]),[emptyChart,setEmptyChart]=useState(false),[source,setSource]=useState(Array.from({length:16},(_,i)=>'Station '+i));",
    'const lazy=useRef(null);',
    "const request=(event)=>{setPending(true);setCalls(previous=>[...previous,event.first]);setTimeout(()=>{const chunk=['Batch '+event.first,'Batch '+(event.first+1)];setRows(previous=>event.first===0?chunk:[...previous,...chunk]);setPending(false)},450)};",
    "return h('div',{className:'collections-fixture'},h('style',null,css),",
    " h('section',{id:'catalog'},h('h2',null,'DataView'),control('catalog-empty','Clear catalog',()=>setCatalog([])),control('catalog-restore','Restore catalog',()=>setCatalog(catalog)),control('catalog-loading','Toggle loading',()=>setLoading(v=>!v)),h(DataView,{layout,value:catalogState,dataKey:'id',sortField:'rank',sortOrder:1,loading,emptyMessage:'No matching products',header:h(DataViewLayoutOptions,{layout,onChange:e=>setLayout(e.value)}),itemTemplate:catalogItem,footer:'Catalog footer'})),",
    " h('section',{id:'inline'},h('h2',null,'DataScroller inline wheel'),control('inline-empty','Clear stations',()=>setSource([])),control('inline-restore','Restore stations',()=>setSource(Array.from({length:16},(_,i)=>'Station '+i))),h(DataScroller,{inline:true,scrollHeight:'115px',buffer:.85,rows:4,value:source,emptyMessage:'No stations',itemTemplate:(value)=>h('div',{className:'fixture-row'},value)})),",
    " h('section',{id:'lazy'},h('h2',null,'DataScroller lazy reset'),h(DataScroller,{ref:lazy,lazy:true,loader:true,rows:2,value:lazyRows,emptyMessage:'No batches yet',onLazyLoad:request,itemTemplate:value=>h('div',{className:'fixture-row'},value),footer:h('div',null,control('lazy-load','Load next batch',()=>lazy.current.load(),lazyPending),control('lazy-reset','Reload batches',()=>lazy.current.reset(),lazyPending),h('output',null,lazyPending?'Loading batches':'Idle batches'))}),h('output',{id:'lazy-requests'},calls.join(','))),",
    " h('section',{id:'org',className:'wide'},h('h2',null,'OrganizationChart'),h(OrganizationChart,{value:chart,selectionMode:'multiple',selection:selected,onSelectionChange:e=>setSelected(e.data),nodeTemplate:node=>h('span',{'data-person':node.key},node.label)}),h('output',null,selected.map(x=>x.key).join(',')),control('org-empty','Show empty hierarchy',()=>setEmptyChart(true)),emptyChart&&h(Contain,null,h(OrganizationChart,{id:'empty-org',value:absent}))));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        errors = [],
        shots = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1030, height: 1000 });
    await page.goto(url);
    await page.locator('.collections-fixture').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.p-dataview')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async () => {
        document.documentElement.style.backgroundColor = '#777';
        const source = getComputedStyle(document.querySelector('.p-dataview'));
        const root = document.querySelector('.collections-fixture');
        for (const [name, token] of Object.entries({ ground: 'surface-ground', card: 'surface-card', text: 'text-color', font: 'typography-font-family' })) {
            root.style.setProperty('--shot-' + name, source.getPropertyValue('--mantle-' + token).trim());
        }
        await document.fonts.ready;
    });
    const run = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (error) {
            failures.push({ name, error: error.message });
        }
    };
    const snap = async (key, selector = '.collections-fixture') => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = path.join(outputDir, [theme, mode, scheme, key].join('-') + '.png');
        const bytes = await page.locator(selector).screenshot({ path: file, caret: 'hide', animations: 'disabled' });
        shots[key] = { file, sha: createHash('sha256').update(bytes).digest('hex') };
    };
    const catalog = page.locator('#catalog'),
        inline = page.locator('#inline'),
        lazy = page.locator('#lazy'),
        org = page.locator('#org');
    const chartNode = (key) => org.locator('[data-person=' + key + ']');
    const owner = (key) => org.locator('.p-organizationchart-node-content').filter({ has: page.locator('[data-person=' + key + ']') });
    const layoutButtons = catalog.locator('.p-dataview-layout-options button');
    await snap('initial');
    await run('data-view-sorted-keyboard-layout', async () => {
        assert.deepEqual(await catalog.locator('article').allTextContents(), ['Adapter', 'Battery', 'Charger']);
        await layoutButtons.last().press('Enter');
        assert.equal(await catalog.locator('article[data-layout=grid]').count(), 3);
        await snap('data-view-grid', '#catalog');
        await layoutButtons.first().press('Space');
        assert.equal(await catalog.locator('article[data-layout=list]').count(), 3);
    });
    await run('data-view-documented-pressed-and-labeled-controls', async () => {
        const group = catalog.locator('.p-dataview-layout-options');
        assert.equal(await group.getAttribute('role'), 'group');
        assert.equal(await layoutButtons.first().getAttribute('aria-pressed'), 'true');
        assert.equal(await layoutButtons.last().getAttribute('aria-pressed'), 'false');
        assert.ok(await layoutButtons.first().getAttribute('aria-label'));
        assert.ok(await layoutButtons.last().getAttribute('aria-label'));
        await layoutButtons.last().press('Enter');
        assert.equal(await layoutButtons.last().getAttribute('aria-pressed'), 'true');
        assert.equal(await layoutButtons.first().getAttribute('aria-pressed'), 'false');
    });
    await run('data-view-loading-empty-restore', async () => {
        await catalog.getByRole('button', { name: 'Toggle loading' }).click();
        const loader = catalog.locator('.p-dataview-loading-overlay');
        await loader.waitFor();
        await snap('data-view-loading', '#catalog');
        await catalog.getByRole('button', { name: 'Toggle loading' }).click();
        await loader.waitFor({ state: 'hidden' });
        await catalog.getByRole('button', { name: 'Clear catalog' }).click();
        await catalog.getByText('No matching products', { exact: true }).waitFor();
        await snap('data-view-empty', '#catalog');
        await catalog.getByRole('button', { name: 'Restore catalog' }).click();
        await catalog.getByText('Adapter', { exact: true }).waitFor();
    });
    await run('inline-scroller-wheel-and-empty-restore', async () => {
        const content = inline.locator('.p-datascroller-content');
        await inline.getByText('Station 3', { exact: true }).waitFor();
        assert.equal(await inline.getByText('Station 4', { exact: true }).count(), 0);
        await content.hover();
        await page.mouse.wheel(0, 150);
        await inline.getByText('Station 4', { exact: true }).waitFor();
        await snap('data-scroller-inline-wheel', '#inline');
        await inline.getByRole('button', { name: 'Clear stations' }).click();
        await inline.getByText('No stations', { exact: true }).waitFor();
        await snap('data-scroller-empty', '#inline');
        await inline.getByRole('button', { name: 'Restore stations' }).click();
        await inline.getByText('Station 0', { exact: true }).waitFor();
    });
    await run('lazy-scroller-reload-from-first-row', async () => {
        const next = lazy.getByRole('button', { name: 'Load next batch' });
        await lazy.getByText('Batch 1', { exact: true }).waitFor();
        await next.press('Enter');
        await lazy.getByText('Loading batches', { exact: true }).waitFor();
        assert.ok(await next.isDisabled());
        await snap('data-scroller-lazy-pending', '#lazy');
        await lazy.getByText('Batch 3', { exact: true }).waitFor();
        assert.equal(await lazy.locator('#lazy-requests').textContent(), '0,2');
        await lazy.getByRole('button', { name: 'Reload batches' }).press('Space');
        await lazy.getByText('Idle batches', { exact: true }).waitFor();
        await lazy.getByText('Batch 1', { exact: true }).waitFor();
        assert.equal(await lazy.getByText('Batch 3', { exact: true }).count(), 0);
        assert.equal(await lazy.locator('#lazy-requests').textContent(), '0,2,0');
        await snap('data-scroller-reset', '#lazy');
    });
    await run('organization-selection-multiple-nonselectable', async () => {
        const status = org.locator('output').first();
        await chartNode('root').click();
        await chartNode('lead').click();
        assert.equal(await status.textContent(), 'root');
        await chartNode('coordinator').click();
        assert.equal(await status.textContent(), 'root,coordinator');
        await snap('organization-multiple', '#org');
        await chartNode('root').click();
        assert.equal(await status.textContent(), 'coordinator');
    });
    await run('organization-initially-collapsed-keyboard-expand', async () => {
        const toggle = owner('lead').locator('.p-node-toggler');
        assert.equal(await chartNode('tech').isVisible(), false);
        await toggle.press('Enter');
        await snap('organization-initially-collapsed-after-enter', '#org');
        assert.equal(await chartNode('tech').isVisible(), true, 'A node initially marked expanded:false must allow keyboard expansion');
        await toggle.press('Space');
        assert.equal(await chartNode('tech').isVisible(), false);
    });
    await run('organization-clicking-glyph-does-not-change-selection', async () => {
        const svg = owner('root').locator('.p-node-toggler svg path');
        await svg.click();
        await snap('organization-parent-collapse-pointer', '#org');
        assert.equal(await chartNode('coordinator').isVisible(), false);
        assert.equal(await org.locator('output').first().textContent(), 'coordinator', 'Pointer activating the chevron must not select its parent node');
        await owner('root').locator('.p-node-toggler').press('Enter');
        assert.equal(await chartNode('coordinator').isVisible(), true);
    });
    await run('organization-empty-does-not-throw', async () => {
        await org.getByRole('button', { name: 'Show empty hierarchy' }).click();
        await snap('organization-empty', '#org');
        assert.equal(await org.locator('[data-caught]').count(), 0, 'An empty array should render safely when there are no nodes');
    });
    return { mode, scheme, checks, failures, errors, shots };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'collections-visual', useInstalledPackage: true });
const summary = {
    runs: report.length,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    failures: report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure }))),
    errors: report.flatMap(({ theme, mode, scheme, errors }) => errors.map((error) => ({ theme, mode, scheme, error }))),
    screenshots: report.reduce((total, row) => total + Object.keys(row.shots).length, 0)
};
await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, outputDir }));
assert.equal(summary.failures.length, 0);
assert.equal(summary.errors.length, 0);
