import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import { format, resolveConfig } from 'prettier';
import { loadModule } from './load-theme-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'public/themes');
const modules = path.join(root, 'components/lib');
const generated = path.join(modules, 'themes/LegacyPresetsData');

// Fixed Aura Dark keeps its published Dropdown popup frame and option opacity.
export const getFixedAuraPresetOverrides = (colorScheme) => ({
    colorScheme,
    tokens: {
        components: {
            button: { label: { fontWeight: '700' } },
            progressspinner: { circle: { color: '{primary.color}', animationName: 'none' } },
            tree: { root: { emptySectionScale: '1' } },
            tooltip: { root: { borderWidth: 'initial' } },
            calendar: {
                input: {
                    // The published fields kept their normal border and drew the legacy halo after focus entered the popup.
                    openFocusBorderColor: '{calendar.input.borderColor}',
                    focusHoverBorderColor: '{calendar.input.hoverBorderColor}',
                    openFocusHoverBorderColor: '{calendar.input.hoverBorderColor}',
                    openFocusShadow: colorScheme === 'dark' ? '0 0 0 0.2rem rgba(34, 211, 238, 0.2)' : '0 0 0 0.2rem #a7f3d0'
                }
            },
            ...(colorScheme === 'dark'
                ? {
                      dropdown: {
                          panel: {
                              borderWidth: '1px',
                              shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)'
                          },
                          option: { disabledOpacity: '0.4' },
                          header: { filterPadding: '0.75rem', filterMarginInlineEnd: '-1.75rem' },
                          optionGroup: { color: 'rgba(255, 255, 255, 0.87)', background: '#374151' }
                      }
                  }
                : { dropdown: { header: { filterPadding: '0.75rem', filterMarginInlineEnd: '-1.75rem' }, optionGroup: { color: '#374151', background: '#ffffff' } } })
        }
    }
});

const reference = /^var\(--mantle-([a-z0-9-]+)\)$/;
const inputTextStateReference = /^var\(--mantle-inputtext-state-[a-z-]+,\s*var\(--mantle-([a-z0-9-]+)\)\)$/;
const contextMenuActiveColorReference = /^var\(--mantle-(contextmenu-(?:item|icon|submenu-icon)-active-color),\s*var\(--mantle-contextmenu-item-stock-active-color\)\)$/;
const size = /^(?:0|(?:-?(?:\d+(?:\.\d+)?|\.\d+))(?:px|rem|em|%|vh|dvh|vw|ch|ex|lh))$/;
const kebab = (value) =>
    value
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase();
const selectors = (selector) =>
    selector
        .replace(/\s+([>+~])\s+/g, '$1')
        .replaceAll(':not(:disabled)', ':enabled')
        .replace(/\s+/g, ' ')
        .trim();

const set = (tokens, token, value) => {
    if (value === undefined || value === '') {
        return;
    }

    const names = token.split('.');
    const end = names.pop();
    const parent = names.reduce((object, key) => (object[key] ??= {}), tokens);

    parent[end] = value;
};

const words = (value) =>
    valueParser(value ?? '')
        .nodes.filter(({ type }) => type !== 'space')
        .map((node) => valueParser.stringify(node));

function parseStyles(css, media, mapSelector = (selector) => selector) {
    const styles = new Map();

    postcss.parse(css).walkRules((rule) => {
        let matchingMedia = false;
        for (let parent = rule.parent; parent?.type === 'atrule'; parent = parent.parent) {
            if (media && parent.name === 'media' && parent.params === media) {
                matchingMedia = true;
            } else if (parent.name !== 'layer') {
                return;
            }
        }

        if (media && !matchingMedia) {
            return;
        }

        for (const selector of rule.selectors) {
            const key = selectors(mapSelector(selector));
            const properties = styles.get(key) || new Map();

            for (const decl of rule.nodes) {
                if (decl.type === 'decl') {
                    const previous = properties.get(decl.prop);

                    if (decl.important || !previous?.important) {
                        properties.set(decl.prop, decl);
                    }
                }
            }

            styles.set(key, properties);
        }
    });

    return styles;
}

function resolveLegacyValue(value, variables, resolving = new Set()) {
    if (value === undefined) {
        return;
    }

    // Viva Dark's old surface-hover declaration leaked an unexpanded Sass color into the published CSS.
    const legacySassAlpha = /^rgba\(\$primaryColor,\s*(0(?:\.\d+)?|1(?:\.0+)?)\)$/i.exec(value.trim());

    if (legacySassAlpha) {
        const primaryColor = variables.get('--primary-color')?.value;
        assert.match(primaryColor ?? '', /^#[\da-f]{6}$/i, 'The legacy Sass primary color needs a six-digit CSS hex color.');
        const channels = primaryColor
            .slice(1)
            .match(/../g)
            .map((channel) => Number.parseInt(channel, 16));

        return 'rgba(' + channels.join(', ') + ', ' + legacySassAlpha[1] + ')';
    }

    let unresolved = false;
    const parsed = valueParser(value);

    parsed.walk((node) => {
        if (node.type !== 'function' || node.value !== 'var') {
            return;
        }

        const [name, ...tail] = node.nodes.filter((part) => part.type !== 'space');
        const variable = name?.value;
        const fallbackIndex = tail.findIndex((part) => part.type === 'div' && part.value === ',');
        const fallback = fallbackIndex === -1 ? undefined : valueParser.stringify(tail.slice(fallbackIndex + 1));
        const candidate = resolving.has(variable) ? undefined : variables.get(variable)?.value;
        const resolved = resolveLegacyValue(candidate ?? fallback, variables, new Set([...resolving, variable]));

        if (resolved === undefined) {
            unresolved = true;
        } else {
            node.type = 'word';
            node.value = resolved;
        }

        return false;
    });

    return unresolved
        ? undefined
        : parsed
              .toString()
              .replace(/\s*\n\s*/g, ' ')
              .trim();
}

function summarizeTheme(name, css) {
    const styles = parseStyles(css);
    const variables = styles.get(':root') ?? new Map();
    const variable = (key) => resolveLegacyValue(variables.get(key)?.value, variables);
    const get = (selector, ...properties) => properties.map((property) => resolveLegacyValue(styles.get(selectors(selector))?.get(property)?.value, variables)).find((value) => value !== undefined);

    const originalColorScheme = variable('color-scheme');
    // Vela declares "light dark" for native controls while its component palette is fixed dark.
    // Resolve an actual Aura scheme, but keep that original CSS hint as a separate value.
    const fixedColorScheme = /^(arya|luna|vela)-|dark/.test(name) ? 'dark' : 'light';
    const colorScheme = originalColorScheme === 'light' || originalColorScheme === 'dark' ? originalColorScheme : fixedColorScheme;

    return { styles, variables, variable, get, colorScheme, colorSchemeValue: originalColorScheme ?? colorScheme };
}

function collectLegacyPalette(name, theme, color) {
    const scales = new Map();

    for (const key of theme.variables.keys()) {
        const match = key.match(/^--([a-z]+)-([1-9]\d?)0$/);

        if (match && !['surface', 'gray', 'primary'].includes(match[1])) {
            const scale = scales.get(match[1]) || {};

            scale[Number(match[2]) * 10] = theme.variable(key);
            scales.set(match[1], scale);
        }
    }

    const accent = name.split('-').at(-1);
    const matching = [...scales.values()].find((scale) => Object.values(scale).includes(color));
    const named = scales.get(accent);
    const best = named && Object.values(named).includes(color) ? named : (matching ?? named);
    const scale = best ?? { 500: color };

    if (scale[900] && !scale[950]) {
        scale[950] = scale[900];
    }

    // Some themes' root accent is outside their decorative palette.
    // Preserve the actual button/primary token even in that case.
    return scale;
}

function getState(theme, selector, state, ...properties) {
    const forms = state === 'hover' || state === 'active' ? [selector + ':enabled:' + state, selector + ':' + state] : [selector + ':' + state, selector + ':enabled:' + state];

    return forms.map((value) => theme.get(value, ...properties)).find((value) => value !== undefined);
}

function getPadding(theme, selector) {
    const values = words(theme.get(selector, 'padding'));

    if (values.length > 2 || values.some((value) => !size.test(value))) {
        return {};
    }

    return {
        paddingX: theme.get(selector, 'padding-inline') ?? values[1] ?? values[0],
        paddingY: theme.get(selector, 'padding-block') ?? values[0]
    };
}

function getBorder(theme, selector) {
    const parts = words(theme.get(selector, 'border'));
    const borderStyle = parts.find((value) => /^(?:none|solid|dashed|dotted|double|groove|ridge|inset|outset|hidden)$/.test(value));

    return {
        borderWidth: theme.get(selector, 'border-width') ?? parts.find((value) => size.test(value)),
        borderStyle: theme.get(selector, 'border-style') ?? borderStyle,
        borderColor: theme.get(selector, 'border-color') ?? parts.find((value) => !size.test(value) && value !== borderStyle) ?? (borderStyle === 'none' ? 'currentColor' : undefined)
    };
}

function migrateInlineMessageBorders(tokens, theme) {
    const severities = ['success', 'info', 'warn', 'error'];
    const borders = severities.map((severity) => getBorder(theme, '.p-inline-message.p-inline-message-' + severity));
    const commonWidth = borders[0].borderWidth;

    // Legacy widths live on the severity selectors, but the token is shared.
    // Only collapse compatible declarations; never pick an arbitrary severity.
    if (commonWidth !== undefined && borders.every(({ borderStyle, borderWidth }) => borderWidth === commonWidth && (borderStyle === 'solid' || (borderStyle === 'none' && parseFloat(borderWidth) === 0)))) {
        set(tokens, 'components.message.root.borderWidth', commonWidth);
    }

    borders.forEach(({ borderStyle, borderColor }, index) => {
        if (borderStyle === 'solid') {
            set(tokens, 'components.message.' + severities[index] + '.borderColor', borderColor);
        }
    });
}

// Restore the Link palette only where migration made at least one enabled Link nearly unreadable.
const legacyLinkPalettes = new Set([
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'fluent-light',
    'lara-light-amber',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light',
    'tailwind-light',
    'viva-light'
]);

// Only legacy native filled focus differs in these InputNumber palettes.
const inputNumberFilledFocusBackgroundRegressions = new Set([
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'md-dark-deeppurple',
    'md-dark-indigo',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-dark-deeppurple',
    'mdc-dark-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'mira',
    'nano',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light',
    'tailwind-light'
]);

// InputNumber uses its own placeholder token; restore the published foreground only where it lost contrast.
const inputNumberPlaceholderContrastRegressions = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'arya-purple',
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'md-dark-deeppurple',
    'md-dark-indigo',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-dark-deeppurple',
    'mdc-dark-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-dark',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'vela-purple',
    'viva-dark'
]);

// Only fixed themes whose masked field placeholder lost legibility vs the published v10 stylesheet.
const inputMaskPlaceholderContrastRegressions = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'arya-purple',
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'md-dark-deeppurple',
    'md-dark-indigo',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-dark-deeppurple',
    'mdc-dark-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-dark',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'vela-purple',
    'viva-dark'
]);

// These fixed InputMask themes lost a legacy filled-focus backdrop, while rest and hover still match.
const inputMaskFilledFocusBackgroundRegressions = new Set([
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nano',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light',
    'tailwind-light'
]);

// Standalone InputText palettes with an independently verified legacy filled-focus backdrop.
const standaloneInputTextFilledFocusRegressions = new Set(['lara-light-indigo', 'mira', 'nano', 'saga-blue', 'soho-light', 'tailwind-light']);

// These fixed themes lost placeholder contrast when the old prefixed declaration was not migrated.
const inputTextPlaceholderContrastRegressions = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'arya-purple',
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-dark',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'vela-purple',
    'viva-dark'
]);

function migrateInputGroupSpacing(tokens, theme, name) {
    const selector = '.p-inputgroup-addon';
    const [paddingY, paddingX = paddingY] = words(theme.get(selector, 'padding'));
    const minWidth = theme.get(selector, 'min-width');

    assert.ok(paddingY && paddingX && minWidth, 'Missing legacy InputGroup addon spacing for ' + name);
    set(tokens, 'components.inputgroup.addon.minWidth', minWidth);
    set(tokens, 'components.inputgroup.addon.paddingX', paddingX);
    set(tokens, 'components.inputgroup.addon.paddingY', paddingY);
}

function migrateControls(tokens, theme, presetName) {
    const buttonSelector = '.p-button';
    const isLegacyMaterialButton = /^mdc?-(?:light|dark)-(?:deeppurple|indigo)$/.test(presetName);
    const inputSelector = '.p-inputtext';
    const buttonLabelFontWeight = theme.get('.p-button .p-button-label', 'font-weight') ?? theme.get('.p-button-label', 'font-weight');
    const root = {
        ...getPadding(theme, buttonSelector),
        background: '{primary.color}',
        ...getBorder(theme, buttonSelector),
        color: '{primary.contrastColor}',
        hoverBackground: '{primary.hoverColor}',
        hoverColor: getState(theme, buttonSelector, 'hover', 'color'),
        activeBackground: '{primary.activeColor}',
        activeColor: getState(theme, buttonSelector, 'active', 'color'),
        borderRadius: theme.get(buttonSelector, 'border-radius'),
        fontSize: theme.get(buttonSelector, 'font-size'),
        fontWeight: theme.get('.p-button .p-button-label', 'font-weight') ?? theme.get(buttonSelector, 'font-weight') ?? theme.get('.p-component', 'font-weight'),
        // Classic themes space icons with their margins. Do not also inherit Aura's flex gap.
        gap: theme.get(buttonSelector, 'gap') ?? '0px',
        iconGap: theme.get('.p-button .p-button-icon-left', 'margin-inline-end', 'margin-right'),
        iconOnlyWidth: theme.get('.p-button.p-button-icon-only', 'width'),
        iconOnlyPadding: theme.get('.p-button.p-button-icon-only', 'padding'),
        roundedRadius: theme.get('.p-button.p-button-rounded', 'border-radius'),
        raisedShadow: theme.get('.p-button.p-button-raised', 'box-shadow'),
        focusShadow: getState(theme, buttonSelector, 'focus', 'box-shadow') ?? theme.variable('--focus-ring'),
        // Legacy Material used focus fills rather than outlines; several quiet Button variants no longer paint that fill.
        focusOutline: isLegacyMaterialButton ? '2px solid {text.color}' : getState(theme, buttonSelector, 'focus', 'outline'),
        focusBackground: getState(theme, buttonSelector, 'focus', 'background-color', 'background'),
        focusTextColor: getState(theme, buttonSelector, 'focus', 'color'),
        focusBorderColor: getState(theme, buttonSelector, 'focus', 'border-color')
    };

    for (const [part, selector] of Object.entries({ small: '.p-button.p-button-sm', large: '.p-button.p-button-lg' })) {
        for (const [token, value] of Object.entries({ ...getPadding(theme, selector), fontSize: theme.get(selector, 'font-size') })) {
            set(tokens, 'components.button.' + part + '.' + token, value);
        }
    }

    for (const [token, value] of Object.entries(root)) {
        set(tokens, 'components.button.root.' + token, value);
    }

    if (buttonLabelFontWeight && buttonLabelFontWeight !== root.fontWeight) {
        set(tokens, 'components.button.label.fontWeight', buttonLabelFontWeight);
    }

    for (const [name, legacy] of Object.entries({ secondary: 'secondary', success: 'success', info: 'info', warning: 'warning', danger: 'danger', help: 'help', contrast: 'contrast' })) {
        const selectors = ['.p-button.p-button-' + legacy, '.p-button-' + legacy + '.p-button'];
        const field = (state, ...properties) => selectors.map((selector) => (state ? getState(theme, selector, state, ...properties) : theme.get(selector, ...properties))).find((value) => value !== undefined);
        const quiet = selectors.map((selector) => theme.get(selector + '.p-button-text', 'color')).find((value) => value !== undefined);
        // These fixed dark presets have no authored Contrast rules; the default quiet fallback is their dark Solid surface.
        const needsReadableQuietContrast = name === 'contrast' && /^(?:(?:arya|vela)-(?:blue|green|orange|purple)|luna-(?:amber|blue|green|pink))$/.test(presetName);
        const values = {
            background: field(undefined, 'background-color', 'background'),
            color: field(undefined, 'color'),
            hoverBackground: field('hover', 'background-color', 'background'),
            hoverColor: field('hover', 'color'),
            activeBackground: field('active', 'background-color', 'background'),
            activeColor: field('active', 'color'),
            quietColor: quiet ?? (needsReadableQuietContrast ? '{text.color}' : undefined),
            quietHoverBackground: selectors.map((selector) => getState(theme, selector + '.p-button-text', 'hover', 'background-color', 'background')).find((value) => value !== undefined)
        };

        for (const [token, value] of Object.entries(values)) {
            set(tokens, 'components.button.' + name + '.' + token, value);
        }
    }

    const quiet = {
        color: theme.get('.p-button.p-button-text', 'color'),
        hoverBackground: getState(theme, '.p-button.p-button-text', 'hover', 'background-color', 'background'),
        hoverBorderColor: getState(theme, '.p-button.p-button-outlined', 'hover', 'border-color')
    };

    for (const [token, value] of Object.entries(quiet)) {
        set(tokens, 'components.button.quiet.' + token, value);
    }

    if (legacyLinkPalettes.has(presetName)) {
        const selector = '.p-button.p-button-link';
        const background = theme.get(selector, 'background-color', 'background') ?? 'transparent';
        const borderColor = getBorder(theme, selector).borderColor ?? 'transparent';
        const link = {
            color: theme.get(selector, 'color'),
            background,
            borderColor,
            hoverColor: getState(theme, selector, 'hover', 'color'),
            hoverBackground: getState(theme, selector, 'hover', 'background-color', 'background') ?? background,
            hoverBorderColor: getState(theme, selector, 'hover', 'border-color') ?? borderColor,
            activeColor: getState(theme, selector, 'active', 'color'),
            activeBackground: getState(theme, selector, 'active', 'background-color', 'background'),
            activeBorderColor: getState(theme, selector, 'active', 'border-color'),
            // These fixed light Material presets lost the inherited focus fill when Link became transparent.
            focusOutline: /^mdc?-light-(?:deeppurple|indigo)$/.test(presetName) ? '2px solid {button.link.color}' : undefined
        };

        for (const [token, value] of Object.entries(link)) {
            set(tokens, 'components.button.link.' + token, value);
        }
    }

    const field = {
        ...getPadding(theme, inputSelector),
        ...getBorder(theme, inputSelector),
        color: theme.get(inputSelector, 'color'),
        background: theme.get(inputSelector, 'background-color', 'background'),
        borderRadius: theme.get(inputSelector, 'border-radius'),
        hoverBorderColor: getState(theme, inputSelector, 'hover', 'border-color'),
        focusBorderColor: getState(theme, inputSelector, 'focus', 'border-color'),
        filledBackground: theme.get('.p-input-filled .p-inputtext', 'background-color', 'background'),
        placeholderColor: theme.get('.p-inputtext::placeholder', 'color') ?? theme.get('::placeholder', 'color')
    };

    for (const [token, value] of Object.entries(field)) {
        set(tokens, 'semantic.formField.' + token, value);
    }

    const inputFocusShadow = getState(theme, inputSelector, 'focus', 'box-shadow');

    set(tokens, 'components.inputtext.root.focusShadow', inputFocusShadow);

    const invalidInputText = '.p-inputtext.p-invalid.p-component';
    const invalidInputTextBorderColor = theme.get(invalidInputText, 'border-color');
    const invalidInputTextFocusShadow = theme.get(inputSelector + ':enabled:focus.p-invalid', 'box-shadow') ?? getState(theme, invalidInputText, 'focus', 'box-shadow') ?? inputFocusShadow ?? 'none';

    assert.ok(invalidInputTextBorderColor, 'Missing legacy InputText invalid border for ' + presetName);
    set(tokens, 'components.inputtext.root.invalidBorderColor', invalidInputTextBorderColor);
    set(tokens, 'components.inputtext.root.invalidFocusShadow', invalidInputTextFocusShadow);

    const invalidPassword = '.p-password.p-invalid.p-component > .p-inputtext';
    const invalidPasswordBorder = theme.get(invalidPassword, 'border-color') ?? invalidInputTextBorderColor;

    // These controls rendered their historical focus paints through InputText,
    // but v11 allows each control to override them independently.
    for (const [component, invalidBorder, invalidShadow] of [
        ['inputmask.root', invalidInputTextBorderColor, invalidInputTextFocusShadow],
        ['password.input', invalidPasswordBorder, getState(theme, invalidPassword, 'focus', 'box-shadow') ?? invalidInputTextFocusShadow],
        ['inputotp.input', invalidInputTextBorderColor, invalidInputTextFocusShadow],
        ['mention.input', invalidInputTextBorderColor, invalidInputTextFocusShadow]
    ]) {
        set(tokens, 'components.' + component + '.focusShadow', inputFocusShadow ?? 'none');
        const borderOwner = component === 'mention.input' ? 'mention.root' : component;

        set(tokens, 'components.' + borderOwner + '.invalidBorderColor', invalidBorder);
        set(tokens, 'components.' + component + '.invalidFocusShadow', invalidShadow);
    }

    // Chips paints the container when the wrapper carries .p-focus.
    const chipsShadow = theme.get('.p-chips:not(.p-disabled).p-focus .p-chips-multiple-container', 'box-shadow') ?? 'none';
    const chipsInvalidBorder = theme.get('.p-chips.p-invalid.p-component > .p-inputtext', 'border-color') ?? invalidInputTextBorderColor;

    set(tokens, 'components.chips.multipleContainer.invalidBorderColor', chipsInvalidBorder);
    set(tokens, 'components.chips.multipleContainer.invalidFocusShadow', chipsShadow);

    // InputTextarea used the same legacy .p-inputtext paints but now owns independent tokens.
    set(tokens, 'components.inputtextarea.root.focusShadow', inputFocusShadow ?? 'none');
    set(tokens, 'components.inputtextarea.root.invalidBorderColor', invalidInputTextBorderColor);
    set(tokens, 'components.inputtextarea.root.invalidFocusShadow', invalidInputTextFocusShadow);
    // InputNumber also rendered its focus paint through the legacy .p-inputtext rule.
    set(tokens, 'components.inputnumber.input.focusShadow', inputFocusShadow ?? 'none');
    const invalidNumber = '.p-inputnumber.p-invalid.p-component > .p-inputtext';
    const invalidNumberFocus = '.p-inputnumber.p-invalid .p-inputtext';

    set(tokens, 'components.inputnumber.input.invalidBorderColor', theme.get(invalidNumber, 'border-color'));
    set(tokens, 'components.inputnumber.input.invalidFocusShadow', getState(theme, invalidNumberFocus, 'focus', 'box-shadow') ?? inputFocusShadow ?? 'none');

    if (standaloneInputTextFilledFocusRegressions.has(presetName)) {
        const background = theme.get('.p-input-filled .p-inputtext:enabled:focus', 'background-color', 'background');
        assert.ok(background, 'Missing legacy standalone InputText filled-focus background for ' + presetName);
        set(tokens, 'components.inputtext.root.filledFocusBackground', background);
    }

    if (inputTextPlaceholderContrastRegressions.has(presetName)) {
        const color = theme.get('::-webkit-input-placeholder', 'color');
        assert.ok(color, 'Missing legacy InputText placeholder color for ' + presetName);
        set(tokens, 'components.inputtext.root.placeholderColor', color);
    }

    if (inputNumberFilledFocusBackgroundRegressions.has(presetName)) {
        const background = theme.get('.p-inputtext.p-variant-filled:enabled:focus', 'background-color');
        assert.ok(background, 'Missing legacy InputNumber filled focus background for ' + presetName);
        set(tokens, 'components.inputnumber.input.filledFocusBackground', background);
    }

    if (inputNumberPlaceholderContrastRegressions.has(presetName)) {
        const color = theme.get('::-webkit-input-placeholder', 'color');
        assert.ok(color, 'Missing legacy InputNumber placeholder color for ' + presetName);
        set(tokens, 'components.inputnumber.input.placeholderColor', color);
    }

    if (inputMaskPlaceholderContrastRegressions.has(presetName)) {
        const color = theme.get('::-webkit-input-placeholder', 'color');
        assert.ok(color, 'Missing legacy InputMask placeholder color for ' + presetName);
        set(tokens, 'components.inputmask.root.placeholderColor', color);
    }

    if (inputMaskFilledFocusBackgroundRegressions.has(presetName)) {
        const background = theme.get('.p-input-filled .p-inputtext:enabled:focus', 'background-color', 'background');
        assert.ok(background, 'Missing legacy InputMask filled focus background for ' + presetName);
        set(tokens, 'components.inputmask.root.filledFocusBackground', background);
    }

    // The named Aura styles did not apply their authored sizes. Keep their rendered defaults.
    if (!presetName.startsWith('aura-')) {
        const sizes = { small: '.p-inputtext.p-inputtext-sm', large: '.p-inputtext.p-inputtext-lg' };

        for (const [part, selector] of Object.entries(sizes)) {
            const values = { ...getPadding(theme, selector), fontSize: theme.get(selector, 'font-size') };

            for (const [name, value] of Object.entries(values)) {
                set(tokens, 'components.inputtext.' + part + '.' + name, value);
            }
        }
    }

    const disabledInput = inputSelector + ':disabled';

    set(tokens, 'components.inputtext.root.disabledBackground', theme.get(disabledInput, 'background-color', 'background'));
    set(tokens, 'components.inputtext.root.disabledBorderColor', getBorder(theme, disabledInput).borderColor);
    set(tokens, 'components.inputtext.root.disabledColor', theme.get(disabledInput, 'color'));
    set(tokens, 'components.inputtext.root.disabledOpacity', theme.get(disabledInput, 'opacity'));
}

