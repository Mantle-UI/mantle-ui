/* Real inherited frozen TreeTable drift under intrinsic row height and viewport changes. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Column} from '@mantle-ui/react/column';
import {TreeTable} from '@mantle-ui/react/treetable';
import {MantleProvider} from '@mantle-ui/react/api';
IMPORT_PRESET
const rows=Array.from({length:34},(_,index)=>({key:String(index),style:index===2||index===4?{height:'66px'}:undefined,data:{first:'Frozen '+index,second:'Moving '+index,third:'Detail '+index}}));
const resizeText='A narrow cell wraps this sequence of seven naturally spaced content words.';
function Fixture(){
  const [frozen,setFrozen]=useState(true);
  const [extra,setExtra]=useState(true);
  const [hidden,setHidden]=useState(false);
  return h('main',null,
    h('style',null,'#geometry-table .responsive-copy { display:block; white-space: normal; width:380px; } @media (max-width:760px) { #geometry-table .responsive-copy { width:95px; }}'),
    h('button',{id:'toggle-frozen',onClick:()=>setFrozen(!frozen)},'Toggle frozen column'),
    h('button',{id:'toggle-content',onClick:()=>setExtra(!extra)},'Toggle long content'),
    h('button',{id:'toggle-visible',onClick:()=>setHidden(!hidden)},'Toggle table visibility'),
    h('section',{id:'geometry-table',style:{maxWidth:'720px',display:hidden?'none':'block'},
      'data-frozen':frozen,'data-extra':extra},
      h(TreeTable,{scrollable:true,frozenWidth:'190px',scrollHeight:'185px',value:rows},
        h(Column,{field:'first',header:'Frozen',frozen,style:{width:'190px'},
          body:node=>h('span',null,node.data.first,node.key==='1'&&extra&&h('span',{id:'async-dimension'},h('br'),'Extra line',h('br'),'Another extra line'))}),
        h(Column,{field:'second',header:'Moving',style:{width:'400px'},
          body:node=>h('span',null,node.data.second,node.key==='2'&&extra&&h('span',{className:'responsive-copy'},resizeText))}),
        h(Column,{field:'third',header:'Detail',style:{width:'290px'}}))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

const snapshotInPage = () => {
    const section = document.querySelector('#geometry-table');
    const panes = [...section.querySelectorAll('[data-pc-section="scrollablebody"]')];
    const rows = panes.map((pane) => [...pane.querySelector('tbody').rows]);
    const pairs = rows[0].map((row, i) => {
        const first = row.getBoundingClientRect();
        const second = rows[1]?.[i]?.getBoundingClientRect();
        return second && [first.y - second.y, first.height, second.height];
    });
    return { pairs, offsets: panes.map((pane) => [pane.scrollLeft, pane.scrollTop]), rowStyle: rows[0][4]?.style.height, rowTwoStyle: rows[0][2]?.style.height };
};

async function verify(page, url, mode, scheme) {
    await page.addInitScript(() => {
        const Native = window.ResizeObserver;
        window.resizeDeliveries = 0;
        window.resizeErrors = [];
        window.ResizeObserver = class extends Native {
            constructor(callback) {
                super((...args) => {
                    window.resizeDeliveries += 1;
                    callback(...args);
                });
            }
        };
        window.addEventListener('error', (event) => {
            if (event.message.includes('ResizeObserver')) window.resizeErrors.push(event.message);
        });
    });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.setViewportSize({ width: 980, height: 740 });
    await page.goto(url);
    const table = page.locator('#geometry-table');
    const bodies = table.locator('[data-pc-section="scrollablebody"]');
    await bodies
        .last()
        .locator('tbody')
        .waitFor()
        .catch((error) => {
            throw new Error(JSON.stringify(pageErrors), { cause: error });
        });
    const baseline = process.env.MANTLE_TEST_TREE_ROW_SYNC_OBSERVE === '1';
    const settled = async () => {
        if (!baseline) {
            await page.waitForFunction(() => {
                const panes = [...document.querySelectorAll('#geometry-table [data-pc-section="scrollablebody"]')];
                if (panes.length !== 2) return false;
                const left = [...panes[0].querySelector('tbody').rows];
                const right = [...panes[1].querySelector('tbody').rows];
                return (
                    left.length === 34 &&
                    right.length === 34 &&
                    left.every((row, i) => {
                        const a = row.getBoundingClientRect();
                        const b = right[i].getBoundingClientRect();
                        return a.height > 0 && Math.abs(a.y - b.y) < 0.6 && Math.abs(a.height - b.height) < 0.6;
                    })
                );
            });
        }
        return page.evaluate(snapshotInPage);
    };
    const wide = await settled();
    await page.setViewportSize({ width: 640, height: 740 });
    const narrow = await settled();
    assert.ok(narrow.pairs[2][2] > wide.pairs[2][2] + 30);
    assert.equal(narrow.rowStyle, '66px');
    // Real wheel motion goes down and right. Every matching pair stays aligned.
    await bodies.last().hover();
    await page.mouse.wheel(190, 150);
    await page.waitForFunction(() => [...document.querySelectorAll('#geometry-table [data-pc-section="scrollablebody"]')].map((e) => [e.scrollLeft, e.scrollTop]).every(([x, y], i) => y > 110 && (i === 0 ? x === 0 : x > 150)));
    const wheeled = await settled();
    assert.equal(wheeled.offsets[0][1], wheeled.offsets[1][1]);
    // Force measurement while scrolled: both intrinsic height reductions must undo the previous alignment.
    await page.locator('#toggle-content').click();
    const shortened = await settled();
    assert.ok(shortened.pairs[2][2] < narrow.pairs[2][2] - 30);
    assert.equal(shortened.rowTwoStyle, '66px');
    if (!baseline) assert.ok(shortened.pairs[1][1] < narrow.pairs[1][1] - 30, 'the formerly taller frozen row releases its old height');
    await page.locator('#toggle-frozen').click();
    assert.equal(await bodies.count(), 1);
    await page.locator('#toggle-content').click();
    await page.locator('#toggle-frozen').click();
    const remounted = await settled();
    await page.locator('#toggle-visible').click();
    await table.waitFor({ state: 'hidden' });
    await page.locator('#toggle-visible').click();
    const shown = await settled();
    assert.equal(remounted.pairs[2][2], shown.pairs[2][2]);
    await page.waitForTimeout(140);
    const deliveries = await page.evaluate(() => window.resizeDeliveries);
    await page.waitForTimeout(140);
    assert.equal(await page.evaluate(() => window.resizeDeliveries), deliveries, 'observer settles without frame-by-frame churn');
    assert.deepEqual(await page.evaluate(() => window.resizeErrors), []);
    assert.deepEqual(pageErrors, []);
    return {
        mode,
        scheme,
        checks: [
            '34 frozen/moving row pairs',
            'moving and frozen content growths and reductions',
            'physical 2-axis scroll',
            'viewport and freeze/unfreeze/visibility changes',
            'consumer inline row height restores after resizing; observer reaches quiet state'
        ],
        observations: {
            wide: wide.pairs.slice(0, 5),
            narrow: narrow.pairs.slice(0, 5),
            wheeled: wheeled.offsets,
            shortened: shortened.pairs.slice(0, 5),
            shown: shown.pairs.slice(0, 5),
            deliveries
        }
    };
}
await runPackedAuraBrowser({ fixture, verify, name: 'treetable-frozen-row-sync' });
