// Compare the installed package's bounded core-control paint and behavior across every exported preset.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const root = path.resolve(process.argv[2], 'themes');
const manifest = JSON.parse(await readFile(path.join(root, 'presets.json'), 'utf8'));
const namedThemes = manifest.map(({ name }) => name).sort();
assert.ok(
    namedThemes.every((name) => existsSync(path.join(root, name, 'package.json')) && existsSync(path.join(root, name + '.css'))),
    'Every published preset must have a runtime module and a stylesheet.'
);
const allThemes = ['aura', ...namedThemes];
const selected = process.env.MANTLE_TEST_THEMES?.split(',') ?? allThemes;
assert.ok(selected.length && new Set(selected).size === selected.length && selected.every((name) => allThemes.includes(name)), 'Run only packaged presets.');

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { Dialog } from '@mantle-ui/react/dialog';
import { Dropdown } from '@mantle-ui/react/dropdown';
import { InputSwitch } from '@mantle-ui/react/inputswitch';
import { FloatLabel } from '@mantle-ui/react/floatlabel';
import { MultiSelect } from '@mantle-ui/react/multiselect';
import { InputText } from '@mantle-ui/react/inputtext';
import { Tag } from '@mantle-ui/react/tag';
IMPORT_PRESET
function App() {
    const [count, setCount] = useState(0);
    const [checked, setChecked] = useState(false);
    const [switchOn, setSwitchOn] = useState(false);
    const [choice, setChoice] = useState('alpha');
    const [open, setOpen] = useState(false);
    return h('section', {style:{display:'grid',gap:12,maxWidth:260,margin:20}},
        h(Button, {id:'action',label:'Run',onClick:()=>setCount(n=>n+1)}),
        h(Button, {id:'blocked',label:'Blocked',disabled:true,onClick:()=>setCount(n=>n+1)}),
        h(FloatLabel, null,h(InputText, {id:'name', 'aria-label':'Name'}),h('label',{htmlFor:'name'},'Name')),
        h(MultiSelect,{id:'classes-multi', display:'chip', options:[{label:'Alpha', value:'alpha'}], value:['alpha']}),
        h(Checkbox, {id:'check',inputId:'check-input',checked,onChange:event=>setChecked(event.checked),'aria-label':'Check'}),
        h(InputSwitch, {id:'switch',inputId:'switch-input',checked:switchOn,onChange:event=>setSwitchOn(event.value),'aria-label':'Switch'}),
        h(Dropdown, {id:'choice',inputId:'choice-input',value:choice,onChange:event=>setChoice(event.value),
            options:[{label:'Alpha',value:'alpha'},{label:'Beta',value:'beta'}],'aria-label':'Choice'}),
        h(Tag, {id:'status',severity:'success',value:'Ready'}),
        h(Button, {id:'opener',label:'Show details',onClick:()=>setOpen(true)}),
        h(Dialog, {header:'Details',visible:open,onHide:()=>setOpen(false)},'Portal body'),
        h('output', {id:'count'},String(count))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const styles = (locator, target) =>
    locator.evaluate((element, target) => {
        const s = getComputedStyle(element, target === 'switchThumb' ? '::before' : null);
        const switchGraphic = target === 'switch' || target === 'switchThumb';
        return {
            background: s.backgroundColor,
            ...(!switchGraphic && { foreground: s.color }),
            ...(target === 'switchThumb' && { size: [s.width, s.height], transform: s.transform }),
            // Chromium computes currentColor even for a missing border. It is not painted.
            border: parseFloat(s.borderTopWidth) > 0 ? s.borderTopColor : null,
            borderWidth: s.borderTopWidth,
            radius: s.borderTopLeftRadius,
            padding: [s.paddingBlockStart, s.paddingInlineStart],
            opacity: s.opacity,
            fontSize: s.fontSize
        };
    }, target);
async function run(page, url, mode, scheme) {
    const errors = [];
    const observations = {};
    let lastStep = 'initial render';

    page.on('pageerror', (error) => errors.push(error.message));
    try {
        await page.goto(url);
        const action = page.locator('#action');
        const blocked = page.locator('#blocked');
        const name = page.locator('#name');
        const check = page.locator('#check-input');
        const switchBox = page.locator('#switch-input');
        const dropdown = page.locator('#choice');
        await action.waitFor();
        await page.waitForFunction(() => !!getComputedStyle(document.querySelector('#action')).getPropertyValue('--mantle-primary-color').trim());

        lastStep = 'core rest paint and sizing';
        for (const [key, locator] of Object.entries({
            button: action,
            disabledButton: blocked,
            input: name,
            checkbox: page.locator('#check .p-checkbox-box'),
            switch: page.locator('#switch .p-inputswitch-slider'),
            dropdown,
            tag: page.locator('#status')
        })) {
            observations[key] = await styles(locator, key);
        }

        const switchPaint = page.locator('#switch .p-inputswitch-slider');
        observations.switchThumb = await styles(switchPaint, 'switchThumb');

        lastStep = 'real keyboard/pointer, disabled and editing';
        await page.keyboard.press('Tab');
        assert.equal(await action.evaluate((el) => el === document.activeElement && el.matches(':focus-visible')), true);
        await page.keyboard.press('Enter');
        await action.hover();
        observations.buttonHover = await styles(action);
        assert.equal(await blocked.isDisabled(), true);
        await blocked.click({ force: true });
        assert.equal(await page.locator('#count').textContent(), '1');
        await name.fill('Mantle');
        assert.equal(await name.inputValue(), 'Mantle');

        lastStep = 'style namespace, legacy overrides and imperative state';
        const widget = page.locator('#classes-multi');
        const chip = widget.locator('.mantle-multi-select-token.p-multiselect-token');
        await chip.waitFor();
        assert.equal(await widget.getAttribute('data-pc-name'), 'multiselect');
        await page.addStyleTag({ content: '.p-multiselect-token { --legacy-chip-override: preserved; }' });
        assert.equal(await chip.evaluate((element) => getComputedStyle(element).getPropertyValue('--legacy-chip-override').trim()), 'preserved');
        await name.blur();
        assert.equal(await name.evaluate((element) => element.classList.contains('mantle-filled') && element.classList.contains('p-filled')), true);
        const label = page.locator('label[for=name]');
        const floated = await label.evaluate((element) => getComputedStyle(element).top);
        await name.fill('');
        await name.blur();
        assert.equal(await name.evaluate((element) => element.classList.contains('mantle-filled') || element.classList.contains('p-filled')), false);
        assert.notEqual(await label.evaluate((element) => getComputedStyle(element).top), floated);

        lastStep = 'native Checkbox and Switch transitions';
        await check.focus();
        await page.keyboard.press('Space');
        assert.equal(await check.isChecked(), true);
        observations.checked = await styles(page.locator('#check .p-checkbox-box'));
        await switchBox.focus();
        await page.keyboard.press('Space');
        assert.equal(await switchBox.isChecked(), true);
        observations.switched = await styles(switchPaint, 'switch');
        observations.switchedThumb = await styles(switchPaint, 'switchThumb');

        lastStep = 'Dropdown portaled options and selection';
        await dropdown.click();
        const list = page.getByRole('listbox');
        await list.waitFor();
        assert.equal(await list.evaluate((el) => !document.querySelector('#app').contains(el)), true);
        observations.list = await styles(list);
        observations.selectedOption = await styles(list.getByRole('option', { name: 'Alpha' }));
        await list.getByRole('option', { name: 'Beta' }).click();
        await list.waitFor({ state: 'hidden' });
        assert.equal((await dropdown.textContent()).includes('Beta'), true);

        lastStep = 'Dialog portaled paint and genuine Escape';
        await page.locator('#opener').click();
        const dialog = page.getByRole('dialog', { name: 'Details' });
        await dialog.waitFor();
        assert.equal(await dialog.evaluate((el) => !document.querySelector('#app').contains(el)), true);
        observations.dialog = await styles(dialog);
        observations.dialogHeader = await styles(dialog.locator('.p-dialog-header'));
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.deepEqual(errors, []);
        return { mode, scheme, passed: true, observations };
    } catch (error) {
        return { mode, scheme, passed: false, lastStep, error: String(error.message), errors, observations };
    }
}

const report = await runPackedAuraBrowser({ fixture, verify: run, name: 'theme-matrix', presetNames: selected, useInstalledPackage: process.env.MANTLE_TEST_INSTALLED === '1' });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((row) => {
        const runtime = report.find((other) => other.mode === 'runtime' && other.theme === row.theme && other.scheme === row.scheme);
        const comparable = row.passed && runtime?.passed;
        const differences = comparable
            ? Object.entries(row.observations).flatMap(([target, values]) =>
                  Object.keys(values).flatMap((key) => {
                      const candidate = runtime.observations[target][key];

                      return JSON.stringify(candidate) === JSON.stringify(values[key]) ? [] : [{ target, key, static: values[key], runtime: candidate }];
                  })
              )
            : [];
        return { theme: row.theme, scheme: row.scheme, comparable, differences };
    });
const summary = {
    allExportedPresets: allThemes,
    selected,
    sessions: { attempted: report.length, passed: report.filter(({ passed }) => passed).length },
    comparablePairs: pairs.filter(({ comparable }) => comparable).length,
    matchingPairs: pairs.filter(({ comparable, differences }) => comparable && !differences.length).length,
    pairs
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined }));
assert.ok(
    report.every(({ passed }) => passed),
    'Some smoke sessions failed. Inspect the saved report for the failing step.'
);
assert.ok(
    pairs.every(({ comparable, differences }) => comparable && !differences.length),
    'Static and runtime paint differed. Inspect the saved parity summary.'
);
