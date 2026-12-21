/* Visual and browser input checkpoints supplementing the packed value-entry and event suites. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {InputMask} from '@mantle-ui/react/inputmask';
import {InputNumber} from '@mantle-ui/react/inputnumber';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='.scenario{padding:32px 38px;font:16px system-ui}.scenario h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(280px,380px));gap:26px 56px}.row{display:grid;gap:6px;margin:12px 0}.row output{font-size:13px;min-height:1em}.outside{margin-top:18px}';
document.head.append(shim);
function MaskField({id,title,initial='',...options}){
 const [value,setValue]=useState(initial);
 return h('div',{className:'row',id:id+'-row'},
  h('label',{htmlFor:id},title),
  h(InputMask,{id,mask:'999-99',value,onChange:event=>setValue(event.value??''),...options}),
  h('output',null,String(value)));
}
function NumberField({id,title,initial,...options}){
 const [value,setValue]=useState(initial);
 return h('div',{className:'row',id:id+'-row'},
  h('label',{htmlFor:id},title),
  h(InputNumber,{inputId:id,value,onValueChange:event=>setValue(event.value),...options}),
  h('output',null,String(value??'')));
}
function Scene(){
 return h('main',{className:'scenario'},
  h('h1',null,'Enrollment and billing'),
  h('div',{className:'grid'},
   h('section',null,h('h2',null,'Masked IDs'),
    h(MaskField,{id:'default-mask',title:'Required identifier'}),
    h(MaskField,{id:'preserve-mask',title:'Keep unfinished input',autoClear:false,slotChar:'*'}),
    h(MaskField,{id:'caret-mask',title:'Repair an identifier',initial:'123-45'})),
   h('section',null,h('h2',null,'Localized amounts'),
    h(NumberField,{id:'indian-number',title:'India grouping',initial:1234567.5,locale:'en-IN',minFractionDigits:2,maxFractionDigits:2}),
    h(NumberField,{id:'affixed-number',title:'Expiry interval',initial:20,locale:'en-US',prefix:'Expires in ',suffix:' days',min:0,max:40}),
    h(NumberField,{id:'horizontal-number',title:'Horizontal controls',initial:2,locale:'en-US',step:2,showButtons:true,buttonLayout:'horizontal'}),
    h(NumberField,{id:'vertical-number',title:'Vertical controls',initial:4,locale:'en-US',step:2,showButtons:true,buttonLayout:'vertical'}))),
  h(Button,{id:'leave',label:'Leave field',severity:'secondary',text:true,className:'outside'}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;

const paintProperties = ['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize', 'opacity'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    const observed = {};
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    const input = (id) => page.locator('#' + id);
    const output = (id) => page.locator('#' + id + '-row output');
    const leave = page.locator('#leave');
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    const check = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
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

    await page.goto(url);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await leave.waitFor();
    await settle();
    const first = input('default-mask');
    const retained = input('preserve-mask');
    const caret = input('caret-mask');
    const locale = input('indian-number');
    const affixed = input('affixed-number');
    const horizontal = input('horizontal-number');
    const vertical = input('vertical-number');
    const localeFormat = (value) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

    await check('mask-partial-clear-and-retain', async () => {
        await first.pressSequentially('12');
        assert.equal(await first.inputValue(), '12_-__');
        await snapshot('mask-incomplete-focus', { first });
        await leave.click();
        observed.defaultBlur = { display: await first.inputValue(), model: await output('default-mask').textContent() };
        await retained.pressSequentially('12');
        assert.equal(await retained.inputValue(), '12*-**');
        await leave.click();
        observed.retainedBlur = { display: await retained.inputValue(), model: await output('preserve-mask').textContent() };
        await snapshot('mask-blur-default-or-retained', { first, retained });
        assert.equal(observed.defaultBlur.display, '', 'Default autoClear clears an unfinished entry on blur.');
        assert.equal(observed.retainedBlur.display, '12*-**', 'autoClear=false retains an unfinished entry on blur.');
    });

    await check('mask-backspace-repair', async () => {
        assert.equal(await caret.inputValue(), '123-45');
        await caret.focus();
        // InputMask selects the value asynchronously after focus.
        await page.waitForFunction(() => {
            const field = document.getElementById('caret-mask');
            return field.selectionStart === 0 && field.selectionEnd === field.value.length;
        });
        await caret.press('End');
        await caret.press('Backspace');
        assert.equal(await caret.inputValue(), '123-4_');
        await snapshot('mask-last-slot-deleted', { caret });
        await caret.pressSequentially('9');
        await caret.press('Tab');
        observed.repaired = { display: await caret.inputValue(), model: await output('caret-mask').textContent() };
        assert.deepEqual(observed.repaired, { display: '123-49', model: '123-49' });
        await snapshot('mask-repaired-and-tab-focus', { caret, locale });
    });

    await check('numeric-indian-grouped-edit', async () => {
        const original = 1234567.5;
        assert.equal(await locale.inputValue(), localeFormat(original));
        await locale.press('ControlOrMeta+a');
        await locale.pressSequentially('345678.9');
        await snapshot('numeric-indian-fractionary-edit', { locale });
        await locale.press('Tab');
        observed.indian = { display: await locale.inputValue(), model: await output('indian-number').textContent() };
        assert.deepEqual(observed.indian, { display: localeFormat(345678.9), model: '345678.9' });
        await snapshot('numeric-indian-committed', { locale });
    });

    await check('numeric-affixed-home-end-edit', async () => {
        assert.equal(await affixed.getAttribute('role'), 'spinbutton');
        assert.equal(await affixed.getAttribute('aria-valuemin'), '0');
        assert.equal(await affixed.getAttribute('aria-valuemax'), '40');
        await affixed.press('Home');
        observed.home = { display: await affixed.inputValue(), model: await output('affixed-number').textContent(), aria: await affixed.getAttribute('aria-valuenow') };
        await snapshot('numeric-home-affixed', { affixed });
        await affixed.press('End');
        observed.end = { display: await affixed.inputValue(), model: await output('affixed-number').textContent(), aria: await affixed.getAttribute('aria-valuenow') };
        await snapshot('numeric-end-affixed', { affixed });
        await affixed.press('ControlOrMeta+a');
        await affixed.pressSequentially('24');
        await affixed.press('Tab');
        observed.editedAffix = { display: await affixed.inputValue(), model: await output('affixed-number').textContent(), aria: await affixed.getAttribute('aria-valuenow') };
        await snapshot('numeric-typed-affix-commit', { affixed });
        assert.deepEqual(observed.home, { display: 'Expires in 0 days', model: '0', aria: '0' });
        assert.deepEqual(observed.end, { display: 'Expires in 40 days', model: '40', aria: '40' });
        assert.deepEqual(observed.editedAffix, { display: 'Expires in 24 days', model: '24', aria: '24' });
    });

    await check('numeric-horizontal-and-vertical-geometry', async () => {
        const buttons = (id) => page.locator('#' + id + '-row .p-inputnumber-button');
        const hb = buttons('horizontal-number');
        const vb = buttons('vertical-number');
        const hi = await horizontal.boundingBox();
        const vi = await vertical.boundingBox();
        const horizontalBoxes = [await hb.first().boundingBox(), await hb.last().boundingBox()].sort((a, b) => a.x - b.x);
        const verticalBoxes = [await vb.first().boundingBox(), await vb.last().boundingBox()].sort((a, b) => a.y - b.y);
        assert.ok(horizontalBoxes[0].x < hi.x && horizontalBoxes[1].x >= hi.x + hi.width - 1);
        assert.ok(verticalBoxes[0].y < vi.y && verticalBoxes[1].y >= vi.y + vi.height - 1);
        const horizontalIncrement = page.locator('#horizontal-number-row .p-inputnumber-button-up');
        const verticalDecrease = page.locator('#vertical-number-row .p-inputnumber-button-down');
        await horizontalIncrement.click();
        await verticalDecrease.press('Space');
        assert.equal(await output('horizontal-number').textContent(), '4');
        assert.equal(await output('vertical-number').textContent(), '2');
        await snapshot('numeric-button-layouts', { horizontal, vertical, horizontalIncrement, verticalDecrease });
    });

    return { mode, scheme, checks, failures, errors, images, frames, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-input-edit-states', pageOptions: { viewport: { width: 960, height: 760 } } });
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
                    if (b[target][property] !== staticValue) differences.push({ state, target, property, staticValue, runtimeValue: b[target][property] });
                }
            }
        }
        return { theme: base.theme, scheme: base.scheme, differences };
    });
const summary = {
    contexts: report.length,
    journeysAttempted: report.length * 5,
    journeysPassed: report.reduce((total, row) => total + row.checks.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ differences }) => !differences.length).length,
    pairs,
    failures: report.filter(({ failures }) => failures.length).map(({ theme, mode, scheme, failures, observed }) => ({ theme, mode, scheme, failures, observed }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }));
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
