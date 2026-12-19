/* Regression for #379: frozen body insets update after a responsive resize and multi-sort badge removal. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useEffect, useState, StrictMode } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { DataTable } from '@mantle-ui/react/datatable';",
    "import { Column } from '@mantle-ui/react/column';",
    'IMPORT_PRESET',
    "const items=[{code:'a901',name:'Green notebook',price:5,category:'Paper',quantity:8},{code:'a055',name:'Blue notebook',price:4,category:'Paper',quantity:4},{code:'c015',name:'Red marker',price:3,category:'Pens',quantity:2}];",
    'function Scene(){',
    ' const [rows,setRows]=useState([]);',
    ' useEffect(()=>{Promise.resolve(items).then(setRows);},[]);',
    " return h('section',{id:'layout',style:{padding:'3rem'}},",
    "   h('style',null,'html{font-size:14px}'),",
    "   h(DataTable,{value:rows,scrollable:true,sortMode:'multiple',multiSortMeta:[{field:'code',order:1},{field:'name',order:-1}],tableStyle:{minWidth:'50rem'}},",
    "    h(Column,{field:'code',header:'CodeLongHeader',sortable:true,frozen:true,style:{width:'20%'}}),",
    "    h(Column,{field:'name',header:'Name',sortable:true,frozen:true,style:{width:'20%'}}),",
    "    h(Column,{field:'price',header:'Price',sortable:true,style:{width:'20%'}}),",
    "    h(Column,{field:'category',header:'Category',sortable:true,style:{width:'20%'}}),",
    "    h(Column,{field:'quantity',header:'Quantity',sortable:true,style:{width:'20%'}})));",
    '}',
    "createRoot(document.getElementById('app')).render(h(StrictMode,null,h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene))));"
].join('\n');

function measure(wrapper) {
    const table = wrapper.querySelector('table');
    const rects = (row) =>
        Array.from(row.cells, (cell) => {
            const { left, right, width } = cell.getBoundingClientRect();
            return { left, right, width };
        });
    const header = rects(table.tHead.rows[0]);
    const body = rects(table.tBodies[0].rows[0]);
    return {
        gap: [header[1].left - header[0].right, body[1].left - body[0].right],
        alignment: header.map(({ left }, index) => left - body[index].left),
        firstWidth: header[0].width,
        scroll: wrapper.scrollLeft,
        overflow: wrapper.scrollWidth - wrapper.clientWidth
    };
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const wrapper = page.locator('#layout .p-datatable-wrapper');
    const sortedBadges = page.locator('#layout .p-sortable-column-badge');
    const measureNow = () => wrapper.evaluate(measure);
    const assertAligned = ({ gap, alignment }) =>
        assert.ok(
            [...gap, ...alignment].every((delta) => Math.abs(delta) <= 1),
            JSON.stringify({ gap, alignment })
        );
    const waitForPaint = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
    const setup = async (width) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        await page.waitForFunction(() => document.querySelectorAll('#layout tbody > tr').length === 3 && document.querySelectorAll('#layout .p-sortable-column-badge').length === 2);
        await waitForPaint();
    };

    await setup(1100);
    const wide = await measureNow();
    assert.equal(wide.overflow, 0);
    assertAligned(wide);
    await page.setViewportSize({ width: 665, height: 900 });
    await waitForPaint();
    const narrow = await measureNow();
    assert.ok(narrow.overflow > 40 && Math.abs(narrow.firstWidth - wide.firstWidth) > 5);
    assertAligned(narrow);

    await setup(665);
    const cold = await measureNow();
    assert.deepEqual(await sortedBadges.allTextContents(), ['1', '2']);
    const point = await page.getByRole('columnheader', { name: 'Price' }).evaluate((header) => {
        const cell = header.getBoundingClientRect();
        const view = header.closest('.p-datatable-wrapper').getBoundingClientRect();
        const visibleWidth = Math.min(cell.right, view.right) - cell.left;
        return { x: cell.left + Math.min(20, visibleWidth / 2), y: cell.top + cell.height / 2, visibleWidth };
    });
    assert.ok(point.visibleWidth > 12);
    assert.match(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('th')?.textContent ?? '', point), /Price/);
    await page.mouse.click(point.x, point.y);
    await page.waitForFunction(() => document.querySelector('#layout th:nth-child(3)')?.getAttribute('aria-sort') === 'ascending');
    await waitForPaint();
    const sorted = await measureNow();
    assert.equal(await sortedBadges.count(), 0);
    assert.ok(Math.abs(sorted.firstWidth - cold.firstWidth) > 5, 'Removing sort badges must change the frozen width.');
    assertAligned(sorted);

    await wrapper.evaluate((element) => {
        element.scrollLeft = 40;
    });
    await waitForPaint();
    const scrolled = await measureNow();
    assert.equal(scrolled.scroll, 40);
    assertAligned(scrolled);
    assert.deepEqual(errors, []);
    return { mode, scheme, wide, narrow, cold, sorted, scrolled };
}

await runPackedAuraBrowser({ fixture, verify, name: 'datatable-frozen-multisort' });
