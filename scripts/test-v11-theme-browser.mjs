import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = path.resolve(process.argv[2]);
const requireFromPackage = createRequire(path.join(packageRoot, 'package.json'));
const requireFromApp = createRequire(path.join(path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd()), 'package.json'));
const { build } = await import(pathToFileURL(requireFromApp.resolve('vite')).href);
const { chromium } = requireFromApp('playwright-core');
const Chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(Chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');
const { createElement: h } = requireFromPackage('react');
const { renderToString } = requireFromPackage('react-dom/server');
const { Button } = requireFromPackage(path.join(packageRoot, 'button'));
const ssrContent = renderToString(h(Button, { id: 'ssr-button', label: 'Server button' }));
const stylesheets = new Map(await Promise.all(['aura', 'aura-button-dialog', 'components', 'lara-light-blue', 'lara-light-blue.fonts'].map(async (name) => ['/' + name + '.css', await readFile(path.join(packageRoot, 'themes', name + '.css'))])));
const temp = await mkdtemp(path.join(path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd()), 'v11-theme-browser-'));

const fixture = String.raw`
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@mantle-ui/react';
import { MantleProvider } from '@mantle-ui/react/api';
RUNTIME_IMPORT
const check = (condition, message) => { if (!condition) throw new Error(message); };
const color = (element) => getComputedStyle(element).backgroundColor;
const wait = (ms = 50) => new Promise(resolve => setTimeout(resolve, ms));
const opaque = (value) => !!value && !['transparent', 'rgba(0, 0, 0, 0)'].includes(value);
const rootContainer = document.querySelector('#app');
const root = createRoot(rootContainer);
(async () => {
    const first = document.body.dataset.firstPaint;
    INITIALIZE
    const { Dialog } = await import('@mantle-ui/react/dialog');
    const render = (theme) => flushSync(() => root.render(h(MantleProvider, { themeMode: 'controlled', value: { cssTransition: false, theme } },
        h(Button, { id: 'fixture-button', label: 'Client button' }),
        h(Dialog, { visible: true, onHide() {}, header: 'Lazy Dialog', modal: true, focusOnShow: false }, 'Portaled content'))));
    render(INITIAL_THEME);
    for (let retry = 0; retry < 20 && !document.querySelector('[role=dialog]'); retry++) await wait();
    const dialog = document.querySelector('[role=dialog]');
    const button = document.querySelector('#fixture-button');
    check(dialog && !rootContainer.contains(dialog), 'Dialog must render into a portal outside the React root');
    check(opaque(color(dialog)) && opaque(color(button)), 'Dialog and Button must have visibly painted backgrounds');
    button.focus();
    check(document.activeElement === button && button.matches(':focus-visible'), 'Button must be keyboard-focusable');
    const style = getComputedStyle(button);
    check(style.outlineStyle !== 'none' || style.boxShadow !== 'none', 'Button keyboard focus must be visible');
    document.body.dataset.buttonColor = color(button);
    document.body.dataset.dialogColor = color(dialog);
    ASSERT_MODE
    document.body.dataset.result = 'passed';
})().catch((error) => { document.body.dataset.result = error.message; });
`;

const staticFixture = fixture
    .replace('RUNTIME_IMPORT', '')
    .replace('INITIALIZE', "check(opaque(first), 'SSR Button must be painted before app script');")
    .replace('INITIAL_THEME', 'undefined')
    .replace('ASSERT_MODE', "check(color(button) === first, 'Client paint must match SSR paint'); check(!document.querySelector('style[data-mantle-theme]'), 'Unexpected runtime theme stylesheet');");
const runtimeFixture = fixture
    .replace('RUNTIME_IMPORT', "import { Aura, definePreset } from '@mantle-ui/react/themes';")
    .replace('INITIALIZE', "const options = { darkModeSelector: '.pilot-dark' };")
    .replace('INITIAL_THEME', '{ preset: Aura, options }')
    .replace(
        'ASSERT_MODE',
        "const before = color(button); const dialogBefore = color(dialog); document.body.classList.add('pilot-dark'); await wait(200); check(dialogBefore !== color(dialog), 'Dark mode must update portaled Dialog'); const Brand = definePreset(Aura, {components:{button:{root:{background:'#aa2244'}}}}); const dark = color(button); render({preset:Brand,options}); await wait(200); check(before !== 'transparent' && color(button) !== dark, 'Switching preset must update Button');"
    );

