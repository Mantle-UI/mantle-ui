/* Bounded complex-data state and settled-style parity checks against an installed Mantle package. */
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const names = [
    'aura',
    ...JSON.parse(await readFile(path.resolve(process.argv[2], 'themes/presets.json'), 'utf8'))
        .map(({ name }) => name)
        .sort()
];
const selected = process.env.MANTLE_TEST_THEMES?.split(',') ?? names;
assert.ok(selected.length && new Set(selected).size === selected.length && selected.every((name) => names.includes(name)));

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Calendar } from '@mantle-ui/react/calendar';",
    "import { Column } from '@mantle-ui/react/column';",
    "import { DataTable } from '@mantle-ui/react/datatable';",
    "import { Tree } from '@mantle-ui/react/tree';",
    "import { TreeTable } from '@mantle-ui/react/treetable';",
    'IMPORT_PRESET',
    "const rows=[{id:'be',city:'Berlin',rank:4},{id:'ro',city:'Rome',rank:2},{id:'os',city:'Oslo',rank:3}];",
    "const nodes=[{key:'root',label:'Branch',data:{name:'Branch'},children:[{key:'leaf',label:'Leaf node',data:{name:'Leaf node'}}]}];",
    'function Scene(){',
    ' const [date,setDate]=useState(new Date(2026,2,27));',
    ' const [sort,setSort]=useState({sortField:null,sortOrder:null});',
    ' const [picked,setPicked]=useState(null);',
    ' const [expanded,setExpanded]=useState({});',
    ' const [selectedNode,setSelectedNode]=useState(null);',
    ' const [tableExpanded,setTableExpanded]=useState({});',
    ' const [selectedRow,setSelectedRow]=useState(null);',
    " return h('div',{style:{display:'grid',gridTemplateColumns:'minmax(350px,1fr) minmax(350px,1fr)',gap:'16px',padding:'8px'}},",
    "  h('section',{id:'calendar'},h(Calendar,{inline:true,value:date,onChange:e=>setDate(e.value),dateFormat:'mm/dd/yy',disabledDates:[new Date(2026,2,28)]}),h('output',null,String(date.getDate()))),",
    "  h('section',{id:'data'},h(DataTable,{value:rows,dataKey:'id',stripedRows:true,rowHover:true,selectionMode:'single',selection:picked,onSelectionChange:e=>setPicked(e.value),sortField:sort.sortField,sortOrder:sort.sortOrder,onSort:setSort},h(Column,{field:'city',header:'City',sortable:true}),h(Column,{field:'rank',header:'Rank'})),h('output',null,picked?.city??'')),",
    "  h('section',{id:'tree'},h(Tree,{value:nodes,expandedKeys:expanded,onToggle:e=>setExpanded(e.value),selectionMode:'single',selectionKeys:selectedNode,onSelectionChange:e=>setSelectedNode(e.value)}),h('output',null,selectedNode??'')),",
    "  h('section',{id:'tree-table'},h(TreeTable,{value:nodes,expandedKeys:tableExpanded,onToggle:e=>setTableExpanded(e.value),selectionMode:'single',selectionKeys:selectedRow,onSelectionChange:e=>setSelectedRow(e.value)},h(Column,{field:'name',header:'Name',expander:true})),h('output',null,selectedRow??'')));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const grab = async (target) =>
    target.evaluate((element) => {
        const s = getComputedStyle(element);
        return {
            background: s.backgroundColor,
            color: s.color,
            border: parseFloat(s.borderTopWidth) ? s.borderTopColor : null,
            radius: s.borderTopLeftRadius,
            opacity: s.opacity,
            padding: [s.paddingBlockStart, s.paddingInlineStart]
        };
    });

