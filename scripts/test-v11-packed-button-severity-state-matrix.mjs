// Button acceptance reconstructed from the local component audit; the old evidence is not reused as a result.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const severity=['primary','secondary','success','info','warning','danger','help','contrast'];
const variants=['solid','outlined','text','link'];
const ids=severity.flatMap(s=>variants.map(v=>s+'-'+v));
const out=process.env.MANTLE_TEST_SCREENSHOTS;
const executable=process.env.MANTLE_TEST_BROWSER;
assert.ok(out,'Set MANTLE_TEST_SCREENSHOTS to an audit directory.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable),
 'Set MANTLE_TEST_BROWSER explicitly to a non-Edge Chromium executable.');
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium','chromium');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '',/^[a-f0-9]{64}$/i,'Pass the SHA-256 of the exact consumer archive.');
const namedPresets=JSON.parse(await readFile(path.join(process.argv[2],'themes/presets.json'),'utf8')).map(({name})=>name);
const shippedPresets=['aura',...namedPresets.sort()];
assert.equal(namedPresets.length,58,'Review coverage when the number of named shipped themes changes.');
const presetNames=process.env.MANTLE_TEST_THEMES?.split(',') ?? shippedPresets;
assert.ok(presetNames.length && presetNames.every(name=>shippedPresets.includes(name)),'Unknown preset in this matrix.');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(out,{recursive:true});
const fixture = [
"import {createElement as h,useState,version as reactVersion} from 'react';",
"import {version as domVersion} from 'react-dom';",
"import {createRoot} from 'react-dom/client';",
"import {Button} from '@mantle-ui/react/button';",
"import {MantleProvider} from '@mantle-ui/react/api';",
"IMPORT_PRESET",
"const ids="+JSON.stringify(ids)+";",
"const clickCounts={},submitCounts={}; globalThis.counts=clickCounts; globalThis.submitCounts=submitCounts; globalThis.versions=[reactVersion,domVersion];",
"function Demo(){const [status,setStatus]=useState('enabled');globalThis.auditStatus=setStatus;",
"return h('form',{id:'demo','data-status':status,onSubmit:event=>{event.preventDefault(); const id=event.nativeEvent.submitter?.id; submitCounts[id]=(submitCounts[id]||0)+1;},style:{padding:'16px',width:760,background:'var(--mantle-content-background)',color:'var(--mantle-text-color)',fontFamily:'var(--mantle-font-family, sans-serif)'}},",
" h('button',{id:'start',type:'button',style:{position:'absolute',top:0,left:0,width:4,height:4,opacity:0},'aria-label':'Test anchor'}),",
" h('div',{id:'grid',style:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',alignItems:'center'}},ids.map(id=>{const [s,v]=id.split('-'); return h(Button,{key:id,id,type:'submit',label:s+' '+v,severity:s==='primary'?undefined:s,outlined:v==='outlined',text:v==='text',link:v==='link',disabled:status==='disabled',loading:status==='loading',onClick:()=>{clickCounts[id]=(clickCounts[id]||0)+1;}})})),",
" h('button',{id:'end',type:'button',style:{position:'absolute',top:0,right:0,width:4,height:4,opacity:0},'aria-label':'Test end'}))}",
"createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Demo)));"
].join('\n');

