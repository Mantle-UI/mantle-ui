import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import postcss from 'postcss';
import { loadModule } from './load-theme-source.mjs';

const { parseSync } = createRequire(import.meta.url)('@babel/core');
const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'components/lib');
const generated = '/* Generated Mantle UI Aura token defaults. Do not edit directly. */\n';
const layer = 'mantle-preset-values';
const propertyPrefix = '--mantle-';
const common = '@common';

// Explicit closures for rendered Mantle parts, in addition to the token-reference
// closure calculated below. User-supplied templates can render other families.
const verifiedEntries = {
    button: { modules: { button: 'Button' }, owners: ['button', 'badge', 'tooltip'] },
    dialog: { modules: { dialog: 'Dialog' }, owners: ['dialog'] },
    calendar: { modules: { calendar: 'Calendar' }, owners: ['calendar', 'inputtext', 'button', 'badge', 'tooltip'] },
    datatable: { modules: { datatable: 'DataTable', column: 'Column' }, owners: ['datatable', 'overlay'] }
};

const schemes = ['light', 'dark'];
const tokenProperty = (name) =>
    propertyPrefix +
    name
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase();

function tokenOwners(preset, resolvePreset) {
    const sharedPaths = new Set(schemes.flatMap((scheme) => Object.keys(resolvePreset({ ...preset, components: {} }, scheme))));
    const properties = new Map();
    const paths = new Map();

    for (const scheme of schemes) {
        for (const name of Object.keys(resolvePreset(preset, scheme))) {
            const owner = sharedPaths.has(name) ? common : name.split('.')[0];
            const property = tokenProperty(name);
            const existing = paths.get(property);

            if (existing && existing !== name) {
                throw new Error('Colliding Aura token paths: ' + existing + ' and ' + name);
            }

            paths.set(property, name);
            properties.set(property, owner);
        }
    }

    return properties;
}

function readAuraValues(distribution, properties) {
    const stylesheet = postcss.parse(fs.readFileSync(path.join(distribution, 'themes/aura.css'), 'utf8'));
    const seen = new Set();

    stylesheet.walkAtRules((rule) => {
        if (rule.name === 'import' && !rule.nodes && /^["']\.\/components\.css["']$/.test(rule.params)) {
            rule.remove();
        } else if (rule.name !== 'media' || rule.params !== '(prefers-color-scheme: dark)' || rule.parent !== stylesheet) {
            throw new Error('Unsupported Aura defaults rule: ' + rule.toString());
        }
    });
    stylesheet.walkRules((rule) => {
        if (rule.selector !== ':root') {
            throw new Error('Aura token defaults must remain on :root: ' + rule.selector);
        }
    });
    stylesheet.walkDecls((declaration) => {
        if (!properties.has(declaration.prop) || declaration.parent.type !== 'rule') {
            throw new Error('Unclassified Aura token declaration: ' + declaration.prop);
        }

        seen.add(declaration.prop);
    });
    stylesheet.walkComments((comment) => comment.remove());

    for (const property of properties.keys()) {
        if (!seen.has(property)) {
            throw new Error('Missing Aura token declaration: ' + property);
        }
    }

    return stylesheet;
}

function visitStrings(value, visitor) {
    if (typeof value === 'string') {
        visitor(value);
    } else if (value && typeof value === 'object') {
        for (const part of Object.values(value)) {
            visitStrings(part, visitor);
        }
    }
}

function tokenDependencies(preset, stylesheet, properties) {
    const graph = new Map();
    const { components, ...shared } = preset;

    const addReference = (owner, property) => {
        const dependency = properties.get(property);

        if (!dependency || owner === dependency) {
            return;
        }

        if (!graph.has(owner)) {
            graph.set(owner, new Set());
        }

        graph.get(owner).add(dependency);
    };

    // The full compiler resolves braces before emitting CSS, so the authored
    // preset must be considered as well as var() references in emitted values.
    for (const [owner, values] of Object.entries({ [common]: shared, ...components })) {
        visitStrings(values, (value) => {
            for (const [, reference] of value.matchAll(/\{([^}]+)\}/g)) {
                addReference(owner, tokenProperty(reference));
            }
        });
    }

    stylesheet.walkDecls((declaration) => {
        for (const [, property] of declaration.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
            addReference(properties.get(declaration.prop), property);
        }
    });

    return graph;
}

