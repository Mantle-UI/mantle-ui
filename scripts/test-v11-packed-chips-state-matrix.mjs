import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const legacyPreset = process.env.MANTLE_TEST_LEGACY_THEME;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Chips } from '@mantle-ui/react/chips';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const options={theme:PRESET,cssTransition:false,ripple:false};
const css=document.createElement('style');css.textContent=':root,body{color-scheme:only light}body{margin:0;padding:16px;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.capture{padding:10px;display:grid;max-width:560px;gap:8px}.capture label{display:block}.row{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap}.wide{width:360px}.wide .p-chips-multiple-container,.narrow .p-chips-multiple-container{width:100%;box-sizing:border-box}.narrow{width:208px}.outline-control{padding:4px 8px;font:inherit;color:#132741;background:#deebfa;border:1px solid #718ca3;border-radius:4px}.template-dot{display:inline-block;width:.65em;height:.65em;border-radius:50%;background:#a93468;margin-inline-end:.4em}.inline-text{display:inline-flex;align-items:center}.unstyled-fixture{padding:4px;border:1px dashed #7b8ea3}.custom-icon{width:1em;height:1em;fill:currentColor}';
document.head.append(css);
const pt={root:{'data-pt':'root'},container:({state})=>({'data-pt':'container','data-pt-focused':String(state.focused)}),token:{'data-pt':'token'},label:{'data-pt':'label'},removeTokenIcon:{'data-pt':'remove'},inputToken:{'data-pt':'inputToken'},input:{'data-pt':'input'}};
const wrap=['One item','Second key','Third note','Fourth entry','Fifth'];
function Editor({id,initial=[],inputRef,rootRef,locked,bindName='label',extra={}}){
 const [value,setValue]=useState(initial);
 const [events,setEvents]=useState([]);
 const attach=(event)=>({kind:'change',items:event.value,id:event.target.id,name:event.target.name,type:event.originalEvent.type,stop:typeof event.stopPropagation,prevent:typeof event.preventDefault});
 const output=(item)=>setEvents(old=>[...old,item]);
 const field=id+'-input';
 const label=id+' label';
 return h('div',{className:'sample'},bindName==='label'?h('label',{htmlFor:field},label):bindName==='external'?h('span',{id:id+'-label'},label):null,
  h(Chips,{id,inputId:field,inputRef,ref:rootRef,name:id+' name',value,placeholder:'New item',className:'wide',pt,ariaLabel:id+' entries',
    'aria-label':bindName==='direct'?label:undefined,'aria-labelledby':bindName==='external'?id+'-label':undefined,
    onAdd:(event)=>{output({kind:'add',item:event.value});return event.value!=='Veto';},
    onChange:(event)=>{output(attach(event));if(!locked){setValue(event.value);}},
    onRemove:(event)=>output({kind:'remove',item:event.value}),
    onFocus:()=>output({kind:'focus'}),onBlur:()=>output({kind:'blur'}),
    ...extra}),
  h('output',{id:id+'-state',hidden:true},JSON.stringify({value,events})));
}
const removeIcon=(opts)=>{const props=opts.iconProps||opts;return h('svg',{...props,viewBox:'0 0 16 16','data-custom-remove':'true',className:(props.className||'')+' custom-icon'},h('path',{d:'M3 7h10v2H3z'}));};
function App(){
 const ref=useRef(null),inputRef=useRef(null);
 return h('main',{id:'audit','data-react-version':version},
  h('section',{id:'primary-shot',className:'capture'},
   h('button',{id:'before',className:'outline-control'},'Before chips'),
   h(Editor,{id:'main',initial:['Alpha'],inputRef,rootRef:ref,extra:{max:3,separator:',',allowDuplicate:false}}),
   h('button',{id:'after',className:'outline-control'},'After chips')),
  h('section',{id:'inputs-shot',className:'capture'},
   h(Editor,{id:'empty',bindName:'external'}),
   h(Editor,{id:'filled',initial:['Filled'],bindName:'direct',extra:{variant:'filled'}}),
   h(Editor,{id:'invalid',initial:['Invalid'],extra:{invalid:true,'aria-invalid':'true'}}),
   h(Editor,{id:'disabled',initial:['Disabled'],extra:{disabled:true}}),
   h(Editor,{id:'readonly',initial:['Read only'],extra:{readOnly:true}})),
  h('section',{id:'template-shot',className:'capture'},
   h(Editor,{id:'template',initial:['Pinned','Remove me'],extra:{itemTemplate:(value)=>h('span',{className:'inline-text','data-template':value},h('span',{className:'template-dot','aria-hidden':'true'}),'Item '+value),removeIcon,removable:({value})=>value!=='Pinned'}})),
  h('section',{id:'writing-shot',className:'capture'},
   h(Editor,{id:'blur',extra:{addOnBlur:true}}),
   h(Editor,{id:'veto',extra:{addOnBlur:true}}),
   h(Editor,{id:'numeric',extra:{max:2,separator:',',keyfilter:'int',allowDuplicate:false}}),
   h(Editor,{id:'duplicates',initial:['Echo'],extra:{separator:','}}),
   h(Editor,{id:'controlled-stop',initial:['Fixed'],locked:true}),
   h(Editor,{id:'keyboard',initial:['First','Second','Third']}),
   h(Editor,{id:'rtl',initial:wrap,extra:{className:'narrow',pt:{...pt,root:{...pt.root,dir:'rtl'}}}})),
  h('section',{id:'style-shot',className:'capture'},
   h(Editor,{id:'scoped',initial:['Scoped'],extra:{
    style:options.theme?undefined:{'--mantle-chips-token-background':'#4a194b','--mantle-chips-token-color':'#fff','--mantle-chips-token-icon-color':'#e7f1be','--mantle-chips-input-placeholder-color':'#663184'},
    dt:options.theme?{token:{background:'#4a194b',color:'#fff'},tokenIcon:{color:'#e7f1be'},input:{placeholderColor:'#663184'}}:undefined
   }}),
   h(Editor,{id:'tip',extra:{tooltip:'Chip helper',tooltipOptions:{showDelay:0,position:'top'}}}),
   h(Editor,{id:'unstyled',initial:['Plain'],extra:{unstyled:true,className:'unstyled-fixture'}})),
  h('button',{id:'focus-ref',className:'outline-control',onClick:()=>{ref.current.focus();document.querySelector('#ref-data').textContent=JSON.stringify([ref.current.getElement().id,ref.current.getInput().id,ref.current.getInput()===inputRef.current]);}},'Inspect chips ref'),
  h('output',{id:'ref-data',hidden:true}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:options},h(App)));