function restoreLegacySidebarDefaults(tokens, theme) {
    const sidebar = '.p-sidebar';
    const header = sidebar + ' .p-sidebar-header';
    const content = sidebar + ' .p-sidebar-content';
    const close = header + ' .p-sidebar-close';
    const mask = theme.get('.p-component-overlay', 'background-color', 'background') ?? theme.variable('--maskbg');

    // Keep Sidebar's published scrim, without changing the Dialog or MobileNav masks.
    if (mask && mask !== 'rgba(0, 0, 0, 0.4)') {
        set(tokens, 'components.sidebar.mask.background', mask);
    }

    // The old adjacent-header rule overrode the shorthand's first value, not all four sides.
    const top = theme.get(header + ' + .p-sidebar-content', 'padding-top');
    const [normalTop, right = normalTop, bottom = normalTop, left = right] = words(theme.get(content, 'padding'));

    if (top !== undefined && [top, right, bottom, left].every((value) => size.test(value))) {
        set(tokens, 'components.sidebar.content.padding', top + ' ' + right + ' ' + bottom + (left === right ? '' : ' ' + left));
    }

    const width = theme.get(close, 'width');
    const height = theme.get(close, 'height');

    if (width && width === height && width !== '2rem') {
        set(tokens, 'components.sidebar.closeButton.size', width);
    }
}

function migrateDialog(tokens, theme) {
    const dialog = '.p-dialog';
    const header = dialog + ' .p-dialog-header';
    const title = header + ' .p-dialog-title';
    const content = dialog + ' .p-dialog-content';
    const footer = dialog + ' .p-dialog-footer';
    const close = header + ' .p-dialog-header-icon';
    const container = {
        root: {
            ...getBorder(theme, dialog),
            background: theme.get(dialog, 'background-color', 'background') ?? theme.get(content, 'background-color', 'background'),
            color: theme.get(dialog, 'color') ?? theme.get(content, 'color'),
            borderRadius: theme.get(dialog, 'border-radius'),
            shadow: theme.get(dialog, 'box-shadow')
        },
        header: {
            background: theme.get(header, 'background-color', 'background'),
            color: theme.get(header, 'color'),
            padding: theme.get(header, 'padding')
        },
        content: {
            background: theme.get(content, 'background-color', 'background'),
            color: theme.get(content, 'color'),
            padding: theme.get(content, 'padding')
        },
        footer: {
            background: theme.get(footer, 'background-color', 'background'),
            color: theme.get(footer, 'color'),
            padding: theme.get(footer, 'padding'),
            buttonGap: theme.get(footer + ' button', 'margin-right')
        },
        title: {
            fontSize: theme.get(title, 'font-size'),
            fontWeight: theme.get(title, 'font-weight'),
            color: theme.get(title, 'color')
        },
        closeButton: {
            background: theme.get(close, 'background-color', 'background'),
            color: theme.get(close, 'color'),
            borderRadius: theme.get(close, 'border-radius'),
            size: theme.get(close, 'width'),
            hoverBackground: getState(theme, close, 'hover', 'background-color', 'background'),
            hoverColor: getState(theme, close, 'hover', 'color'),
            activeBackground: getState(theme, close, 'active', 'background-color', 'background'),
            activeColor: getState(theme, close, 'active', 'color')
        },
        mask: { background: theme.get('.p-component-overlay', 'background-color', 'background') ?? theme.variable('--maskbg') }
    };

    for (const [part, values] of Object.entries(container)) {
        for (const [key, value] of Object.entries(values)) {
            set(tokens, 'components.dialog.' + part + '.' + key, value);
        }
    }
}

function migrateSemantics(tokens, name, theme) {
    const { variable, get, colorSchemeValue } = theme;
    const primary = variable('--primary-color') ?? get('.p-button', 'background-color', 'background');
    const contrast = variable('--primary-color-text') ?? get('.p-button', 'color');
    const color = variable('--text-color') ?? get('.p-component', 'color');
    const muted = variable('--text-color-secondary') ?? color;
    const radius = variable('--border-radius') ?? get('.p-button', 'border-radius');
    const focus = variable('--focus-ring');
    const focusParts = words(focus).filter((value) => value !== 'inset');
    const sizeComponents = focusParts.filter((value) => size.test(value));
    const focusHue = focusParts.filter((value) => !size.test(value)).at(-1);
    const semantic = {
        colorSchemeValue,
        typography: {
            fontFamily: variable('--font-family') ?? variable('font-family') ?? get('.p-component', 'font-family'),
            fontSize: get('.p-component', 'font-size'),
            componentFontSize: get('.p-component', 'font-size'),
            featureSettings: variable('--font-feature-settings') ?? variable('font-feature-settings'),
            variationSettings: variable('--font-variation-settings') ?? variable('font-variation-settings')
        },
        spacing: { inline: variable('--inline-spacing'), content: variable('--content-padding') },
        disabledOpacity: get('.p-component:disabled', 'opacity') ?? get('.p-disabled', 'opacity'),
        primary: {
            ...collectLegacyPalette(name, theme, primary),
            color: primary,
            contrastColor: contrast,
            hoverColor: getState(theme, '.p-button', 'hover', 'background-color', 'background') ?? primary,
            activeColor: getState(theme, '.p-button', 'active', 'background-color', 'background') ?? primary
        },
        buttonPalette: {
            primary: contrast,
            primaryActive: getState(theme, '.p-button', 'active', 'color') ?? contrast,
            primaryQuiet: get('.p-button.p-button-text', 'color') ?? primary
        },
        text: { color, mutedColor: muted },
        surface: {
            ground: variable('--surface-ground') ?? variable('--surface-b'),
            section: variable('--surface-section') ?? variable('--surface-a'),
            card: variable('--surface-card') ?? variable('--surface-e'),
            overlay: variable('--surface-overlay') ?? variable('--surface-f'),
            border: variable('--surface-border') ?? variable('--surface-d')
        },
        overlay: {
            background: variable('--surface-overlay') ?? variable('--surface-f'),
            color,
            borderColor: variable('--surface-border') ?? variable('--surface-d')
        },
        selectionSurface: {
            subtle: variable('--surface-b'),
            filled: variable('--surface-c'),
            hover: variable('--surface-hover') ?? variable('--surface-c'),
            active: variable('--surface-d'),
            selectedText: variable('--highlight-text-color'),
            selectedBackground: variable('--highlight-bg')
        },
        focusRing: {
            width: sizeComponents[3] ?? sizeComponents[2],
            color: focusHue,
            offset: focus?.startsWith('inset') ? '0' : undefined,
            shadow: focus
        }
    };

    for (const value of [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
        semantic.surface[value] = variable('--surface-' + value);
    }

    if (!semantic.surface[950] && semantic.surface[900]) {
        semantic.surface[950] = semantic.surface[900];
    }

    const copy = (object, base) => {
        for (const [key, value] of Object.entries(object)) {
            if (value && typeof value === 'object') {
                copy(value, base + '.' + key);
            } else {
                set(tokens, base + '.' + key, value);
            }
        }
    };

    copy(semantic, 'semantic');

    // Preserve zero radius: the name of the token is not a request for rounding.
    for (const key of ['sm', 'md', 'lg', 'xl']) {
        set(tokens, 'primitive.borderRadius.' + key, radius);
    }
}

// Legacy Badge styles can pair their authored foreground with a newer surface of a different tone.
// Keep a readable original exactly. If correction is needed, change only the Badge foreground.
const legacyBadgeParts = ['root', 'success', 'info', 'warning', 'danger', 'secondary', 'contrast'];

function parseLegacyBadgeColor(value) {
    const hex = /^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.exec(value ?? '');
    if (hex) {
        const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit.repeat(2)).join('') : hex[1];
        const channels = digits.match(/../g).map((channel) => Number.parseInt(channel, 16));

        return [...channels.slice(0, 3), (channels[3] ?? 255) / 255];
    }

    const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(value ?? '');
    if (rgb) {
        return rgb
            .slice(1, 4)
            .map(Number)
            .concat(Number(rgb[4] ?? 1));
    }

    const hsl = /^hsl\(\s*([\d.]+)(?:deg)?\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)$/i.exec(value ?? '');
    if (hsl) {
        const [hue, saturation, lightness] = hsl.slice(1).map(Number);
        const light = lightness / 100;
        const peak = (saturation / 100) * Math.min(light, 1 - light);

        return [0, 8, 4]
            .map((offset) => {
                const wave = (offset + hue / 30) % 12;

                return 255 * (light - peak * Math.max(-1, Math.min(wave - 3, 9 - wave, 1)));
            })
            .concat(1);
    }
}

const compositeLegacyBadgeColor = (color, surface) => color.slice(0, 3).map((channel, index) => channel * color[3] + surface[index] * (1 - color[3]));
const legacyBadgeLuminance = (color) =>
    [0.2126, 0.7152, 0.0722].reduce((luminance, weight, index) => {
        const srgb = color[index] / 255;

        return luminance + weight * (srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4);
    }, 0);
const legacyBadgeContrast = (foreground, background) => {
    const light = legacyBadgeLuminance(foreground);
    const dark = legacyBadgeLuminance(background);

    return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
};

function readableLegacyBadgeColor(foreground, background, surfaces, label) {
    const swatches = surfaces.map((surface) => compositeLegacyBadgeColor(background, surface));
    const contrast = (color) => Math.min(...swatches.map((swatch) => legacyBadgeContrast(compositeLegacyBadgeColor(color, swatch), swatch)));

    if (contrast(foreground) >= 4.5) {
        return;
    }

    // Prefer the nearest sRGB tint or shade of the original, with a small rounding margin.
    const options = [0, 255].flatMap((target) => {
        for (let percent = 0; percent <= 100; percent++) {
            const channels = foreground.slice(0, 3).map((channel) => Math.round(channel + ((target - channel) * percent) / 100));

            if (contrast([...channels, 1]) >= 4.55) {
                const distance = channels.reduce((sum, channel, index) => sum + (channel - foreground[index]) ** 2, 0);

                return [{ channels, distance }];
            }
        }

        return [];
    });
    const correction = options.sort((first, second) => first.distance - second.distance)[0];

    assert.ok(correction, 'No readable legacy Badge foreground for ' + label);

    return '#' + correction.channels.map((channel) => channel.toString(16).padStart(2, '0')).join('');
}

let resolveLegacyBadgePreset;

export function migrateLegacyBadgeContrast(tokens, name, colorScheme) {
    if (!resolveLegacyBadgePreset) {
        const { createLegacyPresetFromOverrides } = loadModule(path.join(modules, 'themes/LegacyPresetsCore.js'));
        const { resolvePreset } = loadModule(path.join(modules, 'themeinternals/themeinternals.js'));

        resolveLegacyBadgePreset = (data) => resolvePreset(createLegacyPresetFromOverrides(data), data.colorScheme);
    }

    // Named legacy presets keep their original roots, independently of the adaptive Aura Badge defaults.
    const badge = ((tokens.components ??= {}).badge ??= {});

    (badge.root ??= {}).color ??= '{primary.contrastColor}';
    (badge.danger ??= {}).color ??= '{red.950}';

    const resolved = resolveLegacyBadgePreset({ colorScheme, tokens });
    const ground = parseLegacyBadgeColor(resolved['surface.ground']);

    assert.ok(ground, 'Cannot measure legacy Badge canvas for ' + name);
    const surfaces = [compositeLegacyBadgeColor(ground, [255, 255, 255]), [232, 235, 238]];

    for (const part of legacyBadgeParts) {
        const prefix = 'badge.' + part;
        const foreground = parseLegacyBadgeColor(resolved[prefix + '.color']);
        const background = parseLegacyBadgeColor(resolved[prefix + '.background']);
        const label = name + '/' + part;

        assert.ok(foreground && background, 'Cannot measure legacy Badge colors for ' + label);
        set(tokens, 'components.' + prefix + '.color', readableLegacyBadgeColor(foreground, background, surfaces, label));
    }
}

