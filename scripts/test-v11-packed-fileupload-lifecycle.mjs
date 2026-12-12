/* Public FileUpload lifetime checks with real XHR/fetch and a controlled loopback endpoint. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = path.resolve(process.argv[2]);
const appRoot = path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd());
const load = createRequire(path.join(appRoot, 'package.json'));
const { chromium } = load('playwright-core');
const { build } = await import(pathToFileURL(load.resolve('vite')).href);
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');

const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { FileUpload } from '@mantle-ui/react/fileupload';
IMPORT_PRESET
function Instance({ id, customUpload = false, fileLimit }) {
    const [events, setEvents] = useState([]);
    const control = useRef();
    const xhrRef = useRef();
    const controllerRef = useRef();
    const add = (key, value = null) => setEvents(old => [...old, { key, value }]);
    const list = (files) => files.map(file => file.name);
    const url = '/upload/' + id;
    const customHandler = async ({ files, options }) => {
        const controller = new AbortController();
        controllerRef.current = controller;
        const body = new FormData();
        for (const file of files) body.append('attachments', file, file.name);
        add('customStart', list(files));
        try {
            const response = await fetch(url, { method: 'POST', body, signal: controller.signal });
            add('customResponse', response.status);
        } catch (error) {
            add('customRejected', error.name);
        } finally {
            add('customSettled', controller.signal.aborted);
            options.clear();
        }
    };
    return h('section', { id },
        h(FileUpload, {
            ref:control, name:'attachments', url, customUpload, fileLimit, multiple:true,
            chooseLabel:'Choose', uploadLabel:'Upload', cancelLabel:'Cancel',
            onBeforeSelect:({files})=>add('beforeSelect',list(files)),
            onSelect:({files})=>add('select',list(files)),
            onBeforeUpload:({formData})=>{
                add('beforeUpload', Array.from(formData.keys()));
                formData.append('fixture', id);
            },
            onBeforeSend:({xhr,formData})=>{
                xhrRef.current=xhr;
                add('beforeSend',Array.from(formData.keys()));
            },
            onProgress:({progress})=>add('progress',progress),
            onUpload:({xhr,files})=>add('upload',[xhr.status,list(files)]),
            onError:({xhr,files})=>add('error',[xhr.status,list(files)]),
            onRemove:({file})=>add('remove',file?.name??null),
            onClear:()=>add('clear'),
            uploadHandler:customHandler
        }),
        h('button',{ className:'fixture-clear',onClick:()=>control.current.clear() },'Clear queue from app'),
        h('button',{ className:'fixture-abort',onClick:()=>{
            add('appAbort',customUpload?'fetch':'xhr');
            if(customUpload)controllerRef.current.abort();
            else xhrRef.current.abort();
        } },'Abort from app'),
        h('output',null,JSON.stringify(events))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
    h(Instance,{id:'native-clear'}),
    h(Instance,{id:'native-abort'}),
    h(Instance,{id:'failure',fileLimit:1}),
    h(Instance,{id:'limit',fileLimit:1}),
    h(Instance,{id:'custom-abort',customUpload:true}),
    h(Instance,{id:'custom-complete',customUpload:true})
));
`;

function serve({ scripts, entry, css, sharedCss }) {
    const requests = new Map();
    const records = new Map();
    const server = createServer((req, res) => {
        if (req.method === 'POST' && /^\/upload\/[a-z-]+$/.test(req.url)) {
            const id = req.url.split('/').at(-1);
            const captured = { id, finished: false, closed: false, filename: null, marker: false, received: false };
            records.set(id, captured);
            requests.get(id)?.(captured);
            const buffers = [];
            req.on('data', (value) => buffers.push(value));
            req.on('end', () => {
                const body = Buffer.concat(buffers).toString();
                captured.filename = /filename="([^"]+)"/.exec(body)?.[1];
                captured.marker = body.includes('name="fixture"');
                captured.received = true;
            });
            res.on('finish', () => (captured.finished = true));
            res.on('close', () => (captured.closed = true));
            captured.release = (status) => {
                assert.equal(res.destroyed, false, 'Do not release an aborted request');
                res.writeHead(status, { 'content-type': 'application/json' }).end('{}');
            };
        } else if (req.url === '/') {
            res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
            res.end('<!doctype html><html><head><meta charset=utf-8>' + (css ? '<link rel=stylesheet href=/aura.css>' : '') + '</head><body><main id=app></main><script type=module src=/' + entry + '></script></body></html>');
        } else if (req.url === '/aura.css' && css) {
            res.writeHead(200, { 'content-type': 'text/css' }).end(css);
        } else if (req.url === '/components.css' && sharedCss) {
            res.writeHead(200, { 'content-type': 'text/css' }).end(sharedCss);
        } else if (scripts.has(req.url)) {
            res.writeHead(200, { 'content-type': 'text/javascript' }).end(scripts.get(req.url));
        } else {
            res.writeHead(404).end();
        }
    });
    const wait = (id) => {
        if (records.has(id)) return Promise.resolve(records.get(id));
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('No loopback upload for ' + id)), 4000);
            requests.set(id, (record) => {
                clearTimeout(timer);
                resolve(record);
            });
        });
    };
    return { server, records, wait };
}

const file = (name) => ({ name, mimeType: 'text/plain', buffer: Buffer.alloc(32000, 97) });
const observe = (fixture) => fixture.locator('output').evaluate((el) => JSON.parse(el.textContent));
const event = (page, id, key) => page.waitForFunction(({ id, key }) => JSON.parse(document.querySelector('#' + id + ' output').textContent).some((item) => item.key === key), { id, key });
const action = (fixture, label) => fixture.locator('button').filter({ hasText: new RegExp('^' + label + '$') });
const control = (fixture) => fixture.locator('input[type=file]');
const badge = (fixture) => fixture.locator('.p-fileupload-file-badge');
const remove = (fixture, name) => fixture.locator('.p-fileupload-row').filter({ hasText: name }).locator('button').last();
const withoutProgress = (records) => records.filter((item) => item.key !== 'progress');
const summary = (records) => withoutProgress(records).map((item) => item.key);
async function until(predicate, message) {
    for (let i = 0; i < 160; i++) {
        if (predicate()) return;
        await new Promise((resolve) => setTimeout(resolve, 25));
    }
    assert.fail(message);
}

async function run(page, base, wire, mode, scheme) {
    wire.records.clear();
    const errors = [];
    const knownDefects = [];
    const edgeObservations = [];
    const observed = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    const begin = async (id, filename) => {
        const fixture = page.locator('#' + id);
        await control(fixture).setInputFiles(file(filename));
        await action(fixture, 'Upload').click();
        const request = await wire.wait(id);
        await until(() => request.received, 'Request body did not arrive');
        assert.equal(request.filename, filename);
        return { fixture, request };
    };
    const clear = await begin('native-clear', 'clear-but-sent.txt');
    await event(page, 'native-clear', 'progress');
    const nativeCancel = action(clear.fixture, 'Cancel');
    assert.equal(await nativeCancel.isDisabled(), true, 'native Cancel is unavailable during built-in transfer');
    const bounds = await nativeCancel.boundingBox();
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    assert.equal(
        (await observe(clear.fixture)).some(({ key }) => key === 'clear'),
        false,
        'real click cannot invoke disabled Cancel'
    );
    assert.equal(clear.request.closed, false);
    await clear.fixture.locator('.fixture-clear').click();
    await badge(clear.fixture).waitFor({ state: 'hidden' });
    assert.equal(clear.request.closed, false, 'public clear removes UI queue but does not abort open native XHR');
    clear.request.release(201);
    await event(page, 'native-clear', 'upload');
    assert.deepEqual(summary(await observe(clear.fixture)), ['beforeSelect', 'select', 'beforeUpload', 'beforeSend', 'clear', 'upload', 'clear']);
    assert.deepEqual(withoutProgress(await observe(clear.fixture)).slice(2, 4), [
        { key: 'beforeUpload', value: [] },
        { key: 'beforeSend', value: ['fixture', 'attachments'] }
    ]);
    assert.equal(clear.request.marker, true);
    const received = await observe(clear.fixture);
    assert.equal(received.find(({ key }) => key === 'progress').value, 100);
    assert.ok(received.findIndex(({ key }) => key === 'progress') > received.findIndex(({ key }) => key === 'beforeSend'));
    assert.ok(received.findIndex(({ key }) => key === 'progress') < received.findIndex(({ key }) => key === 'upload'));
    await clear.fixture.getByText('Completed', { exact: true }).waitFor();
    observed.push('Native built-in Cancel disabled while XHR pending; public clear empties the queue but does not abort; eventual response still reports 201 and can repopulate the completed row');

    const aborted = await begin('native-abort', 'consumer-abort.txt');
    await aborted.fixture.locator('.fixture-abort').click();
    await until(() => aborted.request.closed, 'Browser must close the in-flight request when app aborts captured XHR');
    assert.equal(aborted.request.finished, false);
    await event(page, 'native-abort', 'error');
    assert.deepEqual(summary(await observe(aborted.fixture)), ['beforeSelect', 'select', 'beforeUpload', 'beforeSend', 'appAbort', 'error', 'clear']);
    assert.deepEqual((await observe(aborted.fixture)).find(({ key }) => key === 'error').value, [0, ['consumer-abort.txt']]);
    const abortBadge = await badge(aborted.fixture).allTextContents();
    observed.push('Consumer-held XHR from documented onBeforeSend can abort the real request; component reports status 0 through onError and clears (badge tracked separately)');

    const failure = await begin('failure', 'rejected-by-server.txt');
    failure.request.release(422);
    await event(page, 'failure', 'error');
    const failedEvents = await observe(failure.fixture);
    assert.deepEqual(summary(failedEvents), ['beforeSelect', 'select', 'beforeUpload', 'beforeSend', 'error', 'clear']);
    assert.deepEqual(failedEvents.find(({ key }) => key === 'error').value, [422, ['rejected-by-server.txt']]);
    const failureBadge = await badge(failure.fixture).allTextContents();
    const paint = await badge(failure.fixture).evaluateAll((nodes) => nodes.map((el) => ({ classes: el.className, color: getComputedStyle(el).backgroundColor })));
    if (failureBadge.includes('Completed') || paint.some(({ classes }) => classes.includes('p-badge-success'))) {
        knownDefects.push({ id: 'failed-file-displayed-completed', status: 422, actual: failureBadge, visual: paint });
    }
    if (abortBadge.includes('Completed')) {
        knownDefects.push({ id: 'consumer-aborted-file-displayed-completed', status: 0, actual: abortBadge });
    }
    const hiddenActions = [await action(failure.fixture, 'Upload').getAttribute('aria-hidden'), await action(failure.fixture, 'Cancel').getAttribute('aria-hidden')];
    if (hiddenActions.includes('true')) knownDefects.push({ id: 'action-buttons-aria-hidden', actual: hiddenActions });
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_FILEUPLOAD_OBSERVE !== '1') {
        assert.deepEqual(failureBadge, [], 'HTTP 422 must not show a completed row');
        assert.deepEqual(abortBadge, [], 'Aborting a started XHR must not show a completed row');
        for (const name of ['Upload', 'Cancel']) {
            assert.equal(await failure.fixture.getByRole('button', { name, exact: true }).count(), 1);
        }
    }

    assert.equal(await control(failure.fixture).isDisabled(), false, 'a failed upload must not consume the fileLimit slot');
    wire.records.delete('failure');
    const outage = await begin('failure', 'second-attempt.txt');
    outage.request.release(503);
    await page.waitForFunction(() => JSON.parse(document.querySelector('#failure output').textContent).some(({ key, value }) => key === 'error' && value[0] === 503));
    const outageBadges = await badge(outage.fixture).allTextContents();
    if (outageBadges.includes('Completed')) {
        knownDefects.push({ id: 'failed-file-displayed-completed', status: 503, actual: outageBadges });
    }
    assert.equal(await control(failure.fixture).isDisabled(), false, 'retry stays available after HTTP 503');

    wire.records.delete('failure');
    const retry = await begin('failure', 'successful-retry.txt');
    retry.request.release(201);
    await retry.fixture.getByText('Completed', { exact: true }).waitFor();
    assert.deepEqual(
        (await observe(retry.fixture)).filter(({ key }) => key === 'upload').map(({ value }) => value),
        [[201, ['successful-retry.txt']]]
    );
    assert.deepEqual(await badge(retry.fixture).allTextContents(), ['Completed']);
    assert.equal(await control(retry.fixture).isDisabled(), true, 'only a successful retry consumes the limit slot');
    observed.push('Error callbacks for HTTP 422/503 and transport abort, accessible actions, and a real successful retry with fileLimit=1');

    const limit = page.locator('#limit');
    await control(limit).setInputFiles(file('replace-me.txt'));
    assert.equal(await control(limit).isDisabled(), true);
    await remove(limit, 'replace-me.txt').click();
    await event(page, 'limit', 'remove');
    assert.deepEqual((await observe(limit)).find(({ key }) => key === 'remove').value, 'replace-me.txt');
    assert.equal(await control(limit).isDisabled(), false, 'deleting a pending file frees its slot');
    await control(limit).setInputFiles(file('replacement.txt'));
    await action(limit, 'Upload').click();
    const limitedRequest = await wire.wait('limit');
    await until(() => limitedRequest.received, 'fileLimit replacement request body did not arrive');
    assert.equal(limitedRequest.filename, 'replacement.txt');
    limitedRequest.release(201);
    await limit.getByText('Completed', { exact: true }).waitFor();
    assert.equal(await control(limit).isDisabled(), true, 'uploaded file contributes to fileLimit');
    await remove(limit, 'replacement.txt').click();
    await badge(limit).waitFor({ state: 'hidden' });
    const limitEvents = (await observe(limit)).filter(({ key }) => key === 'remove').map(({ value }) => value);
    edgeObservations.push({
        id: 'uploaded-row-remove-callback-and-quota',
        actual: { payloads: limitEvents, chooseStillDisabled: await control(limit).isDisabled() },
        contract: 'onRemove is documented for a file removed before upload; deleting a completed row is separate from reclaiming the fileLimit quota.'
    });
    observed.push('fileLimit allows a replacement after removing the pending file; accepted upload locks the quota; completed-row deletion renders removal, quota/callback semantics recorded separately');

    for (const [id, shouldAbort] of [
        ['custom-abort', true],
        ['custom-complete', false]
    ]) {
        const fixture = page.locator('#' + id);
        const filename = id + '.txt';
        await control(fixture).setInputFiles(file(filename));
        await action(fixture, 'Upload').click();
        const request = await wire.wait(id);
        await until(() => request.received, 'custom async request body did not arrive');
        assert.equal(request.filename, filename);
        assert.equal(request.marker, false, 'native beforeUpload does not run for custom handler');
        if (shouldAbort) {
            await fixture.locator('.fixture-abort').click();
            await until(() => request.closed, 'consumer AbortController must close real pending fetch');
            assert.equal(request.finished, false);
        } else {
            request.release(201);
        }
        await event(page, id, 'clear');
        const events = await observe(fixture);
        const expected = shouldAbort ? ['beforeSelect', 'select', 'customStart', 'appAbort', 'customRejected', 'customSettled', 'clear'] : ['beforeSelect', 'select', 'customStart', 'customResponse', 'customSettled', 'clear'];
        assert.deepEqual(summary(events), expected);
        assert.equal(events.find(({ key }) => key === 'customSettled').value, shouldAbort);
        assert.equal(events.find(({ key }) => key === (shouldAbort ? 'customRejected' : 'customResponse')).value, shouldAbort ? 'AbortError' : 201);
        assert.equal(await badge(fixture).count(), 0, 'custom upload handler clear leaves no stale rows');
        assert.equal(await action(fixture, 'Upload').isDisabled(), true);
    }
    observed.push('Custom async upload owns transport: AbortController really closes aborted fetch and options.clear() runs once after settling; successful custom request also clears once and never runs native callbacks');

    assert.equal(await page.evaluate(() => Boolean(document.querySelector('style[data-mantle-theme]'))), mode === 'runtime');
    assert.deepEqual(errors, []);
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_FILEUPLOAD_OBSERVE !== '1') {
        assert.deepEqual(knownDefects, []);
    }
    return { mode, scheme, checks: observed, knownDefects, edgeObservations };
}

const temp = await mkdtemp(path.join(appRoot, 'v11-fileupload-lifecycle-'));
const browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
const report = [];
const v10Static = process.env.MANTLE_TEST_V10_STATIC === '1';
try {
    for (const mode of v10Static ? ['v10-static'] : ['static', 'runtime']) {
        const runtime = mode === 'runtime';
        const entry = path.join(temp, mode + '.mjs');
        await writeFile(entry, fixture.replace('IMPORT_PRESET', runtime ? "import { Aura } from '@mantle-ui/react/themes';" : '').replace('PRESET,', runtime ? '{ preset:Aura },' : 'undefined,'));
        const { output } = await build({
            root: temp,
            configFile: false,
            logLevel: 'error',
            resolve: { alias: [{ find: '@mantle-ui/react', replacement: packageRoot }], dedupe: ['react', 'react-dom'] },
            build: { write: false, rollupOptions: { input: entry } }
        });
        const scripts = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
        const wire = serve({
            scripts,
            entry: output.find((item) => item.isEntry).fileName,
            css: !runtime && (await readFile(path.join(packageRoot, v10Static ? 'resources/themes/aura-light-emerald/theme.css' : 'themes/aura.css'))),
            sharedCss: !runtime && !v10Static && (await readFile(path.join(packageRoot, 'themes/components.css')))
        });
        await new Promise((resolve) => wire.server.listen(0, '127.0.0.1', resolve));
        try {
            for (const scheme of ['light', 'dark']) {
                const page = await browser.newPage({ colorScheme: scheme });
                page.setDefaultTimeout(4000);
                try {
                    const row = await run(page, 'http://127.0.0.1:' + wire.server.address().port, wire, mode, scheme);
                    report.push(row);
                    console.log(JSON.stringify(row));
                    if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
                } finally {
                    await page.close();
                }
            }
        } finally {
            wire.server.closeAllConnections();
            await new Promise((resolve) => wire.server.close(resolve));
        }
    }
} finally {
    await browser.close();
    await rm(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
}
