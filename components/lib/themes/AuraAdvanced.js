const focusRingTokens = () => ({
    width: '{focusRing.width}',
    style: '{focusRing.style}',
    color: '{focusRing.color}',
    offset: '{focusRing.offset}'
});

const actionTokens = (overrides = {}) => ({
    background: 'transparent',
    color: '{text.color}',
    hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 92%)',
    hoverColor: '{primary.color}',
    activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    activeColor: '{primary.color}',
    borderRadius: '{borderRadius.md}',
    size: '2rem',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens(),
    ...overrides
});

/** Advanced controls retain their value-driven dimensions, transforms and inline colors. */
export const auraAdvancedComponents = {
    metergroup: {
        root: { color: '{text.color}', gap: '1rem' },
        meterContainer: { background: '{surface.border}', borderRadius: '{borderRadius.md}', size: '0.5rem' },
        meter: { background: '{primary.color}' },
        labelList: { gap: '1rem' },
        label: { color: '{text.color}', gap: '0.5rem', lineHeight: '1.5rem' },
        labelMarker: { color: '{primary.color}', size: '0.5rem', borderRadius: '50%' },
        labelIcon: { color: '{primary.color}', size: '1rem' }
    },
    organizationchart: {
        root: { color: '{text.color}' },
        cell: { padding: '0 0.75rem' },
        node: {
            background: '{surface.card}',
            color: '{text.color}',
            borderColor: '{surface.border}',
            borderRadius: '{borderRadius.md}',
            padding: '1.25rem',
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 92%)',
            hoverColor: '{text.color}',
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
            selectedColor: '{primary.color}',
            selectedBorderColor: '{primary.color}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        connector: { color: '{surface.border}', width: '1px', height: '20px' },
        toggler: actionTokens({ background: 'inherit', color: 'inherit', borderRadius: '50%', size: '1.5rem' }),
        togglerIcon: { size: '1rem', color: 'inherit', selectedColor: '{primary.color}' }
    },
    scrolltop: {
        root: {
            ...actionTokens({
                background: '{primary.color}',
                color: '{primary.contrastColor}',
                hoverBackground: '{primary.hoverColor}',
                hoverColor: '{primary.contrastColor}',
                activeBackground: '{primary.activeColor}',
                activeColor: '{primary.contrastColor}',
                borderRadius: '50%',
                size: '3rem'
            }),
            shadow: '0 2px 12px rgba(15, 23, 42, 0.2)',
            bottom: '20px',
            right: '20px',
            motionDuration: '0.15s',
            disabledOpacity: '{disabledOpacity}'
        },
        icon: { color: 'inherit', size: '1.5rem' }
    },
    speeddial: {
        root: { gap: '0.5rem', disabledOpacity: '{disabledOpacity}' },
        button: {
            ...actionTokens({
                background: '{button.root.background}',
                color: '{button.root.color}',
                hoverBackground: '{button.root.hoverBackground}',
                hoverColor: '{button.root.color}',
                activeBackground: '{button.root.activeBackground}',
                activeColor: '{button.root.color}',
                borderRadius: '50%',
                size: '4rem'
            }),
            openedBackground: '{primary.activeColor}',
            openedColor: '{primary.contrastColor}',
            iconSize: '1.5rem'
        },
        menu: { gap: '0.5rem' },
        item: { transformDuration: '200ms', opacityDuration: '0.8s' },
        action: {
            ...actionTokens({
                background: '{surface.700}',
                color: '{surface.0}',
                hoverBackground: '{primary.hoverColor}',
                hoverColor: '{primary.contrastColor}',
                activeBackground: '{primary.activeColor}',
                activeColor: '{primary.contrastColor}',
                borderRadius: '50%',
                size: '3rem'
            }),
            focusBackground: '{primary.color}',
            focusColor: '{primary.contrastColor}',
            disabledOpacity: '{disabledOpacity}'
        },
        actionIcon: { color: 'inherit', size: '1.25rem' },
        mask: { background: 'rgba(0, 0, 0, 0.4)', borderRadius: '{borderRadius.md}' }
    },
    stepper: {
        root: { color: '{text.color}' },
        nav: { padding: '0', gap: '0' },
        header: { padding: '0.5rem', disabledOpacity: '{disabledOpacity}' },
        action: {
            background: 'transparent',
            color: '{text.color}',
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 92%)',
            hoverColor: '{primary.color}',
            borderRadius: '{borderRadius.md}',
            padding: '0.25rem',
            gap: '0.5rem',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        number: {
            background: '{surface.card}',
            color: '{text.mutedColor}',
            borderColor: '{surface.border}',
            borderWidth: '2px',
            borderRadius: '50%',
            size: '2rem',
            fontSize: '1rem',
            fontWeight: '600',
            activeBackground: '{primary.color}',
            activeColor: '{primary.contrastColor}',
            activeBorderColor: '{primary.color}',
            completedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
            completedColor: '{primary.color}',
            completedBorderColor: '{primary.color}'
        },
        title: { color: '{text.mutedColor}', hoverColor: '{primary.color}', activeColor: '{text.color}', completedColor: '{primary.color}', fontWeight: '600', fontSize: '1rem' },
        separator: { color: '{surface.border}', completedColor: '{primary.color}', size: '2px', horizontalMargin: '1rem', verticalMargin: 'calc({stepper.header.padding} + {stepper.action.padding} + {stepper.number.size} / 2)' },
        panels: { background: '{surface.card}', color: '{text.color}', borderRadius: '{borderRadius.md}', padding: '1.25rem' },
        content: { background: '{surface.card}', color: '{text.color}', padding: '0', verticalPadding: '0 0 1.25rem 1rem', lastVerticalPadding: '0 0 1.25rem calc({stepper.separator.verticalMargin} + 1rem)' },
        start: { color: '{text.color}', padding: '0.5rem 0' },
        end: { color: '{text.color}', padding: '0.5rem 0' }
    }
};