async function calendarAX(page) {
    const client = await page.context().newCDPSession(page);
    try {
        await client.send('Accessibility.enable');
        const { root } = await client.send('DOM.getDocument');
        const { nodeId: selectedId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#calendar [data-p-day="27"] [data-p-highlight="true"]' });
        const { nodeId: disabledId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#calendar [data-p-day="28"] [data-p-disabled="true"]' });
        assert.ok(selectedId && disabledId);
        const summarize = (node) => node && { ignored: node.ignored, role: node.role?.value, name: node.name?.value, properties: Object.fromEntries((node.properties ?? []).map(({ name, value }) => [name, value?.value])) };
        const { nodes: selected } = await client.send('Accessibility.getPartialAXTree', { nodeId: selectedId });
        const { nodes: disabled } = await client.send('Accessibility.getPartialAXTree', { nodeId: disabledId });
        return { selectedNode: summarize(selected[0]), disabledNode: summarize(disabled[0]), selectedParent: summarize(selected.find((node) => node.nodeId === selected[0].parentId)) };
    } finally {
        await client.detach();
    }
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const observations = {};
    const checks = [];
    const failures = [];
    let accessibility;
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(() =>
        getComputedStyle(document.querySelector('#calendar .p-datepicker') ?? document.documentElement)
            .getPropertyValue('--mantle-primary-color')
            .trim()
    );
    const steps = {
        Calendar: async () => {
            const calendar = page.locator('#calendar');
            const date = (day) => calendar.locator('[aria-label="03/' + day + '/2026"] > span');
            await date(27).waitFor();
            observations.calendarSelected = await grab(date(27));
            observations.calendarDisabled = await grab(date(28));
            const calendarData = await date(27).evaluate(
                (target, disabled) => ({
                    selected: {
                        tag: target.tagName,
                        role: target.getAttribute('role'),
                        ariaSelected: target.getAttribute('aria-selected'),
                        name: target.getAttribute('aria-label'),
                        parentName: target.parentElement.getAttribute('aria-label'),
                        parentSelected: target.parentElement.getAttribute('aria-selected'),
                        tabIndex: target.tabIndex
                    },
                    disabledDay: {
                        tag: disabled.tagName,
                        role: disabled.getAttribute('role'),
                        ariaSelected: disabled.getAttribute('aria-selected'),
                        disabled: disabled.getAttribute('aria-disabled') ?? disabled.parentElement.getAttribute('aria-disabled')
                    }
                }),
                await date(28).elementHandle()
            );
            assert.equal(calendarData.disabledDay.disabled, 'true');
            assert.equal(calendarData.selected.parentSelected ?? calendarData.selected.ariaSelected, 'true');
            assert.equal(calendarData.selected.tabIndex, 0);
            await date(27).focus();
            assert.ok(await date(27).evaluate((node) => document.activeElement === node));
            if (['aura', 'lara-dark-cyan'].includes(theme) && (process.env.MANTLE_TEST_BROWSER_ENGINE ?? 'chromium') === 'chromium') {
                accessibility = { dom: calendarData, tree: await calendarAX(page) };
            }
            await date(28).click({ force: true });
            assert.equal(await calendar.locator('output').textContent(), '27');
            await date(27).press('ArrowLeft');
            assert.ok(await date(26).evaluate((node) => document.activeElement === node));
            await date(26).press('Enter');
            assert.equal(await calendar.locator('output').textContent(), '26');
        },
        DataTable: async () => {
            const area = page.locator('#data');
            const rows = area.locator('tbody > tr');
            const sort = area.getByRole('columnheader', { name: 'City' });
            await rows.first().waitFor();
            observations.dataStripe = await grab(rows.nth(1));
            observations.dataHeader = await grab(sort);
            assert.match((await rows.first().textContent()) ?? '', /^Berlin/);
            await sort.click();
            assert.equal(await sort.getAttribute('aria-sort'), 'ascending');
            assert.match((await rows.nth(1).textContent()) ?? '', /^Oslo/);
            await sort.click();
            assert.equal(await sort.getAttribute('aria-sort'), 'descending');
            assert.match((await rows.first().textContent()) ?? '', /^Rome/);
            await rows.nth(1).hover();
            observations.dataHover = await grab(rows.nth(1));
            await rows.nth(1).click();
            assert.equal(await area.locator('output').textContent(), 'Oslo');
            assert.equal(await rows.nth(1).getAttribute('aria-selected'), 'true');
            await sort.hover();
            observations.dataSelected = await grab(rows.nth(1));
        },
        Tree: async () => {
            const area = page.locator('#tree');
            const branch = area.getByRole('treeitem', { name: 'Branch', exact: true });
            const child = area.getByRole('treeitem', { name: 'Leaf node', exact: true });
            const toggle = branch.locator('button').first();
            await branch.waitFor();
            assert.equal(await branch.getAttribute('aria-expanded'), 'false');
            await toggle.click();
            await child.waitFor();
            assert.equal(await branch.getAttribute('aria-expanded'), 'true');
            const hit = child.getByText('Leaf node');
            await hit.hover();
            observations.treeHover = await grab(child.locator('.p-treenode-content'));
            await hit.click();
            assert.equal(await child.getAttribute('aria-selected'), 'true');
            assert.equal(await area.locator('output').textContent(), 'leaf');
            await toggle.hover();
            observations.treeSelected = await grab(child.locator('.p-treenode-content'));
            await toggle.click();
            await child.waitFor({ state: 'hidden' });
            assert.equal(await area.locator('output').textContent(), 'leaf');
        },
        TreeTable: async () => {
            const area = page.locator('#tree-table');
            const toggle = area.locator('.p-treetable-toggler').first();
            const child = area.getByRole('row').filter({ hasText: 'Leaf node' });
            await toggle.waitFor();
            assert.equal(await child.count(), 0);
            await toggle.click();
            await child.waitFor();
            await child.hover();
            observations.treeTableHover = await grab(child);
            await child.click();
            assert.equal(await area.locator('output').textContent(), 'leaf');
            assert.equal(await child.getAttribute('aria-selected'), 'true');
            await toggle.hover();
            observations.treeTableSelected = await grab(child);
            await toggle.click();
            await child.waitFor({ state: 'hidden' });
            assert.equal(await area.locator('output').textContent(), 'leaf');
        }
    };
    for (const [component, step] of Object.entries(steps)) {
        try {
            await step();
            checks.push(component);
        } catch (error) {
            failures.push({ component, error: error.message });
        }
    }
    return { mode, scheme, checks, failures, observations, accessibility, errors };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'audit-data', presetNames: selected });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((row) => {
        const runtime = report.find((other) => other.mode === 'runtime' && other.theme === row.theme && other.scheme === row.scheme);
        const differences = [];
        if (runtime) {
            for (const key of new Set([...Object.keys(row.observations), ...Object.keys(runtime.observations)])) {
                const fields = new Set([...Object.keys(row.observations[key] ?? {}), ...Object.keys(runtime.observations[key] ?? {})]);
                for (const field of fields)
                    if (JSON.stringify(row.observations[key]?.[field]) !== JSON.stringify(runtime.observations[key]?.[field])) {
                        differences.push({ key, field, static: row.observations[key]?.[field], runtime: runtime.observations[key]?.[field] });
                    }
            }
        }
        return { theme: row.theme, scheme: row.scheme, comparable: row.checks.length === 4 && runtime?.checks.length === 4, differences };
    });
const summary = {
    presets: selected.length,
    sessions: report.length,
    journeysAttempted: 4 * report.length,
    journeysPassed: report.reduce((total, entry) => total + entry.checks.length, 0),
    browserErrors: report.reduce((total, entry) => total + entry.errors.length, 0),
    comparablePairs: pairs.filter(({ comparable }) => comparable).length,
    matchingPairs: pairs.filter(({ comparable, differences }) => comparable && !differences.length).length,
    pairs
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined }));
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
