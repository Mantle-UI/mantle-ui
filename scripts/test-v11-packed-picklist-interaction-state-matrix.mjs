import assert from 'node:assert/strict';
import { access, mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const executable = process.env.MANTLE_TEST_BROWSER;
assert.ok(executable, 'Set MANTLE_TEST_BROWSER to the local executable for the selected Playwright browser engine.');
await access(executable);

if (!process.env.MANTLE_TEST_THEMES && process.env.MANTLE_TEST_V10_STATIC !== '1') {
    const { exports } = JSON.parse(await readFile(join(process.argv[2], 'package.json'), 'utf8'));
    const css = new Set(await readdir(join(process.argv[2], 'themes')));
    const names = Object.keys(exports)
        .filter((name) => /^\.\/themes\/[a-z0-9-]+$/.test(name))
        .map((name) => name.slice('./themes/'.length))
        .filter((name) => name !== 'aura' && css.has(name + '.css'));
    assert.ok(names.length, 'Expected installed named presets in the Mantle package exports.');
    process.env.MANTLE_TEST_THEMES = ['aura', ...names].join(',');
}
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
const out = process.env.MANTLE_TEST_SCREENSHOTS;
await mkdir(out, { recursive: true });
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const fixture = String.raw`
import {createElement as h,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {PickList} from '@mantle-ui/react/picklist';
IMPORT_PRESET
const item=(id,label)=>({id,label,meta:'data-'+id});
const initSource=[item('A','Alpha red'),item('B','Blue Two'),item('C','Blue Three'),item('D','Delta red')];
const initTarget=[item('E','Echo red'),item('F','Blue Six'),item('G','Gold Seven'),item('H','Hotel red')];
const records=[];const filterDefaults={};const keyList=items=>items.map(({id,meta})=>[id,meta]);
function Fixture(){
 const [pair,setPair]=useState({source:initSource,target:initTarget});const [custom,setCustom]=useState(false);
 const [breakpoint,setBreakpoint]=useState('640px');const [opt,setOpt]=useState(false);const [hover,setHover]=useState(false);
 const [auto,setAuto]=useState(false);const [meta,setMeta]=useState(true);const [controlledSource,setControlledSource]=useState(undefined);
 const [controlledTarget,setControlledTarget]=useState(undefined);const ref=useRef(null);
 const mark=(type,e)=>records.push({type,list:keyList(e.value)});
 window.auditPickList={records:()=>[...records],filterDefaults:()=>filterDefaults,ref:()=>ref.current.getElement().getAttribute('data-audit-root'),
  custom:setCustom,breakpoint:setBreakpoint,optOut:setOpt,hover:setHover,auto:setAuto,metaSelection:setMeta,
  controlledSource:setControlledSource,controlledTarget:setControlledTarget,
  objects:()=>setPair(prev=>({source:prev.source.map(x=>({...x})),target:prev.target.map(x=>({...x}))}))};
 const icon=custom?h('svg',{'data-author-icon':'yes',width:16,height:16,viewBox:'0 0 16 16','aria-hidden':'true'},h('path',{d:'M2 8 L14 8 M8 2 L14 8 L8 14',stroke:'currentColor',fill:'none'})):undefined;
 const filter=(side,opts)=>{filterDefaults[side]=[opts.className??null,opts.inputProps.className??null,opts.iconClassName??null];return h('input',{...opts.inputProps,'aria-label':'Custom '+side+' filter','data-author-filter':side});};
 const template=(side,x)=>h('span',{'data-template':side},x.label);
 return h('main',{id:'scene',className:opt?'unstyled-canvas':undefined},h('span',{id:'sr-source'},'Inventory source'),h('span',{id:'sr-target'},'Inventory target'),
  h(PickList,{ref,source:pair.source,target:pair.target,dataKey:'id',filter:true,filterBy:'label',breakpoint,
   sourceHeader:'Available choices',targetHeader:'Chosen choices',
   sourceFilterPlaceholder:'Filter available',targetFilterPlaceholder:'Filter chosen',
   sourceListProps:{'aria-labelledby':'sr-source',onKeyDown:e=>{if(e.key==='End')records.push({type:'author-key',key:e.key});}},
   targetListProps:{'aria-labelledby':'sr-target'}, itemTemplate:x=>x.label,
   sourceItemTemplate:custom?x=>template('source',x):undefined,targetItemTemplate:custom?x=>template('target',x):undefined,
   sourceFilterTemplate:custom?o=>filter('source',o):undefined,targetFilterTemplate:custom?o=>filter('target',o):undefined,
   showSourceControls:!custom,showTargetControls:!custom,moveToTargetIcon:icon,
   onChange:e=>{records.push({type:'change',source:keyList(e.source),target:keyList(e.target)});setPair({source:e.source,target:e.target});},
   onMoveAllToTarget:e=>mark('all-forward',e),onMoveAllToSource:e=>mark('all-backward',e),
   metaKeySelection:meta,focusOnHover:hover,autoOptionFocus:auto,
   ...(controlledSource?{sourceSelection:pair.source.filter(x=>controlledSource.includes(x.id))}:{}),
   ...(controlledTarget?{targetSelection:pair.target.filter(x=>controlledTarget.includes(x.id))}:{}),
   unstyled:opt,pt:{root:{'data-audit-root':'picklist'},item:{'data-audit-option':'yes'}}}));
}
const css=document.createElement('style');css.textContent=':root{font-size:16px}body{margin:0}#scene{width:min(960px,100%);box-sizing:border-box;padding:12px}#scene>span{display:inline-block;margin:4px}#scene.unstyled-canvas{color-scheme:light!important;color:#111;background:#fff}';document.head.append(css);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Fixture)));
`;
async function verify(page, url, mode, scheme, theme) {
    const checks = [],
        images = [],
        findings = [],
        observations = {},
        errors = [];
    const root = page.locator('[data-audit-root=picklist]'),
        scene = page.locator('#scene');
    const src = root.getByRole('listbox', { name: 'Inventory source' }),
        tgt = root.getByRole('listbox', { name: 'Inventory target' });
    const button = (name) => root.getByRole('button', { name, exact: true });
    const sourceControls = root.locator('.p-picklist-source-controls'),
        targetControls = root.locator('.p-picklist-target-controls');
    const listIds = (list) => list.getByRole('option').allTextContents();
    const events = () => page.evaluate(() => window.auditPickList.records());
    const active = (list) => list.evaluate((e) => document.getElementById(e.getAttribute('aria-activedescendant'))?.textContent ?? null);
    const state = (ids) => [...ids].map((id) => [id, 'data-' + id]);
    page.setDefaultTimeout(2500);
    page.on('pageerror', (e) => errors.push(e.message));
    async function frame(name) {
        await page.evaluate(async () => document.fonts.ready);
        const file = theme + '-' + mode + '-' + scheme + '-' + name + '.png';
        await scene.screenshot({ path: join(out, file), animations: 'disabled', caret: 'hide' });
        images.push(file);
    }
    async function check(name, fn, { width = 980, rtl = false } = {}) {
        try {
            await page.setViewportSize({ width, height: 820 });
            await page.goto(url);
            await root.waitFor();
            if (rtl) await page.evaluate(() => (document.documentElement.dir = 'rtl'));
            await scene.evaluate((e) => {
                const style = getComputedStyle(e.querySelector('[data-audit-root]'));
                for (const [prop, token] of [
                    ['backgroundColor', '--mantle-surface-ground'],
                    ['color', '--mantle-text-color']
                ]) {
                    const paint = style.getPropertyValue(token).trim();
                    if (paint) e.style[prop] = paint;
                }
            });
            await fn();
            checks.push(name);
        } catch (e) {
            findings.push({ name, detail: e.message });
        }
    }
    await check('all eight source/target reorder controls preserve identity, order, and callback direction', async () => {
        const actions = ['Move Up', 'Move Top', 'Move Down', 'Move Bottom'];
        for (const controls of [sourceControls, targetControls]) for (const label of actions) assert.ok(await controls.getByRole('button', { name: label, exact: true }).isDisabled());
        await frame('reorder-disabled');
        let expectedSource = 'ABCD',
            expectedTarget = 'EFGH',
            timeline = [];
        for (const [view, controls, itemName, orders] of [
            [src, sourceControls, 'Blue Three', ['ACBD', 'CABD', 'ACBD', 'ABDC']],
            [tgt, targetControls, 'Gold Seven', ['EGFH', 'GEFH', 'EGFH', 'EFHG']]
        ]) {
            await view.getByRole('option', { name: itemName }).click();
            for (let i = 0; i < actions.length; i++) {
                const hit = controls.getByRole('button', { name: actions[i], exact: true });
                assert.ok(await hit.isEnabled());
                if (i === 1) await hit.press('Enter');
                else if (i === 3) await hit.press('Space');
                else await hit.click();
                if (view === src) expectedSource = orders[i];
                else expectedTarget = orders[i];
                timeline.push({ type: 'change', source: state(expectedSource), target: state(expectedTarget) });
                assert.deepEqual(
                    (await events()).filter((x) => x.type === 'change'),
                    timeline
                );
                assert.deepEqual(await view.getByRole('option', { selected: true }).allTextContents(), [itemName]);
                if (i === 1 && view === src) await frame('source-top');
            }
        }
        assert.equal(await page.evaluate(() => window.auditPickList.ref()), 'picklist');
        await frame('target-bottom');
    });
    await check('both Move All controls use visible subsets with exactly one move and change callback', async () => {
        const sf = root.getByPlaceholder('Filter available'),
            tf = root.getByPlaceholder('Filter chosen');
        await sf.fill('blue');
        await tf.fill('red');
        await button('Move All to Target').press('Enter');
        assert.deepEqual(
            (await events()).filter((x) => x.type !== 'author-key'),
            [
                { type: 'all-forward', list: state('BC') },
                { type: 'change', source: state('AD'), target: state('EFGHBC') }
            ]
        );
        assert.equal(await sf.inputValue(), 'blue');
        assert.equal(await tf.inputValue(), 'red');
        assert.deepEqual(await listIds(tgt), ['Echo red', 'Hotel red']);
        assert.ok(await button('Move All to Target').isDisabled());
        await frame('move-all-filtered-target');
        await button('Move All to Source').press('Space');
        assert.deepEqual((await events()).filter((x) => x.type !== 'author-key').slice(2), [
            { type: 'all-backward', list: state('EH') },
            { type: 'change', source: state('ADEH'), target: state('FGBC') }
        ]);
        assert.ok(await button('Move All to Source').isDisabled());
        assert.ok(await button('Move to Source').isDisabled());
        assert.equal(await tgt.getByRole('option').count(), 0);
        assert.equal(await tgt.getAttribute('tabindex'), '-1');
        observations.emptyLabel = (await tgt.textContent())?.trim();
        await frame('no-visible-options');
    });
    await check(
        'real breakpoint changes reorient panels and icon; RTL reverses horizontal flow',
        async () => {
            const forward = button('Move to Target'),
                icon = () => forward.locator('svg');
            const metrics = () => root.evaluate((e) => ({ direction: getComputedStyle(e).direction, flex: getComputedStyle(e).flexDirection, root: e.getBoundingClientRect().width, screen: document.documentElement.clientWidth }));
            assert.equal(await icon().evaluate((e) => e.classList.contains('p-picklist-horizontal-transfer-icon')), true);
            assert.equal((await metrics()).flex, 'row');
            const [a, b] = await Promise.all([src.boundingBox(), tgt.boundingBox()]);
            assert.ok(a.x > b.x, 'RTL places the source on the right before stacking');
            await frame('wide-rtl');
            await page.setViewportSize({ width: 540, height: 820 });
            observations.viewportChanged = await metrics();
            await page.waitForFunction(() => {
                const node = document.querySelector('[data-audit-root]');
                const arrow = node?.querySelector('[aria-label="Move to Target"] svg');
                return !!arrow && getComputedStyle(node).flexDirection === 'column' && !arrow.classList.contains('p-picklist-horizontal-transfer-icon');
            });
            assert.equal(await icon().evaluate((e) => e.classList.contains('p-picklist-horizontal-transfer-icon')), false);
            const [c, d] = await Promise.all([src.boundingBox(), tgt.boundingBox()]);
            assert.ok(c.y < d.y);
            await frame('stacked-rtl');
            await src.getByRole('option', { name: 'Blue Two' }).click();
            await forward.press('Enter');
            assert.deepEqual((await events()).filter((x) => x.type === 'change').at(-1), { type: 'change', source: state('ACD'), target: state('EFGHB') });
            await page.evaluate(() => window.auditPickList.breakpoint('480px'));
            observations.breakpointChanged = await metrics();
            await page.waitForFunction(() => {
                const node = document.querySelector('[data-audit-root]');
                const arrow = node?.querySelector('[aria-label="Move to Target"] svg');
                return !!arrow && getComputedStyle(node).flexDirection === 'row' && arrow.classList.contains('p-picklist-horizontal-transfer-icon');
            });
            assert.equal(await icon().evaluate((e) => e.classList.contains('p-picklist-horizontal-transfer-icon')), true);
        },
        { rtl: true }
    );
    await check('custom templates, accessible lists, controlled focus and component opt-out', async () => {
        await page.evaluate(() => window.auditPickList.custom(true));
        assert.equal(await sourceControls.count(), 0);
        assert.equal(await targetControls.count(), 0);
        assert.equal(await button('Move to Target').locator('svg[data-author-icon=yes]').count(), 1);
        assert.equal(await src.getByRole('option', { name: 'Blue Two' }).locator('[data-template=source]').count(), 1);
        assert.equal(await tgt.getByRole('option', { name: 'Blue Six' }).locator('[data-template=target]').count(), 1);
        await root.getByRole('textbox', { name: 'Custom source filter' }).fill('blue');
        assert.deepEqual(await listIds(src), ['Blue Two', 'Blue Three']);
        assert.equal(await src.getAttribute('aria-multiselectable'), 'true');
        await src.press('End');
        assert.ok((await events()).some((e) => e.type === 'author-key' && e.key === 'End'));
        observations.focusAfterEnd = await active(src);
        const suppliedClasses = Object.values(await page.evaluate(() => window.auditPickList.filterDefaults()));
        assert.equal(suppliedClasses.length, 2);
        for (const classes of suppliedClasses) {
            assert.deepEqual(classes, ['p-picklist-filter', 'p-picklist-filter-input p-inputtext p-component', 'p-picklist-filter-icon']);
        }
        await frame('custom-and-keyboard');
        await page.evaluate(() => window.auditPickList.optOut(true));
        assert.equal(await root.evaluate((e) => e.classList.contains('p-picklist')), false);
        assert.equal(await src.getByRole('option').count(), 2);
        assert.equal(await root.getByRole('textbox', { name: 'Custom source filter' }).getAttribute('data-author-filter'), 'source');
        const unstyledClasses = Object.values(await page.evaluate(() => window.auditPickList.filterDefaults()));
        assert.equal(unstyledClasses.length, 2);
        for (const classes of unstyledClasses) {
            assert.deepEqual(classes, [null, null, null]);
        }
        for (const input of await root.locator('input[data-author-filter]').all()) {
            const badges = await input.evaluate((element) => ({ className: element.className, colorScheme: getComputedStyle(element).colorScheme }));
            assert.deepEqual(badges, { className: '', colorScheme: 'light' });
        }
        await frame('unstyled-custom');
    });

    await check('real Tab, keyboard selection ranges, hover opt-in, and controlled identity after data replacement', async () => {
        const names = {
            source: ['Alpha red', 'Blue Two', 'Blue Three', 'Delta red'],
            target: ['Echo red', 'Blue Six', 'Gold Seven', 'Hotel red']
        };
        const yes = (list) => list.getByRole('option', { selected: true }).allTextContents();
        const focusIs = async (list, name) =>
            page.waitForFunction(
                ({ where, name }) => {
                    const l = document.querySelector('[aria-labelledby="' + where + '"]');
                    return l && document.activeElement === l && document.getElementById(l.getAttribute('aria-activedescendant'))?.textContent === name;
                },
                { where: await list.getAttribute('aria-labelledby'), name }
            );
        await root.getByPlaceholder('Filter available').focus();
        await page.keyboard.press('Tab');
        observations.defaultTabActive = await active(src);
        await page.evaluate(() => window.auditPickList.auto(true));
        for (const [which, list, filter] of [
            ['source', src, 'Filter available'],
            ['target', tgt, 'Filter chosen']
        ]) {
            const [a, b, c, d] = names[which];
            await root.getByPlaceholder(filter).focus();
            await page.keyboard.press('Tab');
            await focusIs(list, a);
            await list.press('ArrowDown');
            await focusIs(list, b);
            await list.press('Enter');
            assert.deepEqual(await yes(list), [b]);
            await list.press('ArrowDown');
            await focusIs(list, c);
            await list.press('Shift+Space');
            assert.deepEqual(await yes(list), [b, c]);
            await list.press('End');
            await focusIs(list, d);
            await list.press('Control+Shift+Home');
            assert.deepEqual(await yes(list), [a, b, c, d]);
            await list.press('Home');
            await focusIs(list, a);
            await list.press('ArrowDown');
            await focusIs(list, b);
            await list.press('Control+Shift+End');
            assert.deepEqual(await yes(list), [b, c, d]);
            await list.press('Control+a');
            assert.deepEqual(await yes(list), [a, b, c, d]);
            await list.press('Control+d');
            assert.deepEqual(await yes(list), []);
            await list.press('Shift+ArrowUp');
            await focusIs(list, a);
            assert.deepEqual(await yes(list), [a]);
            await list.press('Shift+ArrowDown');
            await focusIs(list, b);
            assert.deepEqual(await yes(list), [a, b]);
            await frame(which + '-keyboard-range');
        }
        await page.evaluate(() => window.auditPickList.hover(true));
        await tgt.getByRole('option', { name: 'Gold Seven' }).hover();
        await focusIs(tgt, 'Gold Seven');
        await page.evaluate(() => {
            window.auditPickList.controlledSource(['B']);
            window.auditPickList.controlledTarget(['F']);
        });
        await page.waitForFunction(
            () => document.querySelector('[aria-labelledby="sr-source"] [aria-selected=true]')?.textContent === 'Blue Two' && document.querySelector('[aria-labelledby="sr-target"] [aria-selected=true]')?.textContent === 'Blue Six'
        );
        await page.evaluate(() => window.auditPickList.objects());
        assert.deepEqual(await yes(src), ['Blue Two']);
        assert.deepEqual(await yes(tgt), ['Blue Six']);
        await frame('controlled-identities');
    });

    await check('modifier-select toggle and button activation paths match the supported option API', async () => {
        const selected = (list) => list.getByRole('option', { selected: true }).allTextContents();
        for (const [list, first, second] of [
            [src, 'Blue Two', 'Blue Three'],
            [tgt, 'Blue Six', 'Gold Seven']
        ]) {
            const a = list.getByRole('option', { name: first }),
                b = list.getByRole('option', { name: second });
            await a.click();
            await b.click();
            assert.deepEqual(await selected(list), [second]);
            await a.click({ modifiers: ['Control'] });
            assert.deepEqual(await selected(list), [first, second]);
            await a.click({ modifiers: ['Control'] });
            assert.deepEqual(await selected(list), [second]);
        }
        await page.evaluate(() => window.auditPickList.metaSelection(false));
        for (const [list, first, second] of [
            [src, 'Blue Two', 'Blue Three'],
            [tgt, 'Blue Six', 'Gold Seven']
        ]) {
            const a = list.getByRole('option', { name: first }),
                b = list.getByRole('option', { name: second });
            await a.click();
            assert.deepEqual(await selected(list), [first, second]);
            await b.click();
            assert.deepEqual(await selected(list), [first]);
            await list.press('Home');
            await list.press('Space');
            assert.equal((await selected(list)).length, 2);
            await list.press('Space');
            assert.deepEqual(await selected(list), [first]);
        }
        await frame('modifier-opt-out');
    });

    if (errors.length) findings.push({ name: 'browser errors', detail: errors.join('; ') });
    return { checks, images, findings, observations };
}
await runPackedAuraBrowser({ fixture, verify, name: 'picklist-supplemental-audit', useInstalledPackage: !historical, v10CssPath: process.env.MANTLE_TEST_PRIME_CSS, pageOptions: { viewport: { width: 980, height: 820 } } });
