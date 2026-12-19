// Packed DataTable frozen physical edges with actual horizontal wheel and both writing directions.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET
const cols=[['l1','left',80],['l2','left',100],['move',null,300],['more',null,300],['r1','right',90],['r2','right',105]];
const data=Array.from({length:14},(_,index)=>Object.fromEntries(cols.map(([key])=>[key,key+' '+index])));
function Table({direction}) {
    const ordered=direction==='rtl'?cols.slice().reverse():cols;
    return h('section',{dir:direction,id:direction,style:{width:520,margin:'12px 0'}},
        h(DataTable,{value:data,scrollable:true,scrollHeight:'220px',filterDisplay:'row',tableStyle:{width:975,tableLayout:'fixed'}},
            ordered.map(([key,side,width])=>h(Column,{key,field:key,header:key,footer:key,
                filter:key==='move',frozen:!!side,alignFrozen:side||undefined,style:{width,minWidth:width}}))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h('main',null,h(Table,{direction:'ltr'}),h(Table,{direction:'rtl'}))));
`;

async function caseFor(page, direction) {
    const container = page.locator('#' + direction);
    const scroller = container.locator('.p-datatable-wrapper');
    await scroller.scrollIntoViewIfNeeded();
    const snapshot = () =>
        scroller.evaluate((node) => {
            const ids = ['l1', 'l2', 'move', 'more', 'r1', 'r2'];
            if (getComputedStyle(node).direction === 'rtl') ids.reverse();
            const getRow = (selector) =>
                [...node.querySelector(selector).cells].map((cell, index) => {
                    const box = cell.getBoundingClientRect();
                    const style = getComputedStyle(cell);
                    return [ids[index], { x: box.x, end: box.right, width: box.width, left: style.left, right: style.right, position: style.position }];
                });
            return {
                scroll: node.scrollLeft,
                sections: Object.fromEntries(
                    Object.entries({ header: 'thead>tr:first-child', filters: 'thead>tr:nth-child(2)', body: 'tbody>tr:first-child', footer: 'tfoot>tr:first-child' }).map(([name, selector]) => [name, Object.fromEntries(getRow(selector))])
                )
            };
        });
    const check = (sample) => {
        for (const [section, row] of Object.entries(sample.sections)) {
            for (const cell of [row.l1, row.l2, row.r1, row.r2]) assert.equal(cell.position, 'sticky', section);
            assert.ok(Math.abs(row.l1.end - row.l2.x) < 1.1, section + ' frozen left pair overlaps or gaps');
            assert.ok(Math.abs(row.r1.end - row.r2.x) < 1.1, section + ' frozen right pair overlaps or gaps');
            assert.equal(row.l1.left, '0px', section + ' physical left outer');
            assert.equal(row.r2.right, '0px', section + ' physical right outer');
            assert.ok(Math.abs(parseFloat(row.l2.left) - row.l1.width) < 1.1, section + ' left stack inset');
            assert.ok(Math.abs(parseFloat(row.r1.right) - row.r2.width) < 1.1, section + ' right stack inset');
        }
    };
    await page.waitForFunction((dir) => document.querySelector('#' + dir + ' .p-datatable-thead .p-frozen-column')?.style.cssText?.includes('px'), direction);
    const before = await snapshot();
    const box = await scroller.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(direction === 'rtl' ? -370 : 370, 0);
    await page.waitForFunction((dir) => Math.abs(document.querySelector('#' + dir + ' .p-datatable-wrapper').scrollLeft) > 200, direction);
    const after = await snapshot();
    check(before);
    check(after);
    for (const [section, row] of Object.entries(after.sections)) {
        const original = before.sections[section];
        for (const pinned of ['l1', 'l2', 'r1', 'r2']) assert.ok(Math.abs(row[pinned].x - original[pinned].x) < 1.1, section + ' frozen ' + pinned + ' moved');
        assert.ok(Math.abs(row.move.x - original.move.x) > 200, section + ' middle did not scroll');
    }
    return { direction, before, after };
}
async function verify(page, url, mode, scheme) {
    await page.goto(url);
    const cases = {};
    for (const direction of ['ltr', 'rtl']) {
        try {
            cases[direction] = await caseFor(page, direction);
        } catch (error) {
            cases[direction] = { failure: error.message };
            if (process.env.MANTLE_TEST_DIAGNOSTIC !== '1') throw error;
        }
    }
    return { mode, scheme, cases };
}
await runPackedAuraBrowser({ fixture, verify, name: 'datatable-frozen-physical' });