const capturePaint=(page,id=null)=>page.evaluate(id=>{
 const keys=['backgroundColor','color','borderTopColor','borderTopWidth','borderRadius','opacity','boxShadow','outlineColor','outlineStyle','outlineWidth','outlineOffset','textDecorationLine','fontFamily','fontSize','fontWeight','lineHeight','padding','height','width','cursor'];
 const paint=(el,pseudo)=>{const cs=getComputedStyle(el,pseudo);return keys.map(k=>cs[k]);};
 const buttons=id?[document.getElementById(id)]:document.querySelectorAll('#grid button');
 return Array.from(buttons,e=>({id:e.id,computed:paint(e),displayChildren:[...e.children].map(c=>[c.tagName,paint(c)]),disabled:e.disabled}));
},id);
const referenceCanvases=new Map();
const activeId=page=>page.evaluate(()=>document.activeElement?.id);
const activationCounts=(page,id)=>page.evaluate(id=>[globalThis.counts[id]||0,globalThis.submitCounts[id]||0],id);
async function verify(page,url,mode,scheme,theme){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('#grid button').first().waitFor();
 const versions=await page.evaluate(()=>globalThis.versions);
 assert.ok(versions.every(version=>/^19\./.test(version)),'Verify the exact consumer under React and React DOM 19.');
 await page.addStyleTag({content:'*, *::before, *::after { animation-play-state:paused!important; transition:none!important; }'});
 await page.evaluate(()=>document.fonts.ready);
 const frameDut=page.locator('#demo');
 // Compare components on the same host surface. Record the original host paint
 // independently because runtime provider scope and classic document CSS differ.
 const canvasKey=theme+'/'+scheme;
 const originalCanvas=await frameDut.evaluate(element=>{
   for(let node=element;node;node=node.parentElement){
     const paint=getComputedStyle(node).backgroundColor;
     if(paint!=='transparent' && paint!=='rgba(0, 0, 0, 0)'){
       return paint;
     }
   }
   const probe=document.createElement('span');
   probe.style.color='Canvas';
   document.documentElement.append(probe);
   const canvas=getComputedStyle(probe).color;
   probe.remove();
   return canvas;
 });
 if(mode==='static'){
   referenceCanvases.set(canvasKey,originalCanvas);
 }
 const comparisonCanvas=referenceCanvases.get(canvasKey);
 assert.ok(comparisonCanvas,'Capture the classic host canvas before its runtime counterpart.');
 await frameDut.evaluate((element,color)=>{element.style.backgroundColor=color;},comparisonCanvas);
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const {root}=await cdp.send('DOM.getDocument',{depth:0});
 const {nodeIds}=await cdp.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector:'#grid button'});
 assert.equal(nodeIds.length, ids.length);
 const modeName=mode==='static'?'css':'tokens';
 const frames={}, paint={}, real={}, findings=[];
 const compareActual=async (id,index,state)=>{
   const [actual]=await capturePaint(page,id);
   if(JSON.stringify(actual)!==JSON.stringify(paint[state][index])){
     findings.push({id,state,actual,contactSheet:paint[state][index]});
   }
 };
 const mark=theme+'-'+scheme+'-button';
 const shots=async (state,forcedPseudoClasses)=>{
   await Promise.all(nodeIds.map(nodeId=>cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses})));
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const file=mark+'-'+modeName+'-'+state+'.png';
   const image=await frameDut.screenshot({path:path.join(out,file),caret:'hide'});
   frames[state]={file,sha256:createHash('sha256').update(image).digest('hex')};
   paint[state]=await capturePaint(page);
 };
 await page.mouse.move(0,0);
 await shots('rest',[]);
 await shots('hover',['hover']);
 await shots('focus',['focus','focus-visible']);
 await shots('pressed',['hover','focus','active']);
 await shots('space-pressed',['focus','focus-visible','active']);
 await Promise.all(nodeIds.map(nodeId=>cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:[]})));
 const bounds=await page.locator('#grid button').evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
 for(const [i,id] of ids.entries()){
   const [x,y]=bounds[i];
   await page.mouse.move(0,0);
   await page.locator('#start').focus();
   await compareActual(id,i,'rest');
   await page.mouse.move(x,y);
   await compareActual(id,i,'hover');
   await page.mouse.down();
   const realState=await page.evaluate(id=>{const e=document.getElementById(id);return [e.matches(':hover'),e.matches(':active')];},id);
   try{
     assert.deepEqual(realState,[true,true],id+' actual hover and press');
     await compareActual(id,i,'pressed');
     assert.deepEqual(await activationCounts(page,id),[0,0],id+' does not activate before pointer release');
   }finally{
     await page.mouse.up();
   }
   assert.deepEqual(await activationCounts(page,id),[1,1],id+' mouse activation and form submission');
   real[id]={pointer:true};
 }
 await page.mouse.move(0,0);
 await page.locator('#start').focus();
 for(const [i,id] of ids.entries()){
   await page.keyboard.press('Tab');
   assert.equal(await activeId(page),id,id+' is in real keyboard order');
   assert.equal(await page.locator('#'+id).evaluate(e=>e.matches(':focus-visible')),true,id+' keyboard focus-visible');
   await compareActual(id,i,'focus');
   await page.keyboard.down('Space');
   try{
     assert.equal(await page.locator('#'+id).evaluate(element=>element.matches(':active')),true,id+' native Space hold');
     await compareActual(id,i,'space-pressed');
     assert.deepEqual(await activationCounts(page,id),[1,1],id+' does not activate before Space release');
   }finally{
     await page.keyboard.up('Space');
   }
   assert.deepEqual(await activationCounts(page,id),[2,2],id+' Space activates exactly once');
   await page.keyboard.press('Enter');
   assert.deepEqual(await activationCounts(page,id),[3,3],id+' Enter activates exactly once');
   real[id].keyboard=true;
 }
 for(const status of ['disabled','loading']){
   await page.evaluate(status=>globalThis.auditStatus(status),status);
   await page.waitForFunction(status=>document.querySelector('#demo').dataset.status===status,status);
   const inertBounds=await page.locator('#grid button').evaluateAll(nodes=>nodes.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
   await frameDut.locator('#grid button:disabled').last().waitFor();
   assert.equal(await frameDut.locator('#grid button:disabled').count(),ids.length);
   if(status==='loading')assert.equal(await frameDut.locator('#grid .p-button-loading-icon:visible').count(),ids.length);
   await page.mouse.move(0,0);
   await shots(status,[]);
   await shots(status+'-hover',['hover']);
   await Promise.all(nodeIds.map(nodeId=>cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:[]})));
   for(const [i,id] of ids.entries()){
     const [x,y]=inertBounds[i];
     await page.mouse.move(0,0);
     await compareActual(id,i,status);
     await page.mouse.move(x,y);
     await compareActual(id,i,status+'-hover');
     await page.mouse.click(x,y);
     await page.locator('#end').focus();
     await page.locator('#'+id).evaluate(element=>element.focus());
     assert.equal(await activeId(page),'end',id+' '+status+' rejects programmatic focus');
     await page.keyboard.press('Enter');
     await page.keyboard.press('Space');
     assert.deepEqual(await activationCounts(page,id),[3,3],id+' '+status+' blocks activation and form submission');
     real[id][status]=true;
   }
   await page.mouse.move(0,0);
   await page.locator('#start').focus();
   await page.keyboard.press('Tab');
   assert.equal(await activeId(page),'end',status+' skips all variants in Tab order');
 }
 assert.deepEqual(errors,[]);
 await cdp.detach();
 return {frames,paint,real,findings,versions,originalCanvas,comparisonCanvas,checks:[
  '8 severities x 4 variants each with rest, hover, keyboard focus, pointer and Space presses, disabled and loading, plus blocked hover',
  'trusted pointer click, Enter and Space activate and submit each variant exactly once',
  'disabled and loading are native non-activating and excluded from keyboard tab order across the grid'
 ]};
}
const report=await runPackedAuraBrowser({
 fixture,verify,name:'button-severity-state-matrix',presetNames,
 useInstalledPackage:process.env.MANTLE_TEST_INSTALLED_PACKAGE==='1',
 pageOptions:{viewport:{width:830,height:790},deviceScaleFactor:1}
});
const pairs=report.filter(({mode})=>mode==='static').map(css=>{
 const tokens=report.find(row=>row.mode==='runtime' && row.theme===css.theme && row.scheme===css.scheme);
 assert.ok(tokens,'Missing paired runtime context');
 const states=Object.keys(css.frames);
 return {
   theme:css.theme,scheme:css.scheme,
   hostCanvas:{static:css.originalCanvas,runtime:tokens.originalCanvas,comparison:css.comparisonCanvas},
   computedPaintDifferences:states.filter(state=>JSON.stringify(css.paint[state])!==JSON.stringify(tokens.paint[state])),
   imagesForReview:states.filter(state=>css.frames[state].sha256!==tokens.frames[state].sha256)
 };
});
const findings=report.flatMap(({theme,mode,scheme,findings})=>findings.map(finding=>({theme,mode,scheme,...finding})));
const summary={
 contexts:report.length,presetCount:presetNames.length,archiveSha256:process.env.MANTLE_TEST_ARCHIVE_SHA256,
 severityVariantScenarios:report.reduce((total,row)=>total+ids.length*Object.keys(row.frames).length,0),
 screenshots:report.reduce((total,row)=>total+Object.keys(row.frames).length,0),pairs,findings,
 limitation:'This verifies the severity/variant state grid on equivalent host canvases. Inspect unnormalized host differences separately, and review the contact sheets for intended appearance; parity alone is not visual sign-off.'
};
await writeFile(path.join(out,'button-severity-state-matrix.summary.json'),JSON.stringify(summary,null,2));
assert.equal(findings.length,0,'Contact sheets must reproduce real interaction paint.');
assert.ok(pairs.every(pair=>!pair.computedPaintDifferences.length),'CSS and tokenized Button paint differ.');
