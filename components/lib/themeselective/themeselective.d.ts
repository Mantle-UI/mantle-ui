import type { MantleThemePreset } from '../themes/themes';

export { $dt, applyPreset, createPresetCss, createThemeCss, definePreset, removePreset, resolvePreset, Theme, updatePreset, updatePrimaryPalette, updateSurfacePalette, usePreset } from '../themes/themes';
export type { MantleThemeOptions, MantleThemePreset, MantleTokenPath } from '../themes/themes';

/**
 * Combines common token data with component fragments from the same named
 * preset. Uses the normal runtime appearance and Mantle theme compiler.
 */
export declare function createSelectivePreset(common: MantleThemePreset, ...fragments: MantleThemePreset[]): MantleThemePreset;

/** Fails before mount if either scheme has an unresolved token reference. */
export declare function assertSelectivePreset<T extends MantleThemePreset>(preset: T): T;
