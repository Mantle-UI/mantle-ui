/* Exercise public FileUpload UI and API against the extracted package and a local-only endpoint. */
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
const chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');
const temp = await mkdtemp(path.join(appRoot, 'v11-fileupload-'));
const report = [];
const browser = await chromium.launch({ executablePath: chrome, args: ['--disable-background-networking'] });
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { FileUpload } from '@mantle-ui/react/fileupload';
RUNTIME_IMPORT

function UploadFixture({ id, status, ...props }) {
    const [selected, setSelected] = useState('');
    const [result, setResult] = useState('');
    const [progress, setProgress] = useState(0);
    return h('section', { id },
        h(FileUpload, {
            name: 'attachments', url: '/upload/' + status,
            chooseLabel: 'Choose', uploadLabel: 'Upload', cancelLabel: 'Cancel', multiple: true,
            emptyTemplate: h('p', null, 'Drop files here'),
            onValidationFail: (file) => setResult('invalid ' + file.name),
            onSelect: ({files}) => setSelected(files.map(file => file.name).join(', ')),
            onError: ({xhr}) => setResult('error ' + xhr.status),
            onUpload: ({xhr}) => setResult('success ' + xhr.status),
            onProgress: ({progress}) => setProgress(progress),
            uploadHandler: ({files, options}) => {
                setResult('custom ' + files.map(file => file.name).join(', '));
                options.clear();
            },
            ...props
        }),
        h('output', { 'data-field': 'selected' }, selected),
        h('output', { 'data-field': 'result' }, result),
        h('output', { 'data-field': 'progress' }, String(progress))
    );
}