// Retain the readable v10.15.1 Menu pointer-held paint in measured legacy regressions.
const menuLegacyPressedPaint = {
    'arya-purple': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(37, 37, 37)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'bootstrap4-dark-purple': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(51, 58, 69)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'bootstrap4-light-blue': {
        'item.activeColor': 'rgb(33, 37, 41)',
        'item.activeBackground': 'rgb(233, 236, 239)',
        'icon.activeColor': 'rgb(33, 37, 41)'
    },
    'fluent-light': {
        'item.activeColor': 'rgb(50, 49, 48)',
        'item.activeBackground': 'rgb(243, 242, 241)',
        'icon.activeColor': 'rgb(0, 120, 212)'
    },
    'lara-dark-amber': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-blue': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-cyan': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-green': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-indigo': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-pink': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-purple': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-dark-teal': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(61, 71, 86)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'lara-light-amber': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-blue': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-cyan': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-green': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-indigo': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-pink': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-purple': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    'lara-light-teal': {
        'item.activeColor': 'rgb(75, 85, 99)',
        'item.activeBackground': 'rgb(243, 244, 246)',
        'icon.activeColor': 'rgb(107, 114, 128)'
    },
    mira: {
        'item.activeColor': 'rgb(76, 86, 106)',
        'item.activeBackground': 'rgb(255, 255, 255)'
    },
    nano: {
        'item.activeColor': 'rgb(52, 58, 63)',
        'item.activeBackground': 'rgb(221, 225, 230)',
        'icon.activeColor': 'rgb(105, 112, 119)'
    },
    nova: {
        'item.activeColor': 'rgb(51, 51, 51)',
        'item.activeBackground': 'rgb(234, 234, 234)',
        'icon.activeColor': 'rgb(51, 51, 51)'
    },
    'nova-accent': {
        'item.activeColor': 'rgb(51, 51, 51)',
        'item.activeBackground': 'rgb(234, 234, 234)',
        'icon.activeColor': 'rgb(51, 51, 51)'
    },
    'nova-alt': {
        'item.activeColor': 'rgb(51, 51, 51)',
        'item.activeBackground': 'rgb(234, 234, 234)',
        'icon.activeColor': 'rgb(51, 51, 51)'
    },
    rhea: {
        'item.activeColor': 'rgb(102, 102, 102)',
        'item.activeBackground': 'rgb(234, 234, 234)',
        'icon.activeColor': 'rgb(102, 102, 102)'
    },
    'saga-blue': {
        'item.activeColor': 'rgb(73, 80, 87)',
        'item.activeBackground': 'rgb(233, 236, 239)',
        'icon.activeColor': 'rgb(108, 117, 125)'
    },
    'saga-green': {
        'item.activeColor': 'rgb(73, 80, 87)',
        'item.activeBackground': 'rgb(233, 236, 239)',
        'icon.activeColor': 'rgb(108, 117, 125)'
    },
    'saga-orange': {
        'item.activeColor': 'rgb(73, 80, 87)',
        'item.activeBackground': 'rgb(233, 236, 239)',
        'icon.activeColor': 'rgb(108, 117, 125)'
    },
    'soho-dark': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(57, 59, 74)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'soho-light': {
        'item.activeColor': 'rgb(4, 61, 117)',
        'item.activeBackground': 'rgb(246, 249, 252)',
        'icon.activeColor': 'rgb(112, 141, 169)'
    },
    'vela-purple': {
        'item.activeColor': 'rgba(255, 255, 255, 0.87)',
        'item.activeBackground': 'rgb(38, 51, 70)',
        'icon.activeColor': 'rgba(255, 255, 255, 0.87)'
    },
    'viva-light': {
        'item.activeColor': 'rgb(108, 108, 108)',
        'item.activeBackground': 'rgb(237, 240, 250)',
        'icon.activeColor': 'rgb(137, 137, 137)'
    }
};

function migrateMenuPressedPaint(tokens, name) {
    for (const [part, value] of Object.entries(menuLegacyPressedPaint[name] ?? {})) {
        set(tokens, 'components.menu.' + part, value);
    }
}

// Keep the readable foreground on the tinted, retained parent item in measured legacy palettes.
const slideMenuActiveLabelContrastRegressions = new Set([
    'arya-purple',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'fluent-light',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nano',
    'nova-accent',
    'nova-alt',
    'nova',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'soho-dark',
    'soho-light',
    'vela-purple',
    'viva-light'
]);
const slideMenuActiveChevronContrastRegressions = new Set(['lara-dark-indigo']);

function migrateSlideMenuActiveContrast(tokens, name) {
    const component = 'components.slidemenu.';

    if (slideMenuActiveLabelContrastRegressions.has(name)) {
        // Viva Light also needs a slightly darker ink against the existing active fill.
        set(tokens, component + 'item.activeColor', name === 'viva-light' ? '#676767' : '{slidemenu.item.color}');
    }

    // The remaining active chevrons inherit their repaired item foreground.
    if (slideMenuActiveChevronContrastRegressions.has(name)) {
        set(tokens, component + 'submenuIcon.activeColor', '{slidemenu.item.color}');
    }

    if (name === 'mira') {
        set(tokens, component + 'submenuIcon.color', '{slidemenu.item.color}');
    }
}

// Keep readable pointer-held Dock icons in the affected legacy palettes.
const legacyDockPressedContrastRegressions = new Set([
    'arya-purple',
    'bootstrap4-light-blue',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-pink',
    'lara-light-teal',
    'mira',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'vela-purple'
]);

function migrateLegacyDockIconContrast(tokens, name) {
    if (legacyDockPressedContrastRegressions.has(name)) {
        set(tokens, 'components.dock.item.activeColor', '{dock.icon.hoverColor}');
    }

    if (name === 'mira') {
        // The muted accent is too faint on Mira's original translucent Dock surface.
        set(tokens, 'components.dock.icon.color', '{dock.icon.hoverColor}');
    }
}

// Restore the MobileNav backdrop or state tint only where the legacy paint lost readable text.
const mobileNavLegacyContrastPaint = {
    'arya-blue': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'arya-green': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'arya-orange': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'arya-purple': {
        'mask.background': 'rgba(0, 0, 0, 0.4)',
        'item.activeBackground': 'transparent'
    },
    'bootstrap4-dark-blue': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'bootstrap4-dark-purple': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'fluent-light': {
        'item.activeBackground': 'transparent',
        'item.hoverBackground': 'transparent'
    },
    'lara-dark-amber': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-blue': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-cyan': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-green': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-indigo': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-pink': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-purple': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'lara-dark-teal': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'luna-amber': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'luna-blue': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'luna-green': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'luna-pink': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'md-dark-deeppurple': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'md-dark-indigo': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'mdc-dark-deeppurple': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'mdc-dark-indigo': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    nano: {
        'item.activeBackground': 'transparent',
        'item.hoverBackground': 'transparent'
    },
    'soho-dark': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    },
    'soho-light': {
        'item.activeBackground': 'transparent',
        'item.hoverBackground': 'transparent'
    },
    'viva-dark': {
        'mask.background': 'rgba(0, 0, 0, 0.4)'
    }
};

function migrateLegacyMobileNavContrast(tokens, name) {
    for (const [part, value] of Object.entries(mobileNavLegacyContrastPaint[name] ?? {})) {
        set(tokens, 'components.mobilenav.' + part, value);
    }
}

function readFlexPalette(theme, aliases) {
    return Object.fromEntries(aliases.map(([name]) => [name, theme.variable('--' + name)]));
}

/** Translate only the lookup keys used with the archived, pre-v11 theme CSS. */
function legacyAppearanceSelector(selector) {
    return selector
        .replace(/:is\(\.mantle-(fluid|float-label|input-filled),\s*\.p-\1\)/g, '.p-$1')
        .replace(/\[class\*="mantle-megamenu-col-"\]/g, '[class*="p-megamenu-col-"]')
        .replace(/\[data-mantle-(name|section)(?==)/g, '[data-pc-$1')
        .replace(/\[data-mantle-(disabled|focused|focus)(?==)/g, '[data-p-$1')
        .replace(/\.mantle-multi-select(?=-|[^\w-]|$)/g, '.p-multiselect')
        .replace(/\.mantle-(?=[\w-])/g, '.p-');
}

function collectAppearanceMappings() {
    const load = (reference) => loadModule(path.join(modules, reference));
    const { createComponentStyles } = load('componentbase/appearance/ComponentStyles.js');
    const { Aura } = load('themes/Aura.js');
    const { resolvePreset } = load('themeinternals/themeinternals.js');
    const tokenKeys = new Set([...Object.keys(resolvePreset(Aura, 'light')), ...Object.keys(resolvePreset(Aura, 'dark'))]);
    const owned = Object.keys(Aura.components);
    const paths = new Map([...tokenKeys].filter((token) => owned.some((name) => token.startsWith(name + '.'))).map((token) => [kebab(token), token]));
    const shared = parseStyles(createComponentStyles(), undefined, legacyAppearanceSelector);
    const mapping = [];

    for (const [selector, props] of shared) {
        for (const [property, declaration] of props) {
            const match = declaration.value.match(reference) ?? declaration.value.match(inputTextStateReference) ?? declaration.value.match(contextMenuActiveColorReference);
            const token = match && paths.get(match[1]);

            if (token) {
                mapping.push([selector, property, 'components.' + token]);
            }
        }
    }

    return mapping;
}

function mapExistingDeclarations(tokens, theme, mapping) {
    const candidates = new Map();

    for (const [selector, property, token] of mapping) {
        const alternatives = property === 'background' ? ['background-color', 'background'] : property === 'background-color' ? ['background-color', 'background'] : [property];
        const value = theme.get(selector, ...alternatives);

        if (value !== undefined) {
            const values = candidates.get(token) ?? new Set();

            values.add(value);
            candidates.set(token, values);
        }
    }

    for (const [token, values] of candidates) {
        // Never port an arbitrary winner when the old theme styles the same
        // reusable part differently in multiple selector contexts.
        if (values.size === 1) {
            set(tokens, token, [...values][0]);
        }
    }
}

const accordionLowContrastFocusPresets = new Set([
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light',
    'viva-light'
]);

function migrateAccordionFocus(tokens, name, colorScheme) {
    if (accordionLowContrastFocusPresets.has(name)) {
        // These palettes' original translucent or light ring failed 3:1 against the
        // actual unfocused edge. Keep focus inside the readable heading surface.
        set(tokens, 'components.accordion.header.focusShadow', 'inset 0 0 0 2px {accordion.header.color}');
    } else if (colorScheme === 'light' && !tokens.components?.accordion?.header?.focusShadow) {
        // Fixed legacy Light presets keep the original global ring color if it
        // was already readable, independently from the new adaptive Aura Light color.
        set(tokens, 'components.accordion.header.focusColor', '{focusRing.color}');
    }
}

const selectButtonSelectedRestPresets = new Set(['bootstrap4-light-purple', 'fluent-light', 'md-light-deeppurple', 'md-light-indigo', 'mdc-light-deeppurple', 'mdc-light-indigo', 'nano', 'saga-purple', 'soho-light', 'tailwind-light', 'viva-light']);

const selectButtonSelectedHoverOnlyPresets = new Set(['bootstrap4-light-blue', 'lara-light-blue', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'nova', 'nova-accent', 'nova-alt']);

function migrateSelectButtonSelection(tokens, name, theme) {
    if (/^mdc?-(?:light|dark)-(?:indigo|deeppurple)$/.test(name)) {
        // Material used distinct focus fills; retain a visible component ring
        // without hiding the selection or changing non-Material palettes.
        set(tokens, 'components.selectButton.button.focusRing.width', '2px');
        set(tokens, 'components.selectButton.button.focusRing.style', 'solid');
        set(tokens, 'components.selectButton.button.focusRing.color', '{selectButton.button.color}');
        set(tokens, 'components.selectButton.button.focusRing.offset', '2px');
    }

    const restoreRest = selectButtonSelectedRestPresets.has(name);
    if (!restoreRest && !selectButtonSelectedHoverOnlyPresets.has(name)) {
        return;
    }

    const selected = '.p-selectbutton .p-button.p-highlight';
    const hoverSelector = selected + ':not(.p-disabled):hover';
    const hover = theme.get(hoverSelector, 'background-color', 'background') ? hoverSelector : selected + ':hover';
    const token = 'components.selectButton.';
    const migrate = (key, selector, ...properties) => {
        const value = theme.get(selector, ...properties);

        assert.ok(value, 'Missing legacy SelectButton ' + key + ' for ' + name);
        set(tokens, token + key, value);
    };

    if (restoreRest) {
        migrate('button.selectedBackground', selected, 'background-color', 'background');
        migrate('button.selectedBorderColor', selected, 'border-color');
        migrate('button.selectedColor', selected, 'color');
    }

    migrate('button.selectedHoverBackground', hover, 'background-color', 'background');
    migrate('button.selectedHoverBorderColor', hover, 'border-color');
    migrate('label.selectedHoverColor', hover, 'color');
}

const toggleButtonSelectedRestPresets = new Set(['bootstrap4-light-purple', 'fluent-light', 'md-light-deeppurple', 'md-light-indigo', 'mdc-light-deeppurple', 'mdc-light-indigo', 'nano', 'saga-purple', 'soho-light', 'tailwind-light', 'viva-light']);

const toggleButtonSelectedHoverOnlyPresets = new Set(['bootstrap4-light-blue', 'lara-light-blue', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'nova', 'nova-accent', 'nova-alt']);

function migrateToggleButtonSelection(tokens, name, theme) {
    const restoreRest = toggleButtonSelectedRestPresets.has(name);
    if (!restoreRest && !toggleButtonSelectedHoverOnlyPresets.has(name)) {
        return;
    }

    // Widget-specific v10 colors differ from the generic primary palette.
    // Preserve current resting contrast where only the hovered state regressed.
    const selected = '.p-togglebutton.p-highlight .p-button';
    const hover = '.p-togglebutton:not(.p-disabled):has(.p-togglebutton-input:hover).p-highlight .p-button';
    const token = 'components.toggleButton.';
    const migrate = (key, selector, ...properties) => {
        const value = theme.get(selector, ...properties);

        assert.ok(value, 'Missing legacy ToggleButton ' + key + ' for ' + name);
        set(tokens, token + key, value);
    };

    if (restoreRest) {
        migrate('root.selectedBackground', selected, 'background-color', 'background');
        migrate('root.selectedBorderColor', selected, 'border-color');
        migrate('root.selectedColor', selected, 'color');

        if (theme.get(selected + ' .p-button-icon-left', 'color') !== theme.get(selected, 'color')) {
            migrate('icon.selectedColor', selected + ' .p-button-icon-left', 'color');
        }
    }

    migrate('root.selectedHoverBackground', hover, 'background-color', 'background');
    migrate('root.selectedHoverBorderColor', hover, 'border-color');
    migrate('root.selectedHoverColor', hover, 'color');
    migrate('icon.selectedHoverColor', hover + ' .p-button-icon-left', 'color');
}

// Only states whose text contrast regressed are mapped to their effective published v10 paints.
const tabMenuLegacyTextPaint = {
    'bootstrap4-light-blue': {
        activeColor: 'rgb(73, 80, 87)',
        activeBackground: 'rgb(255, 255, 255)',
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(108, 117, 125)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'bootstrap4-light-purple': {
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-amber': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-blue': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-cyan': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-green': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-indigo': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-pink': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-purple': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'lara-light-teal': {
        hoverColor: 'rgb(107, 114, 128)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(107, 114, 128)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(107, 114, 128)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'luna-amber': {
        color: 'rgb(222, 222, 222)',
        background: 'rgb(25, 25, 25)',
        hoverColor: 'rgb(255, 224, 130)',
        hoverBackground: 'rgb(25, 25, 25)',
        focusColor: 'rgb(222, 222, 222)',
        focusBackground: 'rgb(25, 25, 25)'
    },
    'luna-blue': {
        color: 'rgb(222, 222, 222)',
        background: 'rgb(25, 25, 25)',
        hoverColor: 'rgb(129, 212, 250)',
        hoverBackground: 'rgb(25, 25, 25)',
        focusColor: 'rgb(222, 222, 222)',
        focusBackground: 'rgb(25, 25, 25)'
    },
    'luna-green': {
        color: 'rgb(222, 222, 222)',
        background: 'rgb(25, 25, 25)',
        hoverColor: 'rgb(197, 225, 165)',
        hoverBackground: 'rgb(25, 25, 25)',
        focusColor: 'rgb(222, 222, 222)',
        focusBackground: 'rgb(25, 25, 25)'
    },
    'luna-pink': {
        color: 'rgb(222, 222, 222)',
        background: 'rgb(25, 25, 25)',
        hoverColor: 'rgb(244, 143, 177)',
        hoverBackground: 'rgb(25, 25, 25)',
        focusColor: 'rgb(222, 222, 222)',
        focusBackground: 'rgb(25, 25, 25)'
    },
    mira: {
        activeColor: 'rgb(76, 86, 106)',
        activeBackground: 'rgb(255, 255, 255)',
        color: 'rgb(76, 86, 106)',
        background: 'rgb(255, 255, 255)',
        hoverColor: 'rgb(76, 86, 106)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(76, 86, 106)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(76, 86, 106)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    nova: {
        color: 'rgb(51, 51, 51)',
        background: 'rgb(244, 244, 244)',
        hoverColor: 'rgb(51, 51, 51)',
        hoverBackground: 'rgb(219, 219, 219)',
        focusColor: 'rgb(51, 51, 51)',
        focusBackground: 'rgb(244, 244, 244)',
        pressedColor: 'rgb(51, 51, 51)',
        pressedBackground: 'rgb(219, 219, 219)'
    },
    'nova-accent': {
        hoverColor: 'rgb(51, 51, 51)',
        hoverBackground: 'rgb(219, 219, 219)',
        pressedColor: 'rgb(51, 51, 51)',
        pressedBackground: 'rgb(219, 219, 219)'
    },
    'nova-alt': {
        color: 'rgb(255, 255, 255)',
        background: 'rgb(51, 51, 51)',
        hoverColor: 'rgb(51, 51, 51)',
        hoverBackground: 'rgb(219, 219, 219)',
        focusColor: 'rgb(255, 255, 255)',
        focusBackground: 'rgb(51, 51, 51)',
        pressedColor: 'rgb(51, 51, 51)',
        pressedBackground: 'rgb(219, 219, 219)'
    },
    rhea: {
        activeColor: 'rgb(56, 80, 72)',
        activeBackground: 'rgb(175, 211, 200)'
    },
    'saga-blue': {
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(108, 117, 125)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'saga-green': {
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(108, 117, 125)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'saga-orange': {
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)',
        pressedColor: 'rgb(108, 117, 125)',
        pressedBackground: 'rgb(255, 255, 255)'
    },
    'saga-purple': {
        hoverColor: 'rgb(108, 117, 125)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(108, 117, 125)',
        focusBackground: 'rgb(255, 255, 255)'
    },
    'tailwind-light': {
        hoverColor: 'rgb(113, 113, 122)',
        hoverBackground: 'rgb(255, 255, 255)',
        focusColor: 'rgb(113, 113, 122)',
        focusBackground: 'rgb(255, 255, 255)'
    },
    'vela-purple': {
        pressedColor: 'rgba(255, 255, 255, 0.87)',
        pressedBackground: 'rgb(31, 45, 64)'
    }
};

function migrateTabMenuTextPaint(tokens, name) {
    for (const [part, value] of Object.entries(tabMenuLegacyTextPaint[name] ?? {})) {
        set(tokens, 'components.tabmenu.item.' + part, value);
    }
}

// Effective v10 label and backdrop in measured MegaMenu-only regressions.
const megaMenuLegacyActivePaint = {
    'arya-purple': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(37, 37, 37)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(37, 37, 37)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(37, 37, 37)'
    },
    'bootstrap4-dark-purple': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(52, 62, 77)',
        activeColor: 'rgba(255, 255, 255, 0.6)',
        activeBackground: 'rgb(32, 38, 46)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(51, 58, 69)'
    },
    'bootstrap4-light-blue': {
        rootPressedColor: 'rgba(0, 0, 0, 0.7)',
        rootPressedBackground: 'rgb(239, 239, 239)',
        leafPressedColor: 'rgb(33, 37, 41)',
        leafPressedBackground: 'rgb(233, 236, 239)'
    },
    'bootstrap4-light-purple': {
        rootPressedColor: 'rgba(0, 0, 0, 0.7)',
        rootPressedBackground: 'rgb(239, 239, 239)'
    },
    'fluent-light': {
        rootPressedColor: 'rgb(50, 49, 48)',
        rootPressedBackground: 'rgb(243, 242, 241)',
        activeColor: 'rgb(50, 49, 48)',
        activeBackground: 'rgb(225, 223, 221)',
        leafPressedColor: 'rgb(50, 49, 48)',
        leafPressedBackground: 'rgb(243, 242, 241)'
    },
    'lara-dark-amber': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(102, 95, 70)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-blue': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(65, 89, 122)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-cyan': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(50, 100, 119)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-green': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(54, 100, 98)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-indigo': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(73, 83, 121)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-pink': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(100, 77, 105)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-purple': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(82, 83, 122)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-dark-teal': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(61, 71, 86)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(53, 100, 107)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(61, 71, 86)'
    },
    'lara-light-amber': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(248, 228, 193)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-blue': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(203, 221, 250)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-cyan': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(191, 234, 242)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-green': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(193, 234, 222)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-indigo': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(213, 214, 249)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-pink': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(246, 207, 227)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-purple': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(223, 212, 250)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'lara-light-teal': {
        rootPressedColor: 'rgb(75, 85, 99)',
        rootPressedBackground: 'rgb(243, 244, 246)',
        activeColor: 'rgb(75, 85, 99)',
        activeBackground: 'rgb(194, 234, 231)',
        leafPressedColor: 'rgb(75, 85, 99)',
        leafPressedBackground: 'rgb(243, 244, 246)'
    },
    'md-dark-deeppurple': {
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(76, 76, 76)'
    },
    'mdc-dark-deeppurple': {
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(76, 76, 76)'
    },
    mira: {
        rootPressedColor: 'rgb(76, 86, 106)',
        rootPressedBackground: 'rgb(255, 255, 255)',
        activeColor: 'rgb(76, 86, 106)',
        activeBackground: 'rgb(255, 255, 255)',
        leafPressedColor: 'rgb(76, 86, 106)',
        leafPressedBackground: 'rgb(255, 255, 255)'
    },
    nano: {
        rootPressedColor: 'rgb(52, 58, 63)',
        rootPressedBackground: 'rgb(221, 225, 230)',
        activeColor: 'rgb(52, 58, 63)',
        activeBackground: 'rgb(221, 225, 230)',
        leafPressedColor: 'rgb(52, 58, 63)',
        leafPressedBackground: 'rgb(221, 225, 230)'
    },
    nova: {
        rootPressedColor: 'rgb(51, 51, 51)',
        rootPressedBackground: 'rgb(234, 234, 234)',
        activeColor: 'rgb(51, 51, 51)',
        activeBackground: 'rgb(234, 234, 234)',
        leafPressedColor: 'rgb(51, 51, 51)',
        leafPressedBackground: 'rgb(234, 234, 234)'
    },
    'nova-accent': {
        rootPressedColor: 'rgb(51, 51, 51)',
        rootPressedBackground: 'rgb(234, 234, 234)',
        activeColor: 'rgb(51, 51, 51)',
        activeBackground: 'rgb(234, 234, 234)',
        leafPressedColor: 'rgb(51, 51, 51)',
        leafPressedBackground: 'rgb(234, 234, 234)'
    },
    'nova-alt': {
        rootPressedColor: 'rgb(51, 51, 51)',
        rootPressedBackground: 'rgb(234, 234, 234)',
        activeColor: 'rgb(51, 51, 51)',
        activeBackground: 'rgb(234, 234, 234)',
        leafPressedColor: 'rgb(51, 51, 51)',
        leafPressedBackground: 'rgb(234, 234, 234)'
    },
    rhea: {
        rootPressedColor: 'rgb(102, 102, 102)',
        rootPressedBackground: 'rgb(234, 234, 234)',
        activeColor: 'rgb(102, 102, 102)',
        activeBackground: 'rgb(234, 234, 234)',
        leafPressedColor: 'rgb(102, 102, 102)',
        leafPressedBackground: 'rgb(234, 234, 234)'
    },
    'saga-blue': {
        rootPressedColor: 'rgb(73, 80, 87)',
        rootPressedBackground: 'rgb(233, 236, 239)',
        activeColor: 'rgb(73, 80, 87)',
        activeBackground: 'rgb(233, 236, 239)',
        leafPressedColor: 'rgb(73, 80, 87)',
        leafPressedBackground: 'rgb(233, 236, 239)'
    },
    'saga-green': {
        rootPressedColor: 'rgb(73, 80, 87)',
        rootPressedBackground: 'rgb(233, 236, 239)',
        activeColor: 'rgb(73, 80, 87)',
        activeBackground: 'rgb(233, 236, 239)',
        leafPressedColor: 'rgb(73, 80, 87)',
        leafPressedBackground: 'rgb(233, 236, 239)'
    },
    'saga-orange': {
        rootPressedColor: 'rgb(73, 80, 87)',
        rootPressedBackground: 'rgb(233, 236, 239)',
        activeColor: 'rgb(73, 80, 87)',
        activeBackground: 'rgb(233, 236, 239)',
        leafPressedColor: 'rgb(73, 80, 87)',
        leafPressedBackground: 'rgb(233, 236, 239)'
    },
    'soho-dark': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(57, 59, 74)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(81, 78, 111)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(57, 59, 74)'
    },
    'soho-light': {
        rootPressedColor: 'rgb(4, 61, 117)',
        rootPressedBackground: 'rgb(246, 249, 252)',
        activeColor: 'rgb(4, 61, 117)',
        activeBackground: 'rgb(203, 192, 250)',
        leafPressedColor: 'rgb(4, 61, 117)',
        leafPressedBackground: 'rgb(246, 249, 252)'
    },
    'vela-purple': {
        rootPressedColor: 'rgba(255, 255, 255, 0.87)',
        rootPressedBackground: 'rgb(38, 51, 70)',
        activeColor: 'rgba(255, 255, 255, 0.87)',
        activeBackground: 'rgb(23, 33, 47)',
        leafPressedColor: 'rgba(255, 255, 255, 0.87)',
        leafPressedBackground: 'rgb(38, 51, 70)'
    },
    'viva-light': {
        rootHoverBackground: 'rgb(237, 240, 250)',
        rootPressedColor: 'rgb(108, 108, 108)',
        rootPressedBackground: 'rgb(237, 240, 250)',
        activeColor: 'rgb(108, 108, 108)',
        activeBackground: 'rgb(237, 240, 250)',
        leafPressedColor: 'rgb(108, 108, 108)',
        leafPressedBackground: 'rgb(237, 240, 250)'
    }
};

