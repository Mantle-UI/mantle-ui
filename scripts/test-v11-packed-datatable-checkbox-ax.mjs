/* Chrome accessibility tree for packed DataTable header and row checkboxes. */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_DATA_CHECKBOX_SHOTS || (await mkdtemp(path.join(os.tmpdir(), 'mantle-data-checkbox-')));

await mkdir(outputDir, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET
const rows=[{id:'one',name:'Station one'}, {id:'two',name:'Station two'}, {id:'three',name:'Station three',locked:true}];
const controls={headerCheckbox:{input:{'data-native-pt':'header','aria-description':'Select this table page'}},
  rowCheckbox:{input:{'data-native-pt':'row','aria-description':'Select this station'}}};
const Fixture=()=>{
 const [selection,setSelection]=useState([]);
 return h('section',{style:{width:670,margin:20}},h(DataTable,{value:rows,dataKey:'id',selection,onSelectionChange:e=>setSelection(e.value),isDataSelectable:({data})=>!data.locked},
    h(Column,{selectionMode:'multiple',pt:controls,headerStyle:{width:'3rem'}}),h(Column,{field:'name',header:'Station'})),
    h('output',null,selection.map(row=>row.id).sort().join(',')));
};
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

const verify = async (page, url, mode, scheme, theme) => {
    const errors = [];
    const snapshots = [];

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const selectors = { header: 'thead th:first-child', row: 'tbody tr:first-child td:first-child', locked: 'tbody tr:last-child td:first-child' };
    const control = (key) => page.locator(selectors[key] + ' input');
    const selection = () => page.locator('output').textContent();

    await control('header').waitFor();
    assert.equal(await control('header').getAttribute('data-native-pt'), 'header');
    assert.equal(await control('row').getAttribute('data-native-pt'), 'row');
    assert.equal(await control('locked').isDisabled(), true);

    const cdp = await page.context().newCDPSession(page);

    const getSnapshot = async (state) => {
        const { root } = await cdp.send('DOM.getDocument');

        const groups = await Promise.all(Object.entries(selectors).map(async ([name, selector]) => {
            const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
            const { nodes } = await cdp.send('Accessibility.queryAXTree', { nodeId });
            const field = (node, key) => node.properties?.find(({ name }) => name === key)?.value?.value;

            const nativeName = await control(name).getAttribute('aria-label');

            return [name, { nativeName, nodes: nodes.filter((node) => !node.ignored && node.role?.value === 'checkbox').map((node) => ({
                name: node.name.value,
                checked: field(node, 'checked'),
                focusable: field(node, 'focusable') ?? false,
                disabled: field(node, 'disabled') ?? false,
                description: node.description?.value
            })) }];
        }));

        snapshots.push({ state, groups: Object.fromEntries(groups) });
        await page.locator('#app > section').screenshot({ path: path.join(outputDir, [theme, mode, scheme, state].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
    };

    await getSnapshot('unchecked');
    await control('row').press('Space');
    assert.equal(await selection(), 'one');
    assert.equal(await control('row').evaluate((node) => node === document.activeElement), true);
    await getSnapshot('row-checked');

    await control('header').press('Space');
    assert.equal(await selection(), 'one,two');
    assert.equal(await control('header').isChecked(), true);
    await getSnapshot('header-checked');

    await control('header').press('Space');
    assert.equal(await selection(), '');
    assert.equal(await control('row').isChecked(), false);
    await getSnapshot('selection-cleared');
    await cdp.detach();

    const failures = [];

    for (const { state, groups } of snapshots) {
        for (const [part, { nativeName, nodes }] of Object.entries(groups)) {
            const checked = part === 'header' ? state === 'header-checked' : part !== 'locked' && (state === 'header-checked' || state === 'row-checked');
            const desc = part === 'header' ? 'Select this table page' : 'Select this station';
            const headerName = checked ? 'All items selected' : 'All items unselected';
            const checkName = part === 'header' ? headerName : nativeName;

            if (nodes.length !== 1 || nodes[0]?.name !== checkName || !checkName || nodes[0]?.checked !== String(checked) || nodes[0]?.description !== desc || nodes[0]?.focusable !== (part !== 'locked') || nodes[0]?.disabled !== (part === 'locked')) {
                failures.push({ state, part, checkName, checked, nodes });
            }
        }
    }

    return { errors, failures, snapshots };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'datatable-checkbox-ax', useInstalledPackage: true, v10CssPath: 'resources/themes/lara-light-indigo/theme.css' });
const failures = report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure })));

await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify({ runs: report.length, failures }, null, 2));
process.stdout.write(JSON.stringify({ runs: report.length, failures: failures.length, outputDir }) + '\n');
assert.ok(report.every(({ errors }) => errors.length === 0));
assert.equal(failures.length, 0);
