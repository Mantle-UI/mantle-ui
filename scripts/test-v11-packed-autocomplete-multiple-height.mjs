import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {AutoComplete} from '@mantle-ui/react/autocomplete';
IMPORT_PRESET
function App(){
 const [selected,setSelected]=useState([]),[narrow,setNarrow]=useState(false);
 const choices=['Germany','Austria','Switzerland','Luxembourg','United Kingdom','Czech Republic','Ireland'];
 return h('section',{style:{padding:24,width:narrow?180:450}},
  h('div',{id:'single'},h(AutoComplete,{value:'',placeholder:'Single'})),
  h('div',{id:'multi'},h(AutoComplete,{multiple:true,value:selected,placeholder:'Multiple',style:{width:'100%'},onChange:e=>setSelected(e.value)})),
  h('div',{id:'combo'},h(AutoComplete,{multiple:true,dropdown:true,value:selected,placeholder:'Dropdown',style:{width:'100%'},onChange:e=>setSelected(e.value)})),
  h('button',{id:'one',onClick:()=>setSelected(choices.slice(0,1))},'Choose one'),
  h('button',{id:'many',onClick:()=>{setSelected(choices);setNarrow(true)}},'Wrap several'),
  h('button',{id:'clear',onClick:()=>{setSelected([]);setNarrow(false)}},'Clear'));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;
const read = (page) =>
    page.evaluate(() => {
        const dim = (e) => {
            const s = getComputedStyle(e);

            return { h: e.getBoundingClientRect().height, fs: s.fontSize, font: s.fontFamily, p: s.paddingTop, bw: s.borderTopWidth, lh: s.lineHeight, min: s.minBlockSize, t: s.getPropertyValue('--mantle-autocomplete-input-padding-y').trim() };
        };

        const sel = (s) => document.querySelector(s);

        return {
            single: dim(sel('#single input')),
            multi: dim(sel('#multi .p-autocomplete-multiple-container')),
            input: dim(sel('#multi input')),
            combo: dim(sel('#combo .p-autocomplete-multiple-container')),
            button: dim(sel('#combo .p-autocomplete-dropdown')),
            chips: document.querySelectorAll('#multi .p-autocomplete-token').length
        };
    });
const directory = process.env.MANTLE_TEST_SCREENSHOTS;

if (directory) {
    await mkdir(directory, { recursive: true });
}

const near = (a, b) => Math.abs(a - b) <= 1;

const verify = async (page, url, mode, scheme, theme) => {
    const images = [];

    const shot = async (label) => {
        if (!directory) return;
        const file = [theme, mode, scheme, label].join('-') + '.png';

        await page.locator('#app section').screenshot({ path: join(directory, file) });
        images.push(file);
    };

    await page.goto(url);
    await page.locator('#multi input').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const empty = await read(page);

    await shot('empty');
    await page.locator('#one').click();
    const one = await read(page);

    await shot('one');
    await page.locator('#many').click();
    const many = await read(page);

    await shot('wrapped');
    await page.locator('#clear').click();
    const cleared = await read(page);
    const findings = [];

    for (const [name, state] of Object.entries({ empty, one, cleared })) {
        if (state.multi.h < state.single.h - 1) findings.push(name + ': multiple field is shorter than the same themed single field');
        if (!near(state.multi.h, empty.multi.h) || !near(state.combo.h, empty.combo.h)) findings.push(name + ': the first chip or clearing changes the single-row height');
        if (state.input.fs !== state.single.fs || state.input.font !== state.single.font) findings.push(name + ': the multiple input uses different typography');
    }

    for (const [name, state] of Object.entries({ empty, one, many, cleared })) {
        if (!near(state.combo.h, state.button.h)) findings.push(name + ': dropdown trigger and multiple field differ in height');
    }

    if (many.chips !== 7 || many.multi.h <= one.multi.h || many.combo.h <= one.combo.h) findings.push('chips do not wrap and grow naturally');
    if (cleared.chips !== 0) findings.push('clearing did not reset the chips');

    return { empty, one, many, cleared, findings, images };
};

const result = await runPackedAuraBrowser({ fixture, verify, name: 'autocomplete-multiple-size' });

assert.equal(result.flatMap(({ findings }) => findings).length, 0, 'Multiple AutoComplete must retain its initial one-row height until chips wrap');
