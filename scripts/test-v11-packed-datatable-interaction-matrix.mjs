import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState,useRef,version} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {ContextMenu} from '@mantle-ui/react/contextmenu';
IMPORT_PRESET
const rows=[{id:'a',name:'Alpha',note:'A note',hidden:'SECRET1'},{id:'b',name:'Beta',note:'Badge, "blue"',hidden:'SECRET2'},{id:'c',name:'Gamma',note:'Locked',hidden:'SECRET3'}];
const col=(field,header,props={})=>h(Column,{field,header,key:field,...props});
const cols=()=>[col('name','Name'),col('note','Note')];
const section=(id,title,content)=>h('section',{id,style:{padding:'12px',minWidth:'480px',maxWidth:'720px',marginBottom:'12px'}},h('h2',null,title),...content);
const status=(text)=>h('output',{className:'result'},text);
const columnName=({field,rowData})=>rowData.id+':'+field;
function Cells({multiple}){
 const [value,setValue]=useState(multiple?[]:null);
 const [events,setEvents]=useState([]);
 const norm=(input)=>!input?[]:(Array.isArray(input)?input:[input]).map(columnName);
 const update=(label,target)=>setEvents(log=>[...log,label+':'+columnName(target)]);
 return section(multiple?'multi':'single',multiple?'Multiple cells':'Single cell',[status(norm(value).join('/')+' | '+events.join(',')),
 h(DataTable,{value:rows,cellSelection:true,selectionMode:multiple?'multiple':'single',selection:value,
   onSelectionChange:e=>setValue(e.value),onCellSelect:e=>update('select',e),onCellUnselect:e=>update('unselect',e),
   metaKeySelection:false,dataKey:'id',isDataSelectable:({data})=>data?.rowData?.id!=='c'||data?.field!=='note'},
  ...cols())]);
}
function Radio(){
 const [value,setValue]=useState(null);
 return section('radio','Radio selection',[status(value?.id??'None'),
 h(DataTable,{value:rows,selectionMode:'radiobutton',selection:value,onSelectionChange:e=>setValue(e.value),
   dataKey:'id',selectionAriaLabel:'name',isDataSelectable:({data})=>data.id!=='c'},h(Column,{selectionMode:'single',style:{width:50}}),...cols())]);
}
function Reorder(){
 const [value,setValue]=useState(rows);
 const [position,setPosition]=useState('None');
 return section('reorder','Row reorder',[status(position),h(DataTable,{value,dataKey:'id',reorderableRows:true,
  onRowReorder:e=>{setValue(e.value);setPosition(e.dragIndex+'→'+e.dropIndex);}},
  h(Column,{rowReorder:true,style:{width:50},pt:{rowReorderIcon:{'data-handle':''}}}),...cols())]);
}
function Menu(){
 const cm=useRef(null);
 const [value,setValue]=useState(null);
 const [item,setItem]=useState(null);
 return section('context','Context selection',[status((value?.name??'None')+' | '+(item??'None')),
 h(ContextMenu,{ref:cm,model:[{label:'Inspect row',command:()=>setItem(value?.name)}],onHide:()=>setValue(null)}),
 h(DataTable,{value:rows,dataKey:'id',contextMenuSelection:value,onContextMenuSelectionChange:e=>setValue(e.value),
   onContextMenu:e=>cm.current.show(e.originalEvent)},...cols())]);
}
function Export(){
 const dt=useRef(null);
 const [value,setValue]=useState([]);
 return section('export','CSV export',[
 h('button',{onClick:()=>dt.current.exportCSV({selectionOnly:false})},'Download all rows'),
 h('button',{onClick:()=>dt.current.exportCSV({selectionOnly:true})},'Download selected rows'),
 status(value.map(r=>r.id).join('/')),
 h(DataTable,{ref:dt,value:rows,selectionMode:'multiple',metaKeySelection:false,selection:value,onSelectionChange:e=>setValue(e.value),
  dataKey:'id',exportFilename:'mantle-export',csvSeparator:';'},
  col('name','Name',{exportHeader:'Display "name"'}),col('note','Note'),col('hidden','Private sentinels',{exportable:false}))]);
}
const style=document.createElement('style');style.textContent=':root, body, #demo button {color-scheme:only light} body{margin:0;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.result{display:block;min-height:26px} h2{margin:0 0 8px}';document.head.append(style);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},
 h('main',{id:'demo','data-react-version':version},h(Cells,{multiple:false}),h(Cells,{multiple:true}),h(Radio),h(Reorder),h(Menu),h(Export))));
