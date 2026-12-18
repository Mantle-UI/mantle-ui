import { LegacyFlexAliasesCss } from './LegacyFlexAliasesCss';

export const SharedAliasesCss = ({ prefix, selector, legacyStatic }) => `
${selector} {
${
    legacyStatic
        ? ''
        : `    color-scheme: var(--${prefix}-color-scheme-value);
    --font-family: var(--${prefix}-typography-font-family);
    --surface-0: var(--${prefix}-surface-0);
    --surface-50: var(--${prefix}-surface-50);
    --surface-100: var(--${prefix}-surface-100);
    --surface-200: var(--${prefix}-surface-200);
    --surface-300: var(--${prefix}-surface-300);
    --surface-400: var(--${prefix}-surface-400);
    --surface-500: var(--${prefix}-surface-500);
    --surface-600: var(--${prefix}-surface-600);
    --surface-700: var(--${prefix}-surface-700);
    --surface-800: var(--${prefix}-surface-800);
    --surface-900: var(--${prefix}-surface-900);
    --surface-950: var(--${prefix}-surface-950);
    --primary-50: var(--${prefix}-primary-50);
    --primary-100: var(--${prefix}-primary-100);
    --primary-200: var(--${prefix}-primary-200);
    --primary-300: var(--${prefix}-primary-300);
    --primary-400: var(--${prefix}-primary-400);
    --primary-500: var(--${prefix}-primary-500);
    --primary-600: var(--${prefix}-primary-600);
    --primary-700: var(--${prefix}-primary-700);
    --primary-800: var(--${prefix}-primary-800);
    --primary-900: var(--${prefix}-primary-900);
    --primary-950: var(--${prefix}-primary-950);
    --content-padding: var(--${prefix}-spacing-content);
    --inline-spacing: var(--${prefix}-spacing-inline);
    --focus-ring: var(--${prefix}-focus-ring-shadow, 0 0 0 var(--${prefix}-focus-ring-width) var(--${prefix}-focus-ring-color));
`
}
    --primary-color: var(--${prefix}-primary-color);
    --primary-color-text: var(--${prefix}-primary-contrast-color);
    --surface-ground: var(--${prefix}-surface-ground);
    --surface-card: var(--${prefix}-surface-card);
    --surface-overlay: var(--${prefix}-surface-overlay);
    --surface-border: var(--${prefix}-surface-border);
    --text-color: var(--${prefix}-text-color);
    --text-color-secondary: var(--${prefix}-text-muted-color);
    --border-radius: var(--${prefix}-form-field-border-radius);
}
${legacyStatic ? '' : LegacyFlexAliasesCss({ prefix, selector })}
${
    legacyStatic
        ? ''
        : `/* Detached imperative overlays also carry their originating scheme. */
[data-mantle-theme-root],
[data-mantle-color-scheme] {
    color-scheme: var(--${prefix}-color-scheme-value);
}

.mantle-component {
    font-family: var(--${prefix}-typography-font-family);
    font-size: var(--${prefix}-typography-component-font-size, inherit);
    font-feature-settings: var(--${prefix}-typography-feature-settings, inherit);
    font-variation-settings: var(--${prefix}-typography-variation-settings, inherit);
}

`
}
`;
