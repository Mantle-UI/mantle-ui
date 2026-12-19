/* Visual and behavioral checkpoints for published AutoComplete, ListBox, MultiSelect and TreeSelect.
 * Set MANTLE_TEST_SCREENSHOTS to retain each PNG; MANTLE_TEST_THEMES can select a subset.
 */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {AutoComplete} from '@mantle-ui/react/autocomplete';
import {Button} from '@mantle-ui/react/button';
import {ListBox} from '@mantle-ui/react/listbox';
import {MultiSelect} from '@mantle-ui/react/multiselect';
import {TreeSelect} from '@mantle-ui/react/treeselect';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='body{margin:0;font:16px system-ui}.scene{padding:36px 40px}.scene h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(280px,340px));gap:36px 70px}.grid h2{margin:0 0 12px}.grid output{display:block;min-height:1em;font-size:13px;margin-top:8px}.outside{position:absolute;right:30px;bottom:24px}';
document.head.append(shim);
const choices=[{label:'Amsterdam',value:'ams'},{label:'Athens',value:'ath',disabled:true},{label:'Berlin',value:'ber'},{label:'Copenhagen',value:'cph'}];
const nodes=[{key:'north',label:'North',children:[{key:'harbor',label:'Harbor'},{key:'coast',label:'Coast'}]},{key:'east',label:'East',children:[{key:'hill',label:'Hill'}]}];
function App(){
 const [query,setQuery]=useState('');
 const [rtlQuery,setRtlQuery]=useState('');
 const [suggestions,setSuggestions]=useState([]);
 const [list,setList]=useState(['ams']);
 const [multi,setMulti]=useState([]);
 const [tree,setTree]=useState({});
 const [expanded,setExpanded]=useState({north:true});
 const request=async ({query})=>{
   const response=await fetch('/fixture-suggestions?query='+encodeURIComponent(query));
   setSuggestions(await response.json());
 };
 return h('section',{className:'scene'},
   h('h1',null,'Travel preferences'),
   h('div',{className:'grid'},
      h('section',{id:'auto'},h('h2',null,'City search'),
        h(AutoComplete,{inputId:'city-search',value:query,onChange:event=>setQuery(event.value),suggestions,
            completeMethod:request,delay:0,minLength:2,showEmptyMessage:true,emptyMessage:'No matching cities',forceSelection:true,placeholder:'Find a city'}),
        h('output',null,String(query??'')),
        h('div',{dir:'rtl',style:{marginTop:'8px',maxWidth:'250px'}},
          h(AutoComplete,{inputId:'rtl-city-search',value:rtlQuery,onChange:event=>setRtlQuery(event.value),suggestions,
              completeMethod:request,delay:0,minLength:2,showEmptyMessage:true,dropdown:true,dropdownAriaLabel:'RTL suggestions',
              emptyMessage:'No matching cities',placeholder:'RTL city search',style:{width:'100%'}}))),
      h('section',{id:'list'},h('h2',null,'Favorite cities'),
        h(ListBox,{value:list,options:choices,onChange:event=>setList(event.value),optionDisabled:'disabled',
            filter:true,multiple:true,metaKeySelection:false,emptyFilterMessage:'No favorite matches'}),
        h('output',null,list.join(', '))),
      h('section',{id:'multi'},h('h2',null,'Cities to visit'),
        h(MultiSelect,{inputId:'city-select',value:multi,onChange:event=>setMulti(event.value),options:choices,
            optionDisabled:'disabled',filter:true,filterInputAutoFocus:true,resetFilterOnHide:true,
            emptyFilterMessage:'No city matches',placeholder:'Select cities',display:'chip'}),
        h(MultiSelect,{inputId:'disabled-city-select',disabled:true,options:choices,value:[],placeholder:'Not available'}),
        h('output',null,multi.join(', '))),
      h('section',{id:'tree'},h('h2',null,'Select regions'),
        h(TreeSelect,{id:'region-tree',inputId:'region-select',filter:true,filterInputAutoFocus:true,resetFilterOnHide:true,
            selectionMode:'checkbox',value:tree,options:nodes,expandedKeys:expanded,onToggle:event=>setExpanded(event.value),
            onChange:event=>setTree(event.value),placeholder:'Select regions'}),
        h('output',null,JSON.stringify(tree)))),
   h(Button,{id:'outside',className:'outside',severity:'secondary',text:true,label:'Outside'}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const paintProperties = ['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize', 'opacity'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    const disabledOptionAria = {};
    const multiEscapeFocus = {};
    const geometry = {};
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    const requested = [];
    await page.route('**/fixture-suggestions?*', (route) => {
        requested.push(route);
    });
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    const start = async () => {
        await page.goto(url);
        await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
        await page.locator('#outside').waitFor();
        await settle();
    };
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    const focus = (locator) => locator.and(page.locator(':focus')).waitFor({ state: 'attached' });
    const close = (locator) => locator.waitFor({ state: 'hidden' });
    const expectPortal = async (target) => {
        assert.equal(await target.evaluate((element) => document.body.contains(element) && !document.getElementById('app').contains(element)), true);
    };
    const pointer = async (locator) => {
        const rect = await locator.boundingBox();
        await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    };
    const loaderGeometry = (icon) =>
        icon.evaluate((element) => {
            const parent = element.closest('.p-autocomplete');
            const input = parent.querySelector('input');
            const button = parent.querySelector('.p-autocomplete-dropdown');
            const style = getComputedStyle(input);
            const rtl = style.direction === 'rtl';
            const text = document.createElement('canvas').getContext('2d');
            text.font = style.font;
            const glyphEnd = parseFloat(style.borderInlineStartWidth) + parseFloat(style.paddingInlineStart) + text.measureText(input.value).width;
            const loader = element.getBoundingClientRect();
            const field = input.getBoundingClientRect();
            const buttonBounds = button?.getBoundingClientRect();
            return {
                direction: style.direction,
                input: input.value,
                fieldWidth: field.width,
                iconWidth: loader.width,
                inset: rtl ? loader.left - field.left : field.right - loader.right,
                glyphEnd,
                scrollLeft: input.scrollLeft,
                paddingEnd: parseFloat(style.paddingInlineEnd),
                dropdownGap: buttonBounds ? (rtl ? loader.left - buttonBounds.right : buttonBounds.left - loader.right) : null
            };
        });
    const checkLoader = (metrics, direction, dropdown) => {
        assert.equal(metrics.direction, direction);
        assert.ok(metrics.input && metrics.inset >= 3 && metrics.inset < metrics.fieldWidth / 2, 'Loader should sit at the trailing edge of the populated field: ' + JSON.stringify(metrics));
        // The spinner must not resize the field. The short fixture value also must not paint under it.
        assert.ok(metrics.scrollLeft === 0 && metrics.glyphEnd <= metrics.fieldWidth - metrics.inset - metrics.iconWidth + 1,
            'The fixture value should not paint under the loader: ' + JSON.stringify(metrics));
        if (dropdown) assert.ok(metrics.dropdownGap >= 3, 'Loader and dropdown button must not overlap: ' + JSON.stringify(metrics));
    };
    const checkboxGeometry = (option) =>
        option.evaluate((element) => {
            const checkbox = element.querySelector('.p-multiselect-checkbox').getBoundingClientRect();
            const label = element.querySelector(':scope > span').getBoundingClientRect();
            const direction = getComputedStyle(element).direction;
            return { direction, width: checkbox.width, gap: direction === 'rtl' ? checkbox.left - label.right : label.left - checkbox.right };
        });
    const checkCheckbox = (metrics, direction) => {
        assert.equal(metrics.direction, direction);
        assert.ok(metrics.gap >= 6 && metrics.width >= 18, 'Option needs spacing without reducing the checkbox target: ' + JSON.stringify(metrics));
    };
    const snapshot = async (name, targets) => {
        await settle();
        images[name] = Object.fromEntries(
            await Promise.all(
                Object.entries(targets).map(async ([label, locator]) => [
                    label,
                    await locator.evaluate((element, properties) => {
                        const style = getComputedStyle(element);
                        return Object.fromEntries(properties.map((property) => [property, style[property]]));
                    }, paintProperties)
                ])
            )
        );
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;
        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled' });
            frames++;
        }
    };
    const check = async (name, run) => {
        try {
            await run();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
            await Promise.all(requested.splice(0).map((route) => route.abort().catch(() => undefined)));
            await start();
        }
    };

    await start();
    await check('autocomplete', async () => {
        const input = page.locator('#city-search');
        const panel = page.locator('.p-autocomplete-panel');
        const root = input.locator('..');
        const loader = root.locator('.p-autocomplete-loader');
        const rtlInput = page.locator('#rtl-city-search');
        const rtlRoot = rtlInput.locator('..');
        const rtlLoader = rtlRoot.locator('.p-autocomplete-loader');
        const fieldShape = (control) => control.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return [rect.width, rect.height, style.paddingInlineStart, style.paddingInlineEnd];
        });
        const load = async (control, icon, query, items, capture) => {
            await control.focus();
            await settle();
            const readyShape = await fieldShape(control);
            const onRequest = page.waitForRequest((request) => new URL(request.url()).searchParams.get('query') === query);
            await control.fill(query);
            await onRequest;
            await icon.waitFor();
            if (capture) {
                assert.deepEqual(await fieldShape(control), readyShape, 'A loading spinner must not change the focused field dimensions or text padding.');
                await capture();
            }
            const route = requested.shift();
            assert.ok(route, 'The fixture must hold the pending local suggestion response.');
            await route.fulfill({ json: items });
            await close(icon);
        };
        await load(input, loader, 'Am', ['Amsterdam', 'Amersfoort'], async () => {
            geometry.loaderLtr = await loaderGeometry(loader);
            await snapshot('auto-loading', { input, loader });
        });
        await panel.waitFor();
        await expectPortal(panel);
        const first = panel.getByRole('option', { name: 'Amsterdam' });
        await first.hover();
        await snapshot('auto-suggestion-hover', { panel, first, input });
        await input.press('ArrowDown');
        await input.press('Enter');
        assert.equal(await input.inputValue(), 'Amsterdam');
        await panel.waitFor({ state: 'detached' });
        await load(input, loader, 'zz', []);
        const empty = panel.getByText('No matching cities', { exact: true });
        await empty.waitFor();
        // WebKit can preserve pointer hover across the previous portal's replacement.
        await page.mouse.move(1, 1);
        assert.equal(await empty.evaluate((element) => element.matches(':hover')), false);
        await snapshot('auto-empty', { panel, empty });
        await empty.hover();
        assert.equal(await empty.evaluate((element) => element.matches(':hover')), true);
        await snapshot('auto-empty-hover', { panel, empty });
        await page.locator('#outside').click();
        await panel.waitFor({ state: 'detached' });
        assert.equal(await input.inputValue(), '');
        await load(rtlInput, rtlLoader, 'Berlin West', [], async () => {
            geometry.loaderRtl = await loaderGeometry(rtlLoader);
            await snapshot('auto-rtl-dropdown-loading', { input: rtlInput, loader: rtlLoader, dropdown: rtlRoot.locator('.p-autocomplete-dropdown') });
        });
        await page.locator('#outside').click();
        await panel.waitFor({ state: 'detached' });
        checkLoader(geometry.loaderLtr, 'ltr', false);
        checkLoader(geometry.loaderRtl, 'rtl', true);
    });

    await check('listbox', async () => {
        const root = page.locator('#list .p-listbox');
        const list = root.getByRole('listbox');
        const filter = root.locator('input[type=text]');
        const selected = list.getByRole('option', { name: 'Amsterdam' });
        const disabled = list.getByRole('option', { name: 'Athens' });
        const berlin = list.getByRole('option', { name: 'Berlin' });
        const output = page.locator('#list output');
        await selected.waitFor();
        assert.equal(await selected.getAttribute('aria-selected'), 'true');
        await berlin.hover();
        await snapshot('list-selected-disabled-hover', { root, selected, disabled, berlin });
        disabledOptionAria.listbox = await disabled.getAttribute('aria-disabled');
        await pointer(disabled);
        assert.equal(await output.textContent(), 'ams');
        await berlin.click();
        await output.filter({ hasText: 'ams, ber' }).waitFor();
        await filter.fill('Copenh');
        await selected.waitFor({ state: 'hidden' });
        const cph = list.getByRole('option', { name: 'Copenhagen' });
        await cph.waitFor();
        await list.focus();
        await list.press('Home');
        await list.press('Space');
        await output.filter({ hasText: 'ams, ber, cph' }).waitFor();
        await snapshot('list-filter-keyboard-selected', { root, filter, cph });
        await filter.fill('zz');
        const empty = root.getByText('No favorite matches', { exact: true });
        await empty.waitFor();
        await snapshot('list-empty-filter', { root, empty });
    });

    await check('multiselect', async () => {
        const input = page.locator('#city-select');
        const panel = page.locator('.p-multiselect-panel');
        const filter = panel.locator('input[type=text]');
        const output = page.locator('#multi output');
        const dismissFromFilter = async (result) => {
            await filter.focus();
            await focus(filter);
            await filter.press('Escape');
            await close(panel);
            multiEscapeFocus[result] = await input
                .and(page.locator(':focus'))
                .waitFor({ state: 'attached', timeout: 500 })
                .then(
                    () => true,
                    () => false
                );
        };
        const disabledControl = page.locator('#disabled-city-select');
        assert.ok(await disabledControl.isDisabled());
        await input.press('ArrowDown');
        await panel.waitFor();
        await expectPortal(panel);
        const first = panel.getByRole('option', { name: 'Amsterdam' });
        const disabled = panel.getByRole('option', { name: 'Athens' });
        await pointer(disabled);
        assert.equal(await output.textContent(), '');
        disabledOptionAria.multiselect = await disabled.getAttribute('aria-disabled');
        await first.locator('.p-checkbox').click();
        await output.filter({ hasText: 'ams' }).waitFor();
        assert.equal(await first.getAttribute('aria-selected'), 'true');
        const enabledOptionAria = await first.getAttribute('aria-disabled');
        geometry.multiLtr = await checkboxGeometry(first);
        await snapshot('multi-selected-disabled', { panel, first, disabled });
        // The filtered row may move under the prior click; isolate keyboard selection.
        await page.mouse.move(1, 1);
        await filter.fill('Ber');
        const berlin = panel.getByRole('option', { name: 'Berlin' });
        // Berlin is already in the unfiltered list. Wait for the debounced result, not for Berlin alone.
        await first.waitFor({ state: 'hidden' });
        await berlin.waitFor();
        assert.equal(await panel.getByRole('option').count(), 1);
        await filter.press('ArrowDown');
        await page.keyboard.press('Enter');
        await output.filter({ hasText: 'ams, ber' }).waitFor();
        assert.equal(await berlin.evaluate((element) => element.matches(':hover')), false);
        await berlin.and(panel.locator('.p-focus[aria-selected="true"]')).waitFor();
        // The row changes both its selection and focus paint in this interaction.
        // Let browser style recalculation start its transition before comparing the final paint.
        await berlin.evaluate(async (element) => {
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const running = element.getAnimations().filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
            await Promise.allSettled(running.map((animation) => animation.finished));
        });
        await snapshot('multi-filter-keyboard-selected', { panel, berlin, filter });
        await dismissFromFilter('populated');
        await input.press('ArrowDown');
        await panel.waitFor();
        assert.equal(await filter.inputValue(), '');
        await filter.fill('zz');
        const empty = panel.getByText('No city matches', { exact: true });
        await empty.waitFor();
        await snapshot('multi-empty-filter', { panel, empty });
        await dismissFromFilter('empty');
        const tokens = page.locator('#multi .p-multiselect-token');
        await tokens.last().waitFor();
        assert.deepEqual(
            (await tokens.allTextContents()).map((label) => label.trim()),
            ['Amsterdam', 'Berlin']
        );
        await input.press('ArrowDown');
        await panel.waitFor();
        assert.equal(await filter.inputValue(), '');
        await page.keyboard.press('Escape');
        await close(panel);
        await page.evaluate(() => {
            document.documentElement.dir = 'rtl';
        });
        await input.press('ArrowDown');
        await panel.waitFor();
        await first.waitFor();
        // Keyboard opening first highlights a row, then the overlay autofocuses its filter.
        await focus(filter);
        await first.and(page.locator('.p-focus, :focus-within, :hover')).waitFor({ state: 'hidden' });
        await settle();
        await first.evaluate(async (element) => {
            const running = element.getAnimations().filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
            await Promise.allSettled(running.map((animation) => animation.finished));
        });
        assert.equal(await first.getAttribute('aria-selected'), 'true');
        geometry.multiRtl = await checkboxGeometry(first);
        geometry.multiRtl.paintState = await first.evaluate((element) => ({
            hovered: element.matches(':hover'),
            focused: element.matches(':focus-within') || element.classList.contains('p-focus'),
            color: getComputedStyle(element).backgroundColor
        }));
        await snapshot('multi-rtl-selected', { panel, first });
        await page.keyboard.press('Escape');
        await close(panel);
        await page.evaluate(() => {
            document.documentElement.dir = 'ltr';
        });
        checkCheckbox(geometry.multiLtr, 'ltr');
        checkCheckbox(geometry.multiRtl, 'rtl');
        assert.deepEqual(
            { ...multiEscapeFocus, disabled: disabledOptionAria.multiselect, enabled: enabledOptionAria },
            { populated: true, empty: true, disabled: 'true', enabled: null },
            'MultiSelect should restore the combobox focus from either filter result and announce disabled options.'
        );
    });

    await check('treeselect', async () => {
        const trigger = page.locator('#region-tree .p-treeselect-trigger');
        const input = page.locator('#region-select');
        const panel = page.locator('.p-treeselect-panel');
        const filter = panel.locator('input[type=text]');
        const tree = panel.getByRole('tree');
        const node = (name) => tree.getByRole('treeitem', { name, exact: true });
        const checkbox = (name) => node(name).locator('input[type=checkbox]').first();
        const value = async () => JSON.parse(await page.locator('#tree output').textContent());
        await trigger.click();
        await panel.waitFor();
        await expectPortal(panel);
        await checkbox('Harbor').click();
        const selected = await value();
        assert.equal(selected.harbor.checked, true);
        assert.deepEqual(selected.north, { checked: false, partialChecked: true });
        const mixed = node('North').locator('[data-p-partialchecked=true]').first();
        await mixed.waitFor();
        await snapshot('tree-checked-mixed', { panel, mixed, leaf: node('Harbor').locator('.p-treenode-content') });
        await checkbox('Coast').click();
        assert.deepEqual((await value()).north, { checked: true, partialChecked: false });
        await checkbox('North').click();
        assert.deepEqual(await value(), {});
        await filter.fill('Harbor');
        await node('Coast').waitFor({ state: 'hidden' });
        await filter.press('ArrowDown');
        await page.waitForFunction(() => document.querySelector('.p-treeselect-panel [role=tree]')?.contains(document.activeElement));
        await page.keyboard.press('Space');
        assert.equal((await value()).harbor?.checked, true);
        await snapshot('tree-filter-keyboard-selected', { panel, filter, leaf: node('Harbor').locator('.p-treenode-content') });
        await filter.fill('zz');
        await node('Harbor').waitFor({ state: 'hidden' });
        const empty = tree.locator('.p-tree-empty-message');
        await empty.waitFor();
        assert.ok((await empty.textContent()).trim());
        assert.equal(await tree.getByRole('treeitem').count(), 1);
        await snapshot('tree-empty-filter', { panel, filter, empty });
        await page.keyboard.press('Escape');
        await close(panel);
        await focus(input);
        await trigger.click();
        await panel.waitFor();
        assert.equal(await filter.inputValue(), '');
        await page.keyboard.press('Escape');
        await close(panel);
    });

    return { mode, scheme, images, checks, failures, errors, frames, disabledOptionAria, multiEscapeFocus, geometry };
}

