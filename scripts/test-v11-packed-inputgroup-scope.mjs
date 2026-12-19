/* Packed public InputGroup recipes and isolation between global tokens and nested provider scopes. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { InputText } from '@mantle-ui/react/inputtext';
import { Panel } from '@mantle-ui/react/panel';
import { Aura, applyPreset, definePreset } from '@mantle-ui/react/themes';
const base = (background) => definePreset(Aura,{components:{inputgroup:{addon:{background}}}});
const outer=base('#365472');
const inner=base('#92663c');
const global=base('#244a33');
const group=(id)=>h('div',{id,className:'p-inputgroup'},h('span',{className:'p-inputgroup-addon'},'$'),h(InputText,{'aria-label':id,defaultValue:'42'}));
const provider=(preset,children)=>h(MantleProvider,{themeMode:'controlled',value:{theme:{preset},cssTransition:false}},children);
createRoot(document.getElementById('app')).render(h('section',null,
    h('button',{id:'install',onClick:()=>applyPreset(global)},'Apply document preset'),
    group('outside'),
    provider(outer,h('div',null,
        group('logical-only'),
        h(Panel,{header:'Outer surface'},group('outer'),
            provider(inner,h(Panel,{header:'Nested surface'},group('inner'))))))
));
`;
async function run(page, url, mode, scheme) {
    await page.goto(url);
    const paint = (id) => page.locator('#' + id + ' .p-inputgroup-addon').evaluate((el) => getComputedStyle(el).backgroundColor);
    await page.locator('#inner').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#inner .p-inputgroup-addon')).backgroundColor === 'rgb(146, 102, 60)');
    const before = { outside: await paint('outside'), logicalOnly: await paint('logical-only'), outer: await paint('outer'), inner: await paint('inner') };
    assert.deepEqual(before, { outside: 'rgba(0, 0, 0, 0)', logicalOnly: 'rgba(0, 0, 0, 0)', outer: 'rgb(54, 84, 114)', inner: 'rgb(146, 102, 60)' });
    await page.locator('#install').click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#outside .p-inputgroup-addon')).backgroundColor === 'rgb(36, 74, 51)');
    const after = { outside: await paint('outside'), logicalOnly: await paint('logical-only'), outer: await paint('outer'), inner: await paint('inner') };
    assert.deepEqual(after, { outside: 'rgb(36, 74, 51)', logicalOnly: 'rgb(36, 74, 51)', outer: 'rgb(54, 84, 114)', inner: 'rgb(146, 102, 60)' });
    return { mode, scheme, before, after, checks: ['Document-wide applyPreset styles ordinary InputGroup markup without overriding two nested scoped Panel recipes'] };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'inputgroup-scope', presetNames: ['aura'], modes: ['runtime'] });
