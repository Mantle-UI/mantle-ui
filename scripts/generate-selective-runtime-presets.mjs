import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import { getFixedAuraPresetOverrides } from './generate-legacy-presets.mjs';
import { loadModule } from './load-theme-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'components/lib');
const distribution = path.resolve(root, process.env.OUTPUT_DIR || 'dist');
const output = path.join(distribution, 'themes/selective');
mkdirSync(output, { recursive: true });

const { Aura } = loadModule(path.join(source, 'themes/Aura.js'));
const { createLegacyPresetFromOverrides } = loadModule(path.join(source, 'themes/LegacyPresetsCore.js'));
const { legacyThemeNames, getLegacyPresetOverrides } = loadModule(path.join(source, 'themes/LegacyPresets.js'));
const { createComponentStyles } = loadModule(path.join(source, 'componentbase/appearance/ComponentStyles.js'));
const { resolvePreset } = loadModule(path.join(source, 'themeinternals/themeinternals.js'));

const hex = (text) => createHash('sha256').update(text).digest('hex');
const kebab = (value) =>
    value
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase();
const validName = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const byName = new Map(Object.keys(Aura.components).map((name) => [name.toLowerCase(), name]));
const names = [...byName.keys()].sort();
const known = new Set(names);
const tokenRoots = Object.keys(Aura.components)
    .map((name) => [kebab(name), name.toLowerCase()])
    .sort(([a], [b]) => b.length - a.length);
const tokenOwner = (token) => tokenRoots.find(([prefix]) => token === prefix || token.startsWith(prefix + '-'))?.[1];
const commonOwners = new Set(['inputgroup', 'floatlabel'].filter((name) => known.has(name)));
const sharedCssClasses = new Set(['button', 'inputtext', 'checkbox', 'inputicon']);
const authoredDomDependencies = {
    buttongroup: ['button'],
    inputgroup: ['button', 'inputtext'],
    togglebutton: ['button'],
    selectbutton: ['button', 'buttongroup'],
    inputnumber: ['button'],
    checkbox: [],
    tristatecheckbox: ['checkbox'],
    multistatecheckbox: ['checkbox'],
    dataview: ['button', 'paginator'],
    datatable: ['checkbox', 'radiobutton', 'inputtext', 'button', 'dropdown', 'paginator'],
    treetable: ['checkbox', 'inputtext', 'paginator'],
    tree: ['checkbox', 'inputtext'],
    treeselect: ['tree'],
    multiselect: ['checkbox', 'inputtext'],
    colorpicker: ['inputtext'],
    inputtextarea: ['inputtext'],
    chips: ['inputtext']
};

const supportedDependency = (deps, owner, dependency) => {
    if (known.has(owner) && known.has(dependency) && owner !== dependency) deps.get(owner).add(dependency);
};
const baseDeps = new Map(names.map((name) => [name, new Set()]));
for (const [owner, deps] of Object.entries(authoredDomDependencies)) {
    for (const dep of deps) supportedDependency(baseDeps, owner, dep);
}

function sourceFiles(directory) {
    return existsSync(directory)
        ? readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
              const file = path.join(directory, entry.name);
              return entry.isDirectory() ? sourceFiles(file) : /\.jsx?$/.test(entry.name) && !/\.(spec|test)\./.test(entry.name) ? [file] : [];
          })
        : [];
}

