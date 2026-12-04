
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readdirSync,readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const policy = 'mantle-appearance-ownership-audit-1';
const classes = Object.entries({
  calendar: ['p-calendar', 'p-datepicker', 'p-monthpicker', 'p-yearpicker', 'p-timepicker'],
  message: ['p-inline-message'],
  datatable: ['p-datatable'],
  treetable: ['p-treetable'],
  tree: ['p-tree', 'p-treenode'],
  treeselect: ['p-treeselect'],
  menu: ['p-menu'],
  menubar: ['p-menubar'],
  contextmenu: ['p-contextmenu'],
  megamenu: ['p-megamenu'],
  tieredmenu: ['p-tieredmenu'],
  slidemenu: ['p-slidemenu'],
  panelmenu: ['p-panelmenu'],
  dock: ['p-dock'],
  tabmenu: ['p-tabmenu'],
  steps: ['p-steps']
});
const manualDependencies = {
  calendar: ['button', 'inputtext', 'portal', 'ripple'],
  datatable: ['button', 'checkbox', 'dropdown', 'inputtext', 'paginator', 'radiobutton', 'ripple', 'tooltip', 'virtualscroller'],
  treetable: ['checkbox', 'inputtext', 'paginator', 'ripple', 'tooltip'],
  treeselect: ['tree', 'tooltip'],
  tree: ['checkbox', 'ripple'],
  paginator: ['dropdown', 'inputnumber', 'ripple'],
  // These two render compatible Button markup without importing Button.
  togglebutton: ['button'],
  selectbutton: ['button']
};
const byPrefix = (name, family) => name === family || name.startsWith(family + '-');
const uniq = (items) => [...new Set(items)].sort();

export function buildAuditor(repo) {
  const localRequire = createRequire(path.join(repo, 'package.json'));
  const postcss = localRequire('postcss');
  const selectorParser = localRequire('postcss-selector-parser');

  return function assemble(css, packageNames) {
    const ast = postcss.parse(css);
    const buildId = createHash('sha256').update(policy).update('\0').update(css).digest('hex');
    const known = new Set(packageNames);
    const candidateFor = name => {
      if (!name.startsWith('p-')) return null;
      const parts = name.slice(2).split('-');
      while (parts.length) {
        const c = parts.join('');
        if (known.has(c)) return c;
        parts.pop();
      }
      return null;
    };
    const analyzeRule = rule => {
      let syntax;
      try {
        syntax = selectorParser().astSync(rule.selector);
      } catch {
        return { kind: 'shared-ambiguous', reason: 'selector-parse', owners: [], candidateOwners: [] };
      }
      const arms = syntax.nodes.map(arm => {
        // Only positive, direct selection-branch anchors are evidence. In
        // :not(), :has(), :where(), :is(), etc. tokens may be optional or negative.
        const direct = arm.nodes.filter(n => n.type === 'class').map(n => n.value.toLowerCase());
        const potential = [];
        arm.walkClasses(n => potential.push(candidateFor(n.value.toLowerCase())));
        const candidates = uniq(potential.filter(Boolean));
        const matched = classes.filter(([, patterns]) => direct.some(c => patterns.some(p => byPrefix(c, p)))).map(([owner]) => owner);
        if (arm.nodes.some(n => n.type === 'attribute' && n.attribute === 'data-pc-name' && n.operator === '=' && n.value === 'editor' && !n.insensitive)) matched.push('editor');
        // InputGroup is a documented markup class, not an importable owner.
        if (direct.some(c => byPrefix(c, 'p-inputgroup'))) return { reason: 'inputgroup-markup', candidates };
        // Raw menu classes are reused by several emitters. A proved root may
        // own its scoped use; the generic selector/list arm stays shared.
        if (!matched.length && direct.some(c => /^p-(?:menuitem|submenu)(?:-|$)/.test(c))) return { reason: 'generic-menu-structure', candidates };
        // Column / Row declarations do not own any DOM carrying these names.
        // A validated table anchor above can safely scope such selectors.
        if (!matched.length && direct.some(c => /^p-(?:column|row)(?:-|$)/.test(c))) return { reason: 'declaration-marker-no-scope', candidates };
        if (!matched.length) {
          const global = !candidates.length && (direct.includes('p-component') || /^:(root|host)(?![-\w])/.test(arm.toString().trim()) || /data-mantle-(theme-root|color-scheme)/.test(arm.toString()));
          return { reason: global ? 'global-scope' : candidates.length ? 'unreviewed-owner' : 'no-proven-emitter', candidates };
        }
        // Every owner reference must be present in the supplied package
        // inventory. Absence indicates manifest/API drift, not removable CSS.
        if (matched.some(owner => !known.has(owner))) return { reason: 'missing-owner-in-package-inventory', candidates };
        // Keep nested selectors shared until explicit review.
        if (arm.nodes.some(n => n.type === 'nesting')) return { reason: 'nested-selector', candidates };
        return { matched: uniq(matched), candidates };
      });
      const candidates = uniq(arms.flatMap(x => x.candidates));
      const reasons = uniq(arms.flatMap(x => x.reason ? [x.reason] : []));
      if (reasons.length) {
        const anyReview = arms.some(x => x.matched);
        const explicit = reasons.some(x => ['inputgroup-markup', 'generic-menu-structure', 'declaration-marker-no-scope'].includes(x));
        const kind = anyReview ? 'shared-mixed' : explicit ? 'shared-explicit' : reasons.every(x => x === 'global-scope') ? 'shared-global' : 'shared-ambiguous';
        return { kind, reason: reasons.join('+'), owners: [], candidateOwners: candidates, reviewedArmOwners: uniq(arms.flatMap(x => x.matched || [])) };
      }
      const owners = uniq(arms.flatMap(x => x.matched));
      return { kind: 'reviewed-anchor', reason: 'positive-anchor-every-arm', owners, candidateOwners: candidates };
    };
    const nodes = ast.nodes;
    const records = nodes.map((node, ordinal) => {
      const start = ordinal === 0 ? 0 : node.source.start.offset;
      const end = nodes[ordinal + 1]?.source.start.offset ?? css.length;
      let classification;
      if (node.type === 'rule' && !node.nodes.some(child => child.type === 'rule' || child.type === 'atrule')) {
        classification = analyzeRule(node);
      } else if (node.type === 'atrule') {
        // An entire wrapper is shared until a separate reviewed proof can
        // preserve siblings, selector grammar and layer declaration order.
        const conditional = /^(media|supports|container|scope|layer|starting-style)$/i.test(node.name);
        const children = [];
        node.walkRules(child => children.push(analyzeRule(child)));
        classification = {
          kind: conditional ? 'shared-conditional' : 'shared-global',
          reason: '@' + node.name + (node.nodes ? '-whole-wrapper' : '-statement'),
          owners: [],
          candidateOwners: uniq(children.flatMap(x => x.candidateOwners || [])),
          reviewedArmOwners: uniq(children.flatMap(x => [...(x.owners || []), ...(x.reviewedArmOwners || [])])),
          descendantKinds: uniq(children.map(x => x.kind))
        };
      } else {
        classification = { kind: 'shared-global', reason: 'preserve-' + node.type, owners: [], candidateOwners: [] };
      }
      return { id: buildId + ':' + ordinal, ordinal, selector: node.selector || null, css: css.slice(start, end), ...classification };
    });
    if (!nodes.length && css) records.push({ id: buildId + ':0', ordinal: 0, selector: null, css, kind: 'shared-global', reason: 'empty-ast-whitespace', owners: [], candidateOwners: [] });
    assert.equal(records.map(x => x.css).join(''), css, 'all records recreate original CSS byte-for-byte');
    assert.equal(new Set(records.map(x => x.id)).size, records.length);
    return { buildId, policy, manualDependencies, records };
  };
}

