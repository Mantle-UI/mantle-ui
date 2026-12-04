/**
 * Validate but do not activate an automatic appearance shipping plan.
 *
 * The discovery tool classifies candidate rules, not browser ownership. Every
 * record remains in the full/static/engine compatibility output, in ordinal
 * order. A rule is eligible for a separately loaded file only given a manual
 * disposition tied to this exact CSS hash and order-sensitive consumer proof.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const unique=(values)=>new Set(values);

export function draftAppearanceDeliveryPlan(canonical, audit, review={}) {
    const {summary,records,manualDependencies}=audit;
    const canonicalHash=createHash('sha256').update(canonical).digest('hex');
    const auditingHash=createHash('sha256').update(summary.policy).update('\0').update(canonical).digest('hex');

    assert.equal(auditingHash,summary.buildId,'Ownership inventory must match the exact canonical stylesheet.');
    assert.equal(records.length,summary.total);
    assert.deepEqual(records.map(({ordinal})=>ordinal),records.map((_,index)=>index),'Selector/wrapper ordinals must remain contiguous.');
    assert.equal(records.map(({css})=>css).join(''),canonical,'A grouped selector, wrapper or original order was lost.');
    assert.equal(unique(records.map(({id})=>id)).size,records.length);

    const proposed=new Map();
    for(const shard of review.shards??[]) {
        assert.equal(review.canonicalHash,canonicalHash,'Relocation reviews belong to a different canonical stylesheet.');
        assert.ok(shard.name&&shard.owners.length&&shard.browserProof?.static&&shard.browserProof?.runtime&&shard.browserProof?.cascade,'A relocatable shard needs affirmative ownership and actual style and cascade evidence.');
        for(const id of shard.ids) {
            assert.ok(!proposed.has(id),'A canonical record may belong to one physical stylesheet file only.');
            assert.ok(records.some(record=>record.id===id&&record.kind==='reviewed-anchor'),'An unreviewed, mixed, conditional or globally scoped record must stay shared.');
            proposed.set(id,shard.name);
        }
    }

    return {
        version:1,
        canonicalHash,
        buildId:summary.buildId,
        full:records.map(({id})=>id),
        shared:records.filter(({id})=>!proposed.has(id)).map(({id})=>id),
        auditedDependencies:manualDependencies,
        proposedShards:Object.fromEntries([...proposed].map(([id,name])=>[id,name])),
        defaultsEnabled:false,
        note:'The full compatibility path remains canonical; validated dispositions are an offline planning signal, not browser activation.'
    };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
    const files=process.argv.slice(2);
    assert.ok(files.length===2||files.length===3,'Pass exact canonical components.css (with or without generated header), the ownership audit and an optional manually reviewed plan.');
    const css=fs.readFileSync(files[0],'utf8').replace(/^\/\* Generated from Mantle component rules and theme tokens\. Do not edit directly\. \*\/\r?\n/,'');
    const audit=JSON.parse(fs.readFileSync(files[1],'utf8'));
    const review=files[2]?JSON.parse(fs.readFileSync(files[2],'utf8')):{};
    const verification=draftAppearanceDeliveryPlan(css,audit,review);
    console.log(JSON.stringify({canonicalHash:verification.canonicalHash,buildId:verification.buildId,full:verification.full.length,shared:verification.shared.length,proposedRelocations:Object.keys(verification.proposedShards).length,defaultsEnabled:verification.defaultsEnabled},null,2));
}
