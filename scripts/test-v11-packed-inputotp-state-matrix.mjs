import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputOtp} from '@mantle-ui/react/inputotp';
IMPORT_PRESET
const shell=document.createElement('style'); shell.textContent='body{margin:0}.canvas{min-height:100vh;padding:20px;box-sizing:border-box;font:16px system-ui;background:var(--mantle-surface-ground,var(--surface-ground,#f4f4f5));color:var(--mantle-text-color,var(--text-color,#18181b))}.row{display:grid;grid-template-columns:9rem 1fr;align-items:center;margin-block:8px}.otp-custom{font:inherit;width:38px;text-align:center;padding:8px;border:0;border-bottom:1px solid currentColor;background:transparent;color:inherit}.otp-custom:focus-visible{outline:2px solid currentColor}';
document.head.append(shell);
function Field({id,name,initial,options}){
 const [value,setValue]=useState(initial||'');
 const [events,setEvents]=useState(0);
 return h('div',{className:'row',id:'row-'+id},
  h('span',{id:'legend-'+id},name),
  h('div',null,h(InputOtp,{id,value,onChange:(e)=>{setValue(e.value);setEvents(evt=>evt+1);},
    pt:{root:{role:'group','aria-labelledby':'legend-'+id},input:{root:{'data-cell':'yes'}}},...options}),
  h('output',{id:'value-'+id,'data-count':events},value)));
}
const customCell=({events,props})=>h('input',{...events,...props,className:'otp-custom'});
function App(){return h('main',{className:'canvas'},
 h('button',{id:'before'},'Before'),
 h(Field,{id:'normal',name:'Normal',options:{integerOnly:true}}),
 h(Field,{id:'mask',name:'Mask',initial:'527918',options:{mask:true,integerOnly:true,length:6}}),
 h(Field,{id:'filled',name:'Filled',initial:'1234',options:{variant:'filled'}}),
 h(Field,{id:'invalid',name:'Invalid',initial:'AB',options:{variant:'filled',invalid:true}}),
 h(Field,{id:'readonly',name:'Read only',initial:'1782',options:{readOnly:true,integerOnly:true}}),
 h(Field,{id:'disabled',name:'Disabled',initial:'5678',options:{disabled:true}}),
 h(Field,{id:'custom',name:'Custom template',initial:'Ab2Zq3',options:{length:6,inputTemplate:customCell}}),
 h(Field,{id:'unstyled',name:'Unstyled',initial:'ABCD',options:{unstyled:true}}),
 h('button',{id:'after'},'After'));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{value:{theme:PRESET,}},h(App)));
