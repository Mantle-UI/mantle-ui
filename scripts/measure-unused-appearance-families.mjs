/**
 * Exact unused-owner byte inventory; not production approval to move files.
 * Only positive component anchors in every comma arm qualify. At-rules,
 * generic structures, mixed owners, and anything outside named source
 * families stay shared. Author-cascade and lazy timing remain separate gates.
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import selectorParser from 'postcss-selector-parser';
import { gzipSync } from 'node:zlib';
const [auditPath,packPath]=process.argv.slice(2);
const audit=JSON.parse(fs.readFileSync(auditPath,'utf8'));
const packed=JSON.parse(fs.readFileSync(packPath,'utf8'));
assert.equal(audit.records.length,packed.cssRecordCount);
const shared=audit.records.filter(({ordinal})=>packed.records[ordinal].file==='themes/browser-shared-canonical.css');
assert.equal(shared.length,packed.retainedShared);
const source=new Map([
    ['chart', ['p-chart']],
    ['fileupload',['p-fileupload']],
    ['galleria',['p-galleria']],
    ['carousel',['p-carousel']],
    ['image',['p-image']],
    ['avatar',['p-avatar']],
    ['avatargroup',['p-avatar-group']],
    ['dialog',['p-dialog']],
    ['sidebar',['p-sidebar']],
    ['overlaypanel',['p-overlaypanel']],
    ['confirmdialog',['p-confirm-dialog']],
    ['confirmpopup',['p-confirm-popup']],
    ['timeline',['p-timeline']],
    ['organizationchart',['p-organizationchart']],
    ['stepper',['p-stepper']],
    ['toast',['p-toast']]
]);
const alreadyAuditedUnused=new Set(['menu','menubar','contextmenu','megamenu','tieredmenu','slidemenu','panelmenu','dock','tabmenu','steps','editor','message','tree','treetable','treeselect']);
const exact = name=>word=>word===name||word.startsWith(name+'-');
const groups=new Map();
const accounted=new Set();
for(const record of shared){
    if(!record.selector||['shared-global','shared-conditional','shared-mixed'].includes(record.kind))continue;
    let owner;
    if(record.kind==='reviewed-anchor'&&record.owners.length===1&&alreadyAuditedUnused.has(record.owners[0]))owner=record.owners[0];
    else{
        let syntax;
        try{syntax=selectorParser().astSync(record.selector);}catch{continue;}
        const owners=syntax.nodes.map(selector=>{
            const classes=selector.nodes.filter(item=>item.type==='class').map(node=>node.value.toLowerCase());
            const proved=[...source].filter(([,anchors])=>anchors.some(anchor=>classes.some(exact(anchor)))).map(([name])=>name);
            return proved.length===1?proved[0]:null;
        });
        if(owners[0]&&owners.every(name=>name===owners[0]))owner=owners[0];
    }
    if(!owner)continue;
    assert.ok(!accounted.has(record.ordinal));
    accounted.add(record.ordinal);
    if(!groups.has(owner))groups.set(owner,[]);
    groups.get(owner).push(record);
}
const bytes=records=>Buffer.from(records.map(record=>record.css).join(''));
const b=bytes(shared), remaining=shared.filter(record=>!accounted.has(record.ordinal)), after=bytes(remaining);
const candidateTable=[...groups].map(([owner,recs])=>({
    owner,
    records:recs.length,
    raw:bytes(recs).length,
    gzipAlone:gzipSync(bytes(recs)).length,
    exactOrdinals:recs.map(record=>record.ordinal)
})).sort((a,b)=>b.raw-a.raw);
console.log(JSON.stringify({
  label:'unused-owner scoped evidence, not safe-lazy shipping approval',
  shared:{records:shared.length,raw:b.length,gzip:gzipSync(b).length},
  classifiableUnused:{records:accounted.size,raw:b.length-after.length,retainedGzip:gzipSync(after).length,incrementalGzip:gzipSync(b).length-gzipSync(after).length},
  families:candidateTable,
  defaultRelocation:0,
  why:'Source ownership cannot guarantee prior equal-specificity author ordering for late CSS; all those declarations must stay in the eager compatibility path until that issue is resolved.'
},null,2));
