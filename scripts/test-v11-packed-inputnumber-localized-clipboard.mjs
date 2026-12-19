import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const directory = process.env.MANTLE_TEST_SCREENSHOTS;
await mkdir(directory, { recursive: true });
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputNumber} from '@mantle-ui/react/inputnumber';
IMPORT_PRESET
const shim=document.createElement('style');shim.textContent='body{margin:0;color:#253140;background:#ecf0f3;font:16px system-ui}.scene{padding:18px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.sample{min-width:0;padding:12px;background:#fff}.sample label{display:block;font-weight:650;margin-bottom:8px}.sample input{width:min(100%,240px)}.sample output{display:block;margin-top:8px;font:13px monospace} .native{display:flex;gap:12px;align-items:center;margin-bottom:12px}.native textarea{height:30px;width:210px}';document.head.append(shim);
const samples=[['en-IN','INR','code'],['de-DE','EUR','symbol'],['fr-FR','EUR','symbol'],['ar-EG','EGP','symbol'],['fa-IR','IRR','symbol'],['sv-SE','SEK','symbol'],['ja-JP','JPY','symbol'],['en-US','USD','symbol']];
window.samples=samples;
window.clipboardEvents=[];
document.addEventListener('paste',(e)=>window.clipboardEvents.push({kind:'paste',target:e.target.id,trusted:e.isTrusted,value:e.clipboardData.getData('text/plain')}),{capture:true});
for(const event of ['copy','cut']){document.addEventListener(event,(e)=>window.clipboardEvents.push({kind:event,target:e.target.id,trusted:e.isTrusted}),{capture:true});}
function Sample({loc,currency,currencyDisplay}) {
 const start=loc==='ja-JP'||loc==='fa-IR'?12345678:12345678.9;
 const [value,setValue]=useState(start), [edits,setEdits]=useState([]);
 return h('section',{className:'sample',id:'case-'+loc},
  h('label',{htmlFor:'in-'+loc},loc+' '+currency),
  h(InputNumber,{inputId:'in-'+loc,value,showButtons:true,mode:'currency',locale:loc,currency,currencyDisplay,onValueChange:e=>{setValue(e.value);setEdits(old=>[...old,{value:e.value,event:e.originalEvent?.type??null}]);}}),
  h('output',null,JSON.stringify({value,edits})));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h('main',{className:'scene'},
 h('h1',null,'Localized amount and clipboard'),
 h('div',{className:'native'},h('label',{htmlFor:'copy-from'},'Copy fixture only'),h('textarea',{id:'copy-from'}),h('label',{htmlFor:'copy-to'},'Paste result'),h('textarea',{id:'copy-to'}),h('button',{id:'outside',type:'button'},'Commit')),
 h('div',{className:'grid'},...samples.map(([loc,currency,currencyDisplay])=>h(Sample,{key:loc,loc,currency,currencyDisplay}))))));
