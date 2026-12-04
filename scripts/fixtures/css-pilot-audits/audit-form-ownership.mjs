
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const [repo, input] = process.argv.slice(2);
const require = createRequire(path.join(repo, 'package.json'));
const parse = require('postcss-selector-parser')();
const sha = value => createHash('sha256').update(value).digest('hex');
const unique = items => [...new Set(items)].sort();

const { summary, records } = JSON.parse(readFileSync(input, 'utf8'));
assert.equal(summary.policy, 'mantle-appearance-ownership-audit-1');
assert.equal(summary.buildId, sha(summary.policy + '\0' + records.map(r => r.css).join('')));
const known = new Set(readdirSync(path.join(repo, 'components/lib'), { withFileTypes: true })
  .filter(e => e.isDirectory())
  .map(e => e.name)
  .filter(n => readdirSync(path.join(repo, 'components/lib', n)).some(f => f.toLowerCase() === n + '.js')));
const anchors = new Map([
  ['inputmask', ['p-inputmask', 'inputmask/InputMaskBase.js']],
  ['inputtextarea', ['p-inputtextarea', 'inputtextarea/InputTextareaBase.js']],
  ['inputnumber', ['p-inputnumber', 'inputnumber/InputNumberBase.js']],
  ['inputotp', ['p-inputotp', 'inputotp/BaseInputOtp.js']],
  ['password', ['p-password', 'password/PasswordBase.js']],
  ['autocomplete', ['p-autocomplete', 'autocomplete/AutoCompleteBase.js']],
  ['mention', ['p-mention', 'mention/MentionBase.js']],
  ['chips', ['p-chips', 'chips/ChipsBase.js']],
  ['inputswitch', ['p-inputswitch', 'inputswitch/InputSwitchBase.js']],
  ['radiobutton', ['p-radiobutton', 'radiobutton/RadioButtonBase.js']],
  ['tristatecheckbox', ['p-tristatecheckbox', 'tristatecheckbox/TriStateCheckboxBase.js']],
  ['multistatecheckbox', ['p-multistatecheckbox', 'multistatecheckbox/MultiStateCheckboxBase.js']],
  ['iconfield', ['p-icon-field', 'iconfield/IconFieldBase.js']],
  ['inputicon', ['p-input-icon', 'inputicon/InputIconBase.js']],
  ['selectbutton', ['p-selectbutton', 'selectbutton/SelectButtonBase.js']],
  ['togglebutton', ['p-togglebutton', 'togglebutton/ToggleButtonBase.js']],
  ['splitbutton', ['p-splitbutton', 'splitbutton/SplitButtonBase.js']]
]);
const matching = (name, root) => name === root || name.startsWith(root + '-');
for (const [component, [anchor, file]] of anchors) {
  assert(known.has(component), component + ' is not in this checkout public inventory');
  assert(readFileSync(path.join(repo,'components/lib',file),'utf8').includes(anchor), file + ': base no longer emits ' + anchor);
}
const generic = ['p-button-group','p-button','p-inputtext','p-checkbox','p-float-label','p-inputgroup'];
const form = [...[...anchors.values()].map(([root]) => root), ...generic];
const sourceFor = c => {
  const parts = c.startsWith('p-') ? c.slice(2).split('-') : [];
  while (parts.length) {
    const owner = parts.join('');
    if (known.has(owner)) return owner;
    parts.pop();
  }
};
const inspect = selector => {
  const arms = parse.astSync(selector).nodes.map(arm => {
    const direct = arm.nodes.filter(n => n.type === 'class').map(n => n.value);
    const all = [];
    arm.walkClasses(n => all.push(n.value));
    const subjects = [...anchors].filter(([, [root]]) => direct.includes(root) ||
      direct.some(c => matching(c,root))).map(([component]) => component);
    const participate = all.some(c => form.some(root => matching(c, root)));
    const foreign = unique(all.map(c => sourceFor(c)).filter(owner =>
      owner && !anchors.has(owner) && !['button', 'buttongroup', 'inputtext', 'checkbox', 'floatlabel'].includes(owner)));
    const raw = all.filter(c => matching(c,'p-inputgroup') || matching(c,'p-float-label'));
    const unproved = arm.nodes.some(n => n.type === 'nesting' ||
      (n.type === 'attribute' && n.attribute === 'data-pc-name'));
    return { subjects, participate, foreign, raw, unproved, direct };
  });
  const owners = unique(arms.flatMap(x => x.subjects));
  if (!arms.some(x=>x.participate)) return null;
  if (arms.some(x=>x.raw.length)) return { decision:'shared',reason:'documented-raw-inputgroup-or-floatlabel' };
  if (arms.some(x=>x.foreign.length || x.unproved)) return { decision:'shared',reason:'foreign-or-unproven-context', foreign:unique(arms.flatMap(x=>x.foreign)) };
  if (arms.some(x=>!x.subjects.length)) return { decision:'shared',reason:'generic-compatible-markup-or-unproved-comma-arm' };
  return { decision:'candidate',reason:'component-specific-positive-anchor-in-every-arm', owners };
};

