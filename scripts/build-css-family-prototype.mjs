import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import typescript from 'typescript';
const modules = new Map();
function loadModule(filename) {
  const resolved = path.resolve(filename.endsWith('.js') ? filename : filename + '.js');
  if (modules.has(resolved)) return modules.get(resolved);
  const changed=typescript.transpileModule(fs.readFileSync(resolved,'utf8'),{compilerOptions:{module:typescript.ModuleKind.CommonJS,target:typescript.ScriptTarget.ESNext}}).outputText;
  const module={exports:{}};
  new Function('module','exports','require',changed)(module,module.exports,(id)=>loadModule(path.join(path.dirname(resolved),id)));
  modules.set(resolved,module.exports);
  return module.exports;
}

const pkg=path.resolve(process.argv[2]);
const appearance=path.resolve(import.meta.dirname,'../components/lib/componentbase/appearance');
const read=(file,symbol)=>loadModule(path.join(appearance,file+'.js'))[symbol??file]();
const source=(file,symbol=file,options={prefix:'mantle',selector:':root',legacyStatic:false})=>loadModule(path.join(appearance,file+'.js'))[symbol](options);
const badgeSource=source('FeedbackCss');
const special=postcss.parse(source('SpecialFormsCss')).nodes;
const tailEnd=special.findIndex(node=>node.type==='rule'&&node.selector==='.p-float-label > label');
assert.ok(tailEnd===17,'Reviewed SpecialForms Button/SplitButton block moved: '+tailEnd);
const buttonTail=special.slice(0,tailEnd).map(node=>node.toString()).join('\n');
const overlaySource=source('OverlaysCss');
const selections=postcss.parse(source('SelectionsCss')).nodes;
const firstButtonSelection=selections.findIndex(node=>node.type==='rule'&&node.selector==='.p-selectbutton');
assert.ok(firstButtonSelection>=0,'Reviewed SelectionsCss Button family block moved');
const buttonSelectionRules=selections.slice(firstButtonSelection);
assert.ok(buttonSelectionRules.every(node=>node.type==='rule'&&node.selectors.every(selector=>/^\.p-(selectbutton|togglebutton)\b/.test(selector))));
const buttonSelection=buttonSelectionRules.map(rule=>rule.toString()).join('\n');
function select(raw,predicate) {
    return postcss.parse(raw).nodes.filter(node=>node.type==='rule'&&predicate(node.selectors)).map(node=>node.toString()).join('\n');
}
const overlayRule=(classes,name)=>classes.every(selector=>new RegExp('\\.p-'+name+'(?=[-. :>#\\[,+~)]|$)').test(selector));
const dialog=select(overlaySource,classes=>overlayRule(classes,'dialog')&&classes.every(selector=>!selector.includes('p-confirm-dialog')));
const tooltip=select(overlaySource,classes=>overlayRule(classes,'tooltip'));
const badge=select(badgeSource,classes=>overlayRule(classes,'badge'));
assert.equal(postcss.parse(dialog).nodes.length,17);
assert.ok(tooltip.length);assert.ok(badge.length);
const button=source('../../button/ButtonAppearanceCss','ButtonAppearanceCss');
const globalCss=source('SharedAliasesCss')+source('CompositeAppearanceCss');
const canonical=fs.readFileSync(path.join(pkg,'themes/components.css'),'utf8');
for(const $ of [dialog,tooltip,badge,button]) assert.ok($.length>100);
const header='/* Narrow Mantle CSS pilot: shared aliases/composites; curated Button/Tooltip/Badge and Dialog source blocks. */\n';
const write=(name,body)=>fs.writeFileSync(path.join(pkg,name),body);
const content=(name)=>fs.readFileSync(path.join(pkg,name),'utf8');
// Static HTML and runtime providers still use the same authored shared/block rules;
// CSS delivery order follows stable dependency edges, not React mount order.
write('themes/browser-shared.css',header+source('SharedAliasesCss','SharedAliasesCss',{prefix:'mantle',selector:':root, :where([data-mantle-theme-scope])',legacyStatic:false}));
write('themes/browser-button-family.css',header+button+'\n'+source('CompositeAppearanceCss')+'\n'+buttonSelection+'\n'+tooltip+'\n'+badge+'\n'+buttonTail);
write('button/button.browser.css',"@import '../themes/browser-button-family.css';\n");
write('dialog/dialog.browser.css',header+dialog);
write('themes/browser-component-dependency-manifest.json',JSON.stringify({
  status:'closed test; unreviewed full fallback is required',
  packages:{button:['shared','buttonFamily'],dialog:['shared','dialog'],selectbutton:['shared','buttonFamily'],togglebutton:['shared','buttonFamily'],splitbutton:['shared','buttonFamily']},
  assetGroups:{
    shared:{file:'browser-shared.css',blocks:['SharedAliasesCss: entire, preserving aliases and generic items before component blocks']},
    buttonFamily:{file:'browser-button-family.css',blocks:['ButtonAppearanceCss: entire','CompositeAppearanceCss: entire','SelectionsCss: contiguous selectbutton/togglebutton tail','OverlaysCss: complete Tooltip rules','FeedbackCss: complete Badge rules','SpecialFormsCss: contiguous Button/SplitButton head']},
    dialog:{file:'../dialog/dialog.browser.css',blocks:['OverlaysCss: precise 17-rule Dialog block without ConfirmDialog modifiers']}
  }
},null,2));