function migrateMegaMenuLegacyActivePaint(tokens, name) {
    for (const [part, value] of Object.entries(megaMenuLegacyActivePaint[name] ?? {})) {
        set(tokens, 'components.megamenu.item.' + part, value);
    }
}

const progressBarDarkInkPresets = new Set([
    'arya-purple',
    'bootstrap4-light-blue',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'vela-purple',
    'viva-light'
]);

function migrateProgressBarCaption(tokens, name) {
    // These opaque fills failed 4.5:1 with the inherited white caption.
    // Change only the label on the fill; track captions use separate colors.
    if (progressBarDarkInkPresets.has(name)) {
        set(tokens, 'components.progressbar.label.color', '#000000');
    }
}

export function readLegacyFontFaceRules(name) {
    assert.match(name, /^[a-z0-9-]+$/);
    const styles = postcss.parse(fs.readFileSync(path.join(source, name, 'theme.css'), 'utf8'));
    const faces = [];

    styles.walkAtRules('font-face', (rule) => {
        const family = rule.nodes.find((part) => part.type === 'decl' && part.prop === 'font-family')?.value;

        if (family) {
            faces.push({ sourceTheme: name, family, css: rule.toString() });
        }
    });

    return faces;
}

// v10 opacity text and its focus ring were white on these legacy dark picker panels.
const colorPickerAlphaContrastRegressions = new Set([
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'fluent-light',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light',
    'tailwind-light',
    'viva-light'
]);

const listBoxSelectedRestContrastRegressions = new Set(['bootstrap4-dark-blue', 'bootstrap4-dark-purple', 'bootstrap4-light-purple', 'lara-light-amber', 'luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'nova-accent']);

const listBoxSelectedFocusContrastRegressions = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'md-dark-indigo',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-dark-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'nano',
    'nova-accent',
    'viva-dark'
]);

const listBoxEmptyContrastRegressions = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);

function migrateLegacyListBoxContrast(tokens, name, theme) {
    const restoreSelectedRest = listBoxSelectedRestContrastRegressions.has(name);

    if (restoreSelectedRest || name === 'soho-dark') {
        const background = theme.get('.p-listbox .p-listbox-list .p-listbox-item.p-highlight', 'background-color', 'background');
        assert.ok(background, 'Missing legacy ListBox selected background for ' + name);

        if (restoreSelectedRest) {
            set(tokens, 'components.listbox.option.selectedBackground', background);
        }

        // The published selected pointer-only state retains the normal selected background.
        set(tokens, 'components.listbox.option.selectedHoverBackground', background);
    }

    if (listBoxSelectedFocusContrastRegressions.has(name)) {
        const background = theme.get('.p-listbox:not(.p-disabled) .p-listbox-item.p-highlight.p-focus', 'background-color', 'background');
        assert.ok(background, 'Missing legacy ListBox selected focus background for ' + name);
        set(tokens, 'components.listbox.option.selectedFocusBackground', background);
    }

    if (listBoxEmptyContrastRegressions.has(name)) {
        const color = theme.get('.p-listbox .p-listbox-list .p-listbox-empty-message', 'color');
        assert.ok(color, 'Missing legacy ListBox empty message color for ' + name);
        set(tokens, 'components.listbox.emptyMessage.color', color);
    }
}

const multiSelectSelectedFocusContrastRegressions = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'md-light-deeppurple',
    'md-light-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'nano',
    'nova-accent',
    'viva-dark'
]);

const multiSelectEmptyContrastRegressions = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);

function migrateLegacyMultiSelectContrast(tokens, name, theme) {
    if (multiSelectSelectedFocusContrastRegressions.has(name)) {
        const background = theme.get('.p-multiselect-panel .p-multiselect-items .p-multiselect-item.p-highlight.p-focus', 'background-color', 'background');
        assert.ok(background, 'Missing legacy MultiSelect selected focus background for ' + name);
        set(tokens, 'components.multiselect.option.selectedFocusBackground', background);
    }

    if (multiSelectEmptyContrastRegressions.has(name)) {
        const color = theme.get('.p-multiselect-panel .p-multiselect-items .p-multiselect-empty-message', 'color');
        assert.ok(color, 'Missing legacy MultiSelect empty message color for ' + name);
        set(tokens, 'components.multiselect.emptyMessage.color', color);
    }
}

const multiSelectSelectedRestContrastRegressions = new Set(['bootstrap4-dark-blue', 'bootstrap4-dark-purple', 'bootstrap4-light-purple', 'lara-light-amber', 'luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'nova-accent']);

const multiSelectSelectedHoverContrastRegressions = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-purple',
    'lara-light-amber',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-pink',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'md-dark-indigo',
    'mdc-dark-indigo',
    'nova-accent',
    'soho-dark'
]);

const dropdownLegacySelectedOptionInk = {
    'bootstrap4-dark-blue': ['selectedColor', 'selectedFocusColor'],
    'bootstrap4-dark-purple': ['selectedColor', 'selectedFocusColor'],
    'bootstrap4-light-blue': ['selectedColor', 'selectedFocusColor'],
    'bootstrap4-light-purple': ['selectedColor', 'selectedFocusColor'],
    'luna-amber': ['selectedColor'],
    'luna-blue': ['selectedColor'],
    'luna-green': ['selectedColor'],
    'luna-pink': ['selectedColor'],
    mira: ['selectedFocusColor'],
    nano: ['selectedFocusColor'],
    nova: ['selectedColor', 'selectedFocusColor'],
    'nova-accent': ['selectedColor', 'selectedFocusColor'],
    'nova-alt': ['selectedColor', 'selectedFocusColor'],
    'viva-light': ['selectedColor', 'selectedFocusColor']
};

function migrateLegacyAutoCompleteFrame(tokens, theme, name) {
    const focusShadow = theme.get('.p-inputtext:enabled:focus', 'box-shadow');
    const invalidFocusShadow = theme.get('.p-autocomplete.p-invalid > .p-inputtext:enabled:focus', 'box-shadow');
    const invalidBorderColor = theme.get('.p-autocomplete.p-invalid.p-component > .p-inputtext', 'border-color');
    const buttonBorder = getBorder(theme, '.p-button');

    set(tokens, 'components.autocomplete.input.focusShadow', focusShadow);
    set(tokens, 'components.autocomplete.input.invalidBorderColor', invalidBorderColor);
    set(tokens, 'components.autocomplete.input.invalidFocusShadow', invalidFocusShadow ?? '{autocomplete.input.focusShadow}');

    const multiple = '.p-autocomplete-multiple-container:not(.p-disabled).p-focus';
    const multipleFocusShadow = theme.get('.p-autocomplete.p-autocomplete-multiple ' + multiple, 'box-shadow') ?? theme.get('.p-autocomplete ' + multiple, 'box-shadow');
    const multipleInvalidShadow = theme.get('.p-autocomplete.p-invalid > ' + multiple, 'box-shadow') ?? multipleFocusShadow;

    // Multiple paints its own focusable container, not the inner text input.
    assert.ok(invalidBorderColor && multipleFocusShadow, 'Missing legacy AutoComplete Multiple field paint for ' + name);
    set(tokens, 'components.autocomplete.multipleContainer.focusShadow', multipleFocusShadow);
    set(tokens, 'components.autocomplete.multipleContainer.invalidBorderColor', invalidBorderColor);
    set(tokens, 'components.autocomplete.multipleContainer.invalidFocusShadow', multipleInvalidShadow);
    set(tokens, 'components.autocomplete.multipleContainer.joinedInvalidFocusShadow', '{autocomplete.multipleContainer.invalidFocusShadow}');
    // The published legacy themes put the focus ring on the input, not around the arrow button.
    set(tokens, 'components.autocomplete.root.joinedBorderWidth', '0px');
    set(tokens, 'components.autocomplete.root.joinedFocusShadow', 'none');
    set(tokens, 'components.autocomplete.input.joinedBorderWidth', '{autocomplete.input.borderWidth}');
    set(tokens, 'components.autocomplete.input.joinedFocusShadow', '{autocomplete.input.focusShadow}');
    set(tokens, 'components.autocomplete.input.joinedInvalidFocusShadow', '{autocomplete.input.invalidFocusShadow}');
    if (buttonBorder.borderWidth && buttonBorder.borderStyle !== 'none') {
        set(tokens, 'components.autocomplete.dropdown.joinedBorderWidth', buttonBorder.borderWidth);
    }
    if (name === 'mira') {
        // This legacy trigger used a darker border than its hover fill.
        set(tokens, 'components.autocomplete.dropdown.hoverBorderColor', getState(theme, '.p-button', 'hover', 'border-color'));
        set(tokens, 'components.autocomplete.dropdown.activeBorderColor', getState(theme, '.p-button', 'active', 'border-color'));
    }
}

function migrateLegacyCalendarInputFrame(tokens, theme, name) {
    const focusSelector = '.p-calendar:not(.p-calendar-disabled).p-focus > .p-inputtext';
    const invalidSelector = '.p-calendar.p-invalid.p-component > .p-inputtext';
    const nativeFocusShadow = getState(theme, '.p-inputtext', 'focus', 'box-shadow');
    const openFocusShadow = theme.get(focusSelector, 'box-shadow');
    const openFocusBorderColor = theme.get(focusSelector, 'border-color');
    const inputBorder = getBorder(theme, '.p-inputtext');
    const buttonBorder = getBorder(theme, '.p-button');

    // Calendar's public .p-focus state overrides generic InputText focus in both popup and time-only flows.
    set(tokens, 'components.calendar.input.focusShadow', openFocusShadow ?? nativeFocusShadow);
    set(tokens, 'components.calendar.input.focusBorderColor', openFocusBorderColor);
    if (name === 'tailwind-light') {
        set(tokens, 'components.calendar.input.restShadow', theme.get('.p-inputtext', 'box-shadow'));
    }
    if (inputBorder.borderWidth && inputBorder.borderWidth !== '1px') {
        set(tokens, 'components.calendar.input.borderWidth', inputBorder.borderWidth);
    }
    set(tokens, 'components.calendar.input.invalidBorderColor', theme.get(invalidSelector, 'border-color'));
    set(tokens, 'components.calendar.input.invalidOpenFocusShadow', openFocusShadow);
    set(tokens, 'components.calendar.input.invalidFocusShadow', theme.get('.p-calendar.p-invalid .p-inputtext:enabled:focus', 'box-shadow'));
    set(tokens, 'components.calendar.input.invalidOpenFocusBorderColor', openFocusBorderColor);

    const joinedSelector = '.p-calendar-w-btn';
    const joinedBorder = getBorder(theme, joinedSelector);

    if (joinedBorder.borderWidth) {
        const joinedFocusSelector = joinedSelector + ':not(.p-disabled).p-inputwrapper-focus';

        // Material joins the trigger and input, but only paints its inset ring while the field itself has focus.
        set(tokens, 'components.calendar.input.joinedFrameFocusShadow', theme.get(joinedFocusSelector, 'box-shadow'));
        set(tokens, 'components.calendar.input.joinedFrameOpenFocusShadow', 'none');
        const joinedInvalidFocusSelector = '.p-calendar.p-invalid.p-calendar-w-btn:not(.p-disabled).p-inputwrapper-focus';
        const joinedInvalidFocusShadow = theme.get(joinedInvalidFocusSelector, 'box-shadow');

        set(tokens, 'components.calendar.input.joinedFrameInvalidFocusShadow', joinedInvalidFocusShadow);
        if (joinedInvalidFocusShadow) {
            set(tokens, 'components.calendar.input.joinedFrameInvalidOpenFocusShadow', 'none');
        }
        set(tokens, 'components.calendar.input.joinedInvalidFocusBorderColor', openFocusBorderColor);
        set(tokens, 'components.calendar.input.joinedFrameOpenFocusBorderColor', joinedBorder.borderColor);
        set(tokens, 'components.calendar.input.joinedFrameOpenFocusHoverBorderColor', theme.get(joinedSelector + ':not(.p-disabled):hover', 'border-color'));

        return;
    }

    // Classic themes outline the field itself, not the field and the trigger as one control.
    set(tokens, 'components.calendar.input.joinedFrameWidth', '0px');
    set(tokens, 'components.calendar.input.joinedFrameFocusShadow', 'none');
    set(tokens, 'components.calendar.input.joinedFrameInvalidFocusShadow', 'none');
    set(tokens, 'components.calendar.input.joinedBorderWidth', inputBorder.borderWidth ?? '{border.width}');
    set(tokens, 'components.calendar.input.joinedFocusShadow', '{calendar.input.focusShadow}');
    set(tokens, 'components.calendar.input.joinedOpenFocusShadow', '{calendar.input.openFocusShadow}');
    set(tokens, 'components.calendar.input.joinedInvalidOpenFocusShadow', '{calendar.input.openFocusShadow}');
    set(tokens, 'components.calendar.input.joinedInvalidFocusBorderColor', openFocusBorderColor);
    set(tokens, 'components.calendar.input.joinedInvalidFocusShadow', '{calendar.input.invalidOpenFocusShadow}');
    if (buttonBorder.borderWidth && buttonBorder.borderStyle !== 'none') {
        set(tokens, 'components.calendar.dropdown.joinedBorderWidth', buttonBorder.borderWidth);
    }
}

