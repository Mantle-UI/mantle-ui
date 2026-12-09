// The legacy form DOM shares InputText internally, but each control exposes its
// own tokens so a component override does not change unrelated native inputs.
const fieldTokens = (overrides = {}) => ({
    background: '{formField.background}',
    borderColor: '{formField.borderColor}',
    borderWidth: '{formField.borderWidth}',
    borderStyle: '{formField.borderStyle}',
    borderRadius: '{formField.borderRadius}',
    color: '{formField.color}',
    paddingX: '{formField.paddingX}',
    paddingY: '{formField.paddingY}',
    hoverBorderColor: '{formField.hoverBorderColor}',
    focusBorderColor: '{formField.focusBorderColor}',
    placeholderColor: '{formField.placeholderColor}',
    placeholderOpacity: '{formField.placeholderOpacity}',
    filledBackground: '{formField.filledBackground}',
    invalidBorderColor: '{red.500}',
    disabledOpacity: '{disabledOpacity}',
    focusShadow: '0 0 0 {focusRing.width} {formField.focusBorderColor}',
    transitionDuration: '{formField.transitionDuration}',
    ...overrides
});

const panelTokens = (overrides = {}) => ({
    background: '{overlay.background}',
    borderColor: '{overlay.borderColor}',
    color: '{overlay.color}',
    borderRadius: '{formField.borderRadius}',
    shadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
    padding: '0.25rem',
    ...overrides
});

const optionTokens = () => ({
    background: 'transparent',
    color: '{overlay.color}',
    hoverBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
    focusBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
    selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    selectedColor: '{overlay.color}',
    selectedFocusBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    borderRadius: '{borderRadius.sm}',
    paddingX: '{formField.paddingX}',
    paddingY: '{formField.paddingY}',
    disabledOpacity: '{disabledOpacity}'
});

const tokenTokens = () => ({
    background: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    color: '{formField.color}',
    hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    focusBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    borderRadius: '{formField.borderRadius}',
    paddingX: '0.5rem',
    paddingY: '0.25rem',
    gap: '0.5rem',
    focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
});

const buttonTokens = () => ({
    background: '{primary.color}',
    hoverBackground: '{primary.hoverColor}',
    activeBackground: '{primary.activeColor}',
    borderColor: '{primary.color}',
    hoverBorderColor: '{primary.hoverColor}',
    activeBorderColor: '{primary.activeColor}',
    color: '{primary.contrastColor}',
    borderRadius: '{formField.borderRadius}',
    width: '3rem',
    padding: '0.75rem',
    disabledOpacity: '1',
    focusShadow: '0 0 0 {focusRing.width} {focusRing.color}',
    transitionDuration: '{transitionDuration}'
});

