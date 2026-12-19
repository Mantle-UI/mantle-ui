/* Exact consumer audit of native Password, meter, reveal, portal and form states. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useState, useRef } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Password } from '@mantle-ui/react/password';",
    "import { InputText } from '@mantle-ui/react/inputtext';",
    'IMPORT_PRESET',
    'const theme = PRESET, useDt = Boolean(theme), old = HISTORICAL_CSS;',
    'const counters = window.counts = {show:0, hide:0, blur:0, focus:0, changes:0, input:0, submit:[]};',
    "const css = document.createElement('style');",
    "css.textContent = 'body{margin:0}#canvas{box-sizing:border-box;width:920px;min-height:940px;padding:24px;background:var(--mantle-content-background,var(--surface-ground,#fff));color:var(--mantle-text-color,var(--text-color,#222));font:14px system-ui}.row{display:flex;align-items:flex-start;gap:14px;margin-bottom:12px}.row>label{display:grid;justify-items:start;gap:4px;min-width:255px}.case{margin-top:210px};';",
    'document.head.append(css);',
    "const panelTokens = {background:'#e7f2eb',color:'#173628',padding:'13px'};",
    "const labels = {promptLabel:'Enter a password',weakLabel:'Low strength',mediumLabel:'Medium strength',strongLabel:'High strength'};",
    'function App(){',
    "  const [value,set] = useState(''), [disabled,disable] = useState(false), [rtl,setRtl] = useState(false), [regex,changeRegex]=useState(false), [testValue,setTestValue]=useState('');",
    '  const mainRef = useRef(null), nativeRef = useRef(null);',
    '  window.refs = {mainRef,nativeRef};',
    "  const row = (id,name,props) => h('label',{htmlFor:id},name,h(Password,{inputId:id,...props}));",
    "  const note = (text,id) => h('span',{id},text);",
    "  const panelCss = !old && !useDt ? {'--mantle-password-panel-background':panelTokens.background,'--mantle-password-panel-color':panelTokens.color,'--mantle-password-panel-padding':panelTokens.padding} : {};",
    '  const authorDt = useDt ? {dt:{panel:panelTokens}} : {};',
    "  return h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false}},h('main',{id:'canvas',dir:rtl?'rtl':'ltr'},",
    "    h('button',{id:'before',type:'button'},'Before field'),",
    "    h('form',{id:'test-form',onSubmit:e=>{e.preventDefault();counters.submit.push([...new FormData(e.target)].map(([key,v])=>[key,v.length]));}},",
    "      h('div',{className:'row'},row('primary','Password',{...labels,ref:mainRef,inputRef:nativeRef,value,onChange:e=>{counters.changes++;set(e.target.value);},onInput:()=>counters.input++,onFocus:()=>counters.focus++,onBlur:()=>counters.blur++,onShow:()=>counters.show++,onHide:()=>counters.hide++ ,disabled,toggleMask:true,name:'credential',autoComplete:'new-password','aria-describedby':'primary-help',pt:{root:{'data-password-owner':'primary'},input:{'data-password-native':'primary'},showIcon:{'data-password-mask':'show'},hideIcon:{'data-password-mask':'hide'},panel:{'data-password-feedback':'primary'},meter:{'data-password-meter':'track'},meterLabel:{'data-password-meter':'fill'},info:{'data-password-current':'primary'}}}),",
    "        row('disabled','Disabled',{value:'Disabled demo',disabled:true,feedback:false,toggleMask:true,name:'excluded',autoComplete:'off'}),",
    "        row('readonly','Read-only',{value:'Read only demo',readOnly:true,feedback:false,toggleMask:true,name:'readonly',autoComplete:'current-password'})),",
    "      note('Synthetic test only','primary-help'), h('button',{id:'submit',type:'submit'},'Submit'),",
    "      h('button',{id:'disable',type:'button',onClick:()=>disable(!disabled)},'Toggle disabled'), h('button',{id:'rtl',type:'button',onClick:()=>setRtl(!rtl)},'Toggle RTL')),",
    "    h('section',{style:{marginTop:'210px'}},h('div',{className:'row'},",
    "      row('invalid','Invalid',{defaultValue:'bad',invalid:true,feedback:false,variant:'filled'}),",
    "      row('no-meter','No strength feedback',{feedback:false,toggleMask:true,showIcon:({iconProps})=>h('span',{...iconProps,style:{display:'inline-block',width:'16px',height:'16px'}},'?'),hideIcon:({iconProps})=>h('span',{...iconProps,style:{display:'inline-block',width:'16px',height:'16px'}},'!')}),",
    "      row('styled','Author / custom',{...authorDt,style:panelCss,appendTo:'self',toggleMask:true,autoComplete:'off',defaultValue:'starter',header:props=>note(props.inputId,'head'),content:note('Custom body','body-template'),footer:note('Custom footer','foot'),panelClassName:'author-panel',panelStyle:{borderRadius:'17px'},icon:options=>h('button',{id:'custom-icon',type:'button',onClick:options.onClick},'Custom reveal')})),",
    "      h('div',{className:'row'},row('bare','Unstyled',{unstyled:true,feedback:false,toggleMask:true}),",
    "        row('threshold','Uncontrolled regex',{...labels,defaultValue:'',mediumRegex:regex?'^M$':'^mid$',strongRegex:regex?'^S$':'^strong$',pt:{panel:{'data-password-feedback':'threshold'}}}),",
    "        h('label',null,'Standalone text',h(InputText,{id:'comparison-input',size:'small',variant:'filled'}))),",
    "      h('button',{id:'regex',type:'button',onClick:()=>changeRegex(!regex)},'Change regex'), row('custom-threshold','Controlled regex',{...labels,value:testValue,onChange:e=>setTestValue(e.target.value),mediumRegex:regex?'^M$':'^mid$',strongRegex:regex?'^S$':'^strong$',pt:{panel:{'data-password-feedback':'controlled-threshold'}}}),",
    "      row('plain','Initial value with feedback',{...labels,value:'Initial19',readOnly:true,pt:{panel:{'data-password-feedback':'initial'}}}),",
    "      h('label',{id:'id-only-label',htmlFor:'id-only'},'ID-only label',h(Password,{id:'id-only',feedback:false})))));",
    '}',
    "createRoot(document.getElementById('app')).render(h(App));"
].join('\n');

const consumer = process.env.MANTLE_TEST_VITE_FROM;
const executable = process.env.MANTLE_TEST_BROWSER;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(consumer && executable && screenshots && process.argv[2]);
assert.match(executable, /[/\\]chrome\.exe$/i);
assert.ok(existsSync(executable));
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE ?? 'chromium', 'chromium');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
const load = createRequire(join(consumer, 'package.json'));

assert.equal(load('react/package.json').version, '19.3.1');
assert.equal(load('react-dom/package.json').version, '19.3.1');
await mkdir(screenshots, { recursive: true });

const appCanvases = new Map();
const result = await runPackedAuraBrowser({
    fixture: fixture.replace('HISTORICAL_CSS', String(historical)),
    useInstalledPackage: !historical,
    name: 'password-contexts',
    v10CssPath: process.env.MANTLE_TEST_PASSWORD_OLD_CSS || 'resources/themes/aura-light-emerald/theme.css',
    pageOptions: { viewport: { width: 950, height: 980 } },
    async verify(page, url, mode, scheme, theme) {
        const description = [theme, scheme, mode].join('-');
        const states = {};
        const findings = {};
        const errors = [];
        const record = (key, value) => (findings[key] = value);
        page.on('pageerror', (error) => errors.push(String(error)));
        await page.goto(url);
        const field = page.locator('#primary');
        const panel = page.locator('[data-password-feedback="primary"]');
        const owner = page.locator('[data-password-owner="primary"]');
        const inside = (id) => page.locator('#' + id).locator('..');
        const mask = () => owner.getByRole('switch');
        await field.waitFor();
        await page.evaluate(() => document.fonts.ready);

        // Classic CSS is global; a runtime theme scopes tokens to Mantle widgets.
        // Match the surrounding app canvas and UA controls without changing Password token values.
        const hostKey = [theme, scheme].join('/');
        if (mode === 'static') {
            appCanvases.set(
                hostKey,
                await page.evaluate(() => {
                    const canvas = getComputedStyle(document.getElementById('canvas'));
                    return { backgroundColor: canvas.backgroundColor, color: canvas.color, colorScheme: getComputedStyle(document.documentElement).colorScheme };
                })
            );
        } else if (mode === 'runtime') {
            const host = appCanvases.get(hostKey);
            assert.ok(host, 'Classic comparison app canvas must be recorded before runtime');
            await page.evaluate((host) => {
                document.documentElement.style.colorScheme = host.colorScheme;
                const canvas = document.getElementById('canvas');
                canvas.style.backgroundColor = host.backgroundColor;
                canvas.style.color = host.color;
            }, host);
        }

        const sample = (selectors) =>
            page.evaluate((targets) => {
                const props = ['backgroundColor', 'color', 'border', 'borderRadius', 'boxShadow', 'outline', 'padding', 'opacity', 'fontSize', 'fontFamily', 'direction', 'width', 'height', 'justifyContent', 'fill'];
                return Object.fromEntries(
                    targets.map((selector) => {
                        const el = document.querySelector(selector);
                        if (!el) {
                            return [selector, null];
                        }
                        const c = getComputedStyle(el),
                            r = el.getBoundingClientRect();
                        const pick = (n) => Math.round(n * 64) / 64;
                        return [selector, { paint: props.map((p) => c[p]), box: [r.x, r.y, r.width, r.height].map(pick), type: el.getAttribute('type') }];
                    })
                );
            }, selectors);
        const capture = async (label, selectors, clip) => {
            states[label] = await sample(selectors);
            await page.screenshot({ path: join(screenshots, description + '-' + label + '.png'), clip, animations: 'disabled' });
        };
        const top = { x: 10, y: 10, width: 900, height: 340 };
        const bottom = { x: 10, y: 348, width: 900, height: 540 };
        const meter = ['#primary', '[data-password-mask]', '[data-password-feedback="primary"]', '[data-password-meter="track"]', '[data-password-meter="fill"]', '[data-password-current="primary"]'];

        assert.equal(await field.getAttribute('type'), 'password');
        assert.equal(await field.getAttribute('autocomplete'), 'new-password');
        assert.equal(await field.getAttribute('aria-describedby'), 'primary-help');
        assert.equal(await field.getAttribute('data-password-native'), 'primary');
        assert.equal(await field.getAttribute('data-mantle-standalone-inputtext'), null);
        if (!historical) {
            record('comparisonStandaloneMarkerPresent', (await page.locator('#comparison-input').getAttribute('data-mantle-standalone-inputtext')) !== null);
        }
        assert.equal(await page.locator('#bare').getAttribute('data-mantle-standalone-inputtext'), null);
        assert.equal(await page.locator('#bare').evaluate((el) => el.classList.contains('p-inputtext')), false);
        assert.equal(await page.locator('#disabled').isDisabled(), true);
        assert.equal(await page.locator('#readonly').getAttribute('readonly'), '');
        assert.equal(await page.locator('#readonly').getAttribute('autocomplete'), 'current-password');
        await capture('rest', [...meter, '#disabled', '#readonly', '#invalid', '#no-meter', '#bare'], top);

        await page.locator('#before').focus();
        await page.keyboard.press('Tab');
        assert.equal(await field.evaluate((el) => el === document.activeElement), true);
        await panel.getByText('Enter a password', { exact: true }).waitFor();
        assert.equal(await panel.evaluate((el) => el.parentElement === document.body), true);
        await capture('keyboard-prompt', meter, top);

        for (const [value, label, strength, ratio] of [
            ['short', 'Low strength', 'weak', '33.33%'],
            ['apples9', 'Medium strength', 'medium', '66.66%'],
            ['GoodInput19', 'High strength', 'strong', '100%']
        ]) {
            await field.fill(value);
            await panel.getByText(label, { exact: true }).waitFor();
            const fill = panel.locator('[data-password-meter="fill"]');
            assert.ok(await fill.evaluate((el, cls) => el.classList.contains(cls), strength));
            assert.equal(await fill.evaluate((el) => el.style.width), ratio);
            await capture(strength, meter, top);
        }
        record('strengthLiveAnnounced', await panel.locator('[data-password-current="primary"]').evaluate((el) => !!el.closest('[aria-live],[role="status"],[role="alert"]')));
        await field.press('Escape');
        await panel.waitFor({ state: 'hidden' });
        assert.equal(await field.evaluate((el) => el === document.activeElement), true);

        await mask().click();
        assert.equal(await field.getAttribute('type'), 'text');
        assert.equal(await field.inputValue(), 'GoodInput19');
        assert.notEqual(await mask().getAttribute('data-password-mask'), 'show');
        await capture('revealed', meter, top);
        await mask().press('Space');
        assert.equal(await field.getAttribute('type'), 'password');
        record('focusAfterKeyboardToggle', await mask().evaluate((el) => el === document.activeElement));
        await mask().press('Enter');
        assert.equal(await field.getAttribute('type'), 'text');
        assert.equal(await page.evaluate(() => window.counts.submit.length), 0);

        await page.locator('#disable').click();
        await page.waitForFunction(() => document.getElementById('primary').type === 'password' && document.getElementById('primary').disabled);
        assert.equal(await mask().count(), 0);
        await capture('disabled-remasked', meter, top);
        await page.locator('#disable').click();
        assert.equal(await field.getAttribute('type'), 'password');
        await page.locator('#readonly').focus();
        await page.keyboard.type('x');
        assert.equal(await page.locator('#readonly').inputValue(), 'Read only demo');
        await page.locator('#submit').click();
        assert.deepEqual(await page.evaluate(() => window.counts.submit), [
            [
                ['credential', 11],
                ['readonly', 14]
            ]
        ]);

        const callbacks = await page.evaluate(() => window.counts);
        assert.ok(callbacks.show && callbacks.hide && callbacks.focus && callbacks.blur);
        assert.equal(callbacks.input, 3);
        assert.equal(callbacks.changes, 3);
        assert.ok(
            await page.evaluate(() => {
                const { mainRef, nativeRef } = window.refs;
                return mainRef.current.getInput() === nativeRef.current && mainRef.current.getElement().matches('[data-password-owner]');
            })
        );
        await page.evaluate(() => window.refs.mainRef.current.focus());
        await panel.waitFor();
        assert.equal(await page.evaluate(() => window.refs.mainRef.current.getOverlay().matches('[data-password-feedback]')), true);
        await page.locator('#rtl').click();
        await field.focus();
        await panel.getByText('High strength', { exact: true }).waitFor();
        await capture('rtl-strong', meter, top);
        await page.locator('#rtl').click();

        const without = page.locator('#no-meter');
        await without.focus();
        await without.fill('test');
        assert.equal(await page.locator('.p-password-panel').count(), 0);
        await inside('no-meter').getByRole('switch').click();
        assert.equal(await without.getAttribute('type'), 'text');
        await capture('no-meter', ['#invalid', '#no-meter', '#bare', '#comparison-input'], bottom);

        await page.locator('#styled').focus();
        const author = page.locator('.author-panel');
        await author.getByText('Custom body', { exact: true }).waitFor();
        assert.equal(await author.locator('#head').innerText(), 'styled');
        assert.equal(await author.locator('#foot').innerText(), 'Custom footer');
        assert.equal(await author.locator('.p-password-meter').count(), 0);
        assert.equal(await author.evaluate((el) => !!el.closest('.p-password') && el.parentElement !== document.body), true);
        assert.equal(await author.evaluate((el) => getComputedStyle(el).borderRadius), '17px');
        if (!historical) {
            assert.deepEqual(
                await author.evaluate((el) => {
                    const cs = getComputedStyle(el);
                    return [cs.backgroundColor, cs.color, cs.padding];
                }),
                ['rgb(231, 242, 235)', 'rgb(23, 54, 40)', '13px']
            );
        }
        await capture('author-template', ['#styled', '.author-panel', '#head', '#body-template', '#foot', '#custom-icon'], bottom);
        await page.locator('#custom-icon').click();
        assert.equal(await page.locator('#styled').getAttribute('type'), 'text');

        const threshold = page.locator('#threshold');
        const thresholdPanel = page.locator('[data-password-feedback="threshold"]');
        await threshold.focus();
        await thresholdPanel.waitFor();
        assert.equal(await thresholdPanel.locator('.p-password-info').innerText(), 'Enter a password');
        await threshold.fill('mid');
        record('uncontrolledThresholdFeedback', await thresholdPanel.locator('.p-password-info').innerText());
        const customThreshold = page.locator('#custom-threshold');
        const customThresholdPanel = page.locator('[data-password-feedback="controlled-threshold"]');
        await customThreshold.fill('mid');
        await customThresholdPanel.getByText('Medium strength', { exact: true }).waitFor();
        await customThreshold.fill('strong');
        await customThresholdPanel.getByText('High strength', { exact: true }).waitFor();
        await page.locator('#regex').click();
        await customThreshold.fill('M');
        await customThresholdPanel.getByText('Medium strength', { exact: true }).waitFor();
        await customThreshold.fill('S');
        await customThresholdPanel.getByText('High strength', { exact: true }).waitFor();
        await page.locator('#plain').focus();

        const initialPanel = page.locator('[data-password-feedback="initial"]');
        await initialPanel.waitFor();
        record('initialControlledStrength', await initialPanel.locator('.p-password-info').innerText());
        record('idOnlyLabelTargetsInput', await page.locator('#id-only-label').evaluate((el) => el.control?.localName === 'input'));
        assert.deepEqual(errors, []);
        return { states, findings };
    }
});
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(result, null, 2));
}
