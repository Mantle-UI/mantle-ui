import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Run against a consumer with the packaged release candidate installed, not the source tree:
// node scripts/test-v11-packed-lazy-union.mjs <consumer>
assert.ok(process.argv[2], 'Pass the directory of a consumer with the packed Mantle package installed');
const consumer = path.resolve(process.argv[2]);
const fromConsumer = createRequire(path.join(consumer, 'package.json'));
const { build } = await import(pathToFileURL(fromConsumer.resolve('vite')).href);
const browserEngine = process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium';
const browserHarness = process.env.MANTLE_TEST_PLAYWRIGHT_FROM || consumer;
const fromBrowserHarness = createRequire(path.join(path.resolve(browserHarness), 'package.json'));
const browserType = fromBrowserHarness('playwright-core')[browserEngine];

assert.ok(['chromium', 'firefox', 'webkit'].includes(browserEngine));

const browserPath = [process.env.MANTLE_TEST_BROWSER, browserType.executablePath(), ...(browserEngine === 'chromium' ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'] : [])].find(
    (candidate) => candidate && existsSync(candidate)
);

assert.ok(browserPath, 'No compatible installed ' + browserEngine + ' browser');

const entryDir = await mkdtemp(path.join(consumer, 'selective-lazy-union-'));
const entry = path.join(entryDir, 'main.mjs');

await writeFile(
    entry,
    `import { createElement as h, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { applyPreset, assertSelectivePreset, createSelectivePreset, definePreset } from '@mantle-ui/react/themes/selective';
import auraCommon from '@mantle-ui/react/themes/selective/aura';
import auraButton from '@mantle-ui/react/themes/selective/aura/button';

const themes = {
    aura: {
        common: () => Promise.resolve([auraCommon, auraButton]),
        input: () => import('@mantle-ui/react/themes/selective/aura/inputnumber'),
        dialog: () => import('@mantle-ui/react/themes/selective/aura/dialog')
    },
    lara: {
        common: async () => {
            const [common, button] = await Promise.all([
                import('@mantle-ui/react/themes/selective/lara-dark-cyan'),
                import('@mantle-ui/react/themes/selective/lara-dark-cyan/button')
            ]);
            return [common.default, button.default];
        },
        input: () => import('@mantle-ui/react/themes/selective/lara-dark-cyan/inputnumber'),
        dialog: () => import('@mantle-ui/react/themes/selective/lara-dark-cyan/dialog')
    }
};
const widgets = {
    input: async () => (await import('@mantle-ui/react/inputnumber')).InputNumber,
    dialog: async () => (await import('@mantle-ui/react/dialog')).Dialog
};
const overrides = { components: { button: { root: { borderRadius: '19px' } } } };
const customize = (preset) => assertSelectivePreset(definePreset(preset, overrides));

function createSelection(theme, base) {
    return { theme, base, fragments: new Map() };
}

function applySelection(selection) {
    applyPreset(customize(createSelectivePreset(...selection.base, ...selection.fragments.values())));
}

function measureDialog() {
    const header = document.querySelector('.p-dialog-header');
    const mask = document.querySelector('.p-dialog-mask');
    return header && mask ? {
        padding: getComputedStyle(header).paddingTop,
        maskToken: getComputedStyle(mask).getPropertyValue('--mantle-dialog-mask-background').trim()
    } : null;
}

function InputRoute({ Component }) {
    useLayoutEffect(() => {
        const input = document.getElementById('lazy-number');
        window.fixture.first.input = getComputedStyle(input).getPropertyValue('--mantle-inputnumber-button-width').trim();
    }, []);
    return h(Component, { id: 'lazy-number', inputId: 'amount-input', value: 15, showButtons: true });
}

function DialogRoute({ Component }) {
    useLayoutEffect(() => {
        // Dialog mounts its portal after this component's layout effect.
        const capture = () => {
            const appearance = measureDialog();
            if (appearance) {
                window.fixture.first.dialog = appearance;
                return true;
            }
            return false;
        };
        if (capture()) {
            return;
        }
        const observer = new MutationObserver(() => {
            if (capture()) {
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);
    return h(Component, { modal: true, visible: true, header: 'Lazy dialog', onHide: () => {} }, 'Dialog content');
}

function Scene() {
    const [theme, setTheme] = useState('aura');
    const [views, setViews] = useState({});
    const [selection] = useState(() => ({ current: createSelection('aura', [auraCommon, auraButton]) }));
    const [desiredRoutes] = useState(() => new Set());
    useLayoutEffect(() => {
        applySelection(selection.current);
        window.fixture = {
            first: {},
            gates: new Map(),
            settled: [],
            measureDialog,
            release(key) {
                this.gates.get(key)();
            }
        };
    }, []);

    async function requestRoute(owner, route) {
        const key = owner.theme + ':' + route;
        const fixture = window.fixture;
        const gate = new Promise((resolve) => fixture.gates.set(key, resolve));
        const [Component, { default: fragment }] = await Promise.all([widgets[route](), themes[owner.theme][route](), gate]);
        if (owner !== selection.current) {
            fixture.settled.push({ key, discarded: true });
            return;
        }

        // The pack deduplicates common Button defaults from InputNumber's generated fragment.
        // Include that authored dependency using the pack's own data to test overlapping merges.
        const dependencies = route === 'input' ? { components: { button: owner.base[0].components.button } } : {};
        owner.fragments.set(route, definePreset(fragment, dependencies));
        applySelection(owner);
        setViews((previous) => ({ ...previous, [route]: Component }));
        fixture.settled.push({ key, discarded: false });
    }

    function startRoute(route) {
        desiredRoutes.add(route);
        return requestRoute(selection.current, route);
    }

    async function switchToLara() {
        // Replace the identity before awaiting the selected preset's assets.
        const owner = createSelection('lara');
        selection.current = owner;
        const base = await themes.lara.common();
        if (owner !== selection.current) {
            return;
        }
        owner.base = base;
        applySelection(owner);
        setTheme('lara');
        for (const route of desiredRoutes) {
            void requestRoute(owner, route);
        }
    }

    async function showFullLara() {
        const [{ default: full }, Component] = await Promise.all([import('@mantle-ui/react/themes/lara-dark-cyan'), widgets.dialog()]);
        applyPreset(customize(full));
        setTheme('full-lara');
        setViews({ dialog: Component });
    }

    return h(MantleProvider, { value: { cssTransition: false } },
        h(Button, { id: 'early-button', label: 'Theme button' }),
        h('output', { id: 'theme' }, theme),
        h('button', { id: 'load-both', onClick: () => { void startRoute('input'); void startRoute('dialog'); } }, 'Start both routes'),
        h('button', { id: 'load-dialog', onClick: () => void startRoute('dialog') }, 'Start Dialog'),
        h('button', { id: 'switch-lara', onClick: () => void switchToLara() }, 'Switch to Lara'),
        h('button', { id: 'full-lara', onClick: () => void showFullLara() }, 'Full Lara control'),
        views.input ? h(InputRoute, { Component: views.input }) : null,
        views.dialog ? h(DialogRoute, { Component: views.dialog }) : null
    );
}
createRoot(document.getElementById('app')).render(h(Scene));
`
);

const { output } = await build({ root: consumer, configFile: false, logLevel: 'error', build: { write: false, rollupOptions: { input: entry } } });
const assets = new Map(output.map((asset) => ['/' + asset.fileName, { content: asset.type === 'chunk' ? asset.code : asset.source, mime: asset.fileName.endsWith('.css') ? 'text/css' : 'text/javascript' }]));
const script = output.find((asset) => asset.type === 'chunk' && asset.isEntry).fileName;

const server = createServer((request, response) => {
    if (request.url === '/') {
        response.writeHead(200, { 'content-type': 'text/html;charset=utf-8' }).end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><main id="app"></main><script type="module" src="/' + script + '"></script>');
        return;
    }

    const asset = assets.get(request.url);
    if (asset) {
        response.writeHead(200, { 'content-type': asset.mime }).end(asset.content);
    } else {
        response.writeHead(404).end();
    }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

let browser;
const report = [];

async function runCase(scheme, test) {
    const page = await browser.newPage({ colorScheme: scheme });
    page.setDefaultTimeout(15000);
    const faults = [];
    page.on('pageerror', (error) => faults.push(error.message));
    page.on('response', (response) => {
        if (response.status() >= 400) {
            faults.push(response.status() + ' ' + response.url());
        }
    });
    try {
        await page.goto('http://127.0.0.1:' + server.address().port);
        await page.waitForFunction(() => window.fixture && getComputedStyle(document.getElementById('early-button')).borderRadius === '19px');
        const result = await test(page);
        assert.deepEqual(faults, []);
        return result;
    } catch (error) {
        const detail = await page.evaluate(() => ({
            text: document.body.innerText,
            earlyStyle: document.getElementById('early-button') ? getComputedStyle(document.getElementById('early-button')).borderRadius : null,
            first: window.fixture?.first,
            settled: window.fixture?.settled,
            gates: window.fixture ? [...window.fixture.gates.keys()] : null
        }));
        throw new Error(JSON.stringify({ scheme, faults, detail }), { cause: error });
    } finally {
        await page.close();
    }
}

async function release(page, key, discarded = false) {
    await page.waitForFunction((requested) => window.fixture.gates.has(requested), key);
    await page.evaluate((requested) => window.fixture.release(requested), key);
    await page.waitForFunction((requested) => window.fixture.settled.some(({ key }) => key === requested), key);
    assert.deepEqual(await page.evaluate((requested) => window.fixture.settled.find(({ key }) => key === requested), key), { key, discarded });
}

const readRadius = (page) => page.locator('#early-button').evaluate((node) => getComputedStyle(node).borderRadius);
const readInput = (page) => page.locator('#lazy-number').evaluate((node) => getComputedStyle(node).getPropertyValue('--mantle-inputnumber-button-width').trim());
const readDialog = (page) => page.evaluate(() => window.fixture.measureDialog());
const readFirst = (page, route) => page.evaluate((name) => window.fixture.first[name], route);

async function checkMounted(page, route) {
    await page.waitForFunction((name) => Boolean(window.fixture.first[name]), route);
    if (route === 'input') {
        await page.locator('#amount-input').waitFor({ state: 'visible' });
        const width = await readInput(page);
        assert.equal(width, '3rem');
        assert.equal(await readFirst(page, route), width);
        return width;
    }

    await page.getByRole('dialog').waitFor({ state: 'visible' });
    const appearance = await readDialog(page);
    assert.ok(appearance.padding && appearance.maskToken, 'The mounted dialog must inherit its own preset tokens');
    assert.deepEqual(await readFirst(page, route), appearance);
    return appearance;
}

try {
    browser = await browserType.launch({ executablePath: browserPath, args: browserEngine === 'chromium' ? ['--disable-background-networking'] : [] });
    for (const scheme of ['light', 'dark']) {
        for (const order of [
            ['input', 'dialog'],
            ['dialog', 'input']
        ]) {
            await runCase(scheme, async (page) => {
                await page.locator('#load-both').click();
                await page.waitForFunction(() => window.fixture.gates.size === 2);
                assert.equal(await page.locator('#amount-input').count(), 0);
                assert.equal(await page.getByRole('dialog').count(), 0);

                await release(page, 'aura:' + order[0]);
                const first = await checkMounted(page, order[0]);
                assert.equal(await readRadius(page), '19px');

                await release(page, 'aura:' + order[1]);
                const second = await checkMounted(page, order[1]);
                assert.deepEqual(await checkMounted(page, order[0]), first, 'The first route must keep its tokens after the second route commits');
                assert.equal(await readRadius(page), '19px');
                report.push({ scheme, order, first, second, buttonRadius: '19px' });
            });
        }

        const expected = await runCase(scheme, async (page) => {
            await page.locator('#full-lara').click();
            return checkMounted(page, 'dialog');
        });

        for (const staleOrder of ['before-lara', 'after-lara']) {
            await runCase(scheme, async (page) => {
                await page.locator('#load-dialog').click();
                await page.waitForFunction(() => window.fixture.gates.has('aura:dialog'));
                await page.locator('#switch-lara').click();
                await page.waitForFunction(() => document.getElementById('theme').textContent === 'lara');

                if (staleOrder === 'before-lara') {
                    await release(page, 'aura:dialog', true);
                    assert.equal(await page.getByRole('dialog').count(), 0, 'The stale Aura request must not mount the current route');
                }

                await release(page, 'lara:dialog');
                assert.deepEqual(await checkMounted(page, 'dialog'), expected);

                if (staleOrder === 'after-lara') {
                    await release(page, 'aura:dialog', true);
                }

                const actual = await checkMounted(page, 'dialog');
                assert.deepEqual(actual, expected);
                assert.equal(await page.getByRole('dialog').count(), 1);
                assert.equal(await readRadius(page), '19px');
                report.push({ scheme, staleOrder, actual, fullLara: expected, buttonRadius: '19px' });
            });
        }
    }
} finally {
    await browser?.close();
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
}

console.log(JSON.stringify({ browserEngine, cases: report }));
