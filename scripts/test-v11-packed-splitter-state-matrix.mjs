import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Splitter,SplitterPanel} from '@mantle-ui/react/splitter';
IMPORT_PRESET
const config={theme:PRESET, cssTransition:false};
const css=document.createElement('style');
css.textContent='body{margin:0;background:#778894;color:#182a36;font:16px/1.35 Arial,sans-serif}#board{padding:18px;width:810px;box-sizing:border-box;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}#board section{min-width:0}#board h2{color:#172938;margin:0 0 6px;font:600 16px Arial}.snap-content{padding:8px}.test-focus{background:white;border:1px solid #536a7b;border-radius:4px;color:#162a36;padding:3px 8px;font:inherit}';
document.head.append(css);
const panel=(label,size=50,min=20,child)=>h(SplitterPanel,{key:label,size,minSize:min,'aria-label':label},child??h('div',{className:'snap-content'},label));
const gutterPart={gutter:{'data-audit-gutter':'yes'},gutterHandler:{'data-audit-handle':'yes'}};
const view=(id,label,splitter)=>h('section',{key:id,id:id+'-case'},h('h2',null,label),splitter);
const all={};
window.splitterAudit=all;
function App(){
 const [eventLog,record]=useState([]),[mount,setMount]=useState(true);
 all.remount=setMount;
 const capture=(id)=>e=>record(rows=>[...rows,{id,sizes:e.sizes,original:Boolean(e.originalEvent)}]);
 const root=(id,opts,children)=>h(Splitter,{id,gutterSize:8,step:12,pt:gutterPart,onResizeEnd:capture(id),style:{height:'145px'},...opts},children);
 const patch={gutter:{background:'#d9a74f',hoverBackground:'#9e4f37'},handle:{background:'#332542'}};
 const overrides=config.theme?{dt:patch}:{style:{height:'145px','--mantle-splitter-gutter-background':'#d9a74f','--mantle-splitter-gutter-hover-background':'#9e4f37','--mantle-splitter-handle-background':'#332542'}};
 return h('main',{id:'board'},
    h('section',null,h('button',{id:'start',type:'button',className:'test-focus'},'Before splitters')),
    h('section',null,h('output',{id:'events'},JSON.stringify(eventLog))),
    view('h','Horizontal LTR',root('h',{stateKey:'splitter-audit-ltr'},[panel('Primary',55),panel('Secondary',45)])),
    view('v','Vertical',root('v',{layout:'vertical'},[panel('Top'),panel('Bottom')])),
    view('r','Horizontal RTL',h('div',{dir:'rtl'},root('r',{},[panel('Right first',40),panel('Left second',60)]))),
    view('nested','Nested',root('nested',{},[panel('Outer primary',40),panel('Outer next',60,20,root('inner',{layout:'vertical',style:{height:'auto'}},[panel('Inner top',60),panel('Inner bottom',40)]))])),
    view('multi','Three panels / min sizes',root('multi',{},[panel('First',25,20),panel('Middle',40,25),panel('Last',35,15)])),
    view('custom','Custom dimensions / tokens',root('custom',{...overrides,gutterSize:14},[panel('Custom first'),panel('Custom second')])),
    view('asym','Asymmetric boundaries',root('asym',{},[panel('Left min 10%',55,10),panel('Right min 35%',45,35)])),
    view('plain','Unstyled',root('plain',{unstyled:true,style:{height:'70px'}},[panel('Unstyled first'),panel('Unstyled second')])),
    mount?view('local','Saved to local storage',root('local',{stateKey:'splitter-audit-local',stateStorage:'local'},[panel('Remember first',45),panel('Remember second',55)])):null
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        painted = {},
        captures = {},
        errors = [];
    let checks = 0;
    const verify = (name, verdict, detail) => {
        checks++;
        if (!verdict) findings.push({ name, detail });
    };
    const field = (id) => page.locator('#' + id);
    const gutter = (id, index = 0) => page.locator('#' + id + ' > [data-audit-gutter]').nth(index);
    const handle = (id, index = 0) => gutter(id, index).getByRole('separator');
    const events = () => field('events').textContent().then(JSON.parse);
    const settled = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const dims = (id) =>
        field(id).evaluate((el) => {
            const vertical = el.classList.contains('p-splitter-vertical'),
                near = (n) => Math.round(n * 64) / 64;
            return [...el.querySelectorAll(':scope > .p-splitter-panel')].map((p) => {
                const b = p.getBoundingClientRect();
                return near(vertical ? b.height : b.width);
            });
        });
    const details = (id, index = 0) =>
        gutter(id, index).evaluate((el) => {
            const child = el.querySelector('[role=separator]'),
                css = getComputedStyle(el),
                ink = getComputedStyle(child);
            return {
                gutter: css.backgroundColor,
                handle: ink.backgroundColor,
                cursor: css.cursor,
                outline: [ink.outlineStyle, ink.outlineWidth, ink.outlineColor],
                boxShadow: ink.boxShadow,
                size: [el.clientWidth, el.clientHeight],
                child: [child.clientWidth, child.clientHeight],
                focus: child === document.activeElement,
                aria: [child.getAttribute('aria-orientation'), child.getAttribute('aria-label'), child.getAttribute('aria-valuenow'), child.getAttribute('aria-valuemin')],
                controls: !!document.getElementById(child.getAttribute('aria-controls'))
            };
        });
    const snap = async (name, id = 'board') => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) return;
        await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
        const file = join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, mode, scheme, name].join('-') + '.png');
        const buf = await field(id).screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        captures[name] = { file, sha: createHash('sha256').update(buf).digest('hex') };
    };
    const position = async (id, index = 0) => {
        await gutter(id, index).scrollIntoViewIfNeeded();
        const b = await gutter(id, index).boundingBox();
        assert.ok(b);
        return [b.x + b.width / 2, b.y + b.height / 2];
    };
    const startDrag = async (id, axis, delta, index = 0) => {
        const [x, y] = await position(id, index);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + (axis === 'x' ? delta : 0), y + (axis === 'y' ? delta : 0), { steps: 4 });
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await handle('h').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await settled();
    for (const id of ['h', 'v', 'r', 'nested', 'inner', 'multi', 'custom', 'asym', 'local']) {
        const info = await details(id);
        painted[id] = info;
        verify(
            id + ' group count and nonzero panels',
            (await dims(id)).every((size) => size > 0)
        );
        verify(id + ' accessible orientation', info.aria[0] === (['v', 'inner'].includes(id) ? 'horizontal' : 'vertical'), info.aria);
        verify(id + ' aria-controls points to a real panel', info.controls);
    }
    const custom = painted.custom;
    verify('root PT marker on visual handle', (await handle('custom').getAttribute('data-audit-handle')) === 'yes');
    if (mode !== 'v10-static') verify('consumer overrides gutter and handle', custom.gutter === 'rgb(217, 167, 79)' && custom.handle === 'rgb(51, 37, 66)' && custom.size[0] === 14, custom);
    verify('unstyled omits Mantle structural selectors', !(await field('plain').evaluate((el) => el.classList.contains('p-splitter'))));
    await snap('rest');
    const beforeH = await dims('h');
    await field('start').focus();
    await page.keyboard.press('Tab');
    verify('Tab focuses first separator', await handle('h').evaluate((el) => el === document.activeElement));
    painted.keyFocus = await details('h');
    await snap('focus', 'h');
    const move = await position('h');
    await page.mouse.move(...move);
    painted.hover = await details('h');
    await snap('hover', 'h');
    await startDrag('h', 'x', 38);
    verify('drag updates panel live', (await dims('h'))[0] > beforeH[0] + 24, { beforeH, after: await dims('h') });
    verify('sets resizing state while dragging', (await field('h').getAttribute('data-p-splitter-resizing')) === 'true');
    painted.active = await details('h');
    await snap('dragging', 'h');
    await page.mouse.up();
    verify('clears drag state', (await field('h').getAttribute('data-p-splitter-resizing')) === 'false');
    verify(
        'onResizeEnd receives finite sizes',
        (await events()).some((row) => row.id === 'h' && row.sizes.length === 2 && row.sizes.every(Number.isFinite))
    );
    const fromDrag = await dims('h');
    const dragAria = (await details('h')).aria[2];
    await handle('h').focus();
    await page.keyboard.press('ArrowLeft');
    await settled();
    verify('horizontal arrow resizes selected separator', (await dims('h'))[0] < fromDrag[0] - 4);
    verify('current ARIA value updates after keyboard', dragAria !== (await details('h')).aria[2], { before: dragAria, after: (await details('h')).aria[2] });
    const vBefore = await dims('v');
    await startDrag('v', 'y', 21);
    await page.mouse.up();
    await settled();
    verify('vertical drag increases top panel', (await dims('v'))[0] > vBefore[0] + 10);
    const vPointer = await dims('v');
    await handle('v').focus();
    await page.keyboard.press('ArrowUp');
    await settled();
    verify('vertical Up reduces top panel', (await dims('v'))[0] < vPointer[0] - 4);
    const beforeInner = await dims('inner'),
        beforeOuter = await dims('nested');
    await startDrag('inner', 'y', -17);
    await page.mouse.up();
    verify('nested resize clips to nested split only', (await dims('inner'))[0] < beforeInner[0] - 8 && (await dims('nested')).every((n, i) => n === beforeOuter[i]));
    const beforeRTL = await dims('r');
    await startDrag('r', 'x', 24);
    await page.mouse.up();
    verify('RTL rightward drag does not grow the right-hand primary pane', (await dims('r'))[0] < beforeRTL[0] - 4, { beforeRTL, after: await dims('r') });
    const firstMulti = await dims('multi');
    await startDrag('multi', 'x', 30, 1);
    await page.mouse.up();
    const afterMulti = await dims('multi');
    verify('three-panel second gutter only changes adjacent panes', Math.abs(afterMulti[0] - firstMulti[0]) < 2 && afterMulti[1] > firstMulti[1] + 14, { firstMulti, afterMulti });
    await handle('asym').focus();
    await page.keyboard.press('Home');
    await settled();
    const asymmetricHome = await dims('asym');
    verify('Home respects the opposing panel minimum while maximizing', asymmetricHome[0] > 210 && asymmetricHome[0] < 270, asymmetricHome);
    await handle('h').focus();
    await page.keyboard.press('End');
    await settled();
    const min = await dims('h');
    verify('End minimizes primary panel', min[0] < 110, min);
    await page.keyboard.press('Enter');
    await settled();
    verify('Enter toggles minimized panel to max', (await dims('h'))[0] > 260, await dims('h'));
    await page.keyboard.press('Enter');
    await settled();
    verify('Enter toggles maximized panel to min', (await dims('h'))[0] < 110, await dims('h'));
    await snap('resized');
    await startDrag('local', 'x', 35);
    await page.mouse.up();
    const savedLocal = await dims('local');
    verify('local key stores two finite sizes', await page.evaluate(() => (JSON.parse(localStorage.getItem('splitter-audit-local')) ?? []).filter(Number.isFinite).length === 2));
    verify('session key stores two finite sizes', await page.evaluate(() => (JSON.parse(sessionStorage.getItem('splitter-audit-ltr')) ?? []).filter(Number.isFinite).length === 2));
    await page.evaluate(() => window.splitterAudit.remount(false));
    await field('local').waitFor({ state: 'detached' });
    await page.evaluate(() => window.splitterAudit.remount(true));
    await field('local').waitFor();
    await settled();
    verify(
        'local storage restores after controlled remount',
        (await dims('local')).every((n, i) => Math.abs(n - savedLocal[i]) < 2)
    );
    const savedSession = await dims('h');
    await page.reload();
    await handle('h').waitFor();
    await settled();
    verify(
        'session restores on reload',
        (await dims('h')).every((n, i) => Math.abs(n - savedSession[i]) < 2),
        { savedSession, after: await dims('h') }
    );
    verify(
        'local persists across reload',
        (await dims('local')).every((n, i) => Math.abs(n - savedLocal[i]) < 2)
    );
    verify('no page errors', !errors.length, errors);
    return { checks, painted, captures, findings };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const result = await runPackedAuraBrowser({ fixture, verify, name: 'splitter-state-matrix', useInstalledPackage: !legacy, v10CssPath: process.env.MANTLE_TEST_SPLITTER_BASELINE_CSS, pageOptions: { viewport: { width: 950, height: 1120 } } });
const different = [],
    pictures = [];
for (const row of result.filter((i) => i.mode === 'static')) {
    const next = result.find((i) => i.theme === row.theme && i.scheme === row.scheme && i.mode === 'runtime');
    assert.ok(next);
    for (const [id, state] of Object.entries(row.painted)) if (JSON.stringify(state) !== JSON.stringify(next.painted[id])) different.push({ theme: row.theme, scheme: row.scheme, id, states: [state, next.painted[id]] });
    for (const [id, shot] of Object.entries(row.captures)) {
        const other = next.captures[id];
        assert.ok(other);
        pictures.push({ theme: row.theme, scheme: row.scheme, id, exact: shot.sha === other.sha, files: [shot.file, other.file] });
    }
}
const summary = { count: result.length, checks: result.reduce((a, b) => a + b.checks, 0), different, pictures, findings: result.flatMap((row) => row.findings.map((f) => ({ ...f, theme: row.theme, scheme: row.scheme, mode: row.mode }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.count, checks: summary.checks, paintDiffs: different.length, pictures: pictures.length, exactPictures: pictures.filter((p) => p.exact).length, findings: summary.findings.length }));
