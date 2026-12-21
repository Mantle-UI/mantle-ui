/* InputMask browser matrix. Paste uses a local ClipboardEvent and trusted insertion, never the host clipboard. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useContext, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleContext, MantleProvider } from '@mantle-ui/react/api';
import { InputMask } from '@mantle-ui/react/inputmask';
import { InputText } from '@mantle-ui/react/inputtext';
import { FloatLabel } from '@mantle-ui/react/floatlabel';
import { definePreset } from '@mantle-ui/react/themes';
IMPORT_PRESET
const selected = PRESET, tokenSet = { background:'#e1ecfd',color:'#1d3654',borderColor:'#34567c',paddingX:'11px',paddingY:'7px' };
const custom = selected ? {preset:definePreset(selected.preset,{components:{inputmask:{root:tokenSet}}})}:undefined;
const customCss = selected ? {} : Object.fromEntries(Object.entries(tokenSet).map(([key,value])=>[
   '--mantle-inputmask-root-'+key.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),value
]));
const style=document.createElement('style');
style.textContent='body{margin:0}#canvas{box-sizing:border-box;width:1120px;padding:20px;font:14px/1.3 system-ui;background:var(--mantle-content-background,var(--surface-card,#fff));color:var(--mantle-text-color,var(--text-color,#202026))}'
  +'.plate{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:9px}.cell{display:grid;align-content:start;gap:4px}.cell input{width:100%;min-width:0;box-sizing:border-box;caret-color:transparent}'
  +'h2{font-size:15px;margin:12px 0}.lane{display:flex;align-items:flex-end;flex-wrap:wrap;gap:11px;margin:14px 0}.lane label{display:grid;gap:4px}.lane input{max-width:183px}'
  +'.lane button{font:13px system-ui}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}';
document.head.append(style);
window.proof={change:[],complete:[],focus:[],blur:[],paste:[],nativeInput:[],submission:[],pt:[],ref:null,caret:[]};
window.maskFocusEpoch={};
document.addEventListener('focusin',event=>{if(event.target instanceof HTMLInputElement)window.maskFocusEpoch[event.target.id]=window.proof.caret.length;},true);
// Observe the real native call without producing or changing a selection. Native Tab can select all before InputMask's timer.
const nativeSelection=HTMLInputElement.prototype.setSelectionRange;
HTMLInputElement.prototype.setSelectionRange=function(start,end,...options){
    const value=nativeSelection.call(this,start,end,...options);
    window.proof.caret.push({id:this.id,start:this.selectionStart,end:this.selectionEnd,value:this.value});
    return value;
};
document.addEventListener('paste',(event)=>window.proof.paste.push({id:event.target.id,text:event.clipboardData?.getData('text/plain'),trusted:event.isTrusted}),true);
document.addEventListener('input',(event)=>window.proof.nativeInput.push({id:event.target.id,kind:event.inputType,data:event.data,trusted:event.isTrusted}),true);
let caretRef;
const stateCases=['ltr','rtl'].flatMap(dir=>['outlined','filled'].flatMap(variant=>['empty','partial','complete'].flatMap(content=>['normal','invalid','readonly','disabled'].map(status=>{
    const id=[dir,variant,content,status].join('-');
    const invalid=status==='invalid', disabled=status==='disabled', readOnly=status==='readonly';
    return {dir,id,variant,status,content,invalid,disabled,readOnly};
}))));
const stock=({id,variant,status,dir,content,invalid,disabled,readOnly})=>h('label',{key:id,dir,className:'cell',htmlFor:id},status+' '+content,
  h(InputMask, {id,'data-audit-mask':id,mask:'999-99',slotChar:'_',autoClear:false,
  value:content==='complete'?'123-45':content==='partial'?'12':'',placeholder:'Enter a code',variant,invalid,disabled,readOnly,'aria-invalid':invalid||undefined}));
function Workflow() {
    const {inputStyle,setInputStyle}=useContext(MantleContext);
    const [mask,setMask]=useState('123-45'), [plain,setPlain]=useState(''), [keep,setKeep]=useState(''), [optional,setOptional]=useState(''), [rtl,setRtl]=useState('');
    const [float,setFloat]=useState('');
    const pack=(kind,id,event)=>({kind,id,value:event.value, target:event.target, trusted:event.originalEvent?.isTrusted ?? null});
    const options=(id,value,setValue)=>({ id,value, mask:'999-99',name:id, placeholder:'Enter a code',
        onChange:event=>{window.proof.change.push(pack('change',id,event));setValue(event.value??'');},
        onComplete:event=>window.proof.complete.push(pack('complete',id,event)),
        onFocus:event=>window.proof.focus.push([id,event.target.id]),
        onBlur:event=>window.proof.blur.push([id,event.target.id])
    });
    const output=(id,value)=>h('output',{className:'sr',id:id+'-model'},value);
    const row=(id,label,options,model)=>h('label',{htmlFor:id},label,h(InputMask,options),output(id,model));
    const key=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
    return h('section',{id:'journey'},h('h2',null,'Edit masks'),
        h('form',{id:'format',onSubmit:event=>{event.preventDefault(); window.proof.submission.push(Object.fromEntries(new FormData(event.currentTarget).entries()));}},
            h('div',{className:'lane'},
                key('before','Before'),
                row('caret-mask','Repair a code',{...options('caret-mask',mask,setMask),ref:node=>{caretRef=node},
                  pt:{root:{'data-pt':'mask-root',onFocus:event=>window.proof.pt.push(event.target.id)}}},mask),
                row('plain-mask','Clear on blur',options('plain-mask',plain,setPlain),plain),
                row('keep-mask','Retain partial',{...options('keep-mask',keep,setKeep),autoClear:false,slotChar:'*',invalid:true,'aria-invalid':true},keep),
                h('label',{id:'optional-label',htmlFor:'optional-mask'},'Optional letter and digits',
                    h(InputMask,{...options('optional-mask',optional,setOptional),mask:'aa-99?9',slotChar:'*',unmask:true,'aria-labelledby':'optional-label'}),output('optional-mask',optional)),
                key('outside','Outside')),
            h('div',{className:'lane'},
                h('label',{dir:'rtl',htmlFor:'rtl-mask'},'RTL code',
                    h(InputMask,{...options('rtl-mask',rtl,setRtl),mask:'99/99','aria-label':'RTL mask'}),output('rtl-mask',rtl)),
                h('label',{htmlFor:'read-only'},'Read-only',h(InputMask,{id:'read-only',name:'readonly',mask:'999-99',value:'123-45',readOnly:true})),
                h('label',{htmlFor:'disabled'},'Disabled',h(InputMask,{id:'disabled',name:'excluded',mask:'999-99',value:'123-45',disabled:true})),
                h('label',{htmlFor:'required'},'Required',h(InputMask,{id:'required',name:'requiredMask',mask:'999-99',value:'123-45',required:true})),
                h('button',{id:'submit',type:'submit'},'Submit'))),
        h('div',{className:'lane'},
            key('replace','Replace via model',()=>{setOptional('XY789');}),
            key('focus-via-ref','Focus via ref',()=>{
                const exposed=caretRef;
                const hasGetElement=typeof exposed.getElement==='function';
                exposed.focus();
                const target=hasGetElement?exposed.getElement():exposed;
                window.proof.ref={id:target?.id??null,isNative:exposed instanceof HTMLInputElement,hasGetElement};
            }),
            key('global','Flip filled',()=>setInputStyle(inputStyle==='filled'?'outlined':'filled')),
            h(InputMask,{id:'global-default',mask:'99/99',placeholder:'Inherit fill','aria-label':'Inherit fill'}),
            h(InputMask,{id:'global-explicit',mask:'99/99',variant:'outlined',placeholder:'Explicit outlined','aria-label':'Explicit outlined'}),
            h(FloatLabel,null,h(InputMask,{id:'float-mask',mask:'99/99/9999',slotChar:'mm/dd/yyyy',value:float,onChange:e=>setFloat(e.value??'')}),
               h('label',{htmlFor:'float-mask'},'Masked date'))));
}
function Demo() {
    return h(MantleProvider,{themeMode:'controlled',value:{theme:selected,inputStyle:'outlined'}},
        h('main',{id:'canvas'},
            ...['ltr','rtl'].map(dir=>h('section',{key:dir,dir},h('h2',null,dir.toUpperCase()),
                h('div',{className:'plate'},...stateCases.filter(row=>row.dir===dir).map(stock)))),
            h('section',null,h('h2',null,'Consumer overrides'),
                h(MantleProvider,{themeMode:'controlled',value:{theme:custom}},
                    h('div',{className:'lane',style:customCss},
                        h(InputMask,{id:'custom-mask',mask:'999-99',value:'123-45','aria-label':'Custom masked input'}),
                        h(InputText,{id:'custom-text',value:'Unchanged',readOnly:true,'aria-label':'Neighbour text input'})))),
            h(Workflow)));
}
createRoot(document.getElementById('app')).render(h(Demo));
`;

const packageRoot = process.argv[2];
const browser = process.env.MANTLE_TEST_BROWSER;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const smoke = process.env.MANTLE_TEST_INPUTMASK_SMOKE === '1';
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const historicTheme = process.env.MANTLE_TEST_THEMES;
const historicCss = process.env.MANTLE_TEST_V10_CSS_PATH;
const shardValue = process.env.MANTLE_TEST_INPUTMASK_SHARD;
const shard = shardValue === undefined ? null : Number(shardValue);
const canvases = new Map();
const frames = [
    { name: 'rest', pseudo: [] },
    { name: 'hover', pseudo: ['hover'] },
    { name: 'focus', pseudo: ['focus', 'focus-visible'] }
];

assert.ok(packageRoot && screenshots && consumer && browser && existsSync(browser));
assert.match(browser, /(?:chrome|chrome-headless-shell)\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE ?? 'chromium', 'chromium');
assert.ok(shard === null || [0, 1].includes(shard));
const load = createRequire(join(consumer, 'package.json'));

assert.match(load('react/package.json').version, /^19\./);
assert.match(load('react-dom/package.json').version, /^19\./);
await mkdir(screenshots, { recursive: true });

const manifest = historical ? [] : JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const all = historical ? [historicTheme] : smoke ? ['aura', 'lara-light-indigo', 'bootstrap4-dark-blue'] : ['aura', ...manifest.map(({ name }) => name).filter((name) => name !== 'aura')];
const names = shard === null ? all : all.filter((_, index) => index % 2 === shard);
const expectedContexts = historical ? 1 : process.env.MANTLE_TEST_FIXED_SCHEME_ONCE === '1' ? 2 * (names.length + Number(names.includes('aura'))) : 4 * names.length;
const fixtureSource = historical ? fixture.replace("import { definePreset } from '@mantle-ui/react/themes';", '') : fixture;

function readStyles(nodes) {
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    const rgb = (value) => {
        c.clearRect(0, 0, 1, 1);
        c.fillStyle = 'transparent';
        c.fillStyle = value;
        c.fillRect(0, 0, 1, 1);

        return Array.from(c.getImageData(0, 0, 1, 1).data);
    };

    const blend = ([r, g, b, a], back) => [r, g, b].map((x, i) => (x * a) / 255 + back[i] * (1 - a / 255));
    const lum = (samples) =>
        samples.reduce((sum, c, i) => {
            const n = c / 255;

            return sum + [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
        }, 0);

    const contrast = (a, b) => {
        const [x, y] = [lum(a), lum(b)];

        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };

    const canvas = rgb(getComputedStyle(document.getElementById('canvas')).backgroundColor).slice(0, 3);

    return nodes.map((el) => {
        const paint = getComputedStyle(el),
            placeholder = getComputedStyle(el, '::placeholder'),
            box = el.getBoundingClientRect();
        const bg = blend(rgb(paint.backgroundColor), canvas);
        const text = contrast(blend(rgb(paint.color), bg), bg);
        const mark = rgb(placeholder.color);

        mark[3] *= Number(placeholder.opacity);
        const muted = contrast(blend(mark, bg), bg);

        return {
            id: el.id,
            dir: paint.direction,
            alignment: paint.textAlign,
            value: el.value,
            state: { invalid: el.getAttribute('aria-invalid'), disabled: el.disabled, readonly: el.readOnly },
            foreground: paint.color,
            background: paint.backgroundColor,
            image: paint.backgroundImage,
            placeholder: placeholder.color,
            placeholderOpacity: placeholder.opacity,
            border: paint.border,
            borderColor: paint.borderTopColor,
            borderWidth: paint.borderTopWidth,
            outline: paint.outlineStyle === 'none' ? 'none' : paint.outline,
            shadow: paint.boxShadow,
            opacity: paint.opacity,
            font: paint.fontSize,
            padding: paint.padding,
            height: box.height,
            width: box.width,
            contrast: { text, muted },
            xy: [box.x, box.y]
        };
    });
}

const report = await runPackedAuraBrowser({
    fixture: fixtureSource,
    presetNames: names,
    useInstalledPackage: !historical,
    name: 'inputmask-state-matrix',
    ...(historicCss ? { v10CssPath: historicCss } : {}),
    pageOptions: { viewport: { width: 1160, height: 1040 } },
    async verify(page, url, mode, scheme, theme) {
        const scene = [theme, scheme, mode].join('-');
        const pictures = {};
        const regions = {};
        const observations = {};
        const findings = [];

        await page.goto(url);
        await page.getByRole('textbox', { name: 'Repair a code' }).waitFor();
        await page.evaluate(() => document.fonts.ready);
        const canvas = await page.locator('#canvas').evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }));
        const appearance = theme + '/' + scheme;

        if (mode === 'static') canvases.set(appearance, canvas);

        if (mode === 'runtime') {
            const reference = canvases.get(appearance);

            assert.ok(reference, appearance);
            await page.locator('#canvas').evaluate((el, paint) => {
                el.style.backgroundColor = paint.background;
                el.style.color = paint.color;
            }, reference);
        }

        const photo = async (name) => {
            const f = join(screenshots, scene + '-' + name + '.png');

            regions[name] = await page.locator(name.startsWith('real-') ? '#journey input.p-inputmask' : '#canvas input[data-audit-mask]').evaluateAll((nodes) => {
                const origin = document.getElementById('canvas').getBoundingClientRect();

                return nodes.map((el) => {
                    const b = el.getBoundingClientRect();

                    return { id: el.id, x: b.x - origin.x, y: b.y - origin.y, width: b.width, height: b.height };
                });
            });
            await page.locator('#canvas').screenshot({ path: f, animations: 'disabled' });
            pictures[name] = f;
        };

        const session = await page.context().newCDPSession(page);

        await session.send('DOM.enable');
        await session.send('CSS.enable');
        const { root } = await session.send('DOM.getDocument');
        const { nodeIds } = await session.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'input[data-audit-mask]' });
        const audit = page.locator('input[data-audit-mask]');
        const disabled = await audit.evaluateAll((fields) => fields.map((field) => field.disabled));

        assert.equal(nodeIds.length, 48);

        for (const { name, pseudo } of frames) {
            await Promise.all(nodeIds.map((id, i) => session.send('CSS.forcePseudoState', { nodeId: id, forcedPseudoClasses: disabled[i] && name === 'focus' ? [] : pseudo })));
            observations[name] = await audit.evaluateAll(readStyles);
            await photo(name);
        }

        await Promise.all(nodeIds.map((nodeId) => session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
        await session.detach();

        for (const frame of frames) {
            for (const row of observations[frame.name]) {
                const [dir, variant, kind, status] = row.id.split('-');

                assert.equal(row.dir, dir, scene + '/' + row.id);
                assert.equal(row.value, { empty: '', partial: '12_-__', complete: '123-45' }[kind], scene + '/' + row.id);
                assert.equal(row.state.disabled, status === 'disabled');
                assert.equal(row.state.readonly, status === 'readonly');
                assert.equal(row.state.invalid, status === 'invalid' ? 'true' : null);
                assert.ok(row.width > 0 && row.height > 0, scene + '/' + row.id);
                const rest = observations.rest.find((field) => field.id === row.id);

                if (status === 'disabled') {
                    assert.deepEqual([row.background, row.border, row.outline, row.shadow], [rest.background, rest.border, rest.outline, rest.shadow]);
                }

                if (status !== 'disabled') {
                    const value = kind === 'empty' ? row.contrast.muted : row.contrast.text;

                    if (value < 4.5) findings.push({ kind: kind === 'empty' ? 'placeholder-contrast' : 'value-contrast', frame: frame.name, id: row.id, value });

                    if (frame.name === 'focus' && row.border === rest.border && row.shadow === rest.shadow && row.outline === rest.outline) {
                        findings.push({ kind: 'no-visible-focus-change', id: row.id, variant });
                    }
                }
            }
        }

        const customPaint = await page.locator('#custom-mask,#custom-text').evaluateAll(readStyles);

        if (!historical) {
            const [masked, text] = customPaint;
            const stockBorder = observations.rest.find((field) => field.id === 'ltr-outlined-complete-normal');

            assert.deepEqual([masked.background, masked.foreground, masked.borderColor, masked.padding], ['rgb(225, 236, 253)', 'rgb(29, 54, 84)', 'rgb(52, 86, 124)', '7px 11px']);
            assert.equal(masked.borderWidth, stockBorder.borderWidth, 'Overriding border color must preserve this preset’s native border width.');
            assert.notEqual(text.background, masked.background, 'InputMask tokens must not restyle neighbouring InputText');
        }

        const states = {};
        const field = (id) => page.locator('#' + id);
        const state = (id) => field(id).evaluate((el) => ({ input: el.value, selection: [el.selectionStart, el.selectionEnd], dir: getComputedStyle(el).direction }));
        const model = async (id) => (await page.locator('#' + id + '-model').textContent()) ?? '';
        const initially = (id, value, start, end) =>
            page.waitForFunction(
                ({ id, value, start, end }) => {
                    const el = document.getElementById(id);
                    const first = window.maskFocusEpoch[id];
                    const observed = window.proof.caret.slice(first).some((item) => item.id === id && item.start === start && item.end === end && item.value === value);

                    return Number.isInteger(first) && observed && el === document.activeElement && el.value === value && el.selectionStart === start && el.selectionEnd === end;
                },
                { id, value, start, end }
            );

        await field('before').focus();
        await page.keyboard.press('Tab');
        await initially('caret-mask', '123-45', 0, 6);
        states.initialCaret = await state('caret-mask');
        assert.equal(await field('caret-mask').getAttribute('data-pt'), 'mask-root');
        await field('caret-mask').press('End');
        await field('caret-mask').press('Backspace');
        assert.deepEqual(await state('caret-mask'), { input: '123-4_', selection: [5, 5], dir: 'ltr' });
        await photo('real-caret-backspace');
        assert.deepEqual(await state('caret-mask'), { input: '123-4_', selection: [5, 5], dir: 'ltr' });
        await page.keyboard.press('9');
        assert.equal(await field('caret-mask').inputValue(), '123-49');
        await field('caret-mask').press('Tab');
        assert.equal(await model('caret-mask'), '123-49');
        await initially('plain-mask', '___-__', 0, 0);
        await field('plain-mask').pressSequentially('x12');
        assert.equal(await field('plain-mask').inputValue(), '12_-__');
        await field('outside').click();
        states.cleared = { input: await field('plain-mask').inputValue(), model: await model('plain-mask') };
        assert.deepEqual(states.cleared, { input: '', model: '' });
        await field('keep-mask').focus();
        await initially('keep-mask', '***-**', 0, 0);
        await field('keep-mask').pressSequentially('12');
        await field('outside').click();
        states.retained = { input: await field('keep-mask').inputValue(), model: await model('keep-mask') };
        assert.deepEqual(states.retained, { input: '12*-**', model: '12*-**' });
        await photo('real-incomplete-retained');

        await page.getByRole('textbox', { name: 'Optional letter and digits' }).focus();
        await initially('optional-mask', '**-***', 0, 0);
        await field('optional-mask').pressSequentially('AB12');
        await field('outside').click();
        states.optional = { input: await field('optional-mask').inputValue(), model: await model('optional-mask') };
        assert.deepEqual(states.optional, { input: 'AB-12', model: 'AB12' });
        assert.ok(await page.evaluate(() => window.proof.complete.some((e) => e.id === 'optional-mask' && e.value === 'AB12')), 'The optional tail never prevents completion.');
        await field('replace').click();
        states.external = { input: await field('optional-mask').inputValue(), model: await model('optional-mask') };
        assert.deepEqual(states.external, { input: 'XY-789', model: 'XY789' });
        await field('optional-mask').focus();
        await initially('optional-mask', 'XY-789', 0, 6);
        await field('optional-mask').press('Control+a');
        const inbound = 'CD-345';

        await field('optional-mask').evaluate((el, data) => {
            const transfer = new DataTransfer();

            transfer.setData('text/plain', data);
            el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: transfer, bubbles: true, cancelable: true }));
        }, inbound);
        // Deliver the normal browser input that follows a paste, without altering the computer's clipboard.
        await page.keyboard.insertText(inbound);
        await field('outside').click();
        states.pasted = { input: await field('optional-mask').inputValue(), model: await model('optional-mask') };
        assert.deepEqual(states.pasted, { input: 'CD-345', model: 'CD345' });
        await photo('real-paste-delivery');

        await page.getByRole('textbox', { name: 'RTL mask' }).focus();
        await initially('rtl-mask', '__/__', 0, 0);
        await field('rtl-mask').pressSequentially('2468');
        assert.deepEqual(await state('rtl-mask'), { input: '24/68', selection: [5, 5], dir: 'rtl' });
        await field('rtl-mask').press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'read-only');
        await field('read-only').pressSequentially('999');
        assert.equal(await field('read-only').inputValue(), '123-45');
        await field('read-only').press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'required');
        assert.equal(await field('disabled').inputValue(), '123-45');
        assert.equal(await field('required').getAttribute('required'), '');
        await field('submit').click();
        const form = await page.evaluate(() => window.proof.submission.at(-1));

        assert.deepEqual(form, { 'caret-mask': '123-49', 'plain-mask': '', 'keep-mask': '12*-**', 'optional-mask': 'CD-345', 'rtl-mask': '24/68', readonly: '123-45', requiredMask: '123-45' });

        await field('focus-via-ref').click();
        await initially('caret-mask', '123-49', 0, 6);
        await field('caret-mask').press('End');
        await field('caret-mask').press('Backspace');
        assert.equal(await field('caret-mask').inputValue(), '123-4_');
        await field('caret-mask').press('Escape');
        await page.waitForFunction(() => document.getElementById('caret-mask').value === '123-49');
        states.escape = { input: await field('caret-mask').inputValue(), model: await model('caret-mask') };
        assert.deepEqual(states.escape, { input: '123-49', model: '123-49' });
        await field('global').click();
        states.globalFill = {
            inherited: await field('global-default').evaluate((el) => el.classList.contains('p-variant-filled')),
            explicitlyOutlined: await field('global-explicit').evaluate((el) => el.classList.contains('p-variant-filled'))
        };
        assert.equal(states.globalFill.inherited, true);

        if (states.globalFill.explicitlyOutlined) {
            findings.push({ kind: 'explicit-outlined-overridden-by-global-filled', actual: states.globalFill });
        }

        await photo('real-global-filled');
        await field('float-mask').focus();
        await initially('float-mask', 'mm/dd/yyyy', 0, 0);
        await field('float-mask').pressSequentially('12312026');
        assert.equal(await field('float-mask').inputValue(), '12/31/2026');

        const proof = await page.evaluate(() => window.proof);

        assert.equal(proof.ref?.id, 'caret-mask');

        if (!proof.ref.hasGetElement) {
            findings.push({ kind: 'callback-ref-missing-imperative-getElement', actual: proof.ref });
        }

        assert.ok(proof.pt.length >= 2 && proof.pt.every((id) => id === 'caret-mask'));
        assert.deepEqual(proof.paste, [{ id: 'optional-mask', text: inbound, trusted: false }]);
        assert.ok(proof.nativeInput.some(({ id, data, trusted }) => id === 'optional-mask' && data === inbound && trusted));
        assert.ok(proof.change.some((entry) => entry.id === 'caret-mask' && entry.trusted && entry.target.id === 'caret-mask' && entry.target.name === 'caret-mask' && entry.target.value === '123-49'));
        assert.ok(proof.focus.some(([id, target]) => id === 'optional-mask' && target === id) && proof.blur.some(([id, target]) => id === 'optional-mask' && target === id));

        return { canvas, observations, customPaint, states, proof, findings, pictures, regions };
    }
});
const key = (row) => [row.theme, row.scheme].join('/');
const normalize = (row) => Object.fromEntries(Object.entries(row.observations).map(([state, values]) => [state, values.map(({ xy, ...value }) => value)]));
const discrepancies = [];

for (const classic of report.filter((row) => row.mode === 'static')) {
    const runtime = report.find((row) => row.mode === 'runtime' && key(row) === key(classic));

    assert.ok(runtime, key(classic));
    const raw = normalize(classic),
        tokenized = normalize(runtime);

    for (const [frame, fields] of Object.entries(raw)) {
        for (const [index, field] of fields.entries()) {
            const other = tokenized[frame][index];
            const keys = Object.keys(field).filter((key) => !isDeepStrictEqual(field[key], other[key]));

            if (keys.length) discrepancies.push({ theme: classic.theme, scheme: classic.scheme, frame, id: field.id, static: field, runtime: other, keys });
        }
    }

    assert.deepEqual(classic.states, runtime.states);
}

assert.equal(report.length, expectedContexts);
const summary = {
    contexts: report.length,
    names: names.length,
    workflows: report.length,
    states: report.length * 48 * frames.length,
    screenshots: report.reduce((current, row) => current + Object.keys(row.pictures).length, 0),
    discrepancies,
    findingCounts: Object.fromEntries([...new Set(report.flatMap((row) => row.findings.map((item) => item.kind)))].map((kind) => [kind, report.reduce((count, row) => count + row.findings.filter((item) => item.kind === kind).length, 0)]))
};

await writeFile(join(screenshots, 'inputmask-summary.json'), JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, discrepancies: discrepancies.length }) + '\n');
assert.equal(discrepancies.length, 0, 'Mounted InputMask paint must match across CSS and tokens.');