export function previewSelection(manifest, roots) {
  const audited = new Set(classes.map(([owner]) => owner));
  audited.add('editor');
  // No unknown requested root can trigger omission. Runtime integration has
  // a stronger requirement: a packed-browser proof for every curated bundle.
  if (!roots.length || roots.some(root => !audited.has(root))) return manifest.records;
  const closure = new Set(roots);
  for (const root of closure) (manualDependencies[root] || []).forEach(dep => closure.add(dep));
  return manifest.records.filter(r => r.kind !== 'reviewed-anchor' || r.owners.some(owner => closure.has(owner)));
}

function test(make) {
  const names = ['calendar','button','inputtext','floatlabel','dropdown','menu','menubar','contextmenu','tieredmenu','dialog','datatable','treetable','tree','treeselect','column','row','stepperpanel','editor','message','paginator','checkbox'];
  const css = [
    '/*leading*/',
    '.p-datepicker-panel {color: red}',
    '.p-dialog, .p-datepicker {color: green}',
    '.p-inputgroup > .p-component, .p-inputgroup > .p-inputwrapper > .p-inputtext {flex:1}',
    '.p-menuitem-link:hover, .p-tieredmenu .p-menuitem-link:hover {color: purple}',
    '.p-menu .p-menuitem-link:hover {background:black}',
    '.p-datatable .p-row-editor-init, .p-treetable .p-column-filter{appearance:none}',
    '.p-row-editor-init:focus{color: red}',
    '.p-tree .p-treenode.p-highlight{color: blue}',
    '.p-treeselect-panel .p-treenode .p-checkbox{color: orange}',
    '.p-stepper-panel {display: block}',
    '[data-pc-name="editor"] .ql-container {color: orange}',
    '.p-inline-message {color: purple}',
    ':not(.p-calendar) .host{color: yellow}',
    ':root{--accent: red}',
    '@media(max-width: 700px){.p-datepicker td {width:2em} :root {--accent: green}}',
    '@layer one,two;',
    '@layer one {.p-calendar{border:0}.unknown{border:1px}}',
    '@font-face{font-family: X;src:url(./fonts/x.woff2)}',
    '@keyframes spin{from{transform:rotate(0)}to{transform:rotate(180deg)}}',
    '.p-datatable .p-inputtext, :where(.p-datatable) .external{color: black}',
    '.p-calendar{color:blue}',
    '.p-calendar{color:blue}   \r\n'
  ].join('\r\n');
  const manifest = make(css,names);
  const rec = manifest.records;
  const find = prefix => rec.find(r => (r.selector || '').startsWith(prefix));
  assert.deepEqual(find('.p-datepicker').owners,['calendar']);
  assert.equal(find('.p-dialog,').kind,'shared-mixed');
  assert.equal(find('.p-inputgroup').kind,'shared-explicit');
  assert.match(find('.p-menuitem-link:hover').reason,/generic-menu-structure/);
  assert.deepEqual(find('.p-menu .p-menuitem').owners,['menu']);
  assert.deepEqual(find('.p-datatable .p-row').owners,['datatable','treetable']);
  assert.equal(find('.p-row-editor-init').kind,'shared-explicit');
  assert.deepEqual(find('.p-tree .p-treenode').owners,['tree']);
  assert.deepEqual(find('.p-treeselect-panel').owners,['tree','treeselect']);
  assert.equal(find('.p-stepper-panel').kind,'shared-ambiguous');
  assert.deepEqual(find('[data-pc-name').owners,['editor']);
  assert.deepEqual(find('.p-inline-message').owners,['message']);
  assert.equal(find(':not').kind,'shared-ambiguous');
  assert.equal(find(':root').kind,'shared-global');
  assert.equal(find('.p-datatable .p-inputtext,').kind,'shared-mixed');
  const media=rec.find(r => r.reason==='@media-whole-wrapper');
  assert.deepEqual(media.descendantKinds,['reviewed-anchor','shared-global']);
  assert.ok(media.css.includes(':root'));
  assert.equal(rec.filter(r => r.reason.startsWith('@layer')).length,2);
  assert.equal(rec.filter(r => r.reason.startsWith('@font-face') || r.reason.startsWith('@keyframes')).length,2);
  assert.notEqual(rec.at(-1).id,rec.at(-2).id);
  assert.equal(rec.map(r=>r.css).join(''),css);
  const active = previewSelection(manifest,['treeselect']);
  assert.ok(active.includes(find('.p-tree .p-treenode')));
  assert.ok(active.includes(find('.p-menuitem-link:hover')));
  assert.ok(!active.includes(find('.p-datepicker')));
  assert.ok(active.includes(media));
  assert.deepEqual(previewSelection(manifest,['unreviewedcomponent']),rec);
  assert.equal(make('.p-datepicker {color:red}',[]).records[0].kind,'shared-ambiguous');
}

