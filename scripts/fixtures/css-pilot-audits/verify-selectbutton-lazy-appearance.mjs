
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [controlPackage,pilotPackage,deps,output] = process.argv.slice(2).map(p=>path.resolve(p));
const local = createRequire(path.join(deps,'package.json'));
const {build} = await import(pathToFileURL(local.resolve('vite')));
const {chromium} = local('playwright-core');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking']});
const style = '#app *,#app *::before,#app *::after{transition:none!important} #app .audit-probe [data-pc-section="button"]{letter-spacing:1.75px;border-top-color:rgb(109,40,217)} body{margin:18px}';
const fields=['display','alignItems','gap','height','width','paddingInlineStart','paddingInlineEnd','paddingBlockStart','paddingBlockEnd','borderTopWidth','borderTopColor','borderInlineEndWidth','borderEndStartRadius','borderEndEndRadius','boxShadow','outlineWidth','outlineStyle','outlineColor','opacity','color','backgroundColor','fontSize','letterSpacing'];

function appSource(mode, unstyled) {
 return [
 mode==='static'?"import '@mantle-ui/react/themes/aura.css';":"import { Aura } from '@mantle-ui/react/themes';",
 "import './app.css';",
 "import { createElement as h, useState } from 'react';",
 "import { createRoot } from 'react-dom/client';",
 "import { MantleProvider } from '@mantle-ui/react/api';",
 "import { SelectButton } from '@mantle-ui/react/selectbutton';",
 "const options=[{label:'Alpha', value:'a'},{label:'Beta',value:'b'},{label:'Disabled',value:'d',disabled:true}];",
 "function Audit(){ const [value,setValue]=useState('a'); const [Late,setLate]=useState(null);",
 "const shared={options,value,onChange:e=>setValue(e.value),allowEmpty:false,optionDisabled:'disabled'};",
 "return h('main',null,h('section',{id:'probe',className:'audit-probe'},h(SelectButton,shared)),",
 "h('section',{id:'invalid'},h(SelectButton,{...shared,invalid:true})),",
 "h('output',{id:'choice'},value),",
 "h('button',{id:'load',onClick:()=>import('@mantle-ui/react/button').then(m=>{window.auditLateEvaluated=true;setLate(()=>m.Button)})},'Load actual Button'),",
 "h('aside',null,Late&&h(Late,{label:'Actual late Button'}))); }",
 "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{cssTransition:false,unstyled:"+unstyled+",theme:"+(mode==='runtime'?'{preset:Aura}':'undefined')+"}},h(Audit)));"
 ].join('\n');
}

