import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState,version} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {ColumnGroup} from '@mantle-ui/react/columngroup';
import {Row} from '@mantle-ui/react/row';
IMPORT_PRESET
const rows=[{id:'a',region:{name:'North'},name:'Alpha',total:11},{id:'b',region:{name:'South'},name:'Beta',total:23},{id:'c',region:{name:'North'},name:'Gamma',total:35}];
const col=(field,header,params={})=>h(Column,{field,header,key:params.columnKey??field,...params});
const cols=()=>[col('region.name','Region'),col('name','Name'),col('total','Total')];
const section=(id,title,content)=>h('section',{id,style:{padding:12,width:660,maxWidth:'100%',marginBottom:12}},h('h2',null,title),...content);
const status=(text)=>h('output',{className:'result'},text);
const button=(text,action)=>h('button',{onClick:action},text);
function Resize({mode,dir}){
 const [delta,setDelta]=useState(null);
 return section('resize-'+mode+'-'+dir,mode+' resize ('+dir+')',[status(delta?delta.field+':'+delta.n:'Ready'),
 h('div',{dir},h(DataTable,{value:rows,resizableColumns:true,columnResizeMode:mode,showGridlines:true,tableStyle:{width:594,tableLayout:'fixed'},
    onColumnResizeEnd:e=>setDelta({field:e.column.props.field,n:e.delta}),pt:{resizeHelper:{'data-resize-helper':''}}},
   ...cols()))]);
}
function Empty(){
 const [state,setState]=useState('empty');
 const active=state!=='empty'&&state!=='loading';
 return section('empty','Loading, empty, loaded and filtered',[
 button('Begin empty request',()=>setState('loading')),button('Resolve data',()=>setState('ready')),
 button('Refresh data',()=>setState('refresh')),button('Find nothing',()=>setState('filter')),button('Clear filter',()=>setState('ready')),
 h(DataTable,{value:active?rows:[],loading:state==='loading'||state==='refresh',
   globalFilter:state==='filter'?'not-a-match':undefined,globalFilterFields:['name'],emptyMessage:(arg)=>h('strong',{'data-empty-copy':'','data-empty-argument-type':typeof arg},(typeof arg==='object'?arg?.frozen:arg)?'No frozen results':'No results'),
   pt:{emptyMessage:{'data-empty':''},loadingOverlay:{'data-overlay':'',role:'status','aria-label':'Fetching rows'},loadingIcon:{'data-loading-icon':''}}},...cols())
 ]);
}
function Group(){
 const [descending,setDescending]=useState(false);
 const marker=(name)=>({'data-slot':name});
 const footer=h(ColumnGroup,{pt:{root:marker('footer-group')}},
  h(Row,{pt:{root:marker('footer-first')}},col(undefined,undefined,{columnKey:'label',footer:'Sum',colSpan:2,pt:{footerCell:marker('footer-label')}}),
    col('total',undefined,{footer:()=>'69 units',rowSpan:2,pt:{footerCell:marker('footer-total')}})),
  h(Row,{pt:{root:marker('footer-second')}},col(undefined,undefined,{columnKey:'comments',footer:'3 records',colSpan:2,pt:{footerCell:marker('footer-detail')}})));
 const header=h(ColumnGroup,{pt:{root:marker('header-group')}},
   h(Row,{pt:{root:marker('header-row')}},col('region.name','Region',{key:'region',rowSpan:2}),col(undefined,'Inventory',{columnKey:'group',colSpan:2})),
   h(Row,null,col('name','Name'),col('total','Total')));
 return section('group','Grouped columns, footer and row spans',[button('Reverse region order',()=>setDescending(v=>!v)),
 h(DataTable,{value:rows,rowGroupMode:'rowspan',groupRowsBy:'region.name',sortMode:'single',sortField:'region.name',sortOrder:descending?-1:1,
   headerColumnGroup:header,footerColumnGroup:footer,showGridlines:true,stripedRows:true},...cols())
 ]);
}
function Bare(){
 const [selection,setSelection]=useState(null);
 const marker=(name)=>({'data-slot':name});
 return section('bare','App-owned unstyled table',[
 status(selection?.id??'None'),
 h(DataTable,{value:rows,unstyled:true,selectionMode:'single',selection,onSelectionChange:e=>setSelection(e.value),dataKey:'id',
  pt:{root:{className:'bare-table','data-slot':'root'},table:marker('table'),thead:marker('thead'),tbody:marker('body'),
    bodyRow:(o)=>({'data-slot':'body-row','data-observed-index':String(o.context.index)})}},
  col('name','Name',{pt:{headerCell:marker('column-header'),bodyCell:marker('column-body')}}),col('total','Total'))
 ]);
}
const style=document.createElement('style');style.textContent=':root, body, #audit button {color-scheme:only light} body{margin:0;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.result{display:block;min-height:26px} h2{margin:0 0 8px} .bare-table table{border-collapse:collapse;width:100%;background:#eef1fd;color:#25264a} .bare-table td,.bare-table th{border:1px solid #676a9a;padding:8px} .bare-table tr[aria-selected=true]{background:#cfdbfd}.bare-table .p-component{outline:2px solid red}';document.head.append(style);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},
 h('main',{id:'audit','data-react-version':version},h(Resize,{mode:'fit',dir:'ltr'}),h(Resize,{mode:'expand',dir:'ltr'}),h(Resize,{mode:'fit',dir:'rtl'}),h(Empty),h(Group),h(Bare))));
