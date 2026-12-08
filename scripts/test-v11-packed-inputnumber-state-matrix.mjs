/* Audit InputNumber from a physical npm install, not from its suggested docs markup alone. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
import { loadPackagedFonts } from './fixtures/packed-font-assets.mjs';

const fixture = String.raw`
import {createElement as h,useState} from 'react'; import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api'; import {InputNumber} from '@mantle-ui/react/inputnumber';
import {InputText} from '@mantle-ui/react/inputtext'; import {FloatLabel} from '@mantle-ui/react/floatlabel';
import {definePreset} from '@mantle-ui/react/themes';
IMPORT_PRESET
const config={theme:PRESET,cssTransition:false,ripple:false};
const paint={input:{background:'#dceafc',color:'#22344b',borderColor:'#41658a',paddingX:'9px'},button:{background:'#285d83',borderColor:'#234965',color:'#ffffff'}};
const custom=config.theme?{preset:definePreset(config.theme.preset,{components:{inputnumber:paint}})}:undefined;
const customStyle=config.theme?undefined:Object.fromEntries(Object.entries(paint).flatMap(([part,values])=>Object.entries(values).map(([key,value])=>[
   '--mantle-inputnumber-'+part+'-'+key.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),value])));
const style=document.createElement('style'); style.textContent='body{margin:0}#audit{width:1280px;padding:14px;box-sizing:border-box;font:14px/1.3 system-ui;background:var(--mantle-content-background,var(--surface-card,#fff));color:var(--mantle-text-color,var(--text-color,#202026))} .matrix{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:7px}.cell{display:grid;align-content:start;gap:4px;min-width:0}.cell label{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cell .p-inputnumber{max-width:100%;width:100%;box-sizing:border-box}.cell input{min-width:0;box-sizing:border-box;caret-color:transparent}.entry{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;padding-block:10px}.entry section{display:grid;justify-items:start;gap:5px;min-width:0}.entry label{font-size:12px}.entry .p-inputnumber{max-width:100%}.entry input{max-width:175px}.audit-button{font:13px system-ui}.audit-caption{font-size:15px;margin:12px 0}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}';
document.head.append(style);
window.proof={};
const observed=(id,kind,e)=>{(window.proof[id]??=[]).push([kind,e.value??null,e.originalEvent?.type??e.type??null,e.originalEvent?.nativeEvent?.isTrusted??e.originalEvent?.isTrusted??e.nativeEvent?.isTrusted??e.isTrusted??null,e.target?.id??null,e.target?.name??null]);};
const availability=['normal','invalid','readonly','disabled'];
const placements=['none','stacked','horizontal','vertical'];
const variants=['outlined','filled'];
const matrixCases=['ltr','rtl'].flatMap(dir=>placements.flatMap(layout=>variants.flatMap(variant=>availability.map(flag=>({dir,layout,variant,flag,id:[dir,layout,variant,flag].join('-')})))));
const decimal={minFractionDigits:2,maxFractionDigits:2,locale:'en-US'};
const numberIcon=(plus)=>h('svg',{viewBox:'0 0 16 16',width:16,height:16,'aria-hidden':true},h('path',{d:plus?'M3 8h10M8 3v10':'M3 8h10',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round'}));
const iconProps={incrementButtonIcon:numberIcon(true),decrementButtonIcon:numberIcon(false),incrementButtonClassName:'p-button-success',decrementButtonClassName:'p-button-danger'};
window.matrixCases=matrixCases;
function stock({id,layout,variant,flag}){
 const props={...decimal,id:'wrap-'+id,inputId:id,value:flag==='normal'?12.75:flag==='readonly'?50.25:null,placeholder:'Enter a number',
    invalid:flag==='invalid',readOnly:flag==='readonly',disabled:flag==='disabled',variant,
    showButtons:layout!=='none',buttonLayout:layout==='none'?undefined:layout,
    ...(layout==='horizontal'?iconProps:{})};
 return h('section',{className:'cell',key:id,'data-case':id},h('label',{htmlFor:id},layout+' '+variant+' '+flag),h(InputNumber,props));
}
function Demo({id,start,options={},label,fieldLabel,placement}){
 const [value,setValue]=useState(start);
 const props={...options,id:'wrap-'+id,inputId:id,name:'field-'+id,value,
  onChange:e=>observed(id,'change',e),
  onValueChange:e=>{observed(id,'value',e);setValue(e.value);},
  onFocus:e=>observed(id,'focus',e),onBlur:e=>observed(id,'blur',e)};
 const text=fieldLabel?h('span',{id:id+'-text'},label):h('label',{htmlFor:id},label);
 return h('section',{key:id,id:id+'-lane'},h('button',{id:'before-'+id,className:'audit-button',type:'button'},'Before '+label),
    text,h(InputNumber,fieldLabel?{...props,'aria-labelledby':id+'-text'}:props),h('output',{id:'model-'+id},JSON.stringify(value)));
}
function Fixture(){
 const [workingLocale,setLocale]=useState('en-US');
 return h('div',{id:'audit'},
    ...['ltr','rtl'].map(dir=>h('section',{key:dir,dir},h('h2',{className:'audit-caption'},'State matrix '+dir.toUpperCase()),
      h('div',{className:'matrix p-fluid'},...matrixCases.filter(row=>row.dir===dir).map(stock)))),
    h('h2',{className:'audit-caption'},'Component-scoped field and spinner overrides'),
    h('div',{className:'entry'},h(MantleProvider,{themeMode:'controlled',value:{...config,theme:custom}},
      h('section',{style:customStyle},h('label',{htmlFor:'custom-number'},'Scoped number input'),
       h(InputNumber,{inputId:'custom-number',value:42,showButtons:true,pt:{
         input:{root:{'data-tested-input':'true'}},incrementButton:{'data-tested-control':'up'},decrementButton:{'data-tested-control':'down'}
       }}))),
      h('section',null,h('label',{htmlFor:'stock-number'},'Untouched number input'),h(InputNumber,{inputId:'stock-number',value:42,showButtons:true})),
      h('section',null,h('label',{htmlFor:'neighbor-text'},'Unchanged text input'),h(InputText,{id:'neighbor-text',value:'Native neighbor',readOnly:true})),
      h('section',null,h(FloatLabel,null,h(InputNumber,{inputId:'float-amount',value:42}),h('label',{htmlFor:'float-amount'},'Floating label')))),
    h('h2',{className:'audit-caption'},'Actual keyboard and commit behavior'),
    h('button',{id:'outside',className:'audit-button',type:'button'},'Outside focus'),
    h('button',{id:'switch-locale',className:'audit-button',type:'button',onClick:()=>setLocale('de-DE')},'Switch locale'),
    h('form',{id:'native-form',onSubmit:e=>e.preventDefault()},h('div',{className:'entry'},
      h(Demo,{id:'range',start:1.5,label:'Range',options:{...decimal,showButtons:true,buttonLayout:'stacked',min:-1,max:3,step:.25}}),
      h(Demo,{id:'affix',start:1234.5,label:'Affixes',options:{...decimal,prefix:'Qty ',suffix:' kg'}}),
      h(Demo,{id:'currency',start:1234.5,label:'Localized EUR',fieldLabel:true,options:{mode:'currency',locale:workingLocale,currency:'EUR',currencyDisplay:'code'}}),
      h(Demo,{id:'fraction',start:1.235,label:'Fraction',options:{...decimal,format:true,minFractionDigits:2,maxFractionDigits:2}}),
      h(Demo,{id:'ungrouped',start:1234.5,label:'Ungrouped',options:{...decimal,locale:'de-DE',useGrouping:false}}),
      h(Demo,{id:'raw-format',start:1234.5,label:'Raw',options:{...decimal,locale:'de-DE',format:false}}),
      h(Demo,{id:'horizontal',start:1.5,label:'Horizontal',options:{...decimal,...iconProps,showButtons:true,buttonLayout:'horizontal',step:.25}}),
      h(Demo,{id:'vertical',start:1.5,label:'Vertical',options:{...decimal,showButtons:true,buttonLayout:'vertical',step:.25}}),
      h(Demo,{id:'locked',start:6,label:'Read-only',options:{readOnly:true,showButtons:true}}),
      h(Demo,{id:'inactive',start:6,label:'Disabled',options:{disabled:true,showButtons:true}}),
      h(Demo,{id:'required',start:null,label:'Required',options:{required:true}}),
      h(Demo,{id:'noempty',start:4,label:'No empty',options:{allowEmpty:false}}),
      h(Demo,{id:'invalid',start:null,label:'Invalid',options:{invalid:true,'aria-invalid':true,placeholder:'Invalid amount'}})
    )));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(Fixture)));
`;

const packageRoot = process.argv[2],
    screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const chrome = process.env.MANTLE_TEST_BROWSER;

assert.ok(packageRoot && screenshots && chrome && existsSync(chrome) && chrome.endsWith('Google\\Chrome\\Application\\chrome.exe'));
await mkdir(screenshots, { recursive: true });
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const historicalTheme = process.env.MANTLE_TEST_INPUTNUMBER_REFERENCE_THEME;
const historicalFonts = historical ? await loadPackagedFonts(packageRoot) : new Map();
const smoke = process.env.MANTLE_TEST_INPUTNUMBER_SMOKE === '1';
const slice = process.env.MANTLE_TEST_INPUTNUMBER_SHARD === undefined ? null : Number(process.env.MANTLE_TEST_INPUTNUMBER_SHARD);
const shipped = historical
    ? []
    : JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'))
          .map((row) => row.name)
          .filter((name) => name !== 'aura');
const names = (historical ? [historicalTheme] : smoke ? ['aura', 'bootstrap4-light-purple', 'lara-light-indigo', 'md-dark-indigo'] : ['aura', ...shipped]).filter((_, i) => slice === null || i % 2 === slice);

const inspect = (rows) => {
    const rgba = (text) => (text?.startsWith('rgb') ? text.match(/\d*\.?\d+/g).map(Number) : null);

    const blend = (f, b) => {
        if (!f || !b) return null;
        const t = f[3] ?? 1;

        return f.slice(0, 3).map((v, i) => t * v + (1 - t) * b[i]);
    };

    const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const luminance = (rgb) => rgb.slice(0, 3).reduce((n, v, i) => n + [0.2126, 0.7152, 0.0722][i] * linear(v / 255), 0);

    const compare = (f, b) => {
        if (!f || !b) return null;
        const x = luminance(f),
            y = luminance(b);

        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };

    const canvas = rgba(getComputedStyle(document.getElementById('audit')).backgroundColor);

    const box = (el, root) => {
        if (!el) return null;
        const r = el.getBoundingClientRect(),
            a = root.getBoundingClientRect(),
            s = getComputedStyle(el),
            b = blend(rgba(s.backgroundColor), canvas);
        const placeholder = s.position !== undefined ? getComputedStyle(el, '::placeholder') : null;
        const icon = el.querySelector('svg,.p-button-icon');
        const iconStyle = icon ? getComputedStyle(icon) : null;

        return {
            x: r.x - a.x,
            y: r.y - a.y,
            width: r.width,
            height: r.height,
            color: s.color,
            bg: s.backgroundColor,
            image: s.backgroundImage,
            border: s.border,
            borderColor: s.borderTopColor,
            radius: s.borderRadius,
            shadow: s.boxShadow,
            outline: s.outlineStyle === 'none' ? 'none' : s.outline,
            opacity: s.opacity,
            font: s.fontFamily,
            fontSize: s.fontSize,
            placeholder: placeholder?.color,
            placeholderOpacity: placeholder?.opacity,
            padding: s.padding,
            textAlign: s.textAlign,
            contrast: s.backgroundImage === 'none' ? compare(blend(rgba(s.color), b), b) : null,
            placeholderContrast: s.backgroundImage === 'none' ? compare(blend(rgba(placeholder?.color), b), b) : null,
            icon: iconStyle
                ? { color: iconStyle.color, fill: iconStyle.fill, width: icon.getBoundingClientRect().width, height: icon.getBoundingClientRect().height, contrast: s.backgroundImage === 'none' ? compare(blend(rgba(iconStyle.color), b), b) : null }
                : null
        };
    };

    return rows.map((el) => {
        const root = el.querySelector('.p-inputnumber'),
            input = root?.querySelector('input'),
            up = root?.querySelector('.p-inputnumber-button-up'),
            down = root?.querySelector('.p-inputnumber-button-down');

        return {
            id: el.dataset.case,
            variant: input?.classList.contains('p-variant-filled'),
            flag: { invalid: root?.classList.contains('p-invalid'), readonly: input?.readOnly, disabled: input?.disabled },
            value: input?.value,
            dir: getComputedStyle(el).direction,
            input: box(input, root),
            up: box(up, root),
            down: box(down, root),
            bounds: root ? ((r) => ({ x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }))(root.getBoundingClientRect()) : null
        };
    });
};

const stripCoords = ({ bounds, ...rest }) => rest;

const geometry = (entry) => {
    const { id, input, up, down, dir } = entry,
        layout = id.split('-')[1];

    if (layout === 'none') return !up && !down;
    if (!(up && down && input)) return false;
    const tolerance = 2,
        overlap = (a, b) => a > b + tolerance;

    if (layout === 'stacked') return up.y < down.y && Math.abs(up.x - down.x) < tolerance && (dir === 'rtl' ? !overlap(up.x + up.width, input.x) : !overlap(input.x + input.width, up.x));
    if (layout === 'horizontal') return dir === 'rtl' ? up.x < input.x && input.x < down.x : down.x < input.x && input.x < up.x;

    return up.y < input.y && input.y < down.y;
};

async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        findings = [],
        pictures = {},
        regions = {};

    page.on('pageerror', (error) => errors.push(error.message));
    const fontProof = [];

    if (historical) {
        await page.route(/\/fonts\/[A-Za-z0-9_.-]+\.woff2?$/, async (route) => {
            const request = new URL(route.request().url()),
                asset = historicalFonts.get('/resources/themes/' + theme + request.pathname);

            if (request.origin !== url || !asset) return route.continue();
            fontProof.push({ name: request.pathname, sha256: createHash('sha256').update(asset.content).digest('hex') });
            await route.fulfill({ status: 200, body: asset.content, contentType: asset.contentType });
        });
    }

    await page.goto(url, { timeout: 15000 });
    await page.locator('#range').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const measure = () => page.locator('[data-case]').evaluateAll(inspect);

    const shot = async (label, entries = []) => {
        const file = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');

        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: file, fullPage: true, animations: 'disabled', scale: 'css' });
        pictures[label] = file;
        regions[label] = entries.map(({ id, bounds }) => ({ id, ...bounds }));
    };

    const cdp = await page.context().newCDPSession(page);

    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument');
    const nodes = async (selector) => (await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector })).nodeIds;

    const state = async (entries, pseudo) => {
        for (const nodeId of entries) {
            await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: pseudo });
        }
    };

    const fields = await nodes('[data-case] input:enabled'),
        buttons = await nodes('[data-case] .p-inputnumber-button:enabled');
    const observations = { rest: await measure() };

    assert.equal(observations.rest.length, 64);
    await shot('rest', observations.rest);
    await state(fields, ['hover']);
    await state(buttons, ['hover']);
    observations.hover = await measure();
    await shot('hover', observations.hover);
    await state(fields, ['focus', 'focus-visible']);
    await state(buttons, []);
    observations.focus = await measure();
    await shot('focus', observations.focus);
    await state(fields, []);
    await state(buttons, ['hover', 'active']);
    observations.pressed = await measure();
    await shot('button-pressed', observations.pressed);
    await state(buttons, []);
    await cdp.detach();

    for (const entry of observations.rest) {
        const parts = entry.id.split('-');
        const flag = parts.at(-1),
            layout = parts[1],
            variant = parts[2];

        assert.ok(entry.input && entry.bounds, entry.id + ' native field');
        assert.equal(entry.flag.disabled, flag === 'disabled', entry.id);
        assert.equal(entry.flag.readonly, flag === 'readonly', entry.id);
        assert.equal(entry.flag.invalid, flag === 'invalid', entry.id);
        assert.equal(entry.variant, variant === 'filled', entry.id);
        assert.equal(Boolean(entry.up && entry.down), layout !== 'none', entry.id + ' spinner visibility');
        if (!geometry(entry)) findings.push({ kind: 'spinner-layout', id: entry.id, dir: entry.dir });
    }

    for (const [frame, rows] of Object.entries(observations)) {
        for (const field of rows) {
            if (field.flag.disabled) continue;
            if (field.value && Number.isFinite(field.input.contrast) && field.input.contrast < 4.5) findings.push({ kind: 'field-text-contrast', frame, id: field.id, ratio: field.input.contrast });
            if (!field.value && Number.isFinite(field.input.placeholderContrast) && field.input.placeholderContrast < 4.5) findings.push({ kind: 'placeholder-contrast', frame, id: field.id, ratio: field.input.placeholderContrast });

            for (const name of ['up', 'down']) {
                const icon = field[name]?.icon;

                if (icon && Number.isFinite(icon.contrast) && icon.contrast < 3) findings.push({ kind: 'spinner-icon-contrast', frame, id: field.id, name, ratio: icon.contrast });
            }
        }
    }

    const field = (key) => page.locator('#' + key);
    const buttonsOf = (id, name) => page.locator('#' + id + '-lane .p-inputnumber-button-' + name);
    const model = async (key) => JSON.parse(await page.locator('#model-' + key).textContent());
    const snapshot = async (key) => page.evaluate((id) => window.proof[id] ?? [], key);
    const clear = async (key) =>
        page.evaluate((id) => {
            window.proof[id] = [];
        }, key);
    const outside = field('outside');

    const focus = async (key) => {
        await field('before-' + key).focus();
        await page.keyboard.press('Tab');
        assert.ok(await field(key).evaluate((e) => e === document.activeElement), key + ' genuine tab');
    };

    const enter = async (key, text) => {
        await field(key).press('ControlOrMeta+a');
        await field(key).pressSequentially(text);
    };

    const intl = async (n, loc, opts) => page.evaluate(({ n, loc, opts }) => new Intl.NumberFormat(loc, opts).format(n), { n, loc, opts });
    const currency = { style: 'currency', currency: 'EUR', currencyDisplay: 'code' };
    const checks = {};

    assert.equal(await page.getByRole('spinbutton', { name: 'Range', exact: true }).getAttribute('id'), 'range');
    assert.equal(await page.getByRole('spinbutton', { name: 'Localized EUR', exact: true }).getAttribute('id'), 'currency');
    assert.equal(await page.getByRole('spinbutton', { name: 'Floating label', exact: true }).getAttribute('id'), 'float-amount');
    assert.equal(await field('range').getAttribute('aria-valuemin'), '-1');
    assert.equal(await field('range').getAttribute('aria-valuemax'), '3');
    assert.equal(await field('range').getAttribute('aria-valuenow'), '1.5');
    assert.equal(await field('fraction').inputValue(), await intl(1.235, 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    assert.equal(await field('ungrouped').inputValue(), '1234,50');
    assert.equal(await field('raw-format').inputValue(), '1234.5');
    assert.equal(await field('currency').inputValue(), await intl(1234.5, 'en-US', currency));
    await field('switch-locale').click();
    assert.equal(await field('currency').inputValue(), await intl(1234.5, 'de-DE', currency));
    assert.equal((await snapshot('currency')).filter((row) => row[0] === 'value').length, 0);
    checks.formattedModes = true;
    await focus('range');
    assert.equal(await field('range').evaluate((e) => e.matches(':focus-visible')), true);
    await clear('range');
    await field('range').press('ArrowUp');
    assert.equal(await model('range'), 1.75);
    assert.deepEqual(
        (await snapshot('range')).map((row) => row.slice(0, 4)),
        [
            ['change', 1.75, 'keydown', true],
            ['value', 1.75, 'keydown', true]
        ]
    );
    await field('range').press('ArrowDown');
    assert.equal(await model('range'), 1.5);
    await field('range').press('Home');
    assert.equal(await model('range'), -1);
    await field('range').press('ArrowDown');
    assert.equal(await model('range'), -1);
    await field('range').press('End');
    assert.equal(await model('range'), 3);
    await field('range').press('ArrowUp');
    assert.equal(await model('range'), 3);
    await clear('range');
    await enter('range', '2.25');
    assert.equal(await model('range'), 3, 'raw edits must not commit');
    assert.ok((await snapshot('range')).some((row) => row[0] === 'change'));
    await field('range').press('Enter');
    assert.equal(await model('range'), 2.25);
    assert.equal(await field('range').inputValue(), '2.25');
    assert.equal(await field('range').getAttribute('aria-valuenow'), '2.25');
    assert.ok((await snapshot('range')).some((row) => row.slice(0, 6).join('|') === 'value|2.25|keydown|true|wrap-range|field-range'));
    await clear('range');
    await enter('range', '99');
    await field('range').press('Tab');
    assert.equal(await model('range'), 3, 'Tab commits bounded value');
    assert.equal(await field('range').inputValue(), '3.00');
    checks.boundsAndCommits = true;
    await focus('affix');
    const before = await field('affix').evaluate((e) => [e.value, e.selectionStart, e.selectionEnd]);

    assert.deepEqual(before, ['Qty 1,234.50 kg', 4, 12]);
    await field('affix').pressSequentially('42.75');
    assert.equal(await model('affix'), 1234.5);
    await outside.click();
    assert.equal(await model('affix'), 42.75);
    assert.equal(await field('affix').inputValue(), 'Qty 42.75 kg');
    assert.ok((await snapshot('affix')).some((row) => row[0] === 'value' && row[1] === 42.75 && row[2] === 'blur'));
    checks.affixSelection = true;

    for (const id of ['range', 'horizontal', 'vertical']) {
        const now = await model(id),
            increase = buttonsOf(id, 'up'),
            decrease = buttonsOf(id, 'down');

        assert.deepEqual(await increase.evaluate((e) => [e.getAttribute('aria-hidden'), e.tabIndex, e.type]), ['true', -1, 'button']);
        assert.deepEqual(await decrease.evaluate((e) => [e.getAttribute('aria-hidden'), e.tabIndex, e.type]), ['true', -1, 'button']);

        if (id === 'range') {
            await field(id).press('Home');
            assert.equal(await model(id), -1);
        }

        const start = id === 'range' ? -1 : now;

        await clear(id);
        await increase.click();
        assert.equal(await model(id), start + 0.25, id + ' native increment');
        await decrease.click();
        assert.equal(await model(id), start, id + ' native decrement');
        assert.ok((await snapshot(id)).some((row) => row[0] === 'value' && row[2] === 'pointerdown' && row[3]));
    }

    await shot('actual-spin');

    for (const id of ['locked', 'inactive']) {
        const text = await field(id).inputValue();

        if (id === 'locked') {
            assert.equal(await field(id).evaluate((e) => e.readOnly), true);
            await focus(id);
            await field(id).press('ArrowUp');
            await field(id).press('Backspace');
            await buttonsOf(id, 'up').click();
        } else {
            assert.equal(await field(id).isDisabled(), true);
            assert.equal(await buttonsOf(id, 'up').isDisabled(), true);
            await field('before-' + id).focus();
            await page.keyboard.press('Tab');
            assert.ok(await field(id).evaluate((e) => e !== document.activeElement));
        }

        assert.equal(await field(id).inputValue(), text);
        assert.equal(await model(id), 6);
        assert.ok(!(await snapshot(id)).some((row) => row[0] === 'value'));
    }

    assert.equal(await field('invalid').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#native-form').evaluate((e) => e.checkValidity()), false);
    assert.deepEqual(
        await page.locator('#native-form').evaluate((e) => {
            const f = new FormData(e);

            return [f.get('field-affix'), f.get('field-locked'), f.has('field-inactive')];
        }),
        ['Qty 42.75 kg', '6', false]
    );
    await field('noempty').focus();
    await field('noempty').press('ControlOrMeta+a');
    await field('noempty').press('Backspace');
    await outside.click();
    const noempty = await model('noempty');

    if (noempty === null) findings.push({ kind: 'allowEmpty-false-clears', model: noempty, display: await field('noempty').inputValue() });
    else assert.equal(noempty, 0, 'allowEmpty=false commits a numeric value');
    checks.pointerFormAndUnavailable = true;
    const custom = await page.evaluate(() => {
        const names = ['custom-number', 'stock-number', 'neighbor-text'];

        return names.map((id) => {
            const el = document.getElementById(id),
                s = getComputedStyle(el),
                button = el.parentElement.querySelector('.p-inputnumber-button-up'),
                p = button ? getComputedStyle(button) : null;

            return { id, background: s.backgroundColor, color: s.color, border: s.borderTopColor, padding: s.paddingLeft, button: p ? { background: p.backgroundColor, color: p.color, border: p.borderTopColor } : null };
        });
    });

    if (!historical) {
        const [ours, native, neighbor] = custom;

        assert.deepEqual([ours.background, ours.color, ours.border, ours.padding], ['rgb(220, 234, 252)', 'rgb(34, 52, 75)', 'rgb(65, 101, 138)', '9px']);
        assert.deepEqual(ours.button, { background: 'rgb(40, 93, 131)', color: 'rgb(255, 255, 255)', border: 'rgb(35, 73, 101)' });
        for (const other of [native, neighbor]) assert.notEqual(other.background, ours.background);
        assert.notEqual(native.button.background, ours.button.background);
        assert.equal(await field('custom-number').getAttribute('data-tested-input'), 'true');
        assert.equal(await page.locator('[data-tested-control="up"]').count(), 1);
        assert.equal(await page.locator('[data-tested-control="down"]').count(), 1);
    }

    await shot('actual-final');
    assert.deepEqual(errors, []);

    return { observations, checks, custom, pictures, regions, findings, noempty, fontProof };
}

const rows = await runPackedAuraBrowser({
    name: 'inputnumber-state-matrix',
    fixture,
    verify,
    presetNames: names,
    useInstalledPackage: !historical,
    ...(historical ? { v10CssPath: 'resources/themes/' + historicalTheme + '/theme.css' } : {}),
    pageOptions: { viewport: { width: 1300, height: 1040 } }
});
const expected = historical ? 1 : 2 * (names.length + Number(names.includes('aura')));

assert.equal(rows.length, expected);
const discrepancies = [];

for (const stock of rows.filter((row) => row.mode === 'static')) {
    const runtime = rows.find((row) => row.theme === stock.theme && row.scheme === stock.scheme && row.mode === 'runtime');

    assert.ok(runtime);

    for (const frame of Object.keys(stock.observations)) {
        for (const [i, row] of stock.observations[frame].entries()) {
            const other = runtime.observations[frame][i],
                a = stripCoords(row),
                b = stripCoords(other);

            if (!isDeepStrictEqual(a, b)) discrepancies.push({ theme: stock.theme, scheme: stock.scheme, frame, id: row.id, fields: Object.keys(a).filter((k) => !isDeepStrictEqual(a[k], b[k])) });
        }
    }

    assert.deepEqual(stock.custom, runtime.custom, stock.theme + ' exact app scoped paint');
}

const summary = {
    contexts: rows.length,
    presets: names.length,
    workflows: rows.length,
    visualStates: rows.length * 64 * 4,
    screenshots: rows.length * 6,
    discrepancies,
    findings: Object.fromEntries([...new Set(rows.flatMap((r) => r.findings.map((x) => x.kind)))].map((kind) => [kind, rows.reduce((n, r) => n + r.findings.filter((x) => x.kind === kind).length, 0)]))
};

await writeFile(join(screenshots, 'inputnumber-summary.json'), JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, discrepancies: discrepancies.length }) + '\n');
