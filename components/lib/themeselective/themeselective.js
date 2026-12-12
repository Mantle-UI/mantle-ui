import { definePreset, resolvePreset } from '../themecompiler/themecompiler';

export { $dt, applyPreset, createPresetCss, createThemeCss, definePreset, removePreset, resolvePreset, Theme, updatePreset, updatePrimaryPalette, updateSurfacePalette, usePreset } from '../themecompiler/themecompiler';

/**
 * Validates custom aliases before mounting. Component templates and CSS
 * callbacks can express extra dependencies that callers must import explicitly.
 */
export const assertSelectivePreset = (preset) => {
    const unresolved = [];

    for (const scheme of ['light', 'dark']) {
        for (const [path, value] of Object.entries(resolvePreset(preset, scheme))) {
            for (const [, reference] of String(value).matchAll(/\{([^}]+)\}/g)) {
                unresolved.push(scheme + ': ' + path + ' -> {' + reference + '}');
            }
        }
    }

    if (unresolved.length) {
        const sample = unresolved.slice(0, 5).join('; ');
        const more = unresolved.length > 5 ? ' (and ' + (unresolved.length - 5) + ' more)' : '';

        throw new Error('Unresolved Mantle token reference: ' + sample + more + '. Import the missing component fragment from the same preset or use the full preset.');
    }

    return preset;
};

/** Composes common and component token data using Mantle's runtime compiler. */
export const createSelectivePreset = (common, ...fragments) => assertSelectivePreset(fragments.reduce((preset, fragment) => definePreset(preset, fragment), definePreset(common)));
