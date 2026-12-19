/* Packed DataTable page-only checkbox selection with filters, disabled and frozen rows. */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_DATA_SELECTION_SHOTS || (await mkdtemp(path.join(os.tmpdir(), 'mantle-data-selection-')));

await mkdir(outputDir, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {InputText} from '@mantle-ui/react/inputtext';
IMPORT_PRESET
const rows=[
 {id:'a',name:'North alpha'},{id:'b',name:'South beta'},
 {id:'c',name:'North charlie',locked:true},{id:'d',name:'South delta'},
 {id:'e',name:'North echo'},{id:'f',name:'South foxtrot'}
];
const pinned=[{id:'p',name:'Pinned station'}];
const ids=(rows)=>rows.map(row=>row.id);
function App(){
 const withPin=location.hash==='#pinned';
 const [first,setFirst]=useState(0);
 const [query,setQuery]=useState('');
 const [selection,setSelection]=useState([]);
 const [bulk,setBulk]=useState([]);
 return h('main',{style:{width:670,margin:20}},h('label',{htmlFor:'query'},'Filter stations'),h(InputText,{id:'query',value:query,onChange:(event)=>{setQuery(event.target.value);setFirst(0);}}),
  h(DataTable,{dataKey:'id',value:rows,frozenValue:withPin?pinned:undefined,scrollable:withPin,scrollHeight:withPin?'200px':undefined,paginator:true,first,rows:2,
    onPage:event=>setFirst(event.first),selectionPageOnly:true,selection,onSelectionChange:event=>{setSelection(event.value);setBulk(previous=>[...previous,['change',ids(event.value)]]);},
    globalFilter:query,filterDelay:0,globalFilterFields:['name'],isDataSelectable:({data})=>!data.locked,
    onAllRowsSelect:({data})=>setBulk(previous=>[...previous,['select',ids(data)]]),
    onAllRowsUnselect:({data})=>setBulk(previous=>[...previous,['unselect',ids(data)]])},
    h(Column,{selectionMode:'multiple',headerStyle:{width:'3rem'}}),h(Column,{field:'name',header:'Station',sortable:true})),
  h('output',{id:'selection'},JSON.stringify(ids(selection))),h('output',{id:'bulk'},JSON.stringify(bulk)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const verify = async (page, url, mode, scheme, theme) => {
    const errors = [];
    const checks = [];
    const failures = [];
    const screenshots = [];
    let headerAccessibility;

    page.on('pageerror', (error) => errors.push(error.message));
    const header = page.locator('thead input[type=checkbox]');
    const filter = page.getByRole('textbox', { name: 'Filter stations' });
    const row = (name) => page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });
    const rowCheck = (name) => row(name).locator('input[type=checkbox]');
    const output = async (id) => JSON.parse(await page.locator('#' + id).textContent());

    const snapshot = async (name) => {
        await page.locator(':focus').evaluateAll((nodes) => nodes.forEach((node) => node.blur()));
        const filename = [theme ?? 'default', mode, scheme, name].join('-') + '.png';

        await page.locator('#app > main').screenshot({ path: path.join(outputDir, filename), animations: 'disabled', caret: 'hide' });
        screenshots.push(filename);
    };

    const exactSelection = async (ids) => assert.deepEqual((await output('selection')).sort(), ids.toSorted());

    const run = async (name, check) => {
        try {
            await check();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message, selection: await output('selection'), bulk: await output('bulk') });
            await snapshot('failure-' + name).catch(() => undefined);
        }
    };

    await page.goto(url);
    await header.waitFor();
    const cdp = await page.context().newCDPSession(page);
    const { nodes: axNodes } = await cdp.send('Accessibility.getFullAXTree');

    headerAccessibility = axNodes.filter((node) => !node.ignored && node.role?.value === 'checkbox' && /^All items /i.test(node.name?.value ?? '')).map((node) => ({ name: node.name.value, checked: node.properties?.find(({ name }) => name === 'checked')?.value?.value, focusable: node.properties?.find(({ name }) => name === 'focusable')?.value?.value }));
    await cdp.detach();
    await run('filtered-page-only-keeps-hidden-and-disabled-out', async () => {
        await rowCheck('South beta').press('Space');
        await exactSelection(['b']);
        await filter.fill('north');
        await row('North charlie').waitFor();
        assert.equal(await rowCheck('North charlie').isDisabled(), true);
        await header.press('Space');
        await exactSelection(['a', 'b']);
        assert.equal(await header.isChecked(), true);
        await snapshot('filtered-page-selected');
        await page.getByRole('button', { name: 'Next Page' }).click();
        await row('North echo').waitFor();
        assert.equal(await header.isChecked(), false);
        await header.click();
        await exactSelection(['a', 'b', 'e']);
        await snapshot('filtered-second-page-selected');
        await header.press('Space');
        await exactSelection(['a', 'b']);
        await filter.clear();
        await row('South beta').waitFor();
        assert.equal(await rowCheck('South beta').isChecked(), true);
        assert.equal(await rowCheck('North alpha').isChecked(), true);
        assert.deepEqual((await output('bulk')).map(([type, data]) => [type, data.toSorted()]), [
            ['change', ['b']], ['select', ['a', 'b']], ['change', ['a', 'b']],
            ['select', ['a', 'b', 'e']], ['change', ['a', 'b', 'e']],
            ['unselect', ['a', 'b']], ['change', ['a', 'b']]
        ]);
        await snapshot('restored-filter-kept-hidden-row');
    });
    await page.goto(url + '#pinned');
    await page.reload();
    await row('Pinned station').waitFor();
    await run('pinned-selection-symmetric-and-unique-across-pages', async () => {
        await header.press('Space');
        await exactSelection(['a', 'b', 'p']);
        assert.equal(await rowCheck('Pinned station').isChecked(), true);
        await snapshot('pinned-first-page-selected');
        await page.getByRole('button', { name: 'Next Page' }).click();
        await row('South delta').waitFor();
        assert.equal(await header.isChecked(), false);
        await header.click();
        await snapshot('pinned-second-page-selected');
        const add = await output('selection');

        await header.press('Space');
        await snapshot('pinned-second-page-unselected');
        const clear = await output('selection');

        assert.deepEqual({ add: add.sort(), clear: clear.sort() }, { add: ['a', 'b', 'd', 'p'], clear: ['a', 'b'] });
        assert.equal(await rowCheck('Pinned station').isChecked(), false);
        assert.equal(await rowCheck('North charlie').isDisabled(), true);
        assert.deepEqual((await output('bulk')).map(([type, data]) => [type, data.toSorted()]), [
            ['select', ['a', 'b', 'p']], ['change', ['a', 'b', 'p']],
            ['select', ['a', 'b', 'd', 'p']], ['change', ['a', 'b', 'd', 'p']],
            ['unselect', ['a', 'b']], ['change', ['a', 'b']]
        ]);
    });

    return { theme, mode, scheme, errors, checks, failures, screenshots, headerAccessibility };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'datatable-selection-pages', useInstalledPackage: true, v10CssPath: 'resources/themes/lara-light-indigo/theme.css' });
const summary = {
    runs: report.length,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    failures: report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure }))),
    errors: report.flatMap(({ theme, mode, scheme, errors }) => errors.map((error) => ({ theme, mode, scheme, error }))),
    screenshots: report.reduce((total, row) => total + row.screenshots.length, 0)
};

await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, outputDir }) + '\n');
assert.equal(summary.failures.length, 0);
assert.equal(summary.errors.length, 0);
