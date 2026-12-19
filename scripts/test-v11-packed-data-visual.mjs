/* Packed data interactions with reproducible Chromium screenshots in static and runtime modes. */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
// MANTLE_DATA_SHOT_DIR should be different for every shard.
const outputDir = process.env.MANTLE_DATA_SHOT_DIR ? path.resolve(process.env.MANTLE_DATA_SHOT_DIR) : await mkdtemp(path.join(os.tmpdir(), 'mantle-data-screenshots-'));
await mkdir(outputDir, { recursive: true });
const exportedPresets = JSON.parse(await readFile(path.resolve(process.argv[2], 'themes/presets.json'), 'utf8'));
const presets = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...exportedPresets.map(({ name }) => name).sort()];
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {Tree} from '@mantle-ui/react/tree';
import {TreeTable} from '@mantle-ui/react/treetable';
import {Paginator} from '@mantle-ui/react/paginator';
import {VirtualScroller} from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const rows=[{id:'one',name:'Brass inlet',state:'Enabled'},{id:'two',name:'Copper outlet',state:'Maintenance'},{id:'three',name:'Digital sensor',state:'Disabled'}];
const nodes=[{key:'root',label:'North wing',data:{name:'North wing',state:'Online'},children:[{key:'leaf',label:'Pump A',data:{name:'Pump A',state:'Online'}},{key:'second',label:'Pump B',data:{name:'Pump B',state:'Offline'}}]}];
const items=Array.from({length:80},(_,i)=>'Station '+i);
const pane=(id,label,...kids)=>h('section',{id,key:id},h('h2',null,label),...kids);
function Scene(){
 const [data,setData]=useState(rows), [editing,setEditing]=useState({}), [checked,setChecked]=useState({}), [selected,setSelected]=useState(null), [p,setP]=useState({first:0,rows:5}), [loading,setLoading]=useState(false);
 const heading={width:'55%'};
 return h('main',{id:'audit-data',className:'test-layout'},h('style',null,'.test-layout{background:var(--shot-surface-ground,#f6f6f6);color:var(--shot-text-color,#202020);padding:15px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;font:14px var(--shot-typography-font-family,Arial);}.test-layout section{background:var(--shot-surface-card,transparent);border:1px solid var(--shot-content-border-color,#aaa);padding:10px;min-width:0}.test-layout h2{font-size:15px;margin:0 0 8px}#ui-page{grid-column:span 2}#ui-scroll button{margin-bottom:4px}'),
 pane('ui-edit','Editable striped DataTable',h(DataTable,{value:data,dataKey:'id',stripedRows:true,rowHover:true,editMode:'row',editingRows:editing,onRowEditChange:e=>setEditing(e.data),onRowEditComplete:e=>setData(cur=>cur.map(r=>r.id===e.newData.id?e.newData:r))},
    h(Column,{field:'name',header:'Name',style:heading,editor:e=>h('input',{'aria-label':'Device name',className:'p-inputtext p-component',value:e.value,onChange:x=>e.editorCallback(x.target.value)})}),
    h(Column,{field:'state',header:'State'}),h(Column,{rowEditor:true}))),
 pane('ui-tree','Tree checkbox selection',h(Tree,{value:nodes,expandedKeys:{root:true},selectionMode:'checkbox',selectionKeys:checked,onSelectionChange:e=>setChecked(e.value)}),h('output',null,checked.root?.partialChecked?'Partially selected':checked.root?.checked?'Fully selected':'Nothing selected')),
 pane('ui-grid','TreeTable expansion + selection',h(TreeTable,{value:nodes,selectionMode:'single',selectionKeys:selected,onSelectionChange:e=>setSelected(e.value)},h(Column,{field:'name',header:'Name',expander:true}),h(Column,{field:'state',header:'State'})),h('output',null,selected||'')),
 pane('ui-scroll','VirtualScroller loading and window',h('button',{onClick:()=>setLoading(x=>!x)},'Change loading'),h(VirtualScroller,{items,itemSize:32,scrollHeight:'132px',style:{width:'100%',height:'132px'},lazy:true,onLazyLoad:()=>{},showLoader:true,loading,itemTemplate:label=>h('div',{style:{height:'32px',display:'flex',alignItems:'center',paddingInline:'8px'}},label)})),
 pane('ui-page','Pagination boundaries and rows per page',h(Paginator,{...p,totalRecords:22,rowsPerPageOptions:[5,10,20],onPageChange:setP,template:'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown',currentPageReportTemplate:'{first} to {last} of {totalRecords}'}),h('output',null,p.first+':'+p.rows)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;
const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        shots = {},
        errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1050, height: 940 });
    await page.goto(url);
    await page.locator('#audit-data').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#ui-edit .p-datatable')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async () => {
        const source = getComputedStyle(document.querySelector('#ui-edit .p-datatable'));
        const root = document.querySelector('#audit-data');
        for (const token of ['surface-ground', 'surface-card', 'text-color', 'typography-font-family', 'content-border-color']) {
            const value = source.getPropertyValue('--mantle-' + token).trim();
            if (value) root.style.setProperty('--shot-' + token, value);
        }
        const scheme = source.getPropertyValue('--mantle-color-scheme-value').trim();
        if (scheme === 'dark' || scheme === 'light') document.documentElement.style.colorScheme = scheme;
        await document.fonts.ready;
    });
    const frame = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const snap = async (key, locator) => {
        await frame();
        const file = path.join(outputDir, [theme, mode, scheme, key].join('-') + '.png');
        const bytes = locator ? await locator.screenshot({ path: file, animations: 'disabled', caret: 'hide' }) : await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        shots[key] = { file, bytes: bytes.length, sha: createHash('sha256').update(bytes).digest('hex') };
    };
    const run = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (e) {
            failures.push({ name, error: e.message });
        }
    };
    await snap('initial', page.locator('#audit-data'));
    await run('data-row-edit', async () => {
        const area = page.locator('#ui-edit');
        const row = area.locator('tbody > tr').nth(1);
        await row.locator('[data-p-row-editor-init]').click();
        const field = area.getByRole('textbox', { name: 'Device name' });
        await field.fill('Copper outlet revised');
        await snap('row-edit', area);
        await row.locator('[data-p-row-editor-save]').press('Enter');
        await area.getByText('Copper outlet revised', { exact: true }).waitFor();
    });
    await run('tree-checkbox-partial-full', async () => {
        const area = page.locator('#ui-tree');
        const branch = area.locator('li[role=treeitem]').first();
        const leaf = area.getByRole('treeitem', { name: 'Pump A', exact: true });
        const second = area.getByRole('treeitem', { name: 'Pump B', exact: true });
        await leaf.locator('.p-checkbox').click();
        await area.locator('output').getByText('Partially selected').waitFor();
        await snap('tree-partial', area);
        await second.locator('.p-checkbox').click();
        await area.locator('output').getByText('Fully selected').waitFor();
        assert.ok(await branch.isVisible());
        await snap('tree-full', area);
    });
    await run('tree-table-expanded-selected', async () => {
        const area = page.locator('#ui-grid');
        await area.locator('.p-treetable-toggler').first().press('Enter');
        const row = area.getByRole('row').filter({ hasText: 'Pump B' });
        await row.click();
        assert.equal(await row.getAttribute('aria-selected'), 'true');
        await area.locator('output').getByText('second', { exact: true }).waitFor();
        await snap('tree-table-selected', area);
    });
    await run('virtual-range-and-loader', async () => {
        const area = page.locator('#ui-scroll');
        const scroll = area.locator('.p-virtualscroller');
        await area.getByText('Station 0', { exact: true }).waitFor();
        await scroll.evaluate((el) => {
            el.scrollTop = 1280;
        });
        await area.getByText('Station 40', { exact: true }).waitFor();
        assert.equal(await area.getByText('Station 0', { exact: true }).count(), 0);
        await snap('virtual-scroll', area);
        await area.getByRole('button', { name: 'Change loading' }).click();
        await area.locator('.p-virtualscroller-loader').waitFor();
        await snap('virtual-loader', area);
        await area.getByRole('button', { name: 'Change loading' }).click();
        await area.locator('.p-virtualscroller-loader').waitFor({ state: 'hidden' });
    });
    await run('paginator-boundary-and-dropdown', async () => {
        const area = page.locator('#ui-page');
        const first = area.locator('.p-paginator-first'),
            last = area.locator('.p-paginator-last'),
            next = area.locator('.p-paginator-next');
        assert.ok(await first.isDisabled());
        await last.press('Enter');
        await area.locator('output').getByText('20:5', { exact: true }).waitFor();
        assert.ok(await last.isDisabled());
        assert.ok(await next.isDisabled());
        await snap('paginator-final', area);
        await area.locator('.p-dropdown').click();
        const list = page.getByRole('listbox');
        await list.waitFor();
        await snap('paginator-open', null);
        await list.getByRole('option', { name: '10', exact: true }).click();
        await area.locator('output').getByText(/:10$/).waitFor();
        await list.waitFor({ state: 'hidden' });
    });
    return { mode, scheme, checks, failures, shots, errors };
};
const report = await runPackedAuraBrowser({ fixture, verify, name: 'data-state-screens', presetNames: presets });
const pairs = [];
for (const a of report.filter((r) => r.mode === 'static')) {
    const b = report.find((r) => r.mode === 'runtime' && r.theme === a.theme && r.scheme === a.scheme);
    for (const key of new Set([...Object.keys(a.shots), ...Object.keys(b?.shots ?? {})])) {
        pairs.push({ theme: a.theme, scheme: a.scheme, key, match: !!a.shots[key] && !!b?.shots[key] && a.shots[key].sha === b.shots[key].sha, static: a.shots[key]?.bytes, runtime: b?.shots[key]?.bytes });
    }
}
const summary = {
    presets: presets.length,
    runs: report.length,
    attempted: 5 * report.length,
    screenshots: report.reduce((a, r) => a + Object.keys(r.shots).length, 0),
    passed: report.reduce((a, r) => a + r.checks.length, 0),
    failed: report.flatMap((r) => r.failures.map((f) => ({ theme: r.theme, scheme: r.scheme, mode: r.mode, ...f }))),
    pairs,
    matched: pairs.filter((p) => p.match).length,
    errors: report.flatMap((r) => r.errors)
};
await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, outputDir, pairs: undefined }));
assert.equal(summary.passed, summary.attempted, 'All declared data journeys must pass');
assert.equal(summary.errors.length, 0, 'No browser page errors');
assert.equal(summary.screenshots, 9 * summary.runs, 'Each session must create all nine screenshots');
assert.ok(
    summary.pairs.every((pair) => pair.static && pair.runtime),
    'Every data screenshot must have a static and runtime companion'
);
assertPackedFrames(report, ['initial', 'row-edit', 'tree-partial', 'tree-full', 'tree-table-selected', 'virtual-scroll', 'virtual-loader', 'paginator-final', 'paginator-open'], ({ shots }) => shots);
