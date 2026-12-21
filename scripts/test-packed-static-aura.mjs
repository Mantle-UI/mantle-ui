import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

// Use a fixture host with Vite, playwright-core, React, and the packed library
// already installed. No source aliases or Mantle-specific compiler flags.
const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const load = createRequire(path.join(appRoot, 'package.json'));
const { build } = await import(pathToFileURL(load.resolve('vite')).href);
const { chromium } = load('playwright-core');
const React = load('react');
const { renderToString } = load('react-dom/server');
const { Button } = load('@mantle-ui/react/static/aura/button');
const h = React.createElement;
const executablePath = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'].find((name) => name && existsSync(name));

assert.ok(executablePath, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');

const fixture = await fs.mkdtemp(path.join(appRoot, 'mantle-selective-static-'));
const dist = path.join(fixture, 'dist');
const initial = renderToString(h(React.Fragment, null, h(Button, { id: 'open-dialog', label: 'Open calendar' }), h(Button, { id: 'load-table', label: 'Load table' })));
const sources = {
    'index.html':
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><style>:root { --mantle-calendar-panel-border-radius: 29px; --mantle-paginator-root-border-radius: 24px; }</style></head><body><main id="root">' +
        initial +
        '</main><script type="module" src="/main.jsx"></script></body></html>',
    'calendar.jsx': "export { Calendar } from '@mantle-ui/react/static/aura/calendar'; export { Dialog } from '@mantle-ui/react/static/aura/dialog';",
    'main.jsx': [
        "import React, { useEffect, useState } from 'react';",
        "import { hydrateRoot } from 'react-dom/client';",
        "import { Button } from '@mantle-ui/react/static/aura/button';",
        "import { MantleProvider } from '@mantle-ui/react/api';",
        "const rows = [{id:1,name:'Alpha'},{id:2,name:'Beta'},{id:3,name:'Gamma'},{id:4,name:'Delta'},{id:5,name:'Echo'}];",
        "const filters = {name:{operator:'and',constraints:[{value:null,matchMode:'startsWith'}]}};",
        'function App() {',
        '    const [calendar,setCalendar] = useState(null);',
        '    const [table,setTable] = useState(null);',
        '    const [date,setDate] = useState(new Date(2026,3,7));',
        '    const [selection,setSelection] = useState([]);',
        '    useEffect(() => { window.fixtureReady = true; }, []);',
        '    return <MantleProvider value={{cssTransition:false}}>',
        '        <Button id="open-dialog" label="Open calendar" onClick={async () => setCalendar(await import("./calendar.jsx"))} />',
        '        <Button id="load-table" label="Load table" onClick={async () => setTable(await import("@mantle-ui/react/static/aura/datatable"))} />',
        '        {calendar && <calendar.Dialog id="calendar-dialog" header="Calendar" visible={true} modal={false} draggable={false} onHide={() => setCalendar(null)}>',
        '            <calendar.Calendar inputId="calendar-input" value={date} showIcon={true} onChange={(event) => setDate(event.value)} />',
        '        </calendar.Dialog>}',
        '        {table && <table.DataTable id="data-table" value={rows} dataKey="id" rows={2} paginator={true} rowsPerPageOptions={[2,4,5]} paginatorTemplate="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown" selection={selection} onSelectionChange={(event) => setSelection(event.value)} filterDisplay="menu" filters={filters}>',
        '            <table.Column selectionMode="multiple" />',
        '            <table.Column field="name" header="Name" filter={true} sortable={true} />',
        '        </table.DataTable>}',
        '    </MantleProvider>;',
        '}',
        'hydrateRoot(document.getElementById("root"), <App />);'
    ].join('\n')
};

let server;
let browser;

try {
    for (const [file, contents] of Object.entries(sources)) {
        await fs.writeFile(path.join(fixture, file), contents);
    }

    await build({ root: fixture, configFile: false, logLevel: 'error' });
    const markup = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
    const files = [...markup.matchAll(/<link[^>]+href=["']([^"']+\.css)["']/g)].map(([, file]) => path.resolve(dist, '.' + file));
    const css = (await Promise.all(files.map((file) => fs.readFile(file, 'utf8')))).join('\n');

    assert.match(css, /--mantle-button-root-background\s*:/, 'Button defaults must ship in initial CSS.');
    assert.doesNotMatch(css, /--mantle-(?:dialog|calendar|datatable)-[\w-]+\s*:/, 'Unrelated component defaults must not ship initially.');

    server = http.createServer(async (request, response) => {
        const { pathname } = new URL(request.url, 'http://127.0.0.1');
        const file = path.resolve(dist, '.' + (pathname === '/' ? '/index.html' : pathname));
        const type = file.endsWith('.html') ? 'text/html' : file.endsWith('.css') ? 'text/css' : 'text/javascript';

        if (pathname === '/favicon.ico') {
            response.writeHead(204).end();

            return;
        }

        if (!file.startsWith(dist + path.sep)) {
            response.writeHead(404).end();

            return;
        }

        try {
            const contents = await fs.readFile(file);
            response.writeHead(200, { 'content-type': type }).end(contents);
        } catch {
            if (!response.headersSent) {
                response.writeHead(404);
            }

            response.end();
        }
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const url = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ executablePath, args: ['--disable-background-networking'] });

    for (const colorScheme of ['light', 'dark']) {
        const beforeJavaScript = await browser.newPage({ javaScriptEnabled: false, colorScheme });

        await beforeJavaScript.goto(url);
        assert.equal(await beforeJavaScript.locator('#open-dialog').evaluate((node) => getComputedStyle(node).backgroundColor), colorScheme === 'light' ? 'rgb(16, 185, 129)' : 'rgb(52, 211, 153)');
        await beforeJavaScript.close();

        const page = await browser.newPage({ colorScheme });
        const errors = [];

        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
            if (message.type() === 'error') {
                errors.push(message.text());
            }
        });
        await page.goto(url);
        await page.waitForFunction(() => window.fixtureReady);
        await page.locator('#open-dialog').click();
        await page.locator('#calendar-input').click();

        const datePanel = page.locator('.p-datepicker').first();

        await datePanel.waitFor({ state: 'visible' });
        assert.equal(await datePanel.evaluate((node) => getComputedStyle(node).borderTopLeftRadius), '29px');
        await page.locator('#load-table').click();
        await page.locator('#data-table .p-paginator-next').click();
        await page.waitForFunction(() => document.querySelector('#data-table tbody')?.textContent.includes('Gamma'));
        await page.locator('#data-table .p-column-filter-menu-button').click();
        await page.locator('.p-column-filter-overlay').waitFor({ state: 'visible' });
        assert.equal(await page.locator('#data-table .p-paginator').evaluate((node) => getComputedStyle(node).borderTopLeftRadius), '24px');
        assert.deepEqual(errors, []);
        await page.close();
    }

    console.log('Packed static Aura: first paint and lazy Calendar/Dialog/DataTable passed in light and dark.');
} finally {
    await browser?.close();
    server?.close();

    const workspace = await fs.realpath(appRoot);
    const created = await fs.realpath(fixture);

    if (path.dirname(created) === workspace && path.basename(created).startsWith('mantle-selective-static-')) {
        await fs.rm(created, { recursive: true, force: true });
    }
}