`;
const prefix = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(prefix);
await mkdir(prefix, { recursive: true });
const verify = async (page, url, mode, scheme, theme) => {
    const findings = [],
        checks = [],
        frames = {},
        computed = {},
        observed = {};
    await page.goto(url);
    assert.match(await page.locator('#audit').getAttribute('data-react-version'), /^19\./);
    const sheet = await readFile(join(process.env.MANTLE_TEST_CURRENT_DATA_PALETTES || process.argv[2], 'themes', theme + '.css'), 'utf8');
    const colors = (name) => [...sheet.matchAll(new RegExp('--mantle-' + name + ':\\s*([^;]+);', 'g'))].map((match) => match[1].trim());
    const surfaces = colors('surface-ground'),
        fonts = colors('text-color'),
        idx = theme === 'aura' && scheme === 'dark' ? 1 : 0;
    assert.ok(surfaces[idx] && fonts[idx]);
    await page.evaluate(
        ({ background, text }) => {
            document.documentElement.style.setProperty('--audit-bg', background);
            document.documentElement.style.setProperty('--audit-fg', text);
        },
        { background: surfaces[idx], text: fonts[idx] }
    );
    await page.evaluate(() => document.fonts.ready);
    const screenshot = async (state, element) => {
        const file = [theme, mode, scheme, state].join('-') + '.png',
            image = await element.screenshot({ path: join(prefix, file), scale: 'css', animations: 'disabled' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const skin = async (state, element) => {
        computed[state] = await element.evaluate((e) => {
            const style = getComputedStyle(e),
                box = e.getBoundingClientRect();
            return {
                color: style.color,
                background: style.backgroundColor,
                outline: [style.outlineColor, style.outlineStyle, style.outlineWidth],
                border: style.borderColor,
                shadow: style.boxShadow,
                geometry: [box.width, box.height],
                active: e.getAttribute('aria-selected')
            };
        });
    };
    const caseRun = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (e) {
            findings.push({ name, error: String(e).split('\n').slice(0, 7).join('\n') });
        }
    };
    const bounds = async (scope) =>
        scope.locator('table').evaluate((t) => ({
            width: t.getBoundingClientRect().width,
            headers: [...t.querySelectorAll('thead th')].map((e) => e.getBoundingClientRect().width),
            cells: [...t.querySelectorAll('tbody tr:first-child > td')].map((e) => e.getBoundingClientRect().width)
        }));
    const near = (a, b, tol = 2) => assert.ok(Math.abs(a - b) <= tol, JSON.stringify({ a, b, tol }));
    const resize = async (scope, delta) => {
        const handle = scope.locator('.p-column-resizer').first(),
            helper = scope.locator('[data-resize-helper]');
        await handle.scrollIntoViewIfNeeded();
        await handle.hover();
        const box = await handle.boundingBox();
        assert.ok(box);
        const x = box.x + box.width / 2,
            y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        try {
            await page.mouse.move(x + delta, y, { steps: 10 });
            await helper.waitFor({ state: 'visible' });
        } catch (e) {
            await page.mouse.up();
            throw e;
        }
        return {
            helper,
            handleEdges: await handle.evaluate((e) => {
                const h = e.getBoundingClientRect(),
                    th = e.parentElement.getBoundingClientRect(),
                    s = getComputedStyle(e);
                return { fromLeft: h.left - th.left, fromRight: th.right - h.right, left: s.left, right: s.right, direction: s.direction };
            })
        };
    };
    for (const [m, d] of [
        ['fit', 'ltr'],
        ['expand', 'ltr'],
        ['fit', 'rtl']
    ]) {
        const id = m + '-' + d,
            scope = page.locator('#resize-' + id);
        await caseRun('resize ' + id, async () => {
            const before = await bounds(scope);
            await screenshot(id + '-before', scope);
            const shift = d === 'rtl' ? -36 : 36;
            const { helper, handleEdges } = await resize(scope, shift);
            try {
                await skin(id + '-helper', helper);
                await screenshot(id + '-moving', scope);
            } finally {
                await page.mouse.up();
            }
            await helper.waitFor({ state: 'hidden' });
            const after = await bounds(scope),
                event = await scope.locator('output').textContent();
            observed[id] = { before, after, event, handleEdges };
            await screenshot(id + '-after', scope);
            assert.match(event, /^region.name:-?\d+$/);
            const requested = parseInt(event.split(':')[1], 10);
            near(requested, shift);
            near(after.headers[0] - before.headers[0], shift);
            near(after.headers[1] - before.headers[1], m === 'fit' ? -shift : 0);
            near(after.headers[2] - before.headers[2], 0);
            near(after.width - before.width, m === 'fit' ? 0 : 36);
            after.headers.forEach((v, i) => near(v, after.cells[i]));
        });
    }
    const empty = page.locator('#empty');
    await caseRun('empty and loading state, accessible slot, filter-zero then restore', async () => {
        const text = empty.getByText('No results', { exact: true }),
            overlay = empty.getByRole('status', { name: 'Fetching rows' });
        assert.equal(await empty.locator('[data-empty] td').first().getAttribute('colspan'), '3');
        await text.waitFor();
        observed.emptyArgument = await text.getAttribute('data-empty-argument-type');
        await skin('empty-cell', empty.locator('[data-empty] td').first());
        await screenshot('empty-rest', empty);
        await empty.getByRole('button', { name: 'Begin empty request' }).click();
        await overlay.waitFor();
        assert.equal(await overlay.locator('[data-loading-icon]').count(), 1);
        observed.emptyCopyDuringLoading = await text.count();
        await skin('loading-overlay', overlay);
        await screenshot('empty-loading', empty);
        await empty.getByRole('button', { name: 'Resolve data' }).click();
        await overlay.waitFor({ state: 'hidden' });
        assert.equal(await empty.locator('tbody tr').count(), 3);
        await screenshot('empty-loaded', empty);
        await empty.getByRole('button', { name: 'Refresh data' }).click();
        await overlay.waitFor();
        assert.equal(await empty.locator('tbody tr').count(), 3);
        await screenshot('populated-loading', empty);
        await empty.getByRole('button', { name: 'Find nothing' }).click();
        await overlay.waitFor({ state: 'hidden' });
        await text.waitFor();
        assert.equal(await empty.locator('[data-empty] td').first().getAttribute('colspan'), '3');
        await screenshot('empty-filtered', empty);
        await empty.getByRole('button', { name: 'Clear filter' }).click();
        await text.waitFor({ state: 'detached' });
        assert.equal(await empty.locator('tbody tr').count(), 3);
    });
    const group = page.locator('#group');
    await caseRun('grouped header and footer spans, ordered row grouping and public PT slots', async () => {
        for (const name of ['footer-group', 'footer-first', 'footer-second', 'footer-label', 'footer-total', 'footer-detail', 'header-group', 'header-row']) {
            assert.equal(await group.locator('[data-slot=' + name + ']').count(), 1, name);
        }
        const total = group.locator('[data-slot=footer-total]'),
            label = group.locator('[data-slot=footer-label]');
        assert.equal(await total.getAttribute('rowspan'), '2');
        assert.equal(await label.getAttribute('colspan'), '2');
        assert.equal(await total.textContent(), '69 units');
        assert.equal(await group.getByRole('columnheader', { name: 'Inventory' }).getAttribute('colspan'), '2');
        const north = group.getByRole('cell', { name: 'North', exact: true });
        assert.equal(await north.getAttribute('rowspan'), '2');
        const row = group.locator('tbody tr');
        assert.deepEqual(await row.evaluateAll((r) => r.map((e) => e.textContent)), ['NorthAlpha11', 'Gamma35', 'SouthBeta23']);
        await skin('footer-total', total);
        await skin('rowspan-cell', north);
        await screenshot('grouped-rowspan-light-order', group);
        await group.getByRole('button', { name: 'Reverse region order' }).click();
        assert.deepEqual(await row.evaluateAll((r) => r.map((e) => e.textContent)), ['SouthBeta23', 'NorthAlpha11', 'Gamma35']);
        assert.equal(await north.getAttribute('rowspan'), '2');
        await screenshot('grouped-rowspan-reversed', group);
    });
    const bare = page.locator('#bare');
    await caseRun('unstyled PT retains native cells and app CSS without Mantle classes', async () => {
        for (const name of ['root', 'table', 'thead', 'body', 'column-header']) {
            assert.equal(await bare.locator('[data-slot=' + name + ']').count(), 1, name);
        }
        assert.equal(await bare.locator('[data-slot=body-row]').count(), 3);
        assert.equal(await bare.locator('[data-slot=column-body]').count(), 3);
        assert.equal(await bare.locator('.p-component,.p-datatable').count(), 0);
        assert.equal(await bare.getByRole('table').evaluate((e) => getComputedStyle(e).backgroundColor), 'rgb(238, 241, 253)');
        const alpha = bare.getByRole('row', { name: /Alpha/ });
        await alpha.click();
        assert.equal(await bare.locator('output').textContent(), 'a');
        assert.equal(await alpha.getAttribute('aria-selected'), 'true');
        await skin('unstyled-selected', alpha);
        await screenshot('unstyled-app-css-selection', bare);
    });
    return { checks, findings, frames, computed, observed };
};
const results = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'datatable-layout-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: 'resources/themes/' + process.env.MANTLE_TEST_THEMES + '/theme.css',
    pageOptions: { viewport: { width: 1040, height: 940 } }
});
if (process.env.MANTLE_TEST_V10_STATIC !== '1') {
    const pairs = results
        .filter((item) => item.mode === 'static')
        .flatMap((base) => {
            const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
            return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state]?.file, identical: frame.sha256 === peer.frames[state]?.sha256 }));
        });
    const behavioral = results.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
    const computedDiffs = results
        .filter((base) => base.mode === 'static')
        .flatMap((base) => {
            const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
            return Object.entries(base.computed)
                .filter(([state, paint]) => JSON.stringify(paint) !== JSON.stringify(peer.computed[state]))
                .map(([state, left]) => ({ theme: base.theme, scheme: base.scheme, state, left, right: peer.computed[state] }));
        });
    if (process.env.MANTLE_TEST_OUTPUT) {
        await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify({ contexts: results.length, pairs, behavioral, computedDiffs }, null, 2));
    }
    process.exitCode = behavioral.length || computedDiffs.length ? 1 : 0;
}
