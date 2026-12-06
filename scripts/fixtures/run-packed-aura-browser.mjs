import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Test an extracted npm archive as a consumer does, in both styled delivery modes.
// Bind to loopback because fixtures deliberately use no remote resources.
export async function runPackedAuraBrowser({ fixture, verify, name, presetNames, modes = ['static', 'runtime'], extraCss = [], pageOptions = {}, useInstalledPackage = false, v10CssPath = 'resources/themes/aura-light-emerald/theme.css' }) {
    const packageRoot = path.resolve(process.argv[2]);
    const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
    if (useInstalledPackage) assert.equal(packageRoot, path.join(appRoot, 'node_modules', '@mantle-ui', 'react'));
    const load = createRequire(path.join(appRoot, 'package.json'));
    const engine = process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium';
    assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'MANTLE_TEST_BROWSER_ENGINE accepts chromium, firefox, or webkit.');
    const browserModules = process.env.MANTLE_TEST_PLAYWRIGHT_FROM ? createRequire(path.join(path.resolve(process.env.MANTLE_TEST_PLAYWRIGHT_FROM), 'package.json')) : load;
    const browserType = browserModules('playwright-core')[engine];
    const { build } = await import(pathToFileURL(load.resolve('vite')).href);
    const candidates =
        engine === 'chromium'
            ? [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium']
            : [process.env.MANTLE_TEST_BROWSER, browserType.executablePath()];
    const executablePath = candidates.find((file) => file && existsSync(file));
    assert.ok(executablePath, 'Install the Playwright browser or set MANTLE_TEST_BROWSER to a compatible ' + engine + ' executable.');
    const temp = await mkdtemp(path.join(appRoot, 'mantle-v11-' + name + '-'));
    const browser = await browserType.launch({ executablePath, args: engine === 'chromium' ? ['--disable-background-networking'] : [] });
    const report = [];
    const v10Static = process.env.MANTLE_TEST_V10_STATIC === '1';
    const themes = presetNames ?? (process.env.MANTLE_TEST_THEMES || 'aura').split(',').map((name) => name.trim());
    assert.ok(
        themes.every((name) => /^[a-z0-9-]+$/.test(name)),
        'MANTLE_TEST_THEMES accepts comma-separated preset names.'
    );

    try {
        for (const [theme, mode] of themes.flatMap((theme) => (v10Static ? ['v10-static'] : modes).map((mode) => [theme, mode]))) {
            const runtime = mode === 'runtime';
            const entry = path.join(temp, theme + '-' + mode + '.mjs');
            const importPreset =
                theme === 'aura'
                    ? "import { Aura as SelectedPreset } from '@mantle-ui/react/themes';"
                    : "import * as Preset from '@mantle-ui/react/themes/" +
                      theme +
                      "'; const SelectedPreset = Object.values(Preset).find((preset) => preset?.semantic && preset?.components); if (!SelectedPreset) throw new Error('Missing named Mantle theme preset.');";
            const source = fixture.replace('IMPORT_PRESET', runtime ? importPreset : '').replace('PRESET,', (runtime ? '{ preset: SelectedPreset }' : 'undefined') + ',');
            await writeFile(entry, source);
            const { output } = await build({
                root: temp,
                configFile: false,
                logLevel: 'error',
                resolve: { alias: useInstalledPackage ? [] : [{ find: '@mantle-ui/react', replacement: packageRoot }], dedupe: ['react', 'react-dom'] },
                build: { write: false, rollupOptions: { input: entry } }
            });
            const files = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
            const entryAsset = output.find((item) => item.isEntry).fileName;
            const stylesheet = new Map(runtime || v10Static ? [] : await Promise.all([theme + '.css', 'components.css', ...extraCss].map(async (file) => ['/' + file, await readFile(path.join(packageRoot, 'themes', file))])));
            if (v10Static) {
                stylesheet.set('/' + theme + '.css', await readFile(path.join(packageRoot, v10CssPath)));
            }
            const companion = theme + '.fonts.css';
            if (existsSync(path.join(packageRoot, 'themes', companion))) {
                stylesheet.set('/' + companion, await readFile(path.join(packageRoot, 'themes', companion)));
            }
            const server = createServer(async (request, response) => {
                if (request.url === '/') {
                    response
                        .writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
                        .end(
                            '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><style>*, *::before, *::after {transition:none!important;}</style>' +
                                (runtime ? (stylesheet.has('/' + companion) ? '<link rel="stylesheet" href="/' + companion + '">' : '') : '<link rel="stylesheet" href="/' + theme + '.css">') +
                                '</head><body><main id="app"></main><script type="module" src="/' +
                                entryAsset +
                                '"></script></body></html>'
                        );
                } else if (stylesheet.has(request.url)) {
                    response.writeHead(200, { 'content-type': 'text/css' }).end(stylesheet.get(request.url));
                } else if (/^\/resources\/themes\/[a-z0-9-]+\/fonts\/[A-Za-z0-9_.-]+\.woff2?$/.test(request.url)) {
                    try {
                        const font = await readFile(path.join(packageRoot, request.url.slice(1)));
                        response.writeHead(200, { 'content-type': 'font/woff2' }).end(font);
                    } catch {
                        if (!response.headersSent) response.writeHead(404);
                        response.end();
                    }
                } else if (files.has(request.url)) {
                    response.writeHead(200, { 'content-type': 'text/javascript' }).end(files.get(request.url));
                } else {
                    response.writeHead(404).end();
                }
            });
            await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
            try {
                const schemes = process.env.MANTLE_TEST_FIXED_SCHEME_ONCE === '1' && theme !== 'aura' ? ['light'] : ['light', 'dark'];
                for (const scheme of schemes) {
                    const page = await browser.newPage({ ...pageOptions, colorScheme: scheme });
                    page.setDefaultTimeout(4000);
                    try {
                        const url = 'http://127.0.0.1:' + server.address().port;
                        const result = { theme, ...(await verify(page, url, mode, scheme, theme)) };
                        if (!v10Static) {
                            await page.waitForFunction((expected) => Boolean(document.querySelector('style[data-mantle-theme]')) === expected, runtime);
                            const active = await page.evaluate((isRuntime) => {
                                const owner = isRuntime ? document.querySelector('[data-mantle-theme-scope]') : document.documentElement;
                                if (owner) {
                                    return Boolean(getComputedStyle(owner).getPropertyValue('--mantle-primary-color').trim());
                                }
                                const sheet = document.querySelector('style[data-mantle-theme]');
                                return sheet?.textContent.includes('--mantle-primary-color:') ?? false;
                            }, runtime);
                            assert.ok(active, 'Expected the selected packed primary theme token.');
                        }
                        report.push(result);
                        console.log(JSON.stringify(result));
                        if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
                    } finally {
                        await page.close();
                    }
                }
            } finally {
                await new Promise((resolve) => server.close(resolve));
            }
        }
        if (process.env.MANTLE_TEST_OUTPUT) {
            await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
        }
        return report;
    } finally {
        await browser.close();
        await rm(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
    }
}
