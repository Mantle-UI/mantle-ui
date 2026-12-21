/* Real native filtered OrderList drag and selection identity. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {OrderList} from '@mantle-ui/react/orderlist';
IMPORT_PRESET
const style=document.createElement('style');style.textContent='body{margin:0;font:15px system-ui}.scene{margin:12px;max-width:780px}.action{margin:10px 0}.row{display:block;min-height:28px}.receipt{display:block;margin:10px 0}';document.head.append(style);
const start=[['a','Alpha','kept'],['x','Hidden one','skipped'],['b','Bravo','kept'],['y','Hidden two','skipped'],['c','Charlie','kept'],['z','Hidden three','skipped'],['d','Delta','kept']].map(([id,label,group])=>({id,label,group}));
window.orderReceipts=[];
const display=(record)=>h('span',{className:'row','data-row':record?.id??'invalid'},record?.label??'Invalid row');
function App(){
 const [items,setItems]=useState(start),[instance,setInstance]=useState(0);
 return h(Card,{id:'canvas',title:'OrderList: drag filtered items without moving hidden slots',className:'scene'},
  h('button',{id:'refresh-data',className:'action',onClick:()=>setItems(value=>value.map(item=>({...item})))},'Reload equivalent records'),
  h('button',{id:'reset-list',className:'action',onClick:()=>{setItems(start);setInstance(value=>value+1)}},'Reset fixture'),
  h(OrderList,{id:'order',key:instance,value:items,dragdrop:true,filter:true,filterBy:'group',filterMatchMode:'equals',filterPlaceholder:'Filter categories',itemTemplate:display,dataKey:'id',
   ariaLabel:'Items',listStyle:{height:'380px'},onChange(event){window.orderReceipts.push({ids:event.value.map(item=>item?.id??'invalid'),origin:event.originalEvent?.type??event.event?.type});setItems(event.value)}}),
  h('output',{className:'receipt',id:'full-order'},items.map(item=>item?.id??'invalid').join(',')));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const observations = {};
    const errors = [];
    const equal = (key, actual, expected) => {
        observations[key] = actual;
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ key, actual, expected });
        }
    };
    const list = page.getByRole('listbox', { name: 'Items' });
    const filter = page.getByPlaceholder('Filter categories');
    const order = () => page.locator('#full-order').innerText();
    const rows = () => list.getByRole('option').evaluateAll((nodes) => nodes.map((node) => node.querySelector('[data-row]').dataset.row));
    const selected = () => list.getByRole('option', { selected: true }).evaluateAll((nodes) => nodes.map((node) => node.querySelector('[data-row]').dataset.row));
    const active = () => list.evaluate((node) => document.getElementById(node.getAttribute('aria-activedescendant'))?.querySelector('[data-row]')?.dataset.row ?? null);
    const receipts = () => page.evaluate(() => window.orderReceipts.splice(0));
    const option = (name) => list.getByRole('option', { name, exact: true });
    const drops = list.locator('.p-orderlist-droppoint');
    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';
        await page.screenshot({ path: join(directory, name) });
        images.push(name);
    };
    const drag = async (label, targetIndex) => {
        const source = option(label);
        const target = drops.nth(targetIndex);
        const from = await source.boundingBox();
        const to = await target.boundingBox();

        assert.ok(from && to && to.height >= 2, JSON.stringify({ from, to }));
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
        await page.mouse.down();
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 + 9);
        await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
        await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2);
        await frames(page);
        const highlighted = await target.getAttribute('data-p-orderlist-droppoint-highlight');

        await page.mouse.up();
        await frames(page);
        return highlighted;
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await list.waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await option('Hidden one').click();
    await option('Bravo').click({ modifiers: ['Control'] });
    await filter.fill('kept');
    await option('Charlie').click({ modifiers: ['Control'] });
    await frames(page);
    equal('filter-hides-interleaved-unmatched-items', await rows(), ['a', 'b', 'c', 'd']);
    equal('selection-stays-on-visible-item-identities', await selected(), ['b', 'c']);
    await capture('filtered-selected');

    equal('last-drop-point-highlights-for-nonadjacent-source', await drag('Charlie', 4), 'true');
    equal('filtered-drag-to-end-reorders-visible-list', await rows(), ['a', 'b', 'd', 'c']);
    equal('filtered-drag-to-end-keeps-unmatched-slots', await order(), 'a,x,b,y,d,z,c');
    equal('filtered-drag-to-end-reports-one-complete-value', await receipts(), [{ ids: ['a', 'x', 'b', 'y', 'd', 'z', 'c'], origin: 'drop' }]);
    equal('filtered-drag-to-end-keeps-selection', await selected(), ['b', 'c']);
    await capture('dragged-to-visible-end');

    equal('first-drop-point-highlights-for-last-source', await drag('Charlie', 0), 'true');
    equal('filtered-drag-to-first-reorders-visible-list', await rows(), ['c', 'a', 'b', 'd']);
    equal('filtered-drag-to-first-keeps-unmatched-slots', await order(), 'c,x,a,y,b,z,d');
    equal('filtered-drag-to-first-reports-one-complete-value', await receipts(), [{ ids: ['c', 'x', 'a', 'y', 'b', 'z', 'd'], origin: 'drop' }]);
    equal('filtered-drag-to-first-keeps-selection', await selected(), ['c', 'b']);
    await capture('dragged-to-visible-start');

    await filter.focus();
    await list.focus();
    await frames(page);
    equal('refocus-restores-first-visible-selected-item', await active(), 'c');
    equal('adjacent-gap-is-not-highlighted', (await drag('Charlie', 1)) === 'true', false);
    equal('adjacent-gap-does-not-emit-change', await receipts(), []);

    await filter.fill('');
    await frames(page);
    equal('clearing-filter-restores-hidden-order', await order(), 'c,x,a,y,b,z,d');
    equal('clearing-filter-restores-hidden-selection', await selected(), ['c', 'x', 'b']);
    await page.locator('#refresh-data').click();
    equal('data-key-preserves-selection-after-object-refresh', await selected(), ['c', 'x', 'b']);
    await option('Charlie').click({ modifiers: ['Control'] });
    equal('ctrl-toggle-after-object-refresh-removes-correct-key', await selected(), ['x', 'b']);
    await capture('restored-full-list');

    await option('Hidden one').click();
    await filter.fill('kept');
    await frames(page);
    const moveDown = page.getByRole('button', { name: 'Move Down' });
    equal('only-hidden-selection-does-not-enable-move-controls', await moveDown.isDisabled(), true);
    if (!(await moveDown.isDisabled())) {
        await moveDown.click();
        await frames(page);
    }
    equal('hidden-selection-alone-cannot-modify-visible-or-full-order', await order(), 'c,x,a,y,b,z,d');
    equal('hidden-selection-alone-does-not-emit-change', await receipts(), []);

    await page.locator('#reset-list').click();
    await option('Hidden one').click();
    await option('Bravo').click({ modifiers: ['Control'] });
    await option('Charlie').click({ modifiers: ['Control'] });
    await filter.fill('kept');
    await frames(page);
    equal('mixed-multiselect-move-control-remains-enabled', await moveDown.isEnabled(), true);
    await moveDown.click();
    await frames(page);
    equal('mixed-multiselect-moves-only-visible-selected-rows', await rows(), ['a', 'd', 'b', 'c']);
    equal('mixed-multiselect-emits-one-full-order-with-hidden-slots', await receipts(), [{ ids: ['a', 'x', 'd', 'y', 'b', 'z', 'c'], origin: 'click' }]);
    await filter.fill('');
    await frames(page);
    equal('mixed-multiselect-persists-visible-and-hidden-keys', await selected(), ['x', 'b', 'c']);
    await capture('mixed-selection-after-move');
    equal('no-browser-errors', errors, []);
    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'orderlist-filtered-drag', pageOptions: { viewport: { width: 920, height: 690 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
if (findings.length && process.env.MANTLE_TEST_ORDERLIST_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