for (const owner of names) {
    for (const file of sourceFiles(path.join(source, owner))) {
        const js = readFileSync(file, 'utf8');
        for (const [, request] of js.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.[^'"]+)['"]/g)) {
            const to = path.relative(source, path.resolve(path.dirname(file), request));
            if (!to.startsWith('..') && !path.isAbsolute(to)) supportedDependency(baseDeps, owner, to.split(path.sep)[0]);
        }
        for (const [, token] of js.matchAll(/var\(--mantle-([\w-]+)/g)) supportedDependency(baseDeps, owner, tokenOwner(token));
    }
}

// Include component values referenced by appearance rules. Prefer an explicit
// composite selector to a reusable child class (e.g. .mantle-calendar .mantle-inputtext).
// Keep structural shared values and manual links above for emitters using raw
// markers rather than importing a React component.
const cssAliases = new Map([
    ['mantle-datepicker', 'calendar'],
    ['mantle-monthpicker', 'calendar'],
    ['mantle-yearpicker', 'calendar'],
    ['mantle-timepicker', 'calendar'],
    ['mantle-float-label', 'floatlabel'],
    ['mantle-input-icon', 'inputicon'],
    ['mantle-icon-field', 'iconfield'],
    ['mantle-button-group', 'buttongroup'],
    ['mantle-confirm-dialog', 'confirmdialog'],
    ['mantle-confirm-popup', 'confirmpopup'],
    ['mantle-inline-message', 'message'],
    ['mantle-treenode', 'tree'],
    ['mantle-column-filter-overlay', 'datatable']
]);
const classOwner = (name) => {
    const matched = [...cssAliases].find(([alias]) => name === alias || name.startsWith(alias + '-'));
    if (matched) return known.has(matched[1]) ? matched[1] : undefined;
    if (!name.startsWith('mantle-')) return;
    const bits = name.slice('mantle-'.length).split('-');
    while (bits.length) {
        const key = bits.join('');
        if (known.has(key)) return key;
        bits.pop();
    }
};
postcss.parse(createComponentStyles()).walkRules((rule) => {
    let branches;
    try {
        branches = selectorParser().astSync(rule.selector).nodes;
    } catch {
        return;
    }
    const dependencies = [...rule.toString().matchAll(/var\(--mantle-([\w-]+)/g)].map(([, token]) => tokenOwner(token)).filter(Boolean);
    if (!dependencies.length) return;
    for (const branch of branches) {
        const direct = branch.nodes
            .flatMap((node) => {
                if (node.type === 'class') return [classOwner(node.value)];
                if (node.type === 'attribute' && node.attribute === 'data-pc-name' && node.operator === '=') return [node.value?.toLowerCase()];
                return [];
            })
            .filter((name) => known.has(name));
        const owners = direct.some((name) => !sharedCssClasses.has(name)) ? direct.filter((name) => !sharedCssClasses.has(name)) : direct;
        const containers = [];
        branch.walkClasses((node) => {
            const candidate = classOwner(node.value);
            if (candidate && !sharedCssClasses.has(candidate)) containers.push(candidate);
        });
        // Some existing rules only give the non-child owner in :where().
        for (const owner of owners.some((name) => !sharedCssClasses.has(name)) ? owners : containers.length ? containers : owners) {
            for (const dep of dependencies) supportedDependency(baseDeps, owner, dep);
        }
    }
});

const aliases = (input, consume) => {
    if (typeof input === 'string') {
        for (const [, ref] of input.matchAll(/\{([^}]+)\}/g)) consume(ref);
    } else if (input && typeof input === 'object') {
        for (const value of Object.values(input)) aliases(value, consume);
    }
};
const closure = (initial, dependencies) => {
    const result = new Set(initial);
    for (const name of result) for (const dep of dependencies.get(name) || []) result.add(dep);
    return [...result].sort();
};
const keyObject = (groups, components) => Object.fromEntries([...groups].sort().map((key) => [byName.get(key), components[byName.get(key)]]));
const serialized = (data) =>
    JSON.stringify(data, (_key, value) => {
        assert.notEqual(typeof value, 'function', 'A shipped built-in cannot silently omit a CSS callback');
        return value;
    });
const generated = '/* Generated Mantle selective token data. */\n';
const targets = {};
const modules = new Map();

const writeModule = (kind, identity, code) => {
    const id = kind + '-' + hex(identity).slice(0, 24);
    if (modules.has(id)) {
        assert.equal(modules.get(id), identity, 'Selective module hash collision');
        return id;
    }
    modules.set(id, identity);
    const file = path.join(output, id + '.cjs');
    const text = generated + code + '\n';
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
    return id;
};

const valueModule = (data) => {
    const text = serialized(data);
    return writeModule('values', text, 'module.exports = ' + text + ';');
};

const componentModule = (components) => {
    const dependencies = Object.entries(components).map(([name, value]) => valueModule({ [name]: value }));
    const ids = dependencies.map((_, index) => 't' + index);
    const imports = dependencies.map((file, index) => 'const ' + ids[index] + " = require('./" + file + ".cjs');").join('\n');
    return writeModule('fragment', dependencies.join('\n'), imports + '\nmodule.exports = { components: Object.assign({},' + ids.join(',') + ') };');
};

// Literal requires keep the module graph analyzable to browser bundlers.
// Node ESM default imports interoperate with the same CJS data file.
const expose = (subpath, id) => {
    const data = './themes/selective/' + id + '.cjs';
    targets[subpath] = { types: './themes/selective/preset.d.ts', import: data, require: data };
};

const helper = './themeselective/themeselective';
targets['./themes/selective'] = { types: helper + '.d.ts', node: helper + '.cjs.js', import: helper + '.esm.js', require: helper + '.cjs.js' };
writeFileSync(path.join(output, 'preset.d.ts'), "import type { MantleThemePreset } from '../themes';\ndeclare const preset: MantleThemePreset;\nexport = preset;\n");
const report = [];
const buildPreset = (name, preset, colorScheme) => {
    assert.match(name, validName);
    const { components, ...common } = preset;
    assert.deepEqual(
        Object.keys(components)
            .map((key) => key.toLowerCase())
            .sort(),
        names,
        'Unexpected component groups: ' + name
    );
    const dependencies = new Map([...baseDeps].map(([key, set]) => [key, new Set(set)]));
    for (const key of names) aliases(components[byName.get(key)], (token) => supportedDependency(dependencies, key, tokenOwner(kebab(token))));
    const shared = new Set(commonOwners);
    aliases(common, (token) => {
        const dep = tokenOwner(kebab(token));
        if (dep) shared.add(dep);
    });
    const retainedShared = closure(shared, dependencies);
    const sharedTokens = { ...common, components: keyObject(retainedShared, components) };
    expose('./themes/selective/' + name, valueModule(sharedTokens));
    const schemes = ['light', 'dark'];
    const resolved = Object.fromEntries(schemes.map((scheme) => [scheme, resolvePreset(preset, scheme)]));
    const check = (scope, key) => {
        for (const scheme of schemes) {
            for (const [token, value] of Object.entries(resolvePreset(scope, scheme))) {
                assert.equal(value, resolved[scheme][token], name + '/' + key + '/' + scheme + ': ' + token);
            }
        }
    };
    check(sharedTokens, 'common');
    const groups = {};
    for (const key of names) {
        assert.match(key, validName);
        const retained = closure([key], dependencies);
        const tokens = keyObject(
            retained.filter((group) => group === key || !retainedShared.includes(group)),
            components
        );
        check({ ...sharedTokens, components: { ...sharedTokens.components, ...tokens } }, key);
        expose('./themes/selective/' + name + '/' + key, componentModule(tokens));
        groups[key] = retained;
    }
    report.push({ name, colorScheme, shared: retainedShared, groups });
};

buildPreset('aura', Aura, 'system');
for (const name of [...legacyThemeNames, 'aura-light-emerald', 'aura-dark-emerald']) {
    const data = name.startsWith('aura-') ? getFixedAuraPresetOverrides(name.split('-')[1]) : getLegacyPresetOverrides(name);
    buildPreset(name, createLegacyPresetFromOverrides(data), data.colorScheme);
}
for (const conditions of Object.values(targets)) {
    for (const target of new Set(Object.values(conditions))) assert.ok(existsSync(path.resolve(distribution, target)), target + ' does not exist');
}

// Remove only obsolete files matching this generator's exact filename
// contract, after the new output and targets have been verified.
for (const name of readdirSync(output)) {
    if (/^(values|fragment)-[a-f0-9]{24}\.(mjs|cjs)$/.test(name) && !(name.endsWith('.cjs') && modules.has(name.slice(0, -4)))) {
        unlinkSync(path.join(output, name));
    }
}

writeFileSync(path.join(output, 'exports.json'), JSON.stringify(targets, null, 2) + '\n');
if (process.env.MANTLE_SELECTIVE_REPORT) {
    writeFileSync(process.env.MANTLE_SELECTIVE_REPORT, JSON.stringify({ presets: report, distinctDataModules: modules.size, publicEntries: Object.keys(targets).length }, null, 2) + '\n');
}
console.log('Verified ' + report.length + ' selective presets × ' + names.length + ' component groups, in both schemes; ' + modules.size + ' distinct data modules.');
