// Run against the extracted npm archive, not source aliases.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const packageRoot = path.resolve(process.argv[2] || 'dist');
const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const loadFromApp = createRequire(path.join(appRoot, 'package.json'));
const { chromium } = loadFromApp('playwright-core');
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((name) => name && fs.existsSync(name));
assert.ok(chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');

const req = createRequire(path.join(packageRoot, 'package.json'));
const { Aura, createPresetCss, definePreset } = req(path.join(packageRoot, 'themes'));
const React = req('react');
const { renderToString } = req('react-dom/server');
const { Button } = req(path.join(packageRoot, 'button'));
assert.equal(typeof globalThis.document, 'undefined');
const ssrButton = renderToString(React.createElement(Button, { label: 'First paint', id: 'precomputed-button' }));
const brand = definePreset(Aura, { components: { button: { root: { background: '#135790' } } } });
const precomputed = createPresetCss(brand, { selector: '.precompute-probe', darkModeSelector: false, prefix: 'preflight' });
assert.ok(precomputed.includes('--preflight-button-root-background: #135790;'));
const refs = { 'api/Api': 'api', 'dialog/Dialog': 'dialog', 'dropdown/Dropdown': 'dropdown', 'inputnumber/InputNumber': 'inputnumber', 'themes/themes': 'themes' };
const fixture = fs.readFileSync(path.join(root, 'scripts/fixtures/server-hydration.jsx'), 'utf8').replace(/\.\.\/\.\.\/components\/lib\/([^'"]+)/g, (_, name) => '@mantle-ui/react/' + (refs[name] ?? name));
const ssr =
    fixture.slice(0, fixture.indexOf('const settle')).replace("import { flushSync } from 'react-dom';", '').replace("import { hydrateRoot } from 'react-dom/client';", '') +
    `
export function renderScene() {
   if (typeof document !== 'undefined') throw Error('Expected actual Node SSR without DOM');
   return renderToString(<Scene />, { identifierPrefix: 'hydrate-' });
}
`;
const client = fixture
    .replace("    app.innerHTML = renderToString(<Scene />, { identifierPrefix: 'hydrate-' });", "    assert('Node SSR markup is already present', Boolean(app.querySelector('#first-server-dropdown')), true);")
    .replace("import { renderToString } from 'react-dom/server';", '')
    .replace('setTimeout(resolve, 120)', 'setTimeout(resolve, 220)')
    .replace(
        "    assert('hydration reports no recoverable mismatch', errors.length, 0);",
        `
    assert('hydration reports no recoverable mismatch', errors.length, 0);
    assert('hydrated dialog lives in a body portal', app.contains(document.getElementById('first-server-dialog')), false);
    assert('hydrated dropdown lives in a body portal', app.contains(refs.first.current.getOverlay()), false);
    assert('sibling hydrated dropdown panel keeps its own theme', getComputedStyle(refs.second.current.getOverlay()).backgroundColor, 'rgb(68, 85, 102)');
`
    );
await (async () => {
    const { build } = await import(pathToFileURL(loadFromApp.resolve('vite')).href);
    const dir = await fsp.mkdtemp(path.join(appRoot, 'mantle-v11-packed-hydration-'));
    const serverEntry = path.join(dir, 'server.jsx'),
        clientEntry = path.join(dir, 'client.jsx');
    try {
        await fsp.writeFile(serverEntry, ssr);
        await fsp.writeFile(clientEntry, client);
        const config = { root: dir, configFile: false, logLevel: 'error', resolve: { dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group'], alias: [{ find: '@mantle-ui/react', replacement: packageRoot }] } };
        await build({ ...config, ssr: { noExternal: ['@mantle-ui/react'] }, build: { ssr: serverEntry, outDir: path.join(dir, 'ssr'), rollupOptions: { output: { entryFileNames: 'entry.mjs', codeSplitting: false } } } });
        const { renderScene } = await import(pathToFileURL(path.join(dir, 'ssr', 'entry.mjs')).href);
        const initial = renderScene();
        assert.ok(initial.includes('first-server-dropdown') && initial.includes('second-server-dropdown'));
        assert.ok(!initial.includes('<style data-mantle-theme'));
        const { output } = await build({ ...config, build: { write: false, rollupOptions: { input: clientEntry } } });
        const assets = new Map(output.filter((x) => x.type === 'chunk').map((x) => ['/' + x.fileName, x.code]));
        const entry = output.find((x) => x.type === 'chunk' && x.isEntry).fileName;
        const probe = '<section class="precompute-probe">' + ssrButton + '</section>';
        const server = http.createServer((request, response) => {
            const u = new URL(request.url, 'http://127.0.0.1');
            if (u.pathname === '/') {
                const withCss = u.searchParams.get('precompute') === 'yes';
                response
                    .writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
                    .end(
                        '<!doctype html><html><head><meta charset="utf-8"><style>*,*::before,*::after{transition:none!important;animation-duration:0s!important}</style>' +
                            (withCss ? '<style id="precomputed">' + precomputed + '</style>' : '') +
                            '</head><body>' +
                            probe +
                            '<main id="app">' +
                            initial +
                            '</main><pre id="portal-theme-test-results"></pre><script>window.preFirstPaint=getComputedStyle(document.getElementById("precomputed-button")).backgroundColor;window.preProviderSheets=document.querySelectorAll("style[data-mantle-theme]").length</script><script type="module" src="/' +
                            entry +
                            '"></script></body></html>'
                    );
            } else if (assets.has(u.pathname)) response.writeHead(200, { 'content-type': 'text/javascript' }).end(assets.get(u.pathname));
            else response.writeHead(404).end();
        });
        await new Promise((r) => server.listen(0, '127.0.0.1', r));
        const browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
        const records = [];
        try {
            for (const mode of ['no-precompute', 'precomputed']) {
                const p = await browser.newPage({ colorScheme: 'light' });
                const errors = [];
                p.on('pageerror', (e) => errors.push(e.message));
                try {
                    await p.goto('http://127.0.0.1:' + server.address().port + '/?precompute=' + (mode === 'precomputed' ? 'yes' : 'no'));
                    await p.waitForFunction(() => document.querySelector('#portal-theme-test-results')?.textContent.length > 0, undefined, { timeout: 10000 });
                    const result = await p.evaluate(() => ({ firstPaint: window.preFirstPaint, providerSheetsBeforeScript: window.preProviderSheets, report: JSON.parse(document.querySelector('#portal-theme-test-results').textContent) }));
                    records.push({ mode, ...result, errors });
                    console.log(JSON.stringify({ mode, ...result, errors }));
                    assert.equal(result.providerSheetsBeforeScript, 0);
                    if (mode === 'precomputed') assert.equal(result.firstPaint, 'rgb(19, 87, 144)');
                    else assert.notEqual(result.firstPaint, 'rgb(19, 87, 144)');
                    assert.deepEqual(errors, []);
                    assert.equal(result.report.passed, true, JSON.stringify(result.report));
                } finally {
                    await p.close();
                }
            }
        } finally {
            if (process.env.MANTLE_TEST_OUTPUT) fs.writeFileSync(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(records, null, 2));
            await browser.close();
            await new Promise((r) => server.close(r));
        }
    } finally {
        assert.equal(path.dirname(dir), appRoot);
        assert.ok(path.basename(dir).startsWith('mantle-v11-packed-hydration-'));
        await fsp.rm(dir, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
    }
})();
