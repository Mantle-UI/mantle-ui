/* Packed visual regression checks for value entry, masking and password feedback. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_ENTRY_SHOT_DIR || (await mkdtemp(path.join(os.tmpdir(), 'mantle-entry-visual-')));
await mkdir(outputDir, { recursive: true });

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { InputNumber } from '@mantle-ui/react/inputnumber';",
    "import { InputMask } from '@mantle-ui/react/inputmask';",
    "import { InputOtp } from '@mantle-ui/react/inputotp';",
    "import { Password } from '@mantle-ui/react/password';",
    'IMPORT_PRESET',
    "const row = (label, Control, config) => h('label', null, h('span', null, label), h(Control, config));",
    "const pane = (id, label, kids) => h('section', { id }, h('h2', null, label), ...kids);",
    'function Scene() {',
    " const [number, setNumber] = useState(2), [mask, setMask] = useState(''), [otp, setOtp] = useState(''), [password, setPassword] = useState(''), [passwordDisabled, setPasswordDisabled] = useState(false);",
    " return h('div', { id: 'value-entry' }, h('style', null, '#value-entry{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;padding:20px;max-width:970px;background:var(--shot-bg,#f7f7f8);color:var(--shot-color,#222);font:14px var(--shot-font,Arial)}#value-entry section{background:var(--shot-panel,#fff);padding:16px;min-height:224px}#value-entry label{display:flex;align-items:center;gap:12px;margin:12px 0}#value-entry label>span:first-child{width:80px}#value-entry h2{margin:0 0 15px}#value-entry output{display:block;color:inherit}'),",
    "   pane('number', 'InputNumber', [row('Stepped',InputNumber,{value:number,min:0,max:4,step:2,showButtons:true,locale:'en-US',onValueChange:e=>setNumber(e.value),inputId:'numeric'}),row('Invalid',InputNumber,{value:3,invalid:true,inputId:'numeric-invalid'}),row('Disabled',InputNumber,{value:1,showButtons:true,disabled:true,inputId:'numeric-disabled'}),row('Read-only',InputNumber,{value:3,showButtons:true,readOnly:true,inputId:'numeric-readonly'}),h('output',null,String(number))]),",
    "   pane('mask', 'InputMask', [row('Phone',InputMask,{value:mask,unmask:true,mask:'(999) 999-9999',onChange:e=>setMask(e.value || ''),id:'phone'}),row('Invalid',InputMask,{value:'1234',mask:'9999',invalid:true,id:'phone-invalid'}),row('Disabled',InputMask,{value:'1234',mask:'9999',disabled:true,id:'phone-disabled'}),row('Read-only',InputMask,{value:'1234',mask:'9999',readOnly:true,id:'phone-readonly'}),h('output',null,mask)]),",
    "   pane('otp', 'InputOtp', [row('Code',InputOtp,{value:otp,length:4,integerOnly:true,onChange:e=>setOtp(e.value || ''),pt:{root:{id:'otp-edit'}}}),row('Masked',InputOtp,{value:'4321',length:4,mask:true,pt:{root:{id:'otp-mask'}}}),row('Invalid',InputOtp,{value:'1234',length:4,invalid:true,pt:{root:{id:'otp-invalid'}}}),row('Disabled',InputOtp,{value:'1234',length:4,disabled:true,pt:{root:{id:'otp-disabled'}}}),row('Read-only',InputOtp,{value:'1234',length:4,readOnly:true,pt:{root:{id:'otp-readonly'}}}),row('Typed prop',InputOtp,{value:'1234',length:4,readonly:true,pt:{root:{id:'otp-typed-readonly'}}}),h('output',null,otp)]),",
    "   pane('password', 'Password', [row('Password',Password,{value:password,disabled:passwordDisabled,toggleMask:true,feedback:true,promptLabel:'Enter a password',weakLabel:'Weak password',strongLabel:'Strong password',onChange:e=>setPassword(e.target.value),inputId:'secret'}),row('Invalid',Password,{value:'short',invalid:true,feedback:false,inputId:'secret-invalid'}),row('Disabled',Password,{value:'disabled-value',toggleMask:true,disabled:true,feedback:false,inputId:'secret-disabled'}),row('Read-only',Password,{value:'read-only-value',readOnly:true,feedback:false,inputId:'secret-readonly'}),h('button',{id:'disable-secret',onClick:()=>setPasswordDisabled(value=>!value)},'Toggle disabled')]));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        errors = [],
        shots = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 1050, height: 900 });
    await page.goto(url);
    await page.locator('#value-entry').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#numeric')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async () => {
        const source = getComputedStyle(document.querySelector('#numeric'));
        const root = document.querySelector('#value-entry');
        for (const [name, token] of Object.entries({ bg: 'surface-ground', panel: 'surface-card', color: 'text-color', font: 'typography-font-family' })) {
            root.style.setProperty('--shot-' + name, source.getPropertyValue('--mantle-' + token).trim());
        }
        await document.fonts.ready;
    });
    const run = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (error) {
            failures.push({ name, error: error.message });
        }
    };
    const snap = async (key, selector = '#value-entry') => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = path.join(outputDir, [theme, mode, scheme, key].join('-') + '.png');
        const options = { path: file, caret: 'hide', animations: 'disabled' };
        const bytes = selector ? await page.locator(selector).screenshot(options) : await page.screenshot(options);
        shots[key] = { file, sha: createHash('sha256').update(bytes).digest('hex') };
    };
    const paste = async (loc, text) => {
        await loc.focus();
        await page.evaluate((value) => navigator.clipboard.writeText(value), text);
        await loc.press('Control+V');
    };
    const value = (selector) => page.locator(selector).inputValue();
    const exactly = (selector, expected) => page.waitForFunction(([sel, val]) => document.querySelector(sel)?.value === val, [selector, expected]);
    const cell = (index) => page.locator('#otp-edit input').nth(index);
    await snap('default-invalid-disabled-readonly');
    await run('numeric-step-paste-bounds', async () => {
        const input = page.locator('#numeric');
        await input.press('ArrowUp');
        await exactly('#numeric', '4');
        await input.press('ArrowUp');
        assert.equal(await value('#numeric'), '4');
        await snap('numeric-keyboard-focus-boundary', '#number');
        await input.press('ArrowDown');
        await exactly('#numeric', '2');
        await input.press('Control+A');
        await paste(input, '3');
        await exactly('#numeric', '3');
        await input.press('Tab');
        await page.waitForFunction(() => document.querySelector('#number output').textContent === '3');
        await snap('numeric-pasted', '#number');
    });
    await run('numeric-disabled-readonly', async () => {
        assert.ok(await page.locator('#numeric-disabled').isDisabled());
        assert.ok(!(await page.locator('#numeric-readonly').isEditable()));
        await page.locator('#numeric-readonly').press('ArrowUp');
        assert.equal(await value('#numeric-readonly'), '3');
    });
    await run('mask-keyboard-formatted-value', async () => {
        const input = page.locator('#phone');
        await input.pressSequentially('a4155550123');
        await exactly('#phone', '(415) 555-0123');
        await page.locator('#number h2').click();
        await page.waitForFunction(() => document.querySelector('#mask output').textContent === '4155550123');
        await snap('mask-complete', '#mask');
    });
    await run('mask-native-paste', async () => {
        const input = page.locator('#phone');
        await input.click();
        await input.press('Control+A');
        await paste(input, '2125550199');
        await exactly('#phone', '(212) 555-0199');
        await input.press('Tab');
        await page.waitForFunction(() => document.querySelector('#mask output').textContent === '2125550199');
        await snap('mask-pasted', '#mask');
    });
    await run('mask-disabled-readonly', async () => {
        assert.ok(await page.locator('#phone-disabled').isDisabled());
        assert.ok(!(await page.locator('#phone-readonly').isEditable()));
        await page.locator('#phone-readonly').press('8');
        assert.equal(await value('#phone-readonly'), '1234');
    });
    await run('otp-keyboard-focus-integer-mask', async () => {
        await cell(0).press('x');
        assert.equal(await cell(0).inputValue(), '');
        await cell(0).press('4');
        await page.waitForFunction(() => document.activeElement?.dataset.index === '1');
        await page.keyboard.press('2');
        await page.keyboard.press('ArrowLeft');
        assert.ok(await cell(1).evaluate((element) => element === document.activeElement));
        assert.deepEqual(await page.locator('#otp-mask input').evaluateAll((els) => els.map((e) => e.type)), ['password', 'password', 'password', 'password']);
        await snap('otp-keyboard-focus', '#otp');
    });
    await run('otp-native-paste-and-backspace', async () => {
        await paste(cell(0), '7896');
        await page.waitForFunction(() => document.querySelector('#otp output').textContent === '7896');
        assert.deepEqual(await page.locator('#otp-edit input').evaluateAll((els) => els.map((e) => e.value)), ['7', '8', '9', '6']);
        await snap('otp-pasted', '#otp');
        await cell(3).selectText();
        await page.keyboard.press('Backspace');
        await page.waitForFunction(() => document.querySelectorAll('#otp-edit input')[3].value === '');
        assert.ok(await cell(2).evaluate((element) => element === document.activeElement));
    });
    await run('otp-delete-targeted-cell', async () => {
        await paste(cell(0), '7896');
        await page.waitForFunction(() => document.querySelector('#otp output').textContent === '7896');
        await cell(2).press('Delete');
        await snap('otp-targeted-delete', '#otp');
        assert.equal(await page.locator('#otp output').textContent(), '786', 'Delete in digit 3 must remove digit 3, not digit 1');
    });
    await run('otp-disabled-and-react-readonly', async () => {
        assert.equal(await page.locator('#otp-disabled input').count(), 4);
        assert.equal(await page.locator('#otp-readonly input').count(), 4);
        for (const input of await page.locator('#otp-disabled input').all()) assert.ok(await input.isDisabled());
        for (const input of await page.locator('#otp-readonly input').all()) assert.ok(!(await input.isEditable()));
    });
    await run('otp-public-typed-readonly', async () => {
        assert.equal(await page.locator('#otp-typed-readonly input').count(), 4);
        for (const input of await page.locator('#otp-typed-readonly input').all()) assert.ok(!(await input.isEditable()), 'documented readonly prop must protect each OTP input');
    });
    await run('password-feedback-and-escape', async () => {
        const input = page.locator('#secret');
        await input.pressSequentially('abc');
        await page.getByText('Weak password', { exact: true }).waitFor();
        await snap('password-weak', null);
        await input.pressSequentially('D42!aZ');
        await page.getByText('Strong password', { exact: true }).waitFor();
        await snap('password-strong', null);
        await input.press('Escape');
        await page.getByText('Strong password', { exact: true }).waitFor({ state: 'hidden' });
    });
    await run('password-keyboard-visibility', async () => {
        const input = page.locator('#secret');
        await input.press('Tab');
        let toggle = page.locator('#password label').first().getByRole('switch');
        assert.ok(await toggle.evaluate((element) => element === document.activeElement));
        await page.keyboard.press('Enter');
        assert.equal(await input.getAttribute('type'), 'text');
        await snap('password-revealed', '#password');
        toggle = page.locator('#password label').first().getByRole('switch');
        await toggle.press('Space');
        assert.equal(await input.getAttribute('type'), 'password');
    });
    await run('password-disabled-readonly', async () => {
        const input = page.locator('#secret-disabled');
        assert.ok(await input.isDisabled());
        assert.ok(!(await page.locator('#secret-readonly').isEditable()));
        const toggle = page.locator('#password label').nth(2).getByRole('switch');
        if (await toggle.count()) await toggle.press('Enter');
        await snap('password-disabled-visibility-attempt', '#password');
        assert.equal(await input.getAttribute('type'), 'password', 'disabled password must stay masked');
    });
    await run('password-disabled-pointer', async () => {
        const input = page.locator('#secret-disabled');
        const toggle = page.locator('#password label').nth(2).getByRole('switch');
        if ((await input.getAttribute('type')) === 'text') await toggle.press('Enter');
        const box = (await toggle.count()) ? await toggle.boundingBox() : null;
        if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await snap('password-disabled-pointer-attempt', '#password');
        assert.equal(await input.getAttribute('type'), 'password', 'click must not unmask a disabled password');
    });
    await run('password-disable-after-reveal', async () => {
        const input = page.locator('#secret');
        const toggle = page.locator('#password label').first().getByRole('switch');
        await toggle.click();
        assert.equal(await input.getAttribute('type'), 'text');
        await page.locator('#disable-secret').click();
        assert.ok(await input.isDisabled());
        await snap('password-disabled-from-revealed', '#password');
        assert.equal(await input.getAttribute('type'), 'password', 'disabling a revealed password must remask it');
        await page.locator('#disable-secret').click();
        assert.equal(await input.getAttribute('type'), 'password', 're-enabling should not restore old reveal state');
    });
    return { mode, scheme, checks, failures, errors, shots };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'value-entry-visual', useInstalledPackage: true });
const pairs = report
    .filter((entry) => entry.mode === 'static')
    .flatMap((entry) => {
        const runtime = report.find((other) => other.mode === 'runtime' && other.theme === entry.theme && other.scheme === entry.scheme);
        return Object.entries(entry.shots).map(([state, shot]) => ({ theme: entry.theme, scheme: entry.scheme, state, identical: shot.sha === runtime?.shots[state]?.sha }));
    });
const summary = {
    runs: report.length,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    failures: report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure }))),
    errors: report.flatMap(({ theme, mode, scheme, errors }) => errors.map((error) => ({ theme, mode, scheme, error }))),
    screenshots: report.reduce((total, row) => total + Object.keys(row.shots).length, 0),
    pairs
};
await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pairs: pairs.length, identical: pairs.filter((pair) => pair.identical).length, outputDir }));
assert.equal(summary.failures.length, 0);
assert.equal(summary.errors.length, 0);
