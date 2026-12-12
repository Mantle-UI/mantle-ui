import { Aura } from './Aura';
import { getPresetStyles, mergePreset as definePreset, withPresetStyles } from '../themecompiler/themecompiler';

const fixedAura = new Map();

// Legacy names represent fixed colors, even when the OS scheme changes.
// Project the shared Aura defaults into that single scheme; a later ordinary
// definePreset(legacyPreset, overrides) can then override those defaults.
const projectScheme = (value, scheme) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return value;
    }

    const { colorScheme, ...common } = value;
    const projected = Object.fromEntries(Object.entries(common).map(([key, token]) => [key, projectScheme(token, scheme)]));

    return colorScheme?.[scheme] ? definePreset(projected, projectScheme(colorScheme[scheme], scheme)) : projected;
};

export const createLegacyPresetFromOverrides = ({ colorScheme, tokens }) => {
    if (!fixedAura.has(colorScheme)) {
        fixedAura.set(colorScheme, withPresetStyles(projectScheme(Aura, colorScheme), getPresetStyles(Aura)));
    }

    return definePreset(fixedAura.get(colorScheme), tokens);
};
