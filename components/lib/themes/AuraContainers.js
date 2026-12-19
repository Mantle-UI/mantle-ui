const surfaceTokens = (overrides = {}) => ({
    background: '{surface.card}',
    borderColor: '{surface.border}',
    borderWidth: '1px',
    borderRadius: '{formField.borderRadius}',
    color: '{text.color}',
    ...overrides
});

export const auraContainerComponents = {
    accordion: {
        root: {
            background: '{surface.card}',
            borderColor: '{surface.border}',
            borderRadius: '{formField.borderRadius}',
            color: '{text.color}',
            gap: '0.25rem',
            disabledOpacity: '{disabledOpacity}',
            transitionDuration: '{transitionDuration}'
        },
        header: {
            background: '{accordion.root.background}',
            color: '{accordion.root.color}',
            borderColor: '{accordion.root.borderColor}',
            borderRadius: '{accordion.root.borderRadius}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 96%)',
            hoverColor: '{text.color}',
            activeBackground: '{accordion.root.background}',
            activeColor: '{accordion.header.color}',
            activeHoverBackground: 'color-mix(in srgb, {primary.color}, transparent 94%)',
            activeHoverColor: '{accordion.header.hoverColor}',
            padding: '1.25rem',
            gap: '0.5rem',
            fontWeight: '600',
            focusColor: '{focusRing.color}',
            focusShadow: '0 0 0 {focusRing.width} {accordion.header.focusColor}'
        },
        colorScheme: {
            light: {
                header: { focusColor: '{primary.600}' }
            }
        },
        icon: {
            color: '{text.mutedColor}',
            activeColor: '{accordion.header.activeColor}'
        },
        content: {
            background: '{accordion.root.background}',
            borderColor: '{accordion.root.borderColor}',
            borderRadius: '{accordion.root.borderRadius}',
            color: '{accordion.root.color}',
            padding: '1.25rem'
        }
    },
    card: {
        root: surfaceTokens({ shadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }),
        header: {
            background: '{card.root.background}',
            color: '{card.root.color}',
            borderRadius: '{card.root.borderRadius}'
        },
        body: {
            padding: '1.25rem'
        },
        title: {
            color: '{card.root.color}',
            fontSize: '1.5rem',
            fontWeight: '600',
            marginBottom: '0.5rem'
        },
        subtitle: {
            color: '{text.mutedColor}',
            fontSize: '1rem',
            fontWeight: '400',
            marginBottom: '0.5rem'
        },
        content: {
            color: '{card.root.color}',
            paddingY: '1.25rem'
        },
        footer: {
            color: '{card.root.color}',
            paddingTop: '1.25rem'
        }
    },
    divider: {
        root: {
            borderColor: '{surface.border}',
            borderWidth: '1px',
            horizontalMargin: '1rem 0',
            verticalMargin: '0 1rem'
        },
        content: {
            background: '{surface.card}',
            color: '{text.color}',
            horizontalPadding: '0 0.5rem',
            verticalPadding: '0.5rem 0'
        }
    },
    fieldset: {
        root: surfaceTokens({ padding: '0 1rem 1rem', transitionDuration: '{transitionDuration}' }),
        legend: {
            background: '{fieldset.root.background}',
            borderColor: '{fieldset.root.borderColor}',
            borderRadius: '{fieldset.root.borderRadius}',
            color: '{fieldset.root.color}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 96%)',
            hoverColor: '{text.color}',
            expandedBackground: '{fieldset.root.background}',
            expandedColor: '{fieldset.root.color}',
            padding: '0.75rem',
            gap: '0.5rem',
            fontWeight: '600',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        },
        icon: {
            color: '{text.mutedColor}',
            expandedColor: '{primary.color}'
        },
        content: {
            color: '{fieldset.root.color}',
            padding: '1rem 0 0'
        }
    },
    panel: {
        root: surfaceTokens(),
        header: {
            background: '{panel.root.background}',
            borderColor: '{panel.root.borderColor}',
            color: '{panel.root.color}',
            borderRadius: '{panel.root.borderRadius}',
            padding: '1.25rem',
            gap: '1rem'
        },
        title: {
            color: '{panel.header.color}',
            fontWeight: '600'
        },
        icons: {
            gap: '0.5rem'
        },
        toggler: {
            background: 'transparent',
            color: '{text.mutedColor}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
            hoverColor: '{text.color}',
            expandedColor: '{primary.color}',
            borderRadius: '50%',
            size: '2rem',
            disabledOpacity: '{disabledOpacity}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}',
            transitionDuration: '{transitionDuration}'
        },
        content: {
            background: '{panel.root.background}',
            color: '{panel.root.color}',
            padding: '1.25rem'
        },
        footer: {
            background: '{panel.root.background}',
            borderColor: '{panel.root.borderColor}',
            color: '{panel.root.color}',
            padding: '1.25rem'
        }
    },
    scrollpanel: {
        root: {
            background: '{surface.card}',
            color: '{text.color}',
            borderRadius: '{formField.borderRadius}'
        },
        wrapper: {
            borderRadius: '{scrollpanel.root.borderRadius}'
        },
        content: {
            color: '{scrollpanel.root.color}'
        },
        bar: {
            background: 'color-mix(in srgb, {text.color}, transparent 70%)',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 50%)',
            activeBackground: '{primary.color}',
            borderRadius: '{formField.borderRadius}',
            opacity: '0',
            hoverOpacity: '1',
            activeOpacity: '1',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}',
            transitionDuration: '{transitionDuration}'
        }
    },
    splitter: {
        root: surfaceTokens(),
        panel: {
            background: '{splitter.root.background}',
            color: '{splitter.root.color}'
        },
        gutter: {
            background: '{surface.ground}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
            activeBackground: 'color-mix(in srgb, {primary.color}, transparent 90%)',
            transitionDuration: '{transitionDuration}'
        },
        handle: {
            background: '{text.mutedColor}',
            hoverBackground: '{primary.color}',
            activeBackground: '{primary.hoverColor}',
            focusBackground: '{primary.color}',
            borderRadius: '{formField.borderRadius}',
            length: '24px',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        }
    },
    tabview: {
        root: {
            color: '{text.color}',
            borderRadius: '{formField.borderRadius}'
        },
        nav: {
            background: '{surface.card}',
            borderColor: '{surface.border}',
            borderWidth: '2px',
            padding: '0',
            gap: '0'
        },
        header: {
            background: 'transparent',
            borderColor: 'transparent',
            borderRadius: '{tabview.root.borderRadius}',
            color: '{text.mutedColor}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 96%)',
            hoverColor: '{text.color}',
            selectedBackground: 'transparent',
            selectedBorderColor: '{primary.color}',
            selectedColor: '{primary.color}',
            padding: '1.25rem',
            gap: '0.5rem',
            fontWeight: '600',
            disabledOpacity: '{disabledOpacity}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}',
            transitionDuration: '{transitionDuration}'
        },
        closeIcon: {
            color: '{text.mutedColor}',
            hoverColor: '{text.color}',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        },
        inkbar: {
            background: '{primary.color}',
            height: '2px',
            transitionDuration: '{transitionDuration}'
        },
        panels: {
            background: '{surface.card}',
            color: '{tabview.root.color}',
            borderRadius: '{tabview.root.borderRadius}',
            padding: '1.25rem'
        },
        navButton: {
            background: '{surface.card}',
            color: '{text.mutedColor}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
            hoverColor: '{primary.color}',
            width: '3rem',
            focusShadow: '0 0 0 {focusRing.width} {focusRing.color}'
        }
    },
    toolbar: {
        root: surfaceTokens({ padding: '1.25rem', gap: '0.5rem' }),
        start: { gap: '0.5rem' },
        center: { gap: '0.5rem' },
        end: { gap: '0.5rem' }
    }
};
