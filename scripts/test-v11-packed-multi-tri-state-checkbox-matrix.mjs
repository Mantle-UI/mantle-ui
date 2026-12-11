/* Installed package browser coverage for the MultiStateCheckbox and TriStateCheckbox public states. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const kind = process.env.MANTLE_TEST_STATE_CHECKBOX || 'multistatecheckbox';
assert.ok(['multistatecheckbox', 'tristatecheckbox'].includes(kind));
const multi = kind === 'multistatecheckbox';
const componentName = multi ? 'MultiStateCheckbox' : 'TriStateCheckbox';
const fixture = `
import {createElement as h,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider,addLocale} from '@mantle-ui/react/api';
import {${componentName} as Choice} from '@mantle-ui/react/${kind}';
IMPORT_PRESET
const kind='${kind}',multi=${multi};
const style=document.createElement('style');
style.textContent='body{margin:0;font:14px/1.35 system-ui}.stage{padding:16px;background:var(--audit-canvas);color:var(--audit-fg);width:560px;height:340px;box-sizing:border-box}.scene{width:500px;display:grid;grid-template-columns:repeat(3,150px);gap:14px}.cell{box-sizing:border-box;min-height:55px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:7px}.cell label{font:13px/1.2 system-ui}.cell output{display:none}.stage h1{font:600 16px system-ui}.controls{height:31px;display:flex;gap:8px}.stage button{color:inherit;background:transparent;border:1px solid currentColor}.probe{--mantle-'+kind+'-root-width:29px;--mantle-'+kind+'-root-height:29px;--mantle-'+kind+'-root-checked-background:#175079}.unowned input{appearance:none;display:inline-block;width:19px;height:19px;margin:0;border:2px solid currentColor}.unowned input:checked{background:#175079}';
document.head.append(style);
const shapes=['M4 12l5 5L20 6','M5 5l14 14m0-14L5 19','M5 12h14'];
const svg=(idx,props={})=>h('svg',{viewBox:'0 0 24 24',width:16,height:16,'aria-hidden':true,'data-shape':idx,...props},h('path',{d:shapes[idx],fill:'none',stroke:'currentColor',strokeWidth:3}));
const options=[{id:'review',copy:{label:'In review'},icon:svg(0)},{id:'accept',copy:{label:'Accepted'},icon:svg(1)},{id:'reject',copy:{label:'Rejected'},icon:svg(2)}];
const objectOptions=options.map(({icon:_,...option})=>option);
const fallbackOptions=['pending','rejected','approved'];
const refMap={};
addLocale('audit-checkbox',{aria:{trueLabel:'Yes localized',falseLabel:'No localized',nullLabel:'Unset localized'}});
function State({id,label,initial=null,config={},rtl=false}) {
  const [value,setValue]=useState(initial),[events,setEvents]=useState([]);
  const ref=useRef(null);refMap[id]=ref;
  const { css, ...props } = config;
  return h('section',{className:'cell '+(css||''),id:id+'-cell',dir:rtl?'rtl':undefined},
    h('label',{id:id+'-label',htmlFor:id+'-input'},label),
    h(Choice,{ref,id,inputId:id+'-input',name:id+'-name','aria-labelledby':id+'-label',value,onChange:e=>{
      setValue(e.value);setEvents(d=>[...d,{value:e.value,target:e.target,trusted:e.originalEvent?.nativeEvent?.isTrusted??e.originalEvent?.isTrusted??null}]);
    },...(multi?{options, optionValue:'id', optionLabel:'copy.label'}:{}),...props}),
    h('output',null,JSON.stringify({value,events})));
}
function App(){
 const [auto,setAuto]=useState(false);
 const mountedStates=h('div',{className:'scene'},
   h(State,{id:'normal',label:'Normal'}),
   h(State,{id:'filled',label:'Filled',config:{variant:'filled'}}),
   h(State,{id:'invalid',label:'Invalid',config:{invalid:true,className:multi?'p-invalid':undefined}}),
   h(State,{id:'read',label:'Read-only',initial:multi?'accept':false,config:{readOnly:true,variant:'filled'}}),
   h(State,{id:'disabled',label:'Disabled',initial:multi?'review':true,config:{disabled:true}}),
   h(State,{id:'special',label:multi?'Data key, no empty':'RTL templates',initial:multi?{id:'accept',copy:{label:'Clone'}}:false,rtl:true,config:multi?{
     dataKey:'id',empty:false,options:objectOptions,optionValue:undefined,optionIcon:'badge',iconTemplate:({option,props})=>svg(option?.id==='accept'?1:option?.id==='reject'?2:0,{'data-template-owner':props.id}),
     pt:{root:{'data-pt':'root'},srOnlyAria:{'data-pt':'announce'},checkbox:{'data-pt':'checkbox'}}
   }:{
     checkIcon:svg(0),uncheckIcon:svg(1),pt:{root:{'data-pt':'root'},box:{'data-pt':'box'},input:{'data-pt':'input'},srOnlyAria:{'data-pt':'announce'}}
   }}),
   h(State,{id:'tooltip',label:'Tooltip',initial:multi?'review':true,config:{tooltip:'State explanation',tooltipOptions:{position:'right',showDelay:0,hideDelay:0}}}),
   h(State,{id:'probe',label:'App CSS or DT',initial:multi?'review':true,config:({css:theme?'':'probe',...(theme?{dt:{root:{checkedBackground:'#175079',width:'29px',height:'29px'}}}:{})})}),
   h(State,{id:'bare',label:'Unstyled',initial:multi?'review':true,config:{css:'unowned',unstyled:true,pt:{root:{'data-pt':'bare'}}}}),
   h(State,{id:'alternate',label:multi?'Alternate field':'Aria label',initial:multi?'approved':false,config:multi?{
     options:fallbackOptions.map(id=>({id,badge:'mi mi-minus'})),optionValue:'id',optionLabel:undefined,optionIcon:'badge',pt:{icon:{'data-pt':'icon'}}
   }:{'aria-labelledby':undefined,'aria-label':'Aria named',pt:{uncheckIcon:{'data-pt':'negative'}}}}),
   auto?h(State,{id:'auto',label:'Autofocus',config:{autoFocus:true}}):null);
 return h('div',{className:'stage'},h('h1',null,multi?'Multi-state checkbox':'Tri-state checkbox'),
   h('div',{className:'controls'},h('button',{id:'start'},'Start'),h('button',{id:'ref',tabIndex:-1,onClick:()=>refMap.special.current.focus()},'Test ref'),
     h('button',{id:'auto-trigger',tabIndex:-1,onClick:()=>setAuto(true)},'Mount autofocus')),
   mountedStates);
}
window.getStateElement=(id)=>refMap[id]?.current?.getElement();
const theme=PRESET, cssTransition=false;
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition,locale:'audit-checkbox'}},h(App)));
`;
const current = (name) => (multi ? { normal: [null, 'review', 'accept', 'reject', null], short: ['accept', 'reject', 'review'] } : { normal: [null, true, false, null], short: [false, null, true] })[name];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const failures = [];
    const checks = [];
    const observations = {};
    const frames = {};
    page.on('pageerror', (error) => errors.push(error.message));
    const input = (id) => page.locator('#' + id + '-input');
    const root = (id) => page.locator('#' + id);
    const box = (id) => root(id).locator('.p-checkbox-box').first();
    const label = (id) => page.locator('#' + id + '-label');
    const value = (id) => page.locator('#' + id + '-cell output').evaluate((node) => JSON.parse(node.textContent));
    const announced = (id) => root(id).locator('[aria-live="polite"]');
    const stage = page.locator('.stage');
    const check = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };
    const paint = async (id) =>
        box(id).evaluate((element) => {
            const css = getComputedStyle(element);
            const ref = element.getBoundingClientRect();
            const icon = element.querySelector('svg,.p-checkbox-icon');
            const iconCSS = icon && getComputedStyle(icon);
            return {
                box: Object.fromEntries(['borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'backgroundColor', 'boxShadow', 'outlineColor', 'outlineStyle', 'outlineWidth', 'opacity'].map((key) => [key, css[key]])),
                width: ref.width,
                height: ref.height,
                x: ref.x,
                y: ref.y,
                icon: iconCSS && { color: iconCSS.color, stroke: icon.querySelector('path') ? getComputedStyle(icon.querySelector('path')).stroke : null, width: iconCSS.width, height: iconCSS.height },
                parentOpacity: getComputedStyle(element.closest('.cell > div')).opacity
            };
        });
    const ready = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    const snap = async (name, id = 'normal') => {
        await ready();
        frames[name] = await paint(id);
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;
        if (folder) {
            await mkdir(folder, { recursive: true });
            await stage.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
        }
    };
    const activate = async (id, method) => {
        if (method === 'label') return label(id).click();
        if (method === 'pointer') {
            const { x, y, width, height } = await box(id).boundingBox();
            return page.mouse.click(x + width / 2, y + height / 2);
        }
        await input(id).focus();
        return page.keyboard.press(method);
    };
    const isLegacy = mode === 'v10-static';
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    await page.goto(url);
    await page.addStyleTag({ content: dark ? ':root{--audit-canvas:#24262c;--audit-fg:#f3f5f8}' : ':root{--audit-canvas:#fafbfc;--audit-fg:#252931}' });
    await input('normal')
        .waitFor({ state: 'attached' })
        .catch((error) => {
            throw new Error(JSON.stringify(errors) + ' ' + error.message);
        });
    await snap('initial');
    await check('documented-owner-and-states', async () => {
        const names = [multi ? 'In review' : 'Yes localized', multi ? 'Accepted' : 'No localized', multi ? 'Rejected' : 'Unset localized', 'Unset localized'];
        const tree = await root('normal').ariaSnapshot();
        observations.owners = await root('normal').getByRole('checkbox').count();
        observations.namedOwners = await root('normal').getByRole('checkbox', { name: 'Normal' }).count();
        observations.inputType = await input('normal').getAttribute('type');
        await page.locator('#start').focus();
        await page.keyboard.press('Tab');
        observations.tabFirst = await page.evaluate(() => document.activeElement?.id);
        await snap('focused-null');
        const sequence = current('normal');
        const methods = multi ? ['Space', 'pointer', 'label', 'Space'] : ['Space', 'Enter', 'label'];
        observations.transitions = [];
        for (const [index, method] of methods.entries()) {
            await activate('normal', method);
            const state = await value('normal');
            const text = (await announced('normal').count()) ? await announced('normal').textContent() : null;
            observations.transitions.push({ method, state, text, checked: await input('normal').isChecked() });
            await snap('normal-' + index);
        }
        if (!isLegacy) {
            assert.equal(observations.owners, 1, tree);
            assert.equal(observations.namedOwners, 1, tree);
            assert.equal(observations.tabFirst, 'normal-input');
            for (const [i, entry] of observations.transitions.entries()) {
                const expected = sequence[i + 1];
                assert.deepEqual(entry.state.value, expected);
                assert.equal(entry.state.events.length, i + 1);
                assert.deepEqual(entry.state.events.at(-1), { value: expected, target: { name: 'normal-name', id: 'normal', value: expected }, trusted: true });
                assert.equal(entry.text, names[i]);
                assert.equal(entry.checked, multi ? expected !== null : expected === true);
            }
        }
    });
    await check('filled-hover-press-and-invalid', async () => {
        observations.initialInvalid = { root: await root('invalid').getAttribute('class'), input: await input('invalid').getAttribute('aria-invalid') };
        observations.filledRoot = await root('filled').getAttribute('class');
        const target = await box('filled').boundingBox();
        await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
        await snap('filled-hover', 'filled');
        await page.mouse.down();
        try {
            await snap('filled-pressed', 'filled');
        } finally {
            await page.mouse.up();
        }
        await snap('filled-selected', 'filled');
        await snap('invalid', 'invalid');
        if (!isLegacy) {
            assert.match(observations.filledRoot, /p-variant-filled/);
            assert.equal((await value('filled')).value, multi ? 'review' : true);
        }
    });
    await check('readonly-disabled', async () => {
        observations.protection = {};
        for (const [id, expected] of [
            ['read', multi ? 'accept' : false],
            ['disabled', multi ? 'review' : true]
        ]) {
            if (id === 'read') {
                await activate(id, 'pointer');
                await activate(id, 'Space');
                await activate(id, 'label');
            } else {
                await activate(id, 'pointer');
            }
            observations.protection[id] = { state: await value(id), nativeDisabled: await input(id).isDisabled(), readonly: await input(id).getAttribute('readonly') };
            await snap(id, id);
            if (!isLegacy) {
                assert.deepEqual(observations.protection[id].state, { value: expected, events: [] });
                assert.equal(observations.protection[id].nativeDisabled, id === 'disabled');
                if (id === 'read') assert.notEqual(observations.protection[id].readonly, null);
            }
        }
    });
    await check('authored-templates-fields-rtl-pt-focus', async () => {
        await page.locator('#ref').click();
        observations.ref = { element: await page.evaluate(() => window.getStateElement('special')?.id), focused: await page.evaluate(() => document.activeElement?.id) };
        observations.alternate = { icon: await root('alternate').locator('[data-shape],.mi-minus').count(), iconPT: await root('alternate').locator('[data-pt="icon"],[data-pt="negative"]').count() };
        await input('alternate').focus();
        observations.alternate.label = await announced('alternate').textContent();
        await input('special').focus();
        observations.special = [];
        for (const [index, expected] of current('short').entries()) {
            const state = await value('special');
            const actual = multi ? state.value.id : state.value;
            observations.special.push({ actual, sr: await announced('special').textContent(), templated: await root('special').locator('[data-shape]').count() });
            await snap('rtl-' + index, 'special');
            if (!isLegacy) assert.equal(actual, expected);
            if (index < 2) await activate('special', 'Space');
        }
        assert.equal(await root('special').getAttribute('data-pt'), 'root');
        assert.equal(await announced('special').getAttribute('data-pt'), 'announce');
        if (!isLegacy) {
            assert.deepEqual(observations.ref, { element: 'special', focused: 'special-input' });
            assert.equal(observations.alternate.label, multi ? 'approved' : 'No localized');
        }
    });
    await check('tooltip-consumer-override-and-unstyled', async () => {
        await root('tooltip').hover();
        const tip = page.getByRole('tooltip');
        await tip.waitFor();
        observations.tooltip = { text: await tip.textContent(), position: await tip.getAttribute('class') };
        await snap('tooltip-open', 'tooltip');
        await page.mouse.move(10, 10);
        await tip.waitFor({ state: 'hidden' });
        observations.unstyled = { root: await root('bare').getAttribute('class'), box: await box('bare').count(), input: await input('bare').getAttribute('class') };
        observations.ownColor = await paint('probe');
        await snap('override', 'probe');
        await snap('unstyled', 'probe');
        if (!isLegacy) {
            assert.equal(observations.tooltip.text, 'State explanation');
            assert.match(observations.tooltip.position, /p-tooltip-right/);
            assert.equal(await root('bare').getAttribute('data-pt'), 'bare');
            assert.equal(observations.ownColor.width, 29);
            assert.equal(observations.ownColor.height, 29);
            assert.equal(observations.ownColor.box.backgroundColor, 'rgb(23, 80, 121)');
        }
    });
    await check('autofocus-after-mount', async () => {
        await page.locator('#auto-trigger').click();
        await input('auto').waitFor();
        observations.autofocus = await page.evaluate(() => document.activeElement?.id);
        if (!isLegacy) assert.equal(observations.autofocus, 'auto-input');
    });
    return { checks, failures, errors, observations, frames };
}

await runPackedAuraBrowser({
    fixture,
    verify,
    name: kind + '-matrix',
    v10CssPath: process.env.MANTLE_TEST_LEGACY_CSS || 'resources/themes/lara-light-indigo/theme.css',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    pageOptions: { viewport: { width: 620, height: 405 } }
});