function migrateLegacyChoiceInvalidShade(tokens, theme, name) {
    const invalidBorderColor = theme.get('.p-checkbox.p-invalid > .p-checkbox-box', 'border-color');

    if (!invalidBorderColor) {
        return;
    }

    // Keep v11's red checked fill, but source its shade from the published invalid border.
    set(tokens, 'components.checkbox.root.invalidBorderColor', invalidBorderColor);

    // Both choice variants rendered the v10 Checkbox box. Preserve independent v11 tokens.
    set(tokens, 'components.multistatecheckbox.root.invalidBorderColor', invalidBorderColor);
    set(tokens, 'components.tristatecheckbox.root.invalidBorderColor', invalidBorderColor);
    set(tokens, 'components.radiobutton.root.invalidBorderColor', theme.get('.p-radiobutton.p-invalid > .p-radiobutton-box', 'border-color'));
    set(tokens, 'components.listbox.root.invalidBorderColor', theme.get('.p-listbox.p-invalid', 'border-color'));

    set(tokens, 'components.checkbox.root.invalidHoverBorderColor', 'color-mix(in srgb, {checkbox.root.invalidBorderColor} 92%, black)');
    set(tokens, 'components.checkbox.root.invalidCheckedHoverBackground', '{checkbox.root.invalidHoverBorderColor}');

    // Tailwind Light used an indigo keyboard outline even when its invalid border was pale red.
    if (name === 'tailwind-light') {
        for (const path of ['checkbox.root', 'inputswitch.root', 'toggleButton.root', 'selectButton.button']) {
            set(tokens, 'components.' + path + '.invalidKeyboardFocusColor', tokens.semantic.focusRing.color);
        }
    }

    // These light legacy reds cannot support a white tick once the fill uses the historical red.
    if (['rhea', 'soho-light', 'tailwind-light', 'viva-light'].includes(name)) {
        set(tokens, 'components.checkbox.root.invalidCheckedColor', '#18181b');
    }
}

function migrateLegacyPickerFieldPaint(tokens, theme, name) {
    for (const component of ['cascadeselect', 'dropdown', 'multiselect', 'treeselect']) {
        const path = 'components.' + component + '.root';
        const selector = '.p-' + component;
        const normalFocus = selector + ':not(.p-disabled).p-focus';
        const invalidFocus = selector + '.p-invalid:not(.p-disabled).p-focus';
        const invalidBorder = theme.get(selector + '.p-invalid.p-component', 'border-color');
        const normalShadow = theme.get(normalFocus, 'box-shadow');
        const invalidShadow = theme.get(invalidFocus, 'box-shadow');
        const filledInvalidShadow = theme.get('.p-input-filled ' + invalidFocus, 'box-shadow');

        assert.ok(invalidBorder && normalShadow, 'Missing legacy ' + component + ' field paint for ' + name);
        set(tokens, path + '.invalidBorderColor', invalidBorder);
        set(tokens, path + '.invalidFocusShadow', component === 'dropdown' ? (invalidShadow ?? normalShadow) : invalidShadow);
        set(tokens, path + '.filledInvalidFocusShadow', filledInvalidShadow);

        // A red border that stays unchanged on focus needs a keyboard cue even in
        // legacy states which did not draw a box shadow. MD/MDC's generic ring
        // color is "none", so use their actual field focus accent instead.
        const keyboardOutline = '2px solid {formField.focusBorderColor}';

        if ((invalidShadow ?? normalShadow) === 'none') {
            set(tokens, path + '.invalidKeyboardOutline', keyboardOutline);
        }
        if (filledInvalidShadow === 'none') {
            set(tokens, path + '.filledInvalidKeyboardOutline', keyboardOutline);
        }

        if (component === 'multiselect' || component === 'treeselect') {
            set(tokens, path + '.focusShadow', normalShadow);
            set(tokens, path + '.focusRing.width', '0px');
            set(tokens, path + '.focusRing.offset', '0px');
        }
    }
}

function migrateLegacyDropdownFrame(tokens, theme) {
    const focusSelector = '.p-dropdown:not(.p-disabled).p-focus';
    const focusShadow = theme.get(focusSelector, 'box-shadow');
    const focusBorderColor = theme.get(focusSelector, 'border-color');
    const { borderWidth } = getBorder(theme, '.p-dropdown');

    // Keep the shared dynamic focus ring when it already matches the published theme.
    if (focusShadow && focusShadow !== '0 0 0 1px ' + focusBorderColor) {
        set(tokens, 'components.dropdown.root.focusShadow', focusShadow);
    }
    if (borderWidth && borderWidth !== '1px') {
        set(tokens, 'components.dropdown.root.borderWidth', borderWidth);
    }

    const clearPadding = theme.get('.p-dropdown.p-dropdown-clearable .p-dropdown-label', 'padding-right');
    const group = '.p-dropdown-panel .p-dropdown-items .p-dropdown-item-group';
    const header = '.p-dropdown-panel .p-dropdown-header';
    const headerBorder = words(theme.get(header, 'border-bottom'));
    const headerBorderWidth = theme.get(header, 'border-bottom-width') ?? headerBorder[0];
    const filterPadding = theme.get(header + ' .p-dropdown-filter', 'padding-right');
    const filterIconOffset = theme.get(header + ' .p-dropdown-filter-icon', 'right');

    if (headerBorderWidth && headerBorderWidth !== '1px') {
        set(tokens, 'components.dropdown.header.borderWidth', headerBorderWidth);
    }
    if (filterPadding && filterPadding !== '1.75rem') {
        set(tokens, 'components.dropdown.header.filterPadding', filterPadding);
    }
    if (filterIconOffset && filterIconOffset !== '0.75rem') {
        set(tokens, 'components.dropdown.header.filterIconOffset', filterIconOffset);
    }

    set(tokens, 'components.dropdown.optionGroup.padding', theme.get(group, 'padding'));
    set(tokens, 'components.dropdown.optionGroup.color', theme.get(group, 'color'));
    set(tokens, 'components.dropdown.optionGroup.background', theme.get(group, 'background-color', 'background'));
    set(tokens, 'components.dropdown.optionGroup.fontWeight', theme.get(group, 'font-weight'));

    if (clearPadding && clearPadding !== '1.75rem') {
        set(tokens, 'components.dropdown.label.clearPadding', clearPadding);
    }

    const panelBorder = getBorder(theme, '.p-dropdown-panel');
    if (panelBorder.borderWidth && !/^0(?:px|rem|em)?$/.test(panelBorder.borderWidth) && panelBorder.borderStyle !== 'none') {
        const headerBorderColor = theme.get(header, 'border-bottom-color', 'border-color') ?? headerBorder[2];

        set(tokens, 'components.dropdown.panel.borderWidth', panelBorder.borderWidth);
        set(tokens, 'components.dropdown.panel.borderColor', panelBorder.borderColor);
        if (headerBorderColor && headerBorderColor !== panelBorder.borderColor) {
            set(tokens, 'components.dropdown.header.borderColor', headerBorderColor);
        }
    }
}

function migrateLegacyDropdownSelectedOptionContrast(tokens, name, theme) {
    const states = dropdownLegacySelectedOptionInk[name];

    if (!states) {
        return;
    }

    // Selected rest and focus can have very different fills on a legacy palette.
    const selected = '.p-dropdown-panel .p-dropdown-items .p-dropdown-item.p-highlight';
    const restInk = theme.get(selected, 'color');

    for (const token of states) {
        const color = token === 'selectedFocusColor' ? (theme.get(selected + '.p-focus', 'color') ?? restInk) : restInk;

        assert.ok(color, 'Missing legacy Dropdown selected ink for ' + name + '/' + token);
        set(tokens, 'components.dropdown.option.' + token, color);
    }
}

function migrateLegacyMultiSelectRestHoverContrast(tokens, name, theme) {
    if (!multiSelectSelectedHoverContrastRegressions.has(name)) {
        return;
    }

    const background = theme.get('.p-multiselect-panel .p-multiselect-items .p-multiselect-item.p-highlight', 'background-color', 'background');
    assert.ok(background, 'Missing legacy MultiSelect selected background for ' + name);

    if (multiSelectSelectedRestContrastRegressions.has(name)) {
        set(tokens, 'components.multiselect.option.selectedBackground', background);
    }

    // The historical pointer-only selected state uses the normal selected fill.
    set(tokens, 'components.multiselect.option.selectedHoverBackground', background);
}

const names = () =>
    fs
        .readdirSync(source, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('aura-') && fs.existsSync(path.join(source, entry.name, 'theme.css')))
        .map((entry) => entry.name)
        .sort();

// Restore the historical terminal text only where the new current-route treatment regresses contrast.
const breadcrumbCurrentContrastRegressions = new Set([
    'arya-purple',
    'bootstrap4-dark-purple',
    'fluent-light',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'soho-dark',
    'soho-light',
    'vela-purple',
    'viva-light'
]);

// Radio palettes with a neutral checked fill historically use a colored inner dot.
const legacyRadioDotPalettes = new Set(['fluent-light', 'md-dark-deeppurple', 'md-dark-indigo', 'md-light-deeppurple', 'md-light-indigo', 'mdc-dark-deeppurple', 'mdc-dark-indigo', 'mdc-light-deeppurple', 'mdc-light-indigo']);

function migrateLegacyRadioCheckedIcon(tokens, name, theme) {
    const selector = '.p-radiobutton .p-radiobutton-box .p-radiobutton-icon';
    const size = theme.get(selector, 'width');

    assert.ok(size, 'The preset needs its historical RadioButton checked icon size: ' + name);
    set(tokens, 'components.radiobutton.icon.size', size);

    if (legacyRadioDotPalettes.has(name)) {
        const color = theme.get(selector, 'background-color', 'background');

        assert.ok(color, 'The preset needs its historical RadioButton checked icon color: ' + name);
        set(tokens, 'components.radiobutton.icon.color', color);
    }
}

const terminalPromptContrastRegressions = new Set([
    'bootstrap4-light-blue',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'vela-purple',
    'viva-light'
]);

const terminalResponseContrastRegressions = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);

const terminalPlaceholderContrastRegressions = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt']);

function migrateLegacyInputSwitchStates(tokens, name, theme) {
    const duration = theme.get('.p-inputswitch .p-inputswitch-slider:before', 'transition-duration');
    const invalidBorder = theme.get('.p-inputswitch.p-invalid > .p-inputswitch-slider', 'border-color');

    assert.ok(duration && invalidBorder, 'Missing legacy InputSwitch state values for ' + name);
    set(tokens, 'components.inputswitch.handle.transitionDuration', duration);
    set(tokens, 'components.inputswitch.root.invalidBorderColor', invalidBorder);
}

function migrateLegacyInputSwitchContrast(tokens, name, theme) {
    // The generic mapper cannot match legacy unchecked hover selectors that lacked :not(.p-highlight).
    if (!['fluent-light', 'mira'].includes(name) && !/^mdc?-dark-(?:indigo|deeppurple)$/.test(name)) {
        return;
    }

    const track = '.p-inputswitch .p-inputswitch-slider';
    const legacyHover = '.p-inputswitch:not(.p-disabled):has(.p-inputswitch-input:hover) .p-inputswitch-slider';
    const hoverBackground = theme.get(legacyHover, 'background-color', 'background');

    assert.ok(hoverBackground, 'Missing legacy InputSwitch hover fill for ' + name);
    set(tokens, 'components.inputswitch.root.hoverBackground', hoverBackground);

    if (name === 'fluent-light') {
        const physicalHover = '.p-inputswitch:not(.p-disabled):hover .p-inputswitch-slider';
        const border = getBorder(theme, track).borderColor;
        const hoverBorder = theme.get(physicalHover, 'border-color');
        const hoverHandle = theme.get(physicalHover + ':before', 'background-color', 'background');

        assert.ok(border && hoverBorder && hoverHandle, 'Missing Fluent InputSwitch contrast colors');
        set(tokens, 'components.inputswitch.root.borderColor', border);
        set(tokens, 'components.inputswitch.root.hoverBorderColor', hoverBorder);
        set(tokens, 'components.inputswitch.root.hoverHandleBackground', hoverHandle);
    }
}

function migrateLegacyCardSlots(tokens, name, theme) {
    // The old styles used descendant selectors; composed Card slots now use direct-child selectors.
    const get = (slot, property) => theme.get('.p-card .p-card-' + slot, property);
    const content = words(get('content', 'padding'));
    const footer = words(get('footer', 'padding'));

    assert.ok(content.length === 2 && content[1] === '0' && footer.length === 4 && footer.slice(1).every((side) => side === '0'), 'Unsupported legacy Card padding for ' + name);
    set(tokens, 'components.card.root.borderWidth', getBorder(theme, '.p-card').borderWidth ?? '0px');
    set(tokens, 'components.card.body.padding', get('body', 'padding'));
    set(tokens, 'components.card.title.fontSize', get('title', 'font-size'));
    set(tokens, 'components.card.title.fontWeight', get('title', 'font-weight'));
    set(tokens, 'components.card.title.marginBottom', get('title', 'margin-bottom'));
    set(tokens, 'components.card.subtitle.fontSize', get('subtitle', 'font-size') ?? '1em');
    set(tokens, 'components.card.subtitle.fontWeight', get('subtitle', 'font-weight'));
    set(tokens, 'components.card.subtitle.marginBottom', get('subtitle', 'margin-bottom'));
    set(tokens, 'components.card.content.paddingY', content[0]);
    set(tokens, 'components.card.footer.paddingTop', footer[0]);
}

function migrateLegacyFloatLabelColors(tokens, theme) {
    const invalidColor = theme.get('.p-float-label > .p-invalid + label', 'color');
    const focusedColor = theme.get('.p-float-label .p-inputwrapper-focus ~ label', 'color') ?? theme.get('.p-float-label input:focus ~ label', 'color');

    assert.ok(invalidColor, 'Missing the legacy FloatLabel invalid color');
    set(tokens, 'components.floatlabel.label.invalidColor', invalidColor);

    // Neutral labels stay neutral on focus. Material keeps its theme accent overridable.
    if (!focusedColor) {
        set(tokens, 'components.floatlabel.label.activeColor', '{floatlabel.label.color}');
    } else {
        // The later legacy focus rule replaced invalid label ink for input and wrapper focus.
        set(tokens, 'components.floatlabel.label.invalidFocusColor', '{floatlabel.label.activeColor}');

        if (!theme.get('.p-float-label textarea:focus ~ label', 'color')) {
            set(tokens, 'components.floatlabel.label.activeTextareaColor', '{floatlabel.label.color}');
        }
    }
}

function migrateLegacyCascadeSelectFrame(tokens, theme) {
    const focusSelector = '.p-cascadeselect:not(.p-disabled).p-focus';
    const focusShadow = theme.get(focusSelector, 'box-shadow');
    const { borderWidth } = getBorder(theme, '.p-cascadeselect');
    const panelBorder = getBorder(theme, '.p-cascadeselect-panel');

    // Classic themes draw the focus halo with a shadow, not an outer outline.
    if (focusShadow !== undefined) {
        set(tokens, 'components.cascadeselect.root.focusShadow', focusShadow);
        set(tokens, 'components.cascadeselect.root.focusRing.width', '0px');
        set(tokens, 'components.cascadeselect.root.focusRing.offset', '0px');
    }
    if (borderWidth && borderWidth !== '1px') {
        set(tokens, 'components.cascadeselect.root.borderWidth', borderWidth);
    }
    if (panelBorder.borderWidth !== undefined || panelBorder.borderStyle === 'none') {
        set(tokens, 'components.cascadeselect.panel.borderWidth', panelBorder.borderStyle === 'none' ? '0px' : panelBorder.borderWidth);
        if (panelBorder.borderStyle !== 'none' && panelBorder.borderColor) {
            set(tokens, 'components.cascadeselect.panel.borderColor', panelBorder.borderColor);
        }
    }
}

function migrateLegacyCascadeSelectContrast(tokens, name) {
    const readableForeground = [
        'bootstrap4-dark-blue',
        'bootstrap4-dark-purple',
        'bootstrap4-light-blue',
        'bootstrap4-light-purple',
        'lara-light-amber',
        'lara-light-cyan',
        'lara-light-green',
        'lara-light-pink',
        'md-dark-deeppurple',
        'md-dark-indigo',
        'md-light-deeppurple',
        'md-light-indigo',
        'mdc-dark-deeppurple',
        'mdc-dark-indigo',
        'mdc-light-deeppurple',
        'mdc-light-indigo',
        'nano',
        'nova',
        'nova-accent',
        'nova-alt',
        'soho-dark',
        'viva-dark'
    ];

    if (readableForeground.includes(name)) {
        // The translucent active fill does not provide the contrast assumed by the legacy selected text.
        set(tokens, 'components.cascadeselect.option.selectedColor', '{cascadeselect.option.color}');
    } else if (['luna-amber', 'luna-blue', 'luna-green', 'luna-pink'].includes(name)) {
        // Luna needs more contrast on the selected keyboard-focus tint than its usual muted option foreground.
        set(tokens, 'components.cascadeselect.option.selectedColor', '#fff');
    }
}

const contextMenuExpandedContrastRegressions = new Set([
    'arya-purple',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'fluent-light',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'md-dark-deeppurple',
    'mdc-dark-deeppurple',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'soho-dark',
    'soho-light',
    'vela-purple'
]);

function migrateLegacyContextMenuExpandedContrast(tokens, name) {
    if (name !== 'viva-light' && !contextMenuExpandedContrastRegressions.has(name)) {
        return;
    }

    const item = 'components.contextmenu.item';
    const activeColor = tokens.components?.contextmenu?.item?.activeColor ?? '{primary.color}';
    // Preserve pressed and icon paints; a user-authored activeColor takes precedence in all states.
    set(tokens, item + '.stockActiveColor', activeColor);
    set(tokens, item + '.activeColor', 'initial');
    set(tokens, item + '.expandedColor', name === 'viva-light' ? '{surface.900}' : '{contextmenu.item.color}');
}

