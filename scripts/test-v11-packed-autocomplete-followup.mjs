import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import {createElement as h, useRef, useState} from 'react';",
    "import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    "import {AutoComplete} from '@mantle-ui/react/autocomplete';",
    'IMPORT_PRESET',
    "const options=Array.from({length:400},(_,i)=>'Station '+String(i).padStart(3,'0'));",
    'const state=window.audit={};',
    "function Sample({name,kind='immediate',dropdownMode='current',lazy=false,supersede=true}){",
    ' const data=state[name] ||= {calls:[],dropdown:[],selected:[],requests:[],settled:[]};',
    " const [value,setValue]=useState(''); const [suggestions,setSuggestions]=useState([]);",
    ' const generation=useRef(0);',
    ' const completeMethod=({query})=>{',
    '   const sequence=++generation.current; data.calls.push(query);',
    "   if(kind==='virtual'){ const items=lazy ? Array.from({length:400},(_,i)=>i<20 ? options[i] : undefined) : options.slice(); setSuggestions(items); return; }",
    "   if(kind==='manual'){ data.finish ||= {}; data.finish[query]=()=>{data.settled.push(query); if(!supersede || sequence===generation.current) setSuggestions([query+' result']);}; return; }",
    "   setSuggestions([query ? query+' result' : 'All options']);",
    ' };',
    ' const onLazyLoad=({first,last})=>{data.requests.push({first,last}); setSuggestions(previous=>{ const next=previous.slice(); for(let i=first;i<last;i++) next[i]=options[i]; return next; }); };',
    " const configs=kind==='virtual' ? {scrollHeight:'152px',virtualScrollerOptions:{itemSize:38,numToleratedItems:2,lazy,onLazyLoad:lazy?onLazyLoad:undefined}} : {};",
    " return h('section',{id:name},h('label',{htmlFor:name+'-input'},name),h(AutoComplete,{...configs,inputId:name+'-input',value,suggestions,delay:kind==='virtual'?0:220,dropdown:true,dropdownMode,minLength:2,appendTo:document.body,completeMethod,onChange:event=>setValue(event.value),onDropdownClick:event=>data.dropdown.push(event.query),onSelect:event=>data.selected.push(event.value)}));",
    '}',
    "const sheet=document.createElement('style'); sheet.textContent='body{margin:0;font:15px system-ui}main{padding:18px}section{margin:15px 0;display:grid;gap:4px}label{color:inherit}'; document.head.append(sheet);",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Sample,{name:'blank',dropdownMode:'blank'}),h(Sample,{name:'current'}),h(Sample,{name:'guarded',kind:'manual'}),h(Sample,{name:'unguarded',kind:'manual',supersede:false}),h(Sample,{name:'virtual',kind:'virtual'}),h(Sample,{name:'lazy',kind:'virtual',lazy:true}),h('button',{id:'outside'},'Dismiss')));"
].join('\n');

const screenshotDirectory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(screenshotDirectory, 'Set MANTLE_TEST_SCREENSHOTS to capture AutoComplete states');
await mkdir(screenshotDirectory, { recursive: true });

