/* Advanced packed Paginator and VirtualScroller lifecycles, with browser screenshot checkpoints. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_LIFECYCLE_SHOT_DIR || (await mkdtemp(path.join(os.tmpdir(), 'mantle-pagination-scroll-')));
await mkdir(outputDir, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Paginator } from '@mantle-ui/react/paginator';",
    "import { VirtualScroller } from '@mantle-ui/react/virtualscroller';",
    'IMPORT_PRESET',
    "const names=(prefix,count=120)=>Array.from({length:count},(_,i)=>prefix+' '+i);",
    "const initial=names('Original'), replacement=names('Replacement'), short=names('Short',3);",
    "const group='FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport JumpToPageInput RowsPerPageDropdown';",
    "const frame='.lifecycle-fixture{background:var(--shot-ground,#f4f4f6);color:var(--shot-text,#222);max-width:970px;padding:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;font:14px var(--shot-font,Arial)}.lifecycle-fixture section{background:var(--shot-card,#fff);padding:10px;min-width:0}.lifecycle-fixture h2{margin:0 0 8px}.lifecycle-fixture .wide{grid-column:span 2}.lifecycle-fixture output{display:block;margin-top:8px;overflow-wrap:anywhere}.lifecycle-fixture .fixture-control{background:#ddd;color:#222;border:1px solid #888;padding:3px 6px;margin:0 7px 8px 0;font:13px Arial}.lifecycle-row{height:28px;display:flex;align-items:center;padding:0 8px}.pending{height:28px;display:flex;align-items:center;background:var(--shot-card);color:inherit}';",
    "const ctl=(id,text,onClick)=>h('button',{id,type:'button',className:'fixture-control',onClick},text);",
    "const scrollRow=(name,meta)=>h('div',{className:'lifecycle-row','data-index':meta.index},name);",
    'function Scene(){',
    ' const [page,setPage]=useState({first:80,rows:10}),[count,setCount]=useState(107),[events,setEvents]=useState([]),[sizes,setSizes]=useState({first:20,rows:10}),[sizeEvent,setSizeEvent]=useState(null),[scrollItems,setScrollItems]=useState(initial),[mount,setMount]=useState(true),[delays,setDelays]=useState([]),[loading,setLoading]=useState(false),[appended,setAppended]=useState(initial);',
    ' const replaceRef=useRef(null);',
    ' const move=(event)=>{setPage({first:event.first,rows:event.rows});setEvents(old=>[...old,event])};',
    " const template={layout:'PrevPageLink PageLinks CurrentPageReport NextPageLink',CurrentPageReport:({currentPage,totalPages,ariaLive})=>h('output',{'aria-live':ariaLive,'data-custom-report':true},currentPage+' / '+totalPages),PageLinks:({page,ariaCurrent,ariaLabel,onClick,className})=>h('button',{type:'button',className,onClick,'aria-current':ariaCurrent,'aria-label':ariaLabel},'P'+(page+1))};",
    " return h('div',{className:'lifecycle-fixture'},h('style',null,frame),",
    "  h('section',{id:'paging',className:'wide'},h('h2',null,'Controlled Paginator deep links'),ctl('deep','Read deep-link page',()=>setPage({first:60,rows:10})),ctl('shrink','Shrink dataset',()=>setCount(24)),ctl('empty','Empty dataset',()=>{setPage({first:0,rows:10});setCount(0)}),ctl('restore','Restore dataset',()=>setCount(107)),h(Paginator,{...page,totalRecords:count,pageLinkSize:5,onPageChange:move,template:{layout:group},rowsPerPageOptions:[5,10,20],currentPageReportTemplate:'{currentPage} of {totalPages} ({first}–{last} of {totalRecords})'}),h('output',{id:'paging-state'},JSON.stringify({page,count,events}))),",
    "  h('section',{id:'templates',className:'wide'},h('h2',null,'Custom Paginator and row-size events'),h(Paginator,{...sizes,totalRecords:95,pageLinkSize:3,onPageChange:e=>{setSizeEvent(e);setSizes({first:e.first,rows:e.rows})},template,leftContent:h('span',null,'Inventory'),rightContent:h('span',null,'End')}),h(Paginator,{...sizes,totalRecords:95,rowsPerPageOptions:[10,25],onPageChange:e=>{setSizeEvent(e);setSizes({first:e.first,rows:e.rows})},template:'RowsPerPageDropdown'}),h(Paginator,{id:'paginator-hidden',first:0,rows:10,totalRecords:4,alwaysShow:false}),h('output',{id:'size-event'},JSON.stringify(sizeEvent))),",
    "  h('section',{id:'replacement'},h('h2',null,'VirtualScroller replacement/restoration'),ctl('scroll-deep','Scroll deep',()=>replaceRef.current.scrollToIndex(75)),ctl('same','Replace same size',()=>setScrollItems(replacement)),ctl('small','Replace smaller',()=>setScrollItems(short)),ctl('no-rows','Clear rows',()=>setScrollItems([])),ctl('restore-rows','Restore rows',()=>setScrollItems(initial)),h(VirtualScroller,{ref:replaceRef,items:scrollItems,itemSize:28,scrollHeight:'126px',style:{width:'100%',height:'126px'},itemTemplate:scrollRow})),",
    "  h('section',{id:'cancel'},h('h2',null,'VirtualScroller cancel and remount'),ctl('cancel-toggle','Toggle delayed list',()=>setMount(x=>!x)),h('output',{'data-ranges':true},JSON.stringify(delays)),mount&&h(VirtualScroller,{items:initial,itemSize:28,lazy:true,step:14,showLoader:true,delay:650,loadingTemplate:index=>h('span',{className:'pending'},'Loading controlled range'),onLazyLoad:range=>setDelays(old=>[...old,range.first]),scrollHeight:'126px',style:{width:'100%',height:'126px'},itemTemplate:scrollRow})),",
    "  h('section',{id:'append'},h('h2',null,'VirtualScroller append with custom loader'),ctl('external-start','Start custom loading',()=>setLoading(true)),ctl('external-done','Replace and finish',()=>{setAppended(replacement);setLoading(false)}),loading&&h('p',{role:'status',className:'pending'},'Consumer loading indicator'),h(VirtualScroller,{items:appended,itemSize:28,lazy:true,appendOnly:true,loaderDisabled:true,showLoader:true,loading,onLazyLoad:()=>{},scrollHeight:'126px',style:{width:'100%',height:'126px'},itemTemplate:scrollRow})));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        errors = [],
        shots = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1050, height: 950 });
    await page.goto(url);
    await page.locator('.lifecycle-fixture').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.p-paginator')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async () => {
        document.documentElement.style.backgroundColor = '#777';
        const source = getComputedStyle(document.querySelector('.p-paginator'));
        const root = document.querySelector('.lifecycle-fixture');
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
    const snap = async (key, selector = '.lifecycle-fixture') => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = path.join(outputDir, [theme, mode, scheme, key].join('-') + '.png');
        const png = await page.locator(selector).screenshot({ path: file, caret: 'hide', animations: 'disabled' });
        shots[key] = { file, sha: createHash('sha256').update(png).digest('hex') };
    };
    const pag = page.locator('#paging'),
        templates = page.locator('#templates'),
        rep = page.locator('#replacement'),
        cancel = page.locator('#cancel'),
        append = page.locator('#append');
    const pageModel = async () => JSON.parse(await page.locator('#paging-state').textContent());
    const wheel = async (loc, amount) => {
        await loc.scrollIntoViewIfNeeded();
        await loc.hover();
        await page.mouse.wheel(0, amount);
    };
    await snap('initial');
    await run('paginator-controlled-link-window-narrow', async () => {
        const active = pag.locator('.p-paginator-page[aria-current=true]');
        assert.equal(await active.textContent(), '9');
        const before = (await pageModel()).events.length;
        await pag.getByRole('button', { name: 'Read deep-link page' }).press('Enter');
        assert.equal(await active.textContent(), '7');
        assert.equal((await pageModel()).events.length, before);
        assert.equal(await pag.locator('.p-paginator-page').count(), 5);
        await page.setViewportSize({ width: 390, height: 900 });
        const geom = await pag.locator('.p-paginator').evaluate((el) => {
            const b = el.getBoundingClientRect();
            const r = [...el.querySelectorAll('.p-paginator-element,.p-paginator-page-input,.p-dropdown')].filter((x) => x.offsetWidth > 0).map((x) => x.getBoundingClientRect());
            return { documentFit: document.documentElement.scrollWidth <= window.innerWidth, within: r.every((x) => x.left >= b.left - 1 && x.right <= b.right + 1), multipleLines: new Set(r.map((x) => Math.round(x.top))).size > 1 };
        });
        await snap('paginator-narrow-linked', '#paging');
        await page.setViewportSize({ width: 1050, height: 950 });
        assert.ok(geom.documentFit && geom.within && geom.multipleLines, JSON.stringify(geom));
    });
    await run('paginator-custom-pages-and-hidden-single-page', async () => {
        assert.equal(await templates.locator('#paginator-hidden').count(), 0);
        const next = templates.getByRole('button', { name: 'Page 4' });
        await next.press('Enter');
        assert.equal(await next.getAttribute('aria-current'), 'true');
        await templates.locator('[data-custom-report]').getByText('4 / 10').waitFor();
        await snap('paginator-custom-template', '#templates');
    });
    await run('paginator-per-page-event-uses-new-total', async () => {
        await templates.locator('.p-dropdown-trigger').click();
        await page.getByRole('option', { name: '25', exact: true }).click();
        const event = JSON.parse(await page.locator('#size-event').textContent());
        await templates.locator('[data-custom-report]').getByText('1 / 4').waitFor();
        await snap('paginator-row-size-event', '#templates');
        assert.deepEqual(event, { first: 0, rows: 25, page: 0, totalPages: 4 }, 'onPageChange reports page count for its emitted rows value');
    });
    await run('paginator-jump-and-shrink', async () => {
        const jump = pag.locator('input.p-inputnumber-input');
        await jump.press('Control+A');
        await jump.press('9');
        await jump.press('Tab');
        assert.equal((await pageModel()).page.first, 80, 'Typing a valid page navigates using keyboard');
        await pag.getByRole('button', { name: 'Shrink dataset' }).click();
        await page.waitForFunction(() => JSON.parse(document.querySelector('#paging-state').textContent).page.first === 20);
        assert.equal(await pag.locator('.p-paginator-page[aria-current=true]').textContent(), '3');
        await snap('paginator-shrunk-deep-link', '#paging');
    });
    await run('paginator-invalid-jump-keeps-display-coherent', async () => {
        const jump = pag.locator('input.p-inputnumber-input');
        await jump.press('Control+A');
        await jump.press('9');
        await jump.press('Tab');
        const state = await pageModel();
        assert.ok(state.page.first < state.count);
        await snap('paginator-invalid-jump', '#paging');
        const actualPage = String(Math.floor(state.page.first / state.page.rows) + 1);
        assert.equal(await jump.inputValue(), actualPage, 'Jump input must not show a rejected out-of-range value');
        assert.equal(await jump.getAttribute('aria-valuenow'), actualPage);
    });
    await run('paginator-empty-restores-active-controls', async () => {
        await pag.getByRole('button', { name: 'Empty dataset' }).click();
        assert.equal(await pag.locator('.p-paginator-page').count(), 0);
        for (const className of ['first', 'prev', 'next', 'last']) assert.ok(await pag.locator('.p-paginator-' + className).isDisabled());
        assert.ok(await pag.locator('input.p-inputnumber-input').isDisabled());
        await snap('paginator-empty', '#paging');
        await pag.getByRole('button', { name: 'Restore dataset' }).click();
        assert.equal(await pag.locator('.p-paginator-page[aria-current=true]').textContent(), '1');
        assert.ok(!(await pag.locator('.p-paginator-next').isDisabled()));
    });
    await run('virtual-same-size-replacement-keeps-current-window', async () => {
        await rep.getByRole('button', { name: 'Scroll deep' }).press('Enter');
        await rep.getByText('Original 75', { exact: true }).waitFor();
        await rep.getByRole('button', { name: 'Replace same size' }).click();
        await rep.getByText('Replacement 75', { exact: true }).waitFor();
        assert.equal(await rep.getByText('Original 75', { exact: true }).count(), 0);
        await snap('virtual-replacement-window', '#replacement');
    });
    await run('virtual-short-replacement-and-empty-restore', async () => {
        await rep.getByRole('button', { name: 'Replace smaller' }).click();
        await rep.getByText('Short 0', { exact: true }).waitFor();
        await rep.getByText('Short 2', { exact: true }).waitFor();
        await snap('virtual-short-replacement', '#replacement');
        await rep.getByRole('button', { name: 'Clear rows' }).click();
        assert.equal(await rep.locator('.lifecycle-row').count(), 0);
        await snap('virtual-empty-replacement', '#replacement');
        await rep.getByRole('button', { name: 'Restore rows' }).click();
        await rep.getByText('Original 0', { exact: true }).waitFor();
    });
    await run('virtual-cancel-debounced-load-on-unmount', async () => {
        const viewport = cancel.locator('.p-virtualscroller');
        const log = cancel.locator('[data-ranges]');
        await log.getByText('[0]', { exact: true }).waitFor();
        await wheel(viewport, 1300);
        await viewport.locator('.p-virtualscroller-loader').waitFor();
        await snap('virtual-cancel-delayed-loader', '#cancel');
        await cancel.getByRole('button', { name: 'Toggle delayed list' }).press('Enter');
        await viewport.waitFor({ state: 'detached' });
        await page.waitForTimeout(720);
        assert.equal(await log.textContent(), '[0]', 'unmount cancels the queued range');
        await cancel.getByRole('button', { name: 'Toggle delayed list' }).press('Space');
        await log.getByText('[0,0]', { exact: true }).waitFor();
        await viewport.getByText('Original 0', { exact: true }).waitFor();
        await snap('virtual-remounted', '#cancel');
    });
    await run('virtual-append-custom-loader-keeps-existing-rows', async () => {
        const viewport = append.locator('.p-virtualscroller');
        const original = await viewport.getByText('Original 0', { exact: true }).elementHandle();
        await wheel(viewport, 900);
        await viewport.getByText('Original 32', { exact: true }).waitFor();
        assert.ok(await original.evaluate((element) => element.isConnected));
        await append.getByRole('button', { name: 'Start custom loading' }).click();
        assert.ok(await append.getByRole('status').isVisible());
        await snap('virtual-append-external-loader', '#append');
        const remained = await original.evaluate((element) => element.isConnected);
        const visibleName = await viewport.getByText('Original 32', { exact: true }).isVisible();
        assert.equal(await viewport.locator('.p-virtualscroller-loader').count(), 0);
        await append.getByRole('button', { name: 'Replace and finish' }).click();
        await viewport.getByText('Replacement 32', { exact: true }).waitFor();
        await snap('virtual-append-replaced', '#append');
        assert.ok(remained && visibleName, 'appendOnly with loaderDisabled must keep mounted and visible rows while the consumer owns the loader');
        assert.ok(await original.evaluate((element) => element.isConnected && element.textContent === 'Replacement 0'), 'replacement updates the same retained row node');
    });
    return { mode, scheme, checks, failures, errors, shots };
};
const report = await runPackedAuraBrowser({ fixture, verify, name: 'paginator-virtual-lifecycle', useInstalledPackage: true });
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
