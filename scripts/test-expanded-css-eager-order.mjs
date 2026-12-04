import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFile,readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';

const lab=path.resolve(process.argv[2]);
const requireAt=createRequire(path.join(process.env.MANTLE_TEST_VITE_FROM,'package.json'));
const {build}=await import(pathToFileURL(requireAt.resolve('vite')));
const browserRequire=createRequire(path.join(process.env.MANTLE_TEST_PLAYWRIGHT_FROM,'package.json'));
const ids=['installed-mixed-full','installed-mixed-expanded'];
const order=process.env.MANTLE_PILOT_EAGER_ORDER||'before';
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mantle mixed consumer</title></head><body><main id="app"></main><script type="module" src="/main.mjs"></script></body></html>';
const entry=`
import React,{createElement as h,lazy,Suspense,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button,MantleProvider,Dropdown,InputNumber,InputTextarea,InputText,DataTable,Column} from '@mantle-ui/react';
import '@mantle-ui/react/themes/aura.css';
import './author.css';
const Cal=lazy(()=>import('@mantle-ui/react/calendar').then(({Calendar})=>({default:Calendar})));
const opts=new URL(location.href).searchParams;
document.documentElement.dir=opts.get('dir')||'ltr';
if(opts.has('author')) document.documentElement.classList.add('author-regression');
const group=(id,addon,...items)=>h('div',{id,className:'p-inputgroup'},h('span',{id:id+'-addon',className:'p-inputgroup-addon'},addon),items);
const rows=[{id:'one',name:'Alpha'},{id:'two',name:'Beta'},{id:'three',name:'Gamma'}];
const selectedDate=new Date(2026,1,16,12);
function App(){
 const [active,setActive]=useState(false),[amount,setAmount]=useState(15),[pick,setPick]=useState('EUR'),[date,setDate]=useState(selectedDate),[selection,select]=useState(null);
 return h(MantleProvider,{value:{cssTransition:false,ripple:true}},h('section',{id:'composite',style:{maxWidth:550,margin:'12px auto',display:'grid',gap:12}},
      h(DataTable,{id:'table',value:rows,dataKey:'id',stripedRows:true,selectionMode:'single',selection,onSelectionChange:e=>select(e.value)},h(Column,{field:'name',header:'Name',sortable:true})),
      group('currency-row','$',h(Dropdown,{id:'currency',inputId:'currency-input',value:pick,options:['EUR','USD'],placeholder:'Currency',onChange:e=>setPick(e.value)}),h(Button,{id:'apply',label:'Apply'})),
      group('number-row','Qty',h(InputNumber,{id:'amount',inputId:'amount-input',value:amount,invalid:true,showButtons:true,buttonLayout:'horizontal',onValueChange:e=>setAmount(e.value)})),
      h(InputTextarea,{id:'notes',defaultValue:'Notes',rows:2}),
      h('span',{className:'p-float-label'},h(InputText,{id:'raw-float',defaultValue:'Filled'}),h('label',{htmlFor:'raw-float'},'Raw float')),
      h(Button,{id:'open-date',label:'Load date editor',onClick:()=>setActive(true)}),
      h(Suspense,{fallback:h('div',{id:'busy'},'Loading')},active&&group('date-row','Date',h(Cal,{id:'date',inputId:'date-input',value:date,showIcon:true,viewDate:selectedDate,onChange:e=>setDate(e.value)}))),
      h('output',{id:'result'},JSON.stringify({amount,pick,date:date?.toISOString().slice(0,10),selection:selection?.name}))));
}
createRoot(document.querySelector('#app')).render(h(App));
`;
const authorCss='.author-regression .p-datepicker table td span { color: rgb(71, 3, 92); }\n.component-placeholder { display:none; }';
const metrics={};
for(const id of ids){
    const root=path.join(lab,'apps',id);
    await writeFile(path.join(root,'index.html'),html);
    const originalLazy="const Cal=lazy(()=>import('@mantle-ui/react/calendar').then(({Calendar})=>({default:Calendar})));";
    const definition="import {Calendar as Cal} from '@mantle-ui/react/calendar';";
    let authorEntry=entry.replace(originalLazy,'');
    if(order==='before') authorEntry=authorEntry.replace("import '@mantle-ui/react/themes/aura.css';",definition+"\nimport '@mantle-ui/react/themes/aura.css';");
    else authorEntry=authorEntry.replace("import './author.css';","import './author.css';\n"+definition);
    await writeFile(path.join(root,'main.mjs'),authorEntry);
    await writeFile(path.join(root,'author.css'),authorCss);
    const out=await build({root,configFile:false,logLevel:'error'});
    const chunks=out.output.filter(file=>file.type==='chunk'), css=out.output.filter(file=>file.type==='asset'&&file.fileName.endsWith('.css'));
    const initial=new Set();
    function visit(chunk){
        if(!chunk||initial.has(chunk))return;
        initial.add(chunk);
        chunk.imports.forEach(id=>visit(chunks.find(c=>c.fileName===id)));
    }
    visit(chunks.find(chunk=>chunk.isEntry));
    const styles=new Set([...initial].flatMap(chunk=>[...chunk.viteMetadata.importedCss]));
    const summarize=(entries,isJs)=>entries.map(chunk=>({file:chunk.fileName,raw:Buffer.byteLength(isJs?chunk.code:chunk.source),gzip:gzipSync(isJs?chunk.code:chunk.source).length}));
    metrics[id]={initialJs:summarize(chunks.filter(chunk=>initial.has(chunk)),true),lazyJs:summarize(chunks.filter(chunk=>!initial.has(chunk)),true),initialCss:summarize(css.filter(sheet=>styles.has(sheet.fileName)),false),lazyCss:summarize(css.filter(sheet=>!styles.has(sheet.fileName)),false),
       resolvedOwners:[...new Set(chunks.flatMap(chunk=>Object.keys(chunk.modules)).filter(id=>id.includes('.browser.mjs')).map(id=>id.split('/').at(-1)))]};
}
console.log(JSON.stringify({metrics}));
await writeFile(path.join(lab,'expanded-eager-'+order+'-metrics.json'),JSON.stringify(metrics,null,2));
let root;
const server=createServer(async(req,res)=>{
    const pathname=new URL(req.url,'http://127.0.0.1').pathname;
    const asset=pathname==='/'?'index.html':pathname.slice(1);
    const mime=asset.endsWith('.js')?'text/javascript':asset.endsWith('.css')?'text/css':'text/html';
    try{assert.ok(!asset.includes('..'));res.writeHead(200,{'content-type':mime});res.end(await readFile(path.join(root,asset)));}catch(error){res.end('Not Found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const snap=(page,selectors)=>page.evaluate(list=>Object.fromEntries(list.map(id=>{
    const el=document.querySelector(id);if(!el)throw Error('Missing '+id);
    const s=getComputedStyle(el),b=el.getBoundingClientRect();
    const keys=['box-sizing','display','direction','visibility','background-color','color','border-top-color','border-top-width','border-inline-start-width','border-inline-end-width','border-top-left-radius','border-top-right-radius','padding-inline-start','padding-inline-end','box-shadow','outline-style','outline-color','outline-width','font-size','line-height','opacity','transform'];
    return [id,{css:Object.fromEntries(keys.map(k=>[k,s.getPropertyValue(k)])),geometry:[b.x,b.y,b.width,b.height].map(n=>Number(n.toFixed(2)))}];
})),selectors);
const type=process.env.MANTLE_TEST_BROWSER_ENGINE||'chromium';
const browser=await browserRequire('playwright-core')[type].launch(type==='chromium'?{ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe' }:undefined);
const cases=[['dark','ltr',880,true]];
const all={};
try{
    for(const [scheme,dir,width,author] of cases){
        const id=[scheme,dir,width,author].join('-');
        all[id]={};
        for(const target of ids){
            const page=await browser.newPage({colorScheme:scheme,viewport:{width,height:720}});
            const errors=[],styles=[];
            page.on('pageerror',err=>errors.push(err.message));
            page.on('response',resp=>{const p=new URL(resp.url()).pathname;if(p.endsWith('.css'))styles.push(p);});
            root=path.join(lab,'apps',target,'dist');
            const wait=async()=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(210);};
            try{
                await page.route('**/*.css',async route=>{await new Promise(r=>setTimeout(r,140));await route.continue();});
                await page.goto(url+'/?dir='+dir+(author?'&author=1':''));
                // Compare stable property winners, with dedicated transition/first-paint probes kept separate.
                await page.addStyleTag({content:'*, *::before, *::after { transition:none !important; animation-duration:0s !important; }'});
                await page.locator('#composite tbody tr').first().waitFor();await wait();
                const rest=await snap(page,['#composite tbody tr:nth-child(2)','#currency-row','#currency-row-addon','#currency .p-dropdown-trigger','#apply','#amount .p-inputnumber-input','#amount .p-inputnumber-button-up','#notes','.p-float-label label']);
                const initialStyles=[...styles];
                await page.getByText('Beta',{exact:true}).click();
                await page.locator('#result').filter({hasText:'Beta'}).waitFor();
                const selected=await snap(page,['#composite tbody tr:nth-child(2)']);
                await page.locator('#amount-input').focus();await wait();
                const focused=await snap(page,['#amount-input','#amount .p-inputnumber-button-up']);
                await page.locator('#amount .p-inputnumber-button-up').click();
                await page.locator('#amount-input').evaluate(node=>node.blur());
                await page.locator('#currency .p-dropdown-trigger').click();
                await page.getByRole('option',{name:'USD'}).click();
                await page.locator('#result').filter({hasText:'USD'}).waitFor();
                await page.locator('#open-date').click();await page.locator('#date-input').waitFor();await wait();
                const lazy=await snap(page,['#date-row','#date-row-addon','#date-input','#date .p-datepicker-trigger']);
                await page.locator('#date .p-datepicker-trigger').click();await page.locator('.p-datepicker').waitFor();await wait();
                const popup=await snap(page,['.p-datepicker','.p-datepicker table td','.p-datepicker table td span.p-highlight','.p-datepicker .p-datepicker-next']);
                const bodyPortal=await page.locator('.p-datepicker').evaluate(el=>!document.querySelector('#app').contains(el));
                await page.keyboard.press('Escape');
                await page.locator('.p-datepicker').waitFor({state:'hidden'});
                all[id][target]={rest,selected,focused,lazy,popup,initialStyles,allStyles:styles,errors,bodyPortal};
            }catch(error){all[id][target]={error:error.message.slice(0,1200),errors};}
            finally{await page.close();}
        }
        const baseline=all[id][ids[0]],experiment=all[id][ids[1]];
        const differences=[];
        if(!baseline.error&&!experiment.error){
            for(const phase of ['rest','selected','focused','lazy','popup']){
                for(const [sel,state] of Object.entries(baseline[phase])){
                    const next=experiment[phase][sel];
                    for(const [key,value] of Object.entries(state.css))if(value!==next.css[key])differences.push({phase,sel,key,baseline:value,new:next.css[key]});
                    for(let i=0;i<state.geometry.length;i++)if(Math.abs(state.geometry[i]-next.geometry[i])>.15)differences.push({phase,sel,key:['x','y','w','h'][i],baseline:state.geometry[i],new:next.geometry[i]});
                }
            }
        }
        all[id].summary={differences,baselineError:baseline.error,experimentError:experiment.error,portal:experiment.bodyPortal,cssRequests:experiment.allStyles,jsErrors:experiment.errors};
        console.log(JSON.stringify({type,id,...all[id].summary}));
        await writeFile(path.join(lab,'expanded-eager-'+order+'-'+type+'.json'),JSON.stringify(all,null,2));
    }
}finally{await browser.close();await new Promise(r=>server.close(r));}
