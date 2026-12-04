/* Async virtual ranges with DataTable editing, including its independent frozen body. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {InputText} from '@mantle-ui/react/inputtext';
IMPORT_PRESET
const placeholder=()=>Array.from({length:150},(_,id)=>({id,name:undefined}));
function Fixture(){
 const [items,setItems]=useState(placeholder);
 const [pinned,setPinned]=useState({id:-1,name:'Pinned station'});
 const [loading,setLoading]=useState(false);
 const [editKeys,setEditKeys]=useState({});
 const [requests,record]=useState([]);
 const [commits,recordSave]=useState([]);
 const timer=useRef(null);
 const edit=options=>h(InputText,{'aria-label':options.rowData.id<0?'Pinned draft':'Loaded station draft',value:options.value,onChange:event=>options.editorCallback(event.target.value)});
 const request=({first,last})=>{
   record(list=>[...list,first+':'+last]);setLoading(true);
   clearTimeout(timer.current);
   timer.current=setTimeout(()=>{
     setItems(rows=>rows.map(row=>row.id>=first&&row.id<last&&!row.name?{...row,name:'Server station '+row.id}:row));
     setLoading(false);
   },325);
 };
 const save=event=>{
   if (event.newData.id<0) setPinned(event.newData);
   else setItems(rows=>rows.map(row=>row.id===event.newData.id?event.newData:row));
   recordSave(current=>[...current,event.newData.id+':'+event.newData.name]);
 };
 return h('main',null,h(DataTable,{
     value:items,frozenValue:[pinned],dataKey:'id',scrollable:true,cellMemo:USE_CELL_MEMO,scrollHeight:'213px',editMode:'row',editingRows:editKeys,onRowEditChange:event=>setEditKeys(event.data),
     virtualScrollerOptions:{itemSize:50,lazy:true,step:25,delay:LAZY_WHEEL_DELAY,showLoader:true,loading,onLazyLoad:request,loadingTemplate:()=>h('span',{'data-loading':true},'Fetching more')},
     rowEditValidator:row=>Boolean(row.name?.length),onRowEditComplete:save,tableStyle:{width:'490px'}
   },
   h(Column,{field:'id',header:'Station ID',frozen:true,style:{height:'50px',width:'105px'}}),
   h(Column,{field:'name',header:'Station name',editor:edit,style:{height:'50px',width:'240px'}}),
   h(Column,{rowEditor:row=>Boolean(row.name),columnKey:'actions',header:'Actions',style:{height:'50px',width:'120px'}}
   )),
   h('output',{id:'req','data-fetching':String(loading),'data-candidate-visible':items[50].name},requests.join(' | ')),h('output',{id:'commit'},commits.join(' | ')));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const duplicateKeys = [];
    page.on('console', (message) => {
        if (/encountered two children with the same key/i.test(message.text())) {
            duplicateKeys.push(message.text());
        }
    });
    await page.goto(url);
    const pinned = page.getByRole('row').filter({ hasText: 'Pinned station' });
    const pinnedDraft = page.getByRole('textbox', { name: 'Pinned draft' });
    const normalDraft = page.getByRole('textbox', { name: 'Loaded station draft' });
    const viewport = page.locator('.p-virtualscroller');
    const row0 = page.getByRole('row').filter({ hasText: 'Server station 0' });
    await page.getByText('Server station 0', { exact: true }).waitFor();
    await pinned.locator('[data-p-row-editor-init]').click();
    await pinnedDraft.fill('Pinned station edited');
    await pinnedDraft.press('Tab');
    await page.getByRole('row').filter({ has: pinnedDraft }).locator('[data-p-row-editor-save]').press('Enter');
    await page.locator('#commit').filter({ hasText: '-1:Pinned station edited' }).waitFor();
    await page.getByText('Pinned station edited', { exact: true }).waitFor();
    const pinnedBefore = await page.getByText('Pinned station edited', { exact: true }).boundingBox();
    let inputMounted = false;
    if (process.env.MANTLE_TEST_DATA_NO_EDIT !== '1') {
        await row0.locator('[data-p-row-editor-init]').click();
        inputMounted = await normalDraft.waitFor({ timeout: 750 }).then(
            () => true,
            () => false
        );
        if (inputMounted) {
            await normalDraft.fill('Pending value from area 1');
        }
    }
    const vBox = await viewport.boundingBox();
    const wheel = async (px) => {
        await page.mouse.move(vBox.x + vBox.width / 2, vBox.y + vBox.height / 2);
        await page.mouse.wheel(0, px);
    };
    const beforeRequest = await page.locator('#req').textContent();
    await wheel(2500);
    await page.waitForFunction(() => document.querySelector('.p-virtualscroller').scrollTop >= 2050);
    await page.locator('[data-loading]').first().waitFor();
    const advanced = await page
        .waitForFunction((previous) => document.getElementById('req').textContent !== previous, beforeRequest, { timeout: 1400 })
        .then(
            () => true,
            () => false
        );
    if (advanced) {
        await page.waitForFunction(() => document.getElementById('req').dataset.fetching === 'false');
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
    const requestSequence = await page.locator('#req').textContent();
    const appRecord = await page.locator('#req').getAttribute('data-candidate-visible');
    const pinnedAfter = await page.getByText('Pinned station edited', { exact: true }).boundingBox();
    const snapshot = await viewport.evaluate((element) => {
        const viewportBounds = element.getBoundingClientRect();
        const viewportEnd = viewportBounds.bottom;
        const visibleContentStart = element.querySelector('tbody.p-datatable-frozen-tbody').getBoundingClientRect().bottom;
        const rows = [...element.querySelectorAll('tbody.p-virtualscroller-content tr')];

        return {
            scrollTop: element.scrollTop,
            loaderCells: element.querySelectorAll('tbody.p-virtualscroller-content [data-loading]').length,
            rows: rows.slice(0, 20).map((node) => {
                const { top, bottom, height } = node.getBoundingClientRect();
                return {
                    text: node.textContent,
                    height,
                    y: top - viewportBounds.top,
                    intersects: bottom > visibleContentStart && top < viewportEnd,
                    loading: Boolean(node.querySelector('[data-loading]'))
                };
            })
        };
    });
    const loadedVisible = snapshot.rows.filter(({ intersects, text, loading }) => intersects && !loading && /Server station/.test(text));
    const loadersVisible = snapshot.rows.filter(({ intersects, loading }) => intersects && loading);
    const knownDefects = [];
    assert.ok(Math.abs(pinnedAfter.y - pinnedBefore.y) <= 1.2);
    assert.deepEqual(errors, []);

    const checks = ['Editing and committing the independent pinned row retains its geometry and value during real wheel scrolling'];
    assert.ok(advanced, 'the app requests a second range; use delay=0 for a v10 comparison');
    assert.match(requestSequence, /50:75/);
    assert.equal(appRecord, 'Server station 50');
    checks.push('The client receives and saves the server response while the controlled loading prop returns to false');

    if (snapshot.loaderCells > 0 || loadedVisible.length === 0 || duplicateKeys.length > 0) {
        knownDefects.push({
            id: 'controlled-lazy-frozen-row-viewport-keeps-loaders-after-data-is-ready',
            expected: 'Fetched rows in the viewport replace all loader rows once controlled loading becomes false',
            actual: { loaderCells: snapshot.loaderCells, loadersVisible, loadedVisible, duplicateKeys }
        });
    } else {
        checks.push('Settled viewport shows loaded rows, not stale loader rows');
    }

    if (knownDefects.length === 0 && process.env.MANTLE_TEST_DATA_NO_EDIT !== '1') {
        assert.ok(inputMounted, 'the ordinary row editor opens before the range changes');
        assert.equal(await normalDraft.count(), 0, 'the original draft unmounts while its row is outside the virtual range');
        await wheel(-3000);
        await page.waitForFunction(() => document.querySelector('.p-virtualscroller').scrollTop <= 5);
        await page.waitForFunction((previous) => document.getElementById('req').textContent !== previous, requestSequence);
        await page.waitForFunction(() => document.getElementById('req').dataset.fetching === 'false');
        await normalDraft.waitFor();
        assert.equal(await normalDraft.inputValue(), 'Pending value from area 1');
        await page.getByRole('row').filter({ has: normalDraft }).locator('[data-p-row-editor-save]').click();
        await page.locator('#commit').filter({ hasText: '0:Pending value from area 1' }).waitFor();
        assert.equal(await page.locator('#commit').textContent(), '-1:Pinned station edited | 0:Pending value from area 1');
        checks.push('An ordinary row draft survives the virtual range unmount/remount and commits once after returning');
    }

    if (process.env.MANTLE_TEST_DATA_LAZY_OBSERVE !== '1') {
        assert.deepEqual(knownDefects, []);
    }

    return { mode, scheme, checks, knownDefects, observed: { requestSequence, appRecord, inputMounted, snapshot } };
}
const delay = process.env.MANTLE_TEST_DATA_LAZY_ZERO_DELAY === '1' ? 0 : 95;
const cellMemo = process.env.MANTLE_TEST_DATA_SKIP_CELL_MEMO !== '1';
await runPackedAuraBrowser({ fixture: fixture.replace('USE_CELL_MEMO', String(cellMemo)).replace('LAZY_WHEEL_DELAY', String(delay)), verify: run, name: 'datatable-lazy-editing' });