`;
async function verify(page, url, mode, scheme, theme) {
    const checks = [],
        findings = [],
        captures = [],
        pageErrors = [],
        results = {};
    page.on('pageerror', (e) => pageErrors.push(e.message));
    const check = async (label, fn) => {
        try {
            await fn();
            checks.push(label);
        } catch (e) {
            findings.push({ label, message: e.message });
        }
    };
    const capture = async (label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        await page.screenshot({ path: join(directory, file), scale: 'css', animations: 'disabled' });
        captures.push(file);
    };
    const source = page.locator('#copy-from'),
        sink = page.locator('#copy-to'),
        outside = page.locator('#outside');
    const shortcuts = async (locator, combination) => {
        await locator.focus();
        await page.keyboard.press('Control+a');
        await page.keyboard.press(combination);
    };
    const get = (format) => page.evaluate(({ n, loc, currency, currencyDisplay }) => new Intl.NumberFormat(loc, { style: 'currency', currency, currencyDisplay }).format(n), format);
    const events = () => page.evaluate(() => window.clipboardEvents);
    await page.goto(url);
    await page.locator('#in-en-IN').waitFor();
    const cases = await page.evaluate(() => window.samples);
    await capture('initial-mixed-grouping');
    for (const [loc, currency, currencyDisplay] of cases) {
        const n = loc === 'ja-JP' || loc === 'fa-IR' ? -9876543 : -9876543.21;
        const start = loc === 'ja-JP' || loc === 'fa-IR' ? 12345678 : 12345678.9;
        const input = page.locator('#in-' + loc),
            output = page.locator('#case-' + loc + ' output');
        const peek = async () => JSON.parse(await output.textContent());
        const expected = await get({ n, loc, currency, currencyDisplay });
        const first = await get({ n: start, loc, currency, currencyDisplay });
        const result = (results[loc] = { before: await input.inputValue(), expected, initialExpected: first, clipboardTarget: n });
        await check(loc + ' formatting follows Intl and grouped input is not clipped', async () => {
            assert.equal(result.before, first);
            assert.equal((await peek()).value, start);
            const fit = await input.evaluate((el) => {
                const c = document.createElement('canvas').getContext('2d');
                const s = getComputedStyle(el);
                c.font = s.font;
                return [c.measureText(el.value).width, el.clientWidth - parseFloat(s.paddingRight) - parseFloat(s.paddingLeft)];
            });
            assert.ok(fit[0] < fit[1], JSON.stringify(fit));
        });
        const startEvents = (await events()).length;
        await check(loc + ' shortcut dispatches trusted native Chrome copy and paste with exact Intl string', async () => {
            await source.fill(expected);
            await shortcuts(source, 'Control+c');
            await shortcuts(input, 'Control+v');
            const actual = (await events()).slice(startEvents);
            result.native = actual;
            assert.deepEqual(actual, [
                { kind: 'copy', target: 'copy-from', trusted: true },
                { kind: 'paste', target: 'in-' + loc, trusted: true, value: expected }
            ]);
        });
        await check(loc + ' localized negative currency paste commits numeric model and matching display', async () => {
            await outside.click();
            result.after = await input.inputValue();
            result.model = await peek();
            assert.equal(result.model.value, n, JSON.stringify({ display: result.after, model: result.model }));
            assert.equal(result.after, expected);
        });
    }

    const ar = page.locator('#in-ar-EG');
    const arOutput = page.locator('#case-ar-EG output');
    const arValue = async () => JSON.parse(await arOutput.textContent()).value;
    const arFormat = (n) => get({ n, loc: 'ar-EG', currency: 'EGP', currencyDisplay: 'symbol' });
    const pasteAr = async (text) => {
        const prior = (await events()).length;
        await source.fill(text);
        await shortcuts(source, 'Control+c');
        await shortcuts(ar, 'Control+v');
        assert.deepEqual((await events()).slice(prior), [
            { kind: 'copy', target: 'copy-from', trusted: true },
            { kind: 'paste', target: 'in-ar-EG', trusted: true, value: text }
        ]);
        await outside.click();
    };
    await check('ordinary ar-EG positive currency round-trip', async () => {
        const text = await arFormat(1765432.98);
        await pasteAr(text);
        assert.equal(await arValue(), 1765432.98);
        assert.equal(await ar.inputValue(), text);
    });
    await check('ar-EG negative with optional direction marks removed round-trips', async () => {
        const text = await arFormat(-23456.78);
        await pasteAr(text.replace(/\p{Bidi_Control}/gu, ''));
        assert.equal(await arValue(), -23456.78);
        assert.equal(await ar.inputValue(), text);
    });
    await check('ar-EG negative with extra pasted direction marks remains valid', async () => {
        const text = await arFormat(-45678.91);
        await pasteAr('\u200e' + text + '\u2069');
        assert.equal(await arValue(), -45678.91);
        assert.equal(await ar.inputValue(), text);
    });
    await check('ar-EG ignores letters even when wrapped in direction marks', async () => {
        const text = await arFormat(-45678.91);
        await pasteAr('\u200f' + text + 'x');
        assert.equal(await arValue(), -45678.91);
        assert.equal(await ar.inputValue(), text);
    });
    // Test outbound clipboard and cut from a locale that successfully accepted the incoming amount.
    const euros = page.locator('#in-de-DE');
    await check('Ctrl+C from InputNumber then Ctrl+V into a native textarea round-trips the localized string', async () => {
        const text = await euros.inputValue();
        await sink.fill('');
        const start = (await events()).length;
        await shortcuts(euros, 'Control+c');
        await shortcuts(sink, 'Control+v');
        assert.equal(await sink.inputValue(), text);
        assert.deepEqual((await events()).slice(start), [
            { kind: 'copy', target: 'in-de-DE', trusted: true },
            { kind: 'paste', target: 'copy-to', trusted: true, value: text }
        ]);
    });
    await capture('negative-currency-results');
    await check('Ctrl+X copies and cuts, commits null, then pasted text restores the German amount', async () => {
        const text = await euros.inputValue();
        await shortcuts(euros, 'Control+x');
        await outside.click();
        const read = async () => JSON.parse(await page.locator('#case-de-DE output').textContent());
        assert.equal((await read()).value, null);
        assert.equal(await euros.inputValue(), '');
        await sink.fill('');
        await shortcuts(sink, 'Control+v');
        assert.equal(await sink.inputValue(), text);
        await shortcuts(euros, 'Control+v');
        await outside.click();
        assert.equal((await read()).value, -9876543.21);
    });
    await check('no page errors', async () => assert.deepEqual(pageErrors, []));
    return { observations: { checks, results }, findings, captures };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'inputnumber-locales-shortcuts', pageOptions: { viewport: { width: 950, height: 970 } } });
if (report.some((r) => r.findings.length)) process.exitCode = 1;