`
].join('\n');

async function paint(root) {
    return await root.evaluate((el) => {
        const list = el.querySelector('[data-pt=container]'),
            input = el.querySelector('input'),
            token = list.querySelector('[data-pt=token]'),
            icon = token && token.querySelector('.p-chips-token-icon');
        const l = getComputedStyle(list),
            i = getComputedStyle(input),
            ph = getComputedStyle(input, '::placeholder');
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        function rgba(colors) {
            ctx.clearRect(0, 0, 1, 1);
            for (const color of colors) {
                ctx.fillStyle = color;
                ctx.fillRect(0, 0, 1, 1);
            }
            return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        }
        const body = getComputedStyle(document.body).backgroundColor;
        const base = [body, l.backgroundColor];
        const luminance = (rgb) =>
            rgb
                .map((v) => v / 255)
                .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                .reduce((sum, v, n) => sum + v * [0.2126, 0.7152, 0.0722][n], 0);
        const ratio = (foreground, background) => {
            const a = luminance(rgba([...background, foreground])),
                b = luminance(rgba(background));
            return Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(3));
        };
        const skin = (node) => {
            const s = getComputedStyle(node);
            return { background: s.backgroundColor, color: s.color, border: s.borderColor, shadow: s.boxShadow, outline: s.outlineStyle + ' ' + s.outlineWidth, opacity: s.opacity };
        };
        const tokenData = token ? skin(token) : null;
        const iconData = icon ? skin(icon) : null;
        return {
            list: skin(list),
            input: skin(input),
            root: skin(el),
            placeholder: ph.color,
            ratios: {
                input: ratio(i.color, [...base, i.backgroundColor]),
                placeholder: ratio(ph.color, [...base, i.backgroundColor]),
                token: token ? ratio(tokenData.color, [...base, tokenData.background]) : null,
                icon: icon ? ratio(iconData.color, [...base, tokenData.background]) : null
            },
            token: tokenData,
            icon: iconData
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        frames = {},
        details = {};
    const panel = (name) => page.locator('#' + name);
    const input = (name) => page.locator('#' + name + '-input');
    const list = (name) => panel(name).getByRole('listbox');
    const tokens = (name) => list(name).getByRole('option');
    const values = async (name) => JSON.parse(await page.locator('#' + name + '-state').textContent()).value;
    const events = async (name) => JSON.parse(await page.locator('#' + name + '-state').textContent()).events;
    const observation = (kind, pass, data) => {
        if (!pass) {
            findings.push({ kind, ...data });
        }
    };
    const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    await panel('main').evaluate((el) => {
        const css = getComputedStyle(el);
        document.documentElement.style.setProperty('--audit-bg', css.getPropertyValue('--mantle-surface-ground').trim() || css.getPropertyValue('--surface-ground').trim() || '#fff');
        document.documentElement.style.setProperty('--audit-fg', css.getPropertyValue('--mantle-text-color').trim() || css.getPropertyValue('--text-color').trim() || '#111');
    });
    async function frame(selector, state) {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const bytes = await page.locator(selector).screenshot({ path: join(directory, file), animations: 'disabled', scale: 'css' });
        frames[state] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    const paste = async (id, value) =>
        await input(id).evaluate((el, text) => {
            const data = new DataTransfer();
            data.setData('text/plain', text);
            return el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
        }, value);
    const type = async (id, text, key = 'Enter') => {
        await input(id).pressSequentially(text);
        if (key) {
            await input(id).press(key);
        }
        await settle();
    };
    assert.equal(await panel('main').getAttribute('data-pt'), 'root');
    assert.equal(await panel('main').getByRole('textbox', { name: 'main label' }).count(), 1);
    assert.equal(await panel('empty').getByRole('textbox', { name: 'empty label' }).count(), 1);
    assert.equal(await panel('filled').getByRole('textbox', { name: 'filled label' }).count(), 1);
    assert.equal(await list('main').getAttribute('aria-orientation'), 'horizontal');
    assert.equal(await tokens('main').first().getAttribute('aria-label'), 'Alpha');
    assert.equal(await tokens('main').first().getAttribute('aria-selected'), 'true');
    assert.equal(await tokens('main').first().getAttribute('aria-setsize'), '1');
    assert.equal(await tokens('main').first().getAttribute('aria-posinset'), '1');
    assert.equal(await input('invalid').getAttribute('aria-invalid'), 'true');
    assert.equal(await input('main').getAttribute('data-pt'), 'input');
    assert.equal(await panel('main').locator('[data-pt=inputToken]').count(), 1);
    assert.equal(await panel('main').locator('[data-pt=label]').count(), 1);

    details.rest = await paint(panel('main'));
    details.states = { empty: await paint(panel('empty')), filled: await paint(panel('filled')), invalid: await paint(panel('invalid')), disabled: await paint(panel('disabled')), readonly: await paint(panel('readonly')) };
    for (const [part, ratio] of Object.entries(details.rest.ratios)) {
        if (ratio !== null && ratio < (part === 'icon' ? 3 : 4.5)) {
            findings.push({ kind: 'chips-default-contrast', part, ratio });
        }
    }
    await frame('#inputs-shot', 'empty-filled-invalid-disabled-readonly');
    await frame('#primary-shot', 'idle-populated');
    await input('main').hover();
    details.hover = await paint(panel('main'));
    await frame('#primary-shot', 'hover-outlined');
    await page.mouse.move(1, 1);
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await input('main').evaluate((el) => el === document.activeElement && el.matches(':focus-visible')));
    details.focus = await paint(panel('main'));
    observation('chips-keyboard-focus-no-visible-field-change', JSON.stringify(details.rest.list) !== JSON.stringify(details.focus.list), { rest: details.rest.list, focus: details.focus.list });
    await frame('#primary-shot', 'input-keyboard-focus');
    await input('invalid').focus();
    assert.equal(await input('invalid').getAttribute('aria-invalid'), 'true');
    details.invalidFocus = await paint(panel('invalid'));
    if (!legacy) {
        assert.equal(details.invalidFocus.list.border, details.states.invalid.list.border);
    }
    await frame('#inputs-shot', 'invalid-focus');

    await type('main', 'Beta,', null);
    assert.deepEqual(await values('main'), ['Alpha', 'Beta']);
    await type('main', 'Alpha,', null);
    assert.deepEqual(await values('main'), ['Alpha', 'Beta']);
    await type('main', 'Gamma');
    assert.deepEqual(await values('main'), ['Alpha', 'Beta', 'Gamma']);
    assert.ok(await input('main').isDisabled());
    await frame('#primary-shot', 'max-reached');
    await tokens('main').getByText('Gamma', { exact: true }).locator('..').locator('[data-pt=remove]').click();
    assert.ok(await input('main').isEnabled());
    assert.deepEqual(await values('main'), ['Alpha', 'Beta']);
    await input('main').press('Backspace');
    assert.deepEqual(await values('main'), ['Alpha']);
    const mainEvents = await events('main');
    assert.deepEqual(
        mainEvents.filter((e) => e.kind === 'add').map((e) => e.item),
        ['Beta', 'Gamma']
    );
    assert.deepEqual(
        mainEvents.filter((e) => e.kind === 'remove').map((e) => e.item),
        ['Gamma', 'Beta']
    );
    assert.ok(mainEvents.filter((e) => e.kind === 'change').every((e) => e.name === 'main name' && e.id === 'main' && e.prevent === 'function' && e.stop === 'function'));
    await page.locator('#focus-ref').click();
    assert.ok(await input('main').evaluate((el) => document.activeElement === el));
    assert.deepEqual(JSON.parse(await page.locator('#ref-data').textContent()), ['main', 'main-input', true]);

    assert.ok(await input('disabled').isDisabled());
    assert.equal(await panel('disabled').locator('[data-pt=remove]').count(), 0);
    assert.ok(await input('readonly').evaluate((el) => el.readOnly && !el.disabled));
    await input('readonly').press('Backspace');
    await paste('readonly', 'Broken,rule');
    assert.deepEqual(await values('readonly'), ['Read only']);
    assert.equal(await panel('readonly').locator('[data-pt=remove]').count(), 0);
    const template = panel('template');
    assert.equal(await template.getByText('Item Pinned', { exact: true }).count(), 1);
    assert.equal(await template.getByText('Item Remove me', { exact: true }).count(), 1);
    assert.equal(await template.locator('[data-custom-remove]').count(), 1);
    await frame('#template-shot', 'template-removable-and-pinned');
    await template.locator('[data-custom-remove]').click();
    assert.deepEqual(await values('template'), ['Pinned']);
    await input('template').press('Backspace');
    assert.deepEqual(await values('template'), ['Pinned']);

    await type('blur', 'Blur saved', null);
    await page.locator('#after').focus();
    assert.deepEqual(await values('blur'), ['Blur saved']);
    assert.ok((await events('blur')).some((e) => e.kind === 'blur'));
    await type('veto', 'Veto');
    assert.deepEqual(await values('veto'), []);
    assert.ok((await events('veto')).some((e) => e.kind === 'add' && e.item === 'Veto'));
    await type('duplicates', 'Echo,', null);
    assert.deepEqual(await values('duplicates'), ['Echo', 'Echo']);
    await type('controlled-stop', 'Ignored');
    assert.deepEqual(await values('controlled-stop'), ['Fixed']);
    assert.ok((await events('controlled-stop')).some((e) => e.kind === 'change' && e.items.includes('Ignored')));
    await input('numeric').focus();
    await input('numeric').pressSequentially('a');
    assert.equal(await input('numeric').inputValue(), '');
    await paste('numeric', '11,xx,11,22,33');
    await settle();
    details.paste = await values('numeric');
    if (!legacy) {
        assert.deepEqual(details.paste, ['11', '22']);
    }
    await frame('#numeric', 'pasted-max-and-keyfilter');

    const kb = input('keyboard');
    await kb.focus();
    await page.keyboard.press('ArrowLeft');
    await settle();
    const listbox = list('keyboard');
    assert.equal(await listbox.getAttribute('aria-activedescendant'), 'keyboard-input_chips_item_2');
    assert.ok(await listbox.evaluate((el) => el === document.activeElement));
    await page.keyboard.press('ArrowLeft');
    await settle();
    assert.equal(await listbox.getAttribute('aria-activedescendant'), 'keyboard-input_chips_item_1');
    await page.mouse.move(1, 1);
    details.focusedChip = await paint(panel('keyboard'));
    await frame('#keyboard', 'keyboard-active-chip');
    await page.keyboard.press('ArrowRight');
    assert.equal(await listbox.getAttribute('aria-activedescendant'), 'keyboard-input_chips_item_2');
    await page.keyboard.press('ArrowRight');
    assert.ok(await kb.evaluate((el) => el === document.activeElement));
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Backspace');
    await settle();
    assert.deepEqual(await values('keyboard'), ['First', 'Second']);
    const afterRemoval = await listbox.evaluate((el) => ({ focused: document.activeElement.id, target: el.getAttribute('aria-activedescendant'), valid: !!document.getElementById(el.getAttribute('aria-activedescendant')) }));
    observation('chips-keyboard-removal-focus-not-restored', afterRemoval.focused === 'keyboard-input', { ...afterRemoval });
    await frame('#keyboard', 'keyboard-chip-removed');

    const direction = await tokens('rtl').evaluateAll((els) =>
        els.map((el) => {
            const r = el.getBoundingClientRect();
            return { x: r.x, y: r.y, dir: getComputedStyle(el).direction };
        })
    );
    assert.ok(direction.every((r) => r.dir === 'rtl'));
    assert.ok(new Set(direction.map((r) => r.y)).size > 1);
    assert.ok(direction[0].x > direction[1].x || direction[0].y < direction[1].y);
    await frame('#rtl', 'rtl-wrapped-chips');

    assert.equal(await panel('unstyled').evaluate((el) => el.classList.contains('p-chips')), false);
    assert.equal(await tokens('unstyled').first().textContent(), 'Plain');
    if (!legacy) {
        const customized = await paint(panel('scoped'));
        assert.equal(customized.token.background, 'rgb(74, 25, 75)');
        assert.equal(customized.token.color, 'rgb(255, 255, 255)');
        assert.equal(customized.icon.color, 'rgb(231, 241, 190)');
        assert.equal(customized.placeholder, 'rgb(102, 49, 132)');
        assert.notEqual((await paint(panel('main'))).token.background, customized.token.background);
    }
    await input('tip').hover();
    const tip = page.getByRole('tooltip').getByText('Chip helper', { exact: true });

    if (legacy) {
        try {
            await page.locator('.p-tooltip').getByText('Chip helper', { exact: true }).waitFor({ timeout: 500 });
        } catch {
            findings.push({ kind: 'published-chips-tooltip-unobserved' });
        }
    } else {
        await tip.waitFor();
    }
    await frame('#style-shot', 'scoped-unstyled-tooltip');
    return { findings, frames, details };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'chips-state-matrix',
    useInstalledPackage: !legacy,
    presetNames: legacy ? [legacyPreset] : undefined,
    v10CssPath: legacy ? 'resources/themes/' + legacyPreset + '/theme.css' : undefined,
    pageOptions: { viewport: { width: 920, height: 720 } }
});
const pairs = report
    .filter((item) => item.mode === 'static')
    .flatMap((base) => {
        const peer = report.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        assert.ok(peer);
        return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state].file, identical: frame.sha256 === peer.frames[state].sha256 }));
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const summary = { contexts: report.length, pairs, findings };
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
console.log(JSON.stringify({ contexts: report.length, pairs: pairs.length, imageDiffs: pairs.filter((pair) => !pair.identical).length, findings: findings.length }));