function browserEntry(name, filename, content) {
    const p=path.join(pkg,name,'package.json');
    const metadata=JSON.parse(fs.readFileSync(p,'utf8'));
    const original=metadata.module;
    metadata.browser={[original]:'./'+filename};
    // At least the wrapper CSS import is side-effectful. Keep the existing
    // package default untouched so raw Node's require() never sees the CSS.
    if(metadata.sideEffects===false) metadata.sideEffects=['**/*.css'];
    fs.writeFileSync(p,JSON.stringify(metadata,null,2)+'\n');
    write(name+'/'+filename,content(original));
}
browserEntry('button','button.browser.mjs',(original)=>content('button/'+original.slice(2)).replace("'use client';","'use client';\nimport '../themes/browser-shared.css';\nimport './button.browser.css';"));
for(const name of ['selectbutton','togglebutton','splitbutton']) browserEntry(name,name+'.browser.mjs',(original)=>content(name+'/'+original.slice(2)).replace("'use client';","'use client';\nimport '../themes/browser-shared.css';\nimport '../themes/browser-button-family.css';"));
browserEntry('dialog','dialog.browser.mjs',(original)=>content('dialog/'+original.slice(2)).replace("'use client';","'use client';\nimport '../themes/browser-shared.css';\nimport './dialog.browser.css';"));

// Keep a full explicitly accessible stylesheet for non-bundled/CDN compatibility;
// the selected normal browser fixture imports the usual single Aura theme path.
for(const preset of ['aura','lara-light-blue','lara-dark-blue']){
  const name='themes/'+preset;
  const file=content(name+'.css');
  let full=file;
  if(!file.includes('@import "./components.css";')) full=content(name+'-full-fallback.css');
  assert.ok(full.includes('@import "./components.css";'));
  write(name+'-full-fallback.css',full);
  write(name+'.css',full.replace('@import "./components.css";',''));
}

browserEntry('themes','themes.browser.mjs',(original)=>{
    const originalCode=content('themes/'+original.slice(2));
    const dataBegin=originalCode.indexOf('var appearanceData = ');
    const begin=originalCode.indexOf('var createRuntimeAppearance = ',dataBegin);
    const end=originalCode.indexOf('\n};',begin)+3;
    assert.ok(dataBegin>=0&&begin>dataBegin&&end>begin);
    // Browser canonical styles now arrive via per-component CSS assets, but
    // createPresetCssWithStyles still emits user-supplied preset/component CSS.
    return originalCode.slice(0,dataBegin)+"var createRuntimeAppearance = function () { return ''; };"+originalCode.slice(end);
});
console.log(JSON.stringify({canonical:canonical.length,shared:content('themes/browser-shared.css').length,button:content('button/button.browser.css').length,dialog:content('dialog/dialog.browser.css').length},null,2));