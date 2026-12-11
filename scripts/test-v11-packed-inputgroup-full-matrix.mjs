import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const spacingFacts = process.env.MANTLE_TEST_INPUTGROUP_SPACING_FILE ? JSON.parse(await readFile(process.env.MANTLE_TEST_INPUTGROUP_SPACING_FILE, 'utf8')) : null;
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputText} from '@mantle-ui/react/inputtext';
import {InputNumber} from '@mantle-ui/react/inputnumber';
import {Checkbox} from '@mantle-ui/react/checkbox';
import {RadioButton} from '@mantle-ui/react/radiobutton';
import {Button} from '@mantle-ui/react/button';
import {Card} from '@mantle-ui/react/card';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {applyPreset,definePreset} from '@mantle-ui/react/themes';
IMPORT_PRESET
const config = {theme:PRESET, cssTransition:false};
if (config.theme) applyPreset(config.theme.preset);
const override={background:'#1d4162',color:'#fcefa9',borderColor:'#7095b8',minWidth:'4rem',paddingX:'0.3rem',paddingY:'0.4rem'};
const theme=config.theme?{preset:definePreset(config.theme.preset,{components:{inputgroup:{addon:override}}})}:undefined;
const css=document.createElement('style');
css.textContent='body{margin:0;background:var(--mantle-surface-ground,var(--surface-ground,#e9edf1));color:var(--mantle-text-color,var(--text-color,#242b33))}#board{width:720px;padding:20px;box-sizing:border-box;font:16px/1.35 Arial,sans-serif;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}article{min-width:0}section{margin-bottom:14px}h2{font:600 16px Arial;color:inherit;margin:0 0 8px}article output{font:14px Arial;color:inherit}';
document.head.append(css);
const addon=(side,child)=>h('span',{className:'p-inputgroup-addon','data-part':side},child);
const group=(key,children,props={})=>h('section',{id:key,className:'p-inputgroup',...props},children);
const icon=(name)=>h('svg',{'aria-hidden':'true',width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor'},h('path',{d:name==='user'?'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 5c0-3 10-3 10 0':'M8 2v12M2 8h12',strokeWidth:1.6}));
function Cases({dir}) {
    const [checked,check]=useState(false),[selected,select]=useState(false),[city,setCity]=useState(null),[hits,hit]=useState(0);
    const [amount, setAmount]=useState(20);
    const r=(name)=>dir+'-'+name;
    return h('article',{dir,id:dir},
        h('h2',null,dir.toUpperCase()),
        group(r('plain'),[addon('first',icon('user')),h(InputText,{id:r('plain-input'),'aria-label':r('address'),placeholder:'Username',defaultValue:'Ada'}),addon('last','@demo')]),
        group(r('number'),[addon('first','€'),h(InputNumber,{inputId:r('number-input'),'aria-label':r('amount'),useGrouping:false,min:0,max:100,value:amount,onValueChange:event=>setAmount(event.value),showButtons:false}),addon('last','.00')]),
        group(r('multiple'),[addon('first',icon('star')),addon('middle',icon('user')),h(InputNumber,{inputId:r('multi-input'),'aria-label':r('multiple addons'),useGrouping:false,value:amount,onValueChange:event=>setAmount(event.value)}),addon('after','€'),addon('last','.00')]),
        group(r('button'),[h(Button,{label:'Search',id:r('go'),onClick:()=>hit(n=>n+1)}),h(InputText,{id:r('search'),'aria-label':r('search label'),defaultValue:'One'}),h(Button,{'aria-label':r('clear'),id:r('clear'),icon:()=>h('svg',{'aria-hidden':'true',width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor'},h('path',{d:'m4 4 8 8m0-8-8 8',strokeWidth:1.6})),severity:'secondary',onClick:()=>hit(n=>n+10)})]),
        group(r('choices'),[addon('first',h(Checkbox,{inputId:r('checkbox'),checked,onChange:e=>check(e.checked),'aria-label':r('checkbox label')})),h(InputText,{id:r('choice-text'),'aria-label':r('choice label'),defaultValue:'Choose'}),addon('last',h(RadioButton,{inputId:r('radio'),name:r('radio name'),checked:selected,onChange:()=>select(true),'aria-label':r('radio label')}))]),
        group(r('invalid'),[addon('first','Bad'),h(InputText,{id:r('invalid-input'),'aria-label':r('invalid label'),'aria-invalid':'true',invalid:true,defaultValue:'Invalid'}),addon('last','Text')]),
        group(r('disabled'),[addon('first','Off'),h(InputText,{id:r('disabled-input'),'aria-label':r('disabled label'),disabled:true,defaultValue:'Disabled'}),addon('last','Code')]),
        group(r('drop'),[addon('first','City'),h(Dropdown,{inputId:r('drop-input'),'aria-label':r('city label'),value:city,options:['Bern','Zurich'],onChange:e=>setCity(e.value),placeholder:'Select'}),addon('last','CH')]),
        h('output',{id:r('count')},[hits,String(checked),String(selected),city||''].join('|')));
}
function Custom(){
    return group('scoped',[
        addon('first','Start'),
        h(InputText,{'aria-label':'Scoped input',pt:{root:{'data-custom-input':'yes'}},defaultValue:'Scoped'}),
        addon('last','End')
    ],config.theme?
        {'data-local-group':'true'}:
        {style:{'--mantle-inputgroup-addon-background':override.background,'--mantle-inputgroup-addon-color':override.color,'--mantle-inputgroup-addon-border-color':override.borderColor,'--mantle-inputgroup-addon-min-width':override.minWidth,'--mantle-inputgroup-addon-padding-x':override.paddingX,'--mantle-inputgroup-addon-padding-y':override.paddingY}});
}
const wrapped=theme?
    h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false}},h(Card,{style:{gridColumn:'span 2'}},h(Custom))):
    h(Card,{style:{gridColumn:'span 2'}},h(Custom));
createRoot(document.getElementById('app')).render(h('main',{id:'board'},h(Cases,{dir:'ltr'}),h(Cases,{dir:'rtl'}),wrapped));
`;

async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        findings = [],
        painted = {},
        captures = {};
    const has = (name, verdict, detail) => {
        if (!verdict) findings.push({ name, detail });
    };
    let checked = 0;
    const check = (...args) => {
        checked++;
        has(...args);
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#rtl-plain-input').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const spacing = spacingFacts?.[theme] ?? spacingFacts?.aura;
    if (spacing && mode !== 'v10-static' && process.env.MANTLE_TEST_INPUTGROUP_SPACING_PREVIEW === '1') {
        await page.addStyleTag({
            content:
                ':root{--mantle-inputgroup-addon-min-width:' +
                spacing.minWidth +
                ';--mantle-inputgroup-addon-padding-x:' +
                spacing.paddingX +
                ';--mantle-inputgroup-addon-padding-y:' +
                spacing.paddingY +
                '}.p-inputgroup > .p-inputgroup-addon {box-sizing:border-box;min-width:var(--mantle-inputgroup-addon-min-width);padding:var(--mantle-inputgroup-addon-padding-y) var(--mantle-inputgroup-addon-padding-x)}'
        });
    }
    const screenshot = async (name) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) return;
        await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
        const file = join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, mode, scheme, name].join('-') + '.png');
        const buf = await page.locator('#board').screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        captures[name] = { file, sha: createHash('sha256').update(buf).digest('hex') };
    };
    const read = async (selector) =>
        page.locator(selector).evaluate((el) => {
            const bounds = el.getBoundingClientRect();
            const css = getComputedStyle(el);
            const round = (n) => Math.round(n * 64) / 64;
            const paint = (node) => {
                const s = getComputedStyle(node),
                    r = node.getBoundingClientRect();
                const style = [
                    'backgroundColor',
                    'color',
                    'borderTopColor',
                    'borderInlineStartWidth',
                    'borderInlineEndWidth',
                    'borderTopLeftRadius',
                    'borderTopRightRadius',
                    'borderBottomLeftRadius',
                    'borderBottomRightRadius',
                    'minWidth',
                    'paddingInlineStart',
                    'paddingInlineEnd',
                    'paddingBlockStart',
                    'boxSizing',
                    'outlineStyle',
                    'outlineWidth',
                    'opacity',
                    'zIndex'
                ].map((k) => [k, s[k]]);
                return { ...Object.fromEntries(style), pos: [round(r.left - bounds.left), round(r.top - bounds.top), round(r.width), round(r.height)] };
            };
            return {
                width: round(bounds.width),
                display: css.display,
                direction: css.direction,
                parts: Array.from(el.children, paint),
                input: Array.from(el.querySelectorAll('input:not([type=hidden])')).map(paint),
                addOns: Array.from(el.querySelectorAll(':scope > .p-inputgroup-addon')).map(paint)
            };
        });
    for (const dir of ['ltr', 'rtl']) {
        for (const state of ['plain', 'number', 'multiple', 'button', 'choices', 'invalid', 'disabled', 'drop']) {
            const id = dir + '-' + state;
            const frame = await read('#' + id);
            painted[id] = frame;
            const sorted = [...frame.parts].sort((a, b) => a.pos[0] - b.pos[0]);
            const adjacent = sorted.every((item, i) => i === 0 || Math.abs(item.pos[0] - sorted[i - 1].pos[0] - sorted[i - 1].pos[2]) <= 1);
            check(id + ' uses the expected layout', frame.display === 'flex' && frame.direction === dir && (state === 'multiple' ? frame.parts.length === 5 : frame.parts.length === 3) && adjacent, frame);
            check(
                id + ' fits the group width',
                sorted[0].pos[0] >= -0.5 && sorted.at(-1).pos[0] + sorted.at(-1).pos[2] <= frame.width + 0.5,
                sorted.map((x) => x.pos)
            );
        }
    }
    if (spacing && mode !== 'v10-static') {
        const toPixels = async (value) =>
            page.evaluate((length) => {
                const probe = document.createElement('span');
                probe.style.width = length;
                probe.style.display = 'block';
                document.body.append(probe);
                const pixels = parseFloat(getComputedStyle(probe).width);
                probe.remove();
                return pixels;
            }, value);
        const expected = await Promise.all([spacing.minWidth, spacing.paddingX, spacing.paddingY].map(toPixels));
        for (const [id, state] of Object.entries(painted)) {
            const near = (raw, value) => Math.abs(parseFloat(raw) - value) < 0.05;
            check(
                id + ' addon spacing matches published theme',
                state.addOns.every((addon) => addon.boxSizing === 'border-box' && near(addon.minWidth, expected[0]) && near(addon.paddingInlineStart, expected[1]) && near(addon.paddingBlockStart, expected[2])),
                { expected, actual: state.addOns }
            );
        }
    }
    await screenshot('rest');
    if (mode === 'v10-static') return { checked, painted, captures, findings };
    for (const dir of ['ltr', 'rtl']) {
        const field = page.locator('#' + dir + '-plain-input');
        await field.focus();
        await page.keyboard.press('End');
        await page.keyboard.type('x');
        check(dir + ' grouped input editing', (await field.inputValue()) === 'Adax');
        painted[dir + '-focus'] = await read('#' + dir + '-plain');
        const number = page.locator('#' + dir + '-number-input');
        await number.focus();
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Tab');
        check(dir + ' grouped input number stepping', (await number.inputValue()) === '21', await number.inputValue());
        const go = page.locator('#' + dir + '-go');
        await go.focus();
        await page.keyboard.press('Enter');
        await page.locator('#' + dir + '-clear').click();
        const output = page.locator('#' + dir + '-count');
        check(dir + ' grouped normal and icon action', (await output.textContent()).startsWith('11|'), await output.textContent());
        const checkbox = page.getByRole('checkbox', { name: dir + '-checkbox label' });
        await checkbox.focus();
        await page.keyboard.press('Space');
        check(dir + ' nested checkbox by keyboard', await checkbox.isChecked());
        const radio = page.getByRole('radio', { name: dir + '-radio label' });
        await radio.click();
        check(dir + ' nested radio by pointer', await radio.isChecked());
        const disabled = page.locator('#' + dir + '-disabled-input');
        check(dir + ' disabled input remains disabled', await disabled.isDisabled());
        const combobox = page.getByRole('combobox', { name: dir + '-city label' });
        check(dir + ' grouped dropdown retains accessible combobox', (await combobox.count()) === 1);
        await page.locator('#' + dir + '-drop .p-dropdown-trigger').click();
        await page.getByRole('option', { name: 'Bern', exact: true }).click();
        check(dir + ' option selection in grouped portal', (await output.textContent()).endsWith('|Bern'), await output.textContent());
    }
    const scoped = await read('#scoped');
    painted.scoped = scoped;
    if (spacing && mode !== 'v10-static' && process.env.MANTLE_TEST_INPUTGROUP_SPACING_PREVIEW !== '1') {
        const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
        const properSpacing = scoped.addOns.every(
            (addon) => Math.abs(parseFloat(addon.minWidth) - rem * 4) <= 0.05 && Math.abs(parseFloat(addon.paddingInlineStart) - rem * 0.3) <= 0.05 && Math.abs(parseFloat(addon.paddingBlockStart) - rem * 0.4) <= 0.05
        );
        check('scoped addon min-width and padding overrides', properSpacing, scoped.addOns);
    }
    if (mode !== 'v10-static')
        check(
            'scoped addon override',
            scoped.addOns.every((addon) => addon.backgroundColor === 'rgb(29, 65, 98)' && addon.color === 'rgb(252, 239, 169)' && addon.borderTopColor === 'rgb(112, 149, 184)'),
            scoped.addOns
        );
    await screenshot('edited');
    check('no page errors', !errors.length, errors);
    return { checked, painted, captures, findings };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const result = await runPackedAuraBrowser({ fixture, verify, name: 'inputgroup-full-matrix', useInstalledPackage: !legacy, v10CssPath: process.env.MANTLE_TEST_INPUTGROUP_BASELINE_CSS, pageOptions: { viewport: { width: 950, height: 1100 } } });
const diffs = [],
    pictures = [];
for (const row of result.filter((i) => i.mode === 'static')) {
    const next = result.find((i) => i.theme === row.theme && i.scheme === row.scheme && i.mode === 'runtime');
    assert.ok(next);
    for (const [id, state] of Object.entries(row.painted)) if (JSON.stringify(state) !== JSON.stringify(next.painted[id])) diffs.push({ theme: row.theme, scheme: row.scheme, id, states: [state, next.painted[id]] });
    for (const [id, shot] of Object.entries(row.captures)) {
        const other = next.captures[id];
        assert.ok(other);
        pictures.push({ theme: row.theme, scheme: row.scheme, id, exact: shot.sha === other.sha, files: [shot.file, other.file] });
    }
}
const summary = { count: result.length, checks: result.reduce((a, b) => a + b.checked, 0), diffs, pictures, findings: result.flatMap((row) => row.findings.map((f) => ({ ...f, theme: row.theme, scheme: row.scheme, mode: row.mode }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.count, checks: summary.checks, paintDiffs: diffs.length, pictures: pictures.length, exactPictures: pictures.filter((p) => p.exact).length, findings: summary.findings.length }));
