/* DataView client sorting, dual controlled paginators, actual list/grid and scoped paint. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.match(process.env.MANTLE_TEST_BROWSER, /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
if (directory) await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { DataView, DataViewLayoutOptions } from '@mantle-ui/react/dataview';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
document.head.append(Object.assign(document.createElement('style'),{textContent:'body{margin:0;font:15px/1.35 system-ui}.audit-layout{margin:12px;width:min(760px,calc(100vw - 24px));color:var(--audit-fg,#242424)}.audit-tools{padding-bottom:10px}.inventory-layout-list{display:flex;flex-direction:column;gap:6px;padding:8px}.inventory-layout-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:8px}.inventory-item{border:1px solid currentColor;padding:10px;overflow:hidden}.layout-tools{display:flex;justify-content:space-between;align-items:center}.extra{margin-top:12px}.audit-load{display:inline-block}'}));
const input=Object.freeze([['four',4],['tie-beta',2],['six',6],['first',1],['tie-alpha',2],['three',3],['five',5]].map(([name,value])=>Object.freeze({name,details:Object.freeze({rank:value})})));
const item=(row, layout)=>h('article',{className:'inventory-item',key:row.name,'data-record':row.name,'data-layout':layout},row.name+' (#'+row.details.rank+')');
const list=(rows, layout)=>h('div',{className:'inventory-layout-'+layout},rows.map(row=>item(row,layout)));
const toolbar={background:'rgb(36,59,80)',color:'rgb(241,246,251)'};
const local={'--mantle-dataview-header-background':toolbar.background,'--mantle-dataview-header-color':toolbar.color};
const buttons=(layout,onChange)=>h(DataViewLayoutOptions,{layout,onChange,'aria-label':'Catalog layout'});
const controlledRef={current:null};
window.auditDataView={source:input,page:[],layout:[],ref:controlledRef};
function Scene(){
 const [layout,setLayout]=useState('list'), [first,setFirst]=useState(0), [rows,setRows]=useState(2), [sort,setSort]=useState(1), [loading,setLoading]=useState(false),[value,setValue]=useState(input),[accept,setAccept]=useState(false),[extra,setExtra]=useState(false);
 const ctl=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 return h('main',{className:'audit-layout'},
 h('div',{className:'audit-tools'},
 ctl('accept','Apply pager changes',()=>setAccept(true)),
 ctl('desc','Rank descending',()=>setSort(-1)),ctl('asc','Rank ascending',()=>setSort(1)),
 ctl('working','Toggle loading',()=>setLoading(old=>!old)),
 ctl('empty','Empty catalog',()=>{setFirst(0);setValue([])}),ctl('restore','Restore catalog',()=>{setFirst(0);setValue(input)}),
 ctl('show-uncontrolled','Uncontrolled controls',()=>setExtra(true))),
 h(DataView,{id:'catalog',ref:controlledRef, value, dataKey:'name',listTemplate:list,
 paginator:true,paginatorPosition:'both',rowsPerPageOptions:[2,3,7],rows,first,layout,sortField:'details.rank',sortOrder:sort,loading,
 currentPageReportTemplate:'Showing {first} to {last} of {totalRecords}',paginatorTemplate:'CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
 emptyMessage:'No matching inventory',
 onPage(event){window.auditDataView.page.push([event.first,event.rows,event.page,event.pageCount,event.totalPages]);if(accept){setFirst(event.first);setRows(event.rows)}},
 header:h('div',{className:'layout-tools'},h('b',null,'My inventory'),buttons(layout,(event)=>{window.auditDataView.layout.push(event.value);setLayout(event.value)})),
 footer:h('span',null,'Inventory footer'),paginatorLeft:h('span',{'data-page-left':true},'Page controls'),paginatorRight:h('span',{'data-page-right':true},'End controls'),
 pt:{header:{'data-section':'header'},footer:{'data-section':'footer'},loadingOverlay:{'data-section':'loading'},emptyMessage:{'data-section':'empty'}}}),
 extra&&h('section',{className:'extra'},
 h(DataView,{id:'uncontrolled',value:input,rows:3,layout:'list',paginator:true,paginatorPosition:'top',itemTemplate:item}),
 h(DataView,{id:'single',value:input.slice(0,1),rows:3,paginator:true,alwaysShowPaginator:false,layout:'list',itemTemplate:item}),
 h(DataView,{id:'local-css',value:[],header:'App CSS',emptyMessage:'CSS scope empty',style:local,pt:{header:{'data-section':'header'}}}),
 h(DataView,{id:'local-dt',value:[],header:'App DT',emptyMessage:'DT scope empty',dt:{header:toolbar},pt:{header:{'data-section':'header'}}}),
 h(DataView,{id:'unstyled',value:input.slice(0,1),layout:'list',unstyled:true,itemTemplate:item,pt:{root:{'data-unstyled':'kept'}}})));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const images = [];
    const metrics = {};
    const checks = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const main = page.locator('#catalog');
    const top = main.locator('.p-paginator-top');
    const bottom = main.locator('.p-paginator-bottom');
    const report = (loc) => loc.locator('.p-paginator-current');
    const next = (loc) => loc.locator('.p-paginator-next');
    const last = (loc) => loc.locator('.p-paginator-last');
    const previous = (loc) => loc.locator('.p-paginator-prev');
    const group = main.locator('.p-dataview-layout-options');
    const list = group.locator('button').first();
    const grid = group.locator('button').last();
    const records = (root = main) => root.locator('[data-record]').evaluateAll((nodes) => nodes.map((node) => [node.dataset.record, node.dataset.layout]));
    const logged = (key = 'page') => page.evaluate((key) => window.auditDataView[key].splice(0), key);
    const cmd = (id) => page.locator('#' + id).click();
    const capture = async (label, root = main) => {
        if (directory) {
            const path = join(directory, [theme, mode, scheme, label].join('-') + '.png');
            await root.screenshot({ path, caret: 'hide', animations: 'disabled', scale: 'css' });
            images.push(path);
        }
        metrics[label] = await root.evaluate((el) => {
            const inspect = (role) => {
                if (!role) return null;
                const c = getComputedStyle(role);
                const box = role.getBoundingClientRect();
                return { background: c.backgroundColor, color: c.color, border: c.borderColor, outline: c.outline, shadow: c.boxShadow, focus: role.matches(':focus-visible'), width: box.width, height: box.height };
            };
            return {
                header: inspect(el.querySelector('[data-section="header"]')),
                loader: inspect(el.querySelector('[data-section="loading"]')),
                empty: inspect(el.querySelector('[data-section="empty"]')),
                layout: [...el.querySelectorAll('.p-dataview-layout-options button')].map((item) => [item.getAttribute('aria-pressed'), inspect(item), inspect(item.querySelector('svg'))]),
                page: [...el.querySelectorAll('.p-paginator-current')].map((item) => [item.textContent, inspect(item)]),
                rows: [...el.querySelectorAll('[data-record]')].map((item) => [item.dataset.record, item.dataset.layout, inspect(item)])
            };
        });
    };
    await main.locator('[data-record]').first().waitFor();
    await main.evaluate((element) => {
        const c = getComputedStyle(element);
        document.documentElement.style.backgroundColor = c.getPropertyValue('--mantle-surface-ground').trim() || 'white';
        document.documentElement.style.setProperty('--audit-fg', c.getPropertyValue('--mantle-text-color').trim() || '#242424');
    });
    await page.evaluate(() => document.fonts.ready);

    assert.deepEqual(await records(), [
        ['first', 'list'],
        ['tie-beta', 'list']
    ]);
    assert.deepEqual(await main.locator('.p-paginator-current').allTextContents(), ['Showing 1 to 2 of 7', 'Showing 1 to 2 of 7']);
    assert.equal(await previous(top).isDisabled(), true);
    assert.equal(await main.locator('[data-page-left]').count(), 2);
    assert.equal(await main.locator('[data-page-right]').count(), 2);
    assert.equal(await main.locator('[data-section=footer]').textContent(), 'Inventory footer');
    assert.equal(await page.evaluate(() => window.auditDataView.ref.current.getElement().id), 'catalog');
    assert.deepEqual(await logged(), []);
    await capture('sorted-list-first');
    checks.push('client nested sort before page slicing, stable equal ranks, dual controls and public ref');

    await next(top).press('Enter');
    assert.deepEqual(await logged(), [[2, 2, 1, 4, 4]]);
    assert.equal(await report(bottom).textContent(), 'Showing 1 to 2 of 7');
    assert.deepEqual(await records(), [
        ['first', 'list'],
        ['tie-beta', 'list']
    ]);
    await cmd('accept');
    await next(bottom).click();
    assert.deepEqual(await logged(), [[2, 2, 1, 4, 4]]);
    assert.deepEqual(await main.locator('.p-paginator-current').allTextContents(), ['Showing 3 to 4 of 7', 'Showing 3 to 4 of 7']);
    assert.deepEqual(await records(), [
        ['tie-alpha', 'list'],
        ['three', 'list']
    ]);
    if (mode !== 'v10-static') {
        assert.equal(await group.getAttribute('role'), 'group');
        assert.equal(await list.getAttribute('aria-pressed'), 'true');
        assert.match(await grid.getAttribute('aria-label'), /grid/i);
    }
    await grid.focus();
    await capture('layout-keyboard-focus');
    await page.keyboard.press('Space');
    assert.deepEqual(await logged('layout'), ['grid']);
    assert.deepEqual(await logged(), []);
    assert.deepEqual(await records(), [
        ['tie-alpha', 'grid'],
        ['three', 'grid']
    ]);
    if (mode !== 'v10-static') assert.equal(await grid.getAttribute('aria-pressed'), 'true');
    const cells = main.locator('[data-layout=grid]');
    assert.equal((await cells.first().boundingBox()).y, (await cells.last().boundingBox()).y);
    await grid.hover();
    await capture('selected-grid-hover');
    await page.mouse.down();
    await capture('selected-grid-pressed');
    await page.mouse.up();
    await logged('layout');
    checks.push('controlled page veto/accept, both paginators agree, keyboard grid and state paint without page reset');

    await last(top).press('Space');
    assert.deepEqual(await logged(), [[6, 2, 3, 4, 4]]);
    assert.equal(await next(bottom).isDisabled(), true);
    assert.deepEqual(await records(), [['six', 'grid']]);
    await capture('last-page-grid');
    await cmd('desc');
    assert.deepEqual(await records(), [['first', 'grid']]);
    assert.deepEqual(await logged(), []);
    await bottom.locator('.p-dropdown').click();
    await page.getByRole('option', { name: '3', exact: true }).click();
    assert.deepEqual(await logged(), [[0, 3, 0, 3, 3]]);
    assert.deepEqual(await records(), [
        ['six', 'grid'],
        ['five', 'grid'],
        ['four', 'grid']
    ]);
    assert.deepEqual(await main.locator('.p-paginator-current').allTextContents(), ['Showing 1 to 3 of 7', 'Showing 1 to 3 of 7']);
    await capture('desc-reset-page-size');
    assert.deepEqual(await page.evaluate(() => window.auditDataView.source.map((item) => item.name)), ['four', 'tie-beta', 'six', 'first', 'tie-alpha', 'three', 'five']);
    checks.push('last short page, controlled descending sort, page-size resets both paginators and source stays frozen');

    await cmd('working');
    assert.equal(await main.locator('[data-section=loading]').isVisible(), true);
    assert.deepEqual(await records(), [
        ['six', 'grid'],
        ['five', 'grid'],
        ['four', 'grid']
    ]);
    await capture('loading-keeps-grid');
    await cmd('working');
    await main.locator('[data-section=loading]').waitFor({ state: 'detached' });
    await cmd('empty');
    assert.equal(await main.locator('[data-section=empty]').textContent(), 'No matching inventory');
    assert.equal(await main.locator('[data-record]').count(), 0);
    await capture('empty-grid');
    await cmd('restore');
    assert.deepEqual(await records(), [
        ['six', 'grid'],
        ['five', 'grid'],
        ['four', 'grid']
    ]);
    checks.push('loading overlay keeps supplied grid, empty and restoration honor controlled sort and layout');

    await cmd('show-uncontrolled');
    const uncontrolled = page.locator('#uncontrolled');
    const one = page.locator('#single');
    assert.equal(await uncontrolled.locator('.p-paginator-bottom').count(), 0);
    assert.equal(await one.locator('.p-paginator').count(), 0);
    await next(uncontrolled.locator('.p-paginator-top')).click();
    assert.deepEqual(await records(uncontrolled), [
        ['first', 'list'],
        ['tie-alpha', 'list'],
        ['three', 'list']
    ]);
    await capture('uncontrolled-top-second', uncontrolled);
    assert.equal(await page.locator('#unstyled').getAttribute('data-unstyled'), 'kept');
    assert.equal(await page.locator('#unstyled.p-dataview').count(), 0);
    await capture('css-override', page.locator('#local-css'));
    await capture('dt-override', page.locator('#local-dt'));
    if (mode !== 'v10-static') {
        assert.equal(metrics['css-override'].header.background, 'rgb(36, 59, 80)');
        assert.equal(metrics['css-override'].header.color, 'rgb(241, 246, 251)');
        if (mode === 'runtime') {
            assert.equal(metrics['dt-override'].header.background, 'rgb(36, 59, 80)');
            assert.equal(metrics['dt-override'].header.color, 'rgb(241, 246, 251)');
        }
    }
    assert.deepEqual(errors, []);
    checks.push('uncontrolled top navigation, single-page hiding, unstyled item, custom component CSS/token override');
    return { checks, images, metrics };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'dataview-client-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_DATAVIEW_BASELINE_CSS,
    pageOptions: { viewport: { width: 900, height: 760 }, reducedMotion: 'reduce' }
});
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), images: report.reduce((total, row) => total + row.images.length, 0) }));
