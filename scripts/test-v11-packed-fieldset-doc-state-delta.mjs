import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory=process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER||'',/google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256||'',/^[a-f0-9]{64}$/i);
await mkdir(directory,{recursive:true});

const fixture=[
 "import { createElement as h, useRef, useState, version } from 'react';",
 "import { createRoot } from 'react-dom/client';",
 "import { Fieldset } from '@mantle-ui/react/fieldset';",
 "import { MantleProvider } from '@mantle-ui/react/api';",
 'IMPORT_PRESET',
 String.raw`
const opts={theme:PRESET,cssTransition:false,ripple:false};
const css=document.createElement('style');
css.textContent='body{margin:0;font:14px/1.35 system-ui}.field-audit{max-width:980px;box-sizing:border-box;padding:12px;background:var(--audit-bg);color:var(--audit-fg)}.field-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-block:16px}.field-audit h2{margin:0 0 8px;font-size:16px}.field-audit fieldset{min-width:0}.field-template{display:inline-flex;align-items:center;gap:4px}.mock-avatar{display:inline-grid;place-items:center;background:#28425e;color:#fff;border-radius:50%;width:18px;height:18px;font-size:10px}.field-audit .native-field,.field-audit .sample-button{appearance:none;border:1px solid #71819a;background:#eceef4;color:#17233a;padding:3px 6px;font:inherit;border-radius:3px}.field-audit .native-field:disabled,.field-audit .sample-button:disabled{opacity:.55}.field-audit .native-field{max-width:100%;box-sizing:border-box}.field-audit .unstyled-consumer{border:1px dashed currentColor;padding:6px}.field-audit :is(p,label){margin:0}.field-audit .nested-field{margin:6px 0}.field-audit .visual-anchor{display:block;width:100%;height:1px}';
document.head.append(css);
const userLabel=h('span',{className:'field-template'},h('span',{className:'mock-avatar','aria-hidden':true},'AB'),h('strong',{id:'visible-author'},'Author template'));
const input=(id,label)=>h('input',{id,'aria-label':label,className:'native-field',defaultValue:'Initial value'});
const clickable=(label,props={})=>h('button',{className:'sample-button',...props},label);
const icon=(kind,props={})=>h('svg',{...props,width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','aria-hidden':'true','data-state-icon':kind},h('path',{d:kind==='closed'?'M3 8h10M8 3v10':'M3 8h10'}));
window.fieldEvents=[];
function App(){
 const ordinary=useRef(null), custom=useRef(null), disabled=useRef(null), plain=useRef(null);
 const [collapsed,setCollapsed]=useState(true);
 const [allow,setAllow]=useState(false);
 const push=message=>window.fieldEvents.push(message);
 window.fieldRefs={ordinary,custom,disabled,plain};
 return h('main',{className:'field-audit','data-react-version':version},
  h('section',{id:'native-area'},
   h('h2',null,'Native legend and semantics'),
   h('div',{className:'field-pair'},
    h(Fieldset,{id:'ordinary',ref:ordinary,legend:'Text legend'},input('native','Native field')),
    h(Fieldset,{id:'zero-legend',legend:0},h('p',null,'Zero legend is application content')),
    h(Fieldset,{id:'no-legend'},h('p',null,'No legend supplied')),
    h(Fieldset,{id:'node-legend',legend:userLabel},h('p',null,'Legend passed as a React node')))),
  h('div',{id:'toggle-area',className:'field-pair'},
   h('section',null,h('h2',null,'Expanded text fieldset'),
    clickable('Before', {id:'before'}),
    h(Fieldset,{id:'expanded',legend:'Toggle text',toggleable:true,onExpand:()=>push('expanded'),onCollapse:()=>push('collapsed')},
      input('editable','Editable field'),h(Fieldset,{id:'nested',className:'nested-field',legend:'Nested section',toggleable:true,collapsed:true},input('nested-input','Nested field'))),
    clickable('After',{id:'after'})),
   h('section',{dir:'rtl'},h('h2',null,'RTL and author customization'),
    h(Fieldset,{id:'custom',ref:custom,legend:h('strong',{id:'rtl-label'},'Custom legend'),toggleable:true,collapsed:true,
      expandIcon:({iconProps})=>icon('closed',iconProps),collapseIcon:icon('open'),
      pt:{root:{'data-custom':'root'},legend:{'data-custom':'legend'},legendTitle:{'data-custom':'title'},
        toggler:{'aria-labelledby':'rtl-label','data-custom':'toggler'},togglerIcon:{'data-custom':'icon'},
        toggleableContent:({state})=>({'data-custom':'region','data-collapsed':String(state.collapsed)}),content:{'data-custom':'content'}}},input('custom-input','Custom input')))),
  h('div',{id:'secondary-area',className:'field-pair'},
   h('section',null,h('h2',null,'Disabled native inputs'),
    h(Fieldset,{id:'disabled',ref:disabled,legend:'Disabled group',toggleable:true,disabled:true},input('disabled-input','Disabled field'),clickable('Disabled action',{id:'disabled-action',onClick:()=>push('disabled click')}))),
   h('section',null,h('h2',null,'Controlled visibility and native names'),
    clickable('Allow toggle',{id:'allow',onClick:()=>setAllow(true)}),
    h(Fieldset,{id:'controlled',legend:'Controlled group',toggleable:true,collapsed,onToggle:e=>{push('intent:'+e.value);if(allow)setCollapsed(e.value);}},input('controlled-input','Controlled field')),
    h(Fieldset,{id:'documented-label',legend:'Visible name',toggleable:true,collapsed:true,pt:{toggler:{'aria-label':'Toggle details'}}},'Hidden contents')),
   h('section',null,h('h2',null,'Unstyled with pass-through'),
    h(Fieldset,{id:'unstyled',ref:plain,className:'unstyled-consumer',unstyled:true,legend:'Unstyled group',toggleable:true,pt:{root:{'data-plain':'root'},content:{'data-plain':'content'},toggler:{'data-plain':'toggler'}}},h('p',null,'No generated classes'))))
 );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:opts},h(App)));
`
].join('\n');

