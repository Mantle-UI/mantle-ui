const field = () => ({
    background: '{formField.background}',
    filledBackground: '{formField.filledBackground}',
    color: '{formField.color}',
    placeholderColor: '{formField.placeholderColor}',
    borderColor: '{formField.borderColor}',
    hoverBorderColor: '{formField.hoverBorderColor}',
    focusBorderColor: '{formField.focusBorderColor}',
    invalidBorderColor: '{red.500}',
    borderRadius: '{formField.borderRadius}',
    paddingX: '{formField.paddingX}',
    paddingY: '{formField.paddingY}',
    disabledOpacity: '{disabledOpacity}'
});

const panel = () => ({ background: '{overlay.background}', color: '{overlay.color}', borderColor: '{overlay.borderColor}', borderRadius: '{borderRadius.md}', padding: '0.75rem', shadow: '{overlay.root.shadow}' });
const action = () => ({
    color: '{text.mutedColor}',
    hoverColor: '{text.color}',
    hoverBackground: '{selectionSurface.hover}',
    activeColor: '{text.color}',
    activeBackground: '{selectionSurface.active}',
    size: '2rem',
    borderRadius: '{borderRadius.md}',
    focusColor: '{focusRing.color}',
    disabledOpacity: '{disabledOpacity}'
});