`;
const out = path.resolve(process.env.MANTLE_TEST_OTP_CAPTURES);
await mkdir(out, { recursive: true });
async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        checks = [],
        failures = [],
        frames = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const base = page.locator('.canvas');
    await base.waitFor();
    await page.evaluate(() => {
        const sample = document.querySelector('#row-normal input');
        const style = getComputedStyle(sample);
        const canvas = document.querySelector('.canvas');
        canvas.style.color = style.color;
        const surface = style.getPropertyValue('--mantle-surface-ground').trim() || style.getPropertyValue('--surface-ground').trim();
        if (surface) {
            canvas.style.backgroundColor = surface;
        }
        const scheme = style.getPropertyValue('--mantle-color-scheme-value').trim() || style.colorScheme;
        if (scheme !== 'normal') {
            canvas.style.colorScheme = scheme;
        }
    });
    const cells = (id) => page.locator('#row-' + id + ' input');
    const values = (id) => cells(id).evaluateAll((xs) => xs.map((el) => el.value));
    const emitted = (id) => page.locator('#value-' + id).textContent();
    const count = async (id) => Number(await page.locator('#value-' + id).getAttribute('data-count'));
    const paint = async (label) => {
        await page.evaluate(() => document.fonts.ready);
        const fields = {};
        for (const id of ['normal', 'mask', 'filled', 'invalid', 'readonly', 'disabled', 'custom', 'unstyled']) {
            fields[id] = await cells(id)
                .first()
                .evaluate((n) => {
                    const p = getComputedStyle(n),
                        r = n.getBoundingClientRect();
                    return {
                        foreground: p.color,
                        background: p.backgroundColor,
                        outline: p.outline,
                        border: p.borderTop,
                        shadow: p.boxShadow,
                        font: p.fontFamily,
                        opacity: p.opacity,
                        width: r.width,
                        height: r.height,
                        focused: n === document.activeElement
                    };
                });
        }
        const image = path.join(out, [theme, scheme, mode, label].join('-') + '.png');
        await base.screenshot({ path: image, animations: 'disabled' });
        frames.push({ label, image, fields });
    };
    const test = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (e) {
            failures.push({ name, reason: e.message });
        }
    };
    await test('stock slots, variants, mask, disabled, readonly, template and PT initial states', async () => {
        assert.equal(await cells('normal').count(), 4);
        assert.equal(await cells('mask').count(), 6);
        assert.equal(await cells('mask').first().getAttribute('type'), 'password');
        assert.equal(await cells('normal').first().getAttribute('inputmode'), 'numeric');
        assert.ok((await cells('readonly').first().getAttribute('readonly')) !== null);
        assert.ok(await cells('disabled').first().isDisabled());
        assert.equal(await cells('custom').first().getAttribute('class'), 'otp-custom');
        assert.ok((await cells('filled').first().getAttribute('class')).includes('p-variant-filled'));
        assert.ok((await cells('invalid').first().getAttribute('class')).includes('p-invalid'));
        assert.ok(!((await cells('unstyled').first().getAttribute('class')) ?? '').includes('p-inputtext'));
        assert.equal(await cells('normal').first().getAttribute('data-cell'), 'yes');
        await paint('variants-rest');
    });
    await test('real Tab, directional movement, digit advance, invalid key and Backspace', async () => {
        await page.locator('#before').focus();
        await page.keyboard.press('Tab');
        assert.ok(
            await cells('normal')
                .first()
                .evaluate((e) => e === document.activeElement)
        );
        await page.keyboard.press('1');
        await page.keyboard.press('2');
        assert.equal(await emitted('normal'), '12');
        await paint('editing-key-focus');
        await page.keyboard.press('ArrowLeft');
        assert.ok(
            await cells('normal')
                .nth(1)
                .evaluate((e) => e === document.activeElement)
        );
        await page.keyboard.press('a');
        assert.equal(await emitted('normal'), '12');
        await page.keyboard.press('Backspace');
        assert.equal(await emitted('normal'), '1');
    });
    await test('masked digits and read-only input do not change', async () => {
        assert.deepEqual(await values('mask'), ['5', '2', '7', '9', '1', '8']);
        const initialCount = await count('readonly');
        await cells('readonly').first().focus();
        await page.keyboard.press('3');
        await page.keyboard.press('Delete');
        assert.deepEqual(await values('readonly'), ['1', '7', '8', '2']);
        assert.equal(await count('readonly'), initialCount);
        await cells('mask').first().focus();
        await paint('masked-focus');
    });
    await test('hover input and custom template; user focus on invalid field', async () => {
        await cells('filled').first().hover();
        await paint('filled-hover');
        await cells('invalid').first().focus();
        await paint('invalid-focus');
        await cells('custom').first().focus();
        await page.keyboard.press('Z');
        assert.equal(await cells('custom').first().inputValue(), 'Z');
        await paint('template-focus');
    });

    await test('browser paste, leading zeroes, length, disabled and read-only protections', async () => {
        const pasteInto = (field, value) =>
            field.evaluate((el, text) => {
                const data = new DataTransfer();
                data.setData('text/plain', text);
                el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }));
            }, value);
        await cells('mask').first().focus();
        const before = await count('mask');
        await pasteInto(cells('mask').first(), '00456789');
        assert.deepEqual(await values('mask'), ['0', '0', '4', '5', '6', '7']);
        assert.equal(await emitted('mask'), '004567');
        assert.equal(await count('mask'), before + 1);
        await pasteInto(cells('mask').first(), '00A567');
        assert.equal(await count('mask'), before + 1);
        assert.equal(await emitted('mask'), '004567');
        const disabledCount = await count('disabled');
        const readonlyCount = await count('readonly');
        await pasteInto(cells('disabled').first(), '9999');
        await pasteInto(cells('readonly').first(), '9999');
        assert.deepEqual(await values('disabled'), ['5', '6', '7', '8']);
        assert.deepEqual(await values('readonly'), ['1', '7', '8', '2']);
        assert.equal(await count('disabled'), disabledCount);
        assert.equal(await count('readonly'), readonlyCount);
        await cells('filled').first().focus();
        await pasteInto(cells('filled').first(), 'Ab!0-extra');
        assert.equal(await emitted('filled'), 'Ab!0');
        assert.deepEqual(await values('filled'), ['A', 'b', '!', '0']);
        assert.equal(await cells('mask').last().getAttribute('data-index'), '5');
        assert.ok(await cells('mask').last().getAttribute('aria-label'));
        await paint('clipboard');
    });

    assert.deepEqual(errors, []);
    return { checks, failures, frames };
}
const results = await runPackedAuraBrowser({ fixture, verify, name: 'inputotp-states', useInstalledPackage: true, pageOptions: { viewport: { width: 1000, height: 720 } } });
process.exitCode = results.some((x) => x.failures.length) ? 1 : 0;
