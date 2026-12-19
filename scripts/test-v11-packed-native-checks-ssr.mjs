// Actual Node SSR and Chromium hydration of the installed checkbox package.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = path.resolve(process.argv[2]);
const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const appRequire = createRequire(path.join(appRoot, 'package.json'));
const { chromium } = appRequire('playwright-core');
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(chrome, 'Chromium executable required');
const { build } = await import(pathToFileURL(appRequire.resolve('vite')).href);
const scene = `
import {createElement as h,useEffect,useState,version} from 'react';
import {MantleProvider} from '@mantle-ui/react/api';
import {Aura} from '@mantle-ui/react/themes';
import {InputSwitch} from '@mantle-ui/react/inputswitch';
import {TriStateCheckbox} from '@mantle-ui/react/tristatecheckbox';
export function Scene({mode,onReady}){
 const [checked,sw]=useState(false),[tri,ts]=useState(null);
 useEffect(()=>onReady?.(),[onReady]);
 return h(MantleProvider,{themeMode:'controlled',value:{theme:mode==='runtime'?{preset:Aura}:undefined,cssTransition:false}},
   h('form',{id:'demo'},h('label',{htmlFor:'sw-input'},'Remember'),
     h(InputSwitch,{id:'sw-root',inputId:'sw-input',name:'remember',checked,onChange:e=>sw(e.value)}),
     h('label',{htmlFor:'tri-input'},'Three states'),h(TriStateCheckbox,{id:'tri-root',inputId:'tri-input',value:tri,onChange:e=>ts(e.value),pt:{input:{name:'triChoice'}}}),
     h('output',{id:'tri-model'},String(tri))),
   h(TriStateCheckbox,{id:'prefilled-tri',inputId:'prefilled-input','aria-label':'Prefilled tri-state',value:true}));
}
`;
const serverSource =
    scene +
    `
import {renderToString} from 'react-dom/server';
export const reactVersion=version;
export function render(mode) {
 if (typeof document !== 'undefined') throw Error('Expected actual Node SSR');
 return renderToString(h(Scene,{mode}),{identifierPrefix:'checks-'});
}
`;
const clientSource =
    scene +
    `
import {hydrateRoot} from 'react-dom/client';
window.recoverable=[];
window.reactVersion=version;
hydrateRoot(document.getElementById('app'),
 h(Scene,{mode:document.body.dataset.mode,onReady:()=>{window.hydrated=true;}}),
 {identifierPrefix:'checks-',onRecoverableError:error=>window.recoverable.push(error.message)});
`;
const dir = await mkdtemp(path.join(appRoot, 'mantle-native-checks-ssr-'));
let browser, server;
const report = [];
try {
    const config = { root: dir, configFile: false, logLevel: 'error', resolve: { dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group'], alias: [{ find: '@mantle-ui/react', replacement: packageRoot }] } };
    const ssrEntry = path.join(dir, 'server.mjs'),
        clientEntry = path.join(dir, 'client.mjs');
    await writeFile(ssrEntry, serverSource);
    await writeFile(clientEntry, clientSource);
    await build({ ...config, ssr: { noExternal: ['@mantle-ui/react'] }, build: { ssr: ssrEntry, outDir: path.join(dir, 'ssr'), rollupOptions: { output: { entryFileNames: 'entry.mjs', codeSplitting: false } } } });
    const { render, reactVersion } = await import(pathToFileURL(path.join(dir, 'ssr', 'entry.mjs')).href);
    assert.match(reactVersion, /^19\./, 'React 19 on the server');
    const initial = { static: render('static'), runtime: render('runtime') };
    for (const body of Object.values(initial)) {
        assert.equal((body.match(/role="switch"/g) || []).length, 1);
        assert.equal((body.match(/role="checkbox"/g) || []).length, 2);
        assert.ok(body.includes('id="sw-input"') && body.includes('id="tri-input"'));
    }
    const { output } = await build({ ...config, build: { write: false, rollupOptions: { input: clientEntry } } });
    const assets = new Map(output.filter((x) => x.type === 'chunk').map((x) => ['/' + x.fileName, x.code]));
    const entry = output.find((x) => x.type === 'chunk' && x.isEntry).fileName;
    const css = new Map(await Promise.all(['aura.css', 'components.css'].map(async (f) => ['/themes/' + f, await readFile(path.join(packageRoot, 'themes', f), 'utf8')])));
    const failedRequests = new Set();
    server = createServer((request, response) => {
        const u = new URL(request.url, 'http://127.0.0.1');
        if (u.pathname === '/') {
            const mode = u.searchParams.get('mode') === 'runtime' ? 'runtime' : 'static';
            return response
                .writeHead(200, { 'content-type': 'text/html;charset=utf-8' })
                .end(
                    '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,">' +
                        (mode === 'static' ? '<link rel="stylesheet" href="/themes/aura.css">' : '') +
                        '</head><body data-mode="' +
                        mode +
                        '"><main id="app">' +
                        initial[mode] +
                        '</main>' +
                        '<script>window.ssrNodes=[document.getElementById("sw-input"),document.getElementById("tri-input")];window.initialPrefill=document.getElementById("prefilled-input").checked</script><script type="module" src="/' +
                        entry +
                        '"></script></body></html>'
                );
        }
        if (css.has(u.pathname)) return response.writeHead(200, { 'content-type': 'text/css' }).end(css.get(u.pathname));
        if (u.pathname === '/favicon.ico') return response.writeHead(204).end();
        if (assets.has(u.pathname)) return response.writeHead(200, { 'content-type': 'text/javascript' }).end(assets.get(u.pathname));
        failedRequests.add(u.pathname);
        response.writeHead(404).end();
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
    for (const mode of ['static', 'runtime']) {
        for (const scheme of ['light', 'dark']) {
            const page = await browser.newPage({ colorScheme: scheme });
            try {
                const errors = [];
                page.on('pageerror', (error) => errors.push(error.message));
                page.on('console', (message) => {
                    if (['warning', 'error'].includes(message.type())) errors.push(message.text());
                });
                await page.goto('http://127.0.0.1:' + server.address().port + '/?mode=' + mode);
                await page.waitForFunction(() => window.hydrated === true);
                assert.equal(await page.evaluate(() => window.reactVersion), reactVersion);
                await page.waitForFunction((runtime) => Boolean(document.querySelector('style[data-mantle-theme]')) === runtime, mode === 'runtime');
                assert.deepEqual(await page.evaluate(() => window.ssrNodes.map((node, index) => node === document.getElementById(index ? 'tri-input' : 'sw-input'))), [true, true]);
                await page.getByText('Remember', { exact: true }).click();
                await page.getByRole('checkbox', { name: 'Three states' }).press('Enter');
                const committed = await page.waitForFunction(() => document.getElementById('tri-model').textContent === 'true' && Object.fromEntries(new FormData(document.getElementById('demo'))));
                assert.deepEqual(await committed.jsonValue(), { remember: 'on', triChoice: 'true' });
                assert.equal(await page.evaluate(() => window.initialPrefill), true);
                assert.ok(await page.getByRole('checkbox', { name: 'Prefilled tri-state' }).isChecked());
                assert.equal(await page.getByRole('switch', { name: 'Remember' }).count(), 1);
                assert.equal(await page.locator('#demo').getByRole('checkbox').count(), 1);
                assert.deepEqual(await page.evaluate(() => window.recoverable), []);
                assert.deepEqual([...failedRequests], [], 'SSR consumer assets');
                assert.deepEqual(errors, []);
                report.push({ mode, scheme, reactVersion, hydrated: true, serverNodesReused: 2, errors });
            } finally {
                await page.close();
            }
        }
    }
} finally {
    if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
    if (browser) await browser.close();
    if (server) await new Promise((resolve) => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
}
console.log(JSON.stringify(report));
