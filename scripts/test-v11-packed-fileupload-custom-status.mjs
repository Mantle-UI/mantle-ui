/* #222 is a custom application rendering contract, not the native XHR badge defect. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {FileUpload} from '@mantle-ui/react/fileupload';
import {Badge} from '@mantle-ui/react/badge';
IMPORT_PRESET
function Upload({name,showCustomMarks=false}){
 const ref=useRef();
 const [statuses,setStatuses]=useState({});
 const upload=({files})=>{
   const accepted=files.filter(file=>file.name.endsWith('.png'));
   const rejected=files.filter(file=>!file.name.endsWith('.png'));
   const byName=new Map(ref.current.getUploadedFiles().map(file=>[file.name,file]));
   accepted.forEach(file=>byName.set(file.name,file));
   ref.current.setUploadedFiles([...byName.values()]);
   ref.current.setFiles(rejected);
   setStatuses(current=>({...current,...Object.fromEntries(files.map(file=>[file.name,file.name.endsWith('.png')?'Completed':'Error']))}));
 };
 const renderStatus=(file,options)=>{
   const status=statuses[file.name]??'Pending';
   return h('div',{'data-file':file.name},h('span',null,file.name),
     h(Badge,{'data-status':status,value:status,severity:status==='Error'?'danger':status==='Completed'?'success':'warning'}),
     h('button',{onClick:event=>options.onRemove(event),'aria-label':'Remove '+file.name},'Remove'));
 };
 return h('section',{id:name},h(FileUpload,{ref,customUpload:true,uploadHandler:upload,multiple:true,name:'files[]',itemTemplate:showCustomMarks?renderStatus:undefined}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
 h(Upload,{name:'stock'}),h(Upload,{name:'custom-status',showCustomMarks:true})));
`;

const files = (names) => names.map((name) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from('local fixture file') }));

async function verify(page, url, mode, scheme) {
    const errors = [],
        posts = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (req) => {
        if (req.method() === 'POST') posts.push(req.url());
    });
    await page.goto(url);
    const stock = page.locator('#stock');
    const custom = page.locator('#custom-status');
    for (const section of [stock, custom]) {
        await section.locator('input[type=file]').setInputFiles(files(['accepted.png', 'rejected.jpg']));
        await section
            .getByRole('button', { name: 'Upload', exact: true })
            .or(section.locator('button').filter({ hasText: /^Upload$/ }))
            .click();
    }
    const stockRows = stock.locator('.p-fileupload-row');
    const row = (name) => stockRows.filter({ hasText: name }).locator('.p-fileupload-file-badge');
    assert.equal(await row('accepted.png').textContent(), 'Completed', 'explicitly uploaded files show stock Completed');
    assert.equal(await row('rejected.jpg').textContent(), 'Pending', 'stock pending array has no custom error state');
    const marks = (name) => custom.locator('[data-file="' + name + '"] [data-status]');
    assert.equal(await marks('accepted.png').textContent(), 'Completed');
    assert.equal(await marks('rejected.jpg').textContent(), 'Error');
    assert.ok(await marks('rejected.jpg').evaluate((el) => el.classList.contains('p-badge-danger')));
    await custom.locator('input[type=file]').setInputFiles(files(['second.png']));
    await custom
        .getByRole('button', { name: 'Upload', exact: true })
        .or(custom.locator('button').filter({ hasText: /^Upload$/ }))
        .click();
    assert.equal(await marks('second.png').textContent(), 'Completed');
    assert.equal(await marks('accepted.png').textContent(), 'Completed');
    assert.equal(await marks('rejected.jpg').textContent(), 'Error');
    assert.deepEqual(posts, []);
    assert.deepEqual(errors, []);
    return { mode, scheme, checks: ['Stock only supplies Pending/Completed state; ref plus itemTemplate preserve failed and completed rows with an application-owned Error badge and no implicit native XHR'] };
}
await runPackedAuraBrowser({ fixture, verify, name: 'fileupload-custom-status' });
