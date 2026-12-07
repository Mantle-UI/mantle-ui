import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {ColumnGroup} from '@mantle-ui/react/columngroup';
import {Row} from '@mantle-ui/react/row';
IMPORT_PRESET
const cols=[['l1','left',90],['l2','left',105],['a',null,220],['b',null,200],['c',null,190],['d',null,180],['r1','right',95],['r2','right',110]];
const data=Array.from({length:14},(_,index)=>Object.fromEntries(cols.map(([key])=>[key,key==='a'?100-index:key+' '+index])));
const order=(items,dir)=>dir==='rtl'?[...items].reverse():items;
function Table(){
 const [dir,setDir]=useState('ltr');const [wide,setWide]=useState(false);const [resizes,setResizes]=useState(0);
 const config=(name)=>cols.find(c=>c[0]===name);
 const definition=(name)=>{const [key,side,width]=config(name);const w=wide && key==='l1'?width+38:width;
   return {key,field:key,frozen:!!side,alignFrozen:side||undefined,style:{width:w,minWidth:w}}; };
 const leaf=(name,rowSpan)=>h(Column,{...definition(name),key:name,rowSpan,header:name,headerClassName:'probe-head-'+name,sortable:name==='a'});
 const group=(id,label,colSpan,side)=>h(Column,{key:id,columnKey:id,colSpan,frozen:!!side,alignFrozen:side||undefined,header:label,headerClassName:'probe-head-'+id});
 const header=h(ColumnGroup,null,
    h(Row,null,...order([leaf('l1',3),group('lg','Left inner',1,'left'),group('top','Four metrics',4),group('rg','Right inner',1,'right'),leaf('r2',3)],dir)),
    h(Row,null,...order([leaf('l2',2),group('ab','Metrics A B',2),group('cd','Metrics C D',2),leaf('r1',2)],dir)),
    h(Row,null,...order(['a','b','c','d'].map(name=>leaf(name)),dir)));
 return h('main',{style:{margin:'20px 24px'}},
   h('p',null,h('button',{id:'dir',onClick:()=>setDir(v=>v==='ltr'?'rtl':'ltr')},'Flip writing direction'), ' ',
   h('button',{id:'wide',onClick:()=>setWide(v=>!v)},'Change outer column width')),
   h('output',{id:'resizes'},String(resizes)),
   h('section',{dir,id:'grid',style:{width:720,maxWidth:'100%'}},
      h(DataTable,{value:data,scrollable:true,scrollHeight:'285px',headerColumnGroup:header,
        tableStyle:{width:wide?1228:1190,tableLayout:'fixed'},resizableColumns:true,columnResizeMode:'expand',
        onColumnResizeEnd:()=>setResizes(n=>n+1)},
        ...order(cols.map(([name])=>h(Column,{...definition(name),bodyClassName:'probe-body-'+name})),dir))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Table)));
