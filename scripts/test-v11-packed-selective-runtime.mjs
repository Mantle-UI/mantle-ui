import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

// Run from a fresh consumer with the exact packed archive installed locally.
const consumer = path.resolve(process.argv[2]);
const harness = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const fromHarness = createRequire(path.join(harness, 'package.json'));
const fromConsumer = createRequire(path.join(consumer, 'package.json'));
const { build } = await import(pathToFileURL(fromHarness.resolve('vite')).href);
const browserEngine = process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(browserEngine));
const fromBrowserHarness = process.env.MANTLE_TEST_PLAYWRIGHT_FROM ? createRequire(path.join(path.resolve(process.env.MANTLE_TEST_PLAYWRIGHT_FROM), 'package.json')) : fromHarness;
const browserType = fromBrowserHarness('playwright-core')[browserEngine];
const addon = '@mantle-ui/react/themes/selective';
const helper = fromConsumer(addon);
const common = fromConsumer(addon + '/aura');
const button = fromConsumer(addon + '/aura/button');
const amount = fromConsumer(addon + '/aura/inputnumber');
const lara = helper.createSelectivePreset(fromConsumer(addon + '/lara-light-indigo'), fromConsumer(addon + '/lara-light-indigo/button'));
assert.equal(helper.resolvePreset(lara, 'light')['primary.color'], helper.resolvePreset(lara, 'dark')['primary.color']);
const selected = helper.createSelectivePreset(common, button);
assert.equal(Object.hasOwn(selected.components, 'datatable'), false);
assert.ok(helper.resolvePreset(selected)['button.root.paddingX']);
assert.ok(helper.resolvePreset(helper.createSelectivePreset(common, button, amount))['inputnumber.button.width']);
assert.ok(!Object.keys(fromConsumer.cache).some((file) => /[\\/]themes[\\/]themes\.cjs\.js$/.test(file)), 'The native helper never loads the full preset module');

const ordinary = fromConsumer('@mantle-ui/react/themes');
assert.equal(helper.Theme, ordinary.Theme, 'Ordinary and selective use the same active theme object');
assert.equal(helper.definePreset, ordinary.definePreset, 'Ordinary and selective use the same compiler implementation');
const excludedReference = Object.keys(ordinary.resolvePreset(ordinary.Aura)).find((path) => path.startsWith('datatable.'));
assert.ok(excludedReference);
const unresolved = { extend: { checkReference: '{' + excludedReference + '}' } };
assert.throws(() => helper.assertSelectivePreset(helper.definePreset(selected, unresolved)), /Import the missing component fragment.*full preset/);
const fallback = helper.assertSelectivePreset(helper.definePreset(ordinary.Aura, unresolved));
assert.equal(helper.resolvePreset(fallback).checkReference, ordinary.resolvePreset(ordinary.Aura)[excludedReference]);
const explicit = helper.createSelectivePreset(common, button, fromConsumer(addon + '/aura/datatable'));
const resolvedExtra = helper.assertSelectivePreset(helper.definePreset(explicit, unresolved));
assert.equal(helper.resolvePreset(resolvedExtra).checkReference, ordinary.resolvePreset(ordinary.Aura)[excludedReference]);
const dir = path.join(consumer, 'selective-runtime-test');
await mkdir(dir, { recursive: true });

const types = createRequire(import.meta.url)('typescript');
const typedEntry = path.join(dir, 'selective-types.mts');
await writeFile(
    typedEntry,
    [
        "import { assertSelectivePreset, createSelectivePreset, definePreset, type MantleThemePreset } from '@mantle-ui/react/themes/selective';",
        "import common from '@mantle-ui/react/themes/selective/aura';",
        "import button from '@mantle-ui/react/themes/selective/aura/button';",
        "import numeric from '@mantle-ui/react/themes/selective/lara-light-indigo/inputnumber';",
        'const preset: MantleThemePreset = assertSelectivePreset(definePreset(createSelectivePreset(common, button), {',
        "    extend: { customRadius: '2rem' },",
        "    components: { button: { root: { borderRadius: '{customRadius}' } } }",
        '}));',
        'const named: MantleThemePreset = numeric;',
        'void preset; void named;',
        '// @ts-expect-error Built-in tokens retain their concrete value types.',
        "definePreset(preset, { components: { button: { root: { borderRadius: () => '2rem' } } } });"
    ].join('\n')
);
for (const options of [
    { module: types.ModuleKind.Node16, moduleResolution: types.ModuleResolutionKind.Node16 },
    { module: types.ModuleKind.ESNext, moduleResolution: types.ModuleResolutionKind.Bundler }
]) {
    const program = types.createProgram([typedEntry], { ...options, strict: true, noEmit: true, skipLibCheck: true });
    assert.deepEqual(
        types.getPreEmitDiagnostics(program).map(({ messageText }) => types.flattenDiagnosticMessageText(messageText, '\n')),
        [],
        'Selective entry types must resolve under native Node and bundler modes'
    );
}

