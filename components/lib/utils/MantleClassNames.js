export const mantleClassName = (name) => {
    if (!/^p-[a-zA-Z_][\w-]*$/.test(name)) {
        return name;
    }

    return name.replace(/^p-multiselect(?=-|$)/, 'p-multi-select').replace(/^p-/, 'mantle-');
};

/** Keep legacy app selectors working without shipping two copies of every style rule. */
export function withMantleClassNames(value) {
    if (typeof value !== 'string' || !/(?:^|\s)p-[\w-]+/.test(value)) {
        return value;
    }

    const names = new Set(value.trim().split(/\s+/));
    const aliases = [...names].map(mantleClassName).filter((name) => !names.has(name));

    return aliases.length ? value + ' ' + aliases.join(' ') : value;
}

/** For component-authored CSS assembled from DOM selectors at runtime. */
const markupHelpers = new Set(['p-fluid', 'p-float-label', 'p-input-filled']);

export const mantleCssSelectors = (css, preserveMarkupHelpers = false) =>
    css.replace(/\.p-[\w-]+/g, (selector) => {
        const name = selector.slice(1);
        const canonical = '.' + mantleClassName(name);

        return preserveMarkupHelpers && markupHelpers.has(name) ? selector : canonical;
    });

export function mantleTransitionClassNames(value) {
    const phases = ['appear', 'enter', 'exit'];
    const suffixes = { '': '', Active: '-active', Done: '-done' };

    if (typeof value !== 'string') {
        return value;
    }

    const names = value.trim().split(/\s+/);
    const [legacyPrefix, canonicalPrefix] = names;

    // cx() already adds an alias to component-authored transition prefixes. React
    // Transition Group must receive per-phase names, not a string with both prefixes.
    if (!/^p-[\w-]+$/.test(legacyPrefix) || names.length > 2 || (canonicalPrefix && canonicalPrefix !== mantleClassName(legacyPrefix))) {
        return value;
    }

    return Object.fromEntries(phases.flatMap((phase) => Object.entries(suffixes).map(([key, suffix]) => [phase + key, withMantleClassNames(legacyPrefix + '-' + phase + suffix)])));
}
