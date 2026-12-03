import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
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
const Chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(Chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');
const { createElement: h } = requireFromPackage('react');
const { renderToString } = requireFromPackage('react-dom/server');
const { Button } = requireFromPackage('@mantle-ui/react/button');
const { Aura, createPresetCss } = requireFromPackage('@mantle-ui/react/themes');
const ssrContent = renderToString(h(Button, { id: 'ssr-button', label: 'Server button' }));
const options = { prefix: 'pilot', darkModeSelector: '.pilot-dark', cssLayer: false };
const ssrCss = createPresetCss(Aura, options);
const staticCss = await readFile(path.join(packageRoot, 'resources/themes/aura-light-emerald/theme.css'));
const tmp = await mkdtemp(path.join(process.cwd(), 'optional-appearance-browser-'));

const styledFixture = String.raw`
import { createElement as h, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@mantle-ui/react/button';
import { MantleProvider } from '@mantle-ui/react/api';
import { Aura, applyPreset, definePreset, removePreset } from '@mantle-ui/react/themes';
const root = createRoot(document.querySelector('#app'));
const options = { prefix: 'pilot', darkModeSelector: '.pilot-dark', cssLayer: false };
function check(value, message) { if (!value) throw new Error(message); }
const color = (element) => getComputedStyle(element).backgroundColor;
const painted = (element, variable) => {
    if (!element) return false;
    const token = getComputedStyle(element).getPropertyValue(variable).trim();
    if (!token) return false;
    const probe = document.createElement('span');
    probe.style.backgroundColor = token;
    document.body.append(probe);
    const expected = color(probe);
    probe.remove();
    return color(element) === expected;
};
(async () => {
    check(painted(document.querySelector('#ssr-button'), '--pilot-button-root-background'), 'server-rendered button must be painted before app render');
    // No provider and no SSR styles left when checking imperative applyPreset.
    document.querySelector('#ssr-css').remove();
    check(applyPreset(Aura, options) === Aura, 'applyPreset must return the preset synchronously');
    check(document.querySelector('style[data-mantle-theme]')?.textContent.includes('--pilot-primary-color'), 'custom prefix should be in the theme sheet synchronously');
    const { OverlayPanel } = await import('@mantle-ui/react/overlaypanel');
    const panel = createRef();
    flushSync(() => root.render(h('div', null, h(Button, { id: 'open', label: 'Open', onClick: (e) => panel.current.show(e) }), h(OverlayPanel, { ref: panel, id: 'pilot-panel' }, 'A lazy overlay'))));
    flushSync(() => document.querySelector('#open').click());
    check(painted(document.querySelector('#pilot-panel'), '--pilot-overlaypanel-root-background'), 'late overlay must be painted by the pre-existing imperative theme');
    check(!document.querySelector('#app').contains(document.querySelector('#pilot-panel')), 'overlay must mount through a portal');
    removePreset();
    const themed = (prefix, preset = Aura) => h(MantleProvider, { themeMode: 'controlled', value: { theme: { preset, options: { ...options, prefix } } } }, h(Button, { id: 'controlled', label: 'Controlled' }));
    flushSync(() => root.render(themed('pilot')));
    const firstColor = color(document.querySelector('#controlled'));
    check(painted(document.querySelector('#controlled'), '--pilot-button-root-background'), 'provider preset must paint button after render');
    const noTransition = document.createElement('style');
    noTransition.textContent = '.p-button { transition: none !important }';
    document.head.append(noTransition);
    document.documentElement.classList.add('pilot-dark');
    const Brand = definePreset(Aura, { semantic: { colorScheme: { light: { primary: { color: '#123456' } }, dark: { primary: { color: '#123456' } } } } });
    flushSync(() => root.render(themed('brand', Brand)));
    await new Promise((resolve) => setTimeout(resolve, 300));
    check(document.querySelector('style[data-mantle-theme]')?.textContent.includes('--brand-primary-color'), 'switching provider options should regenerate variables');
    const changed = document.querySelector('#controlled');
    check(painted(changed, '--brand-button-root-background') && color(changed) === 'rgb(18, 52, 86)' && color(changed) !== firstColor, 'provider switch: expected rgb(18, 52, 86), got ' + color(changed) + ', token ' + getComputedStyle(changed).getPropertyValue('--brand-button-root-background'));
    document.body.dataset.result = 'passed';
})().catch((error) => { document.body.dataset.result = error.message; });
`;

const unthemedFixture = String.raw`
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@mantle-ui/react/button';
import { MantleProvider } from '@mantle-ui/react/api';
function check(value, message) { if (!value) throw new Error(message); }
const color = (element) => getComputedStyle(element).backgroundColor;
(async () => {
    const firstColor = color(document.querySelector('#ssr-button'));
    check(!['transparent', 'rgba(0, 0, 0, 0)'].includes(firstColor), 'static stylesheet must paint before app render');
    const root = createRoot(document.querySelector('#app'));
    flushSync(() => root.render(h(MantleProvider, null, h(Button, { id: 'client-button', label: 'Client button' }))));
    check(color(document.querySelector('#client-button')) === firstColor, 'static stylesheet must retain color after client render');
    check(document.querySelectorAll('style[data-mantle-theme]').length === 0, 'no runtime theme stylesheet may be inserted');
    const { OverlayPanel } = await import('@mantle-ui/react/overlaypanel');
    check(typeof OverlayPanel === 'object', 'lazy overlay export should remain available');
    document.body.dataset.result = 'passed';
})().catch((error) => { document.body.dataset.result = error.message; });
`;

const rejectedFixture = String.raw`
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@mantle-ui/react/button';
import { MantleProvider } from '@mantle-ui/react/api';
import { Aura, applyPreset, Theme } from '@mantle-ui/react/themes';
const match = /Mantle runtime appearance was disabled at build time/;
try { applyPreset(Aura); }
catch (error) {
    if (match.test(error.message) && !Theme.preset) {
        const root = createRoot(document.querySelector('#app'), {
            onUncaughtError: (error) => { document.body.dataset.result = match.test(error.message) ? 'passed' : error.message; }
        });
        flushSync(() => root.render(h(MantleProvider, { value: { theme: { preset: Aura } } }, h(Button, { label: 'Unavailable runtime style' }))));
    } else document.body.dataset.result = error.message;
}
`;

const runBrowser = (url, profile) =>
    new Promise((resolve, reject) => {
        const executable = spawn(Chrome, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--dump-dom', '--virtual-time-budget=10000', '--user-data-dir=' + profile, url], {
            stdio: ['ignore', 'pipe', 'ignore'],
            windowsHide: true
        });
        let result = '';
        const timer = setTimeout(() => {
            executable.kill();
            reject(new Error('Chromium timed out waiting for the local fixture.'));
        }, 30000);
        executable.stdout.on('data', (data) => (result += data));
        executable.on('error', (error) => {
            clearTimeout(timer);
            reject(error);
        });
        executable.on('close', (code) => {
            clearTimeout(timer);
            code === 0 ? resolve(result) : reject(new Error('Chromium exited with ' + code));
        });
    });