// Scoped to measured legacy Stepper foreground contrast regressions. Keep the v11 fills, layout and
// all public style hooks unchanged. Most colors match the published foreground; the few adjusted
// neutrals preserve readability over the newly tinted hover/completed backgrounds.
const stepperLegacyReadableForegrounds = {
    'arya-purple': { 'number.completedColor': 'rgba(255, 255, 255, 0.87)', 'title.hoverColor': 'rgba(255, 255, 255, 0.6)' },
    'bootstrap4-light-blue': { 'number.completedColor': 'rgb(33, 37, 41)' },
    'fluent-light': { 'number.completedColor': 'rgb(50, 49, 48)', 'title.hoverColor': 'rgb(96, 94, 92)' },
    'lara-dark-indigo': { 'number.completedColor': 'rgba(255, 255, 255, 0.87)' },
    'lara-light-amber': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(103, 109, 123)' },
    'lara-light-blue': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(101, 107, 120)' },
    'lara-light-cyan': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(102, 108, 122)' },
    'lara-light-green': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(102, 108, 122)' },
    'lara-light-indigo': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(100, 106, 119)' },
    'lara-light-pink': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(100, 106, 119)' },
    'lara-light-purple': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(100, 106, 119)' },
    'lara-light-teal': { 'number.completedColor': 'rgb(75, 85, 99)', 'title.completedColor': 'rgb(107, 114, 128)', 'title.hoverColor': 'rgb(102, 108, 122)' },
    'luna-amber': { 'number.color': 'rgb(222, 222, 222)' },
    'luna-blue': { 'number.color': 'rgb(222, 222, 222)' },
    'luna-green': { 'number.color': 'rgb(222, 222, 222)' },
    'luna-pink': { 'number.color': 'rgb(222, 222, 222)' },
    mira: { 'number.color': 'rgb(76, 86, 106)', 'number.completedColor': 'rgb(76, 86, 106)' },
    nano: { 'number.completedColor': 'rgb(52, 58, 63)', 'title.hoverColor': 'rgb(100, 106, 113)' },
    nova: { 'number.color': 'rgb(51, 51, 51)', 'number.completedColor': 'rgb(51, 51, 51)' },
    'nova-accent': { 'number.color': 'rgb(51, 51, 51)', 'number.completedColor': 'rgb(51, 51, 51)' },
    'nova-alt': { 'number.color': 'rgb(51, 51, 51)', 'number.completedColor': 'rgb(51, 51, 51)' },
    'saga-blue': { 'number.completedColor': 'rgb(73, 80, 87)', 'title.completedColor': 'rgb(108, 117, 125)', 'title.hoverColor': 'rgb(99, 108, 115)' },
    'saga-green': { 'number.completedColor': 'rgb(73, 80, 87)', 'title.completedColor': 'rgb(108, 117, 125)', 'title.hoverColor': 'rgb(100, 109, 116)' },
    'saga-orange': { 'number.completedColor': 'rgb(73, 80, 87)', 'title.completedColor': 'rgb(108, 117, 125)', 'title.hoverColor': 'rgb(103, 111, 119)' },
    'soho-light': { 'number.color': 'rgb(4, 61, 117)', 'number.completedColor': 'rgb(4, 61, 117)' },
    'vela-purple': { 'number.completedColor': 'rgba(255, 255, 255, 0.87)', 'title.hoverColor': 'rgba(255, 255, 255, 0.6)' },
    'viva-light': { 'number.color': 'rgb(108, 108, 108)', 'number.completedColor': 'rgb(103, 103, 103)' }
};

function migrateLegacyStepperContrast(tokens, name) {
    const changes = stepperLegacyReadableForegrounds[name];

    if (!changes) {
        return;
    }

    for (const [key, color] of Object.entries(changes)) {
        set(tokens, 'components.stepper.' + key, color);
    }
}

const dataScrollerEmptyContrastRegressions = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);

function migrateLegacyDataScrollerEmptyContrast(tokens, name) {
    if (dataScrollerEmptyContrastRegressions.has(name)) {
        // The published empty row inherited the readable content foreground in these palettes.
        set(tokens, 'components.datascroller.emptyMessage.color', '{datascroller.content.color}');
    }
}

function migrateLegacyTieredMenuActiveContrast(tokens, name, theme) {
    const token = 'components.tieredmenu.item.activeColor';

    // Keep the five Lara Light accent hues, but use shades readable against their active tint.
    const readableLaraLightAccents = {
        'lara-light-amber': '#92400e',
        'lara-light-cyan': '#0e7490',
        'lara-light-green': '#047857',
        'lara-light-pink': '#be185d',
        'lara-light-teal': '#0f766e'
    };

    if (readableLaraLightAccents[name]) {
        set(tokens, token, readableLaraLightAccents[name]);
        return;
    }

    if (name === 'viva-light') {
        // Its old foreground is too faint against the current active tint.
        set(tokens, token, '{surface.900}');
        return;
    }

    const readableLegacyForeground = [
        'arya-purple',
        'bootstrap4-dark-purple',
        'bootstrap4-light-blue',
        'fluent-light',
        'lara-dark-amber',
        'lara-dark-blue',
        'lara-dark-cyan',
        'lara-dark-green',
        'lara-dark-indigo',
        'lara-dark-pink',
        'lara-dark-purple',
        'lara-dark-teal',
        'lara-light-blue',
        'lara-light-indigo',
        'lara-light-purple',
        'mira',
        'nano',
        'nova',
        'nova-accent',
        'nova-alt',
        'rhea',
        'saga-blue',
        'saga-green',
        'saga-orange',
        'vela-purple'
    ];

    if (readableLegacyForeground.includes(name)) {
        const active = '.p-tieredmenu .p-menuitem.p-highlight > .p-menuitem-content';
        const color = theme.get(active + ' .p-menuitem-link .p-menuitem-text', 'color') ?? theme.get(active, 'color');

        assert.ok(color, 'Missing legacy TieredMenu active label color for ' + name);
        set(tokens, token, color);
    }
}

function restoreLegacyPanelMenuHeaderSurfaces(tokens, name) {
    // Preserve the published opaque header where the new translucent active fill loses contrast on real host canvases.
    // Use existing header tokens so normal component and author transitions retain independent overrides.
    const restored = {
        activeColor: {
            '{primary.color}': [
                'arya-blue',
                'arya-green',
                'arya-orange',
                'arya-purple',
                'bootstrap4-dark-blue',
                'bootstrap4-dark-purple',
                'lara-dark-amber',
                'lara-dark-blue',
                'lara-dark-cyan',
                'lara-dark-green',
                'lara-dark-indigo',
                'lara-dark-pink',
                'lara-dark-purple',
                'lara-dark-teal',
                'md-dark-deeppurple',
                'md-dark-indigo',
                'mdc-dark-deeppurple',
                'mdc-dark-indigo',
                'soho-dark',
                'vela-blue',
                'vela-green',
                'vela-orange',
                'viva-dark'
            ],
            '#212529': ['bootstrap4-light-blue', 'bootstrap4-light-purple'],
            '#323130': ['fluent-light'],
            '#6b7280': ['lara-light-amber', 'lara-light-blue', 'lara-light-cyan', 'lara-light-green', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'lara-light-teal'],
            '#4c566a': ['mira'],
            '#343a3f': ['nano'],
            '#495057': ['saga-blue', 'saga-green', 'saga-orange'],
            'rgba(255, 255, 255, 0.87)': ['vela-purple'],
            '#6c6c6c': ['viva-light']
        },
        activeBackground: {
            '{panelmenu.header.background}': [
                'arya-blue',
                'arya-green',
                'arya-orange',
                'arya-purple',
                'bootstrap4-dark-blue',
                'bootstrap4-dark-purple',
                'lara-dark-amber',
                'lara-dark-blue',
                'lara-dark-cyan',
                'lara-dark-green',
                'lara-dark-indigo',
                'lara-dark-pink',
                'lara-dark-purple',
                'lara-dark-teal',
                'md-dark-deeppurple',
                'md-dark-indigo',
                'mdc-dark-deeppurple',
                'mdc-dark-indigo',
                'mira',
                'soho-dark',
                'vela-blue',
                'vela-green',
                'vela-orange',
                'vela-purple',
                'viva-dark',
                'viva-light'
            ],
            '#efefef': ['bootstrap4-light-blue', 'bootstrap4-light-purple'],
            '#faf9f8': ['fluent-light'],
            '{surface.50}': ['lara-light-amber', 'lara-light-blue', 'lara-light-cyan', 'lara-light-green', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'lara-light-teal'],
            '#f2f4f8': ['nano'],
            '#f8f9fa': ['saga-blue', 'saga-green', 'saga-orange']
        }
    };

    for (const [state, values] of Object.entries(restored)) {
        const match = Object.entries(values).find(([, presets]) => presets.includes(name));
        if (match) {
            set(tokens, 'components.panelmenu.header.' + state, match[0]);
        }
    }
}

function migrateLegacyPanelMenuActiveContrast(tokens, name) {
    // Preserve readable authored foregrounds on legacy variants where a generic active default fails.
    // Active header and nested item backgrounds remain independently overridable.
    const readableActiveColors = {
        header: {
            '{surface.0}': [
                'arya-blue',
                'arya-green',
                'arya-orange',
                'arya-purple',
                'bootstrap4-dark-blue',
                'bootstrap4-dark-purple',
                'lara-dark-amber',
                'lara-dark-blue',
                'lara-dark-cyan',
                'lara-dark-green',
                'lara-dark-indigo',
                'lara-dark-pink',
                'lara-dark-purple',
                'lara-dark-teal',
                'md-dark-deeppurple',
                'md-dark-indigo',
                'mdc-dark-deeppurple',
                'mdc-dark-indigo',
                'soho-dark',
                'vela-blue',
                'vela-green',
                'vela-orange',
                'vela-purple',
                'viva-dark'
            ],
            '#212529': ['bootstrap4-light-blue'],
            '#323130': ['fluent-light'],
            '{panelmenu.header.color}': ['lara-light-amber', 'lara-light-blue', 'lara-light-cyan', 'lara-light-green', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'lara-light-teal', 'nova-accent', 'nova-alt'],
            '#4c566a': ['mira'],
            '#343a3f': ['nano'],
            '#495057': ['saga-blue', 'saga-green', 'saga-orange'],
            '{surface.900}': ['viva-light']
        },
        item: {
            'rgba(255, 255, 255, 0.87)': ['arya-purple', 'bootstrap4-dark-purple', 'lara-dark-blue', 'lara-dark-indigo', 'lara-dark-pink', 'lara-dark-purple', 'vela-purple'],
            '#212529': ['bootstrap4-light-blue'],
            '#323130': ['fluent-light'],
            '#4b5563': ['lara-light-amber', 'lara-light-blue', 'lara-light-cyan', 'lara-light-green', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'lara-light-teal'],
            '#dedede': ['luna-pink'],
            '#4c566a': ['mira'],
            '#343a3f': ['nano'],
            '#333333': ['nova', 'nova-accent', 'nova-alt'],
            '#666666': ['rhea'],
            '#495057': ['saga-blue', 'saga-green', 'saga-orange'],
            '#043d75': ['soho-light'],
            '{surface.900}': ['viva-light']
        }
    };

    for (const [part, foregrounds] of Object.entries(readableActiveColors)) {
        const match = Object.entries(foregrounds).find(([, presets]) => presets.includes(name));

        if (match) {
            set(tokens, 'components.panelmenu.' + part + '.activeColor', match[0]);
        }
    }
}

function migrateLegacyMenubarActiveContrast(tokens, name) {
    const readableActiveText = [
        'arya-purple',
        'bootstrap4-dark-purple',
        'bootstrap4-light-blue',
        'bootstrap4-light-purple',
        'fluent-light',
        'lara-dark-amber',
        'lara-dark-blue',
        'lara-dark-cyan',
        'lara-dark-green',
        'lara-dark-indigo',
        'lara-dark-pink',
        'lara-dark-purple',
        'lara-dark-teal',
        'lara-light-amber',
        'lara-light-blue',
        'lara-light-cyan',
        'lara-light-green',
        'lara-light-indigo',
        'lara-light-pink',
        'lara-light-purple',
        'mira',
        'nano',
        'nova',
        'nova-accent',
        'nova-alt',
        'rhea',
        'saga-blue',
        'saga-green',
        'saga-orange',
        'vela-purple'
    ];

    if (readableActiveText.includes(name)) {
        // Keep the existing active color override and background; use the readable ordinary option foreground.
        set(tokens, 'components.menubar.item.activeColor', '{menubar.item.color}');
    } else if (name === 'viva-light') {
        // Its regular muted foreground is also too faint on the active background tint.
        set(tokens, 'components.menubar.item.activeColor', '{surface.900}');
    }
}

function migrateLegacyTerminalContrast(tokens, name, theme) {
    // Restore the historical terminal foreground only in slots that lost readable contrast.
    if (terminalPromptContrastRegressions.has(name)) {
        set(tokens, 'components.terminal.prompt.color', '{terminal.root.color}');
    }

    if (terminalResponseContrastRegressions.has(name)) {
        set(tokens, 'components.terminal.response.color', '{terminal.root.color}');
    }

    if (terminalPlaceholderContrastRegressions.has(name)) {
        const color = theme.get('.p-terminal .p-terminal-input::placeholder', 'color') ?? theme.get('::placeholder', 'color') ?? theme.get('::-webkit-input-placeholder', 'color');

        assert.ok(color, 'Missing legacy Terminal placeholder color for ' + name);
        set(tokens, 'components.terminal.input.placeholderColor', color);
    }
}

function migrateLegacyInputSwitchTravel(tokens, name) {
    // Keep the published checked position, but still let width, size, offset, and root font size remain overridable.
    // Material: 1.5rem - (2.75rem - 1.5rem - 2 * -1px) = 0.25rem - 2px.
    // Nano: 0.825rem - (2rem - 0.825rem - 2 * 0.165rem) = -0.02rem.
    if (/^mdc?-(?:light|dark)-(?:indigo|deeppurple)$/.test(name)) {
        set(tokens, 'components.inputswitch.handle.checkedTravelAdjustment', 'calc(0.25rem - 2px)');
    } else if (name === 'nano') {
        set(tokens, 'components.inputswitch.handle.checkedTravelAdjustment', '-0.02rem');
    }
}

const timelineOppositeContrastRegressions = new Set(['bootstrap4-light-blue', 'bootstrap4-light-purple', 'mira', 'nova', 'nova-accent', 'nova-alt', 'rhea', 'saga-blue', 'saga-green', 'saga-orange', 'saga-purple', 'soho-light', 'viva-light']);

// In these legacy states the panel and meter track still match the old paint.
// Restore only the fill colors that fell below their previous readable contrast.
const legacyPasswordMeterContrastGroups = [
    [
        'weak',
        [
            'bootstrap4-dark-blue',
            'bootstrap4-dark-purple',
            'lara-dark-amber',
            'lara-dark-blue',
            'lara-dark-cyan',
            'lara-dark-green',
            'lara-dark-indigo',
            'lara-dark-pink',
            'lara-dark-purple',
            'lara-dark-teal',
            'md-dark-deeppurple',
            'md-dark-indigo',
            'mdc-dark-deeppurple',
            'mdc-dark-indigo',
            'nano',
            'saga-blue',
            'saga-green',
            'saga-orange',
            'saga-purple',
            'soho-dark',
            'vela-blue',
            'vela-green',
            'vela-orange',
            'vela-purple'
        ]
    ],
    ['strong', ['lara-dark-indigo', 'vela-purple']]
];

function migrateLegacyPasswordMeterContrast(tokens, name, theme) {
    for (const [state, presets] of legacyPasswordMeterContrastGroups) {
        if (presets.includes(name)) {
            const selector = '.p-password-panel .p-password-meter .p-password-strength.' + state;
            const color = theme.get(selector, 'background-color', 'background');
            assert.ok(color, 'Missing the legacy Password strength fill for ' + name + ' / ' + state);
            set(tokens, 'components.password.meter.' + state + 'Background', color);
        }
    }
}

function migrateLegacyTimelineContrast(tokens, name) {
    // Restore the historical Timeline foreground only where the new muted treatment loses readable contrast.
    if (timelineOppositeContrastRegressions.has(name)) {
        set(tokens, 'components.timeline.opposite.color', '{timeline.root.color}');
    }

    if (name === 'rhea') {
        // Rhea historically uses a borderless filled marker, unlike Aura's outlined default.
        set(tokens, 'components.timeline.marker.borderWidth', '0');
    }
}

const chipsPlaceholderContrastRegressions = new Set(['bootstrap4-light-blue', 'bootstrap4-light-purple', 'md-light-deeppurple', 'md-light-indigo', 'mdc-light-deeppurple', 'mdc-light-indigo', 'saga-blue', 'saga-green', 'saga-orange', 'saga-purple']);

function migrateLegacyChipsMinimumHeight(tokens, name, theme) {
    const selector = '.p-chips .p-chips-multiple-container .p-chips-input-token';
    const { paddingY } = getPadding(theme, selector);
    const innerHeightByPadding = {
        '0.125rem': 26,
        '0.2145rem': 31,
        '0.25rem': 33,
        '0.375rem': 38,
        '0.5rem': 45
    };
    const viva = name.startsWith('viva-');
    const innerHeight = viva ? 35 : name === 'mira' ? 31 : innerHeightByPadding[paddingY];

    assert.ok(innerHeight, 'Missing legacy Chips row geometry for ' + name);
    // Reference size at the 14px docs root, preserving font-relative space and the original frame independently.
    set(tokens, 'components.chips.multipleContainer.minHeight', 'calc(' + innerHeight + 'rem / 14 + ' + (viva ? 4 : 2) + 'px)');
}

function migrateLegacyChipsPlaceholderContrast(tokens, name, theme) {
    // Restore the authored input placeholder only on the affected Chips presets.
    if (chipsPlaceholderContrastRegressions.has(name)) {
        const color = theme.get('::-webkit-input-placeholder', 'color');

        assert.ok(color, 'Missing legacy Chips placeholder color for ' + name);
        set(tokens, 'components.chips.input.placeholderColor', color);
    }
}

function migrateLegacyToastClosePaint(tokens, name, theme) {
    // Restore published close paint where v11 reduced icon contrast, without changing message or focus colors.
    const states = /^lara-light-(?:amber|blue|cyan|green|indigo|pink|purple|teal)$/.test(name)
        ? { info: ['hover', 'active'] }
        : name === 'tailwind-light'
          ? { warn: ['hover', 'active'], success: ['active'] }
          : name === 'soho-light' || name === 'soho-dark'
            ? { info: ['active'] }
            : {};
    if (/^lara-light-(?:amber|blue|cyan|green|indigo|pink|purple|teal)$/.test(name) || name === 'soho-light' || name === 'soho-dark') {
        for (const severity of ['success', 'warn', 'error']) {
            states[severity] = ['hover', 'active'];
        }
    }

    applyLegacyNoticeClosePaint(tokens, name, theme, { component: 'toast', button: '.p-toast .p-toast-message .p-toast-icon-close', states });
}

function applyLegacyNoticeClosePaint(tokens, name, theme, { component, button, states }) {
    for (const [severity, slots] of Object.entries(states)) {
        for (const state of slots) {
            const background = theme.get(button + ':' + state, 'background', 'background-color') ?? theme.get(button + ':hover', 'background', 'background-color');

            assert.ok(background, 'Missing legacy close background for ' + component + ' / ' + name + ' / ' + severity + ' / ' + state);
            // CSS-wide initial opts into a scoped severity fallback; explicit app CSS/DT wins.
            set(tokens, 'components.' + component + '.closeButton.' + state + 'Background', 'initial');
            set(tokens, 'components.' + component + '.' + severity + '.closeButton.' + state + 'Background', background);
        }
    }
}

const messagesCloseRegressions = {
    'lara-light-amber': { info: ['active', 'hover'] },
    'lara-light-blue': { info: ['active', 'hover'] },
    'lara-light-cyan': { info: ['active', 'hover'] },
    'lara-light-green': { info: ['active', 'hover'] },
    'lara-light-indigo': { info: ['active', 'hover'] },
    'lara-light-pink': { info: ['active', 'hover'] },
    'lara-light-purple': { info: ['active', 'hover'] },
    'lara-light-teal': { info: ['active', 'hover'] },
    'soho-dark': { info: ['active'] },
    'soho-light': { info: ['active'] },
    'tailwind-light': { success: ['active'], warn: ['active', 'hover'] }
};

function migrateLegacyMessagesClosePaint(tokens, name, theme) {
    const states = Object.hasOwn(messagesCloseRegressions, name) ? messagesCloseRegressions[name] : {};
    applyLegacyNoticeClosePaint(tokens, name, theme, { component: 'messages', button: '.p-message .p-message-close', states });
}

