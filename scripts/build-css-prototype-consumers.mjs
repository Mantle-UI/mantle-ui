import assert from 'node:assert/strict';
import { mkdir,readFile,writeFile,readdir,symlink,stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const lab=path.resolve(process.argv[2]);
const testRoot=process.env.MANTLE_TEST_VITE_FROM;
const req=createRequire(path.join(testRoot,'package.json'));
const {build}=await import(pathToFileURL(req.resolve('vite')));
const roots={legacy:path.join(lab,'v10-lara/package'),full:path.join(lab,'v11-full/package'),prototype:path.join(lab,'candidate/package')};
const appCases=[
  ['legacy-lara-light','legacy','resources/themes/lara-light-blue/theme.css'],
  ['legacy-lara-dark','legacy','resources/themes/lara-dark-blue/theme.css'],
  ['full-lara-light','full','themes/lara-light-blue.css'],
  ['full-lara-dark','full','themes/lara-dark-blue.css'],
  ['full-aura-static','full','themes/aura.css'],
  ['prototype-lara-light','prototype','themes/lara-light-blue.css'],
  ['prototype-lara-dark','prototype','themes/lara-dark-blue.css'],
  ['prototype-aura-static','prototype','themes/aura.css'],
  ['full-runtime','full',null],
  ['prototype-runtime','prototype',null]
];
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mantle production consumer fixture</title></head><body style="background:#858585"><div id="app"></div><script type="module" src="/main.mjs"></script></body></html>';
const script=(css,legacy,composites,subpath)=>`
import React,{createElement as h,useState,lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {Button,MantleProvider${composites?',SplitButton':''}} from '@mantle-ui/react';

${css?"import '@mantle-ui/react/"+css+"';":"import {Aura,definePreset} from '@mantle-ui/react/themes'; const scoped=definePreset(Aura,{components:{button:{root:{borderRadius:'17px'}}},css:'.consumer-custom-marker{letter-spacing: 3px}'});"}
const Dialog=lazy(()=>import('@mantle-ui/react/dialog').then(module=>({default:module.Dialog})));
if(location.search.includes('rtl'))document.documentElement.dir='rtl';
const seen={};
function snapshot(name){
 const target = document.querySelector(name);
 if (!target)return;
 const cs=getComputedStyle(target);
 if (!seen[name])seen[name]={ background: cs.backgroundColor,border:cs.borderColor,radius:cs.borderTopLeftRadius };
}
function frame(){snapshot('#launch');snapshot('.p-dialog');requestAnimationFrame(frame);}requestAnimationFrame(frame);
window.firstVisible=seen;
function App(){
 const [open,setOpen]=useState(false);
 const [handled,setHandled]=useState('');
 const configuration={cssTransition:false,ripple:true,${css?'':'theme:{preset:scoped},'}};
 return h(MantleProvider,{value:configuration},h('section',null,
   h(Button,{id:'launch',className:'consumer-custom-marker',label:'Open lazy dialog',severity:'secondary',onClick:()=>setOpen(true)}),
   h(Button,{id:'disabled',label:'Disabled',disabled:true,icon:'placeholder'}),
   h(Button,{id:'unstyled',label:'Unstyled',unstyled:true,icon:'placeholder'}),
   ${composites?"h('div',{className:'p-inputgroup'},h('span',{className:'p-inputgroup-addon'},'Prefix'),h(Button,{id:'group-button',label:'Group action'})),h(SplitButton,{id:'split',label:'Split action',model:[{label:'Nested'}]}),":''}
   h(Suspense,{fallback:h('div',{id:'busy'},'Loading')},
       open&&h(Dialog,{visible:true,modal:true,modalMask:true,header:'Lazy confirmation',onHide:()=>{setOpen(false);setHandled('closed')},footer:h(React.Fragment,null,h(Button,{label:'First action',onClick:()=>setHandled('first')}),h(Button,{label:'Second action',severity:'secondary'}))},h('input',{'aria-label':'Draft'}))),
   h('output',{id:'out'},handled)));
}
createRoot(document.querySelector('#app')).render(h(App));
`;
const results={};
for(const [id,pkgName,css] of appCases){
  for(const variant of id.includes('aura-static')||id.includes('runtime')?['base','subpath','composite']:['base','subpath']){
    const directory=path.join(lab,'apps',id+'-'+variant);
    const scope=path.join(directory,'node_modules','@mantle-ui');
    await mkdir(scope,{recursive:true});
    const link=path.join(scope,'react');
    try{await symlink(roots[pkgName],link,'junction');}catch(error){if(error.code!=='EEXIST')throw error;}
    await writeFile(path.join(directory,'package.json'),'{"name":"mantle-css-pilot-consumer","private":true,"type":"module"}');
    await writeFile(path.join(directory,'index.html'),html);
    const source=script(css,pkgName==='legacy',variant==='composite'); await writeFile(path.join(directory,'main.mjs'),variant==='subpath'?source.replace(`import {Button,MantleProvider} from '@mantle-ui/react';`,`import {Button} from '@mantle-ui/react/button'; import {MantleProvider} from '@mantle-ui/react/api';`):source);
    const res=await build({root:directory,configFile:false,logLevel:'error'});
    const output=(Array.isArray(res)?res:[res]).flatMap(result=>result.output);
    const chunks=output.filter(x=>x.type==='chunk');
    const assets=output.filter(x=>x.type==='asset'&&x.fileName.endsWith('.css'));
    const initial=new Set();
    function visit(chunk) {
      if(!chunk||initial.has(chunk)) return;
      initial.add(chunk);
      for(const name of chunk.imports) visit(chunks.find(test=>test.fileName===name));
    }
    visit(chunks.find(x=>x.isEntry));
    const initialCss=new Set([...initial].flatMap(x=>[...x.viteMetadata.importedCss]));
    const summarize=(files,isChunk)=>files.map(x=>({file:x.fileName,size:Buffer.byteLength(isChunk?x.code:x.source),gzip:gzipSync(isChunk?x.code:x.source).length}));
    const initialJs=summarize(chunks.filter(x=>initial.has(x)),true),lazyJs=summarize(chunks.filter(x=>!initial.has(x)),true);
    const initialStyles=summarize(assets.filter(x=>initialCss.has(x.fileName)),false),lazyStyles=summarize(assets.filter(x=>!initialCss.has(x.fileName)),false);
    const used=chunks.flatMap(x=>Object.entries(x.modules).filter(([,v])=>v.renderedLength>0).map(([m])=>m)).filter(x=>x.includes('.browser.'));
    results[id+'-'+variant]={initialJs,lazyJs,initialStyles,lazyStyles,used};
    console.log(JSON.stringify({fixture:id+'-'+variant,initialJs,initialStyles,lazyJs,lazyStyles,used}));
    await writeFile(path.join(lab,'build-metrics.json'),JSON.stringify(results,null,2));
  }
}
