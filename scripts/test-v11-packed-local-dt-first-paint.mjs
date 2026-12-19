import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_DT_CAPTURES;
assert.ok(output);
await mkdir(output, { recursive: true });
const fixture = String.raw`
import {createElement as h,StrictMode,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
IMPORT_PRESET
const samples=window.samples={local:[],removed:[]};
function styleSnapshot(element){
 const css=getComputedStyle(element);
 return {padding:css.paddingInlineStart,background:css.backgroundColor,foreground:css.color};
}
function paint(){
 const area=document.querySelector('[data-paint-phase]');
 const plain=document.querySelector('#plain');
 const local=document.querySelector('#local');
 if(area&&plain&&local&&!area.hidden){
  const values=samples[area.dataset.paintPhase];
  if(values.length<12)values.push({plain:styleSnapshot(plain),local:styleSnapshot(local),sheets:document.querySelectorAll('style[data-mantle-theme-local]').length});
 }
 requestAnimationFrame(paint);
}
requestAnimationFrame(paint);
function Fixture(){
 const [active,setActive]=useState(true);
 return h(MantleProvider,{value:{theme:PRESET,}},h('main',{style:{background:'var(--mantle-surface-ground,#f4f4f5)',padding:24}},
  h('section',{id:'pair','data-paint-phase':active?'local':'removed',style:{display:'inline-flex',gap:24}},
   h(Button,{id:'plain',label:'Plain'}),
   h(Button,{id:'local',label:'Local',dt:active?{root:{paddingX:'51px'}}:undefined})),
  h('button',{id:'remove',onClick:()=>setActive(false),style:{display:'block',marginTop:16}},'Remove local token')));
}
createRoot(document.querySelector('#app')).render(h(StrictMode,null,h(Fixture)));
`;
async function verify(page, url, mode, scheme, theme) {
    const failures = [];
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.samples.local.length >= 8);
    const before = await page.evaluate(() => window.samples.local);
    const runtime = mode === 'runtime';
    const target = runtime ? '51px' : before.at(-1).plain.padding;
    const live = before.at(-1);
    assert.ok(live.plain.background !== 'rgba(0, 0, 0, 0)', 'Stock sibling must have an opaque themed background');
    assert.notEqual(live.plain.padding, '51px');
    assert.equal(live.local.padding, target);
    assert.equal(live.sheets, runtime ? 1 : 0);
    const first = before[0];
    if (first.local.padding !== target || first.sheets !== (runtime ? 1 : 0)) failures.push({ phase: 'mount', target, observed: first.local.padding, sheets: first.sheets });
    if (JSON.stringify(first.plain) !== JSON.stringify(live.plain)) failures.push({ phase: 'mount-stock', first: first.plain, settled: live.plain });
    const initial = path.join(output, [theme, scheme, mode, 'local.png'].join('-'));
    await page.locator('#pair').screenshot({ path: initial });
    await page.locator('#remove').click();
    await page.waitForFunction(() => window.samples.removed.length >= 8);
    const after = await page.evaluate(() => window.samples.removed);
    assert.deepEqual(after.at(-1).plain, live.plain);
    assert.equal(after.at(-1).local.padding, live.plain.padding);
    assert.equal(after.at(-1).sheets, 0, 'Removing the override must dispose its owned style');
    if (after[0].local.padding !== live.plain.padding || after[0].sheets !== 0) failures.push({ phase: 'remove', target: live.plain.padding, observed: after[0].local.padding, sheets: after[0].sheets });
    if (JSON.stringify(after[0].plain) !== JSON.stringify(live.plain)) failures.push({ phase: 'remove-stock', first: after[0].plain, settled: live.plain });
    const removed = path.join(output, [theme, scheme, mode, 'removed.png'].join('-'));
    await page.locator('#pair').screenshot({ path: removed });
    assert.deepEqual(errors, []);
    return { failures, first, live, after: after[0], end: after.at(-1), initial, removed };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'paint-before-local-dt', useInstalledPackage: true, disableTransitions: false, pageOptions: { viewport: { width: 720, height: 300 } } });

const problems = report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure })));
assert.deepEqual(problems, [], 'Local tokens must apply before first paint without changing the stock sibling.');
