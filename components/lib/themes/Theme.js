import { createRuntimeAppearance } from './RuntimeAppearance';
import { createComponentThemeCss, createPresetCssWithStyles, definePreset as mergePreset, getPresetStyles, withPresetStyles } from '../themeinternals/themeinternals';
import { installThemeCompiler, notifyThemeSubscribers, setActiveTheme, Theme } from '../themebridge/themebridge';

export { $dt, createComponentThemeCss, createThemeCss, resolvePreset } from '../themeinternals/themeinternals';
export { Theme } from '../themebridge/themebridge';

installThemeCompiler({
    createComponentCss: createComponentThemeCss,
    createProviderCss: (preset, options) => createPresetCssWithStyles(preset, options, getPresetStyles(preset) || createRuntimeAppearance)
});

const defaultStyleId = 'mantle-theme';

/** Keep the standard appearance available synchronously for users of definePreset. */
export const definePreset = (basePreset, overrides) => {
    const preset = mergePreset(basePreset, overrides);

    return preset && typeof preset === 'object' ? withPresetStyles(preset, createRuntimeAppearance) : preset;
};

const getStyleContainer = (styleContainer, document) => styleContainer || document.head;

const getThemeStyleElement = (styleContainer, styleId) => {
    if (!styleContainer || typeof styleContainer.querySelector !== 'function') {
        return undefined;
    }

    return Array.from(styleContainer.querySelectorAll('style[data-mantle-theme]')).find((styleElement) => styleElement.getAttribute('data-mantle-theme') === styleId);
};

/** Produces light and dark CSS, including the default Mantle component styles. */
export const createPresetCss = (preset, options) => createPresetCssWithStyles(preset, options, createRuntimeAppearance);

/**
 * Applies a preset to a document. This is the imperative equivalent of
 * configuring MantleProvider with a theme preset.
 */
export const applyPreset = (preset, options = {}) => {
    setActiveTheme(preset, { ...options });

    if (typeof document !== 'undefined') {
        const styleContainer = getStyleContainer(Theme.options.styleContainer, document);
        const styleId = Theme.options.styleId || defaultStyleId;
        const styleElement = getThemeStyleElement(styleContainer, styleId) || document.createElement('style');

        styleElement.id = styleId;
        styleElement.setAttribute('data-mantle-theme', styleId);

        if (Theme.options.nonce) {
            styleElement.setAttribute('nonce', Theme.options.nonce);
        } else {
            styleElement.removeAttribute('nonce');
        }

        styleElement.textContent = createPresetCss(Theme.preset, {
            ...Theme.options,
            componentRoots: true,
            colorSchemeAttribute: true,
            schemeOwnerSelector: ':not([data-mantle-theme-scope])'
        });

        if (!styleElement.isConnected) {
            styleContainer.appendChild(styleElement);
        }
    }

    notifyThemeSubscribers();

    return Theme.preset;
};

export const usePreset = (preset, options = {}) => applyPreset(preset, options);

/**
 * Removes CSS generated for a preset. This is useful for isolated React roots
 * and shadow DOM hosts; the global imperative preset state is left untouched.
 */
export const removePreset = (options = {}) => {
    if (typeof document === 'undefined') {
        return;
    }

    const styleElement = getThemeStyleElement(getStyleContainer(options.styleContainer, document), options.styleId || defaultStyleId);

    styleElement?.parentNode?.removeChild(styleElement);

    if ((Theme.options.styleId || defaultStyleId) === (options.styleId || defaultStyleId) && Theme.options.styleContainer === options.styleContainer) {
        setActiveTheme(undefined, {});
        notifyThemeSubscribers();
    }
};

export const updatePreset = (overrides) => {
    if (!Theme.preset) {
        throw new Error('A theme preset must be applied before it can be updated.');
    }

    return applyPreset(definePreset(Theme.preset, overrides), Theme.options);
};

export const updatePrimaryPalette = (palette) => updatePreset({ semantic: { primary: palette } });

export const updateSurfacePalette = (palette, colorScheme = 'light') => updatePreset({ semantic: { colorScheme: { [colorScheme]: { surface: palette } } } });
