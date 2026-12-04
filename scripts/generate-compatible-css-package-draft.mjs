/**
 * Draft only. Generate the same public binding surface for browser and Node
 * without making a condition-selected component stylesheet the default.
 *
 * The package input must be an isolated copy. The opt-in option below is a
 * library experiment, not a flag passed to an application bundler. Never pass
 * it to a release before the manifest, scope and browser gates pass.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const pkg=path.resolve(process.argv[2]||'');
const enablingClosedPilot=process.argv.includes('--closed-pilot-assets');
const enablingExpandedStatic=process.argv.includes('--expanded-static-assets');
assert.ok(!(enablingClosedPilot&&enablingExpandedStatic),'Choose one closed experiment.');
const packageFile=path.join(pkg,'package.json');
assert.ok(pkg!==process.cwd()&&fs.existsSync(packageFile),'Expected an isolated published package directory.');
const read=(file)=>fs.readFileSync(path.join(pkg,file),'utf8');
const write=(file,source)=>fs.writeFileSync(path.join(pkg,file),source);
const metadata=JSON.parse(read('package.json'));
assert.equal(metadata.name,'@mantle-ui/react');

function exportedModuleNames(sourcePath) {
    const file=ts.createSourceFile(sourcePath,read(sourcePath),ts.ScriptTarget.ESNext,false,ts.ScriptKind.JS);
    const names=new Set();
    const transformStar=(st)=>{
        assert.ok(!st.moduleSpecifier,'Generated leaf must export explicit bindings: '+sourcePath);
    };
    for(const node of file.statements) {
        if(ts.isExportAssignment(node)) { if(!node.isExportEquals)names.add('default');continue; }
        if(ts.isExportDeclaration(node)) {
            if(!node.exportClause){transformStar(node);continue;}
            if(ts.isNamespaceExport(node.exportClause)){names.add(node.exportClause.name.text);continue;}
            for(const member of node.exportClause.elements) if(!member.isTypeOnly) names.add(member.name.text);
            continue;
        }
        const flags=node.modifiers?.map(x=>x.kind);
        if(!flags?.includes(ts.SyntaxKind.ExportKeyword))continue;
        if(flags.includes(ts.SyntaxKind.DefaultKeyword)){names.add('default');continue;}
        if(node.name){names.add(node.name.text);continue;}
        if(ts.isVariableStatement(node)) for(const member of node.declarationList.declarations){
            assert.ok(ts.isIdentifier(member.name),'Exported variable patterns need an explicit serializer: '+sourcePath);
            names.add(member.name.text);
        }
    }
    return names;
}
const rootPath=metadata.module;
const exportsByName=new Map(),explicit=new Map();
const barrel=ts.createSourceFile(rootPath,read(rootPath),ts.ScriptTarget.ESNext,false,ts.ScriptKind.JS);
for(const node of barrel.statements) {
    if(!ts.isExportDeclaration(node))continue;
    const target=node.moduleSpecifier?.text;
    assert.ok(target?.startsWith(metadata.name+'/'),'Unexpected browser barrel entry '+target);
    if(node.exportClause) {
        for(const entry of node.exportClause.elements){
            assert.ok(!explicit.has(entry.name.text));
            explicit.set(entry.name.text,{name:entry.propertyName?.text??entry.name.text,target});
        }
        continue;
    }
    const subpath=target.slice(metadata.name.length+1);
    const entry=JSON.parse(read(subpath+'/package.json'));
    for(const name of exportedModuleNames(subpath+'/'+entry.module)) {
        if(name==='default')continue;
        if(!exportsByName.has(name)) exportsByName.set(name,new Set());
        exportsByName.get(name).add(target);
    }
}
const bindings=new Map(explicit);
for(const [name,targets] of exportsByName) {
    if(bindings.has(name)||targets.size!==1)continue; // Native ESM omits ambiguous star bindings.
    bindings.set(name,{name,target:[...targets][0]});
}
for(const name of ['Button','Dialog','DataTable','MantleProvider','FilterMatchMode','DomHandler','default'])assert.ok(bindings.has(name),'Missing public export '+name);
const grouped=new Map();
for(const [as,{name,target}] of [...bindings].sort(([a],[b])=>a<b?-1:Number(a>b))) {
    if(!grouped.has(target))grouped.set(target,[]);
    grouped.get(target).push(name===as?name:name+' as '+as);
}
const named=[...grouped].map(([target,names])=>'export { '+names.join(', ')+' } from '+JSON.stringify(target)+';').join('\n')+'\n';
write('mantle-ui-react.named.browser.mjs',"'use client';\n"+named);
const aliases = new Map([...grouped].map(([target,names])=>[target,names.filter(name=>name!=='default')]));
const nodeExports=[...aliases].filter(([,names])=>names.length).map(([target,names])=>'export { '+names.join(', ')+' } from '+JSON.stringify(target)+';').join('\n');
const defaultEntry=bindings.get('default');
assert.equal(defaultEntry.name,'default');
write('mantle-ui-react.named.node.mjs','import api from '+JSON.stringify(defaultEntry.target)+';\nexport default (api && api.__esModule ? api.default : api.default ?? api);\n'+nodeExports+'\n');

const target=(name,relative)=>{
    if(!relative)return undefined;
    const value='./'+path.posix.normalize(name+'/'+relative);
    assert.ok(fs.existsSync(path.join(pkg,value)),'Missing export target '+value);
    return value;
};
const expandedLedger=enablingExpandedStatic?JSON.parse(read('themes/browser-expanded-packaging-ledger.json')):null;
const entries={
    '.':{
        types:'./'+metadata.types, 'react-server':'./mantle-ui-react.named.browser.mjs', browser:'./mantle-ui-react.named.browser.mjs',
        node:{import:'./mantle-ui-react.named.node.mjs',require:'./'+metadata.main,default:'./'+metadata.main},
        import:'./mantle-ui-react.named.browser.mjs',require:'./'+metadata.main,default:'./'+metadata.main
    }
};
function catalog(directory='') {
    for(const entry of fs.readdirSync(path.join(pkg,directory),{withFileTypes:true})) {
        if(!entry.isDirectory()||['node_modules','.git'].includes(entry.name))continue;
        const name=directory?directory+'/'+entry.name:entry.name;
        if(fs.existsSync(path.join(pkg,name,'package.json'))) {
            const leaf=JSON.parse(read(name+'/package.json'));
            if(leaf.main&&leaf.module) {
                const js=target(name,leaf.module),cjs=target(name,leaf.main);
                const browserValue=leaf.browser?.[leaf.module];
                const styleBearing= ['button','dialog'].includes(name);
                const expandedStyleBearing=Boolean(expandedLedger?.ownerAssets[name]);
                const engine=name==='themes';
                // Keep the full JS engine for the default draft. Closed pilot
                // only: browser components receive selected CSS assets, with
                // the default canonical preset renderer removed in themes.
                const useExplicitClient=browserValue&&(enablingClosedPilot&&(styleBearing||engine)||enablingExpandedStatic&&expandedStyleBearing);
                const client=useExplicitClient?target(name,browserValue):js;
                entries['./'+name]={
                    ...(leaf.types?{types:target(name,leaf.types)}:{}),
                    'react-server':client,browser:client,node:{import:cjs,require:cjs,default:cjs},
                    import:client,require:cjs,default:cjs
                };
                if(!useExplicitClient&&browserValue) {
                    // The draft must not accidentally activate the test-only
                    // nested browser remapping when the complete proof is absent.
                    delete leaf.browser;
                    write(name+'/package.json',JSON.stringify(leaf,null,2)+'\n');
                }
            }
        }
        catalog(name);
    }
}
catalog();
for(const theme of ['aura','lara-light-blue','lara-dark-blue']){
    const token='themes/'+theme+'.css';
    const fallback='themes/'+theme+'-full-fallback.css';
    if(!fs.existsSync(path.join(pkg,fallback)))continue;
    if(enablingClosedPilot){
        const browser='themes/'+theme+'.pilot-tokens.css';
        write(browser,read(token));
        entries['./'+token]={'react-server':'./'+browser,browser:'./'+browser,default:'./'+token};
    }
    // Preserve the actual file for CSS link consumers, tools without browser
    // resolution, server mode, and pre-existing direct resource path imports.
    write(token,read(fallback));
}
if(enablingExpandedStatic){
    for(const theme of ['aura','lara-light-blue','lara-dark-blue']){
        const original='./themes/'+theme+'.css';
        const expanded='./themes/'+theme+'.expanded.css';
        assert.ok(fs.existsSync(path.join(pkg,expanded)));
        entries[original]={'react-server':expanded,browser:expanded,default:original};
    }
}
entries['./*']='./*'; // Explicit existing file paths, CSS, fonts, and deep imports.
metadata.exports=entries;
write('package.json',JSON.stringify(metadata,null,2)+'\n');
console.log(JSON.stringify({barrelBindings:bindings.size,subpathEntries:Object.keys(entries).length,closedPilot:enablingClosedPilot,expandedStatic:enablingExpandedStatic},null,2));
