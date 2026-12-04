const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const React=require('react');
const {renderToString}=require('react-dom/server');
const { Button }=require('@mantle-ui/react/button');
const { MantleProvider }=require('@mantle-ui/react/api');
const { Aura,createPresetCss,definePreset }=require('@mantle-ui/react/themes');
const lab=path.resolve(process.argv[2]);
const requireAt=require('node:module').createRequire(path.join(process.env.MANTLE_TEST_PLAYWRIGHT_FROM,'package.json'));

(async()=>{
 const cssHtml=await fs.readFile(path.join(lab,'apps/prototype-runtime-base/dist/index.html'),'utf8');
 const url=cssHtml.match(/<(?:link) rel="stylesheet"[^>]+href="([^"]+)"/)[1];
 const styles=await fs.readFile(path.join(lab,'apps/prototype-runtime-base/dist',url.slice(1)));
 const preset=definePreset(Aura,{components:{button:{root:{borderRadius:'17px'}}}});
 const markup=renderToString(React.createElement(MantleProvider,{value:{nonce:'pilot-fixed',theme:{preset}}},React.createElement(Button,{id:'ssr',label:'SSR Button',severity:'secondary'})));
 const scope=markup.match(/data-mantle-theme-scope="([^"]+)"/)?.[1];
 const variables=createPresetCss(preset,{selector:'[data-pilot-precompute]',variablesOnly:true});
 assert.ok(!variables.includes('.p-button:not('));
 const endpoint=http.createServer((req,res)=>{
   if(req.url===url){res.writeHead(200,{'content-type':'text/css'}).end(styles);return;}
   res.writeHead(200,{'content-type':'text/html','content-security-policy':"default-src 'none'; style-src 'self' 'nonce-pilot-fixed'"});
   res.end('<!doctype html><link rel="stylesheet" href="'+url+'"><style nonce="pilot-fixed">'+variables+'</style><section data-pilot-precompute>'+markup+'</section>');
 });
 await new Promise(r=>endpoint.listen(0,'127.0.0.1',r));
 try{
 const browser=await requireAt('playwright-core').chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  for(const colorScheme of ['light','dark']){
   const page=await browser.newPage({colorScheme});
   const errors=[];
   page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
   await page.goto('http://127.0.0.1:'+endpoint.address().port);
   const css=await page.locator('#ssr').evaluate(el=>{const s=getComputedStyle(el);return {background:s.backgroundColor,radius:s.borderTopLeftRadius,color:s.color,gap:s.gap}});
   assert.equal(css.radius,'17px');assert.equal(css.gap,'8px');
   assert.notEqual(css.background,'rgba(0, 0, 0, 0)');assert.deepEqual(errors,[]);
   console.log(JSON.stringify({colorScheme,css,errors,precomputedCssBytes:Buffer.byteLength(variables),presetRulesInInline:false,providerNativeScopeAttribute:scope??null}));
   await page.close();
  }
 }finally{await browser.close();}
 }finally{await new Promise(r=>endpoint.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