const names = [
    'aura',
    ...JSON.parse(await readFile(join(process.argv[2], 'themes/presets.json'), 'utf8'))
        .map(({ name }) => name)
        .sort()
];
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? names;
assert.ok(presetNames.length && new Set(presetNames).size === presetNames.length && presetNames.every((name) => names.includes(name)));
const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-selector-states', presetNames, pageOptions: { viewport: { width: 940, height: 780 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const differences = [];
        for (const state of new Set([...Object.keys(base.images), ...Object.keys(runtime?.images || {})])) {
            const a = base.images[state];
            const b = runtime?.images[state];
            if (!a || !b) {
                differences.push({ state, missingIn: a ? 'runtime' : 'static' });
                continue;
            }
            for (const [target, sample] of Object.entries(a)) {
                for (const [property, staticValue] of Object.entries(sample)) {
                    const runtimeValue = b[target][property];
                    if (staticValue !== runtimeValue) differences.push({ state, target, property, staticValue, runtimeValue });
                }
            }
        }
        return { theme: base.theme, scheme: base.scheme, differences };
    });
const summary = {
    presets: presetNames.length,
    contexts: report.length,
    journeysAttempted: report.length * 4,
    journeysPassed: report.reduce((total, result) => total + result.checks.length, 0),
    browserErrors: report.reduce((total, result) => total + result.errors.length, 0),
    screenshots: report.reduce((total, result) => total + result.frames, 0),
    matchingPairs: pairs.filter(({ differences }) => !differences.length).length,
    pairs,
    disabledOptionAria: Object.fromEntries(['listbox', 'multiselect'].map((name) => [name, [...new Set(report.map((row) => row.disabledOptionAria[name]).filter((value) => value !== undefined))]])),
    multiEscapeFocus: Object.fromEntries(['populated', 'empty'].map((name) => [name, [...new Set(report.map((row) => row.multiEscapeFocus[name]).filter((value) => value !== undefined))]])),
    failures: report.filter(({ failures }) => failures.length).map(({ theme, mode, scheme, failures }) => ({ theme, mode, scheme, failures }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }));
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