const legacyRuntimeFixture = fixture
    .replace('RUNTIME_IMPORT', "import { LaraLightBlue } from '@mantle-ui/react/themes/lara-light-blue';")
    .replace('INITIALIZE', '')
    .replace('INITIAL_THEME', '{ preset: LaraLightBlue }')
    .replace('ASSERT_MODE', "check(!!document.querySelector('style[data-mantle-theme]'), 'Named entry must opt into runtime theming');");

const runBrowser = async (browser, url, dark) => {
    const page = await browser.newPage({ colorScheme: dark ? 'dark' : 'light' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
        await page.goto(url);
        await page.waitForFunction(() => document.body.dataset.result);
        const result = await page.evaluate(() => ({ ...document.body.dataset }));
        assert.equal(result.result, 'passed', JSON.stringify({ result, errors }));
        return result;
    } catch (error) {
        if (errors.length) throw new Error(errors.join('\n'), { cause: error });
        throw error;
    } finally {
        await page.close();
    }
};

const browser = await chromium.launch({ executablePath: Chrome, headless: true });

try {
    const measurements = {};
    for (const [mode, source] of Object.entries({ static: staticFixture, subset: staticFixture, runtime: runtimeFixture, 'legacy-static': staticFixture, 'legacy-runtime': legacyRuntimeFixture })) {
        const entry = path.join(temp, mode + '.mjs');
        await writeFile(entry, source);
        const { output } = await build({
            configFile: false,
            root: temp,
            logLevel: 'error',
            resolve: { dedupe: ['react', 'react-dom'], alias: [{ find: '@mantle-ui/react', replacement: packageRoot }] },
            build: { write: false, rollupOptions: { input: entry } }
        });
        const chunks = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
        const initialScript = output.find((item) => item.isEntry).fileName;
        const server = createServer(async (request, response) => {
            if (request.url === '/') {
                const style = { static: 'aura', subset: 'aura-button-dialog', 'legacy-static': 'lara-light-blue' }[mode];
                const css = style ? '<link rel="stylesheet" href="/' + style + '.css">' : '';
                response.setHeader('content-type', 'text/html');
                response.end(
                    '<!doctype html><html><head>' +
                        css +
                        '</head><body><aside>' +
                        ssrContent +
                        '</aside><div id="app"></div><script>document.body.dataset.firstPaint=getComputedStyle(document.querySelector("#ssr-button")).backgroundColor</script><script type="module" src="/' +
                        initialScript +
                        '"></script></body></html>'
                );
            } else if (stylesheets.has(request.url)) {
                response.setHeader('content-type', 'text/css');
                response.end(stylesheets.get(request.url));
            } else if (/^\/resources\/themes\/[a-z0-9-]+\/fonts\/[\w.\-]+\.woff2?$/i.test(request.url)) {
                try {
                    const data = await readFile(path.join(packageRoot, request.url.slice(1)));
                    response.setHeader('content-type', 'font/woff2');
                    response.end(data);
                } catch {
                    response.writeHead(404).end();
                }
            } else if (chunks.has(request.url)) {
                response.setHeader('content-type', 'text/javascript');
                response.end(chunks.get(request.url));
            } else {
                response.writeHead(404).end();
            }
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        try {
            for (const dark of mode.includes('runtime') ? [false] : [false, true]) {
                const label = dark ? mode + '-dark' : mode;
                const result = await runBrowser(browser, 'http://127.0.0.1:' + server.address().port, dark);
                measurements[label] = result;
                console.log(label + ' packaged browser checks passed');
            }
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    }
    assert.notEqual(measurements.static.firstPaint, measurements['static-dark'].firstPaint, 'Light and dark must have distinct first-paint colors');
    assert.equal(measurements.static.firstPaint, measurements.subset.firstPaint);
    assert.equal(measurements['static-dark'].firstPaint, measurements['subset-dark'].firstPaint);
    assert.equal(measurements['legacy-static'].firstPaint, measurements['legacy-static-dark'].firstPaint, 'Fixed legacy light theme must remain light');
    assert.equal(measurements['legacy-static'].buttonColor, measurements['legacy-runtime'].buttonColor);
    assert.equal(measurements['legacy-static'].dialogColor, measurements['legacy-runtime'].dialogColor);
} finally {
    await browser.close();
    await rm(temp, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
}