async function verify(page,url,mode,scheme,theme){
 const frames={},findings=[],errors=[],details={};
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(url);
 const app=page.locator('.field-audit'),ordinary=page.locator('#ordinary'),expanded=page.locator('#expanded'),custom=page.locator('#custom'),disabled=page.locator('#disabled'),controlled=page.locator('#controlled'),unstyled=page.locator('#unstyled');
 const mainButton=expanded.getByRole('button',{name:'Toggle text',exact:true});
 const customButton=custom.getByRole('button',{name:'Custom legend',exact:true});
 assert.match(await app.getAttribute('data-react-version'),/^19\./);
 await mainButton.evaluate(el=>{
  const style=getComputedStyle(el);
  const bg=style.getPropertyValue('--mantle-surface-ground').trim();
  const fg=style.getPropertyValue('--mantle-text-color').trim();
  if(!bg||!fg)throw Error('Missing themed canvas');
  document.documentElement.style.setProperty('--audit-bg',bg);
  document.documentElement.style.setProperty('--audit-fg',fg);
  document.body.style.backgroundColor=bg;
  document.body.style.color=fg;
 });
 await page.evaluate(()=>document.fonts.ready);
 const shot=async(label,node)=>{
  const file=[theme,mode,scheme,label].join('-')+'.png';
  const image=await node.screenshot({path:join(directory,file),animations:'disabled',scale:'css'});
  frames[label]={file,sha256:createHash('sha256').update(image).digest('hex')};
 };
 const linkRegion=async(trigger,container)=>{
  const id=await trigger.getAttribute('aria-controls');
  const label=await trigger.getAttribute('id');
  const region=container.locator('[id="'+id+'"][role=region]');
  await region.waitFor();
  assert.equal(await region.getAttribute('aria-labelledby'),label);
  return region;
 };
 const actualPaint=locator=>locator.evaluate(el=>{
  const style=getComputedStyle(el),svg=el.querySelector('svg');
  return {color:style.color,background:style.backgroundColor,outline:[style.outlineColor,style.outlineStyle,style.outlineWidth],shadow:style.boxShadow,icon:svg?getComputedStyle(svg).color:null};
 });
 assert.equal(await ordinary.evaluate(el=>el.tagName),'FIELDSET');
 assert.equal(await ordinary.locator(':scope > legend').textContent(),'Text legend');
 assert.equal(await ordinary.getByRole('button').count(),0);
 assert.equal(await page.locator('#zero-legend > legend').textContent(),'0');
 assert.equal(await page.locator('#no-legend > legend').count(),0);
 assert.equal(await page.locator('#node-legend > legend strong').textContent(),'Author template');
 assert.ok(await ordinary.getByRole('textbox',{name:'Native field'}).isEnabled());
 assert.equal(await page.getByRole('group',{name:'Text legend',exact:true}).count(),1);
 assert.ok(await page.evaluate(()=>window.fieldRefs.ordinary.current.getElement()===document.querySelector('#ordinary')&&window.fieldRefs.ordinary.current.getContent()===document.querySelector('#ordinary_content')));
 await shot('native',page.locator('#native-area'));

 const mainRegion=await linkRegion(mainButton,expanded);
 assert.equal(await mainButton.getAttribute('aria-expanded'),'true');
 assert.equal(await mainButton.locator('svg').count(),1);
 details.rest=await actualPaint(mainButton);
 await mainButton.hover();
 details.hover=await actualPaint(mainButton);
 await page.mouse.down();
 details.active=await actualPaint(mainButton);
 await shot('toggle-pressed',expanded);
 await page.mouse.up();
 await mainRegion.waitFor({state:'detached'});
 assert.equal(await mainButton.getAttribute('aria-expanded'),'false');
 await shot('toggle-collapsed',expanded);
 await page.mouse.move(900,10);
 await page.locator('#before').focus();
 await page.keyboard.press('Tab');
 assert.ok(await mainButton.evaluate(el=>el===document.activeElement));
 details.focus=await actualPaint(mainButton);
 await shot('toggle-focused',expanded);
 await page.keyboard.press('Enter');
 await mainRegion.waitFor();
 assert.equal(await mainButton.getAttribute('aria-expanded'),'true');
 await page.keyboard.press('Tab');
 const input=page.locator('#editable');
 assert.ok(await input.evaluate(el=>el===document.activeElement));
 await input.fill('Changed draft');
 await page.keyboard.press('Shift+Tab');
 assert.ok(await mainButton.evaluate(el=>el===document.activeElement));
 const nested=page.locator('#nested').getByRole('button',{name:'Nested section'});
 await nested.press('Space');
 await page.locator('#nested-input').waitFor();
 await mainButton.press('Space');
 await mainRegion.waitFor({state:'detached'});
 await page.keyboard.press('Tab');
 assert.ok(await page.locator('#after').evaluate(el=>el===document.activeElement));
 await mainButton.press('Enter');
 await input.waitFor();
 assert.equal(await input.inputValue(),'Initial value');
 assert.equal(await nested.getAttribute('aria-expanded'),'false');
 assert.deepEqual(await page.evaluate(()=>window.fieldEvents.splice(0)),['collapsed','expanded','collapsed','expanded']);

 assert.equal(await custom.getAttribute('data-custom'),'root');
 assert.equal(await custom.locator('legend[data-custom=legend]').count(),1);
 assert.equal(await customButton.getAttribute('data-custom'),'toggler');
 assert.equal(await customButton.locator('[data-custom=title]').textContent(),'Custom legend');
 const rightBefore=await customButton.evaluate(el=>{
  const icon=el.querySelector('svg').getBoundingClientRect();
  const title=el.querySelector('[data-custom=title]').getBoundingClientRect();
  return {direction:getComputedStyle(el).direction,gap:icon.left-title.right};
 });
 details.rtl=rightBefore;
 if(rightBefore.direction!=='rtl'||rightBefore.gap<0) findings.push({kind:'rtl-legend-icon-order',...rightBefore});
 assert.equal(await customButton.locator('[data-state-icon=closed]').count(),1);
 if((await customButton.locator('[data-custom=icon]').count())!==1) findings.push({kind:'documented-togglerIcon-pt-not-applied'});
 await shot('rtl-custom-collapsed',custom);
 await customButton.press('NumpadEnter');
 assert.equal(await customButton.locator('[data-state-icon=open]').count(),1);
 const rtlRegion=await linkRegion(customButton,custom);
 assert.equal(await rtlRegion.getAttribute('data-collapsed'),'false');
 assert.equal(await rtlRegion.getAttribute('data-custom'),'region');
 assert.equal(await rtlRegion.locator('[data-custom=content]').count(),1);
 assert.ok(await page.evaluate(()=>window.fieldRefs.custom.current.getContent()===document.querySelector('#custom_content')));
 await shot('rtl-custom-expanded',custom);

 assert.equal(await disabled.getAttribute('disabled'),'');
 assert.ok(await disabled.getByRole('textbox',{name:'Disabled field'}).isDisabled());
 assert.ok(await disabled.getByRole('button',{name:'Disabled action'}).isDisabled());
 await page.locator('#disabled-action').evaluate(el=>el.click());
 assert.deepEqual(await page.evaluate(()=>window.fieldEvents),[]);
 const legendToggle=disabled.getByRole('button',{name:'Disabled group'});
 // Native disabled Fieldsets exempt their first legend. Its anchor remains interactive while descendants are disabled.
 assert.ok(await legendToggle.isEnabled());
 await legendToggle.press('Space');
 assert.equal(await legendToggle.getAttribute('aria-expanded'),'false');
 await legendToggle.press('Enter');
 assert.equal(await legendToggle.getAttribute('aria-expanded'),'true');
 assert.ok(await disabled.getByRole('textbox',{name:'Disabled field'}).isDisabled());
 await shot('disabled',disabled);

 const controlledToggle=controlled.getByRole('button',{name:'Controlled group'});
 await controlledToggle.click();
 assert.equal(await controlledToggle.getAttribute('aria-expanded'),'false');
 await page.locator('#allow').click();
 await controlledToggle.press('Space');
 await controlled.getByRole('textbox',{name:'Controlled field'}).waitFor();
 assert.equal(await controlledToggle.getAttribute('aria-expanded'),'true');
 assert.deepEqual(await page.evaluate(()=>window.fieldEvents.splice(0)),['intent:false','intent:false']);
 const docButton=page.locator('#documented-label > legend').getByRole('button',{name:'Toggle details',exact:true});
 assert.equal(await docButton.getAttribute('aria-label'),'Toggle details');
 assert.equal(await unstyled.getAttribute('data-plain'),'root');
 assert.equal(await unstyled.locator('[data-plain=content]').textContent(),'No generated classes');
 assert.equal(await unstyled.locator('[data-plain=toggler]').count(),1);
 assert.equal(await unstyled.locator('[class^=p-fieldset], [class^=p-toggleable]').count(),0);
 assert.ok(await page.evaluate(()=>window.fieldRefs.plain.current.getElement()===document.querySelector('#unstyled')));
 await shot('unstyled',unstyled);
 assert.deepEqual(errors,[]);
 return {findings,frames,details};
}

const contexts=await runPackedAuraBrowser({fixture,verify,name:'fieldset-doc-state-delta',useInstalledPackage:true,pageOptions:{viewport:{width:960,height:1000}}});
const diffs=[];
for(const css of contexts.filter(c=>c.mode==='static')){
 const token=contexts.find(c=>c.mode==='runtime'&&c.theme===css.theme&&c.scheme===css.scheme);
 assert.ok(token);
 for(const name of Object.keys(css.frames)){
  if(css.frames[name].sha256!==token.frames[name].sha256)diffs.push({theme:css.theme,scheme:css.scheme,name,files:[css.frames[name].file,token.frames[name].file]});
 }
}
const summary={contexts:contexts.length,screenshotPairs:contexts.length*8/2,diffs,findings:contexts.flatMap(c=>c.findings.map(detail=>({theme:c.theme,mode:c.mode,scheme:c.scheme,...detail})))};
if(process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT+'.summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({contexts:summary.contexts,screenshotPairs:summary.screenshotPairs,imageDiffs:diffs.length,findings:summary.findings.length}));
if(process.env.MANTLE_TEST_FIELDSET_DELTA_OBSERVE!=='1') assert.equal(summary.findings.length,0);
