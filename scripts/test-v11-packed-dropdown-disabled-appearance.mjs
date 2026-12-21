import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_SCREENSHOTS || (await mkdtemp(join(tmpdir(), 'mantle-dropdown-disabled-')));
await mkdir(output, { recursive: true });
const inspectBaseline = process.env.MANTLE_DD_DISABLED_INSPECT_BASELINE === '1';
const packageRoot = process.argv[2];
assert.ok(packageRoot, 'Pass the actual installed @mantle-ui/react directory.');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const fixture = [
    "import {createElement as h,useState,useRef} from 'react';",
    "import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    "import {Dropdown} from '@mantle-ui/react/dropdown';",
    'IMPORT_PRESET',
    'const config=[PRESET, null][0];',
    "const authorCss=config?'':'#portal.author {--mantle-dropdown-option-disabled-opacity:.83}';",
    "const hits=[{label:'Amsterdam',value:0},{label:'Athens',value:1,blocked:true},{label:'Berlin',value:2},{label:'Copenhagen',value:3}];",
    "const large=Array.from({length:240},(_,index)=>({label:'Station '+index,value:index,blocked:index===238}));",
    "const styles='html{background:#777}body{margin:0}#dd-canvas{color:var(--shot-text,#222);background:var(--shot-ground,#fff);font:16px var(--shot-font,Arial);min-height:760px;padding:24px}#dd-canvas button{color:inherit;background:transparent;border:1px solid currentColor;font:inherit;appearance:none}#dd-virtual{margin:22px 0}#controls{margin:15px 0}#outside{position:fixed;right:24px;bottom:24px}.p-dropdown{width:300px}#auth{width:280px}.custom-static{--mantle-dropdown-label-color:rgb(85,51,170)}';",
    'function Scene(){const [model,set]=useState(0),[virt,setVirt]=useState(null),[events,record]=useState([]),[override,setOverride]=useState(false); const ref=useRef(null);',
    'const on=(kind,value)=>record(prev=>[...prev,[kind,value]]);',
    "const props={options:hits,optionLabel:'label',optionValue:'value',optionDisabled:'blocked'};",
    "return h('main',{id:'dd-canvas'},h('style',null,styles+authorCss),h('button',{id:'before',type:'button'},'Before'),h('section',{dir:'rtl',id:'primary'},h(Dropdown,{...props,id:'dropdown',dt:config&&override ? {option:{disabledOpacity:'.83'}} : undefined,inputId:'my-dropdown',name:'location',ref,value:model,onChange:e=>{set(e.value);on('value',e.value)},onFilter:e=>on('query',e.filter),onShow:()=>on('show',true),onHide:()=>on('hide',true),ariaLabel:'Choose station','aria-label':'Choose station',placeholder:'Pick a city',emptyMessage:'There are no cities',emptyFilterMessage:'No city matches',showClear:true,filter:true,showFilterClear:true,filterInputAutoFocus:true,resetFilterOnHide:true,checkmark:true,invalid:true,variant:'filled',appendTo:document.getElementById('portal'),valueTemplate:o=>h('span',{'data-value-template':true},o?'Selected '+o.label:'Pick a city'),itemTemplate:o=>h('span',{'data-item-template':true},o.label),panelFooterTemplate:()=>h('button',{id:'panel-end'},'Custom footer'),pt:{root:{'data-pt-outer':'dropdown'},trigger:{'data-pt-trigger':'dropdown'},panel:{'data-pt-panel':'dropdown'},item:{'data-pt-option':'dropdown'},filterInput:{'aria-label':'Filter cities'}}})),",
    "h('div',{id:'controls'},h('button',{id:'ref-open',onClick:()=>setTimeout(()=>ref.current.show(),50)},'Open by ref'),h('button',{id:'ref-focus',onClick:()=>{ref.current.focus(); on('focus-element',ref.current.getFocusInput()?.id)}},'Focus by ref')),",
    "h('section',{id:'variants'},h(Dropdown,{...props,id:'disabled',inputId:'disabled-input',value:0,disabled:true,showClear:true,'aria-label':'Disabled city',style:{width:190}}),h(Dropdown,{...props,id:'loading',inputId:'loading-input',loading:true,loadingIcon:({iconProps})=>h('span',{...iconProps,'data-loading-glyph':'yes'},'↻'),'aria-label':'Loading cities',placeholder:'Loading cities',style:{width:190}}),h(Dropdown,{id:'empty',options:[],emptyMessage:'There are no cities',placeholder:'Empty cities',style:{width:190}})),",
    "h('section',{id:'virtual'},h(Dropdown,{id:'dd-virtual','aria-label':'Virtual stations',options:large,optionLabel:'label',optionValue:'value',optionDisabled:'blocked',value:virt,onChange:e=>setVirt(e.value),virtualScrollerOptions:{itemSize:38},scrollHeight:'190px',autoOptionFocus:true,placeholder:'Virtual stations'})),",
    "h('section',{id:'author'},h(Dropdown,{...props,id:'auth',value:2,className:config?'':'custom-static',dt:config?{label:{color:'#5533aa'}}:undefined}),h(Dropdown,{...props,id:'raw',inputId:'raw-input',value:3,unstyled:true,pt:{root:{'data-pt-raw':'yes'},panel:{'data-raw-panel':'yes'},item:{'data-raw-opt':'yes'}}})),h('output',{id:'state'},JSON.stringify({model,virt,events})),h('button',{id:'apply-option-opacity',onClick:()=>{setOverride(true);document.getElementById('portal').classList.add('author');}},'Apply authored opacity'),h('button',{id:'outside'},'Outside'));}",
    "document.body.appendChild(Object.assign(document.createElement('div'),{id:'portal'}));",
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:config,cssTransition:false,ripple:false}},h(Scene)));"
].join('\n');

