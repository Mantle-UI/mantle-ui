/* Documented FileUpload keyboard, basic automatic/native and custom template flows. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.match(process.env.MANTLE_TEST_BROWSER, /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
if (directory) await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { FileUpload } from '@mantle-ui/react/fileupload';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
document.head.append(Object.assign(document.createElement('style'),{textContent:'body{margin:0;font:15px/1.35 system-ui}.audit-layout{padding:12px;background:var(--audit-background,#fff);color:var(--audit-foreground,#222)}.audit-case{margin:8px 0}.audit-case h2{font-size:15px;margin:0 0 6px}.audit-template{display:flex;align-items:center;gap:8px}.file-card{display:flex;align-items:center;gap:12px}.audit-image-preview{max-width:48px}'}));
window.auditFileEvents={};
window.auditRefs={};
function Instance({id,title,options={}}){
 const ref=useRef();
 window.auditRefs[id]=ref;
 const push=(kind,value)=>{(window.auditFileEvents[id]||=[]).push([kind,value]);};
 const pt={root:{'data-fileupload-root':id},input:{'aria-label':'Select '+id},basicButton:{'data-basic-control':id},chooseButton:{'data-advanced-control':id},buttonbar:{'data-button-bar':id},content:{'data-drop':id},file:{'data-file':id},removeButton:{root:{'aria-label':'Remove attachment'}}};
 const url='/fileupload-fixture/'+id;
 return h('section',{id,className:'audit-case'},h('h2',null,title),h(FileUpload,{ref,pt,name:'attachments',url,accept:'image/*',onUpload:({xhr,files})=>push('upload',[xhr.status,files.map(x=>x.name)]),onSelect:({files})=>push('select',files.map(x=>x.name)),onClear:()=>push('clear',null),onRemove:({file})=>push('remove',file?.name),...options}));
}
function customRead({files,options}){
 const reader=new FileReader();
 reader.addEventListener('loadend',()=>{(window.auditFileEvents['custom-basic']||=[]).push(['base64',[files[0].name,reader.result]]);options.clear();});
 reader.readAsDataURL(files[0]);
}
const headerTemplate=options=>h('div',{className:options.className+' audit-template','data-header-template':'true'},h('b',null,'Attachments'),options.chooseButton,options.uploadButton,options.cancelButton);
const itemTemplate=(file,options)=>h('div',{className:'file-card','data-item-template':file.name},options.previewElement,options.fileNameElement,options.sizeElement,options.removeElement);
function App(){
 return h('main',{className:'audit-layout'},
 h(Instance,{id:'manual',title:'Manual basic',options:{mode:'basic',chooseLabel:'Browse manual',selectedFileLabel:'Commit selection'}}),
 h(Instance,{id:'auto',title:'Automatic basic',options:{mode:'basic',auto:true,chooseLabel:'Browse automatic'}}),
 h(Instance,{id:'custom-basic',title:'Application base64 upload',options:{mode:'basic',customUpload:true,chooseLabel:'Browse custom',uploadHandler:customRead}}),
 h(Instance,{id:'template',title:'Advanced header/item/empty templates',options:{multiple:true,headerTemplate,itemTemplate,emptyTemplate:h('div',{'data-empty-template':true},'Drop attachments here')}}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`
].join('\n');

const data = (name) => ({ name, mimeType: 'image/gif', buffer: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') });
const eventLog = (page, id) => page.evaluate((id) => window.auditFileEvents[id] ?? [], id);

async function verify(page, url, mode, scheme, theme) {
    const images = [];
    const metrics = {};
    const observations = {};
    const requests = [];
    const pageErrors = [];
    const checks = [];
    await page.route('**/fileupload-fixture/**', async (route) => {
        const request = route.request();
        requests.push({
            path: new URL(request.url()).pathname,
            method: request.method(),
            type: request.headers()['content-type'],
            names: [
                ...request
                    .postDataBuffer()
                    .toString()
                    .matchAll(/filename="([^"]+)"/g)
            ].map((match) => match[1])
        });
        await route.fulfill({ status: 201, body: 'ok' });
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(url);

    const root = (id) => page.locator('#' + id);
    const input = (id) => root(id).locator('input[type=file]');
    const basic = (id) => root(id).locator('[data-basic-control]');
    const nativeChoose = root('template').locator('[data-advanced-control]');
    const row = (name) => root('template').locator('[data-item-template="' + name + '"]');
    const empty = root('template').locator('[data-empty-template]');
    const awaitLogged = (id, kind) => page.waitForFunction(([id, kind]) => window.auditFileEvents[id]?.some((e) => e[0] === kind), [id, kind]);
    const choose = async (control, action, optional = false) => {
        const dialog = page.waitForEvent('filechooser', { timeout: optional ? 275 : 3000 }).catch((error) => (optional ? null : Promise.reject(error)));
        await action(control);
        return dialog;
    };
    const screen = async (name, id, control) => {
        const host = root(id);
        if (directory) {
            const path = join(directory, [theme, mode, scheme, name].join('-') + '.png');
            await host.screenshot({ path, caret: 'hide', animations: 'disabled', scale: 'css' });
            images.push(path);
        }
        if (control) {
            metrics[name] = await control.evaluate((element) => {
                const c = getComputedStyle(element);
                const r = element.getBoundingClientRect();
                return { background: c.backgroundColor, border: c.borderColor, color: c.color, outline: c.outline, shadow: c.boxShadow, width: r.width, height: r.height, focus: document.activeElement === element };
            });
        }
    };
    await basic('manual').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await basic('manual').evaluate((element) => {
        const c = getComputedStyle(element);
        document.documentElement.style.setProperty('--audit-background', c.getPropertyValue('--mantle-surface-ground').trim() || 'white');
        document.documentElement.style.setProperty('--audit-foreground', c.getPropertyValue('--mantle-text-color').trim() || '#222');
    });

    assert.equal(await input('manual').getAttribute('accept'), 'image/*');
    assert.equal(await input('manual').getAttribute('aria-label'), 'Select manual');
    await basic('manual').focus();
    await screen('basic-focused', 'manual', basic('manual'));
    const stockSpace = await choose(basic('manual'), (control) => control.press('Space'), true);
    observations.basicSpaceOpensChooser = Boolean(stockSpace);
    if (stockSpace) await stockSpace.setFiles([]);
    const stockReturn = await choose(basic('manual'), (control) => control.press('Enter'));
    await stockReturn.setFiles(data('manual.gif'));
    await basic('manual').getByText('Commit selection', { exact: true }).waitFor();
    assert.equal((await eventLog(page, 'manual'))[0][0], 'select');
    assert.equal(requests.length, 0);
    await screen('basic-pending', 'manual', basic('manual'));
    const priorErrors = pageErrors.length;
    await basic('manual').press('Enter');
    await page.waitForTimeout(100);
    observations.basicSelectedEnter = {
        request: requests.some((r) => r.path.endsWith('/manual')),
        errors: pageErrors.splice(priorErrors)
    };
    if (!observations.basicSelectedEnter.request) await basic('manual').click();
    await awaitLogged('manual', 'upload');
    assert.ok((await eventLog(page, 'manual')).some((event) => event[0] === 'upload' && event[1][1][0] === 'manual.gif'));
    await basic('manual').getByText('Browse manual', { exact: true }).waitFor();
    checks.push('real keyboard chooser and subsequent basic manual transfer/recovery, including keyboard behavior observation');

    const autoChooser = await choose(basic('auto'), (control) => control.click());
    await autoChooser.setFiles(data('auto.gif'));
    await awaitLogged('auto', 'upload');
    await basic('auto').getByText('Browse automatic', { exact: true }).waitFor();
    assert.equal(await input('auto').inputValue(), '');
    await screen('auto-ready-after-upload', 'auto', basic('auto'));
    checks.push('basic automatic native POST and automatic reset');

    const customChooser = await choose(basic('custom-basic'), (control) => control.press('Enter'));
    await customChooser.setFiles(data('custom.gif'));
    await basic('custom-basic').getByText('custom.gif', { exact: true }).waitFor();
    await basic('custom-basic').click();
    await awaitLogged('custom-basic', 'clear');
    assert.deepEqual((await eventLog(page, 'custom-basic')).find((event) => event[0] === 'base64')[1], ['custom.gif', 'data:image/gif;base64,' + data('custom.gif').buffer.toString('base64')]);
    assert.ok(requests.every((r) => !r.path.endsWith('/custom-basic')));
    await screen('custom-cleared', 'custom-basic', basic('custom-basic'));
    checks.push('documented custom FileReader handler reads the bytes and clears without native XHR');

    await empty.waitFor();
    assert.equal(await root('template').locator('[data-header-template]').count(), 1);
    assert.ok(await input('template').evaluate((element) => element.multiple));
    assert.equal(await root('template').getByRole('button', { name: 'Upload', exact: true }).isDisabled(), true);
    await nativeChoose.focus();
    await screen('template-focused', 'template', nativeChoose);
    const advancedSpace = await choose(nativeChoose, (control) => control.press('Space'), true);
    observations.advancedSpaceOpensChooser = Boolean(advancedSpace);
    if (advancedSpace) await advancedSpace.setFiles([]);
    const advanced = await choose(nativeChoose, (control) => control.press('Enter'));
    await advanced.setFiles([data('first.gif'), data('second.gif')]);
    await row('first.gif').waitFor();
    await row('second.gif').waitFor();
    assert.equal(await row('first.gif').locator('img').count(), 1);
    assert.equal(await row('first.gif').getByText('first.gif', { exact: true }).count(), 1);
    assert.equal(await empty.count(), 0);
    await input('template').setInputFiles(data('first.gif'));
    assert.equal(await row('first.gif').count(), 1);
    await screen('template-pending', 'template');
    await row('first.gif').locator('button').press('Space');
    await awaitLogged('template', 'remove');
    assert.deepEqual(
        (await eventLog(page, 'template')).find((event) => event[0] === 'remove'),
        ['remove', 'first.gif']
    );
    assert.equal(await row('first.gif').count(), 0);
    await root('template').getByRole('button', { name: 'Upload', exact: true }).press('Enter');
    await awaitLogged('template', 'upload');
    await row('second.gif').waitFor();
    await screen('template-completed', 'template');
    assert.deepEqual(
        requests.map(({ path, method, names }) => [path, method, names]),
        [
            ['/fileupload-fixture/manual', 'POST', ['manual.gif']],
            ['/fileupload-fixture/auto', 'POST', ['auto.gif']],
            ['/fileupload-fixture/template', 'POST', ['second.gif']]
        ]
    );
    assert.ok(requests.every((request) => /^multipart\/form-data; boundary=/.test(request.type)));
    assert.deepEqual(pageErrors, []);
    checks.push('advanced header/item/empty slots, real keyboard chooser, duplicate handling, keyboard remove, multipart upload');

    return { checks, images, metrics, observations };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'fileupload-doc-state-delta',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_FILEUPLOAD_BASELINE_CSS,
    pageOptions: { viewport: { width: 900, height: 700 }, reducedMotion: 'reduce' }
});
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), images: report.reduce((total, row) => total + row.images.length, 0) }));
