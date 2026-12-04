/* Real Node SSR + development React hydration of the published MultiSelect API. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = path.resolve(process.argv[2] || 'dist');
const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || '.');
const req = createRequire(path.join(appRoot, 'package.json'));
const { chromium } = req('playwright-core');
const { build } = await import(pathToFileURL(req.resolve('vite')).href);
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((name) => name && existsSync(name));
assert.ok(chrome);
const old = process.env.MANTLE_TEST_V10_STATIC === '1';
const observe = process.env.MANTLE_TEST_MULTISELECT_SSR_OBSERVE === '1';
const temp = await mkdtemp(path.join(appRoot, 'mantle-v11-packed-multiselect-ssr-'));

const fixture = `
import React, {createElement as h,useEffect,useState} from 'react';
import {MantleProvider} from '@mantle-ui/react/api';
import {MultiSelect} from '@mantle-ui/react/multiselect';
import {TreeTable} from '@mantle-ui/react/treetable';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
import {ColumnGroup} from '@mantle-ui/react/columngroup';
import {Row} from '@mantle-ui/react/row';
${old ? 'const Aura=undefined;' : "import {Aura} from '@mantle-ui/react/themes';"}
const options=[{label:'Alpha',value:'a'},{label:'Beta',value:'b',disabled:true},{label:'Gamma',value:'g'},{label:'Delta',value:'d'}];
const virtualOptions=Array.from({length:50},(_,i)=>({label:'Choice '+i,value:i}));
export function Scene({name,runtime}){
  const [values,setValues]=useState(['a','d']);
  useEffect(()=>{
    document.querySelector('#'+name+'-root').dataset.hydrated='true';
  },[name]);
  const handle=event=>setValues(event.value);
  const component=(config)=>h(MultiSelect,{options,value:values,onChange:handle,transitionOptions:{timeout:0},...config});
  const header=h(ColumnGroup,null,h(Row,{'data-doc-header':name,className:'authored-header'},h(Column,{header:'Names'})));
  const footer=h(ColumnGroup,null,h(Row,{'data-doc-footer':name,className:'authored-footer'},h(Column,{footer:'Total'})));
  return h(MantleProvider,{themeMode:'controlled',value:{theme:runtime?{preset:Aura}:undefined,cssTransition:false}},
    h('main',{id:name+'-scene'},
      h('section',{'data-slot':'generated'},component({display:'chip',filter:true,filterInputAutoFocus:true,selectAllLabel:'Select all choices','aria-label':'Generated selector'})),
      h('section',{'data-slot':'explicit'},
        h('label',{htmlFor:name+'-manual-input'},'Explicit selector'),
        component({id:name+'-manual-wrapper',inputId:name+'-manual-input',selectAllLabel:'Select all choices'})),
      h('section',{'data-slot':'inline'},component({inline:true,'aria-label':'Inline selector'})),
      h('section',{'data-slot':'virtual'},component({options:virtualOptions,value:[1],virtualScrollerOptions:{itemSize:36},scrollHeight:'120px','aria-label':'Virtual selector'})),
      h('output',null,values.join(',')),
      h(TreeTable,{value:[{key:'one',data:{name:'First'}}],headerColumnGroup:header,footerColumnGroup:footer},h(Column,{field:'name'})),
      h(DataTable,{value:[{name:'First'}],headerColumnGroup:header,footerColumnGroup:footer},h(Column,{field:'name'}))));
}
`;

const sharedScripts = {
    static: old ? ['resources/themes/aura-light-emerald/theme.css'] : ['themes/aura.css', 'themes/components.css']
};
const collect = () =>
    [...document.querySelectorAll('input[role="combobox"]')].map((input) => {
        const owner = input.closest('[data-slot]');
        const controls = input.getAttribute('aria-controls');
        const target = controls && document.getElementById(controls);
        return { slot: owner.dataset.slot, id: input.id, controls, resolves: Boolean(target && target.getAttribute('role') === 'listbox') };
    });

try {
    const aliases = { alias: [{ find: '@mantle-ui/react', replacement: packageRoot }], dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group'] };
    const serverEntry = path.join(temp, 'server.mjs');
    const clientEntry = path.join(temp, 'client.mjs');
    await writeFile(
        serverEntry,
        fixture +
            `
        import {renderToString} from 'react-dom/server';
        export function render(rawRuntime){
            if (typeof document !== 'undefined') throw Error('Expected actual Node SSR');
            for (let i=0;i<6;i++) renderToString(h(Scene,{name:'warm',runtime:rawRuntime}),{identifierPrefix:'warm-'+i+'-'});
            return ['first','second'].map(name=>renderToString(h(Scene,{name,runtime:rawRuntime}),{identifierPrefix:name+'-'}));
        }
    `
    );
    await writeFile(
        clientEntry,
        fixture +
            `
        import {hydrateRoot} from 'react-dom/client';
        window.recoverable=[];
        const runtime=new URLSearchParams(location.search).get('runtime')==='1';
        for(const name of ['first','second']) hydrateRoot(document.getElementById(name+'-root'),h(Scene,{name,runtime}),{
            identifierPrefix:name+'-',
            onRecoverableError:error=>window.recoverable.push(error.message)
        });
    `
    );
    const common = { root: temp, configFile: false, logLevel: 'error', resolve: aliases };
    await build({ ...common, ssr: { noExternal: ['@mantle-ui/react'] }, build: { ssr: serverEntry, outDir: path.join(temp, 'server'), rollupOptions: { output: { entryFileNames: 'entry.mjs', codeSplitting: false } } } });
    const { render } = await import(pathToFileURL(path.join(temp, 'server', 'entry.mjs')).href);
    const { output } = await build({ ...common, mode: 'development', define: { 'process.env.NODE_ENV': JSON.stringify('development') }, build: { write: false, minify: false, rollupOptions: { input: clientEntry } } });
    const files = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
    const entry = output.find((item) => item.isEntry).fileName;
    const css = new Map(await Promise.all(sharedScripts.static.map(async (file, i) => ['/style-' + i + '.css', await readFile(path.join(packageRoot, file))])));
    const transformations = [];
    for (const mode of old ? ['static'] : ['static', 'runtime']) {
        const runtime = mode === 'runtime';
        const prev = console.error;
        const serverDiagnostics = [];
        console.error = (...args) => serverDiagnostics.push(args.map(String).join(' '));
        let html;
        try {
            html = render(runtime);
        } finally {
            console.error = prev;
        }
        transformations.push({ mode, html, serverDiagnostics });
    }
    const server = createServer((request, response) => {
        const url = new URL(request.url, 'http://127.0.0.1');
        if (url.pathname === '/') {
            const mode = url.searchParams.get('runtime') === '1' ? 'runtime' : 'static';
            const { html } = transformations.find((item) => item.mode === mode);
            const styles = mode === 'static' ? [...css.keys()].map((file) => '<link rel="stylesheet" href="' + file + '">').join('') : '';
            response
                .writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
                .end(
                    '<!doctype html><meta charset="utf-8">' +
                        styles +
                        '<div id="first-root">' +
                        html[0] +
                        '</div><div id="second-root">' +
                        html[1] +
                        '</div>' +
                        '<script>window.beforeHydration=(' +
                        collect.toString() +
                        ')()</script><script type="module" src="/' +
                        entry +
                        '"></script>'
                );
        } else if (css.has(url.pathname)) response.writeHead(200, { 'content-type': 'text/css' }).end(css.get(url.pathname));
        else if (files.has(url.pathname)) response.writeHead(200, { 'content-type': 'text/javascript' }).end(files.get(url.pathname));
        else if (url.pathname === '/favicon.ico') response.writeHead(204).end();
        else response.writeHead(404).end();
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
    const report = [];
    try {
        for (const { mode, serverDiagnostics } of transformations) {
            const page = await browser.newPage();
            page.setDefaultTimeout(5000);
            const consoleDiagnostics = [];
            const pageErrors = [];
            page.on('console', (message) => {
                if (['warning', 'error'].includes(message.type())) consoleDiagnostics.push(message.text());
            });
            page.on('pageerror', (error) => pageErrors.push(error.message));
            await page.goto('http://127.0.0.1:' + server.address().port + '/?runtime=' + (mode === 'runtime' ? '1' : '0'));
            await page.waitForFunction(() => ['first', 'second'].every((name) => document.getElementById(name + '-root').dataset.hydrated === 'true'));
            const initial = await page.evaluate(() => window.beforeHydration);
            const hydrated = await page.evaluate(collect);
            const generated = page.locator('#first-root [data-slot="generated"]');
            const combo = generated.getByRole('combobox');
            await combo.press('ArrowDown');
            const filter = page.getByRole('searchbox');
            await filter.waitFor();
            const list = page.locator('body > .p-multiselect-panel [role=listbox]');
            await list.waitFor();
            const readLink = async (locator) => {
                const controls = await locator.getAttribute('aria-controls');
                return { controls, resolves: await page.evaluate((id) => document.getElementById(id)?.getAttribute('role') === 'listbox', controls) };
            };
            const inputLink = await readLink(combo);
            const filterLink = await readLink(filter);
            const selectAllAccessible = await page.getByRole('checkbox', { name: 'Select all choices', exact: true }).count();
            await filter.fill('Gamma');
            await list.getByRole('option', { name: 'Gamma' }).waitFor();
            await filter.press('ArrowDown');
            const activeOption = await filter.evaluate((element) => {
                const target = document.getElementById(element.getAttribute('aria-activedescendant'));
                return target?.getAttribute('role') === 'option' ? target.textContent : null;
            });
            await filter.press('Enter');
            await page.locator('#first-root output').filter({ hasText: 'a,d,g' }).waitFor();
            await combo.press('Escape');
            await list.waitFor({ state: 'hidden' });
            const closedLink = await combo.getAttribute('aria-controls');
            const second = page.locator('#second-root [data-slot="generated"]').getByRole('combobox');
            await second.press('ArrowDown');
            await list.waitFor();
            const secondInputLink = await readLink(second);
            await second.press('Escape');
            await list.waitFor({ state: 'hidden' });
            const explicit = page.locator('#first-root [data-slot="explicit"]').getByRole('combobox');
            const explicitLabelResolves = await explicit.evaluate((input) => input.labels[0]?.textContent === 'Explicit selector');
            await explicit.press('ArrowDown');
            await list.waitFor();
            const checkboxLabel = page.locator('body > .p-multiselect-panel label').getByText('Select all choices', { exact: true });
            const checkboxLabelResolves = await checkboxLabel.evaluate((label) => label.control?.type === 'checkbox');
            await explicit.press('Escape');
            await list.waitFor({ state: 'hidden' });
            const virtual = page.locator('#first-root [data-slot="virtual"]').getByRole('combobox');
            await virtual.press('ArrowDown');
            await list.getByRole('option', { name: 'Choice 1', exact: true }).waitFor();
            const virtualLink = await readLink(virtual);
            const virtualActiveId = await virtual.getAttribute('aria-activedescendant');
            await virtual.press('Escape');
            await list.waitFor({ state: 'hidden' });
            const groupedRows = await page.evaluate(() =>
                [...document.querySelectorAll('tr[data-doc-header], tr[data-doc-footer]')].map((row) => {
                    const position = row.dataset.docHeader ? 'header' : 'footer';

                    return [row.dataset.docHeader ?? row.dataset.docFooter, position, row.classList.contains('authored-' + position), row.hasAttribute('__mantleThemeInstance')];
                })
            );
            const recoverable = await page.evaluate(() => window.recoverable);
            const record = {
                mode,
                initial,
                hydrated,
                inputLink,
                secondInputLink,
                filterLink,
                selectAllAccessible,
                activeOption,
                closedLink,
                checkboxLabelResolves,
                explicitLabelResolves,
                virtualLink,
                virtualActiveId,
                groupedRows,
                serverDiagnostics,
                consoleDiagnostics,
                pageErrors,
                recoverable
            };
            report.push(record);
            console.log(JSON.stringify(record));
            if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
            if (!observe) {
                assert.deepEqual(initial, hydrated, 'server IDs and relations are unchanged after React hydration');
                assert.equal(initial.length, 8);
                assert.equal(new Set(initial.map((input) => input.id)).size, 8);
                assert.ok(initial.every((input) => input.id));
                assert.ok(initial.filter((input) => input.slot === 'inline').every((input) => input.resolves));
                assert.ok(initial.filter((input) => input.slot !== 'inline').every((input) => input.controls === null));
                assert.equal(initial[1].id, 'first-manual-input');
                assert.equal(initial[5].id, 'second-manual-input');
                assert.equal(inputLink.resolves, true);
                assert.equal(secondInputLink.resolves, true);
                assert.notEqual(inputLink.controls, secondInputLink.controls);
                assert.deepEqual(filterLink, inputLink);
                assert.equal(selectAllAccessible, 1);
                assert.match(activeOption, /Gamma/);
                assert.equal(closedLink, null);
                assert.equal(checkboxLabelResolves, true);
                assert.equal(explicitLabelResolves, true);
                assert.equal(virtualLink.resolves, true);
                assert.equal(virtualActiveId, null, 'do not advertise an unproven virtual option target');
                assert.deepEqual(pageErrors, []);
                assert.deepEqual(recoverable, []);
                assert.deepEqual(groupedRows, [
                    ['first', 'header', true, false],
                    ['first', 'footer', true, false],
                    ['first', 'header', true, false],
                    ['first', 'footer', true, false],
                    ['second', 'header', true, false],
                    ['second', 'footer', true, false],
                    ['second', 'header', true, false],
                    ['second', 'footer', true, false]
                ]);
                assert.deepEqual(serverDiagnostics, []);
                assert.deepEqual(
                    consoleDiagnostics.filter((message) => /hydrated|unique "key"|__mantleThemeInstance/i.test(message)),
                    []
                );
            }
            await page.close();
        }
    } finally {
        await browser.close();
        await new Promise((resolve) => server.close(resolve));
    }
} finally {
    await rm(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
}
