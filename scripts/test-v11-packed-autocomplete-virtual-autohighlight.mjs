import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory);
await mkdir(directory, { recursive: true });

const fixture = [
    "import {createElement as h,useState} from 'react';",
    "import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    "import {AutoComplete} from '@mantle-ui/react/autocomplete';",
    'IMPORT_PRESET',
    "const grouped=(items)=>[{label:'First group',entries:items.slice(0,20)},{label:'Second group',entries:items.slice(20)}];",
    "const options=Array.from({length:50},(_,i)=>({label:'Station '+String(i).padStart(3,'0'),disabled:i===0}));",
    'window.audit={};',
    "const sheet=document.createElement('style'); sheet.textContent='body{margin:0;font:15px system-ui}main{padding:18px}section{margin:11px 0;display:grid;gap:4px}'; document.head.append(sheet);",
    'function Sample({name,isGrouped=false,virtual=false,lazy=false,automatic=true}){',
    ' const [value,setValue]=useState(null);const [suggestions,setSuggestions]=useState([]);',
    ' const data=window.audit[name] ||= {calls:[],selected:[],ranges:[]};',
    ' data.refresh=()=>setSuggestions(current=>current.slice());',
    ' const completeMethod=({query})=>{data.calls.push(query);setSuggestions(lazy?Array.from({length:options.length}):isGrouped?grouped(options):options.slice());};',
    ' const onLazyLoad=({first,last})=>{data.ranges.push([first,last]);data.release=()=>setSuggestions(previous=>{const next=previous.slice();for(let i=first;i<last;i++) next[i]=options[i];return next;});};',
    " return h('section',null,h('label',{htmlFor:name},name),h(AutoComplete,{inputId:name,value,suggestions,field:'label',optionGroupLabel:isGrouped?'label':undefined,optionGroupChildren:isGrouped?'entries':undefined,scrollHeight:'152px',virtualScrollerOptions:virtual?{itemSize:38,numToleratedItems:2,lazy,onLazyLoad:lazy?onLazyLoad:undefined}:undefined,autoHighlight:automatic,delay:0,completeMethod,onChange:e=>setValue(e.value),onSelect:e=>data.selected.push(e.value.label)}));",
    '}',
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Sample,{name:'plain'}),h(Sample,{name:'grouped',isGrouped:true}),h(Sample,{name:'virtual-flat',virtual:true}),h(Sample,{name:'virtual-grouped',virtual:true,isGrouped:true}),h(Sample,{name:'virtual-manual',virtual:true,automatic:false}),h(Sample,{name:'virtual-delayed',virtual:true,lazy:true}),h(Sample,{name:'virtual-close',virtual:true,lazy:true}),h(Sample,{name:'virtual-interrupted',virtual:true,lazy:true}),h('button',{id:'outside'},'Outside')));"
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const observations = {},
        findings = [],
        images = [],
        errors = [];
    const field = (id) => page.locator('#' + id);
    const panel = () => page.locator('.p-autocomplete-panel:visible').last();
    const highlighted = () => panel().locator('li[data-p-highlight="true"]').allTextContents();
    const awaitFrames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const check = (name, actual, expected) => {
        observations[name] = actual;
        if (JSON.stringify(actual) !== JSON.stringify(expected)) findings.push({ name, actual, expected });
    };
    const selectEvents = (id) => page.evaluate((id) => window.audit[id].selected, id);
    const pic = async (label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        await panel().screenshot({ path: join(directory, file) });
        images.push(file);
    };
    const close = async (id) => {
        if ((await field(id).getAttribute('aria-expanded')) === 'true') {
            await field(id).press('Escape');
            await panel().waitFor({ state: 'hidden' });
        }
    };
    const opened = async (id, query = 'stat') => {
        await field(id).fill(query);
        await panel().getByRole('option', { name: 'Station 001', exact: true }).waitFor();
        await awaitFrames();
    };
    const lazyStart = async (id) => {
        await field(id).fill('stat');
        await panel().waitFor();
        await page.waitForFunction((id) => typeof window.audit[id].release === 'function', id);
        check(id + '-available-before-release', await panel().getByRole('option').count(), 0);
    };
    const lazyRelease = async (id) => {
        await page.evaluate((id) => window.audit[id].release(), id);
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    for (const id of ['plain', 'grouped', 'virtual-flat', 'virtual-grouped']) {
        await opened(id);
        check(id + '-first-enabled-highlight', await highlighted(), ['Station 001']);
        await pic(id + '-initial');
        await field(id).press('Enter');
        await awaitFrames();
        check(id + '-enter-commits-real-row', await selectEvents(id), ['Station 001']);
        await close(id);
    }

    await opened('virtual-grouped', 'stations');
    check('reopened-virtual-grouped-highlights-again', await highlighted(), ['Station 001']);
    await close('virtual-grouped');
    await field('virtual-grouped').fill('Station');
    await panel().getByRole('option', { name: 'Station 001', exact: true }).waitFor();
    await awaitFrames();
    check('escape-and-new-query-create-fresh-initial-highlight', await highlighted(), ['Station 001']);
    await close('virtual-grouped');

    await opened('virtual-manual');
    check('auto-highlight-disabled-does-not-preselect', await highlighted(), []);
    await field('virtual-manual').press('ArrowDown');
    await awaitFrames();
    // Existing manual navigation handles the row independently; this is a control for not introducing any auto-focus.
    observations['auto-highlight-disabled-manual-row'] = await highlighted();
    await close('virtual-manual');

    await lazyStart('virtual-delayed');
    await lazyRelease('virtual-delayed');
    await panel().getByRole('option', { name: 'Station 001', exact: true }).waitFor();
    await awaitFrames();
    check('virtual-delayed-first-enabled-after-response', await highlighted(), ['Station 001']);
    await pic('virtual-delayed-after-response');
    if ((await highlighted())[0] === 'Station 001') {
        await field('virtual-delayed').press('ArrowDown');
        await awaitFrames();
        check('virtual-delayed-arrow-moves-to-second-enabled', await highlighted(), ['Station 002']);
        await page.evaluate(() => window.audit['virtual-delayed'].refresh());
        await awaitFrames();
        check('virtual-delayed-repaint-preserves-user-highlight', await highlighted(), ['Station 002']);
    }
    await close('virtual-delayed');

    await lazyStart('virtual-interrupted');
    await field('virtual-interrupted').press('ArrowDown');
    await lazyRelease('virtual-interrupted');
    await panel().getByRole('option', { name: 'Station 001', exact: true }).waitFor();
    await awaitFrames();
    check('pending-observer-stops-on-manual-keyboard-navigation', await highlighted(), []);
    await close('virtual-interrupted');

    await lazyStart('virtual-close');
    await field('virtual-close').press('Escape');
    await panel().waitFor({ state: 'hidden' });
    await lazyRelease('virtual-close');
    await awaitFrames();
    check('close-before-delayed-options-never-reopens', await field('virtual-close').getAttribute('aria-expanded'), 'false');
    check('no-browser-errors', errors, []);
    return { observations, findings, images };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'autocomplete-virtual-autohighlight', pageOptions: { viewport: { width: 980, height: 850 } } });
if (process.env.MANTLE_TEST_AUTOCOMPLETE_OBSERVE !== '1')
    assert.deepEqual(
        report.flatMap((row) => row.findings.map((f) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...f }))),
        []
    );
