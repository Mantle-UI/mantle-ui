/* Exercise public DataTable API behaviors in the packed consumer, separately from docs examples. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const app = `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';import {DataTable} from '@mantle-ui/react/datatable';import {Column} from '@mantle-ui/react/column';import {InputText} from '@mantle-ui/react/inputtext';
THEME
const h=React.createElement;
const choices=[{id:1,name:'Apple'},{id:2,name:'Mango'},{id:3,name:'Banana'}];
function Edit(){
 const [items,setItems]=useState(choices);const [event,setEvent]=useState('');
 const changed=(e)=>{setItems(v=>v.map(x=>x.id===e.rowData.id?{...x,name:e.newValue}:x));setEvent('committed '+e.newValue);};
 return h('section',{id:'cell-edit'},
   h(DataTable,{value:items,editMode:'cell'},
      h(Column,{field:'id',header:'ID'}),h(Column,{field:'name',header:'Name',editor:o=>h(InputText,{value:o.value,onChange:e=>o.editorCallback(e.target.value)}),cellEditValidateOnClose:true,cellEditValidator:e=>!!e.newValue.trim(),onCellEditComplete:changed,onCellEditCancel:()=>setEvent('canceled')})),
   h('output',null,event));
}
function Persist(){
 const [key,setKey]=useState(0);
 return h('section',{id:'persist'},
  h('button',{id:'remount',onClick:()=>setKey(k=>k+1)},'Remount'),
  h(DataTable,{key,value:choices,stateStorage:'session',stateKey:'v11-state-fixture'},h(Column,{field:'id',header:'ID'}),h(Column,{field:'name',header:'Name',sortable:true})));
}
function Lazy(){
 const [first,setFirst]=useState(0);const [loading,setLoading]=useState(false);const [rows,setRows]=useState(choices.slice(0,2));const [state,setState]=useState('');
 const page=(e)=>{setFirst(e.first);setLoading(true);setState('request '+e.first);setTimeout(()=>{setRows(choices.slice(e.first,e.first+2));setLoading(false);setState('resolved '+e.first);},250);};
 return h('section',{id:'lazy'},
  h(DataTable,{lazy:true,value:rows,first,rows:2,paginator:true,totalRecords:3,loading,onPage:page},h(Column,{field:'id',header:'ID'}),h(Column,{field:'name',header:'Name'})),
  h('output',null,state));
}
function Frozen(){
 const rows=Array.from({length:18},(_,index)=>({id:index+1,name:'Item '+(index+1),description:'Description',state:'Open'}));
 return h('section',{id:'frozen',style:{width:'360px'}},
   h(DataTable,{value:rows,frozenValue:[{id:0,name:'Pinned record',description:'Frozen row',state:'Pinned'}],scrollable:true,scrollHeight:'180px',tableStyle:{minWidth:'800px'}},
      h(Column,{field:'id',header:'Pinned ID',frozen:true,style:{minWidth:'160px'}}),
      h(Column,{field:'name',header:'Name',style:{minWidth:'240px'}}),
      h(Column,{field:'description',header:'Description',style:{minWidth:'240px'}}),
      h(Column,{field:'state',header:'State',style:{minWidth:'160px'}})));
}

createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:THEME_VALUE},h(Edit),h(Persist),h(Lazy),h(Frozen)));
`;
const old = process.env.MANTLE_TEST_V10_PACKAGE;
const candidate = path.resolve(process.argv[2]);
const stage = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const loadFromApp = createRequire(path.join(stage, 'package.json'));
const { build } = await import(pathToFileURL(loadFromApp.resolve('vite')).href);
const { chromium } = loadFromApp('playwright-core');
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((name) => name && fs.existsSync(name));
assert.ok(chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');
const browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
const suite = [];
try {
    for (const [mode, packageRoot, scheme] of [...(old ? [['v10-static', old, 'light']] : []), ['v11-static', candidate, 'light'], ['v11-static', candidate, 'dark'], ['v11-runtime', candidate, 'light'], ['v11-runtime', candidate, 'dark']]) {
        const dir = await fsp.mkdtemp(path.join(stage, 'datatable-high-risk-'));
        const runtime = mode.endsWith('runtime');
        const css = mode === 'v10-static' ? '/resources/themes/aura-light-emerald/theme.css' : '/themes/aura.css';
        await fsp.writeFile(
            path.join(dir, 'index.html'),
            '<!DOCTYPE html><html><head>' + (runtime ? '' : '<link rel="stylesheet" href="' + css + '">') + '</head><body><main id="app"></main><script type="module" src="/demo.mjs"></script></body></html>'
        );
        await fsp.writeFile(path.join(dir, 'demo.mjs'), app.replace('THEME', runtime ? "import {Aura} from '@mantle-ui/react/themes';" : '').replace('THEME_VALUE', runtime ? '{theme:{preset:Aura}}' : '{}'));
        await build({ root: dir, configFile: false, logLevel: 'error', resolve: { alias: [{ find: '@mantle-ui/react', replacement: packageRoot }], dedupe: ['react', 'react-dom', 'react-transition-group'] } });
        const server = http.createServer((req, res) => {
            const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
            const file = pathname === '/' ? path.join(dir, 'dist', 'index.html') : path.join(pathname.startsWith('/assets/') ? path.join(dir, 'dist') : packageRoot, pathname);
            if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
                res.writeHead(404).end();
                return;
            }
            res.writeHead(200, { 'content-type': pathname === '/' ? 'text/html; charset=utf-8' : pathname.endsWith('.css') ? 'text/css' : 'text/javascript' }).end(fs.readFileSync(file));
        });
        await new Promise((r) => server.listen(0, '127.0.0.1', r));
        const p = await browser.newPage({ colorScheme: scheme });
        p.setDefaultTimeout(2500);
        try {
            await p.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'load' });

            await p.locator('#cell-edit table').waitFor();
            await p.waitForTimeout(200);
            for (const id of ['edit', 'persist', 'frozen', 'lazy']) {
                const row = { mode, scheme, id };
                try {
                    if (id === 'edit') {
                        const card = p.locator('#cell-edit'),
                            cell = card.locator('tbody tr').first().locator('td').nth(1),
                            editor = cell.locator('input');
                        await cell.click();
                        await editor.waitFor();
                        await editor.fill('');
                        await editor.press('Enter');
                        assert.ok(await editor.isVisible(), 'invalid edit must remain open');
                        await editor.fill('Apricot');
                        await editor.press('Enter');
                        await card.getByText('committed Apricot').waitFor();
                        await editor.waitFor({ state: 'hidden' });
                        assert.equal(await cell.textContent(), 'Apricot');
                        await cell.click();
                        await editor.fill('Uncommitted');
                        await editor.press('Escape');
                        await card.getByText('canceled').waitFor();
                        await editor.waitFor({ state: 'hidden' });
                        assert.equal(await cell.textContent(), 'Apricot');
                        row.events = ['invalid value rejected', 'valid commit', 'Escape cancel preserved data'];
                    } else if (id === 'persist') {
                        const card = p.locator('#persist'),
                            heading = card.getByRole('columnheader', { name: 'Name' }),
                            names = () => card.locator('tbody tr td:nth-child(2)').allTextContents();
                        await heading.click();
                        assert.deepEqual(await names(), ['Apple', 'Banana', 'Mango']);
                        assert.equal(await heading.getAttribute('aria-sort'), 'ascending');
                        await card.getByRole('button', { name: 'Remount' }).click();
                        await card.locator('th[aria-sort=ascending]').waitFor();
                        assert.equal(await heading.getAttribute('aria-sort'), 'ascending');
                        assert.deepEqual(await names(), ['Apple', 'Banana', 'Mango']);
                        row.events = ['sort set', 'session state restored after unmount'];
                    } else if (id === 'frozen') {
                        const card = p.locator('#frozen');
                        const scroller = card.locator('.p-datatable-wrapper');
                        const head = card.getByRole('columnheader', { name: 'Pinned ID' });
                        const ordinaryHead = card.getByRole('columnheader', { name: 'Name' });
                        const pinnedRow = card.getByRole('cell', { name: 'Pinned record' });
                        const firstScrollRow = card.getByRole('cell', { name: 'Item 1', exact: true });
                        await scroller.scrollIntoViewIfNeeded();
                        const initial = [await head.boundingBox(), await ordinaryHead.boundingBox(), await pinnedRow.boundingBox(), await firstScrollRow.boundingBox()];
                        assert.equal(await head.evaluate((element) => getComputedStyle(element).position), 'sticky');
                        assert.equal(await pinnedRow.evaluate((element) => getComputedStyle(element.closest('tbody')).position), 'sticky');
                        const pos = await scroller.boundingBox();
                        await p.mouse.move(pos.x + pos.width / 2, pos.y + pos.height / 2);
                        await p.mouse.wheel(160, 100);
                        await p.waitForFunction(() => {
                            const e = document.querySelector('#frozen .p-datatable-wrapper');
                            return e.scrollLeft >= 100 && e.scrollTop >= 60;
                        });
                        const after = [await head.boundingBox(), await ordinaryHead.boundingBox(), await pinnedRow.boundingBox(), await firstScrollRow.boundingBox()];
                        assert.ok(Math.abs(after[0].x - initial[0].x) < 2, 'Pinned column remains in place horizontally');
                        assert.ok(initial[1].x - after[1].x >= 100, 'Regular column scrolls');
                        assert.ok(Math.abs(after[2].y - initial[2].y) < 2, 'Pinned row remains in place vertically');
                        assert.ok(initial[3].y - after[3].y >= 60, 'Regular row scrolls');
                        row.events = ['frozen column remains in place horizontally', 'frozen row remains in place vertically', 'ordinary rows and columns move with actual wheel input'];
                    } else {
                        const card = p.locator('#lazy'),
                            next = card.locator('.p-paginator-next');
                        await next.click();
                        await card.getByText('request 2', { exact: true }).waitFor();
                        await card.locator('.p-datatable-loading-overlay,.p-datatable-loading-icon').first().waitFor();
                        await card.getByText('resolved 2', { exact: true }).waitFor();
                        assert.equal(await card.locator('tbody tr td').last().textContent(), 'Banana');
                        assert.equal(await card.locator('.p-datatable-loading-overlay').count(), 0);
                        row.events = ['lazy request event', 'loading overlay shown', 'new range rendered and loading cleared'];
                    }
                    row.status = 'passed';
                } catch (error) {
                    row.status = 'blocked';
                    row.error = String(error).split('\n').slice(0, 4).join(' ');
                }
                suite.push(row);
                console.log(JSON.stringify(row));
            }
        } finally {
            await p.close();
            await new Promise((r) => server.close(r));
            await fsp.rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
        }
    }
    if (process.env.MANTLE_TEST_OUTPUT) await fsp.writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(suite, null, 2));
    assert.ok(
        suite.every((row) => row.status === 'passed'),
        'At least one packed DataTable state failed.'
    );
} finally {
    await browser.close();
}