createRoot(document.getElementById('app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme: THEME, cssTransition:false } },
    h(UploadFixture,{id:'validate-drop',maxFileSize:16,onBeforeDrop: event=>event.dataTransfer.files[0].name!=='blocked.txt'}),
    h(UploadFixture,{id:'disabled',disabled:true}),
    h(UploadFixture,{id:'default-drop',emptyTemplate:undefined}),
    h(UploadFixture,{id:'failure',status:422}),
    h(UploadFixture,{id:'success',status:201}),
    h(UploadFixture,{id:'custom',auto:true,customUpload:true})
));
`;
const waitText = async (locator, text) => {
    await locator.filter({ hasText: text }).waitFor();
    assert.equal(await locator.textContent(), text);
};

async function check(page, base, requests, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    const boxes = (name) => page.locator('#' + name);
    const field = (box, name) => box.locator('output[data-field=' + name + ']');
    const upload = (box) => box.locator('button').filter({ hasText: /^Upload$/ });
    const pending = (box) => box.locator('.p-fileupload-row');
    const file = (name, size = 5) => ({ name, mimeType: 'text/plain', buffer: Buffer.alloc(size, 97) });
    const startDrag = async (box, name) => {
        const area = box.locator('.p-fileupload-content');
        await area.waitFor();
        const data = await page.evaluateHandle((name) => {
            const transfer = new DataTransfer();
            transfer.items.add(new File(['text'], name, { type: 'text/plain' }));
            return transfer;
        }, name);
        await area.dispatchEvent('dragenter', { dataTransfer: data });
        await area.dispatchEvent('dragover', { dataTransfer: data });
        return {
            area,
            end: async (event) => {
                try {
                    await area.dispatchEvent(event, { dataTransfer: data });
                } finally {
                    await data.dispose();
                }
            }
        };
    };

    const defaultDrop = boxes('default-drop').locator('.p-fileupload-content');
    await defaultDrop.waitFor();
    assert.ok((await defaultDrop.boundingBox())?.height > 20, 'Default drop zone must have a usable hit area without an empty template');
    const validation = boxes('validate-drop');
    await validation.locator('input[type=file]').setInputFiles(file('oversize.txt', 33));
    await waitText(field(validation, 'result'), 'invalid oversize.txt');
    await validation.getByText(/invalid file size/i).waitFor();
    assert.equal(await pending(validation).count(), 0);
    assert.ok(await upload(validation).isDisabled());
    let drag = await startDrag(validation, 'allowed.txt');
    assert.equal(await drag.area.getAttribute('data-p-highlight'), 'true');
    await drag.end('dragleave');
    assert.equal(await drag.area.getAttribute('data-p-highlight'), 'false');
    drag = await startDrag(validation, 'blocked.txt');
    await drag.end('drop');
    assert.equal(await drag.area.getAttribute('data-p-highlight'), 'false');
    assert.equal(await pending(validation).count(), 0);
    drag = await startDrag(validation, 'allowed.txt');
    await drag.end('drop');
    await waitText(field(validation, 'selected'), 'allowed.txt');
    await validation.locator('.p-fileupload-filename').getByText('allowed.txt', { exact: true }).waitFor();
    assert.equal(await drag.area.getAttribute('data-p-highlight'), 'false');
    assert.ok(await upload(validation).isEnabled());
    await validation
        .locator('button')
        .filter({ hasText: /^Cancel$/ })
        .click();
    await pending(validation).waitFor({ state: 'hidden' });
    assert.ok(await upload(validation).isDisabled());

    const disabled = boxes('disabled');
    drag = await startDrag(disabled, 'disabled.txt');
    assert.equal(await drag.area.getAttribute('data-p-highlight'), 'false');
    await drag.end('drop');
    assert.equal(await pending(disabled).count(), 0);
    assert.equal(await field(disabled, 'selected').textContent(), '');
    assert.ok(await upload(disabled).isDisabled());

    const completionBadges = {};
    for (const [name, status] of [
        ['failure', 422],
        ['success', 201]
    ]) {
        const box = boxes(name);
        const filename = name + '.txt';
        const start = requests.length;
        await box.locator('input[type=file]').setInputFiles(file(filename, 524288));
        await waitText(field(box, 'selected'), filename);
        await upload(box).click();
        await waitText(field(box, 'progress'), '100');
        await waitText(field(box, 'result'), (status === 201 ? 'success ' : 'error ') + status);
        await box.getByRole('progressbar').waitFor({ state: 'hidden' });
        assert.deepEqual(requests.slice(start), [{ status, filename }]);
        completionBadges[status] = await box.locator('.p-fileupload-file-badge').allTextContents();
        assert.ok(await upload(box).isDisabled());
    }
    const custom = boxes('custom');
    const previous = requests.length;
    await custom.locator('input[type=file]').setInputFiles(file('custom.txt'));
    await waitText(field(custom, 'result'), 'custom custom.txt');
    await pending(custom).waitFor({ state: 'hidden' });
    assert.equal(requests.length, previous, 'customUpload must not issue built-in XHR');
    assert.deepEqual(errors, []);
    assert.deepEqual(completionBadges[201], ['Completed']);
    assert.deepEqual(completionBadges[422], []);
    for (const name of ['Upload', 'Cancel']) {
        assert.equal(await validation.getByRole('button', { name, exact: true }).count(), 1);
    }
    return {
        mode,
        scheme,
        knownDefects: [],
        passed: [
            'size validation/message',
            'drag highlight enter/leave',
            'vetoed drop',
            'accepted drop',
            'cancel clears pending files',
            'disabled drop ignored',
            'XHR error callback/progress dismissal without a success badge',
            'XHR success/progress/reset',
            'custom auto upload and clear'
        ]
    };
}

try {
    for (const runtime of [false, true]) {
        const mode = runtime ? 'runtime' : 'static';
        const entry = path.join(temp, mode + '.mjs');
        await writeFile(entry, fixture.replace('RUNTIME_IMPORT', runtime ? "import { Aura } from '@mantle-ui/react/themes';" : '').replace('THEME', runtime ? '{ preset:Aura }' : 'undefined'));
        const { output } = await build({
            root: temp,
            configFile: false,
            logLevel: 'error',
            resolve: { alias: [{ find: '@mantle-ui/react', replacement: packageRoot }], dedupe: ['react', 'react-dom'] },
            build: { write: false, rollupOptions: { input: entry } }
        });
        const assets = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
        const script = output.find((item) => item.isEntry).fileName;
        const css = !runtime && (await readFile(path.join(packageRoot, 'themes/aura.css')));
        const sharedCss = !runtime && (await readFile(path.join(packageRoot, 'themes/components.css')));
        const requests = [];
        const server = createServer(async (req, res) => {
            if (req.method === 'POST' && /^\/upload\/(201|422)$/.test(req.url)) {
                const status = Number(req.url.split('/').at(-1));
                const buffers = [];
                for await (const buffer of req) buffers.push(buffer);
                const filename = /filename="([^"]+)"/.exec(Buffer.concat(buffers).toString())?.[1];
                requests.push({ status, filename });
                setTimeout(() => res.writeHead(status).end(), 1000);
            } else if (req.url === '/') {
                res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
                res.end('<!doctype html><html><head><meta charset="utf-8">' + (css ? '<link rel="stylesheet" href="/aura.css">' : '') + '</head><body><main id="app"></main><script type="module" src="/' + script + '"></script></body></html>');
            } else if (req.url === '/aura.css' && css) {
                res.writeHead(200, { 'content-type': 'text/css' }).end(css);
            } else if (req.url === '/components.css' && sharedCss) {
                res.writeHead(200, { 'content-type': 'text/css' }).end(sharedCss);
            } else if (assets.has(req.url)) {
                res.writeHead(200, { 'content-type': 'text/javascript' }).end(assets.get(req.url));
            } else res.writeHead(404).end();
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        try {
            for (const scheme of ['light', 'dark']) {
                const page = await browser.newPage({ colorScheme: scheme });
                page.setDefaultTimeout(6000);
                try {
                    const result = await check(page, 'http://127.0.0.1:' + server.address().port, requests, mode, scheme);
                    report.push(result);
                    console.log(JSON.stringify(result));
                } finally {
                    await page.close();
                }
            }
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    }
    if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT, JSON.stringify(report, null, 2));
} finally {
    await browser.close();
    await rm(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 150 });
}
