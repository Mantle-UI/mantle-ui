import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';

const lab=path.resolve(process.argv[2]);
const require=createRequire(path.join(process.env.MANTLE_TEST_PLAYWRIGHT_FROM,'package.json'));
const type=process.env.MANTLE_TEST_BROWSER_ENGINE||'chromium';
const browser=await require('playwright-core')[type].launch(type==='chromium'?{ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe' }:undefined);
const cases=[
   ['full-aura-static-base','light'],['prototype-aura-static-base','light'],
   ['full-aura-static-base','dark'],['prototype-aura-static-base','dark'],
   ['full-aura-static-composite','dark'],['prototype-aura-static-composite','dark'],
   ['full-lara-light-subpath','light'],['prototype-lara-light-subpath','light'],
   ['full-lara-dark-subpath','dark'],['prototype-lara-dark-subpath','dark'],
   ['full-runtime-base','light'],['prototype-runtime-base','light'],
   ['full-runtime-base','dark'],['prototype-runtime-base','dark'],
   ['full-runtime-composite','dark'],['prototype-runtime-composite','dark']
];
const typeFromFile=name=>name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':'application/octet-stream';
let root;
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const name=url.pathname==='/'?'index.html':url.pathname.replace(/^\//,'');
    assert.ok(!name.includes('..'));
    const bytes=await readFile(path.join(root,name));
    res.writeHead(200,{'content-type':typeFromFile(name)});
    res.end(bytes);
  }catch(error){res.writeHead(404);res.end('Not Found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const endpoint='http://127.0.0.1:'+server.address().port;
const r=[];
const read=(page,sel)=>page.evaluate(sel=>{
   const el=document.querySelector(sel);
   if(!el)return null;
   const s=getComputedStyle(el),b=el.getBoundingClientRect();
   return { background:s.backgroundColor,color:s.color,border:s.borderColor,radius:s.borderTopLeftRadius,
      outline:s.outlineStyle+' '+s.outlineColor,shadow:s.boxShadow, padding:s.padding, direction:s.direction,letterSpacing:s.letterSpacing,
      display:s.display,w:b.width,h:b.height,margin:s.margin, gap:s.gap};
},sel);
try{
  for(const [fixture,scheme] of cases){
    root=path.join(lab,'apps',fixture,'dist');
    const page=await browser.newPage({colorScheme:scheme,viewport:{width:720,height:540}});
    const fileRequests=[],errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',x=>{const p=new URL(x.url()).pathname;if(p.endsWith('.css'))fileRequests.push(p);});
    await page.route('**/*.css',async route=>{
      await new Promise(r=>setTimeout(r,140)); // expose missing initial CSS or unsynchronized lazy CSS
      await route.continue();
    });
    try {
      await page.goto(endpoint+'/?rtl');
      const launch=page.locator('#launch'), dialog=page.getByRole('dialog',{name:'Lazy confirmation'});
      await launch.waitFor();
      await page.waitForFunction(()=>window.firstVisible['#launch']);
      const initStyles=[...fileRequests]; await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(325); const cold=await read(page,'#launch');
      const unstyled=await read(page,'#unstyled'), unstyledIcon=await read(page,'#unstyled i,#unstyled span');
      const disabled=await read(page,'#disabled');
      const grouped=await read(page,'#group-button');
      const split=await read(page,'#split .p-splitbutton-menubutton');
      await launch.focus(); const focus=await read(page,'#launch');
      await launch.hover(); await page.waitForTimeout(220); const hover=await read(page,'#launch');
      await page.mouse.down(); await page.waitForTimeout(220); const active=await read(page,'#launch'); await page.mouse.up();
      await dialog.waitFor();
      await page.waitForFunction(()=>window.firstVisible['.p-dialog']); await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(275);
      const whenLaunched=await read(page,'.p-dialog'), dlgHeader=await read(page,'.p-dialog-header'),dlgFooter=await read(page,'.p-dialog-footer .p-button:nth-child(2)');
      const portal=await dialog.evaluate(e=>!document.querySelector('#app').contains(e));
      const out=page.locator('#out');
      await page.getByRole('textbox',{name:'Draft'}).fill('pending');
      await dialog.getByRole('button',{name:'First action'}).click();
      await out.filter({hasText:'first'}).waitFor();
      await dialog.getByRole('button',{name:'Close'}).click();await dialog.waitFor({state:'hidden'});
      await out.filter({hasText:'closed'}).waitFor();
      const scope=await page.locator('#launch').getAttribute('data-mantle-theme-scope');
      const sheets=await page.evaluate(()=>[...document.querySelectorAll('style[data-mantle-theme]')].map(e=>({
        bytes:e.textContent.length, canonicalDialogRules:e.textContent.includes('.p-dialog > .p-dialog-header'),canonicalButtonRules:e.textContent.includes('.p-button-text'),
      })));
      const seen=await page.evaluate(()=>window.firstVisible);
      r.push({fixture,scheme,initStyles,allStyles:fileRequests,seen,portal,scope,cold,disabled,unstyled,unstyledIcon,grouped,split,focus,hover,active,whenLaunched,dlgHeader,dlgFooter,sheets,errors});
    } catch(e){r.push({fixture,scheme,error:e.message.slice(0,1250),fileRequests,errors});}
    finally{await page.close();}
    console.log(JSON.stringify(r.at(-1)));
    await writeFile(path.join(lab,'browser-'+type+'.json'),JSON.stringify(r,null,2));
  }
} finally { await browser.close(); await new Promise(r=>server.close(r)); }
