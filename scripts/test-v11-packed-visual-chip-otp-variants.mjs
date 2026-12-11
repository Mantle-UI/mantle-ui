/* Packed visual proof for Chips paste constraints and alternate InputOtp templates. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {Chips} from '@mantle-ui/react/chips';
import {InputOtp} from '@mantle-ui/react/inputotp';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='.scenario{padding:32px 38px;font:16px system-ui}.scenario h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(280px,380px));gap:26px 56px}.row{display:grid;gap:6px;margin:12px 0}.row output{font-size:13px;min-height:1em}.custom-cell{width:3rem;padding:.75rem .25rem;font:inherit;text-align:center;border:0;border-bottom:2px solid var(--mantle-form-field-border-color,#71717a);background:var(--mantle-content-background,#eee);color:var(--mantle-text-color,#202020)}.custom-cell:focus-visible{outline:2px solid var(--mantle-primary-color,#10b981)}';
document.head.append(shim);
function ChipsField({id,title,initial=[],...options}){
 const [value,setValue]=useState(initial);
 const [pasteEvents,setPasteEvents]=useState(0);
 return h('div',{className:'row',id:id+'-row'},h('label',{htmlFor:id},title),
  h(Chips,{inputId:id,value,onChange:event=>{setValue(event.value);if(event.originalEvent?.type==='paste')setPasteEvents(count=>count+1);},...options}),h('output',{'data-paste-events':pasteEvents},JSON.stringify(value)));
}
function OtpField({id,title,initial,...options}){
 const [value,setValue]=useState(initial);
 return h('div',{className:'row',id:id+'-row'},h('h3',null,title),
  h(InputOtp,{value,onChange:event=>setValue(event.value),...options}),h('output',null,String(value??'')));
}
const customCell=({events,props})=>h('input',{...events,...props,type:'text',className:'custom-cell'});
function Scene(){
 return h('main',{className:'scenario'},h('h1',null,'Account verification'),h('div',{className:'grid'},
   h('section',null,h('h2',null,'Enrollment tags'),
    h(ChipsField,{id:'max-chips',title:'At most three tags',initial:['base'],max:3,separator:','}),
    h(ChipsField,{id:'unique-chips',title:'Unique tags',initial:['seed'],allowDuplicate:false,separator:',',
      itemTemplate:(value)=>h('strong',{className:'tag-accent'},'Tag: '+value)}),
    h(ChipsField,{id:'numeric-chips',title:'Integer tags',keyfilter:'int',separator:','}),
    h(ChipsField,{id:'direct-chips',title:'Integer tags without a separator',keyfilter:'int'})),
   h('section',null,h('h2',null,'Verification codes'),
    h(OtpField,{id:'custom-otp',title:'Six custom cells',length:6,initial:'',inputTemplate:customCell}),
    h(OtpField,{id:'numeric-otp',title:'Six digit cells',length:6,initial:'654321',integerOnly:true}))),
   h(Button,{id:'leave',label:'Leave section',severity:'secondary',text:true}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;

const paintProperties = ['backgroundColor', 'color', 'borderTopColor', 'borderBottomColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize', 'opacity'];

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
    const row = (id) => page.locator('#' + id + '-row');
    const state = async (id) => JSON.parse(await output(id).textContent());
    const values = (id) =>
        row(id)
            .locator('input')
            .evaluateAll((elements) => elements.map((element) => element.value));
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
    const paste = async (locator, text) => {
        await page.evaluate((value) => navigator.clipboard.writeText(value), text);
        await locator.focus();
        await locator.press('Control+v');
        await settle();
    };
    const focus = (locator) => locator.and(page.locator(':focus')).waitFor({ state: 'attached' });

    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(url);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await leave.waitFor();
    await settle();

    await check('chips-paste-cap', async () => {
        const field = input('max-chips');
        await paste(field, 'one,two,three');
        observed.maxPaste = await state('max-chips');
        await snapshot('chips-paste-limit', { field, token: row('max-chips').getByRole('option').last() });
        assert.deepEqual(observed.maxPaste, ['base', 'one', 'two'], 'A separated paste cannot bypass max=3 or reorder accepted entries.');
        assert.equal(await output('max-chips').getAttribute('data-paste-events'), '1', 'One accepted paste produces one final change.');
    });

    await check('chips-paste-dedup-template', async () => {
        const field = input('unique-chips');
        await paste(field, 'alpha,alpha,seed,beta,,');
        observed.uniquePaste = await state('unique-chips');
        await snapshot('chips-custom-template-paste', { field, token: row('unique-chips').locator('.tag-accent').first() });
        assert.deepEqual(observed.uniquePaste, ['seed', 'alpha', 'beta']);
        assert.deepEqual(await row('unique-chips').locator('.tag-accent').allTextContents(), ['Tag: seed', 'Tag: alpha', 'Tag: beta']);
    });

    await check('chips-keyfilter-paste', async () => {
        const field = input('numeric-chips');
        await field.pressSequentially('a17');
        await field.press('Enter');
        assert.deepEqual(await state('numeric-chips'), ['17'], 'Documented int filter blocks typed letters.');
        await paste(field, '42,wrong,73');
        observed.integerPaste = await state('numeric-chips');
        await snapshot('chips-int-typing-and-paste', { field, token: row('numeric-chips').getByRole('option').last() });
        const direct = input('direct-chips');
        await paste(direct, 'wrong');
        observed.directInvalidPaste = await direct.inputValue();
        await direct.press('Control+a');
        await direct.press('Backspace');
        await paste(direct, '34');
        assert.equal(await direct.inputValue(), '34', 'Valid paste stays editable without a separator.');
        await direct.press('Enter');
        assert.deepEqual(await state('direct-chips'), ['34']);
        assert.deepEqual(observed.integerPaste, ['17', '42', '73'], 'The separator and valid integer chunks work together; invalid pasted tags are ignored.');
        assert.equal(observed.directInvalidPaste, '', 'Integer KeyFilter also blocks invalid native text without a separator.');
    });

    await check('otp-custom-template-selection-and-letters', async () => {
        const cells = row('custom-otp').locator('input.custom-cell');
        assert.equal(await cells.count(), 6);
        const labels = await cells.evaluateAll((elements) => elements.map((element) => element.getAttribute('aria-label')));
        assert.equal(new Set(labels).size, 6);
        assert.ok(labels.every((name) => name?.trim()));
        await cells.first().click();
        await page.keyboard.type('Ab7Zq2');
        assert.equal(await output('custom-otp').textContent(), 'Ab7Zq2');
        await focus(cells.last());
        await page.keyboard.press('ArrowLeft');
        await focus(cells.nth(4));
        assert.deepEqual(await cells.nth(4).evaluate((element) => [element.selectionStart, element.selectionEnd]), [0, 1]);
        await snapshot('otp-custom-cell-selected', { cell: cells.nth(4), neighbor: cells.last() });
        await page.keyboard.type('R');
        await focus(cells.last());
        observed.alphanumeric = await values('custom-otp');
        assert.deepEqual(observed.alphanumeric, ['A', 'b', '7', 'Z', 'R', '2']);
        assert.equal(await output('custom-otp').textContent(), 'Ab7ZR2');
        await snapshot('otp-template-letter-replaced', { cell: cells.nth(4), neighbor: cells.last() });
    });

    await check('otp-integer-only-native-paste', async () => {
        const id = 'numeric-otp';
        const cells = row(id).locator('input');
        assert.equal(await cells.count(), 6);
        assert.equal(await cells.first().getAttribute('inputmode'), 'numeric');
        const invalid = [];
        for (const pasteText of ['12.34', '1e234', '12 34', '+1234']) {
            await paste(cells.first(), '654321');
            await paste(cells.first(), pasteText);
            invalid.push({ paste: pasteText, model: await output(id).textContent(), cells: await values(id) });
        }
        observed.integerOtpPaste = invalid;
        await paste(cells.first(), '000123');
        assert.equal(await output(id).textContent(), '000123', 'Valid leading zeroes of the OTP must survive paste.');
        await snapshot('otp-integer-paste-rejection', { first: cells.first(), last: cells.last() });
        assert.ok(
            invalid.every(({ model, cells }) => model === '654321' && cells.join('') === '654321'),
            'All non-digit pastes must preserve the numeric code.'
        );
    });
    return { mode, scheme, checks, failures, errors, images, frames, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-chip-otp-variants', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 960, height: 680 } } });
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