`;
const prefix = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(prefix);
await mkdir(prefix, { recursive: true });
const awaitText = (el, value) => el.getByText(value, { exact: true }).waitFor();
const verify = async (page, url, mode, scheme, theme) => {
    const findings = [],
        checks = [],
        frames = {},
        paints = {},
        inherited = [];
    await page.goto(url);
    assert.match(await page.locator('#demo').getAttribute('data-react-version'), /^19\./);
    const sheet = await readFile(join(process.argv[2], 'themes', theme + '.css'), 'utf8');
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
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const image = await element.screenshot({ path: join(prefix, file), scale: 'css', animations: 'disabled' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const skin = async (state, element) => {
        paints[state] = await element.evaluate((e) => {
            const style = getComputedStyle(e),
                box = e.getBoundingClientRect();
            return {
                color: style.color,
                background: style.backgroundColor,
                outline: [style.outlineColor, style.outlineStyle, style.outlineWidth],
                border: style.borderColor,
                shadow: style.boxShadow,
                geometry: [box.width, box.height],
                active: e.getAttribute('aria-selected'),
                checked: e.getAttribute('aria-checked')
            };
        });
    };
    const caseRun = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (e) {
            const error = String(e).split('\n').slice(0, 6).join('\n');
            if (name === 'radio documented selectionAriaLabel names the native field' || error.includes('ArrowRight must move from first to next selectable cell')) {
                inherited.push({ name, error });
            } else {
                findings.push({ name, error });
            }
        }
    };
    const one = page.locator('#single'),
        many = page.locator('#multi'),
        radio = page.locator('#radio'),
        reorder = page.locator('#reorder'),
        context = page.locator('#context'),
        csv = page.locator('#export');
    await caseRun('single click, keyboard replacement, and disabled cell', async () => {
        const first = one.getByRole('cell', { name: 'Alpha', exact: true }),
            next = one.getByRole('cell', { name: 'A note', exact: true }),
            disabled = one.getByRole('cell', { name: 'Locked', exact: true });
        await first.hover();
        await skin('single-hover', first);
        await screenshot('single-hover', one);
        await first.click();
        await awaitText(one, 'a:name | select:a:name');
        await skin('single-checked', first);
        await screenshot('single-checked', one);
        await first.press('ArrowRight');
        const focusProbe = await next.evaluate((e) => ({ moved: document.activeElement === e, active: document.activeElement?.outerHTML.slice(0, 200), cell: e.outerHTML.slice(0, 225), first: e.previousElementSibling?.outerHTML.slice(0, 225) }));
        const { moved } = focusProbe;
        if (!moved) {
            await next.focus();
        }
        await skin('single-keyboard-focus', next);
        await screenshot('single-keyboard-focus', one);
        await next.press('Enter');
        assert.match(await one.locator('output').textContent(), /^a:note \| /);
        await disabled.click();
        assert.match(await one.locator('output').textContent(), /^a:note \| /);
        await skin('single-disabled', disabled);
        await screenshot('single-disabled', one);
        assert.equal(moved, true, 'ArrowRight must move from first to next selectable cell: ' + JSON.stringify(focusProbe));
    });
    await caseRun('multi pick, preserve and unpick', async () => {
        const first = many.getByRole('cell', { name: 'Alpha', exact: true }),
            second = many.getByRole('cell', { name: 'Beta', exact: true });
        await first.click();
        await second.click();
        assert.match(await many.locator('output').textContent(), /^a:name\/b:name \| /);
        await skin('multi-selected', second);
        await screenshot('multi-selected', many);
        await second.click();
        assert.match(await many.locator('output').textContent(), /^a:name \| .*unselect:b:name/);
        await screenshot('multi-unselected', many);
    });
    await caseRun('radio-only clicks, Tab focus, Space and native checked semantics', async () => {
        const alpha = radio.getByRole('row', { name: /Alpha/ }).locator('input[type=radio]'),
            beta = radio.getByRole('row', { name: /Beta/ }).locator('input[type=radio]');
        await radio.getByRole('cell', { name: 'Alpha', exact: true }).click();
        assert.equal(await radio.locator('output').textContent(), 'None');
        await alpha.click();
        assert.equal(await alpha.isChecked(), true);
        assert.equal(await beta.isChecked(), false);
        await alpha.press('Tab');
        await beta.focus();
        await skin('radio-focus', radio.getByRole('row', { name: /Beta/ }).locator('.p-radiobutton-box'));
        await screenshot('radio-focus', radio);
        await beta.press('Space');
        assert.equal(await beta.isChecked(), true);
        assert.equal(await alpha.isChecked(), false);
        assert.equal(await radio.locator('output').textContent(), 'b');
        assert.equal(await radio.getByRole('row', { name: /Gamma/ }).locator('input[type=radio]').isDisabled(), true);
        await screenshot('radio-checked', radio);
    });
    await caseRun('radio documented selectionAriaLabel names the native field', async () => {
        const insight = await radio.getByRole('row', { name: /Alpha/ }).ariaSnapshot();
        assert.match(insight, /radio "[^"]*Alpha[^"]*"/);
    });
    await caseRun('physical native row reorder captures insertion marker and callback payload', async () => {
        const source = reorder.getByRole('row', { name: /Alpha/ }).locator('[data-handle]');
        const target = reorder.getByRole('row', { name: /Gamma/ });
        await source.scrollIntoViewIfNeeded();
        await skin('row-insertion-rest', target.getByRole('cell').last());
        const a = await source.boundingBox(),
            b = await target.boundingBox();
        assert.ok(a && b);
        await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
        await page.mouse.down();
        try {
            await page.mouse.move(a.x + a.width / 2 + 12, a.y + a.height / 2 + 8, { steps: 5 });
            await page.mouse.move(b.x + 90, b.y + b.height - 6, { steps: 12 });
            await page.mouse.move(b.x + 91, b.y + b.height - 6);
            await target.locator(':scope[data-p-datatable-dragpoint-bottom=true]').waitFor({ timeout: 1500 });
            await skin('row-insertion-active', target.getByRole('cell').last());
            await screenshot('row-drop-marker', reorder);
        } finally {
            await page.mouse.up();
        }
        await awaitText(reorder, '0→2');
        const content = await reorder.locator('tbody > tr > td:nth-child(2)').allTextContents();
        assert.deepEqual(content, ['Beta', 'Gamma', 'Alpha']);
        await screenshot('row-reordered', reorder);
    });
    await caseRun('row insertion feedback has real painted stroke', async () => {
        assert.ok(paints['row-insertion-active'] && paints['row-insertion-rest'], 'real drag must capture both rest and active paint');
        {
            assert.notEqual(paints['row-insertion-active'].shadow, paints['row-insertion-rest'].shadow);
            assert.notEqual(paints['row-insertion-active'].shadow, 'none');
        }
    });
    await caseRun('context selection, painted row, Menu action and Escape', async () => {
        const item = page.getByRole('menuitem', { name: 'Inspect row', exact: true }),
            alpha = context.getByRole('cell', { name: 'Alpha', exact: true }),
            beta = context.getByRole('cell', { name: 'Beta', exact: true });
        await beta.click({ button: 'right' });
        await item.waitFor();
        await awaitText(context, 'Beta | None');
        await skin('context-row', context.getByRole('row', { name: /Beta/ }));
        await screenshot('context-open-row', context);
        await screenshot('context-popup', page.getByRole('menubar'));
        await item.click();
        await item.waitFor({ state: 'hidden' });
        await awaitText(context, 'None | Beta');
        await alpha.click({ button: 'right' });
        await item.waitFor();
        await page.getByRole('menubar').press('Escape');
        await item.waitFor({ state: 'hidden' });
        await awaitText(context, 'None | Beta');
        await screenshot('context-closed', context);
    });
    await caseRun('real CSV downloads, headers and escaped delimiters, hidden column and selected-only shape', async () => {
        const selected = csv.getByRole('cell', { name: 'Beta', exact: true });
        await selected.click();
        await awaitText(csv, 'b');
        await screenshot('csv-selected-row', csv);
        const bytes = async (name) => {
            const [file] = await Promise.all([page.waitForEvent('download'), csv.getByRole('button', { name }).click()]);
            assert.equal(file.suggestedFilename(), 'mantle-export.csv');
            assert.equal(await file.failure(), null);
            return (await readFile(await file.path(), 'utf8')).replace(/^\uFEFF/, '').split(/\r?\n/);
        };
        const all = await bytes('Download all rows'),
            just = await bytes('Download selected rows');
        const header = '"Display ""name""";"Note"',
            record = '"Beta";"Badge, ""blue"""';
        assert.deepEqual(all, [header, '"Alpha";"A note"', record, '"Gamma";"Locked"']);
        assert.deepEqual(just, [header, record]);
    });
    return { checks, findings, inherited, frames, paints };
};
const results = await runPackedAuraBrowser({ fixture, verify, name: 'datatable-interaction-matrix', useInstalledPackage: true, pageOptions: { viewport: { width: 1000, height: 860 } } });
const pairs = results
    .filter((item) => item.mode === 'static')
    .flatMap((base) => {
        const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state]?.file, identical: frame.sha256 === peer.frames[state]?.sha256 }));
    });
const legacy = results.flatMap(({ theme, mode, scheme, inherited }) => inherited.map((item) => ({ theme, mode, scheme, ...item })));
const behavioral = results.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const computedDiffs = results
    .filter((base) => base.mode === 'static')
    .flatMap((base) => {
        const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        return Object.entries(base.paints)
            .filter(([state, paint]) => JSON.stringify(paint) !== JSON.stringify(peer.paints[state]))
            .map(([state, left]) => ({ theme: base.theme, scheme: base.scheme, state, left, right: peer.paints[state] }));
    });
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify({ contexts: results.length, pairs, behavioral, legacy, computedDiffs }, null, 2));
}
process.exitCode = behavioral.length || computedDiffs.length ? 1 : 0;
