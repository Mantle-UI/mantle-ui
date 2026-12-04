/**
 * Expanded detached static pilot. This is deliberately not a release generator.
 * It only consumes exact audited artifacts and never claims general isolation:
 * the shared canonical stylesheet and ordinary runtime compiler remain intact.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { draftAppearanceDeliveryPlan } from './validate-appearance-delivery-draft.mjs';

const [pkgPath,auditPath,formPath]=process.argv.slice(2);
const pkg=path.resolve(pkgPath);
const sha=value=>createHash('sha256').update(value).digest('hex');
const read=file=>fs.readFileSync(path.join(pkg,file),'utf8');
const write=(file,text)=>fs.writeFileSync(path.join(pkg,file),text);
const rootPackage=JSON.parse(read('package.json'));
assert.equal(rootPackage.name,'@mantle-ui/react');
const original=read('themes/components.css');
const canonical=original.replace(/^\/\* Generated from Mantle component rules and theme tokens\. Do not edit directly\. \*\/\r?\n/,'');
const auditText=fs.readFileSync(auditPath,'utf8');
const formText=fs.readFileSync(formPath,'utf8');
const audit=JSON.parse(auditText),form=JSON.parse(formText);
const base=draftAppearanceDeliveryPlan(canonical,audit);
assert.equal(form.buildId,base.buildId);
assert.equal(form.exactInputManifestSha256,sha(auditText));
assert.equal(form.compatiblePolicy,audit.summary.policy);

const requestedMainOwners=new Set(['calendar','datatable']);
const requestedFormOwners=new Set(['inputnumber','inputtextarea','inputmask','inputotp','radiobutton','autocomplete']);
const fileByOwner=new Map(), locations=new Map(), content=new Map();
const reviewById=new Map(form.records.map(record=>[record.id,record]));
const isProofOfSimpleScopedRule=record=>record.selector&&record.kind!=='shared-conditional';
const sharedName='themes/browser-shared-canonical.css';
content.set(sharedName,[]);

for(const record of audit.records) {
    const candidate=reviewById.get(record.id);
    if(candidate) {
        assert.equal(candidate.ordinal,record.ordinal);
        assert.equal(candidate.cssSha256,sha(record.css));
    }
    const explicitShared=candidate?.decision==='shared' || record.kind==='shared-global' || record.kind==='shared-mixed' || record.kind==='shared-conditional';
    let owner;
    if(!explicitShared && isProofOfSimpleScopedRule(record)){
        if(record.kind==='reviewed-anchor'&&record.owners.length===1&&requestedMainOwners.has(record.owners[0])) owner=record.owners[0];
        else if(candidate?.decision==='candidate'&&candidate.owners.length===1&&requestedFormOwners.has(candidate.owners[0])) owner=candidate.owners[0];
    }
    // Calendar's late generic grid padding must stay before its equally
    // specific shared mobile @media rule. Keep those paired selectors shared.
    if(owner==='calendar' && /^\.p-datepicker table (th|td)$/.test(record.selector))owner=undefined;
    // A block or function can have several selector/declaration variants but no
    // selector arm is ever reconstructed here. One exact source record is one destination.
    const dest=owner?'themes/browser-owner-'+owner+'.css':sharedName;
    if(owner)fileByOwner.set(owner,dest);
    if(!content.has(dest))content.set(dest,[]);
    content.get(dest).push(record);
}
for(const [file,records] of content){
    let offset=0;
    for(const record of records){
        const bytes=Buffer.byteLength(record.css);
        locations.set(record.ordinal,{file,offset,bytes});
        offset+=bytes;
    }
    write(file,records.map(record=>record.css).join(''));
}
let reconstructed='';
for(const record of audit.records){
    const {file,offset,bytes}=locations.get(record.ordinal);
    reconstructed+=Buffer.from(read(file)).subarray(offset,offset+bytes).toString('utf8');
}
assert.equal(reconstructed,canonical,'Packaging must be a complete reconstruction of the exact canonical stream.');

for(const [owner,file] of fileByOwner) {
    const metaPath=owner+'/package.json';
    const meta=JSON.parse(read(metaPath));
    const filename=owner+'.browser.mjs';
    const old=read(owner+'/'+meta.module);
    assert.ok(old.startsWith("'use client';"));
    write(owner+'/'+filename,old.replace("'use client';","'use client';\nimport '../"+file+"';"));
    meta.browser={[meta.module]:'./'+filename};
    // The statement is injected into the defining module for tree shaking.
    // Marking every wrapper as side effectful would make Next/Vite eager.
    if(meta.sideEffects===false)meta.sideEffects=['**/*.css'];
    write(metaPath,JSON.stringify(meta,null,2)+'\n');
}
for(const preset of ['aura','lara-light-blue','lara-dark-blue']){
    const entry='themes/'+preset+'.css';
    const full=read(entry);
    assert.ok(full.includes('@import "./components.css";'));
    write('themes/'+preset+'.expanded.css',full.replace('@import "./components.css";','@import "./browser-shared-canonical.css";'));
}
const packed={
    experiment:'expanded static only; no library default change; no all-state parity claim',
    canonicalHash:sha(canonical),cssRecordCount:audit.records.length,
    retainedShared:content.get(sharedName).length,
    ownerAssets:Object.fromEntries(fileByOwner),
    shardSizes:Object.fromEntries([...content].map(([file,records])=>[file,{records:records.length,bytes:Buffer.byteLength(read(file))}])),
    records:Object.fromEntries(locations),
    explicitShared:form.explicitSharedContract,
    engine:'unchanged full canonical compatibility; default activation intentionally disabled'
};
write('themes/browser-expanded-packaging-ledger.json',JSON.stringify(packed,null,2)+'\n');
console.log(JSON.stringify({...packed,records:undefined},null,2));
