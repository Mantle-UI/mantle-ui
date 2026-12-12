/* Controlled DataView lazy paging in list/grid and custom empty/filter restore. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {Component,createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {DataView,DataViewLayoutOptions} from '@mantle-ui/react/dataview';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.scene{margin:12px;max-width:780px}.tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.inventory-layout-list{display:flex;flex-direction:column;gap:5px}.inventory-layout-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.item{margin:6px;padding:12px;border:1px solid grey;border-radius:4px;box-sizing:border-box;min-height:44px}.additional{margin-top:16px}';document.head.append(styles);
const inventory = ['Alpha','Bravo','Charlie','Delta','Echo'].map((name,i)=>({id:i+1,name}));
const emptyLabel='No products match this filter';
window.pageEvents=[];
const item=(record,layout)=>h('article',{className:'item',key:record.id,'data-row':record.id,'data-layout':layout},record.name+' · '+layout);
const fullTemplate=(records,layout)=>h('div',{className:'inventory-layout-'+layout},records.map(record=>item(record,layout)));
class Catch extends Component{state={failed:false};static getDerivedStateFromError(){return {failed:true}};render(){return this.state.failed?h('output',{id:'optional-error'},'DataView failed to render empty'):this.props.children}}
function Scene(){
 const [layout,setLayout]=useState('list'), [first,setFirst]=useState(0), [rows,setRows]=useState(2), [total,setTotal]=useState(5), [data,setData]=useState(inventory.slice(0,2)),[loading,setLoading]=useState(false),[optional,setOptional]=useState(false);
 const ctl=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 return h(Card,{id:'canvas',title:'Inventory: server-side paging and layout',className:'scene'},
 h('div',{className:'tools'},ctl('resolve','Resolve page',()=>{setData(inventory.slice(first,first+rows));setLoading(false)}),ctl('empty','Filter with no matches',()=>{setFirst(0);setData([]);setTotal(0);setLoading(false)}),ctl('retained','Authoritative empty with cached rows',()=>{setFirst(0);setData(inventory.slice(0,2));setTotal(0);setLoading(false)}),ctl('restore','Clear filter',()=>{setFirst(0);setData(inventory.slice(0,rows));setTotal(inventory.length);setLoading(false)}),ctl('optional','Mount unopened catalogue',()=>setOptional(true))),
 h(DataView,{id:'inventory',dataKey:'id',value:data,lazy:true,loading,rows,first,totalRecords:total,paginator:true,
 paginatorTemplate:'CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink',currentPageReportTemplate:'Total products: {totalRecords}',
 onPage(event){window.pageEvents.push([event.first,event.rows,event.page,event.pageCount,event.totalPages]);setFirst(event.first);setRows(event.rows);setLoading(true)},
 layout,emptyMessage:emptyLabel,header:h(DataViewLayoutOptions,{layout,onChange:event=>setLayout(event.value),'aria-label':'Inventory layout'}),
 pt:{loadingOverlay:{id:'pending'},emptyMessage:{id:'custom-empty'}},listTemplate:fullTemplate}),
 h('div',{className:'additional'},optional&&h(Catch,null,h(DataView,{id:'optional-catalogue',lazy:true,paginator:true,rows:2,totalRecords:0,emptyMessage:'Catalogue has not been loaded',pt:{emptyMessage:{id:'optional-empty'}},listTemplate:fullTemplate})),
  optional&&h(DataView,{id:'fallback-total',value:inventory.slice(0,2),lazy:true,paginator:true,rows:2,paginatorTemplate:'CurrentPageReport',currentPageReportTemplate:'Fallback count: {totalRecords}',itemTemplate:item}),
  optional&&h(DataView,{id:'null-total',value:inventory.slice(0,2),lazy:true,paginator:true,rows:2,totalRecords:null,paginatorTemplate:'CurrentPageReport',currentPageReportTemplate:'Fallback count: {totalRecords}',itemTemplate:item}),
  optional&&h(DataView,{id:'cached-item-template',value:inventory.slice(0,2),lazy:true,paginator:true,rows:2,totalRecords:0,emptyMessage:emptyLabel,pt:{emptyMessage:{id:'cached-item-empty'}},itemTemplate:item})));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const errors = [];
    const observations = {};

    const equal = (key, actual, expected) => {
        observations[key] = actual;

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ key, actual, expected });
        }
    };

    const inventory = page.locator('#inventory');
    const ids = () => inventory.locator('[data-row]').evaluateAll((nodes) => nodes.map((node) => Number(node.dataset.row)));
    const layouts = () => inventory.locator('[data-row]').evaluateAll((nodes) => nodes.map((node) => node.dataset.layout));
    const total = () => inventory.locator('.p-paginator-current').innerText();
    const events = () => page.evaluate(() => window.pageEvents.splice(0));

    const press = async (target, method = 'click') => {
        if (method === 'click') {
            await target.click();
        } else {
            await target.focus();
            await target.press(method);
        }

        await frames(page);
    };

    const tool = (id) => press(page.locator('#' + id));

    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        images.push(name);
    };

    const layout = (name) => inventory.getByRole('button', { name: name + ' View', exact: false });
    const next = inventory.locator('.p-paginator-next');
    const previous = inventory.locator('.p-paginator-prev');
    const last = inventory.locator('.p-paginator-last');

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await inventory.locator('[data-row]').first().waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await frames(page);
    equal('initial-lazy-page', await ids(), [1, 2]);
    equal('initial-list-layout', await layouts(), ['list', 'list']);
    equal('initial-total-for-all-pages', await total(), 'Total products: 5');
    equal('initial-first-page-boundary', await previous.isDisabled(), true);
    equal('mount-makes-no-unrequested-lazy-call', await events(), []);
    await capture('initial-list');

    await press(next);
    equal('next-page-event', [...(await events())], [[2, 2, 1, 3, 3]]);
    equal('pending-page-has-overlay', await page.locator('#pending').isVisible(), true);
    equal('pending-page-retains-supplied-rows', await ids(), [1, 2]);
    await press(layout('Grid'), 'Enter');
    equal('grid-control-pressed', await layout('Grid').getAttribute('aria-pressed'), 'true');
    equal('pending-page-switch-does-not-fetch-again', await events(), []);
    equal('pending-grid-renders-supplied-rows', await layouts(), ['grid', 'grid']);
    await capture('pending-grid');
    await tool('resolve');
    equal('second-lazy-page-is-not-sliced-from-server-offset', await ids(), [3, 4]);
    equal('second-page-grid-layout', await layouts(), ['grid', 'grid']);
    equal('pending-overlay-clears-after-resolve', await page.locator('#pending').count(), 0);
    await capture('second-page-grid');

    await press(last, 'Enter');
    equal('last-page-event', await events(), [[4, 2, 2, 3, 3]]);
    await tool('resolve');
    await press(layout('List'));
    equal('list-control-pressed', await layout('List').getAttribute('aria-pressed'), 'true');
    equal('switching-to-list-does-not-fetch-again', await events(), []);
    equal('last-short-page', await ids(), [5]);
    equal('last-page-list-layout', await layouts(), ['list']);
    equal('last-page-boundary', await next.isDisabled(), true);
    await capture('last-page-list');

    await tool('empty');
    equal('server-empty-calls-back-no-false-page', await events(), []);
    equal('custom-empty-text', await inventory.locator('#custom-empty').allTextContents(), ['No products match this filter']);
    equal('empty-page-has-no-rows', await ids(), []);
    equal('empty-total-is-zero', await total(), 'Total products: 0');
    await press(layout('Grid'));
    equal('custom-empty-text-survives-grid', await inventory.locator('#custom-empty').allTextContents(), ['No products match this filter']);
    await capture('filtered-empty-grid');
    await tool('restore');
    equal('filter-restore-uses-first-page', await ids(), [1, 2]);
    equal('filter-restore-keeps-selected-grid-layout', await layouts(), ['grid', 'grid']);
    equal('filter-restore-total', await total(), 'Total products: 5');

    await tool('retained');
    equal('authoritative-zero-is-not-replaced-by-cached-page-length', await total(), 'Total products: 0');
    equal('authoritative-zero-renders-custom-empty-despite-cached-value', await inventory.locator('#custom-empty').allTextContents(), ['No products match this filter']);
    equal('authoritative-zero-renders-no-cached-rows', await ids(), []);
    await capture('authoritative-zero');
    await tool('optional');
    equal('omitted-value-custom-template-does-not-throw', await page.locator('#optional-error').count(), 0);
    equal('omitted-value-renders-custom-empty', await page.locator('#optional-empty').allTextContents(), ['Catalogue has not been loaded']);
    equal('omitted-total-falls-back-to-loaded-value-length', await page.locator('#fallback-total .p-paginator-current').innerText(), 'Fallback count: 2');
    equal('null-total-falls-back-to-loaded-value-length', await page.locator('#null-total .p-paginator-current').innerText(), 'Fallback count: 2');
    equal('individual-item-template-respects-authoritative-zero', await page.locator('#cached-item-template [data-row]').count(), 0);
    equal('individual-item-template-renders-custom-empty', await page.locator('#cached-item-empty').allTextContents(), ['No products match this filter']);
    equal('no-uncaught-page-errors', errors, []);
    await capture('unopened-catalogue');

    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'dataview-lazy-layout', pageOptions: { viewport: { width: 920, height: 700 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

if (findings.length && process.env.MANTLE_TEST_DATAVIEW_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
