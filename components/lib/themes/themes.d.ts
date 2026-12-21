import type { AuraComponentShapes, AuraPrimitiveShape, AuraSemanticShape, AuraTokenPath } from './aura-tokens';

export type { AuraTokenPath } from './aura-tokens';

export interface MantleThemeCssContext {
    prefix: string;
    selector?: string;
    colorScheme?: 'light' | 'dark';
    /** Returns a CSS var() reference, respecting the configured prefix. */
    dt(path: MantleTokenPath, fallback?: string): string;
}

export type MantleThemeCss = string | ((options: MantleThemeCssContext) => string);

export interface MantleComponentTokens {
    colorScheme?: { light?: Record<string, unknown>; dark?: Record<string, unknown> };
    extend?: Record<string, unknown>;
    css?: MantleThemeCss;
    [key: string]: unknown;
}

type LegacyChoiceRoot = 'checkbox' | 'inputswitch' | 'toggleButton';
type LegacyChoiceKeyboardTokenPath = 'checkbox.root.invalidKeyboardFocusColor' | 'inputswitch.root.invalidKeyboardFocusColor' | 'toggleButton.root.invalidKeyboardFocusColor' | 'selectButton.button.invalidKeyboardFocusColor';
type LegacyChoiceFocusShape = { invalidKeyboardFocusColor: true };
type ComponentTokenShapes = AuraComponentShapes & { [Name in LegacyChoiceRoot]: { root: LegacyChoiceFocusShape } } & { selectButton: { button: LegacyChoiceFocusShape } };

/** Built-in paths are suggested; paths from custom presets and extend are also accepted. */
export type MantleTokenPath = AuraTokenPath | LegacyChoiceKeyboardTokenPath | (string & Record<never, never>);

type AuraOverrides<Shape> = {
    [Key in keyof Shape]?: Shape[Key] extends object ? AuraOverrides<Shape[Key]> : string | number | boolean | null;
} & Record<string, unknown>;

type AuraScheme<Shape, Scheme extends 'light' | 'dark'> = Shape extends { colorScheme: Record<Scheme, infer Values> } ? Values : Record<never, never>;
type AuraLocalOverrides<Shape> = MantleComponentTokens &
    AuraOverrides<Omit<Shape, 'colorScheme'>> & {
        colorScheme?: { [Scheme in 'light' | 'dark']?: AuraOverrides<Omit<Shape, 'colorScheme'> & AuraScheme<Shape, Scheme>> };
    };

type AuraComponentOverrides = { [Name in keyof ComponentTokenShapes]?: AuraLocalOverrides<ComponentTokenShapes[Name]> };

export interface ComponentThemeProps<Name extends string = string> {
    /** Component-only token overrides, scoped to this instance and its portal parts. Requires a token preset. */
    dt?: Name extends keyof ComponentTokenShapes ? AuraLocalOverrides<ComponentTokenShapes[Name]> : MantleComponentTokens;
}

export interface MantleThemePreset {
    primitive?: AuraOverrides<AuraPrimitiveShape>;
    semantic?: AuraOverrides<AuraSemanticShape>;
    components?: AuraComponentOverrides & Record<string, MantleComponentTokens>;
    extend?: Record<string, unknown>;
    /** Composed with inherited consuming CSS when using definePreset. */
    css?: MantleThemeCss;
}

export interface MantleThemeOptions {
    prefix?: string;
    darkModeSelector?: string | false;
    /** Selector used by imperative theme CSS APIs. MantleProvider owns its component scope automatically. */
    selector?: string;
    cssLayer?: boolean | { name?: string };
    styleContainer?: HTMLElement | ShadowRoot;
    /** Identifier for the generated style element. */
    styleId?: string;
    /** CSP nonce assigned to the generated style element. */
    nonce?: string;
}

export interface DesignToken {
    name: string;
    variable: string;
    value: string | undefined;
}

export declare const Aura: MantleThemePreset;

export declare function definePreset(basePreset?: MantleThemePreset, overrides?: MantleThemePreset): MantleThemePreset;
export declare function resolvePreset(preset: MantleThemePreset, colorScheme?: 'light' | 'dark'): Record<string, string>;
export declare function createThemeCss(preset: MantleThemePreset, options?: { colorScheme?: 'light' | 'dark'; prefix?: string; selector?: string }): string;
export declare function createPresetCss(preset: MantleThemePreset, options?: MantleThemeOptions): string;
export declare function createComponentThemeCss(preset: MantleThemePreset, name: string, tokens: MantleComponentTokens, options?: MantleThemeOptions & { colorScheme?: 'light' | 'dark'; ownerSelector?: string }): string;
export declare function applyPreset(preset: MantleThemePreset, options?: MantleThemeOptions): MantleThemePreset;
export declare function usePreset(preset: MantleThemePreset, options?: MantleThemeOptions): MantleThemePreset;
export declare function removePreset(options?: Pick<MantleThemeOptions, 'styleContainer' | 'styleId'>): void;
export declare function updatePreset(overrides: MantleThemePreset): MantleThemePreset;
export declare function updatePrimaryPalette(palette: Record<string, string>): MantleThemePreset;
export declare function updateSurfacePalette(palette: Record<string, string>, colorScheme?: 'light' | 'dark'): MantleThemePreset;
export declare function $dt(path: MantleTokenPath, fallback?: string): DesignToken;
export declare const Theme: {
    readonly preset: MantleThemePreset | undefined;
    readonly options: MantleThemeOptions;
    subscribe(listener: (theme: { preset: MantleThemePreset; options: MantleThemeOptions }) => void): () => void;
};
