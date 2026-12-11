/* Real pointer, keyboard, filtering, and responsive paint for PickList and OrderList. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const outputDir = process.env.MANTLE_MOVE_LIST_SHOT_DIR || (await mkdtemp(path.join(os.tmpdir(), 'mantle-move-lists-')));
await mkdir(outputDir, { recursive: true });

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { PickList } from '@mantle-ui/react/picklist';",
    "import { OrderList } from '@mantle-ui/react/orderlist';",
    'IMPORT_PRESET',
    'const row=(label,kind)=>({id:label,label,kind});',
    "const alpha=row('Alpha','left'), hidden=row('Archived','archived'), beta=row('Beta','left'), gamma=row('Gamma','left'), delta=row('Delta','right');",
    "const long=row('Long sensor label with unusually long readings and additional status text','right');",
    'const items=[alpha,hidden,beta,gamma];',
    "const names=list=>list.map(x=>x.label).join('|');",
    "const itemTemplate=(item)=>h('span',{className:'move-item'},h('img',{src:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22%3E%3Crect width=%2224%22 height=%2224%22 fill=%22%23746999%22/%3E%3C/svg%3E',alt:''}),h('span',null,item.label));",
    "const markup='.move-list-fixture{background:var(--shot-ground,#f4f4f6);color:var(--shot-text,#222);max-width:1070px;display:grid;gap:14px;padding:12px;font:14px var(--shot-font,Arial)}.move-list-fixture section{background:var(--shot-card,#fff);padding:12px;min-width:0}.move-item{display:flex;align-items:center;gap:8px;min-width:0}.move-item img{width:24px;height:24px;flex:none}.move-item span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}h2{font-size:16px;margin:0 0 10px}.move-list-fixture output{display:block;white-space:normal;overflow-wrap:anywhere;margin-top:8px}';",
    'function Scene(){',
    ' const [order,setOrder]=useState(items),[filtered,setFiltered]=useState(items),[source,setSource]=useState(items),[target,setTarget]=useState([delta,long]),[moves,setMoves]=useState(0);',
    " return h('div',{className:'move-list-fixture'},h('style',null,markup),",
    "   h('section',{id:'order'},h('h2',null,'OrderList, keyboard and drag'),h(OrderList,{value:order,onChange:e=>setOrder(e.value),dragdrop:true,dataKey:'id',itemTemplate,header:'Queue',listStyle:{height:'235px'},breakpoint:'680px'}),h('output',null,names(order))),",
    "   h('section',{id:'filtered'},h('h2',null,'OrderList, filter plus drag'),h(OrderList,{value:filtered,onChange:e=>{setFiltered(e.value);setMoves(v=>v+1)},dragdrop:true,filter:true,filterBy:'kind',filterPlaceholder:'Filter by category',dataKey:'id',itemTemplate,header:'Filtered queue',listStyle:{height:'215px'},breakpoint:'680px'}),h('output',null,names(filtered)),h('div',{id:'filtered-moves'},String(moves))),",
    "   h('section',{id:'pick'},h('h2',null,'PickList, keyboard and transfer'),h(PickList,{source,target,onChange:e=>{setSource(e.source);setTarget(e.target)},dataKey:'id',itemTemplate,filter:true,filterBy:'kind',sourceFilterPlaceholder:'Filter source',targetFilterPlaceholder:'Filter target',sourceHeader:'Available',targetHeader:h('span',{id:'chosen-label'},'Chosen'),sourceListProps:{'aria-label':'Available'},targetListProps:{'aria-labelledby':'chosen-label'},sourceStyle:{height:'165px'},targetStyle:{height:'165px'},showSourceControls:false,showTargetControls:false,breakpoint:'680px'}),h('output',null,names(source)+' -> '+names(target))));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));"
].join('\n');

const direction = process.env.MANTLE_MOVE_LIST_DIRECTION || 'ltr';

const verify = async (page, url, mode, scheme, theme) => {
    const failures = [],
        checks = [],
        errors = [],
        shots = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1120, height: 900 });
    await page.goto(url);
    await page.locator('.move-list-fixture').waitFor();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.p-orderlist')).getPropertyValue('--mantle-primary-color').trim());
    await page.evaluate(async (dir) => {
        document.documentElement.dir = dir;
        document.documentElement.style.backgroundColor = '#777';
        const source = getComputedStyle(document.querySelector('.p-orderlist'));
        const root = document.querySelector('.move-list-fixture');
        for (const [name, token] of Object.entries({ ground: 'surface-ground', card: 'surface-card', text: 'text-color', font: 'typography-font-family' })) {
            root.style.setProperty('--shot-' + name, source.getPropertyValue('--mantle-' + token).trim());
        }
        await document.fonts.ready;
    }, direction);

    const run = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (error) {
            failures.push({ name, error: error.message });
        }
    };
    const snap = async (key, selector = '.move-list-fixture') => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = path.join(outputDir, [theme, mode, scheme, direction, key].join('-') + '.png');
        const bytes = await page.locator(selector).screenshot({ path: file, caret: 'hide', animations: 'disabled' });
        shots[key] = { file, sha: createHash('sha256').update(bytes).digest('hex') };
    };
    const order = page.locator('#order'),
        filtered = page.locator('#filtered'),
        pick = page.locator('#pick');
    const orderList = order.getByRole('listbox'),
        filteredList = filtered.getByRole('listbox'),
        source = pick.getByRole('listbox').first(),
        target = pick.getByRole('listbox').last();
    const output = (area) => area.locator('output').textContent();
    const drag = async (item, droppoint, checkpoint, area) => {
        await area.scrollIntoViewIfNeeded();
        const from = await item.boundingBox();
        const to = await droppoint.boundingBox();
        assert.ok(from && to && to.height >= 2, 'Drag item and drop point must be visibly sized');
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
        await page.mouse.down();
        try {
            await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 14 });
            await page.mouse.move(to.x + to.width / 2 + 1, to.y + to.height / 2);
            await page.waitForFunction(() => document.querySelector('[data-p-orderlist-droppoint-highlight=true]'));
            const background = await droppoint.evaluate((e) => getComputedStyle(e).backgroundColor);
            await snap(checkpoint, '#' + (await area.getAttribute('id')));
            return background;
        } finally {
            await page.mouse.up();
        }
    };
    await snap('initial');
    await run('order-keyboard-selection-reorder', async () => {
        const up = order.getByRole('button', { name: /move up/i });
        assert.ok(await up.isDisabled());
        await orderList.press('Home');
        await orderList.press('ArrowDown');
        await orderList.press('Space');
        assert.equal(await orderList.getByRole('option', { name: 'Archived' }).getAttribute('aria-selected'), 'true');
        await snap('order-focused-selected', '#order');
        await up.press('Enter');
        assert.equal(await output(order), 'Archived|Alpha|Beta|Gamma');
    });
    let indicator;
    await run('order-native-drag-to-bottom', async () => {
        indicator = await drag(orderList.getByRole('option', { name: 'Alpha' }), orderList.locator('.p-orderlist-droppoint').last(), 'order-dragging', order);
        assert.equal(await output(order), 'Archived|Beta|Gamma|Alpha');
        await snap('order-dropped', '#order');
        assert.notEqual(indicator, 'rgba(0, 0, 0, 0)', 'Active drop target needs a visible indicator');
    });
    await run('order-filtered-drag-retains-hidden-items', async () => {
        const filter = filtered.getByPlaceholder('Filter by category');
        await filter.fill('left');
        assert.equal(await filteredList.getByRole('option', { name: 'Archived' }).count(), 0);
        await snap('order-filtered', '#filtered');
        const background = await drag(filteredList.getByRole('option', { name: 'Alpha' }), filteredList.locator('.p-orderlist-droppoint').last(), 'order-filtered-dragging', filtered);
        assert.equal(await filtered.locator('#filtered-moves').textContent(), '1', 'A real drop must emit onChange');
        await filter.fill('');
        await snap('order-after-filtered-drop', '#filtered');
        const names = (await output(filtered)).split('|');
        assert.equal(names.length, 4, 'Dragging a visible item must not remove filtered-out items');
        assert.equal(names[1], 'Archived', 'Filtered-out item must keep its original slot');
        assert.deepEqual(
            names.filter((name) => name !== 'Archived'),
            ['Beta', 'Gamma', 'Alpha']
        );
        assert.notEqual(background, 'rgba(0, 0, 0, 0)');
    });
    await run('order-filtered-keyboard-retains-hidden-items', async () => {
        const filter = filtered.getByPlaceholder('Filter by category');
        await filter.fill('left');
        await filteredList.press('Home');
        await filteredList.press('ArrowDown');
        await filteredList.press('Space');
        assert.equal(await filteredList.getByRole('option', { name: 'Gamma' }).getAttribute('aria-selected'), 'true');
        await filtered.getByRole('button', { name: /move up/i }).press('Enter');
        await filter.clear();
        await snap('order-after-filtered-keyboard', '#filtered');
        assert.equal(await output(filtered), 'Gamma|Archived|Beta|Alpha');
    });
    await run('pick-keyboard-select-and-transfer', async () => {
        const move = pick.getByRole('button', { name: /^(?!.*all).*move to target/i });
        assert.ok(await move.isDisabled());
        await source.press('Home');
        await source.press('Space');
        await source.press('ArrowDown');
        await source.press('Space');
        assert.equal(await source.getByRole('option', { selected: true }).count(), 2);
        await snap('pick-keyboard-multiple-selected', '#pick');
        await move.press('Enter');
        await target.getByRole('option', { name: 'Alpha' }).waitFor();
        await target.getByRole('option', { name: 'Archived' }).waitFor();
        assert.equal((await output(pick)).split(' -> ')[0], 'Beta|Gamma');
    });
    await run('pick-filtered-bulk-move-and-empty-disabled-state', async () => {
        const filter = pick.getByPlaceholder('Filter source');
        const all = pick.getByRole('button', { name: /move all to target/i });
        await filter.fill('nothing matching');
        assert.ok(await all.isDisabled());
        await snap('pick-filter-empty-disabled', '#pick');
        await filter.fill('left');
        assert.ok(!(await all.isDisabled()));
        await all.click();
        assert.equal((await output(pick)).split(' -> ')[0], '');
        assert.ok(await all.isDisabled());
        await target.getByRole('option', { name: 'Gamma' }).waitFor();
        await pick.getByPlaceholder('Filter target').fill('left');
        await pick.getByRole('button', { name: /move all to source/i }).click();
        assert.equal((await output(pick)).split(' -> ')[0], 'Alpha|Beta|Gamma');
        await pick.getByPlaceholder('Filter target').clear();
    });
    await run('pick-documented-accessible-list-names', async () => {
        assert.equal(await pick.getByRole('listbox', { name: 'Available' }).count(), 1);
        assert.equal(await pick.getByRole('listbox', { name: 'Chosen' }).count(), 1);
        assert.equal(await pick.locator('.p-picklist').getAttribute('sourcelistprops'), null);
        assert.equal(await pick.locator('.p-picklist').getAttribute('targetlistprops'), null);
    });
    const iconGeometry = () =>
        pick.locator('.p-picklist-transfer-buttons button svg').evaluateAll((icons) =>
            icons.map((icon) => ({
                shape: icon.querySelector('path').getAttribute('d'),
                flip: new DOMMatrixReadOnly(getComputedStyle(icon).transform).a < 0
            }))
        );
    let wideGeometry = [];
    await run('pick-wide-transfer-direction', async () => {
        wideGeometry = await iconGeometry();
        assert.equal(wideGeometry.length, 4);
        await snap('pick-horizontal', '#pick');
        assert.deepEqual(
            wideGeometry.map((icon) => icon.flip),
            Array(4).fill(direction === 'rtl'),
            'Horizontal single and bulk arrows must follow reading direction'
        );
    });
    const layout = () => pick.locator('.p-picklist').evaluate((element) => getComputedStyle(element).flexDirection);
    await run('pick-layout-and-responsive-overflow', async () => {
        const arrow = pick.getByRole('button', { name: /^(?!.*all).*move to target/i }).locator('svg');
        const selection = target.getByRole('option', { name: 'Long sensor label', exact: false });
        assert.equal(await layout(), 'row');
        const sourceRect = await source.boundingBox();
        const targetRect = await target.boundingBox();
        assert.equal(sourceRect.x < targetRect.x, direction === 'ltr', 'source placement should follow reading direction');
        const widePath = await arrow.locator('path').getAttribute('d');

        await snap('pick-horizontal', '#pick');
        await page.setViewportSize({ width: 470, height: 900 });
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.p-picklist')).flexDirection === 'column');
        await page.waitForFunction((previous) => document.querySelector('#pick .p-picklist-transfer-buttons button svg path').getAttribute('d') !== previous, widePath);
        const narrowPath = await arrow.locator('path').getAttribute('d');
        const narrowGeometry = await iconGeometry();
        assert.equal(narrowGeometry.length, 4);
        assert.ok(
            narrowGeometry.every((item, index) => !item.flip && item.shape !== wideGeometry[index]?.shape),
            'Stacked arrows must all remain vertical and unmirrored'
        );
        assert.notEqual(narrowPath, widePath, 'mobile controls should use vertical arrows');
        const item = await selection.evaluate((element) => {
            const img = element.querySelector('img');
            const label = element.querySelector('span span');
            return { img: img.complete && img.naturalWidth > 0, overflow: label.scrollWidth > label.clientWidth, documentFit: document.documentElement.scrollWidth <= window.innerWidth };
        });
        await snap('pick-stacked-long-content', '#pick');
        assert.ok(item.img, 'Image should be visible in a long item');
        assert.ok(item.overflow && item.documentFit, 'Long label ellipsis must fit without page overflow');
    });
    return { mode, scheme, direction, checks, failures, errors, shots, indicator, wideGeometry };
};

const report = await runPackedAuraBrowser({ fixture, verify, name: 'move-list-state-screens', useInstalledPackage: true });
const summary = {
    runs: report.length,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    failures: report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure }))),
    errors: report.flatMap(({ theme, mode, scheme, errors }) => errors.map((error) => ({ theme, mode, scheme, error }))),
    screenshots: report.reduce((total, row) => total + Object.keys(row.shots).length, 0)
};
await writeFile(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, outputDir }));
assert.equal(summary.failures.length, 0);
assert.equal(summary.errors.length, 0);