const nativeEsm = path.join(dir, 'native.mjs');
await writeFile(nativeEsm, "export { createSelectivePreset } from '" + addon + "';export { default as common } from '" + addon + "/aura';export { default as button } from '" + addon + "/aura/button';");
const imported = await import(pathToFileURL(nativeEsm).href);
assert.deepEqual(imported.createSelectivePreset(imported.common, imported.button), selected);

const form = [
    "import { createElement as h, useState, useLayoutEffect } from 'react';",
    "import { Button } from '@mantle-ui/react/button';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'export function Scene({onClick,preset}) {',
    ' const [Component,setComponent]=useState(null);',
    ' useLayoutEffect(()=>{window.baseMounted=true;},[]);',
    " return h('div',null,h(Button,{id:'early-button',label:'Theme button'}),",
    " h(MantleProvider,{value:{theme:{preset}}},h(Button,{id:'local-button',label:'Local padding',dt:{root:{paddingX:'{localSpacing}'}}})),",
    " h('button',{id:'load-route',type:'button',onClick:()=>onClick?.().then(C=>setComponent(()=>C))},'Load form route'),",
    ' Component?h(Mounted,{Component}):null);',
    '}',
    'function Mounted({Component}){',
    " useLayoutEffect(()=>{const e=document.getElementById('lazy-number');window.lazyFirstCommit=getComputedStyle(e).getPropertyValue('--mantle-inputnumber-button-width').trim();},[]);",
    " return h(Component,{id:'lazy-number',inputId:'amount-input',value:15,showButtons:true});",
    '}'
].join('\n');

const selectImports = [
    "import { applyPreset,createPresetCss,createSelectivePreset,definePreset } from '@mantle-ui/react/themes/selective';",
    "import Base from '@mantle-ui/react/themes/selective/aura';",
    "import ButtonTokens from '@mantle-ui/react/themes/selective/aura/button';",
    'const first=createSelectivePreset(Base,ButtonTokens);'
].join('\n');
const fullImports = "import { Aura,applyPreset,createPresetCss,definePreset } from '@mantle-ui/react/themes';const first=Aura;";
const customize = "const customize=preset=>definePreset(preset,{extend:{demoSpacing:'28px',localSpacing:'38px'},components:{button:{root:{paddingX:'{demoSpacing}'}}}});const preset=customize(first);";
const moduleSource = (imports, dynamically) =>
    form +
    '\n' +
    imports +
    '\n' +
    customize +
    '\n' +
    [
        "import { hydrateRoot } from 'react-dom/client';",
        'applyPreset(preset);',
        'let onClick;',
        dynamically
            ? "onClick=async()=>{const [{ InputNumber },{default: Tokens}]=await Promise.all([import('@mantle-ui/react/inputnumber'),import('@mantle-ui/react/themes/selective/aura/inputnumber')]);applyPreset(customize(createSelectivePreset(Base,ButtonTokens,Tokens)));return InputNumber;};"
            : "onClick=async()=> (await import('@mantle-ui/react/inputnumber')).InputNumber;",
        'window.recoverable=[];',
        "hydrateRoot(document.getElementById('app'),h(Scene,{onClick,preset}),{onRecoverableError:e=>window.recoverable.push(e.message)});"
    ].join('\n');

const ssrEntry = path.join(dir, 'server.mjs');
await writeFile(ssrEntry, form + '\n' + selectImports + '\n' + customize + '\n' + "import {renderToString} from 'react-dom/server'; export const css = createPresetCss(preset); export const markup=renderToString(h(Scene,{preset}));");
const config = { root: consumer, configFile: false, logLevel: 'error' };
await build({ ...config, build: { ssr: ssrEntry, outDir: path.join(dir, 'ssr'), rollupOptions: { output: { entryFileNames: 'entry.mjs', codeSplitting: false } } } });
const ssr = await import(pathToFileURL(path.join(dir, 'ssr/entry.mjs')).href);
assert.ok(ssr.markup.includes('early-button'));
assert.match(ssr.css, /--mantle-button-root-padding-x:\s*28px;/);
assert.doesNotMatch(ssr.css, /--mantle-datatable-[\w-]+\s*:/);