// These legacy palettes had readable strength copy inherited from the feedback panel.
// Override only the measured regressions; keep Aura and the other states untouched.
const legacyPasswordInfoColorGroups = [
    [
        ['weakColor'],
        [
            'arya-blue',
            'arya-green',
            'arya-orange',
            'arya-purple',
            'bootstrap4-dark-blue',
            'bootstrap4-dark-purple',
            'lara-dark-amber',
            'lara-dark-blue',
            'lara-dark-cyan',
            'lara-dark-green',
            'lara-dark-indigo',
            'lara-dark-pink',
            'lara-dark-purple',
            'lara-dark-teal',
            'md-dark-deeppurple',
            'md-dark-indigo',
            'mdc-dark-deeppurple',
            'mdc-dark-indigo',
            'soho-dark',
            'vela-blue',
            'vela-green',
            'vela-orange'
        ]
    ],
    [
        ['weakColor', 'mediumColor', 'strongColor'],
        ['bootstrap4-light-blue', 'lara-light-amber', 'lara-light-blue', 'lara-light-cyan', 'lara-light-green', 'lara-light-indigo', 'lara-light-pink', 'lara-light-purple', 'lara-light-teal', 'rhea', 'saga-blue', 'saga-green', 'saga-orange']
    ],
    [
        ['weakColor', 'mediumColor'],
        ['bootstrap4-light-purple', 'fluent-light', 'md-light-deeppurple', 'md-light-indigo', 'mdc-light-deeppurple', 'mdc-light-indigo', 'nano', 'saga-purple', 'tailwind-light']
    ],
    [
        ['color', 'weakColor'],
        ['luna-amber', 'luna-blue', 'luna-green', 'luna-pink']
    ],
    [
        ['color', 'weakColor', 'mediumColor', 'strongColor'],
        ['mira', 'nova', 'nova-accent', 'nova-alt', 'viva-light']
    ],
    [['color', 'weakColor', 'mediumColor'], ['soho-light']],
    [['weakColor', 'strongColor'], ['vela-purple']]
];

function migrateLegacyPasswordInfoContrast(tokens, name) {
    for (const [properties, presets] of legacyPasswordInfoColorGroups) {
        if (presets.includes(name)) {
            for (const property of properties) {
                set(tokens, 'components.password.info.' + property, 'currentColor');
            }
        }
    }
}

function migrateLegacyBreadcrumbStates(tokens, name, theme) {
    if (breadcrumbCurrentContrastRegressions.has(name)) {
        const legacyItem = '.p-breadcrumb .p-breadcrumb-list li';
        const terminal = theme.get(legacyItem + ':last-child .p-menuitem-text', 'color');
        const color = terminal ?? theme.get(legacyItem + ' .p-menuitem-link .p-menuitem-text', 'color');
        assert.ok(color, 'Missing legacy Breadcrumb terminal color for ' + name);
        set(tokens, 'components.breadcrumb.item.activeColor', color);

        if (name === 'viva-light') {
            // Retain legacy ink without the tint that puts it under 4.5:1.
            set(tokens, 'components.breadcrumb.item.activeBackground', 'transparent');
        }
    }

    if (/^mdc?-(?:light|dark)-/.test(name)) {
        const focus = theme.get('.p-breadcrumb .p-menuitem-link:focus', 'background-color', 'background');
        assert.ok(focus, 'Missing legacy Breadcrumb focus background for ' + name);
        set(tokens, 'components.breadcrumb.item.focusBackground', focus);
    }
}

const legacyScrollTopHoverContrastRegressions = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'mira',
    'saga-orange',
    'soho-dark',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'viva-dark'
]);

const legacyTreeDragContrastPalettes = new Set([
    'arya-purple',
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'fluent-light',
    'lara-dark-blue',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'luna-blue',
    'luna-pink',
    'md-dark-deeppurple',
    'mdc-dark-deeppurple',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-dark',
    'soho-light',
    'tailwind-light',
    'vela-blue',
    'vela-green',
    'vela-purple',
    'viva-light'
]);
const legacyTreeEmptyContrastPalettes = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);

function migrateLegacyTreeDragAndEmptyContrast(tokens, name, theme) {
    if (name === 'rhea') {
        const color = theme.get('.p-tree', 'color');
        const hoverColor = theme.get('.p-tree .p-tree-container .p-treenode .p-treenode-content.p-treenode-selectable:not(.p-highlight):hover', 'color');

        assert.ok(color && hoverColor, 'Missing legacy Rhea Tree foreground');
        set(tokens, 'components.tree.node.color', color);
        set(tokens, 'components.tree.node.focusColor', color);
        set(tokens, 'components.tree.node.hoverColor', hoverColor);
        // Keep v11's contrast-safe selected label when migrating the ordinary row color.
        set(tokens, 'components.tree.node.selectedColor', '{text.color}');
    }

    if (legacyTreeDragContrastPalettes.has(name)) {
        const selector = '.p-tree .p-tree-container .p-treenode .p-treenode-content.p-treenode-dragover';
        const foreground = theme.get(selector, 'color');
        const background = theme.get(selector, 'background-color', 'background');

        assert.ok(foreground && background, 'Missing legacy Tree drag target contrast for ' + name);
        set(tokens, 'components.tree.node.dragoverColor', foreground);
        set(tokens, 'components.tree.node.dragoverBackground', background);
    }

    if (legacyTreeEmptyContrastPalettes.has(name)) {
        const foreground = theme.get('.p-tree', 'color');

        assert.ok(foreground, 'Missing legacy Tree empty label color for ' + name);
        set(tokens, 'components.tree.emptyMessage.color', foreground);
    }
}

const legacyTreeSelectSelectedPalettes = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-light-amber',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-pink',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'md-dark-deeppurple',
    'md-dark-indigo',
    'mdc-dark-deeppurple',
    'mdc-dark-indigo',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'soho-dark',
    'soho-light'
]);
const legacyTreeSelectSelectedRestPalettes = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-light-amber',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt'
]);
const legacyTreeSelectFocusShadowPalettes = new Set([
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'lara-light-amber',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-pink',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'soho-dark',
    'soho-light'
]);
const legacyTreeSelectEmptyPalettes = new Set(['luna-amber', 'luna-blue', 'luna-green', 'luna-pink', 'mira', 'nova', 'nova-accent', 'nova-alt', 'soho-light', 'viva-light']);
const legacyTreeSelectFilledFocusPalettes = new Set([
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'mira',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-light'
]);
const legacyTreeSelectReadableSelection = {
    'bootstrap4-light-blue': '#141414',
    'md-dark-deeppurple': '#cf96d9',
    'mdc-dark-deeppurple': '#cf96d9',
    nano: '#303030',
    nova: '#080808',
    'nova-alt': '#080808',
    'soho-light': '#644ad6'
};

const legacyTreeSelectClearancePalettes = new Set([
    'arya-blue',
    'arya-green',
    'arya-orange',
    'arya-purple',
    'bootstrap4-dark-blue',
    'bootstrap4-dark-purple',
    'bootstrap4-light-blue',
    'bootstrap4-light-purple',
    'fluent-light',
    'lara-dark-amber',
    'lara-dark-blue',
    'lara-dark-cyan',
    'lara-dark-green',
    'lara-dark-indigo',
    'lara-dark-pink',
    'lara-dark-purple',
    'lara-dark-teal',
    'lara-light-amber',
    'lara-light-blue',
    'lara-light-cyan',
    'lara-light-green',
    'lara-light-indigo',
    'lara-light-pink',
    'lara-light-purple',
    'lara-light-teal',
    'luna-amber',
    'luna-blue',
    'luna-green',
    'luna-pink',
    'mdc-dark-deeppurple',
    'mdc-dark-indigo',
    'mdc-light-deeppurple',
    'mdc-light-indigo',
    'mira',
    'nano',
    'nova',
    'nova-accent',
    'nova-alt',
    'rhea',
    'saga-blue',
    'saga-green',
    'saga-orange',
    'saga-purple',
    'soho-dark',
    'soho-light',
    'tailwind-light',
    'vela-blue',
    'vela-green',
    'vela-orange',
    'vela-purple',
    'viva-dark',
    'viva-light'
]);

