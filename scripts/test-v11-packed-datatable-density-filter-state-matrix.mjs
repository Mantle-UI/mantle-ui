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
IMPORT_PRESET
const rows=[{id:1,name:'Alpha',rating:'Good'},{id:2,name:'Beta',rating:'Fair'},{id:3,name:'Gamma',rating:'Good'},{id:4,name:'Delta',rating:'Fair'},{id:5,name:'Epsilon',rating:'Good'},{id:6,name:'Zeta',rating:'Fair'}];
const longRows=Array.from({length:35},(_,i)=>({id:i,name:'Entry '+i,rating:i%2?'Good':'Fair'}));
const col=(field,header,params={})=>h(Column,{field,header,key:field,...params});
const segment=(id,title,content)=>h('section',{id,style:{padding:12,width:660,maxWidth:'100%',marginBottom:12}},h('h2',null,title),...content);
const button=(text,action)=>h('button',{onClick:action},text);
const standard=()=>[col('name','Name'),col('rating','Rating')];
function Density(){
 const [layout,setLayout]=useState('normal'),[grid,setGrid]=useState(false),[odd,setOdd]=useState(false),[hide,setHide]=useState(false);
 const sizes=['small','normal','large'];
 return segment('density','Density, lines, stripes and columns',[
 ...sizes.map(name=>button(name,()=>setLayout(name))),button('Toggle gridlines',()=>setGrid(!grid)),
 button('Toggle stripes',()=>setOdd(!odd)),button('Toggle rating',()=>setHide(!hide)),
 h(DataTable,{value:rows.slice(0,3),size:layout,showGridlines:grid,stripedRows:odd},
      col('name','Name'),col('rating','Rating',{hidden:hide}),col('id','Id'))
 ]);
}
function Flex(){
 const [wide,setWide]=useState(false);
 return segment('flex','Flex scroll retains sticky header',[button('Change available height',()=>setWide(v=>!v)),
 h('div',{style:{display:'flex',flexDirection:'column',height:wide?375:210,width:480}},
 h(DataTable,{value:longRows,scrollable:true,scrollHeight:'flex',tableStyle:{minWidth:420}},...standard()))]);
}
function Filters(){
 const initial=()=>({name:{value:null,matchMode:'contains'},rating:{value:null,matchMode:'equals'}});
 const [filters,setFilters]=useState(initial);
 const ratingInput=(scope)=>h('select',{'aria-label':'Choose exact rating',value:scope.value??'',onChange:e=>scope.filterApplyCallback(e.currentTarget.value||null)},
 h('option',{value:''},'All ratings'),h('option',{value:'Good'},'Good'),h('option',{value:'Fair'},'Fair'));
 return segment('filters','Controlled row filters with a custom selector',[
 h(DataTable,{value:rows,filterDisplay:'row',filters,onFilter:e=>setFilters(e.filters),filterDelay:0,emptyMessage:'Nothing found'},
 col('name','Name',{filter:true,showFilterMenu:false,filterPlaceholder:'Find a row'}),
 col('rating','Rating',{filter:true,showFilterMenu:false,filterElement:ratingInput}))
 ]);
}
function Persist(){
 const [epoch,setEpoch]=useState(0);
 return segment('persist','Sort and page persistence',[
 button('Remount table',()=>setEpoch(v=>v+1)),
 h(DataTable,{key:epoch,value:rows,paginator:true,rows:2,stateStorage:'session',stateKey:'mantle-density-persistence'},
 col('name','Name',{sortable:true}),col('rating','Rating'))
 ]);
}
const styles=document.createElement('style');styles.textContent=':root, body, #audit button, #audit select, #audit input {color-scheme:only light} body{margin:0;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.result{display:block;min-height:26px} h2{margin:0 0 8px}';document.head.append(styles);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},
 h('main',{id:'audit','data-react-version':version},h(Density),h(Flex),h(Filters),h(Persist))));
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

    const density = page.locator('#density');
    await caseRun('density ordering, gridline and stripe paint, dynamic hidden column', async () => {
        const table = density.getByRole('table');
        const row = table.locator('tbody tr').first(),
            heights = [];
        for (const size of ['small', 'normal', 'large']) {
            await density.getByRole('button', { name: size, exact: true }).click();
            heights.push((await row.boundingBox()).height);
            await skin('density-' + size, row);
            await screenshot('density-' + size, density);
        }
        observed.density = heights;
        assert.ok(heights[0] < heights[1] && heights[1] < heights[2], String(heights));
        const th = table.locator('th').first(),
            border = (e) => [getComputedStyle(e).borderLeftWidth, getComputedStyle(e).borderRightWidth];
        const before = await th.evaluate(border);
        await density.getByRole('button', { name: 'Toggle gridlines' }).click();
        const after = await th.evaluate(border);
        assert.notDeepEqual(after, before);
        await screenshot('density-gridlines', density);
        await density.getByRole('button', { name: 'Toggle stripes' }).click();
        const fill = await table.locator('tbody tr').evaluateAll((rows) => rows.map((r) => getComputedStyle(r).backgroundColor));
        assert.notEqual(fill[0], fill[1]);
        assert.equal(fill[0], fill[2]);
        await screenshot('density-stripes', density);
        await density.getByRole('button', { name: 'Toggle rating' }).click();
        assert.deepEqual(await table.locator('th').allTextContents(), ['Name', 'Id']);
        assert.deepEqual(await row.locator('td').allTextContents(), ['Alpha', '1']);
        await screenshot('density-hidden', density);
        await density.getByRole('button', { name: 'Toggle rating' }).click();
        assert.deepEqual(await table.locator('th').allTextContents(), ['Name', 'Rating', 'Id']);
    });
    const flex = page.locator('#flex');
    await caseRun('flexible scroll height, real wheel and sticky header', async () => {
        const scroller = flex.locator('.p-datatable-wrapper'),
            heading = flex.getByRole('columnheader', { name: 'Name' }),
            cell = flex.getByRole('cell', { name: 'Entry 0', exact: true });
        const measure = () => scroller.evaluate((e) => ({ scroll: e.scrollTop, height: e.clientHeight, total: e.scrollHeight, top: e.getBoundingClientRect().top }));
        await scroller.scrollIntoViewIfNeeded();
        const old = await measure(),
            head0 = await heading.boundingBox(),
            cell0 = await cell.boundingBox();
        assert.ok(old.height > 130 && old.height < 270 && old.total > old.height);
        await screenshot('flex-short', flex);
        const p = await scroller.boundingBox();
        await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
        await page.mouse.wheel(0, 190);
        await page.waitForFunction(() => document.querySelector('#flex .p-datatable-wrapper').scrollTop > 140);
        const head1 = await heading.boundingBox(),
            cell1 = await cell.boundingBox();
        assert.ok(Math.abs(head1.y - old.top - (head0.y - old.top)) <= 1);
        assert.ok(cell0.y - cell1.y > 140);
        await screenshot('flex-scrolled', flex);
        await flex.getByRole('button', { name: 'Change available height' }).click();
        const wide = await measure();
        observed.flex = { old, wide };
        assert.ok(wide.height > old.height + 140 && wide.total > wide.height);
        assert.ok(wide.scroll > 135);
        await screenshot('flex-expanded-scrolled', flex);
    });
    const filters = page.locator('#filters');
    await caseRun('basic and custom row filters control intersection, empty and reset', async () => {
        const input = filters.getByPlaceholder('Find a row'),
            select = filters.getByRole('combobox', { name: 'Choose exact rating' });
        await input.fill('a');
        await filters.getByRole('cell', { name: 'Epsilon', exact: true }).waitFor({ state: 'detached' });
        assert.equal(await filters.locator('tbody tr').count(), 5);
        await select.selectOption('Good');
        await filters.getByRole('cell', { name: 'Beta', exact: true }).waitFor({ state: 'detached' });
        const names = await filters.locator('tbody tr td:first-child').allTextContents();
        assert.deepEqual(names, ['Alpha', 'Gamma']);
        await skin('custom-select', select);
        await screenshot('row-custom-filtered', filters);
        await input.fill('zzzz');
        await filters.getByText('Nothing found', { exact: true }).waitFor();
        await screenshot('row-custom-empty', filters);
        await input.fill('');
        await filters.getByRole('cell', { name: 'Epsilon', exact: true }).waitFor();
        assert.equal(await filters.locator('tbody tr').count(), 3);
        await select.selectOption('');
        await filters.getByRole('cell', { name: 'Beta', exact: true }).waitFor();
        assert.equal(await filters.locator('tbody tr').count(), 6);
    });
    const persist = page.locator('#persist');
    await caseRun('sorting plus page restore on remount using public stateStorage', async () => {
        const header = persist.getByRole('columnheader', { name: 'Name' }),
            body = persist.locator('tbody tr td:first-child');
        await header.press('Enter');
        assert.equal(await header.getAttribute('aria-sort'), 'ascending');
        await persist.locator('.p-paginator-next').click();
        assert.deepEqual(await body.allTextContents(), ['Delta', 'Epsilon']);
        await screenshot('persist-page-two', persist);
        await persist.getByRole('button', { name: 'Remount table' }).click();
        assert.equal(await header.getAttribute('aria-sort'), 'ascending');
        assert.deepEqual(await body.allTextContents(), ['Delta', 'Epsilon']);
        await screenshot('persist-page-two-after-remount', persist);
    });
    return { checks, findings, frames, computed, observed };
};
const results = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'datatable-density-filter-state-matrix',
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
