import postcss from 'postcss';

const componentClass = /\.(?:mantle|p)-([a-z][a-z0-9-]*)/gi;

/**
 * Split the generated Aura stylesheet into ordered pieces with known component owners.
 * Unknown selectors stay shared. A selector involving multiple components is retained
 * if any of them is present; its original order is never inferred from render order.
 */
export function planAppearanceFragments(css, packageNames, { compact = false } = {}) {
    const known = new Set(packageNames);
    const matches = new Map();

    function ownerFor(className) {
        if (!matches.has(className)) {
            const parts = className.toLowerCase().split('-');
            let owner = null;

            while (parts.length && !owner) {
                const name = parts.join('');

                if (known.has(name)) {
                    owner = name;
                }

                parts.pop();
            }

            matches.set(className, owner);
        }

        return matches.get(className);
    }

    function relevantOwners(rule, result) {
        for (const [, className] of rule.selector.matchAll(componentClass)) {
            const owner = ownerFor(className);

            if (owner) {
                result.add(owner);
            }
        }
    }

    const root = postcss.parse(css);
    const fragments = [];

    for (const node of root.nodes) {
        const owners = new Set();

        if (node.type === 'rule') {
            relevantOwners(node, owners);
        } else if (node.type === 'atrule' && node.nodes && /^(media|supports|layer|container|scope)$/i.test(node.name)) {
            node.walkRules((rule) => relevantOwners(rule, owners));
        }

        const key = [...owners].sort().join(' ');
        const text = compact ? compactFragment(node) : (node.raws.before ?? '') + node.toString();
        if (!text) continue;
        const previous = fragments.at(-1);

        if (previous?.key === key) {
            previous.css += text;
        } else {
            fragments.push({ index: fragments.length, key, owners: [...owners].sort(), css: text });
        }
    }

    if (!compact && root.raws.after) {
        fragments.push({ index: fragments.length, key: '', owners: [], css: root.raws.after });
    }

    return fragments;
}

/** Assemble a stylesheet from its shared and component-owned fragments in source order. */
export function selectAppearanceFragments(fragments, componentNames) {
    const names = new Set(componentNames);

    return fragments.filter(({ owners }) => owners.length === 0 || owners.some((owner) => names.has(owner)));
}

// Keep selector and declaration semantics; strip only formatting and standalone comments.
function compactFragment(source) {
    if (source.type === 'comment') return '';

    const node = source.clone();
    const compact = (item) => {
        item.raws.before = '';
        item.raws.after = '';

        if (item.type === 'decl') {
            item.raws.between = ':';
        } else if (item.type === 'rule' || item.type === 'atrule') {
            item.raws.between = '';
            item.raws.semicolon = false;

            if (item.type === 'rule') {
                item.selector = item.selectors.join(',');
            }
        }
    };

    compact(node);
    node.walk?.(compact);

    return node.toString();
}
