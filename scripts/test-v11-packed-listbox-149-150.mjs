/* Faithful Mantle ports of StackBlitz tfiy9yla and n8ih7hqg, linked in #150 and #149. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState, StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ListBox} from '@mantle-ui/react/listbox';
IMPORT_PRESET
const options = Array.from({length:35},(_,i)=>({name:'Name '+(i+1),code:'code-'+(i+1)}));
const itemTemplate = (option) => h('div',{style:{display:'flex',alignItems:'center'}},h('div',null,option.name));
function Example({id, virtual, docs=false}) {
    const [value,setValue] = useState(null);
    const [wheel,setWheel] = useState(0);
    return h('section',{id,style:{width:224,marginBottom:24}},
      h(ListBox,{value,onChange:e=>setValue(e.value),options,optionLabel:'name',itemTemplate,
        style:{width:'100%'},listStyle:docs?{height:'250px'}:{maxHeight:'250px'},virtualScrollerOptions:virtual!==null&&virtual!==undefined
        ? (virtual==='empty'?{}:docs?{itemSize:38,style:{height:'100%'}}:{itemSize:10,onScroll:()=>setWheel(n=>n+1)})
        : undefined}),
      h('output',{'data-wheel':wheel},value?.name??''));
}
createRoot(document.querySelector('#app')).render(h(StrictMode,null,h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
  h(Example,{id:'ordinary'}),h(Example,{id:'virtual-reported',virtual:'reported'}),h(Example,{id:'virtual-empty',virtual:'empty'}),h(Example,{id:'virtual-docs',virtual:'docs',docs:true}))));
`;

async function settle(page, read, delay = 500) {
    await page.evaluate((wait) => new Promise((resolve) => setTimeout(resolve, wait)), delay);
    return read();
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const control = page.locator('#ordinary');
    const viewport = control.locator('.p-listbox-list-wrapper');
    await viewport.locator('[role=option]').first().waitFor();
    const geometry = await viewport.boundingBox();
    assert.ok(geometry.height >= 240 && geometry.height <= 260);
    // As the original reporter clarified, keep the pointer stationary for all wheel/click pairs.
    const point = { x: geometry.x + 82, y: geometry.y + 110 };
    const read = () =>
        page.evaluate(({ x, y }) => {
            const option = document.elementFromPoint(x, y)?.closest('[role=option]');
            const viewport = document.querySelector('#ordinary .p-listbox-list-wrapper');
            return { atPointer: option?.textContent?.trim() ?? null, scrollTop: viewport.scrollTop, selection: document.querySelector('#ordinary output').textContent };
        }, point);
    await page.mouse.move(point.x, point.y);
    const initial = await read();
    assert.match(initial.atPointer, /^Name \d+$/);
    await page.mouse.click(point.x, point.y);
    assert.equal((await settle(page, read)).selection, initial.atPointer);
    const pointer = [];
    for (const delta of [420, 145, -210, -114, 272]) {
        const previous = await read();
        await page.mouse.wheel(0, delta);
        await page.waitForFunction((y) => document.querySelector('#ordinary .p-listbox-list-wrapper').scrollTop !== y, previous.scrollTop);
        const before = await read();
        assert.match(before.atPointer, /^Name \d+$/);
        await page.mouse.click(point.x, point.y);
        pointer.push({ before, after: await settle(page, read) });
    }
    const pointerDefects = pointer.filter(({ before, after }) => before.atPointer !== after.selection || Math.abs(before.scrollTop - after.scrollTop) > 1);

    const peek = (id) =>
        page.locator('#' + id).evaluate((element) => {
            const wrapper = element.querySelector('.p-listbox-list-wrapper');
            const scroller = element.querySelector('.p-virtualscroller');
            return { count: element.querySelectorAll('[role=option]').length, wrapper: wrapper.clientHeight, scroller: scroller?.clientHeight ?? null };
        });
    const exactGeometry = {
        reported: await peek('virtual-reported'),
        empty: await peek('virtual-empty'),
        docs: await peek('virtual-docs')
    };
    assert.deepEqual(errors, []);
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_LISTBOX_OBSERVE !== '1') {
        assert.ok(exactGeometry.docs.count > 0 && exactGeometry.docs.count < 35, 'The documented positive itemSize variant renders a virtual window');
        assert.equal(exactGeometry.docs.scroller, 250);
        assert.ok(exactGeometry.reported.count > 0, 'maxHeight-only virtual config mounts options');
        assert.equal(exactGeometry.reported.scroller, 250);
        assert.deepEqual(exactGeometry.empty, { count: 35, wrapper: 250, scroller: null }, 'Without a positive size the ordinary scrollable list still renders');
        assert.deepEqual(pointerDefects, [], 'An actual click should select the option under the unchanged pointer without changing manual scroll');
    }
    return { mode, scheme, checks: [], exactGeometry, pointer, pointerDefects };
}
await runPackedAuraBrowser({ fixture, verify, name: 'listbox-149-150', v10CssPath: 'resources/themes/lara-light-indigo/theme.css' });
