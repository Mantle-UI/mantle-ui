/* Advanced exact packed DataTable editor, frozen and persistence state cases. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { DataTable } from '@mantle-ui/react/datatable';
import { Column } from '@mantle-ui/react/column';
import { InputText } from '@mantle-ui/react/inputtext';
import { Dropdown } from '@mantle-ui/react/dropdown';
IMPORT_PRESET
const records = Array.from({length:100}, (_, id)=>({id, name:'Station '+id, state:'Online', detail:'Detail '+id}));
const small = [{id:1,city:'Berlin',owner:'Alice',country:'DE'},{id:2,city:'Lyon',owner:'Bob',country:'FR'},{id:3,city:'Bonn',owner:'Bill',country:'DE'}];
const headStyle={height:'48px'};
function VirtualEditor(){
 const [data,setData]=useState(records);
 const [editing,setEditing]=useState({});
 const [events,setEvents]=useState([]);
 const log=(message)=>setEvents(current=>[...current,message]);
 const nameEditor=(options)=>h(InputText,{'aria-label':'Station editor',value:options.value,onChange:event=>options.editorCallback(event.target.value)});
 const statusEditor=(options)=>h(Dropdown,{'aria-label':'State editor',value:options.value,options:['Online','Maintenance','Offline'],onChange:event=>options.editorCallback(event.value)});
 return h('section',{id:'virtual-row-editor',style:{width:'560px'}},h(DataTable,{
   dataKey:'id',value:data,scrollable:true,scrollHeight:'210px',virtualScrollerOptions:{itemSize:48},tableStyle:{minWidth:'1100px'},
   editMode:'row',editingRows:editing,onRowEditChange:event=>setEditing(event.data),rowEditValidator:row=>row.name.trim().length>0,
   onRowEditInit:event=>log('init '+event.data.id),onRowEditCancel:event=>log('cancel '+event.data.id),
   onRowEditSave:event=>log('save '+event.data.id+' '+event.valid),
   onRowEditComplete:event=>{setData(current=>current.map(row=>row.id===event.newData.id?event.newData:row));log('commit '+event.newData.id+' '+event.newData.name+' '+event.newData.state);}
 },
 h(Column,{field:'id',header:'Pinned identifier',frozen:true,style:{...headStyle,minWidth:'155px'},pt:{bodyCell:{'data-pinned':'left'}}}),
 h(Column,{field:'name',header:'Name',editor:nameEditor,style:{...headStyle,minWidth:'250px'}}),
 h(Column,{field:'detail',header:'Description',style:{...headStyle,minWidth:'220px'}}),
 h(Column,{field:'state',header:'State',frozen:true,alignFrozen:'right',editor:statusEditor,style:{...headStyle,minWidth:'150px'},pt:{bodyCell:{'data-pinned':'state'}}}),
 h(Column,{header:'Actions',columnKey:'actions',rowEditor:row=>row.id!==1,frozen:true,alignFrozen:'right',style:{...headStyle,minWidth:'120px'},pt:{bodyCell:{'data-pinned':'action'}}})
 ),h('output',null,events.join(' / ')));
}
function Columns(){
 const [epoch,setEpoch]=useState(0);
 const [hidden,setHidden]=useState(false);
 const [order,setOrder]=useState('');
 return h('section',{id:'persisted-columns',style:{width:'650px'}},
   h('button',{onClick:()=>setEpoch(value=>value+1)},'Remount table'),
   h('button',{onClick:()=>setHidden(value=>!value)},'Town visibility'),
   h(DataTable,{key:epoch,value:small,dataKey:'id',reorderableColumns:true,stateStorage:'session',stateKey:'mantle-v11-advanced-column-order',
   onColReorder:event=>setOrder(event.columns.map(column=>column.props.field).join(','))},
    h(Column,{field:'country',header:'Country'}),
    !hidden&&h(Column,{field:'city',header:'Town'}),
    h(Column,{field:'owner',header:'Owner'})),
   h('output',null,order));
}
function Groups(){
 const [value,setValue]=useState([]);
 const [filter,setFilter]=useState('');
 const [notes,setNotes]=useState([]);
 const log=(m)=>setNotes(current=>[...current,m]);
 return h('section',{id:'expand-filter'},
   h('label',null,'Global query',h('input',{value:filter,onChange:event=>setFilter(event.target.value)})),
   h(DataTable,{value:small,groupRowsBy:'country',rowGroupMode:'subheader',globalFilter:filter,globalFilterFields:['city','owner'],
      sortField:'country',sortOrder:1,expandableRowGroups:true,expandedRows:value,onRowToggle:event=>setValue(event.data),
      onRowExpand:event=>log('expand '+event.data.country),onRowCollapse:event=>log('collapse '+event.data.country),
      rowGroupHeaderTemplate:row=>h('span',null,'Country '+row.country)
   },h(Column,{field:'city',header:'City'}),h(Column,{field:'owner',header:'Owner'})),
   h('output',null,notes.join(' / ')));
}

function RowDisclosure(){
 const [expanded,setExpanded]=useState({});
 return h('section',{id:'row-disclosure'},h(DataTable,{value:small,dataKey:'id',expandedRows:expanded,onRowToggle:event=>setExpanded(event.data),
   rowExpansionTemplate:row=>h('span',null,'Details for '+row.city)},
   h(Column,{expander:true}),h(Column,{field:'city',header:'City',sortable:true})));
}

createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
    h('main',null,h(VirtualEditor),h(Columns),h(Groups),h(RowDisclosure))));
`;

async function exerciseVirtualRow(page) {
    const table = page.locator('#virtual-row-editor');
    const scroller = table.locator('.p-virtualscroller');
    const log = table.locator('output');
    const row = table.getByRole('row').filter({ hasText: 'Station 0' });
    const protectedRow = table.getByRole('row').filter({ hasText: 'Station 1' }).first();
    const starter = row.locator('[data-p-row-editor-init]');
    await starter.waitFor();
    assert.equal(await protectedRow.locator('[data-p-row-editor-init]').count(), 0);
    assert.ok((await table.locator('tbody tr').count()) < 25, 'virtual DOM does not render all 100 records');
    const base = await row.locator('[data-pinned]').evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().left));
    const desc = await row.getByText('Detail 0', { exact: true }).boundingBox();
    const viewport = await scroller.boundingBox();
    await page.mouse.move(viewport.x + viewport.width / 2, viewport.y + viewport.height / 2);
    await page.mouse.wheel(470, 0);
    await page.waitForFunction(() => document.querySelector('#virtual-row-editor .p-virtualscroller').scrollLeft >= 300);
    const moved = await row.locator('[data-pinned]').evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().left));
    assert.ok(
        base.every((x, index) => Math.abs(x - moved[index]) <= 2),
        JSON.stringify({ base, moved })
    );
    assert.ok((await row.getByText('Detail 0', { exact: true }).boundingBox()).x < desc.x - 100);
    await starter.press('Enter');
    const editor = table.getByRole('textbox', { name: 'Station editor' });
    const save = table.locator('[data-p-row-editor-save]');
    const cancel = table.locator('.p-row-editor-cancel');
    await editor.fill('');
    await save.click();
    await log.filter({ hasText: 'save 0 false' }).waitFor();
    await editor.waitFor();
    await editor.fill('Temporary name');
    await cancel.click();
    await log.filter({ hasText: 'cancel 0' }).waitFor();
    assert.equal(await table.getByText('Temporary name', { exact: true }).count(), 0);
    await starter.click().catch(async (error) => {
        const state = await table.evaluate((section) => {
            const scroller = section.querySelector('.p-virtualscroller');

            return {
                top: scroller.scrollTop,
                left: scroller.scrollLeft,
                rows: [...section.querySelectorAll('tbody tr')].slice(0, 6).map((current) => current.textContent),
                log: section.querySelector('output').textContent,
                documentFocus: document.activeElement?.outerHTML.slice(0, 200)
            };
        });

        throw new Error(JSON.stringify(state), { cause: error });
    });
    await editor.fill('Renamed station');
    await table.locator('.p-dropdown').click();
    const popup = page.locator('.p-dropdown-panel');
    await popup.waitFor();
    assert.equal(await popup.evaluate((el) => document.body.contains(el) && !document.getElementById('virtual-row-editor').contains(el)), true);
    await popup.getByRole('option', { name: 'Maintenance', exact: true }).click();
    await popup.waitFor({ state: 'hidden' });
    await save.press('Enter');
    await log.filter({ hasText: 'commit 0 Renamed station Maintenance' }).waitFor();
    await table.getByText('Renamed station', { exact: true }).waitFor();
    assert.equal(await table.getByText('Maintenance', { exact: true }).count(), 1);
    const coords = await scroller.boundingBox();
    await page.mouse.move(coords.x + coords.width / 2, coords.y + coords.height / 2);
    await page.mouse.wheel(0, 2400);
    await page.waitForFunction(() => document.querySelector('#virtual-row-editor .p-virtualscroller').scrollTop >= 2000);
    await table.getByText('Station 50', { exact: true }).waitFor();
    assert.equal(await table.getByText('Renamed station', { exact: true }).count(), 0);
    await page.mouse.wheel(0, -2500);
    await table.getByText('Renamed station', { exact: true }).waitFor();
    return 'DataTable row editor keyboard and pointer, invalid validation, discard and commit with body-portal Dropdown, mounted-window persistence, two right-frozen columns and one left-frozen column during actual wheel';
}
async function exerciseColumns(page) {
    const table = page.locator('#persisted-columns');
    const columns = table.getByRole('columnheader');
    const names = () => columns.allTextContents();
    const awaitNames = (wanted) => page.waitForFunction((labels) => JSON.stringify([...document.querySelectorAll('#persisted-columns th')].map((el) => el.textContent)) === JSON.stringify(labels), wanted);
    const expected = ['Country', 'Owner', 'Town'];
    assert.deepEqual(await names(), ['Country', 'Town', 'Owner']);
    const target = columns.nth(2);
    const targetBox = await target.boundingBox();
    await columns.nth(1).dragTo(target, { targetPosition: { x: targetBox.width - 4, y: targetBox.height / 2 } });
    await table.locator('output').filter({ hasText: 'country,owner,city' }).waitFor();
    await awaitNames(expected);
    await table.getByRole('button', { name: 'Remount table' }).click();
    await awaitNames(expected);
    await table.getByRole('button', { name: 'Town visibility' }).click();
    await awaitNames(['Country', 'Owner']);
    await table.getByRole('button', { name: 'Town visibility' }).click();
    await awaitNames(expected);
    return 'DataTable physical column drag, reorder callback, remount session persistence and temporarily hidden column restores its position';
}
async function exerciseGroups(page) {
    const table = page.locator('#expand-filter');
    const groups = table.locator('.p-rowgroup-header');
    const de = groups.filter({ hasText: 'Country DE' }).getByRole('button');
    const fr = groups.filter({ hasText: 'Country FR' }).getByRole('button');
    const search = table.getByRole('textbox', { name: 'Global query' });
    await de.waitFor();
    await search.focus();
    await page.keyboard.press('Tab');
    assert.match(await table.locator(':focus').ariaSnapshot(), /button "Expand DE"/);
    await page.keyboard.press('Tab');
    assert.match(await table.locator(':focus').ariaSnapshot(), /button "Expand FR"/);
    const checkExpanded = async (target, state) => {
        if (process.env.MANTLE_TEST_GROUP_ARIA_STRICT === '1') assert.equal(await target.getAttribute('aria-expanded'), state);
    };
    await checkExpanded(de, 'false');
    await checkExpanded(fr, 'false');
    assert.equal(await table.getByText('Berlin', { exact: true }).count(), 0);
    await de.press('Enter');
    await table.getByText('Berlin', { exact: true }).waitFor();
    await checkExpanded(de, 'true');
    await checkExpanded(fr, 'false');
    assert.match((await de.getAttribute('aria-label')) ?? '', /collapse DE/i);
    await fr.click();
    await table.getByText('Lyon', { exact: true }).waitFor();
    await search.fill('Bo');
    await table.getByText('Berlin', { exact: true }).waitFor({ state: 'hidden' });
    await table.getByText('Lyon', { exact: true }).waitFor();
    await table.getByText('Bonn', { exact: true }).waitFor();
    await search.fill('');
    await table.getByText('Berlin', { exact: true }).waitFor();
    assert.match((await de.getAttribute('aria-label')) ?? '', /collapse DE/i);
    await de.click();
    await table.getByText('Bonn', { exact: true }).waitFor({ state: 'hidden' });
    await checkExpanded(de, 'false');
    await checkExpanded(fr, 'true');
    assert.ok(await table.getByText('Lyon', { exact: true }).isVisible());
    await table.locator('output').filter({ hasText: 'expand DE / expand FR / collapse DE' }).waitFor();
    return 'DataTable controlled expandable grouped rows preserve independent expansion while globally filtered and restored';
}

async function exerciseDisclosure(page) {
    const table = page.locator('#row-disclosure');
    const find = (name) => table.getByRole('button', { name, exact: true });
    const checkTarget = async () => {
        const id = await find('Collapse 1').getAttribute('aria-controls');

        assert.ok(id);
        assert.equal(await page.evaluate((target) => document.getElementById(target)?.textContent, id), 'Details for Berlin');

        return id;
    };

    await find('Expand 1').waitFor();
    assert.equal(await find('Expand 1').getAttribute('aria-controls'), null);
    await find('Expand 1').press('Enter');
    await table.getByText('Details for Berlin', { exact: true }).waitFor();
    const beforeSort = await checkTarget();
    await table.getByRole('columnheader', { name: 'City' }).click();
    await table.getByRole('columnheader', { name: 'City' }).click();
    assert.notEqual(await checkTarget(), beforeSort);
    await find('Collapse 1').press('Enter');
    await table.getByText('Details for Berlin', { exact: true }).waitFor({ state: 'detached' });
    assert.equal(await find('Expand 1').getAttribute('aria-controls'), null);

    return 'DataTable keyboard row expansion links to its mounted detail row, maintains ownership after sort and removes the link on collapse';
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    const checks = [];
    const failures = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const [name, exercise] of Object.entries({ virtualRow: exerciseVirtualRow, columns: exerciseColumns, groups: exerciseGroups, disclosure: exerciseDisclosure })) {
        if (process.env.MANTLE_TEST_DATATABLE_CASE && process.env.MANTLE_TEST_DATATABLE_CASE !== name) continue;
        const before = errors.length;
        await page.goto(url);
        try {
            checks.push(await exercise(page));
            assert.deepEqual(errors.slice(before), []);
        } catch (error) {
            if (process.env.MANTLE_TEST_DATATABLE_OBSERVE !== '1') throw error;
            failures.push({ name, error: error.message, pageErrors: errors.slice(before) });
        }
    }
    const groupToggler = page.locator('#expand-filter .p-rowgroup-header').first().getByRole('button');
    const observed = (await groupToggler.count()) ? { groupTogglerAriaExpanded: await groupToggler.getAttribute('aria-expanded'), groupTogglerAriaControls: await groupToggler.getAttribute('aria-controls') } : {};
    return { mode, scheme, checks, failures, observed };
}
await runPackedAuraBrowser({ fixture, verify, name: 'datatable-advanced' });
