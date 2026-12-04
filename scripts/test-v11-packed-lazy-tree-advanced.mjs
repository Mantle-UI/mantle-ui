/* Exact packed async tree behaviors and frozen tree-table scroll geometry. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Tree} from '@mantle-ui/react/tree';
import {TreeTable} from '@mantle-ui/react/treetable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET

const treeNodes = [
    { key: 'direct', label: 'Direct tree branch', leaf: false },
    { key: 'cached', label: 'Cached tree branch', leaf: false },
    { key: 'other', label: 'Unchanged tree node', leaf: true }
];
const tableNodes = [
    { key: 'table', data: { name: 'Remote table branch', value: 'Metric root', detail: 'Detail root' }, leaf: false },
    ...Array.from({length: 24}, (_, index) => ({key: 'row' + index, data: {name:'Pinned row '+index, value:'Scrolling metric '+index, detail:'Detail '+index}, leaf: true}))
];
const treeChild = key => ({key:key+'-child',label:(key==='direct' ? 'Direct' : 'Cached')+' lazy child',leaf:true});
const tableChild = () => ({key:'table-child',data:{name:'Frozen lazy child',value:'Scrolling child value',detail:'Scrolling child detail'},leaf:true});

function useDeferredBranches(initial, createChild) {
    const [value, setValue] = useState(initial);
    const [keys, setKeys] = useState({});
    const [selected, setSelected] = useState(null);
    const [history, setHistory] = useState([]);
    const pending = useRef(new Map());
    const log = entry => setHistory(current => [...current, entry]);
    const onExpand = ({node}) => {
        if (node.children || pending.current.has(node.key)) return;
        log('requested:'+node.key);
        new Promise(resolve => pending.current.set(node.key, resolve)).then(child => {
            pending.current.delete(node.key);
            setValue(current => current.map(item => item.key===node.key ? {...item,children:[child]} : item));
            log('resolved:'+node.key);
        });
    };
    const resolve = key => pending.current.get(key)?.(createChild(key));
    const change = {value,expandedKeys:keys,onToggle:event=>setKeys(event.value),selectionMode:'single',selectionKeys:selected,onSelectionChange:event=>setSelected(event.value),onExpand,onCollapse:({node})=>log('collapsed:'+node.key)};
    const state = h('output',null,JSON.stringify({history,keys,selected}));
    return {change,resolve,state};
}
function Fixture(){
    const tree = useDeferredBranches(treeNodes,treeChild);
    const table = useDeferredBranches(tableNodes,tableChild);
    const [compact,setCompact] = useState(false);
    return h('main',null,
      h('section',{id:'tree-case'},
        h('button',{onClick:()=>tree.resolve('direct')},'Resolve direct tree branch'),
        h('button',{onClick:()=>tree.resolve('cached')},'Resolve cached tree branch'),
        h(Tree,tree.change),tree.state),
      h('section',{id:'table-case',style:{width:'520px'}},
        h('button',{onClick:()=>table.resolve('table')},'Resolve remote table branch'),
        h('button',{onClick:()=>setCompact(true)},'Use single-line table rows'),
        h(TreeTable,{...table.change,lazy:true,scrollable:true,frozenWidth:'185px',scrollHeight:'180px'},
          h(Column,{field:'name',header:'Frozen name',expander:true,frozen:true,style:{width:'185px',height:compact?'57px':'40px',whiteSpace:compact?'nowrap':'normal'}}),
          h(Column,{field:'value',header:'Metric column',style:{width:'275px',height:compact?'57px':'40px',whiteSpace:compact?'nowrap':'normal'}}),
          h(Column,{field:'detail',header:'Detail column',style:{width:'275px',height:compact?'57px':'40px',whiteSpace:compact?'nowrap':'normal'}})),
        table.state)
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function readState(section) {
    return JSON.parse(await section.locator('output').textContent());
}
async function waitHistory(section, entry) {
    await section.locator('output').filter({ hasText: entry }).waitFor();
}

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const tree = page.locator('#tree-case');
    const direct = tree.getByRole('treeitem', { name: 'Direct tree branch' });
    const directChild = tree.getByRole('treeitem', { name: 'Direct lazy child' });
    await direct.press('ArrowRight');
    await waitHistory(tree, 'requested:direct');
    assert.equal(await direct.getAttribute('aria-expanded'), 'true');
    assert.equal(await directChild.count(), 0);
    await direct.press('ArrowLeft');
    await waitHistory(tree, 'collapsed:direct');
    await direct.press('ArrowRight');
    assert.equal((await readState(tree)).history.filter((entry) => entry === 'requested:direct').length, 1);
    assert.equal(await directChild.count(), 0);
    await tree.getByRole('button', { name: 'Resolve direct tree branch' }).click();
    await directChild.waitFor();
    await direct.press('ArrowDown');
    assert.ok(await directChild.evaluate((el) => el === document.activeElement));
    await page.keyboard.press('Enter');
    assert.equal(await directChild.getAttribute('aria-selected'), 'true');
    assert.equal((await readState(tree)).selected, 'direct-child');
    await page.keyboard.press('ArrowLeft');
    assert.ok(await direct.evaluate((el) => el === document.activeElement));

    const cached = tree.getByRole('treeitem', { name: 'Cached tree branch' });
    const cachedChild = tree.getByRole('treeitem', { name: 'Cached lazy child' });
    await cached.press('ArrowRight');
    await waitHistory(tree, 'requested:cached');
    await cached.press('ArrowLeft');
    await waitHistory(tree, 'collapsed:cached');
    const collapsedTreeAria = await cached.getAttribute('aria-expanded');
    if (process.env.MANTLE_TEST_TREE_ARIA_STRICT === '1') {
        assert.equal(await directChild.getAttribute('aria-expanded'), null, 'leaf treeitems have no expansion state');
        assert.equal(collapsedTreeAria, 'false', 'a collapsed lazy parent explicitly reports false');
        assert.equal(await direct.getAttribute('aria-expanded'), 'true', 'the other loaded parent remains expanded');
    }
    assert.equal((await readState(tree)).keys.cached, undefined);
    await tree.getByRole('button', { name: 'Resolve cached tree branch' }).click();
    await waitHistory(tree, 'resolved:cached');
    assert.equal(await cachedChild.count(), 0);
    assert.equal((await readState(tree)).keys.cached, undefined);
    assert.equal(await directChild.getAttribute('aria-selected'), 'true');
    await cached.press('ArrowRight');
    await cachedChild.waitFor();
    assert.equal((await readState(tree)).history.filter((entry) => entry === 'requested:cached').length, 1);
    await cachedChild.press('Enter');
    assert.equal((await readState(tree)).selected, 'cached-child');
    await cached.press('ArrowLeft');
    await cachedChild.waitFor({ state: 'hidden' });
    assert.equal((await readState(tree)).selected, 'cached-child');
    await cached.press('ArrowRight');
    await cachedChild.waitFor();
    assert.equal(await cachedChild.getAttribute('aria-selected'), 'true');

    const table = page.locator('#table-case');
    const bodies = table.locator('[data-pc-section="scrollablebody"]');
    assert.equal(await bodies.count(), 2);
    const frozenBody = bodies.first();
    const movingBody = bodies.last();
    const strictRowSync = process.env.MANTLE_TEST_TREETABLE_ALIGNED_ROWS === '1';
    const waitForAlignedRows = () =>
        page.waitForFunction(() => {
            const panes = [...document.querySelectorAll('#table-case [data-pc-section="scrollablebody"]')];
            const rows = panes.map((pane) => [...pane.querySelector('tbody').rows]);
            return (
                rows.length === 2 &&
                rows[0].length === rows[1].length &&
                rows[0].every((row, index) => {
                    const a = row.getBoundingClientRect();
                    const b = rows[1][index].getBoundingClientRect();
                    return Math.abs(a.y - b.y) < 0.6 && Math.abs(a.height - b.height) < 0.6;
                })
            );
        });
    const parentRow = frozenBody.getByRole('row').filter({ hasText: 'Remote table branch' });
    const toggler = parentRow.locator('.p-treetable-toggler');
    const leftChild = frozenBody.getByRole('row').filter({ hasText: 'Frozen lazy child' });
    const rightChild = movingBody.getByRole('row').filter({ hasText: 'Scrolling child value' });
    await toggler.click();
    await waitHistory(table, 'requested:table');
    await toggler.click();
    await waitHistory(table, 'collapsed:table');
    assert.equal(await parentRow.getAttribute('aria-expanded'), 'false');
    await table.getByRole('button', { name: 'Resolve remote table branch' }).click();
    await waitHistory(table, 'resolved:table');
    assert.equal(await leftChild.count(), 0);
    assert.equal(await rightChild.count(), 0);
    if (strictRowSync) await waitForAlignedRows();
    await toggler.click();
    await leftChild.waitFor();
    await rightChild.waitFor();
    assert.equal((await readState(table)).history.filter((entry) => entry === 'requested:table').length, 1);
    await leftChild.click();
    assert.equal((await readState(table)).selected, 'table-child');
    assert.equal(await leftChild.getAttribute('aria-selected'), 'true');
    assert.equal(await rightChild.getAttribute('aria-selected'), 'true');
    await toggler.click();
    await leftChild.waitFor({ state: 'hidden' });
    await rightChild.waitFor({ state: 'hidden' });
    await toggler.click();
    await leftChild.waitFor();
    assert.equal(await leftChild.getAttribute('aria-selected'), 'true');
    assert.equal(await rightChild.getAttribute('aria-selected'), 'true');

    const frozenCell = frozenBody.getByRole('cell', { name: 'Frozen lazy child' });
    const movingCell = movingBody.getByRole('cell', { name: 'Scrolling child value' });
    if (strictRowSync) await waitForAlignedRows();
    const beforeFrozen = await frozenCell.boundingBox();
    const beforeMoving = await movingCell.boundingBox();
    await movingBody.hover();
    await page.mouse.wheel(160, 120);
    await page.waitForFunction(() => {
        const bodies = document.querySelectorAll('#table-case [data-pc-section="scrollablebody"]');
        return bodies[1].scrollLeft > 80 && bodies[1].scrollTop > 80 && Math.abs(bodies[0].scrollTop - bodies[1].scrollTop) < 1;
    });
    const afterFrozen = await frozenCell.boundingBox();
    const afterMoving = await movingCell.boundingBox();
    assert.ok(Math.abs(afterFrozen.x - beforeFrozen.x) <= 1, 'frozen column must not move with horizontal wheel input');
    assert.ok(beforeMoving.x - afterMoving.x > 80, 'data column must move with horizontal wheel input');
    const rowAlignment = { before: beforeFrozen.y - beforeMoving.y, after: afterFrozen.y - afterMoving.y, frozenHeight: afterFrozen.height, movingHeight: afterMoving.height };
    assert.ok(Math.abs(rowAlignment.before - rowAlignment.after) <= 1, 'wheel must preserve baseline vertical alignment');
    if (strictRowSync) {
        assert.ok(Math.abs(rowAlignment.after) < 0.6);
        assert.ok(Math.abs(rowAlignment.frozenHeight - rowAlignment.movingHeight) < 0.6);
    }
    await table.getByRole('button', { name: 'Use single-line table rows' }).click();
    if (strictRowSync) await waitForAlignedRows();
    const compactFrozen = await frozenCell.boundingBox();
    const compactMoving = await movingCell.boundingBox();
    const fixedHeightAlignment = { offset: compactFrozen.y - compactMoving.y, frozenHeight: compactFrozen.height, movingHeight: compactMoving.height };
    assert.ok(Math.abs(fixedHeightAlignment.offset) <= 1, 'documented single-line fixed heights keep frozen rows aligned');
    assert.equal(fixedHeightAlignment.frozenHeight, fixedHeightAlignment.movingHeight);
    assert.deepEqual(errors, []);

    return {
        mode,
        scheme,
        observations: { collapsedTreeAria, rowAlignment, fixedHeightAlignment },
        checks: [
            'Tree keyboard collapse/reopen before response retains the original request with caller deduplication; arrows and Enter navigate/select fetched child',
            'Tree collapsed pending response stays hidden; reopening cached children does not refetch or alter controlled selection',
            'Tree selection persists across collapse/reopen when selected child was hidden',
            'TreeTable collapse before async response holds both panes closed; reopening populates both without refetch',
            'TreeTable controlled child selection matches frozen and moving panes, including collapse/reopen',
            'TreeTable two-axis wheel pins frozen column horizontally and synchronizes vertical scroll offsets without increasing baseline row offset',
            'TreeTable documented equal-height single-line frozen and moving rows are vertically aligned'
        ]
    };
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'lazy-tree-advanced' });