`;
const out = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(out, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(out, { recursive: true });

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        observed = {},
        errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    const section = page.locator('#grid'),
        scroller = section.locator('.p-datatable-wrapper');
    await scroller.waitFor();
    const frame = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const capture = (name) => scroller.screenshot({ path: [out, [theme, mode, scheme, name].join('-') + '.png'].join('/') });
    const read = () =>
        scroller.evaluate((node) => {
            function rect(e) {
                const r = e.getBoundingClientRect(),
                    s = getComputedStyle(e);
                return {
                    x: r.x,
                    right: r.right,
                    y: r.y,
                    bottom: r.bottom,
                    width: r.width,
                    height: r.height,
                    position: s.position,
                    left: s.left,
                    rightInset: s.right,
                    side: e.dataset.pFrozenSide || '',
                    fg: s.color,
                    bg: s.backgroundColor,
                    z: s.zIndex,
                    rowSpan: e.rowSpan,
                    colSpan: e.colSpan
                };
            }
            const head = Object.fromEntries(['l1', 'lg', 'top', 'rg', 'r2', 'l2', 'ab', 'cd', 'r1', 'a', 'b', 'c', 'd'].map((id) => [id, rect(node.querySelector('.probe-head-' + id))]));
            const body = Object.fromEntries(['l1', 'l2', 'a', 'b', 'c', 'd', 'r1', 'r2'].map((id) => [id, rect(node.querySelector('.probe-body-' + id))]));
            const v = rect(node),
                centerY = body.l1.y + body.l1.height / 2;
            const hit = Object.fromEntries(
                ['l1', 'l2', 'r1', 'r2'].map((id) => {
                    const cell = body[id];
                    const top = document.elementFromPoint(cell.x + cell.width / 2, centerY)?.closest('td');
                    return [id, Boolean(top?.classList.contains('probe-body-' + id))];
                })
            );
            return { direction: getComputedStyle(node).direction, scroll: node.scrollLeft, capacity: node.scrollWidth - node.clientWidth, head, body, v, hit };
        });
    const guard = async (name, op) => {
        try {
            observed[name] = await op();
        } catch (e) {
            findings.push({ name, error: String(e.message).split('\n').slice(0, 8).join('\n') });
        }
    };
    const close = (a, b) => Math.abs(a - b) < 1.25;
    const equalEdge = (left, right, label) => assert.ok(close(left, right), label + ' ' + left + ' vs ' + right);
    const sides = ['l1', 'l2', 'r1', 'r2'];
    function shape(sample) {
        assert.equal(sample.head.l1.rowSpan, 3);
        assert.equal(sample.head.l2.rowSpan, 2);
        assert.equal(sample.head.r2.rowSpan, 3);
        assert.equal(sample.head.r1.rowSpan, 2);
        assert.equal(sample.head.top.colSpan, 4);
        assert.equal(sample.head.ab.colSpan, 2);
        assert.equal(sample.head.cd.colSpan, 2);
        const span = (header, children) => {
            const boxes = children.map((key) => sample.body[key]);
            equalEdge(sample.head[header].x, Math.min(...boxes.map((b) => b.x)), header + ' left');
            equalEdge(sample.head[header].right, Math.max(...boxes.map((b) => b.right)), header + ' right');
        };
        span('top', ['a', 'b', 'c', 'd']);
        span('ab', ['a', 'b']);
        span('cd', ['c', 'd']);
        assert.ok(sides.every((id) => sample.head[id].position === 'sticky' && sample.body[id].position === 'sticky'));
    }
    function pinned(sample) {
        const issues = [];
        for (const id of sides) {
            const h = sample.head[id],
                b = sample.body[id];
            if (!close(h.x, b.x) || !close(h.right, b.right)) issues.push(id + ' header/body x ' + h.x + '/' + b.x + '..' + h.right + '/' + b.right);
            if (!sample.hit[id]) issues.push(id + ' not top hit over body');
        }
        for (const [a, b] of [
            ['l1', 'l2'],
            ['r1', 'r2']
        ]) {
            if (!close(sample.head[a].right, sample.head[b].x)) issues.push('head ' + a + '/' + b + ' frozen adjacency: ' + sample.head[a].right + '/' + sample.head[b].x);
            if (!close(sample.body[a].right, sample.body[b].x)) issues.push('body ' + a + '/' + b + ' frozen adjacency: ' + sample.body[a].right + '/' + sample.body[b].x);
        }
        for (const [a, b] of [
            ['lg', 'l2'],
            ['rg', 'r1']
        ]) {
            if (!close(sample.head[a].x, sample.body[b].x)) issues.push('group ' + a + '/' + b + ' x ' + sample.head[a].x + '/' + sample.body[b].x);
        }
        for (const id of sides) {
            const h = sample.head[id],
                b = sample.body[id];
            if (h.bg === 'rgba(0, 0, 0, 0)' || b.bg === 'rgba(0, 0, 0, 0)') issues.push(id + ' transparent frozen surface');
        }
        return issues;
    }
    const wheel = async (dir) => {
        const box = await scroller.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height - 35);
        await page.mouse.wheel(dir === 'rtl' ? -352 : 352, 0);
        await page.waitForFunction(() => Math.abs(document.querySelector('.p-datatable-wrapper').scrollLeft) > 200);
        await frame();
    };
    const observationsByDirection = {};
    for (const dir of ['ltr', 'rtl', 'ltr-return']) {
        if (dir !== 'ltr') {
            const persisted = await scroller.elementHandle();
            await page.locator('#dir').click();
            await frame();
            await guard(dir + ' same DOM table after in-place flip', () =>
                persisted
                    .evaluate((el) => el === document.querySelector('.p-datatable-wrapper'))
                    .then((x) => {
                        assert.equal(x, true);
                        return x;
                    })
            );
        }
        await scroller.evaluate((n) => {
            n.scrollLeft = 0;
        });
        await frame();
        const before = await read();
        await capture(dir + '-before');
        await wheel(dir === 'rtl' ? 'rtl' : 'ltr');
        const after = await read();
        await capture(dir + '-after');
        observationsByDirection[dir] = { before, after, reported: pinned(after) };
        await guard(dir + ' grouped spans and physical wheel', () => {
            shape(before);
            shape(after);
            assert.equal(after.direction, dir === 'rtl' ? 'rtl' : 'ltr');
            assert.ok(Math.abs(after.body.a.x - before.body.a.x) > 200);
            for (const id of sides) equalEdge(before.body[id].x, after.body[id].x, 'stays pinned ' + id);
            return true;
        });
        await guard(dir + ' frozen grouped header/body alignment and opacity', () => {
            assert.deepEqual(pinned(after), []);
            for (const id of sides) equalEdge(before.head[id].x, after.head[id].x, 'stays pinned ' + id);
            return true;
        });
    }
    await guard('live width change with LTR frozen grouping', async () => {
        await scroller.evaluate((n) => {
            n.scrollLeft = 0;
        });
        await frame();
        const before = await read();
        await page.locator('#wide').click();
        await frame();
        await wheel('ltr');
        const after = await read();
        await capture('wider-outer-column');
        observed.width = { before, after, reported: pinned(after) };
        assert.ok(after.body.l1.width > before.body.l1.width + 25);
        assert.deepEqual(pinned(after), []);
        return true;
    });
    await guard('keyboard sorts grouped leaf, header stays operable', async () => {
        await scroller.evaluate((n) => {
            n.scrollLeft = 0;
        });
        await frame();
        const cell = section.locator('.probe-head-a');
        await cell.press('Enter');
        await frame();
        assert.equal(await cell.getAttribute('aria-sort'), 'ascending');
        assert.equal(await section.locator('.probe-body-a').first().textContent(), '87');
        await capture('leaf-sorted');
        return true;
    });
    assert.deepEqual(errors, []);
    return { findings, observed, observationsByDirection };
}
const results = await runPackedAuraBrowser({ fixture, verify, name: 'datatable-rtl-grouped-followup', useInstalledPackage: true, pageOptions: { viewport: { width: 1030, height: 700 } } });
process.exitCode = results.some((r) => r.findings.length) ? 1 : 0;
