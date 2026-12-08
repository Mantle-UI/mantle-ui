import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const legacyStatic = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(output, { recursive: true });

const fixture = `
import {createElement as h,useState,useRef,useEffect,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {FloatLabel} from '@mantle-ui/react/floatlabel';
import {Calendar} from '@mantle-ui/react/calendar';
import {CascadeSelect} from '@mantle-ui/react/cascadeselect';
import {Chips} from '@mantle-ui/react/chips';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {InputMask} from '@mantle-ui/react/inputmask';
import {InputNumber} from '@mantle-ui/react/inputnumber';
import {InputText} from '@mantle-ui/react/inputtext';
import {InputTextarea} from '@mantle-ui/react/inputtextarea';
import {Mention} from '@mantle-ui/react/mention';
import {MultiSelect} from '@mantle-ui/react/multiselect';
import {Password} from '@mantle-ui/react/password';
import {TreeSelect} from '@mantle-ui/react/treeselect';
IMPORT_PRESET
const config=PRESET, themeConfig=config;
const cities=[{name:'Ada',id:'a'},{name:'Bern',id:'b'}];
const groups=[{name:'Regions',items:cities}];
const nodes=[{key:'a',label:'Ada'},{key:'b',label:'Bern'}];
const defs={
 calendar:[Calendar,null,new Date(2026,1,1),{dateFormat:'yy-mm-dd',readOnlyInput:true}],
 cascadeselect:[CascadeSelect,null,cities[1],{options:groups,optionLabel:'name',optionGroupLabel:'name',optionGroupChildren:['items']}],
 chips:[Chips,[],['Ada'],{}],
 dropdown:[Dropdown,null,cities[1],{options:cities,optionLabel:'name'}],
 inputmask:[InputMask,'','123-45-6789',{mask:'999-99-9999'}],
 inputnumber:[InputNumber,null,34,{useGrouping:false}],
 inputtext:[InputText,'','Ada',{}],
 inputtextarea:[InputTextarea,'','A note',{rows:2,cols:18}],
 mention:[Mention,'','@Ada',{suggestions:[],rows:2,cols:18}],
 multiselect:[MultiSelect,[],[cities[1]],{options:cities,optionLabel:'name'}],
 password:[Password,'','not-secret',{feedback:false}],
 treeselect:[TreeSelect,null,'b',{options:nodes}]
};
const audit=window.floatLabelMatrix={patch:{},mounted:[],callback:[],cleanup:[],object:null,values:{}};
const css=document.createElement('style');
css.textContent=':root{color-scheme:light}body{margin:0}.scene{box-sizing:border-box;max-width:1000px;padding:24px;margin:auto;font:15px system-ui}.board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.sample{box-sizing:border-box;min-height:110px;padding:22px 8px;position:relative}.sample .p-component{max-width:100%}.sample .p-float-label{position:relative}section.sample input,section.sample textarea{max-width:100%;box-sizing:border-box}.special .p-float-label{width:205px}.special input,.special textarea{width:100%}';
document.head.append(css);
function Field({id,kind,invalid=false,unstyled=false,rtl=false,docsId=false}){
 const [Control,empty,filled,extra]=defs[kind];
 const [value,setValue]=useState(empty);
 audit.patch[id]=mode=>setValue(mode==='fill'?filled:empty);
 audit.values[id]=value;
 const realId=id+'-control';
 const ownId=(['inputtext','inputtextarea','inputmask'].includes(kind))|| (docsId&&kind!=='multiselect') ? realId : undefined;
 const inputId=docsId||ownId ? undefined : realId;
 const handle=event=>setValue(event.target?.value??event.value);
 const control=h(Control,{
  ...extra,id:ownId,inputId,value,invalid,
  onChange:handle,onValueChange:event=>setValue(event.value),
  appendTo:'self'
 });
 const label=h('label',{htmlFor:realId},id);
 return h('section',{id,className:'sample',dir:rtl?'rtl':undefined},
  h(FloatLabel,{unstyled,pt:{root:{'data-wrapper-pt':id,'data-audit-target':'wrapper'}}},control,label));
}
function RefCases(){
 const [enabled,setEnabled]=useState(true);
 const [rev,setRev]=useState(false);
 const object=useRef(null);
 const previous=useCallback(node=>{audit.callback.push(['old',node?.tagName??null]);},[]);
 const next=useCallback(node=>{audit.callback.push(['new',node?.tagName??null]);},[]);
 const withCleanup=useCallback(node=>{
  audit.callback.push(['cleanup-ref',node?.tagName??null]);
  if(node)return ()=>audit.cleanup.push('detached');
 },[]);
 useEffect(()=>{audit.inspectObject=()=>({tag:object.current?.tagName??null,connected:object.current?.isConnected??null});},[]);
 audit.toggleRef=()=>setRev(true);
 audit.unmountRefs=()=>setEnabled(false);
 return enabled?h('section',{id:'refs'},
  h(FloatLabel,{ref:object,pt:{root:{'data-main-ref':'object','data-sticky':'pt-value'}}},h('input',{id:'object-ref-in'}),h('label',{htmlFor:'object-ref-in'},'object')),
  h(FloatLabel,{ref:rev?next:previous},h('input',{id:'callback-ref-in'}),h('label',{htmlFor:'callback-ref-in'},'callback')),
  h(FloatLabel,{ref:withCleanup},h('input',{id:'cleanup-ref-in'}),h('label',{htmlFor:'cleanup-ref-in'},'cleanup'))
 ):null;
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,ripple:false,cssTransition:false}},
 h('main',{className:'scene'},h('div',{className:'board'},
 ...Object.keys(defs).map(kind=>h(Field,{key:kind,id:kind,kind})),
 h(Field,{id:'textarea-rtl',kind:'inputtextarea',rtl:true}),
 h(Field,{id:'invalid',kind:'inputtext',invalid:true}),
 h(Field,{id:'unstyled',kind:'inputtext',unstyled:true})),
 h('div',{id:'docs-ids',className:'board'},...['chips','inputnumber','multiselect'].map(kind=>h(Field,{key:kind,id:'doc-'+kind,kind,docsId:true}))),
 h(RefCases))));
`;

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const errors = [];
    const observations = {};
    const documented = ['calendar', 'cascadeselect', 'chips', 'dropdown', 'inputmask', 'inputnumber', 'inputtext', 'inputtextarea', 'mention', 'multiselect', 'password', 'treeselect'];
    const section = (id) => page.locator('#' + id);
    const label = (id) => section(id).locator('label');
    const control = (id) => page.locator('#' + id + '-control');
    const filled = (id) => page.evaluate((name) => window.floatLabelMatrix.patch[name]('fill'), id);
    const clear = (id) => page.evaluate((name) => window.floatLabelMatrix.patch[name]('clear'), id);
    const frame = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    const same = (name, actual, expected) => {
        checks.push(name);

        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };

    const position = (id) =>
        label(id).evaluate((node) => {
            const owner = node.parentElement;
            const box = owner.getBoundingClientRect();
            const paint = getComputedStyle(node);
            const rect = node.getBoundingClientRect();
            const editable = owner.querySelector('input:not([type=hidden]),textarea');

            return {
                y: rect.y - box.y,
                x: rect.x - box.x,
                rtl: paint.direction,
                color: paint.color,
                labelable: node.control?.tagName ?? null,
                active: node.control === document.activeElement,
                pointer: paint.pointerEvents,
                value: editable?.value ?? null,
                childFilled: Boolean(owner.querySelector('.p-filled,.p-inputwrapper-filled'))
            };
        });

    const capture = async (target, state) => {
        const name = [theme, mode, scheme, state].join('-') + '.png';

        await target.screenshot({ path: join(output, name) });
        images.push(name);
    };

    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    await label('inputtext').waitFor();
    if (mode === 'runtime') await page.waitForFunction(() => Boolean(document.querySelector('style[data-mantle-theme]')));
    await page.locator('.scene').evaluate((node) => {
        const field = node.querySelector('#inputtext-control');
        const paint = getComputedStyle(field);
        const surface = paint.getPropertyValue('--mantle-surface-card').trim() || paint.backgroundColor;

        Object.assign(node.style, { color: paint.color, backgroundColor: surface });
        document.body.style.backgroundColor = surface;
    });
    await page.waitForFunction(() => window.floatLabelMatrix.callback.length >= 2);
    same('object ref initially receives actual attached wrapper span', await page.evaluate(() => window.floatLabelMatrix.inspectObject()), { tag: 'SPAN', connected: true });
    same('callback refs initially receive real wrapper span', await page.evaluate(() => window.floatLabelMatrix.callback), [
        ['old', 'SPAN'],
        ['cleanup-ref', 'SPAN']
    ]);
    await page.evaluate(() => window.floatLabelMatrix.toggleRef());
    await page.waitForFunction(() => window.floatLabelMatrix.callback.some((x) => x[0] === 'new'));
    same('switching callback ref detaches previous and attaches replacement', await page.evaluate(() => window.floatLabelMatrix.callback), [
        ['old', 'SPAN'],
        ['cleanup-ref', 'SPAN'],
        ['old', null],
        ['new', 'SPAN']
    ]);
    await page.evaluate(() => window.floatLabelMatrix.unmountRefs());
    await page.locator('#refs').waitFor({ state: 'detached' });
    same('object ref clears on unmount', await page.evaluate(() => window.floatLabelMatrix.inspectObject()), { tag: null, connected: null });
    same('active callback ref receives null on unmount', await page.evaluate(() => window.floatLabelMatrix.callback.at(-1)), ['new', null]);
    same('React 19 callback ref cleanup runs on unmount', await page.evaluate(() => window.floatLabelMatrix.cleanup), ['detached']);

    for (const id of [...documented, 'textarea-rtl', 'invalid', 'unstyled']) {
        same(
            id + ' PT reaches the FloatLabel wrapper span',
            await section(id)
                .locator('[data-wrapper-pt]')
                .evaluate((node) => [node.tagName, node.dataset.wrapperPt, node.dataset.auditTarget]),
            ['SPAN', id, 'wrapper']
        );
    }

    same(
        'unstyled wrapper retains PT but has no stock class',
        await section('unstyled')
            .locator('[data-wrapper-pt]')
            .evaluate((node) => node.classList.contains('p-float-label')),
        false
    );
    const stylePair = [await position('inputtext'), await position('invalid')];

    same('neutral vs invalid styled labels have different rendered color', stylePair[0].color !== stylePair[1].color, true);
    await capture(page.locator('.board').first(), 'neutral-and-invalid-rest');

    for (const id of ['inputtextarea', 'textarea-rtl']) {
        const field = control(id);
        const rest = await position(id);
        const bounds = await label(id).boundingBox();

        await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        const pressed = await position(id);

        same(id + ' physically clicking the resting label focuses its controlled textarea', pressed.active, true);
        await field.focus();
        const focus = await position(id);

        same(id + ' focusing floats above empty resting position', focus.y < rest.y - 2, true);
        await field.fill('Typed first\nSecond line');
        await field.blur();
        const value = await field.inputValue();
        const active = await position(id);

        same(id + ' typed multiline content remains floated after blur', [value, active.y < rest.y - 2], ['Typed first\nSecond line', true]);
        await capture(section(id), id + '-filled');
        await field.fill('');
        await field.blur();
        const cleared = await position(id);

        same(id + ' clearing and blurring restores resting label', Math.abs(cleared.y - rest.y) < 0.1, true);
        observations[id] = { rest, pressed, focus, active, cleared };
    }

    for (const id of documented) {
        const rest = await position(id);

        // Verify the form control toggles FloatLabel through its documented controlled value.
        await filled(id);
        await frame();
        const active = await position(id);

        same(id + ' documented control floats on non-empty controlled value', active.y < rest.y - 2, true);
        observations[id] = { ...observations[id], childRest: rest, childFilled: active };
    }

    await capture(page.locator('.board').first(), 'all-documented-child-controls-filled');

    for (const id of documented) {
        await clear(id);
        await frame();
        const cleared = await position(id);

        observations[id].childCleared = cleared;
        same(id + ' clearing controlled value returns label', Math.abs(cleared.y - observations[id].childRest.y) < 0.1, true);
    }

    await capture(page.locator('.board').first(), 'all-documented-child-controls-cleared');

    for (const kind of ['chips', 'inputnumber', 'multiselect']) {
        const id = 'doc-' + kind;

        same(id + ' original docs label resolves a labelable input', Boolean((await position(id)).labelable), true);
    }

    same('no unhandled browser errors', errors, []);

    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'floatlabel-state-matrix', useInstalledPackage: !legacyStatic, v10CssPath: process.env.MANTLE_TEST_V10_FLOATLABEL_CSS, pageOptions: { viewport: { width: 1100, height: 940 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'FloatLabel wrapper matrix findings');