function mime(url){return url.endsWith('.html')?'text/html':url.endsWith('.css')?'text/css':url.endsWith('.js')?'text/javascript':'application/octet-stream';}
async function buildAndServe(label,pkg,mode,unstyled){
 const folder=path.join(output,label+'-'+mode+(unstyled?'-unstyled':''));
 await mkdir(folder,{recursive:true});
 await writeFile(path.join(folder,'index.html'),'<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"></head><body><div id="app"></div><script type="module" src="/main.js"></script></body></html>');
 await writeFile(path.join(folder,'app.css'),style);
 await writeFile(path.join(folder,'main.js'),appSource(mode,unstyled));
 const result=await build({root:folder,configFile:false,logLevel:'error',resolve:{alias:[{find:'@mantle-ui/react',replacement:pkg}],dedupe:['react','react-dom']},build:{write:false,cssCodeSplit:true}});
 const assets=new Map(result.output.map(x=>['/'+x.fileName,x.type==='chunk'?x.code:x.source]));
 const chunks=result.output.filter(x=>x.type==='chunk');
 const entry=chunks.find(x=>x.isEntry);
 const recursive=new Set([entry.fileName]);
 for(const name of recursive){
  const found=chunks.find(x=>x.fileName===name);
  (found?.imports||[]).forEach(n=>recursive.add(n));
 }
 const hasButton=chunk=>Object.keys(chunk.modules).some(m=>/\/button\/button\.(?:esm\.js|browser\.mjs|js)$/i.test(m.replaceAll('\\','/')));
 const moduleFiles=chunks.filter(hasButton).map(x=>x.fileName);
 assert.ok(moduleFiles.length, 'Expected real Button emitted in built consumer');
 assert.ok(moduleFiles.every(n=>!recursive.has(n)), 'Real Button should not be in any eager consumer/dependency chunk');
 const server=createServer((req,res)=>{
   const key=new URL(req.url,'http://127.0.0.1').pathname;
   const file=key==='/'?'/index.html':key;
   if(!assets.has(file)){res.writeHead(404).end();return;}
   res.writeHead(200,{'content-type':mime(file)+'; charset=utf-8'}).end(assets.get(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {server,moduleFiles};
}

const paint = el => el.evaluate((node, names) => {
 const s=getComputedStyle(node), box=node.getBoundingClientRect();
 return { css:Object.fromEntries(names.map(k=>[k,s[k]])), libClass:node.classList.contains('p-button'), pressed:node.getAttribute('aria-pressed'),disabled:node.getAttribute('aria-disabled'),focusVisible:node.matches(':focus-visible'),box:[box.width,box.height] };
},fields);
const compare=(before,after,prefix='')=>{
 if(before&&after&&typeof before==='object'&&typeof after==='object')return Object.keys(before).flatMap(k=>compare(before[k],after[k],prefix+'/'+k));
 return Object.is(before,after)?[]:[{key:prefix,before,after}];
};
async function stabilize(page) {
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
async function snapshot(page) {
 const scope=page.locator('#probe');
 const normal=scope.getByRole('button',{name:'Alpha'});
 const selected=scope.getByRole('button',{name:'Beta'});
 const disabled=scope.getByRole('button',{name:'Disabled'});
 await page.mouse.move(0,0);
 await page.evaluate(()=>document.activeElement?.blur());
 await stabilize(page);
 const paints={ normal:await paint(normal),selected:await paint(selected),disabled:await paint(disabled),invalid:await paint(page.locator('#invalid').getByRole('button',{name:'Alpha'})) };
 await normal.hover();
 await stabilize(page);
 paints.hover=await paint(normal);
 await page.mouse.move(0,0);
 // Tab establishes keyboard modality, then focus the probe without clicks.
 await page.keyboard.press('Tab');
 await normal.focus();
 await stabilize(page);
 paints.focus=await paint(normal);
 assert.equal(paints.focus.focusVisible,true,'target took keyboard-visible focus');
 return paints;
}
async function verify(server,files,scheme,unstyled) {
 const page=await browser.newPage({colorScheme:scheme});
 const requests=[];
 const errors=[];
 page.on('request',req=>requests.push(new URL(req.url()).pathname));
 page.on('pageerror',err=>errors.push(err.message));
 try{
  await page.goto('http://127.0.0.1:'+server.address().port);
  const scope=page.locator('#probe');
  const beta=scope.getByRole('button',{name:'Beta'});
  await beta.click();
  await scope.getByRole('button',{name:'Disabled'}).click({force:true});
  assert.equal(await page.locator('#choice').textContent(),'b');
  await page.evaluate(()=>document.fonts.ready);
  const before=await snapshot(page);
  assert.equal(await page.evaluate(()=>!!window.auditLateEvaluated),false);
  assert.ok(files.every(f=>!requests.includes('/'+f)),'no Button chunk requested during cold select route');
  const cold=requests.slice();
  await page.locator('#load').click();
  await page.getByRole('button',{name:'Actual late Button'}).waitFor();
  await stabilize(page);
  assert.equal(await page.evaluate(()=>!!window.auditLateEvaluated),true);
  assert.ok(files.every(f=>requests.includes('/'+f)),'real Button chunk requested after explicit import');
  assert.equal(await page.locator('#choice').textContent(),'b');
  const after=await snapshot(page);
  const drift=compare(before,after);
  const appOverride=['normal','selected','disabled','hover','focus'].every(k=>before[k].css.letterSpacing==='1.75px'&&after[k].css.letterSpacing==='1.75px'&&before[k].css.borderTopColor==='rgb(109, 40, 217)'&&after[k].css.borderTopColor==='rgb(109, 40, 217)');
  const unstyledIsolation=!unstyled||Object.values(before).every(x=>!x.libClass&&x.css.paddingInlineStart==='0px')&&Object.values(after).every(x=>!x.libClass&&x.css.paddingInlineStart==='0px');
  assert.deepEqual(errors,[]);
  return {scheme,unstyled,cold,late:requests.slice(cold.length),appOverride,unstyledIsolation,before,after,drift};
 } finally {await page.close();}
}
const results=[];
try{
 for(const [label,pkg] of [['baseline',controlPackage],['pilot',pilotPackage]]) {
  for(const [mode,unstyled] of [['static',false],['runtime',false],['static',true],['runtime',true]]) {
   try {
    const {server,moduleFiles}=await buildAndServe(label,pkg,mode,unstyled);
    try {
     for(const scheme of ['light','dark']){
      try {results.push({label,mode,moduleFiles,...await verify(server,moduleFiles,scheme,unstyled)});}
      catch(error){results.push({label,mode,scheme,unstyled,error:String(error.stack||error)});}
     }
    } finally {await new Promise(resolve=>server.close(resolve));}
   } catch(error){results.push({label,mode,unstyled,error:String(error.stack||error)});}
   const folder=path.join(output,'report.json');
   await writeFile(folder,JSON.stringify(results,null,2));
  }
 }
 for(const item of results){
  const prod=item.label==='pilot'?results.find(r=>r.label==='baseline'&&r.mode===item.mode&&r.unstyled===item.unstyled&&r.scheme===item.scheme):null;
  if(prod?.before&&item.before)item.baselineColdDiff=compare(prod.before,item.before);
  console.log(JSON.stringify({name:item.label,mode:item.mode,scheme:item.scheme,unstyled:item.unstyled,error:item.error,button:item.moduleFiles,appOverride:item.appOverride,unstyledIsolation:item.unstyledIsolation,drift:item.drift?.map(x=>x.key),parity:item.baselineColdDiff?.map(x=>x.key)}));
 }
 await writeFile(path.join(output,'report.json'),JSON.stringify(results,null,2));
 const good=results.filter(x=>x.label==='baseline');
 assert.equal(good.length,8);
 assert.ok(good.every(x=>!x.error && x.appOverride && x.unstyledIsolation && !x.drift.length),'baseline behavior/paint must be invariant across late Button import');
} finally {await browser.close();}