const bundled = {};
for (const [mode, imports, dynamically] of [
    ['selected', selectImports, true],
    ['full', fullImports, false]
]) {
    const entry = path.join(dir, mode + '.mjs');
    await writeFile(entry, moduleSource(imports, dynamically));
    const { output } = await build({ ...config, build: { write: false, rollupOptions: { input: entry } } });
    const chunks = output.filter((item) => item.type === 'chunk');
    const initial = new Set([chunks.find((c) => c.isEntry).fileName]);
    for (const file of initial) for (const imported of chunks.find((c) => c.fileName === file).imports) initial.add(imported);
    const files = Object.fromEntries(chunks.map((c) => [c.fileName, c]));
    const allInitialModules = [...initial].flatMap((file) => Object.keys(files[file].modules));
    const measure = (files) => ({ bytes: files.reduce((n, f) => n + Buffer.byteLength(f.code), 0), gzip: files.reduce((n, f) => n + gzipSync(f.code).length, 0) });
    bundled[mode] = { files, entry: chunks.find((c) => c.isEntry).fileName, initial: measure([...initial].map((name) => files[name])), lazy: measure(chunks.filter((c) => !initial.has(c.fileName))), allInitialModules };
}
assert.ok(!bundled.selected.allInitialModules.some((file) => /[\\/]themes[\\/]themes\.esm\.js$/.test(file)), 'The browser initial graph has no bundled full Aura entry');
assert.ok(bundled.selected.initial.gzip < bundled.full.initial.gzip, 'Selected tokens reduce initial browser JS relative to the full runtime theme');

const candidates = browserEngine === 'chromium' ? [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'] : [process.env.MANTLE_TEST_BROWSER, browserType.executablePath()];
const browserPath = candidates.find((candidate) => candidate && existsSync(candidate));
assert.ok(browserPath, 'No compatible ' + browserEngine + ' browser');
const report = [];
const missing = [];
const server = createServer((request, response) => {
    const u = new URL(request.url, 'http://127.0.0.1');
    if (u.pathname === '/')
        return response
            .writeHead(200, { 'content-type': 'text/html;charset=utf-8' })
            .end(
                '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style id="mantle-theme" data-mantle-theme="mantle-theme">' +
                    ssr.css +
                    '</style>' +
                    '<main id="app">' +
                    ssr.markup +
                    '</main><script>window.earlyNode=document.querySelector("#early-button");window.firstPaint=getComputedStyle(window.earlyNode).paddingInlineStart;window.lazyAbsent=!getComputedStyle(window.earlyNode).getPropertyValue("--mantle-inputnumber-button-width").trim();</script>' +
                    '<script type="module" src="/' +
                    bundled.selected.entry +
                    '"></script>'
            );
    if (u.pathname === '/favicon.ico') return response.writeHead(204).end();
    const f = bundled.selected.files[u.pathname.slice(1)];
    if (f) return response.writeHead(200, { 'content-type': 'text/javascript' }).end(f.code);
    missing.push(u.pathname);
    response.writeHead(404).end();
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await browserType.launch({ executablePath: browserPath, args: browserEngine === 'chromium' ? ['--disable-background-networking'] : [] });
try {
    for (const scheme of ['light', 'dark']) {
        const page = await browser.newPage({ colorScheme: scheme });
        try {
            const errors = [];
            page.on('pageerror', (e) => errors.push(e.message));
            page.on('console', (m) => {
                if (['warning', 'error'].includes(m.type())) errors.push(m.text());
            });
            await page.goto('http://127.0.0.1:' + server.address().port);
            await page.waitForFunction(() => window.baseMounted);
            await page.waitForFunction(() => getComputedStyle(document.getElementById('local-button')).paddingInlineStart === '38px');
            const first = await page.evaluate(() => ({ padding: window.firstPaint, lazyAbsent: window.lazyAbsent, existing: window.earlyNode === document.getElementById('early-button') }));
            assert.deepEqual(first, { padding: '28px', lazyAbsent: true, existing: true });
            await page.locator('#load-route').click();
            await page.waitForFunction(() => window.lazyFirstCommit);
            const last = await page.evaluate(() => ({ amount: window.lazyFirstCommit, button: getComputedStyle(document.getElementById('early-button')).paddingInlineStart, recoverable: window.recoverable }));
            assert.ok(last.amount);
            assert.equal(last.button, '28px');
            assert.deepEqual(last.recoverable, []);
            assert.deepEqual(errors, []);
            assert.deepEqual(missing, []);
            report.push({ scheme, first, last, scopedDt: await page.locator('#local-button').evaluate((node) => getComputedStyle(node).paddingInlineStart) });
        } finally {
            await page.close();
        }
    }
} finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
}
const result = { browserEngine, cases: report, bundles: Object.fromEntries(Object.entries(bundled).map(([m, x]) => [m, { initial: x.initial, lazy: x.lazy }])) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
