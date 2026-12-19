/* DataTable row checkbox action names: English defaults and user-supplied locale. */
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_DATA_LOCALE_SHOTS || (await mkdtemp(path.join(os.tmpdir(), 'mantle-data-row-locale-')));

await mkdir(outputDir, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {addLocale,locale,localeOptions,MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET
const rows=[{id:'one',name:'North'},{id:'two',name:'South',locked:true}];
const effectiveLocale=location.hash==='#custom'?'qa-row-actions':'en';
if(effectiveLocale!=='en'){
    addLocale(effectiveLocale,{aria:{...localeOptions('en').aria,selectRow:'Choisir la ligne',unselectRow:'Retirer la ligne'}});
    locale(effectiveLocale);
}
const Fixture=()=>{
    const [selection,setSelection]=useState([]);
    return h(DataTable,{value:rows,dataKey:'id',selectionAriaLabel:'name',selection,onSelectionChange:e=>setSelection(e.value),isDataSelectable:({data})=>!data.locked},
      h(Column,{selectionMode:'multiple'}),h(Column,{field:'name',header:'Station'}));
};
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,locale:effectiveLocale}},h(Fixture)));
`;

const verify = async (page, url, mode, scheme, theme) => {
    const errors = [];
    const checkedCases = [];

    page.on('pageerror', (error) => errors.push(error.message));

    for (const [scenario, action, inverse] of [
        ['english', 'Select row', 'Deselect row'], ['custom', 'Choisir la ligne', 'Retirer la ligne']
    ]) {
        await page.goto(url + (scenario === 'custom' ? '#custom' : ''));

        if (scenario === 'custom') {
            await page.reload();
        }

        const north = page.getByRole('row').filter({ has: page.getByRole('cell', { name: 'North', exact: true }) }).getByRole('checkbox');
        const south = page.getByRole('row').filter({ has: page.getByRole('cell', { name: 'South', exact: true }) }).getByRole('checkbox');

        const accessibleName = async (control) => {
            const label = await control.getAttribute('aria-label');

            assert.ok(await control.and(page.getByRole('checkbox', { name: label, exact: true })).isVisible());

            return label;
        };

        const names = async () => ({ north: await accessibleName(north), south: await accessibleName(south) });
        const snapshot = async (state) =>
            page.locator('.p-datatable').screenshot({ path: path.join(outputDir, [theme, mode, scheme, scenario, state].join('-') + '.png'), animations: 'disabled', caret: 'hide' });

        await north.waitFor();

        const unchecked = await names();

        assert.equal(await north.isChecked(), false);
        assert.equal(await south.isDisabled(), true);
        assert.equal(await south.isChecked(), false);
        await snapshot('unchecked');
        await north.press('Space');

        const checked = await names();

        assert.equal(await north.isChecked(), true);
        assert.equal(await north.evaluate((node) => node === document.activeElement), true);
        assert.equal(await south.isDisabled(), true);
        assert.equal(await south.isChecked(), false);
        await snapshot('checked');
        await north.press('Space');

        const restored = await names();

        assert.equal(await north.isChecked(), false);
        assert.equal(await south.isDisabled(), true);

        const expected = {
            unchecked: { north: action + ' North', south: action + ' South' },
            checked: { north: inverse + ' North', south: action + ' South' },
            restored: { north: action + ' North', south: action + ' South' }
        };
        const actual = { unchecked, checked, restored };

        checkedCases.push({ scenario, expected, actual, passed: JSON.stringify(expected) === JSON.stringify(actual) });
    }

    return { errors, checkedCases };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'datatable-row-selection-locale', useInstalledPackage: true });
const failures = report.flatMap(({ theme, mode, scheme, checkedCases }) => checkedCases.filter((item) => !item.passed).map((item) => ({ theme, mode, scheme, ...item })));

await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify({ runs: report.length, failures }, null, 2));
process.stdout.write(JSON.stringify({ runs: report.length, failures: failures.length, outputDir }) + '\n');
assert.ok(report.every(({ errors }) => errors.length === 0));
assert.equal(failures.length, 0);
