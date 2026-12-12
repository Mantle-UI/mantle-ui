/* Packed Chromium checks for protected MultiStateCheckbox paths and single activation. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {MultiStateCheckbox} from '@mantle-ui/react/multistatecheckbox';
IMPORT_PRESET
const style=document.createElement('style');
style.textContent='main{font:16px system-ui}.scene{padding:24px 32px}.choice{display:grid;grid-template-columns:160px auto;align-items:center;justify-content:start;gap:7px 20px;margin-block:16px}.choice output{font-size:13px;grid-column:2}';
document.head.append(style);
const options=[{value:'review',label:'In review'},{value:'approve',label:'Approved'},{value:'reject',label:'Rejected'}];
function Choice({id,label,initial=null,...props}){
 const [value,setValue]=useState(initial);
 const [changes,setChanges]=useState([]);
 const iconTemplate=({option})=>h('svg',{viewBox:'0 0 24 24',width:16,height:16,'aria-hidden':'true','data-option':option?.value},h('circle',{cx:12,cy:12,r:option?.value==='approve'?8:4,fill:'currentColor'}));
 return h('div',{className:'choice',id:id+'-row'},h('label',{id:id+'-label',htmlFor:id+'-control'},label),
   h(MultiStateCheckbox,{id,inputId:id+'-control','aria-labelledby':id+'-label',value,options,optionValue:'value',optionLabel:'label',iconTemplate,
     onChange:event=>{setValue(event.value);setChanges(values=>[...values,event.value]);},...props}),
   h('output',null,JSON.stringify({value,changes})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
 h('section',{className:'scene'},h('h1',null,'Approval workflow'),
  h(Choice,{id:'readonly',label:'Read-only',initial:'review',readOnly:true}),
  h(Choice,{id:'pointer',label:'Pointer',initial:'review'}),
  h(Choice,{id:'keyboard',label:'Keyboard',empty:false}),
  h(Choice,{id:'disabled',label:'Disabled',initial:'review',disabled:true}))));
`;

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    const observed = {};
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    const input = (id) => page.locator('#' + id + '-control');
    const box = (id) => page.locator('#' + id + ' .p-checkbox-box');
    const output = async (id) => JSON.parse(await page.locator('#' + id + '-row output').textContent());
    const live = (id) => page.locator('#' + id + ' [aria-live="polite"]');
    const check = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };
    const snapshot = async (id, name) => {
        await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        images[name] = await box(id).evaluate((element) => {
            const style = getComputedStyle(element);
            return Object.fromEntries(['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'opacity'].map((property) => [property, style[property]]));
        });
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;
        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
            frames++;
        }
    };
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    await page.goto(url);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await input('readonly').waitFor();
    await check('readonly-pointer-and-space', async () => {
        const id = 'readonly';
        await input(id).click();
        const afterClick = await output(id);
        await input(id).focus();
        await page.keyboard.press('Space');
        observed.readonly = { afterClick, afterSpace: await output(id), attribute: await input(id).getAttribute('readonly') };
        await snapshot(id, 'readonly');
        assert.deepEqual({ afterClick: observed.readonly.afterClick, afterSpace: observed.readonly.afterSpace }, { afterClick: { value: 'review', changes: [] }, afterSpace: { value: 'review', changes: [] } });
        assert.notEqual(observed.readonly.attribute, null);
    });
    await check('single-change-from-native-control-and-label', async () => {
        const id = 'pointer';
        await input(id).click();
        const afterInput = await output(id);
        await page.locator('#pointer-label').click();
        observed.pointer = { afterInput, afterLabel: await output(id) };
        await snapshot(id, 'pointer-selected');
        assert.deepEqual(observed.pointer, { afterInput: { value: 'approve', changes: ['approve'] }, afterLabel: { value: 'reject', changes: ['approve', 'reject'] } });
        assert.equal(await page.locator('#pointer-control:focus').count(), 1);
    });
    await check('empty-false-writable-keyboard-cycle', async () => {
        const id = 'keyboard';
        assert.deepEqual(await output(id), { value: 'review', changes: ['review'] });
        await input(id).focus();
        for (const [next, label] of [
            ['approve', 'Approved'],
            ['reject', 'Rejected'],
            ['review', 'In review']
        ]) {
            await page.keyboard.press('Space');
            assert.equal((await output(id)).value, next);
            assert.equal(await live(id).textContent(), label);
            assert.equal(
                await box(id)
                    .locator('[data-option="' + next + '"]')
                    .count(),
                1
            );
        }
        assert.deepEqual(await output(id), { value: 'review', changes: ['review', 'approve', 'reject', 'review'] });
        await snapshot(id, 'keyboard-template');
    });
    await check('disabled-native-control', async () => {
        const id = 'disabled';
        assert.ok(await input(id).isDisabled());
        await input('keyboard').focus();
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('#disabled-control:focus').count(), 0);
        const bounds = await box(id).boundingBox();
        await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        assert.deepEqual(await output(id), { value: 'review', changes: [] });
        await snapshot(id, 'disabled');
    });
    return { mode, scheme, checks, failures, errors, images, frames, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-multistatecheckbox-readonly', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 720, height: 490 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const match = JSON.stringify(base.images) === JSON.stringify(runtime?.images);
        return { theme: base.theme, scheme: base.scheme, match };
    });
const summary = {
    contexts: report.length,
    attempted: report.length * 4,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ match }) => match).length,
    pairs,
    failures: report.filter(({ failures }) => failures.length).map(({ theme, mode, scheme, failures, observed }) => ({ theme, mode, scheme, failures, observed }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }));
assert.equal(summary.passed, summary.attempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