export const auraSpecialFormComponents = {
    button: {
        root: {
            fontSize: '1rem',
            fontWeight: '600',
            gap: '0.5rem',
            disabledOpacity: '{disabledOpacity}',
            borderWidth: '{border.width}',
            borderStyle: '{border.style}',
            borderColor: '{button.root.background}',
            hoverColor: '{button.root.color}',
            focusColor: '{focusRing.color}',
            focusWidth: '{focusRing.width}',
            focusStyle: '{focusRing.style}',
            focusOffset: '{focusRing.offset}',
            focusOutline: 'initial',
            focusShadow: 'initial',
            focusBackground: 'initial',
            focusTextColor: 'initial',
            focusBorderColor: 'initial'
        },
        label: { fontWeight: '{button.root.fontWeight}' },
        icon: { size: '1rem' },
        small: { fontSize: '0.875rem', paddingX: '1rem', paddingY: '0.625rem' },
        large: { fontSize: '1.25rem', paddingX: '1.5rem', paddingY: '0.875rem' }
    },
    splitbutton: {
        root: { borderRadius: '{button.root.borderRadius}', disabledOpacity: '{disabledOpacity}' },
        button: { background: '{button.root.background}', color: '{button.root.color}', hoverBackground: '{button.root.hoverBackground}', activeBackground: '{button.root.activeBackground}', activeColor: 'initial' },
        menuButton: { width: '3rem' },
        panel: panel()
    },
    floatlabel: {
        label: {
            color: '{text.mutedColor}',
            activeColor: '{primary.color}',
            activeTextareaColor: 'initial',
            invalidColor: '{red.500}',
            invalidFocusColor: 'initial',
            offsetX: '{formField.paddingX}',
            activeTop: '-0.75rem',
            activeFontSize: '0.75rem',
            transitionDuration: '{transitionDuration}'
        }
    },
    iconfield: { root: { iconOffset: '{formField.paddingX}', inputPadding: '2.75rem' } },
    inputicon: { root: { color: '{text.mutedColor}', size: '1rem' } },
    calendar: {
        input: {
            ...field(),
            focusShadow: '0 0 0 {focusRing.width} {calendar.input.focusBorderColor}',
            restShadow: 'none',
            openFocusShadow: '{calendar.input.focusShadow}',
            openFocusBorderColor: '{calendar.input.focusBorderColor}',
            focusHoverBorderColor: 'initial',
            borderWidth: 'initial',
            openFocusHoverBorderColor: 'initial',
            invalidOpenFocusBorderColor: 'initial',
            invalidOpenFocusShadow: 'initial',
            invalidFocusShadow: 'initial',
            joinedFrameWidth: 'initial',
            joinedFrameFocusShadow: 'initial',
            joinedFrameOpenFocusBorderColor: 'initial',
            joinedFrameOpenFocusShadow: 'initial',
            joinedFrameOpenFocusHoverBorderColor: 'initial',
            joinedFrameInvalidFocusShadow: 'initial',
            joinedFrameInvalidOpenFocusShadow: 'initial',
            joinedBorderWidth: 'initial',
            joinedFocusShadow: 'initial',
            joinedInvalidFocusBorderColor: 'initial',
            joinedInvalidFocusShadow: 'initial',
            joinedOpenFocusShadow: 'initial',
            joinedInvalidOpenFocusShadow: 'initial',
            transitionDuration: '{formField.transitionDuration}'
        },
        panel: panel(),
        header: { background: '{overlay.background}', color: '{text.color}', borderColor: '{surface.border}', padding: '0.5rem', fontWeight: '600' },
        grid: { headerPadding: '0.5rem', cellPadding: '0.5rem', compactHeaderPadding: '0', compactCellPadding: '0' },
        navigationButton: { ...action(), overlayActiveColor: 'initial', overlayActiveBackground: 'initial', overlayBorderWidth: '0px', overlayHoverBorderColor: 'transparent' },
        dropdown: {
            joinedBorderWidth: 'initial',
            background: '{primary.color}',
            color: '{primary.contrastColor}',
            hoverBackground: '{primary.hoverColor}',
            width: '3rem'
        },
        day: {
            color: '{text.color}',
            hoverBackground: '{selectionSurface.hover}',
            hoverColor: '{text.color}',
            selectedBackground: '{primary.color}',
            selectedColor: '{primary.950}',
            selectedHoverBackground: 'initial',
            selectedHoverBorder: 'initial',
            todaySelectedHoverBackground: 'initial',
            todayBackground: '{selectionSurface.active}',
            todayColor: '{text.color}',
            todayHoverColor: 'initial',
            todayShadow: 'none',
            otherMonthColor: '{text.mutedColor}',
            size: '2.5rem',
            borderRadius: '50%',
            focusColor: '{focusRing.color}',
            disabledOpacity: '{disabledOpacity}'
        },
        month: { color: '{text.color}', hoverBackground: '{selectionSurface.hover}', selectedBackground: '{primary.color}', selectedColor: '{primary.950}', padding: '0.5rem', borderRadius: '{borderRadius.md}' },
        year: { color: '{text.color}', hoverBackground: '{selectionSurface.hover}', selectedBackground: '{primary.color}', selectedColor: '{primary.950}', padding: '0.5rem', borderRadius: '{borderRadius.md}' },
        timePicker: { color: '{text.color}', borderColor: '{surface.border}', padding: '0.5rem', gap: '0.5rem', fontSize: '1.125rem' },
        buttonbar: {
            borderColor: '{surface.border}',
            padding: '0.75rem 0 0',
            gap: '0.5rem',
            button: {
                background: 'transparent',
                color: '{text.color}',
                hoverBackground: '{selectionSurface.hover}',
                hoverColor: '{text.color}',
                activeBackground: '{selectionSurface.active}',
                activeColor: '{text.color}',
                disabledOpacity: '{disabledOpacity}'
            }
        },
        mask: { background: 'rgba(0, 0, 0, 0.4)' },
        colorScheme: {
            dark: {
                navigationButton: { hoverBackground: '{surface.800}', activeBackground: '{surface.700}' },
                day: { hoverBackground: '{surface.800}', todayBackground: '{surface.700}' },
                month: { hoverBackground: '{surface.800}' },
                year: { hoverBackground: '{surface.800}' },
                buttonbar: { button: { hoverBackground: '{surface.800}', activeBackground: '{surface.700}' } }
            }
        }
    },
    colorpicker: {
        root: { disabledOpacity: '{disabledOpacity}' },
        preview: { width: '2rem', height: '2rem', borderColor: '{formField.borderColor}', hoverBorderColor: '{formField.hoverBorderColor}', focusBorderColor: '{formField.focusBorderColor}', borderRadius: '{formField.borderRadius}' },
        panel: panel(),
        content: { gap: '0.5rem' },
        alpha: {
            color: '{colorpicker.panel.color}',
            gap: '8px',
            swatchSize: '24px',
            sliderHeight: '1rem',
            checkerDark: '#ddd',
            checkerLight: '#fff',
            checkerSize: '8px',
            trackHeight: '0.75rem',
            trackRadius: '1rem',
            trackShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.35)',
            thumbSize: '1rem',
            thumbColor: '#323232',
            thumbBorderColor: '#fff',
            thumbShadow: '0 0 0 1px #000'
        },
        selector: { width: '150px', height: '150px' },
        hue: { width: '17px', height: '150px' },
        handle: { borderColor: '#ffffff', shadow: '0 1px 3px rgba(0, 0, 0, 0.5)' }
    },
    fileupload: {
        root: { borderRadius: '{borderRadius.md}', disabledOpacity: '{disabledOpacity}' },
        buttonbar: { background: '{selectionSurface.subtle}', color: '{text.color}', borderColor: '{surface.border}', padding: '1rem', gap: '0.5rem' },
        content: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}', padding: '1rem', highlightBackground: '{selectionSurface.hover}', highlightBorderColor: '{primary.color}' },
        file: { color: '{text.color}', borderColor: '{surface.border}', padding: '0.75rem', gap: '1rem' },
        button: { background: '{button.root.background}', color: '{button.root.color}', hoverBackground: '{button.root.hoverBackground}', borderRadius: '{button.root.borderRadius}', focusColor: '{focusRing.color}', padding: '0.75rem 1rem' }
    },
    editor: {
        root: { borderColor: '{formField.borderColor}', borderRadius: '{formField.borderRadius}', focusBorderColor: '{formField.focusBorderColor}', invalidBorderColor: '{red.500}', disabledOpacity: '{disabledOpacity}' },
        toolbar: { background: '{selectionSurface.subtle}', color: '{text.color}', borderColor: '{surface.border}', padding: '0.5rem' },
        content: { background: '{formField.background}', color: '{formField.color}', padding: '0.75rem', placeholderColor: '{formField.placeholderColor}', fontFamily: 'inherit', fontSize: '1rem' },
        tool: { color: '{text.mutedColor}', hoverColor: '{primary.color}', activeColor: '{primary.color}', hoverBackground: '{selectionSurface.hover}' },
        picker: {
            background: '{overlay.background}',
            color: '{overlay.color}',
            borderColor: '{overlay.borderColor}',
            borderRadius: '{borderRadius.md}',
            shadow: '{overlay.root.shadow}',
            hoverBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
            hoverColor: '{overlay.color}',
            selectedBackground: 'color-mix(in srgb, {overlay.color}, transparent 88%)',
            selectedColor: '{overlay.color}'
        },
        tooltip: { background: '{overlay.background}', color: '{overlay.color}', borderColor: '{overlay.borderColor}', borderRadius: '{borderRadius.md}' }
    }
};