async function audit(page, url, mode, scheme, theme) {
    const errors = [],
        checks = [],
        frames = {},
        failures = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 980, height: 850 });
    const field = page.locator('#my-dropdown');
    const panel = page.locator('#portal .p-dropdown-panel');
    async function gather(name, holder, target) {
        const element = target === ':scope' ? holder : holder.locator(target).first();
        await element.waitFor({ state: 'attached' });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const measured = await element.evaluate((node) => {
            const cs = getComputedStyle(node);
            const rect = node.getBoundingClientRect();
            let behind = node;
            const backgrounds = [];
            while (behind) {
                const value = getComputedStyle(behind).backgroundColor;
                if (value !== 'rgba(0, 0, 0, 0)') backgrounds.push(value);
                behind = behind.parentElement;
            }
            return {
                foreground: cs.color,
                background: cs.backgroundColor,
                backgrounds,
                opacity: cs.opacity,
                border: cs.borderTopColor,
                outline: cs.outlineStyle,
                focus: cs.boxShadow,
                width: rect.width,
                height: rect.height,
                rootDisabledToken: cs.getPropertyValue('--mantle-dropdown-root-disabled-opacity').trim(),
                optionDisabledToken: cs.getPropertyValue('--mantle-dropdown-option-disabled-opacity').trim(),
                pointerEvents: cs.pointerEvents,
                ariaDisabled: node.getAttribute('aria-disabled')
            };
        });
        const file = join(output, [theme, scheme, mode, name].join('-') + '.png');
        await holder.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        frames[name] = { target: measured, shot: file };
    }
    const run = async (name, test) => {
        try {
            await test();
            checks.push(name);
        } catch (e) {
            failures.push({ name, error: e.message });
        }
    };
    await page.goto(url);
    await field.waitFor({ state: 'attached' });
    await page.evaluate(async () => {
        const src = getComputedStyle(document.querySelector('#dropdown'));
        const main = document.querySelector('#dd-canvas');
        for (const [name, token] of Object.entries({ ground: 'surface-ground', text: 'text-color', font: 'typography-font-family' })) {
            main.style.setProperty('--shot-' + name, src.getPropertyValue('--mantle-' + token).trim());
        }
        const portal = document.querySelector('#portal');
        portal.style.color = src.getPropertyValue('--mantle-text-color').trim();
        await document.fonts.ready;
    });
    await run('disabled-option-is-immutable-in-portalled-list', async () => {
        assert.equal(await field.evaluate((e) => e.readOnly), true);
        await field.press('Space');
        await panel.waitFor();
        const list = panel.getByRole('listbox');
        const disabled = list.getByRole('option', { name: 'Athens' });
        assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
        await gather('disabled-option', panel, '[role=option][aria-disabled=true]');
        await gather('ordinary-option', panel, '[aria-label=Berlin]');
        if (!inspectBaseline) {
            const stock = frames['disabled-option'].target;
            const expected = { 'aura-dark-emerald': 0.4, 'fluent-light': 0.6 }[theme] ?? Number(stock.rootDisabledToken);
            assert.ok(expected > 0 && expected < 1);
            assert.equal(Number(stock.opacity), expected);
            assert.equal(frames['ordinary-option'].target.opacity, '1');
        }
        const p = await disabled.boundingBox();
        await page.mouse.click(p.x + p.width / 2, p.y + p.height / 2);
        assert.equal(JSON.parse(await page.locator('#state').textContent()).model, 0);
        assert.equal(await panel.isVisible(), true);
        const filter = panel.locator('.p-dropdown-filter');
        await filter.press('Escape');
        await panel.waitFor({ state: 'hidden' });
    });
    await run('disabled-root-loading-and-unstyled-non-regression', async () => {
        const disabled = page.locator('#disabled');
        const loading = page.locator('#loading');
        await gather('disabled-root', disabled, ':scope');
        await gather('loading-glyph', loading, '[data-loading-glyph=yes]');
        assert.equal(await page.locator('#disabled-input').isDisabled(), true);
        await page.locator('#raw-input').press('Space');
        const raw = page.locator('[data-raw-panel=yes]');
        await raw.waitFor();
        assert.ok(!((await raw.getAttribute('class')) || '').includes('p-dropdown-panel'));
        await gather('unstyled-disabled-option', raw, '[role=option][aria-disabled=true]');
        assert.equal(frames['unstyled-disabled-option'].target.opacity, '1');
    });
    await run('scoped-text-opacity-css-runtime-override', async () => {
        await page.goto(url);
        await field.waitFor({ state: 'attached' });
        await page.locator('#apply-option-opacity').click();
        await field.press('Space');
        await panel.waitFor();
        await gather('author-disabled-option', panel, '[role=option][aria-disabled=true]');
        await gather('author-ordinary-option', panel, '[aria-label=Berlin]');
        assert.equal(frames['author-disabled-option'].target.opacity, '0.83');
        assert.equal(frames['author-ordinary-option'].target.opacity, '1');
        assert.equal(frames['author-disabled-option'].target.ariaDisabled, 'true');
    });
    return { checks, failures, frames, errors };
}
const rows = await runPackedAuraBrowser({ fixture, verify: audit, name: 'dropdown-option-disabled-appearance', useInstalledPackage: true, presetNames });
const failures = rows.flatMap((row) => row.failures.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...finding })));
const errors = rows.flatMap((row) => row.errors);
console.log(JSON.stringify({ contexts: rows.length, checks: rows.reduce((total, row) => total + row.checks.length, 0), failures, errors, screenshots: output }));
assert.deepEqual(failures, []);
assert.deepEqual(errors, []);
