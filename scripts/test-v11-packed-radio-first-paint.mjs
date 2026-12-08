import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_RADIO_CAPTURES;
assert.ok(output);
await mkdir(output, { recursive: true });
const fixture = String.raw`
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {RadioButton} from '@mantle-ui/react/radiobutton';
IMPORT_PRESET
const observations=window.observations={load:[],mount:[],check:[],uncheck:[]};
let phase='load', began=performance.now();
function reset(next){phase=next;began=performance.now()}
function getRadio(){return document.querySelector('#indicator .p-radiobutton-icon')}
function record(time){
 const indicator=getRadio();
 if(indicator&&observations[phase].length<40){
  const css=getComputedStyle(indicator);
  const matrix=css.transform==='none'?null:new DOMMatrixReadOnly(css.transform);
  observations[phase].push({ ms:time-began, scale:matrix?.a??1, visibility:css.visibility, fill:css.backgroundColor, width:css.width, duration:css.transitionDuration });
 }
 requestAnimationFrame(record);
}
requestAnimationFrame(record);
function Content(){
 const [mounted,setMounted]=useState(true);
 const [checked,setChecked]=useState(true);
 return h('section',{style:{background:'var(--mantle-surface-ground,#f4f4f5)',padding:'20px'}},
  h('h1',null,'RadioButton initial paint'),
  h('button',{id:'mount',onClick:()=>{if(mounted){setMounted(false)}else{reset('mount');setMounted(true)}}},'Toggle mount'),
  h('button',{id:'check',onClick:()=>{reset(checked?'uncheck':'check');setChecked(!checked)}},'Toggle checked'),
  mounted?h('label',{style:{display:'inline-flex',gap:12,alignItems:'center',margin:20},htmlFor:'radio-widget'},
   h(RadioButton,{id:'indicator',inputId:'radio-widget',checked,value:'live',name:'startup'}),'State'):null);
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{value:{theme:PRESET,}},h(Content)));
`;
async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.observations?.load.length >= 4);
    await page.locator('#mount').click();
    await page.locator('#indicator').waitFor({ state: 'detached' });
    await page.locator('#mount').click();
    await page.waitForFunction(() => window.observations.mount.length >= 4);
    await page.evaluate(() => document.fonts.ready);
    const fields = page.locator('#indicator');
    const selected = path.join(output, [theme, scheme, mode, 'selected.png'].join('-'));
    await fields.screenshot({ path: selected });
    await page.locator('#check').click();
    await page.waitForFunction(() => window.observations.uncheck.some((frame) => frame.visibility === 'hidden' && frame.scale <= 0.101));
    const deselected = path.join(output, [theme, scheme, mode, 'deselected.png'].join('-'));
    await fields.screenshot({ path: deselected });
    await page.locator('#check').click();
    await page.waitForFunction(() => window.observations.check.some((frame) => frame.visibility === 'visible' && frame.scale >= 0.999));
    const log = await page.evaluate(() => window.observations);
    const facts = { load: log.load[0], mount: log.mount[0], checkedFrames: log.check.length, uncheckedFrames: log.uncheck.length, selected, deselected };
    const findings = [];
    for (const state of ['load', 'mount']) {
        if (facts[state].visibility !== 'visible' || facts[state].scale < 0.999 || facts[state].fill === 'rgba(0, 0, 0, 0)' || parseFloat(facts[state].width) === 0) findings.push({ state, ...facts[state] });
    }
    assert.deepEqual(errors, []);
    return { facts, findings };
}
const results = await runPackedAuraBrowser({ fixture, verify, name: 'radiobutton-stock-motion', useInstalledPackage: true, disableTransitions: false, pageOptions: { viewport: { width: 720, height: 300 } } });

assert.deepEqual(
    results.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding }))),
    [],
    'Selected control must be styled on its first browser frame.'
);
