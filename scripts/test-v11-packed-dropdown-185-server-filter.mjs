/* #185: compliant server-filter/virtual range consumer, not the reporter's unguarded sparse-array filter. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_SERVER_FILTER_SHOT_DIR || (await mkdtemp(path.join(os.tmpdir(), 'mantle-server-filter-185-')));
await mkdir(outputDir, { recursive: true });

const fixture = [
    "import { createElement as h, useEffect, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Dropdown } from '@mantle-ui/react/dropdown';",
    'IMPORT_PRESET',
    "const count={'':120,north:50,south:50,slow:50,none:0};",
    "const build=(query,index)=>({name:(query||'All')+' station '+index,id:(query||'all')+'-'+index,index,disabled:query==='north'&&index===21});",
    'const slotArray=(query)=>Array.from({length:count[query]||0},(_,index)=>index<10?build(query,index):undefined);',
    "const sceneStyle='#server-fixture{min-height:320px;background:var(--shot-ground,#f4f4f6);color:var(--shot-text,#222);padding:16px;width:500px;font:14px var(--shot-font,Arial)}#server-fixture h2{margin:0 0 12px}#server-fixture output{display:block;margin:10px 0;overflow-wrap:anywhere}';",
    'function Scene(){',
    " const [options,setOptions]=useState(()=>slotArray('')),[pending,setPending]=useState(false),[selected,setSelected]=useState(null),[records,setRecords]=useState({query:'',slotCount:120}),[audit,setAudit]=useState([]);",
    " const requested=useRef(''),committed=useRef(''),revision=useRef(0),cache=useRef(slotArray('')),timers=useRef(new Set()),ranges=useRef(new Set()),northCommits=useRef(0);",
    ' const record=(entry)=>setAudit(previous=>[...previous,entry]);',
    ' const later=(callback,delay)=>{const timer=setTimeout(()=>{timers.current.delete(timer);callback()},delay);timers.current.add(timer)};',
    ' useEffect(()=>()=>{for(const timer of timers.current)clearTimeout(timer)},[]);',
    ' const onFilter=({filter:query})=>{',
    "   const request=++revision.current; requested.current=query; ranges.current.clear();setPending(true);record({kind:'filter',query});",
    "   later(()=>{if(revision.current!==request){record({kind:'discarded',query});return;} committed.current=query;if(query==='north')northCommits.current++;const next=slotArray(query); cache.current=next; setOptions(next);setRecords({query,slotCount:next.length});setPending(false);record({kind:'filter-commit',query,slotCount:next.length,preloaded:next.filter(Boolean).length});},query==='slow'?1800:330);",
    ' };',
    ' const onLazyLoad=({first,last,filter:query})=>{',
    "   const ticket=revision.current;record({kind:'raw-range',query,first,last});",
    '   if (query!==requested.current||query!==committed.current||first<0||last<=first||last>cache.current.length) return;',
    '   if(cache.current.slice(first,last).every(Boolean)) return;',
    "   const key=ticket+':'+first+':'+last;if(ranges.current.has(key))return;ranges.current.add(key);",
    "   setPending(true);record({kind:'range',query,first,last});",
    "   later(()=>{if(revision.current!==ticket||committed.current!==query){record({kind:'discarded-range',query,first,last});return;}const next=cache.current.slice();for(let i=first;i<last;i++)next[i]=build(query,i);cache.current=next;setOptions(next);setPending(false);record({kind:'range-commit',query,first,last});},query==='north'&&northCommits.current>1&&first>=10?1600:450);",
    ' };',
    " return h('div',{id:'server-fixture'},h('style',null,sceneStyle),h('h2',null,'Backend-filtered stations'),h(Dropdown,{id:'server-filter',value:selected,options,optionLabel:'name',optionValue:'id',optionDisabled:'disabled',placeholder:'Pick a station',filter:true,showFilterClear:true,filterInputAutoFocus:true,scrollHeight:'190px',style:{width:320},emptyFilterMessage:'No stations on server',onFilter,onChange:e=>setSelected(e.value),itemTemplate:item=>h('span',{'data-record-index':item.index},item.name),virtualScrollerOptions:{lazy:true,onLazyLoad,itemSize:38,showLoader:true,delay:140,loading:pending}}),h(Dropdown,{id:'ordinary-filter',options:['Oak','Pear','Pine'],filter:true,placeholder:'Ordinary selection',style:{width:190}}),h('output',{id:'consumer-state'},JSON.stringify({...records,pending,selected})),h('script',{type:'application/json',id:'consumer-audit'},JSON.stringify(audit)));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        errors = [],
        shots = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 950, height: 700 });
    await page.goto(url);
    const trigger = page.locator('#server-filter');
    await trigger.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#server-filter')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async () => {
        document.documentElement.style.backgroundColor = '#777';
        const source = getComputedStyle(document.querySelector('#server-filter'));
        const root = document.querySelector('#server-fixture');
        for (const [name, token] of Object.entries({ ground: 'surface-ground', text: 'text-color', font: 'typography-font-family' })) {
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
    const snap = async (key, selector = '.p-dropdown-panel') => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = path.join(outputDir, [theme, mode, scheme, key].join('-') + '.png');
        const png = await page.locator(selector).screenshot({ path: file, caret: 'hide', animations: 'disabled' });
        shots[key] = { file, sha: createHash('sha256').update(png).digest('hex') };
    };
    const panel = page.locator('.p-dropdown-panel'),
        filter = panel.locator('.p-dropdown-filter'),
        viewport = panel.locator('.p-virtualscroller'),
        loader = viewport.locator('.p-virtualscroller-loader');
    const audit = async () => JSON.parse(await page.locator('#consumer-audit').textContent());
    const model = async () => JSON.parse(await page.locator('#consumer-state').textContent());
    const expectRecord = async (partial) => {
        const result = await page.waitForFunction((expected) => {
            const values = JSON.parse(document.querySelector('#consumer-audit').textContent);
            return values.find((value) => Object.entries(expected).every(([key, want]) => (key === 'minimumFirst' ? value.first >= want : value[key] === want))) || null;
        }, partial);
        return result.jsonValue();
    };
    const visibleIndexes = () =>
        viewport.evaluate((element) => {
            const frame = element.getBoundingClientRect();
            return [...element.querySelectorAll('li[role=option]')]
                .filter((row) => {
                    const box = row.getBoundingClientRect();
                    return box.top >= frame.top - 1 && box.bottom <= frame.bottom + 1;
                })
                .map((row) => Number(row.querySelector('[data-record-index]').dataset.recordIndex));
        });
    await trigger.click();
    await panel.waitFor();
    await viewport
        .getByRole('option', { name: /^All station / })
        .first()
        .waitFor({ timeout: 10000 });
    await loader.waitFor({ state: 'hidden' });
    await snap('initial-unfiltered');
    await run('server-filter-latest-response-and-50-slots', async () => {
        await filter.fill('slow');
        await expectRecord({ kind: 'filter', query: 'slow' });
        await loader.waitFor();
        const pendingTop = await viewport.evaluate((element) => element.scrollTop);
        await filter.press('ArrowDown');
        assert.equal(await filter.inputValue(), 'slow');
        assert.ok(await filter.evaluate((element) => element === document.activeElement));
        assert.equal(await viewport.evaluate((element) => element.scrollTop), pendingTop, 'No loaded choices should not force a scroll');
        await filter.fill('north');
        await expectRecord({ kind: 'filter', query: 'north' });
        assert.ok((await model()).pending);
        await snap('filter-controlled-pending');
        await expectRecord({ kind: 'filter-commit', query: 'north', slotCount: 50, preloaded: 10 });
        await viewport.getByText('north station 0', { exact: true }).waitFor();
        await loader.waitFor({ state: 'hidden' });
        await expectRecord({ kind: 'discarded', query: 'slow' });
        const latest = await model();
        assert.equal(latest.query, 'north');
        assert.equal(latest.slotCount, 50);
        assert.equal(latest.pending, false);
        assert.equal(await viewport.getByText(/slow station/).count(), 0);
        const first = await viewport.getByRole('option', { name: 'north station 0' }).getAttribute('aria-setsize');
        assert.equal(first, '50');
        await snap('filter-first-window');
    });
    await run('server-filter-wheel-fetches-later-window-and-clears-loader', async () => {
        await viewport.hover();
        await page.mouse.wheel(0, 760);
        await page.waitForFunction(() => document.querySelector('.p-dropdown-panel .p-virtualscroller').scrollTop >= 700);
        const sent = await expectRecord({ kind: 'range', query: 'north', minimumFirst: 10 });
        assert.ok(sent.first >= 10 && sent.last <= 50 && sent.first < sent.last);
        await loader.waitFor();
        await snap('later-window-controlled-loading');
        await expectRecord({ kind: 'range-commit', query: 'north', first: sent.first, last: sent.last });
        await loader.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => {
            const el = document.querySelector('.p-dropdown-panel .p-virtualscroller'),
                frame = el.getBoundingClientRect();
            return [...el.querySelectorAll('[data-record-index]')].some((item) => item.getBoundingClientRect().top >= frame.top && item.getBoundingClientRect().bottom <= frame.bottom && Number(item.dataset.recordIndex) >= 10);
        });
        assert.ok((await visibleIndexes()).some((index) => index >= 10));
        assert.equal((await model()).pending, false);
        await snap('later-window-loaded');
    });
    await run('server-filter-keyboard-focus-enters-loaded-window', async () => {
        const beforeTop = await viewport.evaluate((element) => element.scrollTop);
        await filter.press('ArrowDown');
        const activeOption = () => {
            const focus = document.activeElement;
            const candidate = focus?.getAttribute('role') === 'option' ? focus : document.getElementById(focus?.getAttribute('aria-activedescendant') || '');
            const bounds = candidate?.getBoundingClientRect();
            const viewport = document.querySelector('.p-dropdown-panel .p-virtualscroller')?.getBoundingClientRect();
            return !!bounds && !!viewport && candidate.getAttribute('role') === 'option' && bounds.bottom > viewport.top && bounds.top < viewport.bottom;
        };
        const keyboardReachedOption = await page.waitForFunction(activeOption, undefined, { timeout: 850 }).then(
            () => true,
            () => false
        );
        const focusState = await page.evaluate(() => {
            const active = document.activeElement;
            const activeId = active?.getAttribute('aria-activedescendant') || '';
            return {
                activeTag: active?.tagName,
                activeClass: active?.className,
                activeId,
                activeIdMounted: !!document.getElementById(activeId),
                markedOption: document.querySelector('.p-dropdown-panel li[data-p-focused=true]')?.getAttribute('aria-label') || null,
                scrollTop: document.querySelector('.p-dropdown-panel .p-virtualscroller')?.scrollTop
            };
        });
        await snap('keyboard-enter-window');
        assert.ok(keyboardReachedOption, 'Down arrow has neither actually focused option nor mounted active-descendant: ' + JSON.stringify(focusState));
        const activeRow = await panel.getByRole('option').evaluateAll((elements) => elements.find((element) => element === document.activeElement)?.getAttribute('aria-disabled') || 'none');
        assert.notEqual(activeRow, 'true');
        assert.equal(await viewport.evaluate((element) => element.scrollTop), beforeTop, 'Visible keyboard fallback must preserve wheel scroll position');
        await filter.press('ArrowUp');
        await page.waitForFunction(activeOption, undefined, { timeout: 850 });
        assert.equal(await viewport.evaluate((element) => element.scrollTop), beforeTop, 'Reverse fallback must preserve wheel scroll position');
        assert.equal(await filter.inputValue(), 'north');
    });
    await run('server-filter-keyboard-skips-disabled-and-commits-fetched-option', async () => {
        const top = await viewport.evaluate((element) => element.scrollTop);
        if (top < 650) {
            await viewport.hover();
            await page.mouse.wheel(0, 760 - top);
        }
        const option = viewport.getByRole('option', { name: 'north station 20', exact: true });
        await option.waitFor();
        await option.hover();
        await option.press('ArrowDown');
        const expected = viewport.getByRole('option', { name: 'north station 22', exact: true });
        const disabled = viewport.getByRole('option', { name: 'north station 21', exact: true });
        assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
        await snap('keyboard-fetched-selection');
        assert.ok(await expected.evaluate((element) => element === document.activeElement), 'Down from the newly fetched option skips disabled index 21');
        await page.keyboard.press('Enter');
        await panel.waitFor({ state: 'hidden' });
        const state = await model();
        assert.equal(state.selected, 'north-22');
        assert.equal(await trigger.locator('.p-dropdown-label').textContent(), 'north station 22');
        assert.ok(await trigger.locator('input').evaluateAll((elements) => elements.some((element) => element === document.activeElement)));
        await snap('closed-selection', '#server-fixture');
    });
    await run('server-filter-zero-results-and-reset', async () => {
        if (!(await panel.isVisible())) await trigger.click();
        await filter.fill('none');
        await expectRecord({ kind: 'filter-commit', query: 'none', slotCount: 0 });
        await panel.getByText('No stations on server', { exact: true }).waitFor();
        await loader.waitFor({ state: 'hidden' });
        await snap('server-empty-results');
        await filter.fill('');
        await expectRecord({ kind: 'filter-commit', query: '', slotCount: 120 });
        await viewport
            .getByRole('option', { name: /^All station / })
            .first()
            .waitFor({ timeout: 10000 });
        await page.waitForFunction(() => JSON.parse(document.querySelector('#consumer-state').textContent).pending === false);
        await loader.waitFor({ state: 'hidden' });
        assert.ok(!(await audit()).some((entry) => entry.kind === 'range' && entry.first < 0));
        await snap('clear-restores-unfiltered');
    });
    await run('server-filter-same-count-discards-old-range-and-loads-new-query', async () => {
        await filter.fill('north');
        await page.waitForFunction(() => {
            const values = JSON.parse(document.querySelector('#consumer-audit').textContent);
            return values.filter((value) => value.kind === 'filter-commit' && value.query === 'north').length === 2;
        });
        await viewport.getByText('north station 0', { exact: true }).waitFor();
        await loader.waitFor({ state: 'hidden' });
        const oldRequests = (await audit()).filter((entry) => entry.kind === 'range' && entry.query === 'north');
        await viewport.hover();
        await page.mouse.wheel(0, 760);
        const held = await (
            await page.waitForFunction((previous) => {
                const found = JSON.parse(document.querySelector('#consumer-audit').textContent).filter((entry) => entry.kind === 'range' && entry.query === 'north');
                return found.length > previous && found.at(-1).first >= 10 ? found.at(-1) : null;
            }, oldRequests.length)
        ).jsonValue();
        await loader.waitFor();
        await filter.fill('south');
        await expectRecord({ kind: 'filter-commit', query: 'south', slotCount: 50, preloaded: 10 });
        await expectRecord({ kind: 'discarded-range', query: 'north', first: held.first, last: held.last });
        await loader.waitFor({ state: 'hidden' });
        await snap('same-count-new-query');
        const newState = await model();
        assert.equal(newState.query, 'south');
        assert.equal(newState.slotCount, 50);
        assert.equal(await viewport.getByText(/north station/).count(), 0);
        await viewport.getByText('south station 0', { exact: true }).waitFor();
        await viewport.hover();
        await page.mouse.wheel(0, 760);
        const sent = await expectRecord({ kind: 'range', query: 'south', minimumFirst: 10 });
        assert.ok(sent.first >= 10 && sent.last <= 50 && sent.first < sent.last);
        await expectRecord({ kind: 'range-commit', query: 'south', first: sent.first, last: sent.last });
        await loader.waitFor({ state: 'hidden' });
        await snap('same-count-new-query-later-window');
        const indexes = await visibleIndexes();
        assert.ok(indexes.some((index) => index >= 10));
        assert.equal(await viewport.getByText(/north station/).count(), 0);
    });
    await run('ordinary-filter-keyboard-and-typing-unaffected', async () => {
        await filter.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        await page.locator('#ordinary-filter').click();
        await filter.fill('p');
        await panel.getByRole('option', { name: 'Oak', exact: true }).waitFor({ state: 'hidden' });
        await filter.press('ArrowDown');
        const pear = panel.getByRole('option', { name: 'Pear', exact: true });
        assert.ok(await pear.evaluate((element) => element === document.activeElement));
        await snap('ordinary-filter-keyboard');
        await page.keyboard.press('Escape');
        await panel.waitFor({ state: 'hidden' });
    });
    return { mode, scheme, checks, failures, errors, shots, audit: await audit(), model: await model() };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'dropdown-185-server-filter', useInstalledPackage: true });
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
