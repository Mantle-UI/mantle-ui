import fs from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(output);
await fs.mkdir(output, { recursive: true });
const custom = process.env.MANTLE_TEST_ORDER_TREE_CUSTOM === '1';
const reportOnly = process.env.MANTLE_TEST_ORDER_TREE_REPORT === '1';
const fixture = [
    "import {createElement as h,useState} from 'react'; import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api'; import {OrderList} from '@mantle-ui/react/orderlist'; import {Tree} from '@mantle-ui/react/tree';",
    'IMPORT_PRESET',
    custom ? "import {definePreset} from '@mantle-ui/react/themes';" : '',
    'const base=PRESET, custom=' + custom + "; const tint={selectedColor:'#5c187f',selectedBackground:'#f6ecfa',selectedHoverBackground:'#f6ecfa',selectedFocusBackground:'#f6ecfa'};",
    "const components={orderlist:{item:tint},tree:{node:tint,nodeIcon:{selectedColor:'#123b49'}}}; const theme=custom && base ? {...base,preset:definePreset(base.preset,{components})}:base;",
    "if(custom && !base){for(const [component, parts] of Object.entries(components))for(const [part, values] of Object.entries(parts))for(const [key,value] of Object.entries(values))document.querySelector('#app').style.setProperty('--mantle-'+component+'-'+part.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+'-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value);}",
    "const list=['First','Second','Unselected'].map(label=>({id:label,label})); const tree=list.map(({id,label})=>({key:id,label,icon:'selection-audit-icon'}));",
    'function Scene(){const [selection,setSelection]=useState([]);const [keys,setKeys]=useState({});',
    "return h('main',{style:{maxWidth:550,margin:'12px'}},h('section',{id:'order'},h(OrderList,{value:list,selection,onSelectionChange:e=>setSelection(e.value),dataKey:'id',metaKeySelection:true,itemTemplate:v=>h('span',null,v.label),header:'OrderList'})),h('section',{id:'tree'},h(Tree,{value:tree,selectionMode:'multiple',metaKeySelection:true,selectionKeys:keys,onSelectionChange:e=>setKeys(e.value),nodeTemplate:v=>h('span',null,v.label)})));}",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false,ripple:false}},h(Scene)));"
].join('\n');
function paint(node) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rgb = () => Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
    const layer = (color) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
    };
    const stack = [];
    for (let e = node; e; e = e.parentElement) stack.push(getComputedStyle(e).backgroundColor);
    layer('#fff');
    for (const color of stack.reverse()) layer(color);
    const bg = rgb(),
        foreground = getComputedStyle(node).color;
    layer(foreground);
    const fg = rgb();
    const lin = (x) => ((x /= 255) <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    const lum = (rgb) => rgb.map(lin).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
    const [lo, hi] = [lum(bg), lum(fg)].sort((a, b) => a - b);
    return { ratio: Number(((hi + 0.05) / (lo + 0.05)).toFixed(3)), foreground, fg, bg };
}
async function verify(page, url, mode, scheme, theme) {
    const samples = {};
    const failures = [];
    const images = [];
    try {
        await page.goto(url);
        for (const [name, role] of [
            ['order', 'option'],
            ['tree', 'treeitem']
        ]) {
            const section = page.locator('#' + name);
            const one = section.getByText('First', { exact: true }),
                two = section.getByText('Second', { exact: true }),
                plain = section.getByText('Unselected', { exact: true });
            const firstRow = section.getByRole(role, { name: 'First', exact: true });
            const secondRow = section.getByRole(role, { name: 'Second', exact: true });
            await one.click();
            await two.click({ modifiers: ['Control'] });
            if (name === 'order') {
                const listbox = section.getByRole('listbox');
                await listbox.press('Home');
                await listbox.press('ArrowDown');
            } else {
                await firstRow.press('ArrowDown');
            }
            await page.mouse.move(0, 0);
            assert.equal(await firstRow.getAttribute('aria-selected'), 'true', name + ' first selected');
            assert.equal(await secondRow.getAttribute('aria-selected'), 'true', name + ' second selected');
            if (name === 'order') {
                const focus = await secondRow.evaluate((el) => el.classList.contains('p-focus') || (el.id && el.closest('[role=listbox]')?.getAttribute('aria-activedescendant') === el.id));
                assert.equal(Boolean(focus), true, 'OrderList second option keyboard-focused');
            } else {
                const focus = await secondRow.evaluate((el) => el === document.activeElement && el.matches(':focus-visible'));
                assert.equal(focus, true, 'Tree second item has actual keyboard focus');
            }
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            const paints = { selected: await one.evaluate(paint), focused: await two.evaluate(paint), plain: await plain.evaluate(paint) };
            let file = [theme, mode, scheme, name, 'focus'].join('-') + '.png';
            await section.screenshot({ path: join(output, file) });
            images.push(file);
            await one.hover();
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            paints.hover = await one.evaluate(paint);
            file = [theme, mode, scheme, name, 'hover'].join('-') + '.png';
            await section.screenshot({ path: join(output, file) });
            images.push(file);
            if (custom) for (const key of ['selected', 'focused', 'hover']) assert.equal(paints[key].foreground, 'rgb(92, 24, 127)', name + ' ' + key + ' respects public selectedColor override');
            if (name === 'tree') {
                const icon = await firstRow.locator('.selection-audit-icon').evaluate((node) => getComputedStyle(node).color);
                assert.equal(icon, custom ? 'rgb(18, 59, 73)' : paints.selected.foreground, 'Selected Tree icon follows the readable foreground and keeps its token override');
            }
            samples[name] = paints;
        }
    } catch (e) {
        failures.push({ kind: 'fixture', message: String(e.stack || e) });
    }
    return { samples, failures, images };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'orderlist-tree-selection-color', v10CssPath: 'resources/themes/{theme}/theme.css' });
const rows = report.flatMap(({ theme, mode, scheme, samples, failures }) => Object.entries(samples).map(([name, value]) => ({ theme, mode, scheme, name, ...Object.fromEntries(Object.entries(value).map(([k, v]) => [k, v.ratio])), details: value })));
const failures = report.flatMap((x) => x.failures.map((f) => ({ ...f, theme: x.theme, mode: x.mode, scheme: x.scheme })));
const low = rows.filter(({ selected, focused, hover }) => Math.min(selected, focused, hover) < 4.5);
await fs.writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify({ contexts: report.length, rows, failures, low }, null, 2));
console.log(JSON.stringify({ contexts: report.length, rows: rows.length, fixtureFailures: failures.slice(0, 3), low: low.map(({ theme, mode, scheme, name, selected, focused, hover }) => ({ theme, mode, scheme, name, selected, focused, hover })) }));
assert.deepEqual(failures, []);
if (!reportOnly) assert.deepEqual(low, [], 'Selection label contrast must be at least 4.5:1.');