async function verify(page, url, mode, scheme, theme) {
    const observations = {},
        findings = [],
        images = [],
        browserErrors = [];
    const equal = (key, actual, expected) => {
        observations[key] = actual;
        if (JSON.stringify(actual) !== JSON.stringify(expected)) findings.push({ key, actual, expected });
    };
    const add = (key, value) => {
        observations[key] = value;
    };
    const input = (id) => page.locator('#' + id + '-input');
    const trigger = (id) => page.locator('#' + id + ' button.p-autocomplete-dropdown');
    const panel = () => page.locator('.p-autocomplete-panel:visible').last();
    const highlighted = () => panel().locator('li[data-p-highlight="true"]');
    const records = async (id) =>
        page.evaluate((id) => {
            const { calls, dropdown, selected, requests, settled } = window.audit[id];
            return { calls, dropdown, selected, requests, settled };
        }, id);
    const calls = async (id, number) => page.waitForFunction(({ id, number }) => window.audit[id].calls.length >= number, { id, number });
    const complete = async (id, query) => page.evaluate(({ id, query }) => window.audit[id].finish[query](), { id, query });
    const pic = async (target, label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        await target.screenshot({ path: join(screenshotDirectory, file) });
        images.push(file);
    };
    const close = async (id) => {
        if ((await input(id).getAttribute('aria-expanded')) === 'true') {
            await input(id).press('Escape');
            await panel().waitFor({ state: 'hidden' });
        }
    };
    const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    page.on('pageerror', (error) => browserErrors.push(error.message));
    await page.goto(url);
    await input('blank').waitFor();
    for (const id of ['blank', 'current']) {
        await input(id).fill('Cur');
        await calls(id, 1);
        await panel().getByRole('option', { name: 'Cur result' }).waitFor();
        await close(id);
        await trigger(id).click();
        await calls(id, 2);
        const name = id === 'blank' ? 'All options' : 'Cur result';
        await panel().getByRole('option', { name, exact: true }).waitFor();
        equal(id + '-mode-completion-and-click-query', await records(id), { calls: ['Cur', id === 'blank' ? '' : 'Cur'], dropdown: ['Cur'], selected: [], requests: [], settled: [] });
        equal(id + '-trigger-focus', await input(id).evaluate((x) => document.activeElement === x), true);
        const rendered = await panel()
            .getByRole('option', { name, exact: true })
            .evaluate((e) => {
                const cs = getComputedStyle(e),
                    rect = e.getBoundingClientRect();
                return { width: rect.width, height: rect.height, color: cs.color, visible: cs.visibility };
            });
        add(id + '-rendered-option', rendered);
        await pic(panel(), id + '-dropdown-results');
        await close(id);
    }
    await input('blank').fill('pending');
    await trigger('blank').click();
    await page.waitForTimeout(290);
    equal('explicit-blank-click-supersedes-pending-typed-query', (await records('blank')).calls, ['Cur', '', '']);
    equal('blank-options-remain-visible-after-pending-typing', await panel().getByRole('option').allTextContents(), ['All options']);
    await pic(panel(), 'explicit-blank-precedence');
    await close('blank');

    const asynchronous = async (id, prefix, guarded) => {
        const field = input(id);
        await field.fill(prefix + '-cancel');
        await field.fill(prefix + '-old');
        await calls(id, 1);
        await field.fill(prefix + '-new');
        await calls(id, 2);
        equal(id + '-debounce-cancellation', (await records(id)).calls, [prefix + '-old', prefix + '-new']);
        await complete(id, prefix + '-new');
        await panel()
            .getByRole('option', { name: prefix + '-new result' })
            .waitFor();
        await complete(id, prefix + '-old');
        await frames();
        const received = await panel().getByRole('option').allTextContents();
        if (guarded) {
            equal(id + '-guarded-late-result-preserves-latest', received, [prefix + '-new result']);
            await pic(panel(), 'guarded-latest-result');
        } else add(id + '-consumer-publishes-out-of-order-response', received);
        await close(id);
        await field.fill(prefix + '-clear');
        await calls(id, 3);
        await field.fill('');
        await complete(id, prefix + '-clear');
        await frames();
        equal(id + '-clear-does-not-reopen', await field.getAttribute('aria-expanded'), 'false');
    };
    await asynchronous('guarded', 'guard', true);
    await asynchronous('unguarded', 'raw', false);
    await input('guarded').fill('guard-blur');
    await calls('guarded', 4);
    await page.locator('#outside').click();
    await complete('guarded', 'guard-blur');
    await frames();
    equal('blur-before-inflight-resolution-does-not-reopen', await input('guarded').getAttribute('aria-expanded'), 'false');
    if ((await input('guarded').getAttribute('aria-expanded')) === 'true') {
        await pic(panel(), 'late-after-blur');
    }
    await close('guarded');

    for (const id of ['virtual', 'lazy']) {
        const field = input(id);
        await field.fill('Station');
        await panel().getByRole('option', { name: 'Station 000', exact: true }).waitFor();
        await field.press('ArrowDown');
        await frames();
        equal(id + '-first-keyboard-highlight', await highlighted().allTextContents(), ['Station 000']);
        await pic(panel(), id + '-start');
        const visited = [];
        for (let i = 1; i <= 27; i++) {
            await field.press('ArrowDown');
            await frames();
            visited.push((await highlighted().allTextContents())[0] ?? null);
        }
        const expected = Array.from({ length: 27 }, (_, i) => 'Station ' + String(i + 1).padStart(3, '0'));
        equal(id + '-keyboard-crosses-virtual-window', visited, expected);
        add(id + '-requests-after-keyboard', (await records(id)).requests);
        await pic(panel(), id + '-keyboard-boundary');
        await field.press('Enter');
        await frames();
        equal(id + '-enter-commits-highlighted-logical-row', (await records(id)).selected, ['Station 027']);
        await close(id);
        await field.fill('Station X');
        await panel().getByRole('option', { name: 'Station 000', exact: true }).waitFor();
        const scroller = panel().locator('.p-virtualscroller');
        await scroller.hover();
        await page.mouse.wheel(0, 1000);
        await page.waitForTimeout(150);
        await frames();
        const visible = await scroller.evaluate((n) => {
            const box = n.getBoundingClientRect();
            return [...n.querySelectorAll('li[role=option]')]
                .filter((e) => {
                    const r = e.getBoundingClientRect();
                    return r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
                })
                .map((e) => e.textContent);
        });
        add(id + '-physical-wheel-visible-rows', visible);
        equal(id + '-wheel-moves-to-real-options', visible.length > 0 && visible.every((x) => Number(x.split(' ')[1]) > 10), true);
        if (id === 'lazy')
            equal(
                'lazy-wheel-requests-real-server-range',
                (await records(id)).requests.some((range) => range.first > 10 && range.last > range.first),
                true
            );
        if (visible[0]) {
            await pic(panel(), id + '-wheel-loaded');
            await panel().getByRole('option', { name: visible[0], exact: true }).click();
            equal(id + '-pointer-commits-rendered-logical-row', (await records(id)).selected.at(-1), visible[0]);
        }
        await close(id);
    }
    equal('browser-errors', browserErrors, []);
    return { observations, findings, images };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'autocomplete-followup', pageOptions: { viewport: { width: 980, height: 850 } } });

if (process.env.MANTLE_TEST_AUTOCOMPLETE_OBSERVE !== '1') {
    assert.deepEqual(
        report.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...finding }))),
        []
    );
}