function dependencyClosure(owners, graph) {
    const closure = new Set(owners);

    for (const owner of closure) {
        for (const dependency of graph.get(owner) ?? []) {
            closure.add(dependency);
        }
    }

    return closure;
}

function stylesheetFor(owners, stylesheet, properties, appearance = '') {
    const copy = stylesheet.clone();

    copy.walkDecls((declaration) => {
        if (!owners.has(properties.get(declaration.prop))) {
            declaration.remove();
        }
    });
    copy.walkRules((rule) => {
        if (!rule.nodes.length) {
            rule.remove();
        }
    });
    copy.walkAtRules((rule) => {
        if (!rule.nodes.length) {
            rule.remove();
        }
    });

    return generated + appearance + '@layer ' + layer + ' {\n' + copy.toString().trim() + '\n}\n';
}

function moduleFile(distribution, name, field) {
    const metadata = JSON.parse(fs.readFileSync(path.join(distribution, name, 'package.json'), 'utf8'));
    const file = metadata[field];

    if (typeof file !== 'string' || path.basename(file) !== file.replace(/^\.\//, '') || !fs.existsSync(path.join(distribution, name, file))) {
        throw new Error('Missing packaged ' + name + ' ' + field + ' entry');
    }

    return '../../' + name + '/' + file.replace(/^\.\//, '');
}

function ownerLookup(properties) {
    const groups = [...new Set(properties.values())].filter((group) => group !== common);
    const names = new Map(groups.map((group) => [group.toLowerCase(), group]));

    for (const [alias, group] of Object.entries({
        datepicker: 'calendar',
        menuitem: 'menu',
        treenode: 'tree',
        'inline-message': 'message',
        'column-filter': 'datatable',
        'sortable-column': 'datatable',
        'row-editor': 'datatable',
        dataviewlayoutoptions: 'dataview',
        'inputgroup-addon': 'inputgroup'
    })) {
        if (groups.includes(group)) {
            names.set(alias, group);
        }
    }

    return names;
}

function cssOwners(text, lookup) {
    const groups = new Set();

    for (const [, name] of text.matchAll(/(?<![\w-])(?:mantle|p)-([a-z][a-z\d-]*)/g)) {
        const parts = name.split('-');
        let group;

        while (parts.length && !group) {
            group = lookup.get(parts.join('-')) ?? lookup.get(parts.join(''));
            parts.pop();
        }

        if (group) {
            groups.add(group);
        }
    }

    return groups;
}

function addEdges(graph, owner, dependencies) {
    const existing = graph.get(owner) ?? new Set();

    for (const dependency of dependencies) {
        if (dependency !== owner && dependency !== common) {
            existing.add(dependency);
        }
    }

    graph.set(owner, existing);
}

function appearanceAnchor(selector, lookup) {
    // Look only at positive top-level selector text. A negated or alternate
    // branch can otherwise turn a shared rule into a false owner-specific one.
    let text = '';
    let depth = 0;
    let quote;

    for (const character of selector.replace(/\[data-pc-name=(?:"|')?([a-z][a-z\d-]*)(?:"|')?\]/g, '.mantle-$1')) {
        if (quote) {
            if (character === quote) {
                quote = undefined;
            }

            continue;
        }

        if (character === '"' || character === "'") {
            quote = character;
        } else if (character === '(' || character === '[') {
            depth++;
            text += ' ';
        } else if (character === ')' || character === ']') {
            depth--;
        } else if (depth === 0) {
            text += character;
        }
    }

    return cssOwners(text, lookup).values().next().value;
}

function addAppearanceDependencies(graph, appearance, properties, lookup) {
    appearance.walkRules((rule) => {
        const referenced = new Set();

        for (const node of rule.nodes) {
            if (node.type !== 'decl') {
                continue;
            }

            for (const [, property] of node.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
                const owner = properties.get(property);

                if (owner && owner !== common) {
                    referenced.add(owner);
                }
            }
        }

        if (!referenced.size) {
            return;
        }

        for (const selector of rule.selectors) {
            // In ".mantle-calendar .mantle-button" the Calendar activates this rule;
            // shipping a standalone Button must not pull in every composite.
            // If no positive owner is known, the dependency stays shared.
            addEdges(graph, appearanceAnchor(selector, lookup) ?? common, referenced);
        }
    });
}

const identifier = /^[a-zA-Z_$][\w$]*$/;

function readPublicModules(distribution) {
    const modules = new Map();

    for (const entry of fs.readdirSync(distribution, { withFileTypes: true })) {
        const name = entry.name;
        const metadataFile = path.join(distribution, name, 'package.json');

        if (!entry.isDirectory() || !/^[a-z][a-z0-9-]*$/.test(name) || !fs.existsSync(metadataFile)) {
            continue;
        }

        const metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));

        if (!metadata.module || !metadata.main || !metadata.types) {
            continue;
        }

        const module = moduleFile(distribution, name, 'module');
        const text = fs.readFileSync(path.join(distribution, 'static/aura', module), 'utf8');
        const parsed = parseSync(text, { babelrc: false, configFile: false, sourceType: 'module' });
        const bindings = new Set();
        const imports = new Set();
        let hasUnsupportedExports = false;

        for (const node of parsed.program.body) {
            if (node.source?.value) {
                imports.add(node.source.value);
            }

            if (node.type === 'ExportDefaultDeclaration' || node.type === 'ExportAllDeclaration') {
                hasUnsupportedExports = true;
            }

            if (node.type !== 'ExportNamedDeclaration') {
                continue;
            }

            if (node.declaration) {
                // Packaged Rollup modules normally end with named specifiers.
                // Do not invent a truncated public surface if that changes.
                hasUnsupportedExports = true;
            }

            for (const specifier of node.specifiers ?? []) {
                const binding = specifier.exported.name;

                if (!identifier.test(binding ?? '') || binding === 'default') {
                    hasUnsupportedExports = true;
                } else {
                    bindings.add(binding);
                }
            }
        }

        for (const [, specifier] of text.matchAll(/\bimport\(\s*['"](@mantle-ui\/react\/[^'"\\]+)['"]\s*\)/g)) {
            imports.add(specifier);
        }

        modules.set(name, { bindings, hasUnsupportedExports, imports, text });
    }

    return modules;
}

function discoverEntries(distribution, properties, lookup) {
    const modules = readPublicModules(distribution);
    const groups = [...new Set(properties.values())];
    const byPackage = new Map(groups.filter((group) => group !== common).map((group) => [group.toLowerCase(), group]));
    byPackage.set('inputgroupaddon', 'inputgroup');
    const entries = new Map();
    const skipped = {};

    for (const [name, owner] of byPackage) {
        const module = modules.get(name);

        if (!module) {
            continue;
        }

        if (module.hasUnsupportedExports || !module.bindings.size) {
            skipped[name] = 'Unsupported JavaScript export shape; use the full theme.';
            continue;
        }

        entries.set(name, { modules: { [name]: [...module.bindings] }, owners: [owner] });
    }

    for (const [name, { modules: explicitModules, owners }] of Object.entries(verifiedEntries)) {
        const bindings = Object.fromEntries(Object.entries(explicitModules).map(([name, binding]) => [name, [binding]]));

        for (const [name, moduleBindings] of Object.entries(bindings)) {
            for (const binding of moduleBindings) {
                if (!modules.get(name)?.bindings.has(binding)) {
                    throw new Error('Missing verified static export ' + binding + ' from ' + name);
                }
            }
        }

        entries.set(name, { modules: bindings, owners });
    }

    const collect = (packages) => {
        const visited = new Set(packages);
        const owners = new Set();

        for (const name of visited) {
            const owner = byPackage.get(name);
            const module = modules.get(name);

            if (owner && groups.includes(owner)) {
                owners.add(owner);
            }

            if (!module) {
                continue;
            }

            if (owner) {
                for (const group of cssOwners(module.text, lookup)) {
                    owners.add(group);
                }
            }

            for (const specifier of module.imports) {
                const match = /^@mantle-ui\/react\/([^/]+)/.exec(specifier);
                const relative = specifier.startsWith('.') ? path.posix.normalize(path.posix.join(name, specifier)).split('/')[0] : '';
                const imported = match?.[1] ?? relative;

                if (modules.has(imported)) {
                    visited.add(imported);
                }
            }
        }

        return owners;
    };

    for (const [, entry] of entries) {
        entry.owners = [...new Set([...entry.owners, ...collect(Object.keys(entry.modules))])];
    }

    return { entries, skipped };
}

export function buildStaticTokenEntrypoints(distribution = path.resolve(root, process.env.OUTPUT_DIR || 'dist')) {
    const { Aura } = loadModule(path.join(source, 'themes/Aura.js'));
    const { resolvePreset } = loadModule(path.join(source, 'themeinternals/themeinternals.js'));
    const properties = tokenOwners(Aura, resolvePreset);
    const stylesheet = readAuraValues(distribution, properties);
    const graph = tokenDependencies(Aura, stylesheet, properties);
    const lookup = ownerLookup(properties);
    const appearanceFile = path.join(distribution, 'themes/components.css');
    addAppearanceDependencies(graph, postcss.parse(fs.readFileSync(appearanceFile, 'utf8')), properties, lookup);
    const shared = dependencyClosure([common], graph);
    const { entries, skipped } = discoverEntries(distribution, properties, lookup);
    const themeDirectory = path.join(distribution, 'static/aura');
    const assets = new Map();
    const exports = {};
    const inventory = { common: [...shared], verified: Object.keys(verifiedEntries), entries: {}, skipped };

    if (!fs.existsSync(path.join(distribution, 'themes/components.css'))) {
        throw new Error('Static token entrypoints need the packaged appearance stylesheet');
    }

    assets.set('base.css', stylesheetFor(shared, stylesheet, properties, '@import "../../themes/components.css";\n'));

    for (const [entry, { modules, owners }] of entries) {
        const needed = [...dependencyClosure(owners, graph)].filter((owner) => !shared.has(owner));
        const css = ['import "./base.css";'];
        const esm = [];
        const cjs = [];
        const types = [];

        for (const owner of needed) {
            if (!Object.hasOwn(Aura.components, owner)) {
                throw new Error('Unknown Aura component group for ' + entry + ': ' + owner);
            }

            const file = 'tokens/' + owner + '.css';
            css.push('import "./' + file + '";');

            if (!assets.has(file)) {
                assets.set(file, stylesheetFor(new Set([owner]), stylesheet, properties));
            }
        }

        for (const [name, bindings] of Object.entries(modules)) {
            const javascript = moduleFile(distribution, name, 'module');
            const commonJs = moduleFile(distribution, name, 'main');

            esm.push('export { ' + bindings.join(', ') + ' } from "' + javascript + '";');

            for (const binding of bindings) {
                cjs.push('exports.' + binding + ' = require("' + commonJs + '").' + binding + ';');
            }

            types.push('export * from "' + moduleFile(distribution, name, 'types').replace(/\.d\.ts$/, '') + '";');
        }

        assets.set(entry + '.browser.mjs', ["'use client';", ...css, ...esm].join('\n') + '\n');
        assets.set(entry + '.cjs', cjs.join('\n') + '\n');
        assets.set(entry + '.node.mjs', 'export { ' + Object.values(modules).flat().join(', ') + ' } from "./' + entry + '.cjs";\n');
        assets.set(entry + '.d.ts', types.join('\n') + '\n');
        inventory.entries[entry] = { owners: needed, exports: Object.values(modules).flat() };
        const file = './static/aura/' + entry;
        exports['./static/aura/' + entry] = {
            types: file + '.d.ts',
            'react-server': file + '.browser.mjs',
            browser: file + '.browser.mjs',
            node: { import: file + '.node.mjs', require: file + '.cjs' },
            default: file + '.browser.mjs'
        };
    }

    // Write only after verifying every source entry. The root build owns the
    // package.json and merges the additive export map separately.
    for (const [name, content] of assets) {
        const destination = path.join(themeDirectory, name);
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.writeFileSync(destination, content);
    }

    fs.writeFileSync(path.join(themeDirectory, 'manifest.json'), JSON.stringify(inventory, null, 4) + '\n');
    fs.writeFileSync(path.join(distribution, 'static/exports.json'), JSON.stringify(exports, null, 4) + '\n');

    return exports;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    buildStaticTokenEntrypoints(process.argv[2] ? path.resolve(process.argv[2]) : undefined);
}