// Restore only named themes whose sorted header contrast regressed.
// Keep the published colors where readable; otherwise use the closest readable foreground.
const legacyTreeTableReadableSelection = Object.freeze({
    'bootstrap4-dark-blue': { selectedColor: 'rgb(141, 208, 255)' },
    'bootstrap4-dark-purple': { selectedHoverBackground: 'rgb(42, 50, 61)', selectedColor: 'rgb(194, 152, 216)' },
    'bootstrap4-light-blue': { selectedBackground: 'rgb(255, 255, 255)', selectedHoverBackground: 'rgb(255, 255, 255)', selectedColor: 'rgb(0, 114, 237)' },
    'bootstrap4-light-purple': { selectedColor: 'rgb(136, 60, 174)' },
    'lara-light-amber': { selectedHoverBackground: 'rgb(255, 251, 235)' },
    'lara-light-cyan': { selectedHoverBackground: 'rgb(236, 254, 255)' },
    'lara-light-green': { selectedHoverBackground: 'rgb(240, 253, 250)' },
    'luna-amber': { selectedBackground: 'rgb(255, 224, 130)', selectedHoverBackground: 'rgb(255, 224, 130)' },
    'luna-blue': { selectedBackground: 'rgb(129, 212, 250)', selectedHoverBackground: 'rgb(129, 212, 250)' },
    'luna-green': { selectedBackground: 'rgb(197, 225, 165)', selectedHoverBackground: 'rgb(197, 225, 165)' },
    'luna-pink': { selectedBackground: 'rgb(244, 143, 177)', selectedHoverBackground: 'rgb(244, 143, 177)' },
    nano: { selectedBackground: 'rgb(242, 244, 248)', selectedHoverBackground: 'rgb(242, 244, 248)', selectedColor: 'rgb(17, 114, 188)' },
    nova: { selectedBackground: 'rgb(0, 122, 217)', selectedHoverBackground: 'rgb(0, 122, 217)', selectedColor: 'rgb(8, 8, 8)' },
    'nova-accent': { selectedBackground: 'rgb(224, 35, 101)', selectedHoverBackground: 'rgb(224, 35, 101)' },
    'nova-alt': { selectedBackground: 'rgb(0, 122, 217)', selectedHoverBackground: 'rgb(0, 122, 217)', selectedColor: 'rgb(8, 8, 8)' },
    'soho-dark': { selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' }
});

function migrateLegacyTreeTableSelectionContrast(tokens, name) {
    for (const [state, color] of Object.entries(legacyTreeTableReadableSelection[name] ?? {})) {
        set(tokens, 'components.treetable.columnHeader.' + state, color);
    }
}

function migrateLegacyTreeSelectAppearance(tokens, name, theme) {
    if (legacyTreeSelectClearancePalettes.has(name)) {
        // Reserve the legacy extra inline-end space only when a clear icon is actually rendered.
        set(tokens, 'components.treeselect.label.clearance', '1rem');
    }

    if (legacyTreeSelectSelectedPalettes.has(name)) {
        const selector = '.p-tree .p-tree-container .p-treenode .p-treenode-content.p-highlight';
        const background = theme.get(selector, 'background-color', 'background');

        assert.ok(background, 'Missing legacy TreeSelect selection background for ' + name);

        // The published Tree selection was used inside TreeSelect before its appearance became component-owned.
        const node = 'components.treeselect.node.';
        const restoreRest = legacyTreeSelectSelectedRestPalettes.has(name);

        if (restoreRest) {
            set(tokens, node + 'selectedBackground', background);
        }

        set(tokens, node + 'selectedHoverBackground', background);
        set(tokens, node + 'selectedFocusBackground', background);

        const foreground = legacyTreeSelectReadableSelection[name];

        if (foreground && restoreRest) {
            set(tokens, node + 'selectedColor', foreground);
        } else if (foreground) {
            set(tokens, node + 'selectedHoverColor', foreground);
            set(tokens, node + 'selectedFocusColor', foreground);
        }

        if (legacyTreeSelectFocusShadowPalettes.has(name)) {
            const shadow = theme.get('.p-tree .p-tree-container .p-treenode:focus > .p-treenode-content', 'box-shadow');

            assert.ok(shadow && shadow !== 'none', 'Missing legacy TreeSelect row focus shadow for ' + name);
            set(tokens, node + 'legacyFocusShadow', shadow);
        }
    }

    if (legacyTreeSelectEmptyPalettes.has(name)) {
        // Empty markup is rendered by Tree; the old message inherited the tree's regular foreground.
        const color = theme.get('.p-tree', 'color');

        assert.ok(color, 'Missing legacy TreeSelect empty label color for ' + name);
        set(tokens, 'components.treeselect.emptyMessage.color', color);
    }

    if (legacyTreeSelectFilledFocusPalettes.has(name)) {
        const byVariant = theme.get('.p-treeselect.p-variant-filled:not(.p-disabled).p-focus', 'background-color', 'background');
        const byWrapper = theme.get('.p-input-filled .p-treeselect:not(.p-disabled).p-focus', 'background-color', 'background');

        assert.ok(byVariant && byVariant === byWrapper, 'Missing legacy TreeSelect filled focus background for ' + name);
        set(tokens, 'components.treeselect.root.filledFocusBackground', byVariant);
    }
}

// Restore only named themes whose selected page contrast regressed.
// Keep the published colors where readable; otherwise use the closest readable foreground.
const legacyPaginatorReadableSelection = Object.freeze({
    'bootstrap4-dark-blue': { selectedBackground: 'rgb(141, 208, 255)', selectedHoverBackground: 'rgb(141, 208, 255)' },
    'bootstrap4-dark-purple': { selectedBackground: 'rgb(194, 152, 216)', selectedHoverBackground: 'rgb(194, 152, 216)' },
    'bootstrap4-light-blue': { selectedColor: 'rgb(20, 20, 20)', selectedBackground: 'rgb(0, 123, 255)', selectedHoverColor: 'rgb(20, 20, 20)', selectedHoverBackground: 'rgb(0, 123, 255)' },
    'bootstrap4-light-purple': { selectedBackground: 'rgb(136, 60, 174)', selectedHoverBackground: 'rgb(136, 60, 174)' },
    'lara-light-amber': { selectedBackground: 'rgb(255, 251, 235)', selectedHoverBackground: 'rgb(255, 251, 235)' },
    'lara-light-cyan': { selectedHoverBackground: 'rgb(236, 254, 255)' },
    'lara-light-green': { selectedHoverBackground: 'rgb(240, 253, 250)' },
    'lara-light-pink': { selectedHoverBackground: 'rgb(253, 242, 248)' },
    'luna-amber': { selectedBackground: 'rgb(255, 224, 130)', selectedHoverBackground: 'rgb(255, 224, 130)' },
    'luna-blue': { selectedBackground: 'rgb(129, 212, 250)', selectedHoverBackground: 'rgb(129, 212, 250)' },
    'luna-green': { selectedBackground: 'rgb(197, 225, 165)', selectedHoverBackground: 'rgb(197, 225, 165)' },
    'luna-pink': { selectedBackground: 'rgb(244, 143, 177)', selectedHoverBackground: 'rgb(244, 143, 177)' },
    'md-dark-deeppurple': { selectedHoverColor: 'rgb(213, 163, 222)', selectedHoverBackground: 'rgba(206, 147, 216, 0.16)' },
    'mdc-dark-deeppurple': { selectedHoverColor: 'rgb(213, 163, 222)', selectedHoverBackground: 'rgba(206, 147, 216, 0.16)' },
    nano: { selectedColor: 'rgb(48, 48, 48)', selectedBackground: 'rgb(68, 161, 217)', selectedHoverColor: 'rgb(48, 48, 48)', selectedHoverBackground: 'rgb(68, 161, 217)' },
    nova: { selectedColor: 'rgb(8, 8, 8)', selectedBackground: 'rgb(0, 122, 217)', selectedHoverColor: 'rgb(8, 8, 8)', selectedHoverBackground: 'rgb(0, 122, 217)' },
    'nova-accent': { selectedBackground: 'rgb(224, 35, 101)', selectedHoverBackground: 'rgb(224, 35, 101)' },
    'nova-alt': { selectedColor: 'rgb(8, 8, 8)', selectedBackground: 'rgb(0, 122, 217)', selectedHoverColor: 'rgb(8, 8, 8)', selectedHoverBackground: 'rgb(0, 122, 217)' },
    'soho-dark': { selectedHoverColor: 'rgb(200, 185, 249)', selectedHoverBackground: 'rgba(177, 157, 247, 0.16)' },
    'soho-light': { selectedHoverColor: 'rgb(100, 74, 214)', selectedHoverBackground: 'rgb(226, 220, 252)' }
});

function migrateLegacyPaginatorSelectionContrast(tokens, name) {
    for (const [state, color] of Object.entries(legacyPaginatorReadableSelection[name] ?? {})) {
        set(tokens, 'components.paginator.pageButton.' + state, color);
    }
}

function migrateLegacyScrollTopActionFills(tokens, name, theme) {
    if (!legacyScrollTopHoverContrastRegressions.has(name)) {
        return;
    }

    const selector = '.p-scrolltop.p-link';
    const hover = getState(theme, selector, 'hover', 'background-color', 'background');
    assert.ok(hover, 'Missing legacy ScrollTop hover background for ' + name);
    set(tokens, 'components.scrolltop.root.hoverBackground', hover);

    if (name !== 'mira') {
        // Legacy Space activation used the base fill when no active rule existed.
        // Using that distinct fill also retains pointer-active feedback without changing the icon ink.
        const active = getState(theme, selector, 'active', 'background-color', 'background') ?? theme.get(selector, 'background-color', 'background');
        assert.ok(active, 'Missing legacy ScrollTop active or base background for ' + name);
        set(tokens, 'components.scrolltop.root.activeBackground', active);
    }
}

export async function generateLegacyPresets({ check = false } = {}) {
    const { legacyFlexAliases } = loadModule(path.join(modules, 'componentbase/appearance/LegacyFlexAliasesCss.js'));
    const readPalette = (name) => readFlexPalette(summarizeTheme(name, fs.readFileSync(path.join(source, name, 'theme.css'), 'utf8')), legacyFlexAliases);
    const auraPalettes = { light: readPalette('aura-light-emerald'), dark: readPalette('aura-dark-emerald') };
    const variants = names();
    const formatting = await resolveConfig(path.join(modules, 'themes/LegacyPresets.js'));
    const banner = '// Generated with scripts/generate-legacy-presets.mjs. Do not edit directly.\n';

    if (!check) {
        fs.mkdirSync(generated, { recursive: true });
    }

    const output = async (target, value) => {
        const source = await format(banner + value, { ...formatting, parser: 'babel' });

        if (check) {
            assert.equal(fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n'), source, path.relative(root, target));
        } else {
            fs.writeFileSync(target, source);
        }
    };

    const auraLegacyFlex = {};

    for (const [alias, keys] of legacyFlexAliases) {
        const token = keys.join('.');
        const light = auraPalettes.light[alias];
        const dark = auraPalettes.dark[alias];

        assert.ok(light && dark, 'Missing Aura compatibility token: ' + alias);
        if (light === dark) {
            set(auraLegacyFlex, token, light);
        } else {
            set(auraLegacyFlex, 'colorScheme.light.' + token, light);
            set(auraLegacyFlex, 'colorScheme.dark.' + token, dark);
        }
    }

    await output(path.join(modules, 'themes/AuraLegacyFlexTokens.js'), 'export const auraLegacyFlexTokens = ' + JSON.stringify(auraLegacyFlex) + ';');

    const mapping = collectAppearanceMappings();

    // Keep the readable v10.15.1 navigator state paint on the legacy presets
    // whose inherited Aura action colors regress below 3:1. Do not change
    // the default navigator, indicator styles or the actual Aura preset.
    const laraLightNavigator = ['#374151', '#f3f4f6'];
    const sagaNavigator = ['#495057', '#e9ecef'];
    const carouselLegacyNavigatorPaint = {
        'bootstrap4-light-blue': ['#495057', 'transparent'],
        'lara-light-amber': laraLightNavigator,
        'lara-light-blue': laraLightNavigator,
        'lara-light-cyan': laraLightNavigator,
        'lara-light-green': laraLightNavigator,
        'lara-light-pink': laraLightNavigator,
        'lara-light-teal': laraLightNavigator,
        mira: ['#4c566a', '#ffffff'],
        rhea: ['#666666', 'transparent'],
        'saga-blue': sagaNavigator,
        'saga-green': sagaNavigator,
        'saga-orange': sagaNavigator
    };

    for (const name of variants) {
        const css = fs.readFileSync(path.join(source, name, 'theme.css'), 'utf8');
        const theme = summarizeTheme(name, css);
        const tokens = {};

        mapExistingDeclarations(tokens, theme, mapping);
        // Legacy Sidebars were square unless their own authored rule specified a radius.
        set(tokens, 'components.sidebar.root.borderRadius', theme.get('.p-sidebar', 'border-radius') ?? '0');
        migrateSemantics(tokens, name, theme);
        migrateControls(tokens, theme, name);
        migrateInputGroupSpacing(tokens, theme, name);
        migrateDialog(tokens, theme);
        restoreLegacySidebarDefaults(tokens, theme);
        migrateInlineMessageBorders(tokens, theme);
        migrateLegacyBadgeContrast(tokens, name, theme.colorScheme);
        migrateLegacyPasswordInfoContrast(tokens, name);
        migrateLegacyBreadcrumbStates(tokens, name, theme);
        if (name === 'mira') {
            // The published ConfirmPopup icon inherited the popup text color.
            set(tokens, 'components.confirmpopup.icon.color', '{confirmpopup.content.color}');

            const ratingIconColor = theme.get('.p-rating .p-rating-item .p-rating-icon', 'color');

            assert.ok(ratingIconColor, 'Mira needs its original unselected Rating icon color');
            set(tokens, 'components.rating.icon.color', ratingIconColor);
        }
        migrateLegacyTreeDragAndEmptyContrast(tokens, name, theme);
        migrateLegacyTreeTableSelectionContrast(tokens, name);
        migrateLegacyTreeSelectAppearance(tokens, name, theme);
        migrateLegacyPaginatorSelectionContrast(tokens, name);
        migrateLegacyScrollTopActionFills(tokens, name, theme);
        migrateLegacyRadioCheckedIcon(tokens, name, theme);
        migrateLegacyInputSwitchStates(tokens, name, theme);
        migrateLegacyInputSwitchContrast(tokens, name, theme);
        migrateLegacyInputSwitchTravel(tokens, name);
        migrateLegacyTerminalContrast(tokens, name, theme);
        migrateLegacyPasswordMeterContrast(tokens, name, theme);
        migrateLegacyTimelineContrast(tokens, name);
        migrateLegacyChipsMinimumHeight(tokens, name, theme);
        migrateLegacyChipsPlaceholderContrast(tokens, name, theme);
        migrateLegacyMultiSelectRestHoverContrast(tokens, name, theme);
        migrateLegacyMultiSelectContrast(tokens, name, theme);
        migrateLegacyDropdownSelectedOptionContrast(tokens, name, theme);
        migrateLegacyChoiceInvalidShade(tokens, theme, name);
        migrateLegacyDropdownFrame(tokens, theme);
        migrateLegacyAutoCompleteFrame(tokens, theme, name);
        migrateLegacyCalendarInputFrame(tokens, theme, name);
        if (name === 'fluent-light') {
            // Its disabled control uses its own fill rather than dimming, but the list option still dims.
            const opacity = theme.get('.p-disabled', 'opacity');

            assert.ok(opacity, 'Missing legacy Fluent Dropdown disabled option opacity');
            set(tokens, 'components.dropdown.option.disabledOpacity', opacity);
        }

        migrateLegacyListBoxContrast(tokens, name, theme);
        if (colorPickerAlphaContrastRegressions.has(name)) {
            set(tokens, 'components.colorpicker.alpha.color', '#fff');
        }
        migrateLegacyToastClosePaint(tokens, name, theme);
        migrateLegacyMessagesClosePaint(tokens, name, theme);
        migrateLegacyCardSlots(tokens, name, theme);
        migrateLegacyFloatLabelColors(tokens, theme);
        // Legacy FloatLabelBase fixed the raised label at 12px, independent of the document root.
        set(tokens, 'components.floatlabel.label.activeFontSize', '12px');
        migrateLegacyCascadeSelectFrame(tokens, theme);
        migrateLegacyPickerFieldPaint(tokens, theme, name);
        migrateLegacyCascadeSelectContrast(tokens, name);

        if (name === 'fluent-light' || name === 'viva-light') {
            // The selected layout control retains the old SelectButton ink on hover; restore its matching fill.
            const hover = '.p-selectbutton .p-button.p-highlight:hover';
            const background = theme.get(hover, 'background-color', 'background');
            const borderColor = theme.get(hover, 'border-color');

            assert.ok(background && borderColor, 'Missing legacy DataView layout hover palette for ' + name);
            set(tokens, 'components.dataview.layoutButton.selectedHoverBackground', background);
            set(tokens, 'components.dataview.layoutButton.selectedHoverBorderColor', borderColor);
        }
        migrateLegacyMenubarActiveContrast(tokens, name);
        migrateLegacyPanelMenuActiveContrast(tokens, name);
        restoreLegacyPanelMenuHeaderSurfaces(tokens, name);
        migrateLegacyTieredMenuActiveContrast(tokens, name, theme);

        if (theme.colorScheme === 'dark') {
            // The preview and thumbnail are under dark overlays regardless of the semantic surface scale.
            const action = '.p-image-action.p-link';
            const color = theme.get(action, 'color');
            const indicatorColor = theme.get('.p-image-preview-indicator', 'color');

            assert.ok(color && indicatorColor, 'Missing legacy Image foreground for ' + name);
            set(tokens, 'components.image.indicator.color', indicatorColor);
            set(tokens, 'components.image.action.color', color);
            set(tokens, 'components.image.action.hoverColor', getState(theme, action, 'hover', 'color') ?? color);
            set(tokens, 'components.image.action.activeColor', getState(theme, action, 'active', 'color') ?? color);
            if (theme.colorSchemeValue === 'dark') {
                // Older fixed-dark themes display the native fallback text in white.
                set(tokens, 'components.image.mask.color', '#fff');
            } else if (name.startsWith('vela-') && theme.colorSchemeValue === 'light dark') {
                // Vela's legacy native fallback text follows the browser's selected scheme.
                set(tokens, 'components.image.mask.color', 'light-dark(#000, #fff)');
            }
        }

        const carouselNavigatorPaint = carouselLegacyNavigatorPaint[name];

        if (carouselNavigatorPaint) {
            const [color, background] = carouselNavigatorPaint;

            for (const state of ['hover', 'active']) {
                set(tokens, 'components.carousel.navigator.' + state + 'Color', color);
                set(tokens, 'components.carousel.navigator.' + state + 'Background', background);
            }
        }

        if (name === 'viva-light') {
            // Its lighter body text is readable on white, but not on the selected-row tint.
            set(tokens, 'components.picklist.item.selectedColor', '{surface.900}');
        }

        if (['luna-amber', 'luna-green', 'viva-light'].includes(name)) {
            // In these palettes the regular label falls below readable contrast on the selected focus tint.
            set(tokens, 'components.orderlist.item.selectedColor', '{surface.900}');
            set(tokens, 'components.tree.node.selectedColor', '{surface.900}');
        }

        if (/^mdc?-(?:light|dark)-/.test(name)) {
            const panelFocusFill = theme.get('.p-panel .p-panel-header-icon:focus', 'background-color', 'background');
            assert.ok(panelFocusFill, 'Missing legacy Panel focus background for ' + name);
            // Preserve Material's original focus fill without changing the existing override slot.
            set(tokens, 'components.panel.toggler.focusShadow', 'inset 0 0 0 999px ' + panelFocusFill);

            // These fixed palettes historically focused Slider handles with an accent halo.
            const sliderFocusShadow = theme.get('.p-slider .p-slider-handle:focus', 'box-shadow');
            assert.ok(sliderFocusShadow && sliderFocusShadow !== 'none', 'Missing legacy Slider focus shadow for ' + name);
            set(tokens, 'components.slider.handle.focusShadow', sliderFocusShadow);

            // These legacy presets disable the global focus ring. Keep an inset indicator on keyboard-focused accordion headings.
            set(tokens, 'components.accordion.header.focusShadow', 'inset 0 0 0 2px {accordion.header.color}');
            // Only focusable, actionable Avatars use this component-level ring.
            set(tokens, 'components.avatar.root.focusRing.width', '2px');
            set(tokens, 'components.avatar.root.focusRing.style', 'solid');
            set(tokens, 'components.avatar.root.focusRing.color', '{avatar.root.color}');
            set(tokens, 'components.avatar.root.focusRing.offset', '2px');

            // The tokenized zero-width Material ring suppresses the native outline on Knob's focusable SVG.
            set(tokens, 'components.knob.root.focusRing.width', '2px');
            set(tokens, 'components.knob.root.focusRing.style', 'solid');
            set(tokens, 'components.knob.root.focusRing.color', '{text.color}');
            set(tokens, 'components.knob.root.focusRing.offset', '2px');
        }

        if (/^mdc?-(?:light|dark)-(?:indigo|deeppurple)$/.test(name)) {
            // The historical Material TabMenu painted focus on selected tabs with a
            // tint. The consolidated active rule now owns the fill, so keep the focus
            // marker distinct and within the horizontally scrolling menu's clip.
            set(tokens, 'components.tabmenu.item.focusRing.width', '2px');
            set(tokens, 'components.tabmenu.item.focusRing.style', 'solid');
            set(tokens, 'components.tabmenu.item.focusRing.color', '{tabmenu.root.color}');
            set(tokens, 'components.tabmenu.item.focusRing.offset', '-3px');
        }

        // The single-layer classics use their row-selection accent for the drag target.
        const classicRowReorderColors = { nano: '#44a1d9', 'nova-accent': '#e02365', rhea: '#afd3c8' };
        if (classicRowReorderColors[name]) {
            set(tokens, 'components.datatable.reorderIndicator.rowColor', classicRowReorderColors[name]);
        }

        if (['lara-light-amber', 'lara-light-cyan', 'lara-light-green', 'lara-light-teal', 'saga-green'].includes(name)) {
            const customIconColor = theme.get('.p-checkbox .p-checkbox-box', 'color');
            assert.ok(customIconColor, 'Missing legacy box ink for custom selection icons in ' + name);
            set(tokens, 'components.multistatecheckbox.icon.customSelectedColor', customIconColor);
            set(tokens, 'components.tristatecheckbox.icon.customSelectedColor', customIconColor);
        }

        migrateToggleButtonSelection(tokens, name, theme);
        migrateSelectButtonSelection(tokens, name, theme);
        migrateMegaMenuLegacyActivePaint(tokens, name);
        migrateMenuPressedPaint(tokens, name);
        migrateSlideMenuActiveContrast(tokens, name);
        migrateLegacyDockIconContrast(tokens, name);
        migrateLegacyMobileNavContrast(tokens, name);
        // Classic CSS publishes preset values globally; legacy unstyled masks keep their original native backdrop.
        set(tokens, 'components.mobilenav.mask.unstyledBackground', 'rgba(0, 0, 0, 0.4)');
        migrateTabMenuTextPaint(tokens, name);
        migrateProgressBarCaption(tokens, name);
        migrateAccordionFocus(tokens, name, theme.colorScheme);

        // The fixed presets used state-specific header inks/fills that the common TabView defaults cannot infer.
        const tabViewHeaderPaint = {
            'arya-purple': { selectedBackground: '#1e1e1e' },
            'bootstrap4-light-blue': { selectedBackground: '#ffffff', selectedColor: '#495057' },
            mira: { background: '#ffffff', color: '#4c566a', selectedBackground: '#ffffff', selectedColor: '#4c566a' },
            nova: { background: '#f4f4f4', color: '#333333', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
            'nova-accent': { background: '#007ad9', color: '#ffffff', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
            'nova-alt': { background: '#333333', color: '#ffffff', selectedBackground: '#007ad9', selectedColor: '#ffffff' },
            rhea: { selectedBackground: '#afd3c8', selectedColor: '#385048' }
        };
        const legacyTabHeader = /^luna-(?:amber|blue|green|pink)$/.test(name) ? { background: '#191919', color: '#dedede' } : tabViewHeaderPaint[name];
        if (legacyTabHeader) {
            for (const [part, paint] of Object.entries(legacyTabHeader)) {
                set(tokens, 'components.tabview.header.' + part, paint);
            }
        }

        const dayHoverSelector = '.p-datepicker:not(.p-disabled) table td span:not(.p-highlight):not(.p-disabled):hover';
        const legacyTodaySelector = '.p-datepicker table td.p-datepicker-today > span';
        const selectedDayHoverSelector = '.p-datepicker table td > span.p-highlight:hover';
        const dayHoverColor = theme.get(dayHoverSelector, 'color');

        if (name === 'rhea') {
            // Rhea's date cells inherit their ink from its Calendar panel, not the page text.
            set(tokens, 'components.calendar.day.color', theme.get('.p-datepicker', 'color'));
        }

        set(tokens, 'components.calendar.day.hoverBackground', theme.get(dayHoverSelector, 'background', 'background-color'));
        set(tokens, 'components.calendar.day.hoverColor', dayHoverColor ?? '{calendar.day.color}');
        set(tokens, 'components.calendar.day.todayHoverColor', dayHoverColor ?? theme.get(legacyTodaySelector, 'color'));
        set(tokens, 'components.calendar.day.selectedHoverBackground', theme.get(selectedDayHoverSelector, 'background', 'background-color'));
        set(tokens, 'components.calendar.day.selectedHoverBorder', theme.get(selectedDayHoverSelector, 'border'));

        if (name === 'mira') {
            // Mira's later selected-today rule retains its fill even when the ordinary selected-day hover applies a border.
            set(tokens, 'components.calendar.day.todaySelectedHoverBackground', theme.get(legacyTodaySelector + '.p-highlight', 'background', 'background-color'));
        }

        if (theme.colorScheme === 'dark' || name === 'soho-light') {
            // Fixed presets keep their original current-date paint rather than Aura's neutral fill.
            const today = '.p-datepicker table td.p-datepicker-today > span';

            set(tokens, 'components.calendar.day.todayBackground', theme.get(today, 'background', 'background-color'));
            set(tokens, 'components.calendar.day.todayColor', theme.get(today, 'color'));
            set(tokens, 'components.calendar.day.todayShadow', theme.get(today, 'box-shadow'));
        }

        if (name === 'soho-light') {
            // The purple Calendar panel has its own white ink, distinct from Soho's usual dark body text.
            const panelColor = theme.get('.p-datepicker', 'color');
            const navigation = '.p-datepicker .p-datepicker-header .p-datepicker-prev';
            const footer = '.p-datepicker .p-datepicker-buttonbar .p-button';

            for (const token of ['day.color', 'day.otherMonthColor', 'month.color', 'year.color', 'timePicker.color']) {
                set(tokens, 'components.calendar.' + token, panelColor);
            }

            // The navigation and time buttons share these late overrides in the old Soho stylesheet.
            for (const [part, selector] of [
                ['navigationButton', navigation],
                ['buttonbar.button', footer]
            ]) {
                const hover = selector + ':enabled:hover';
                const token = 'components.calendar.' + part;

                set(tokens, token + '.color', theme.get(selector, 'color'));
                set(tokens, token + '.hoverColor', theme.get(hover, 'color'));
                set(tokens, token + '.hoverBackground', theme.get(hover, 'background-color', 'background'));
            }
        }

        // In the shipped classic themes, a held Calendar header arrow kept its hover paint.
        set(tokens, 'components.calendar.navigationButton.overlayActiveColor', '{calendar.navigationButton.hoverColor}');
        set(tokens, 'components.calendar.navigationButton.overlayActiveBackground', '{calendar.navigationButton.hoverBackground}');
        if (name === 'mira') {
            const arrow = '.p-datepicker .p-datepicker-header .p-datepicker-prev';

            set(tokens, 'components.calendar.navigationButton.overlayBorderWidth', getBorder(theme, arrow).borderWidth);
            set(tokens, 'components.calendar.navigationButton.overlayHoverBorderColor', getState(theme, arrow, 'hover', 'border-color'));
        }

        const calendarCompact = parseStyles(css, 'screen and (max-width: 769px)');
        for (const [part, element] of [
            ['Header', 'th'],
            ['Cell', 'td']
        ]) {
            const selector = '.p-datepicker table ' + element;
            const key = part[0].toLowerCase() + part.slice(1);
            const desktop = theme.get(selector, 'padding');
            const compact = resolveLegacyValue(calendarCompact.get(selector)?.get('padding')?.value, theme.variables);
            assert.ok(desktop && compact, 'Missing Calendar grid spacing for ' + name + ': ' + element);
            set(tokens, 'components.calendar.grid.' + key + 'Padding', desktop);
            set(tokens, 'components.calendar.grid.compact' + part + 'Padding', compact);
        }

        for (const [alias, keys] of legacyFlexAliases) {
            const value = theme.variable('--' + alias);

            const base = auraPalettes[theme.colorScheme]?.[alias] ?? (auraPalettes.light[alias] === auraPalettes.dark[alias] ? auraPalettes.light[alias] : undefined);

            if (value !== base) {
                set(tokens, 'extend.legacyFlex.' + keys.join('.'), value);
            }
        }

        migrateLegacyContextMenuExpandedContrast(tokens, name);
        migrateLegacyDataScrollerEmptyContrast(tokens, name);
        migrateLegacyStepperContrast(tokens, name);
        assert.ok(tokens.semantic.primary.color, 'The preset needs a primary color: ' + name);
        await output(path.join(generated, name + '.js'), 'const legacyPresetOverrides = ' + JSON.stringify({ colorScheme: theme.colorScheme, tokens }) + ';\n\nexport default legacyPresetOverrides;\n');
    }

    await output(path.join(modules, 'themes/LegacyPresetsNames.js'), 'export const legacyThemeNames = Object.freeze(' + JSON.stringify(variants) + ');\n');

    const imports = variants.map((name, index) => 'import theme' + index + " from './LegacyPresetsData/" + name + "';");
    const records = variants.map((name, index) => "'" + name + "': theme" + index);

    await output(
        path.join(modules, 'themes/LegacyPresets.js'),
        imports.join('\n') +
            "\nimport { createLegacyPresetFromOverrides } from './LegacyPresetsCore';\nexport { legacyThemeNames } from './LegacyPresetsNames';\n\n" +
            'const variants = {' +
            records.join(',') +
            '};\n\n' +
            'export const getLegacyPresetOverrides = (name) => {\n' +
            "    if (!Object.hasOwn(variants, name)) { throw new RangeError('Unknown Mantle legacy preset: ' + name); }\n" +
            '\n    return variants[name];\n' +
            '};\n\n' +
            'export const createLegacyPreset = (name) => createLegacyPresetFromOverrides(getLegacyPresetOverrides(name));\n'
    );

    return variants.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    const migrated = await generateLegacyPresets({ check: process.argv.includes('--check') });

    process.stdout.write('Verified ' + migrated + ' legacy theme presets.\n');
}
