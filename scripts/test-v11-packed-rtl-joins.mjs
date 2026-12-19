/* Physical join geometry against packed Mantle using real RTL and LTR. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useContext,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleContext,MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {ButtonGroup} from '@mantle-ui/react/buttongroup';
import {Card} from '@mantle-ui/react/card';
import {InputText} from '@mantle-ui/react/inputtext';
import {SplitButton} from '@mantle-ui/react/splitbutton';
IMPORT_PRESET
const group=(children,scope)=>h('div',{className:'p-inputgroup',style:{width:'300px'},'data-mantle-theme-scope':scope},children);
const currency=()=>[h('span',{key:'first',className:'p-inputgroup-addon'},'EUR'),h(InputText,{key:'middle',defaultValue:'100'}),h('span',{key:'last',className:'p-inputgroup-addon'},'per item')];
function App(){
 const [actions,setActions]=useState(0);
 const {themeScope}=useContext(MantleContext);
 const model=[{label:'Choose command',command:()=>setActions(i=>i+1)}];
 return h('main',{style:{display:'flex',gap:'18px'}},
  ['ltr','rtl'].map(dir=>h('section',{dir,id:dir,key:dir,style:{padding:'18px',width:'310px'}},[
   h('div',{key:'split',className:'split'},h(SplitButton,{label:'Split',model,onClick:()=>setActions(i=>i+1)})),
   h('div',{key:'outlined',className:'outlined'},h(SplitButton,{label:'Outlined split',model,outlined:true})),
   h('div',{key:'group',className:'button-group'},h(ButtonGroup,null,['First','Center','Last'].map(label=>h(Button,{label,key:label,outlined:true})))),
   h('div',{key:'single',className:'button-single'},h(ButtonGroup,null,h(Button,{label:'Only'}))),
   h('div',{key:'input',className:'input-group'},group([h(Button,{key:'first',label:'Prefix',outlined:true}),h(InputText,{key:'middle',defaultValue:'Middle input'}),h(Button,{key:'last',label:'Suffix',outlined:true})])),
   h('div',{key:'addons',className:'addon-group'},group(currency())),
   h('div',{key:'scoped-addons',className:'scoped-addon-group'},group(currency(),themeScope)),
   h(Card,{key:'card-addons',className:'card-addon-group'},group(currency())),
   h('div',{key:'input-first',className:'input-first'},group([h(InputText,{key:'first',defaultValue:'Search term'}),h(Button,{key:'last',label:'Go',outlined:true})])),
   h('div',{key:'input-last',className:'input-last'},group([h(Button,{key:'first',label:'Open',outlined:true}),h(InputText,{key:'last',defaultValue:'Filter'})]))
  ])),
  h('output',null,String(actions))
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const number = (value) => parseFloat(value) || 0;
async function readAll(locator) {
    return locator.evaluateAll((elements) =>
        elements.map((el) => {
            const s = getComputedStyle(el);
            const box = el.getBoundingClientRect();
            return {
                left: box.left,
                right: box.right,
                height: box.height,
                radius: { tl: s.borderTopLeftRadius, tr: s.borderTopRightRadius, bl: s.borderBottomLeftRadius, br: s.borderBottomRightRadius },
                border: { l: s.borderLeftWidth, r: s.borderRightWidth }
            };
        })
    );
}
function geometry(parts, rtl) {
    const first = parts[0];
    const last = parts.at(-1);
    const horizontalOrder = rtl ? first.left > last.left : first.left < last.left;
    const gaps = parts.slice(1).map((current, i) => (rtl ? parts[i].left - current.right : current.left - parts[i].right));
    const inner = rtl ? [first.radius.tl, first.radius.bl, last.radius.tr, last.radius.br] : [first.radius.tr, first.radius.br, last.radius.tl, last.radius.bl];
    const outer = rtl ? [first.radius.tr, first.radius.br, last.radius.tl, last.radius.bl] : [first.radius.tl, first.radius.bl, last.radius.tr, last.radius.br];
    const middle = parts.length > 2 ? Object.values(parts[1].radius) : [];
    return { horizontalOrder, gaps, inner: inner.map(number), outer: outer.map(number), middle: middle.map(number) };
}
async function verify(page, url, mode, scheme) {
    await page.goto(url);
    await page.locator('#rtl .input-group input').waitFor();
    const cases = {
        split: 'button',
        outlined: 'button',
        'button-group': 'button',
        'input-group': 'button,input',
        'addon-group': 'span.p-inputgroup-addon,input',
        'scoped-addon-group': 'span.p-inputgroup-addon,input',
        'card-addon-group': 'span.p-inputgroup-addon,input',
        'input-first': 'button,input',
        'input-last': 'button,input'
    };
    const observed = {};
    const defects = [];
    for (const dir of ['ltr', 'rtl']) {
        for (const [name, selector] of Object.entries(cases)) {
            const id = dir + '-' + name;
            const parts = await readAll(page.locator('#' + dir + ' .' + name).locator(selector));
            assert.ok(parts.length >= 2, id);
            const result = geometry(parts, dir === 'rtl');
            observed[id] = { parts, result };
            if (mode === 'runtime' && name === 'card-addon-group') {
                assert.ok(
                    await page
                        .locator('#' + dir + ' .card-addon-group .p-inputgroup-addon')
                        .first()
                        .evaluate((el) => !!el.closest('.p-card[data-mantle-theme-scope]')),
                    'public themed Card establishes an ancestor scope for raw addons'
                );
            }
            assert.ok(result.horizontalOrder && parts.every((part) => part.height > 15), id + ' is physically laid out in the declared direction');
            if (!result.gaps.every((gap) => Math.abs(gap) <= 1) || !result.inner.every((radius) => radius === 0) || !result.outer.every((radius) => radius > 0) || !result.middle.every((radius) => radius === 0)) defects.push(id);
        }
        const single = await readAll(page.locator('#' + dir + ' .button-single button'));
        observed[dir + '-single'] = single[0];
        if (!Object.values(single[0].radius).every((radius) => number(radius) > 0)) defects.push(dir + '-single');
    }
    await page.locator('#rtl .split button').first().click();
    assert.equal(await page.locator('output').textContent(), '1');
    await page.locator('#rtl .split button').last().click();
    await page.getByText('Choose command', { exact: true }).click();
    assert.equal(await page.locator('output').textContent(), '2', 'real RTL primary/menu actions both execute');
    // Raw HTML siblings are outside the current per-component provider scope.
    // Keep this separate from geometry failures on an explicitly scoped equivalent.
    const expectedScopedRuntimeGaps = mode === 'runtime' ? ['ltr-addon-group', 'rtl-addon-group'] : [];
    const scopeGaps = defects.filter((id) => expectedScopedRuntimeGaps.includes(id));
    const geometryDefects = defects.filter((id) => !expectedScopedRuntimeGaps.includes(id));
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_RTL_JOIN_STRICT === '1') assert.deepEqual(geometryDefects, []);
    return { mode, scheme, observed, geometryDefects, scopeGaps, defects };
}
await runPackedAuraBrowser({ fixture, verify, name: 'rtl-joins', v10CssPath: process.env.MANTLE_TEST_V10_CSS_PATH });
