/* Render actual selected and keyboard-focused PickList labels in packaged themes. */
import assert from 'node:assert/strict';

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const shots = process.env.MANTLE_TEST_SCREENSHOTS;
const custom = process.env.MANTLE_TEST_PICKLIST_CUSTOM_COLOR === '1';
if (shots) await mkdir(shots, { recursive: true });

const fixture = `
import {createElement as h} from 'react'; import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api'; import {PickList} from '@mantle-ui/react/picklist';
import {definePreset} from '@mantle-ui/react/themes';
IMPORT_PRESET
const custom = ${custom};
const config = PRESET, patch = {item:{selectedColor:'#5c187f',selectedBackground:'#f6ecfa',selectedFocusBackground:'#f6ecfa',selectedHoverBackground:'#f6ecfa'}};
const root = document.querySelector('#app');
if(custom && !config) for(const [key,value] of Object.entries(patch.item)) root.style.setProperty('--mantle-picklist-item-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value);
const theme = custom && config ? {...config,preset:definePreset(config.preset,{components:{picklist:patch}})} : config;
const row=label=>({id:label,label}); const itemTemplate=item=>h('span',{className:'item-text'},item.label);
createRoot(root).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false,ripple:false}},h(PickList,{source:[row('First selected'),row('Second selected'),row('Unselected')],target:[row('Target')],dataKey:'id',itemTemplate,metaKeySelection:true,showSourceControls:false,showTargetControls:false})));
`;
function paint(node) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d', { willReadFrequently: true });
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
    return { ratio: Number(((hi + 0.05) / (lo + 0.05)).toFixed(2)), foreground, fg, bg };
}
async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    const first = page.getByText('First selected', { exact: true }),
        second = page.getByText('Second selected', { exact: true });
    await first.click();
    await second.click({ modifiers: ['Control'] });
    const source = page.getByRole('listbox').first();
    await source.press('Home');
    await source.press('ArrowDown');
    await page.mouse.move(0, 0);
    assert.deepEqual(await source.getByRole('option', { selected: true }).allTextContents(), ['First selected', 'Second selected']);
    const focusMarker = await source.getByRole('option').evaluateAll((items) => items.map((item) => item.classList.contains('p-focus')));
    assert.deepEqual(focusMarker, [false, true, false], 'Only the second selected row should be keyboard-focused');
    const firstPaint = await first.evaluate(paint),
        secondPaint = await second.evaluate(paint),
        plainPaint = await page.getByText('Unselected', { exact: true }).evaluate(paint);
    if (shots) await page.locator('.p-picklist').screenshot({ path: join(shots, [theme, mode, scheme, 'selected-focus'].join('-') + '.png') });
    await first.hover();
    const hoverPaint = await first.evaluate(paint);
    if (shots) await page.locator('.p-picklist').screenshot({ path: join(shots, [theme, mode, scheme, 'selected-hover'].join('-') + '.png') });
    if (custom) for (const sample of [firstPaint, secondPaint, hoverPaint]) assert.equal(sample.foreground, 'rgb(92, 24, 127)');
    return { firstPaint, secondPaint, hoverPaint, plainPaint };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'picklist-selection-contrast' });
const ratios = report.map(({ theme, mode, scheme, firstPaint, secondPaint, hoverPaint }) => ({ theme, mode, scheme, selected: firstPaint.ratio, focused: secondPaint.ratio, hover: hoverPaint.ratio }));
const failures = ratios.filter(({ selected, focused, hover }) => Math.min(selected, focused, hover) < 4.5);
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.ratios.json', JSON.stringify(ratios, null, 2));
assert.deepEqual(failures, [], 'Ordinary PickList labels must remain readable after selection and focus in every tested preset.');