const cls = selector => inspect(selector);
assert.equal(cls('.p-float-label:has(.p-inputwrapper-focus) > label').reason,'documented-raw-inputgroup-or-floatlabel');
assert.equal(cls('.p-inputgroup > .p-inputnumber > .p-inputtext').decision,'shared');
assert.equal(cls('.p-inputtext, .p-inputmask.p-inputtext').decision,'shared');
assert.equal(cls('.p-checkbox.p-disabled, .p-radiobutton.p-disabled, .p-inputswitch.p-disabled').decision,'shared');
assert.equal(cls('.p-selectbutton.p-button-group > .p-button.p-highlight').owners.join(','),'selectbutton');
assert.equal(cls('.p-button-group > .p-button:first-child').decision,'shared');
assert.equal(cls('.p-button:where(:not(.p-button-outlined))').decision,'shared');
assert.equal(cls(':where(.p-tree) .p-checkbox').decision,'shared');
assert.equal(cls(':where(.p-datatable) .p-radiobutton').decision,'shared');
assert.equal(cls(':has(.p-inputswitch) .p-component').decision,'shared');
assert.equal(cls('.p-inputtext:is(.p-inputotp, .p-inputmask)').decision,'shared');
assert.equal(cls('.p-inputswitch:not(.p-disabled):has(.p-inputswitch-input:hover) .p-inputswitch-slider').owners.join(','),'inputswitch');
assert.equal(cls('.p-radiobutton .p-radiobutton-box, .p-inputswitch .p-inputswitch-slider').owners.join(','),'inputswitch,radiobutton');

const shard = [];
let excludedAlreadyReviewed = 0;
const recordCounts = {};
let matched = 0;
for (const record of records) {
  if (!record.selector) {
    if (record.kind === 'shared-conditional' && form.some(root => record.css.includes('.'+root))) {
      shard.push({id:record.id, ordinal:record.ordinal, cssSha256:sha(record.css), selector:null,
        decision:'shared',reason:'keep-whole-conditional-wrapper'});
      matched++;
    }
    continue;
  }
  const decision = inspect(record.selector);
  if (!decision) continue;
  matched++;
  if (record.kind === 'reviewed-anchor') { excludedAlreadyReviewed++; continue; }
  // Existing shared classification is only strengthened after review. A rule
  // with an explicit old shared reason cannot be offered as a removable candidate.
  if (!['shared-ambiguous'].includes(record.kind) && decision.decision === 'candidate') {
    decision.decision='shared'; decision.reason='preserve-existing-explicit-or-mixed-policy'; delete decision.owners;
  }
  shard.push({id:record.id, ordinal:record.ordinal,cssSha256:sha(record.css),
    selector:record.selector, bytes:Buffer.byteLength(record.css), ...decision});
}
for(const entry of shard){
  const key = entry.decision + ' | ' + entry.reason + (entry.owners ? ' | '+entry.owners.join(',') : '');
  const counts=recordCounts[key] ??= {count:0,bytes:0};
  counts.count++; counts.bytes+=Buffer.byteLength(records[entry.ordinal].css);
}
assert.equal(shard.length + excludedAlreadyReviewed, matched);
assert(shard.filter(x=>x.decision==='candidate').every(x=>x.owners.length));
assert.deepEqual(shard.filter(x=>x.id !== records[x.ordinal].id), []);
console.log(JSON.stringify({
  shardPolicy:'mantle-form-appearance-ownership-audit-1',
  mode:'review candidates only, not shipping allowlist; use exact source hash and parity gate',
  compatiblePolicy:summary.policy,
  buildId:summary.buildId,
  exactInputManifestSha256:sha(readFileSync(input)),
  selfTest:'pass (13 selector cases and identity guards)',
  summary: { fullRecords:records.length, matched, excludedAlreadyReviewed,
    candidate:shard.filter(x=>x.decision==='candidate').length,
    candidateBytes:shard.filter(x=>x.decision==='candidate').reduce((n,x)=>n+x.bytes,0),
    remainShared:shard.filter(x=>x.decision==='shared').length, recordCounts },
  sourceAnchors:Object.fromEntries(anchors),
  dependencyReview: {
    inputmask:['inputtext'], inputtextarea:['tooltip'], inputnumber:['inputtext','ripple','tooltip'],
    inputotp:['inputtext'], password:['iconfield','inputicon','inputtext','portal'],
    autocomplete:['button','inputtext','portal','ripple','tooltip','virtualscroller'],
    mention:['inputtextarea','portal','ripple'], chips:['tooltip'], inputswitch:['tooltip'],
    radiobutton:['tooltip'], checkbox:['tooltip'], tristatecheckbox:['tooltip'],
    multistatecheckbox:['checkbox','tooltip'], iconfield:['inputicon'],
    selectbutton:['button','buttongroup','ripple','tooltip'], togglebutton:['button','ripple','tooltip'],
    splitbutton:['button','tieredmenu','tooltip']
  },
  explicitSharedContract: {
    'p-inputtext':'InputText only is wrong: InputTextarea, InputMask, Dropdown label, Calendar, Chips, Tree filter and native/compatible markup; allow scoped specific anchors only.',
    'p-checkbox':'Three checkbox families use the same DOM contract; Tree/TreeTable/DataTable/MultiSelect composites must retain it.',
    'p-button':'SelectButton and ToggleButton emit Button classes without importing Button. Generic and public markup stays shared.',
    'p-button-group':'ButtonGroup and SelectButton both emit; generic join rules preserved. SplitButton has separate specific anchors.',
    'p-float-label':'AutoComplete and Mention docs use raw span classes, in addition to FloatLabel component. Keep generic and mixed arms.',
    'p-inputgroup':'Public documented raw markup (no JS component owner); keep addon, nested control, group/RTL rules.',
    '@media':'Do not split a wrapper or reorder relative to other CSS; forced colors/print/reduced motion remain whole.'
  },
  records:shard
},null,2));