export const auraFormComponents = {
    inputgroup: {
        addon: {
            background: '{selectionSurface.filled}',
            color: '{formField.color}',
            borderColor: '{formField.borderColor}',
            minWidth: '3rem',
            paddingX: '{formField.paddingX}',
            paddingY: '{formField.paddingY}'
        }
    },
    inputtext: {
        root: fieldTokens({ disabledBackground: 'initial', disabledBorderColor: 'initial', disabledColor: 'initial', filledFocusBackground: 'initial', invalidFocusShadow: 'initial' }),
        small: { fontSize: 'initial', paddingX: 'initial', paddingY: 'initial' },
        large: { fontSize: 'initial', paddingX: 'initial', paddingY: 'initial' }
    },
    inputmask: {
        root: fieldTokens({ filledFocusBackground: 'initial' })
    },
    inputnumber: {
        root: {
            disabledOpacity: '{disabledOpacity}',
            invalidBorderColor: '{inputnumber.input.invalidBorderColor}'
        },
        input: fieldTokens({ disabledOpacity: '1', filledFocusBackground: 'initial', invalidFocusShadow: 'initial' }),
        button: buttonTokens()
    },
    inputtextarea: {
        root: fieldTokens({ invalidFocusShadow: 'initial' })
    },
    inputotp: {
        root: {
            gap: '0.5rem',
            disabledOpacity: '{disabledOpacity}'
        },
        input: fieldTokens({ disabledOpacity: '1', width: '2.5rem', paddingX: '0.5rem' })
    },
    password: {
        root: {
            disabledOpacity: '{disabledOpacity}'
        },
        input: fieldTokens({ disabledOpacity: '1', iconPadding: '2.5rem' }),
        icon: {
            color: '{text.mutedColor}',
            hoverColor: '{text.color}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        },
        panel: panelTokens({ padding: '1rem' }),
        meter: {
            background: '{formField.filledBackground}',
            borderRadius: '{borderRadius.sm}',
            height: '10px',
            marginBottom: '0.5rem',
            transitionDuration: '1s',
            weakBackground: '{red.500}',
            mediumBackground: '{orange.500}',
            strongBackground: '{primary.color}'
        },
        info: {
            color: '{text.mutedColor}',
            weakColor: '{red.500}',
            mediumColor: '{orange.500}',
            strongColor: '{primary.color}'
        }
    },
    autocomplete: {
        root: {
            invalidBorderColor: '{red.500}',
            disabledOpacity: '{disabledOpacity}',
            joinedBorderWidth: 'initial',
            joinedFocusShadow: 'initial'
        },
        input: fieldTokens({
            disabledOpacity: '1',
            invalidBorderColor: '{autocomplete.root.invalidBorderColor}',
            invalidFocusShadow: 'initial',
            joinedBorderWidth: '0',
            joinedFocusShadow: 'none',
            joinedInvalidFocusShadow: 'none'
        }),
        multipleContainer: fieldTokens({ disabledOpacity: '1', paddingY: '0.375rem', invalidBorderColor: '{autocomplete.root.invalidBorderColor}', gap: '0.25rem' }),
        multipleInput: {
            background: 'transparent',
            color: '{autocomplete.multipleContainer.color}',
            placeholderColor: '{autocomplete.multipleContainer.placeholderColor}'
        },
        dropdown: { ...buttonTokens(), joinedBorderWidth: '0px' },
        token: tokenTokens(),
        tokenIcon: {
            color: '{autocomplete.token.color}',
            hoverColor: '{primary.color}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        },
        loader: {
            color: '{text.mutedColor}'
        },
        panel: panelTokens(),
        option: {
            ...optionTokens(),
            groupBackground: 'color-mix(in srgb, {overlay.color}, transparent 90%)',
            groupColor: '{overlay.color}'
        },
        footer: {
            borderColor: '{overlay.borderColor}',
            color: '{text.mutedColor}',
            padding: '0.75rem'
        }
    },
    chips: {
        root: {
            disabledOpacity: '{disabledOpacity}',
            invalidBorderColor: '{chips.multipleContainer.invalidBorderColor}'
        },
        multipleContainer: fieldTokens({ disabledOpacity: '1', paddingY: '0.375rem', gap: '0.25rem', minHeight: 'calc(37rem / 14 + 2px)' }),
        input: {
            background: 'transparent',
            color: '{chips.multipleContainer.color}',
            placeholderColor: '{chips.multipleContainer.placeholderColor}'
        },
        token: tokenTokens(),
        tokenIcon: {
            color: '{chips.token.color}',
            hoverColor: '{primary.color}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        }
    },
    mention: {
        root: {
            disabledOpacity: '{disabledOpacity}',
            invalidBorderColor: '{red.500}'
        },
        input: fieldTokens({ disabledOpacity: '1', invalidBorderColor: '{mention.root.invalidBorderColor}' }),
        panel: panelTokens(),
        option: optionTokens()
    }
};

// Invalid state overrides local primary focus tokens only on the affected field.
// Repeated state selectors outrank instance declarations without !important.
