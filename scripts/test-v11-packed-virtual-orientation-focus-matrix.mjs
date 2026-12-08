import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { VirtualScroller } from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const entries = Array.from({length: 160}, (_, id) => ({ id }));
const appended = [...entries, {id: 160}];
const rotated = [entries[0], ...entries.slice(2), entries[1]];
function Scene() {
    const [orientation, setOrientation] = useState('vertical');
    const [items, setItems] = useState(entries);
    const [last, setLast] = useState('-');
    const ref = useRef(null);
    const keyed = location.hash === '#keyed';
    const keydown = event => {
        if (['o', 'a', 'r', 'x'].includes(event.key)) event.preventDefault();
        if (event.key === 'o') setOrientation(current => current === 'vertical' ? 'horizontal' : 'vertical');
        if (event.key === 'a') setItems(appended);
        if (event.key === 'r') setItems(rotated);
        if (event.key === 'x') setItems(entries);
    };
    return h('section', {id:'stage', 'data-row-count':items.length, onKeyDown:keydown},
        h('style', null, \`#stage{box-sizing:border-box;width:460px;margin:20px;padding:14px;background:var(--mantle-surface-card,#3c4556);color:var(--mantle-text-color,#fff);font:16px Arial} #scroller{border:1px solid var(--mantle-content-border-color,#888)} #stage>*+*{margin-top:5px}.audit-option{box-sizing:border-box;display:flex;align-items:center;padding:2px 6px}.audit-option>button{padding:.15rem .65rem}.audit-option>button:focus{outline:2px solid currentColor}.audit-vertical{height:42px;width:100%}.audit-horizontal{flex:0 0 110px;height:110px;width:110px}\`),
        h('h2', null, 'Interactive virtual rows'),
        h(Button, {id:'before', label:'Before viewport'}),
        h(VirtualScroller, {id:'scroller', ref, tabIndex:0, orientation, items, itemSize:orientation === 'vertical' ? 42 : 110, style:{width:'385px',height:'136px'}, itemTemplate:item => h('div', {key:keyed ? item.id : undefined, className:'audit-option audit-'+orientation},
            h(Button, {'data-item':item.id, label:'Item '+item.id, onClick:()=>setLast(String(item.id))}))}),
        h(Button, {id:'after', label:'After viewport'}),
        h('output', {id:'last'}, last));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;

const view = (page) =>
    page.locator('#scroller').evaluate((el) => {
        const bounds = el.getBoundingClientRect();
        const rows = [...el.querySelectorAll('[data-item]')];
        const visible = rows
            .filter((node) => {
                const r = node.getBoundingClientRect();
                return r.bottom > bounds.top + 2 && r.top < bounds.bottom - 2 && r.right > bounds.left + 2 && r.left < bounds.right - 2;
            })
            .map((node) => Number(node.dataset.item));
        return {
            top: el.scrollTop,
            left: el.scrollLeft,
            scroll: [el.scrollHeight, el.scrollWidth],
            size: [el.clientHeight, el.clientWidth],
            visible,
            docScroll: [scrollX, scrollY],
            focus: document.activeElement?.dataset.item ?? document.activeElement?.id ?? '',
            tag: document.activeElement?.tagName
        };
    });
const ready = async (page, url) => {
    await page.goto(url);
    await page.locator('#scroller [data-item="0"]').waitFor();
    await page.evaluate(() => document.fonts.ready);
};
const verify = async (page, url, mode, scheme, theme) => {
    const errors = [];
    const result = {};
    page.on('pageerror', (err) => errors.push(err.message));
    await ready(page, url);
    const scroller = page.locator('#scroller');
    let snap = await view(page);
    assert.ok(snap.visible.length >= 3 && snap.visible.slice(0, 3).join(',') === '0,1,2', JSON.stringify(snap));
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, 'scroller');
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, '0');
    await page.keyboard.press('a'); // same ordering plus one new row
    await page.locator('#stage[data-row-count="161"]').waitFor();
    // Old and new defer this spacer update until a subsequent render; record it without suppressing the matrix.
    result.appendSpacerUpdatedImmediately = await page
        .waitForFunction(() => document.getElementById('scroller').scrollHeight >= 161 * 42, undefined, { timeout: 200 })
        .then(
            () => true,
            () => false
        );
    result.spacerAfterAppend = await view(page);
    result.appendPreservesFocus = (await view(page)).focus;
    assert.equal(result.appendPreservesFocus, '0');
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, '1');
    await page.keyboard.press('r'); // same index now represents a different logical entity
    await page.waitForFunction(() => document.querySelectorAll('#scroller [data-item]')[1]?.textContent === 'Item 2');
    result.afterReorderUnkeyed = await view(page);
    await page.keyboard.press('Enter');
    result.activatedAfterReorderUnkeyed = await page.locator('#last').textContent();
    await page.keyboard.press('x');
    await page.waitForFunction(() => document.querySelectorAll('#scroller [data-item]')[1]?.textContent === 'Item 1');

    // Scroll at actual browser wheel level, not via scrollToIndex.
    await scroller.hover();
    await page.mouse.wheel(0, 765);
    await page.waitForFunction(() => document.getElementById('scroller').scrollTop > 600);
    await page.waitForFunction(() => {
        const el = document.getElementById('scroller');
        const b = el.getBoundingClientRect();
        return [...el.querySelectorAll('[data-item]')].some((node) => {
            const r = node.getBoundingClientRect();
            return Number(node.dataset.item) > 10 && r.top < b.bottom - 2 && r.bottom > b.top + 2;
        });
    });
    result.nativeVertical = await view(page);
    const item = result.nativeVertical.visible[1];
    await scroller.locator('[data-item="' + item + '"]').focus();
    assert.equal((await view(page)).focus, String(item));
    await page.keyboard.press('o');
    await scroller.locator('[data-item="0"]').waitFor();
    await page.waitForFunction(() => document.querySelector('#scroller').classList.contains('p-virtualscroller-horizontal'));
    result.horizontalReset = await view(page);
    assert.deepEqual([result.horizontalReset.top, result.horizontalReset.left, ...result.horizontalReset.docScroll], [0, 0, 0, 0], JSON.stringify(result.horizontalReset));
    assert.deepEqual(result.horizontalReset.visible, [0, 1, 2, 3], JSON.stringify(result.horizontalReset));
    await page.keyboard.press('Tab');
    result.firstNaturalTabAfterReset = (await view(page)).focus;
    await scroller.focus();
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, '0');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#last').textContent(), '0');
    if (process.env.MANTLE_AUDIT_SHOTS) {
        const shot = [process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', theme, mode, scheme].join('-');
        await page.locator('#stage').screenshot({ path: path.join(process.env.MANTLE_AUDIT_SHOTS, shot + '-focus-restored.png') });
    }
    await scroller.hover();
    await page.mouse.wheel(750, 0);
    await page.waitForFunction(() => document.getElementById('scroller').scrollLeft > 550);
    await page.waitForFunction(() => {
        const el = document.getElementById('scroller');
        const b = el.getBoundingClientRect();
        return [...el.querySelectorAll('[data-item]')].some((node) => {
            const r = node.getBoundingClientRect();
            return Number(node.dataset.item) > 4 && r.left < b.right - 2 && r.right > b.left + 2;
        });
    });
    result.nativeHorizontal = await view(page);
    await scroller.focus();
    await page.keyboard.press('o');
    await scroller.locator('[data-item="0"]').waitFor();
    await page.waitForFunction(() => !document.querySelector('#scroller').classList.contains('p-virtualscroller-horizontal'));
    result.verticalReset = await view(page);
    assert.deepEqual([result.verticalReset.top, result.verticalReset.left, ...result.verticalReset.docScroll], [0, 0, 0, 0], JSON.stringify(result.verticalReset));

    await page.goto('about:blank');
    await ready(page, url + '#keyed');
    await scroller.locator('[data-item="1"]').focus();
    await page.keyboard.press('r');
    await page.waitForFunction(() => document.querySelectorAll('#scroller [data-item]')[1]?.textContent === 'Item 2');
    result.afterReorderKeyed = await view(page);
    await page.keyboard.press('x'); // if focus was lost, stage won't see F6; use wrapper focus
    if (result.afterReorderKeyed.focus === '') {
        await scroller.focus();
        await page.keyboard.press('x');
    }
    await scroller.locator('[data-item="1"]').waitFor();
    await scroller.focus();
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, '0');
    await page.keyboard.press('Tab');
    assert.equal((await view(page)).focus, '1');
    result.keyedRestoredFocus = (await view(page)).focus;
    assert.deepEqual(errors, []);
    return result;
};
if (process.env.MANTLE_AUDIT_SHOTS) await mkdir(process.env.MANTLE_AUDIT_SHOTS, { recursive: true });
await runPackedAuraBrowser({ fixture, verify, name: 'virtualscroller-focus-orientation-private', useInstalledPackage: true });
