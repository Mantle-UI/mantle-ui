/* Visual and behavioral checkpoints for published form controls and portaled overlays.
 * Set MANTLE_TEST_SCREENSHOTS to a directory to retain PNGs alongside the JSON report.
 */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {Checkbox} from '@mantle-ui/react/checkbox';
import {Dialog} from '@mantle-ui/react/dialog';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {InputSwitch} from '@mantle-ui/react/inputswitch';
import {Menu} from '@mantle-ui/react/menu';
IMPORT_PRESET
const shim = document.createElement('style');
shim.textContent = 'body{margin:0;font-family:system-ui} .fixture{padding:42px;max-width:760px;margin:auto} .fixture h1{margin-top:0} .fixture-row{display:flex;align-items:center;gap:12px;padding:12px 0} output{display:block;margin-top:12px}';
document.head.append(shim);
function App(){
 const [checked, setChecked] = useState(false);
 const [enabled, setEnabled] = useState(false);
 const [selected, setSelected] = useState('al');
 const [open, setOpen] = useState(false);
 const [picked, setPicked] = useState('');
 const menu = useRef(null);
 return h('section',{className:'fixture'},
    h('h1',null,'Project settings'),
    h('div',{className:'fixture-row'},
        h(Checkbox,{inputId:'mail',checked,onChange:event=>setChecked(event.checked)}),
        h('label',{htmlFor:'mail'},'Email notices'),
        h(Checkbox,{inputId:'inherited',checked:true,disabled:true}),
        h('label',{htmlFor:'inherited'},'Inherited policy')),
    h('div',{className:'fixture-row'},
        h(InputSwitch,{inputId:'status',checked:enabled,onChange:event=>setEnabled(event.value)}),
        h('label',{htmlFor:'status'},'Enable alerts')),
    h('div',{className:'fixture-row'},
        h('label',{htmlFor:'region'},'Region'),
        h(Dropdown,{inputId:'region',value:selected,onChange:event=>setSelected(event.value),filter:true,filterInputProps:{'aria-label':'Filter regions'},
            options:[{label:'Alpine',value:'al'},{label:'Basin',value:'ba'},{label:'Coastal',value:'co',disabled:true}],
            optionDisabled:'disabled'})),
    h('div',{className:'fixture-row'},
        h(Button,{id:'launch-dialog',label:'Edit profile',onClick:()=>setOpen(true)}),
        h(Button,{id:'launch-menu',label:'Actions',severity:'secondary',onClick:event=>menu.current.toggle(event),'aria-haspopup':'menu','aria-controls':'command-menu'})),
    h(Dialog,{header:'Edit profile',modal:true,visible:open,onHide:()=>setOpen(false),footer:h(Button,{label:'Cancel',onClick:()=>setOpen(false)})},
        h('p',null,'Changes apply to this project only.')),
    h(Menu,{id:'command-menu',ref:menu,popup:true,model:[
        {label:'Duplicate',command:()=>setPicked('Duplicated')},
        {label:'Archive',disabled:true,command:()=>setPicked('Archived')},
        {label:'Rename',command:()=>setPicked('Renamed')}] }),
    h('output',null,picked)
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const properties = ['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineWidth', 'opacity', 'boxShadow', 'fontSize'];

async function paint(locator, trackOnly = false) {
    return locator.evaluate(
        (element, { properties, trackOnly }) => {
            const style = getComputedStyle(element);
            const sample = Object.fromEntries(properties.filter((property) => !(trackOnly && property === 'color')).map((property) => [property, style[property]]));
            if (trackOnly) sample.thumbBackground = getComputedStyle(element, '::before').backgroundColor;
            return sample;
        },
        { properties, trackOnly }
    );
}

async function activeIs(page, locator) {
    await locator.and(page.locator(':focus')).waitFor({ state: 'attached' });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const visual = {};
    const journeys = [];
    let step = 'startup';
    let failure = null;
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    try {
        await page.goto(url);
        // Consumer UI owns its page canvas; avoid inheriting different root-vs-provider defaults.
        const isDark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
        await page.addStyleTag({ content: isDark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });

        const portrait = async (label, locators) => {
            visual[label] = Object.fromEntries(await Promise.all(Object.entries(locators).map(async ([name, locator]) => [name, await paint(locator, name === 'slider')])));
            if (process.env.MANTLE_TEST_SCREENSHOTS) {
                const folder = process.env.MANTLE_TEST_SCREENSHOTS;
                await mkdir(folder, { recursive: true });
                await page.screenshot({ path: join(folder, [theme, scheme, mode, label].join('-') + '.png'), animations: 'disabled' });
                frames++;
            }
        };

        const mail = page.getByLabel('Email notices');
        const inherited = page.getByLabel('Inherited policy');
        const alert = page.getByLabel('Enable alerts');
        const checkboxBox = page.locator('#mail ~ .p-checkbox-box');
        const inheritedBox = page.locator('#inherited ~ .p-checkbox-box');
        const slider = page.locator('.p-inputswitch-slider');
        const action = page.getByRole('button', { name: 'Actions' });
        step = 'checkbox and switch';
        await mail.waitFor();
        assert.equal(await mail.isChecked(), false);
        assert.equal(await inherited.isEnabled(), false);
        assert.equal(await inherited.isChecked(), true);
        await portrait('before', { checkboxBox, inheritedBox, slider, action });
        await mail.focus();
        await activeIs(page, mail);
        await page.keyboard.press('Space');
        assert.equal(await mail.isChecked(), true);
        await alert.focus();
        await page.keyboard.press('Space');
        assert.equal(await alert.isChecked(), true);
        await portrait('controls-on', { checkboxBox, inheritedBox, slider, action });
        assert.notEqual(visual.before.checkboxBox.backgroundColor, visual['controls-on'].checkboxBox.backgroundColor, 'The checked checkbox needs a distinct box surface.');
        assert.notEqual(visual.before.slider.backgroundColor, visual['controls-on'].slider.backgroundColor, 'The active switch needs a distinct track.');

        journeys.push('checkbox keyboard + disabled', 'switch keyboard + rendered state');

        step = 'dropdown';
        const region = page.locator('.p-dropdown');
        await region.click();
        const options = page.getByRole('listbox');
        const alpine = options.getByRole('option', { name: 'Alpine' });
        const coastal = options.getByRole('option', { name: 'Coastal' });
        await options.waitFor();
        assert.equal(await alpine.getAttribute('aria-selected'), 'true');
        assert.equal(await coastal.getAttribute('data-p-disabled'), 'true');
        assert.equal(await coastal.getAttribute('aria-disabled'), 'true');
        assert.equal(await alpine.getAttribute('aria-disabled'), null);
        const coastalBox = await coastal.boundingBox();
        await page.mouse.click(coastalBox.x + coastalBox.width / 2, coastalBox.y + coastalBox.height / 2);
        assert.equal(await alpine.getAttribute('aria-selected'), 'true');
        await page.mouse.move(1, 1);
        await portrait('select-open', { panel: page.locator('.p-dropdown-panel'), alpine, coastal });
        const search = page.locator('.p-dropdown-filter');
        await search.fill('Basin');
        await alpine.waitFor({ state: 'hidden' });
        assert.equal(await options.getByRole('option').count(), 1);
        const basin = options.getByRole('option', { name: 'Basin' });
        await basin.hover();
        await portrait('select-filter-hover', { panel: page.locator('.p-dropdown-panel'), basin, search });
        await basin.click();
        await options.waitFor({ state: 'hidden' });
        await page.locator('.p-dropdown-label', { hasText: 'Basin' }).waitFor();

        journeys.push('dropdown selected/disabled + filter/hover/choose');

        step = 'dialog';
        const opener = page.getByRole('button', { name: 'Edit profile' });
        await opener.click();
        const dialog = page.getByRole('dialog', { name: 'Edit profile' });
        await dialog.waitFor();
        const cancel = dialog.getByRole('button', { name: 'Cancel' });
        await cancel.focus();
        await portrait('dialog-focus', { dialog, cancel });
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        await activeIs(page, opener);
        await opener.click();
        await dialog.waitFor();
        await cancel.click();
        await dialog.waitFor({ state: 'hidden' });
        await activeIs(page, opener);

        journeys.push('dialog focus/Escape/cancel/return');

        step = 'menu';
        await action.click();
        const menu = page.getByRole('menu');
        const archive = menu.getByRole('menuitem', { name: 'Archive' });
        const duplicate = menu.getByRole('menuitem', { name: 'Duplicate' });
        const rename = menu.getByRole('menuitem', { name: 'Rename' });
        await menu.waitFor();
        assert.equal(await archive.getAttribute('aria-disabled'), 'true');
        await portrait('menu-open', { menu: page.locator('.p-menu'), duplicate: duplicate.locator('.p-menuitem-content'), rename: rename.locator('.p-menuitem-content'), archive: archive.locator('.p-menuitem-content') });
        await rename.hover();
        await portrait('menu-hover', { menu: page.locator('.p-menu'), rename: rename.locator('.p-menuitem-content'), archive: archive.locator('.p-menuitem-content') });
        assert.notEqual(visual['menu-open'].rename.backgroundColor, visual['menu-hover'].rename.backgroundColor, 'Enabled menu action should paint on hover.');
        const archiveBox = await archive.boundingBox();
        await page.mouse.click(archiveBox.x + archiveBox.width / 2, archiveBox.y + archiveBox.height / 2);
        assert.equal(await page.locator('output').textContent(), '');
        await rename.click();
        await menu.waitFor({ state: 'hidden' });
        await page.locator('output', { hasText: 'Renamed' }).waitFor();
        await action.click();
        await menu.waitFor();
        await page.keyboard.press('Escape');
        await menu.waitFor({ state: 'hidden' });
        await activeIs(page, action);
        journeys.push('menu disabled/action/hover/Escape/return');
    } catch (error) {
        failure = { step, message: error.message };
    }

    return {
        mode,
        scheme,
        frames,
        visual,
        journeys,
        failure,
        errors
    };
}

const names = [
    'aura',
    ...JSON.parse(await readFile(join(process.argv[2], 'themes/presets.json'), 'utf8'))
        .map(({ name }) => name)
        .sort()
];
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? names;
assert.ok(presetNames.length && new Set(presetNames).size === presetNames.length && presetNames.every((name) => names.includes(name)));
const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-interactions', presetNames, pageOptions: { viewport: { width: 940, height: 720 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const differences = [];
        if (base.failure || !runtime || runtime.failure) return { theme: base.theme, scheme: base.scheme, comparable: false, differences };
        for (const [frame, targets] of Object.entries(base.visual)) {
            for (const [target, sample] of Object.entries(targets)) {
                for (const [property, staticValue] of Object.entries(sample)) {
                    const runtimeValue = runtime.visual[frame][target][property];
                    if (staticValue !== runtimeValue) differences.push({ frame, target, property, staticValue, runtimeValue });
                }
            }
        }
        return { theme: base.theme, scheme: base.scheme, comparable: true, differences };
    });
const summary = {
    presetCount: presetNames.length,
    contexts: report.length,
    journeysAttempted: report.length * 5,
    journeysPassed: report.reduce((total, result) => total + result.journeys.length, 0),
    browserErrors: report.reduce((total, result) => total + result.errors.length, 0),
    screenshots: report.reduce((total, result) => total + result.frames, 0),
    matchingPairs: pairs.filter(({ comparable, differences }) => comparable && !differences.length).length,
    comparablePairs: pairs.filter(({ comparable }) => comparable).length,
    pairs,
    failures: report.filter(({ failure }) => failure).map(({ theme, mode, scheme, failure }) => ({ theme, mode, scheme, ...failure }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }));
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
if (process.env.MANTLE_TEST_SCREENSHOTS) assert.equal(summary.screenshots, 7 * summary.contexts);
assertPackedFrames(report, ['before', 'controls-on', 'select-open', 'select-filter-hover', 'dialog-focus', 'menu-open', 'menu-hover'], ({ visual }) => visual);