try {
    for (const [mode, source, disabled] of [
        ['runtime', styledFixture, false],
        ['static', unthemedFixture, true],
        ['misconfigured', rejectedFixture, true]
    ]) {
        const entry = path.join(tmp, mode + '.mjs');
        await writeFile(entry, source);
        const { output } = await build({
            configFile: false,
            root: tmp,
            logLevel: 'error',
            define: disabled ? { __MANTLE_UI_RUNTIME_APPEARANCE__: 'false' } : {},
            resolve: { alias: [{ find: '@mantle-ui/react', replacement: packageRoot }] },
            build: { write: false, rollupOptions: { input: entry } }
        });
        const chunks = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
        const initialScript = output.find((item) => item.isEntry).fileName;
        const server = createServer((request, response) => {
            if (request.url === '/') {
                const css = mode === 'runtime' ? '<style id="ssr-css">' + ssrCss + '</style>' : '<link rel="stylesheet" href="/static.css">';
                response.setHeader('content-type', 'text/html');
                response.end('<!doctype html><html><head>' + css + '</head><body><aside>' + ssrContent + '</aside><div id="app"></div><script type="module" src="/' + initialScript + '"></script></body></html>');
            } else if (request.url === '/static.css') {
                response.setHeader('content-type', 'text/css');
                response.end(staticCss);
            } else if (chunks.has(request.url)) {
                response.setHeader('content-type', 'text/javascript');
                response.end(chunks.get(request.url));
            } else {
                response.writeHead(404).end();
            }
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        try {
            const result = await runBrowser('http://127.0.0.1:' + server.address().port, path.join(tmp, 'chrome-' + mode));
            assert.equal(result.match(/<body data-result="([^"]*)"/)?.[1], 'passed', mode + ' fixture result');
            console.log(mode + ' packaged browser checks passed');
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    }
} finally {
    await rm(tmp, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
}