async function main() {
  const repo = path.resolve(process.argv[2] || 'C:/Develop/mantle-ui-v11-pilot');
  process.chdir(repo); // Babel source loader resolves from this checkout.
  const make = buildAuditor(repo);
  test(make);
  const lib = path.join(repo, 'components/lib');
  const known = readdirSync(lib,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).filter(n=>readdirSync(path.join(lib,n)).some(f=>f.toLowerCase()===n+'.js'));
  const {loadModule}=await import(pathToFileURL(path.join(repo,'scripts/load-theme-source.mjs')));
  const cssPath=process.argv.find(arg=>arg.startsWith('--package-css='))?.slice('--package-css='.length);
  const css=cssPath?readFileSync(cssPath,'utf8').replace(/^\/\* Generated from Mantle component rules and theme tokens\. Do not edit directly\. \*\/\r?\n/,''):loadModule(path.join(lib,'componentbase/appearance/ComponentStyles.js')).createComponentStyles();
  const manifest=make(css,known);
  const groups={};
  for(const record of manifest.records) {
    const id = record.kind + ' | ' + record.reason + (record.owners.length?' | '+record.owners.join(','):'');
    const group=groups[id] ??= { count:0, bytes:0, example:record.selector || record.css.slice(0,90) };
    group.count++;
    group.bytes+=Buffer.byteLength(record.css);
  }
  const summary={ policy:manifest.policy, selfTest:'pass', buildId:manifest.buildId,total:manifest.records.length,bytes:Buffer.byteLength(css),mode:'audit-only; no shipping classification or computed-style parity',groups };
  console.log(JSON.stringify(process.argv.includes('--full')?{summary,manualDependencies,records:manifest.records}:summary,null,2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();


