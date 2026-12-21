/* Screenshot-backed journeys for packed upload and text-entry components. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const screenshotDirectory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(screenshotDirectory, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(screenshotDirectory, { recursive: true });

const transfers = [];
const server = createServer((request, response) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type' };

    if (request.method === 'OPTIONS') {
        return response.writeHead(204, headers).end();
    }

    if (request.method !== 'POST' || !['/advanced', '/basic'].includes(request.url)) {
        return response.writeHead(404, headers).end();
    }

    const chunks = [];

    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');

        transfers.push({ path: request.url, contentType: request.headers['content-type'], filenames: [...body.matchAll(/filename="([^"]+)"/g)].map((match) => match[1]) });
        setTimeout(() => response.writeHead(201, headers).end('Synthetic fixture upload complete.'), 700);
    });
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const api = 'http://127.0.0.1:' + server.address().port;

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {FileUpload} from '@mantle-ui/react/fileupload';
import {InputTextarea} from '@mantle-ui/react/inputtextarea';
import {InputText} from '@mantle-ui/react/inputtext';
import {FloatLabel} from '@mantle-ui/react/floatlabel';
IMPORT_PRESET
const api=${JSON.stringify(api)};
const css=document.createElement('style');
css.textContent='body{margin:0;background:var(--mantle-surface-ground,#f4f4f5);color:var(--mantle-text-color,#202020);font-family:system-ui}.fixture{padding:24px;max-width:900px;margin:auto}.fixture h1{margin-top:0}.section{border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px;margin:12px 0;padding:16px}.section h2{margin-top:0;font-size:17px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:20px}.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}.row output{min-width:80px}.field{width:100%;margin-top:15px}.field input,.field textarea{width:100%}.empty-upload{margin:0}.inputs{margin-top:24px}';
document.head.append(css);
function App(){
 const [selected,setSelected]=useState([]),[advancedDone,setAdvancedDone]=useState(''),[basicDone,setBasicDone]=useState('');
 const [progress,setProgress]=useState(0),[failure,setFailure]=useState(''),[clears,setClears]=useState(0);
 const [basicDisabled,setBasicDisabled]=useState(false);const [narrow,setNarrow]=useState(false),[memo,setMemo]=useState(''),[email,setEmail]=useState(''),[invalid,setInvalid]=useState(false);
 const tile=(title,...children)=>h('section',{className:'section'},h('h2',null,title),...children);
 const button=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 return h('main',{className:'fixture'},h('h1',null,'Uploads and text entry'),
  tile('Advanced attachments',
   h('section',{id:'advanced-upload'},
    h(FileUpload,{name:'attachments',url:api+'/advanced',multiple:true,maxFileSize:262144,
     emptyTemplate:h('p',{className:'empty-upload'},'Drop attachments here'),
     onSelect:({files})=>setSelected(files.map(file=>file.name)),
     onValidationFail:(file)=>setFailure(file.name),
     onProgress:({progress})=>setProgress(progress),
     onUpload:({xhr,files})=>setAdvancedDone(xhr.status+' '+files.map(file=>file.name).join(' ')),
     onError:({xhr})=>setFailure('HTTP '+xhr.status),onClear:()=>setClears(count=>count+1)})),
   h('div',{className:'row'},
    h('output',{id:'advanced-selection'},selected.join(' ')),h('output',{id:'advanced-progress'},progress+'%'),
    h('output',{id:'advanced-completed'},advancedDone),h('output',{id:'advanced-failure'},failure),h('output',{id:'advanced-clears'},clears))),
  tile('Basic upload',
   h('div',{className:'row'},
    h('div',{id:'basic-upload'},h(FileUpload,{mode:'basic',name:'document',url:api+'/basic',chooseLabel:'Choose one file',disabled:basicDisabled,onUpload:({xhr,files})=>setBasicDone(xhr.status+' '+files[0].name)})),
    h('div',{id:'disabled-basic'},h(FileUpload,{mode:'basic',disabled:true,chooseLabel:'Disabled basic'})),
    h('output',{id:'basic-completed'},basicDone),button('toggle-basic-disabled','Toggle basic disabled',()=>setBasicDisabled(value=>!value))),
   h('div',{id:'disabled-advanced'},h(FileUpload,{mode:'advanced',disabled:true,chooseLabel:'Disabled choose',uploadLabel:'Disabled upload',cancelLabel:'Disabled cancel'}))),
  tile('Float labels and textarea',
   h('div',{className:'grid inputs'},
    h(FloatLabel,{id:'email-field',className:'field'},
     h(InputText,{id:'email',placeholder:'name@example.test',value:email,invalid,'aria-invalid':invalid||undefined,onChange:(event)=>setEmail(event.target.value)}),
     h('label',{htmlFor:'email'},'Email address')),
    h(FloatLabel,{id:'memo-field',className:'field',style:{width:narrow?'175px':'100%'}},
     h(InputTextarea,{id:'memo',rows:2,autoResize:true,value:memo,placeholder:'Enter a short note',style:{maxHeight:'124px'},onChange:(event)=>setMemo(event.target.value)}),
     h('label',{htmlFor:'memo'},'Notes'))),
   h('div',{className:'row'},button('toggle-invalid','Mark email invalid',()=>setInvalid(true)),button('toggle-narrow','Narrow notes',()=>setNarrow(value=>!value)),button('clear-memo','Clear notes',()=>setMemo('')))));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const dataFile = (name, bytes) => ({ name, mimeType: 'text/plain', buffer: Buffer.alloc(bytes, 'a') });
const pulse = (locator) =>
    locator.evaluate((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();

        return {
            top: box.top,
            bottom: box.bottom,
            height: box.height,
            width: box.width,
            scrollHeight: element.scrollHeight,
            clientHeight: element.clientHeight,
            overflowY: style.overflowY,
            color: style.color,
            background: style.backgroundColor,
            border: style.borderColor,
            opacity: style.opacity,
            shadow: style.boxShadow
        };
    });

async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        screenshots = [],
        findings = [];

    const screenshot = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await page.screenshot({ path: join(screenshotDirectory, name) });
        screenshots.push(name);
    };

    page.on('pageerror', (error) => errors.push(error.message));
    const startingTransfers = transfers.length;

    await page.goto(url);
    const advanced = page.locator('#advanced-upload');
    const basic = page.locator('#basic-upload');
    const email = page.locator('#email');
    const memo = page.locator('#memo');
    const emailLabel = page.locator('label[for=email]');
    const memoLabel = page.locator('label[for=memo]');

    await email.waitFor();
    await page.locator('body').evaluate(() => document.fonts.ready);
    const rendered = { emailEmpty: await pulse(email), memoEmpty: await pulse(memo), emailLabelEmpty: await pulse(emailLabel), memoLabelEmpty: await pulse(memoLabel) };

    assert.ok(rendered.emailLabelEmpty.top >= rendered.emailEmpty.top);
    assert.ok(rendered.memoLabelEmpty.top >= rendered.memoEmpty.top);
    const select = advanced.locator('input[type=file]');
    const choose = advanced.getByText('Choose', { exact: true });
    const upload = advanced.getByRole('button', { name: 'Upload', exact: true });
    const cancel = advanced.getByRole('button', { name: 'Cancel', exact: true });

    assert.ok(await upload.isDisabled());
    assert.ok(await cancel.isDisabled());
    assert.ok(await page.locator('#disabled-basic input[type=file]').isDisabled());
    assert.ok(await page.locator('#disabled-advanced input[type=file]').isDisabled());
    assert.ok(await page.getByRole('button', { name: 'Disabled upload', exact: true }).isDisabled());
    assert.ok(await page.getByRole('button', { name: 'Disabled cancel', exact: true }).isDisabled());
    const disabledWrapper = page.locator('#disabled-basic .p-fileupload-choose');
    const observeKnownIssue = process.env.MANTLE_TEST_UPLOAD_FINDINGS_OBSERVE === '1';

    await basic.locator('.p-fileupload-choose').focus();
    await page.keyboard.press('Tab');
    rendered.disabledBasicReceivedTab = await disabledWrapper.evaluate((element) => document.activeElement === element);

    if (rendered.disabledBasicReceivedTab) {
        findings.push('Disabled basic upload still presents its wrapper as a keyboard tab stop.');
        await screenshot('disabled-basic-tab-stop');
    }

    if (!observeKnownIssue) {
        assert.equal(rendered.disabledBasicReceivedTab, false, 'Tab skips disabled basic FileUpload.');
        assert.equal(await disabledWrapper.getAttribute('aria-disabled'), 'true');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'toggle-basic-disabled');
        await screenshot('disabled-basic-skipped');
    }

    await page.evaluate(() => document.activeElement.blur());
    await screenshot('initial-modes-disabled-empty-fields');

    const chooserPending = page.waitForEvent('filechooser');

    await choose.click();
    const chooser = await chooserPending;

    await chooser.setFiles([dataFile('manual.txt', 128)]);
    await advanced.getByText('manual.txt', { exact: true }).waitFor();
    await advanced.getByText('Pending', { exact: true }).waitFor();
    assert.ok(await upload.isEnabled());
    await screenshot('advanced-pending');
    await cancel.click();
    await advanced.getByText('Drop attachments here', { exact: true }).waitFor();
    assert.equal(await page.locator('#advanced-clears').textContent(), '1');
    assert.equal(transfers.length, startingTransfers);

    await select.setInputFiles(dataFile('over-limit.txt', 262145));
    await page.waitForFunction(() => document.querySelector('#advanced-failure').textContent === 'over-limit.txt');
    assert.ok(await advanced.getByText(/over-limit\.txt.*Invalid file size/i).isVisible());
    assert.ok(await upload.isDisabled());
    assert.equal(transfers.length, startingTransfers);
    await screenshot('advanced-too-large');

    const session = await page.context().newCDPSession(page);

    await session.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: 98304 });

    try {
        await select.setInputFiles([dataFile('one.txt', 128000), dataFile('two.txt', 92000)]);
        assert.equal(await page.locator('#advanced-selection').textContent(), 'one.txt two.txt');
        await upload.click();
        await page.waitForFunction(() => {
            const progress = parseInt(document.querySelector('#advanced-progress').textContent, 10);

            return progress > 0 && progress < 100;
        });
        assert.ok(await upload.isDisabled());
        assert.ok(await advanced.getByRole('progressbar').isVisible());
        const nativeProgress = await advanced.getByRole('progressbar').getAttribute('aria-valuenow');

        rendered.nativeProgress = Number(nativeProgress);
        assert.ok(Number(nativeProgress) > 0 && Number(nativeProgress) < 100);
        await screenshot('advanced-native-xhr-progress');
        await page.waitForFunction(() => document.querySelector('#advanced-completed').textContent === '201 one.txt two.txt');
        assert.equal(await advanced.getByText('Completed', { exact: true }).count(), 2);
        await screenshot('advanced-success');
        assert.ok(await upload.isDisabled());
    } finally {
        await session.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        await session.detach();
    }

    const basicChooserPending = page.waitForEvent('filechooser');

    await basic.getByText('Choose one file', { exact: true }).click();
    await (await basicChooserPending).setFiles(dataFile('basic.txt', 96));
    await basic.getByText('basic.txt', { exact: true }).waitFor();
    await screenshot('basic-selected');

    if (!observeKnownIssue) {
        await page.locator('#toggle-basic-disabled').click();
        const selectedDisabled = basic.locator('.p-fileupload-choose');

        assert.equal(await selectedDisabled.getAttribute('aria-disabled'), 'true');
        await selectedDisabled.dispatchEvent('click');
        await selectedDisabled.press('Enter');
        assert.equal(await page.locator('#basic-completed').textContent(), '');
        assert.equal(transfers.length, startingTransfers + 1);
        await screenshot('basic-selected-disabled');
        await page.locator('#toggle-basic-disabled').click();
    }

    await basic.getByText('basic.txt', { exact: true }).click();
    await page.waitForFunction(() => document.querySelector('#basic-completed').textContent === '201 basic.txt');
    await basic.getByText('Choose one file', { exact: true }).waitFor();
    const relevant = transfers.slice(startingTransfers);

    assert.deepEqual(
        relevant.map(({ path, filenames }) => ({ path, filenames })),
        [
            { path: '/advanced', filenames: ['one.txt', 'two.txt'] },
            { path: '/basic', filenames: ['basic.txt'] }
        ]
    );
    assert.ok(relevant.every((transfer) => /^multipart\/form-data; boundary=/.test(transfer.contentType)));

    await email.focus();
    rendered.emailLabelFocused = await pulse(emailLabel);
    assert.ok(rendered.emailLabelFocused.top < (await pulse(email)).top);
    await screenshot('floatlabel-focused');
    await email.fill('fixture@example.test');
    await memo.focus();
    rendered.emailLabelFilled = await pulse(emailLabel);
    rendered.memoLabelFocused = await pulse(memoLabel);
    assert.ok(rendered.emailLabelFilled.top < (await pulse(email)).top);
    assert.ok(rendered.memoLabelFocused.top < (await pulse(memo)).top);
    await memo.fill('This wraps when the notes column becomes narrower.');
    const wide = await pulse(memo);

    await page.locator('#toggle-narrow').click();
    await page.waitForFunction((initialHeight) => document.querySelector('#memo').getBoundingClientRect().height > initialHeight + 4, wide.height);
    rendered.memoNarrow = await pulse(memo);
    await memo.fill(Array.from({ length: 11 }, (_, i) => 'Synthetic note row ' + (i + 1)).join('\n'));
    rendered.memoCapped = await pulse(memo);
    assert.equal(rendered.memoCapped.overflowY, 'scroll');
    assert.ok(rendered.memoCapped.height <= 127);
    assert.ok(rendered.memoCapped.scrollHeight > rendered.memoCapped.clientHeight);
    await page.locator('#toggle-invalid').click();
    rendered.emailInvalid = await pulse(email);
    assert.equal(await email.getAttribute('aria-invalid'), 'true');
    assert.notEqual(rendered.emailInvalid.border, rendered.emailEmpty.border);
    await screenshot('floatlabel-invalid-textarea-capped');
    await page.locator('#clear-memo').click();
    await page.waitForFunction((capped) => document.querySelector('#memo').getBoundingClientRect().height < capped - 4, rendered.memoCapped.height);
    rendered.memoCleared = await pulse(memo);
    rendered.memoLabelCleared = await pulse(memoLabel);
    assert.ok(rendered.memoLabelCleared.top >= rendered.memoCleared.top);
    await screenshot('textarea-shrunk-basic-success');
    assert.deepEqual(errors, []);

    return { screenshots, rendered, findings, nativeUpload: relevant };
}

try {
    const report = await runPackedAuraBrowser({ fixture, verify, name: 'upload-textarea-floatlabel-visual', pageOptions: { viewport: { width: 1120, height: 1040 } } });

    process.stdout.write(
        JSON.stringify({
            contexts: report.length,
            screenshots: report.reduce((total, row) => total + row.screenshots.length, 0),
            findings: report.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, finding })))
        })
    );
} finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
}
