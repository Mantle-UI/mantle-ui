const focusRingTokens = () => ({
    width: '{focusRing.width}',
    style: '{focusRing.style}',
    color: '{focusRing.color}',
    offset: '{focusRing.offset}'
});

const filledSeverityTokens = () => ({
    success: { background: '{green.500}', color: '{green.950}' },
    info: { background: '{sky.500}', color: '{sky.950}' },
    warning: { background: '{orange.500}', color: '{orange.950}' },
    danger: { background: '{red.500}', color: '{red.950}' },
    secondary: { background: '{selectionSurface.hover}', color: '{text.color}' },
    contrast: { background: '{text.color}', color: '{surface.overlay}' }
});

const noticeSeverityTokens = () => ({
    success: {
        background: 'color-mix(in srgb, {green.500} 12%, {surface.overlay})',
        borderColor: '{green.500}',
        color: '{green.700}',
        colorScheme: { dark: { color: '{green.500}' } }
    },
    info: {
        background: 'color-mix(in srgb, {sky.500} 12%, {surface.overlay})',
        borderColor: '{sky.500}',
        color: '{sky.700}',
        colorScheme: { dark: { color: '{sky.500}' } }
    },
    warn: {
        background: 'color-mix(in srgb, {orange.500} 12%, {surface.overlay})',
        borderColor: '{orange.500}',
        color: '{orange.700}',
        colorScheme: { dark: { color: '{orange.500}' } }
    },
    error: {
        background: 'color-mix(in srgb, {red.500} 12%, {surface.overlay})',
        borderColor: '{red.500}',
        color: '{red.700}',
        colorScheme: { dark: { color: '{red.500}' } }
    },
    secondary: { background: '{selectionSurface.hover}', borderColor: '{surface.300}', color: '{text.color}' },
    contrast: { background: '{text.color}', borderColor: '{text.color}', color: '{surface.overlay}' }
});

const closeButtonTokens = () => ({
    background: 'transparent',
    color: 'inherit',
    hoverBackground: 'color-mix(in srgb, currentColor 10%, transparent)',
    hoverColor: 'inherit',
    activeBackground: 'color-mix(in srgb, currentColor 16%, transparent)',
    activeColor: 'inherit',
    size: '2rem',
    borderRadius: '50%',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens()
});

const noticeSeverityFeedbackTokens = () => Object.fromEntries(Object.entries(noticeSeverityTokens()).map(([severity, colors]) => [severity, { ...colors, closeButton: { hoverBackground: 'initial', activeBackground: 'initial' } }]));

/** Feedback skins use the severity names exposed by each component's API. */
export const auraFeedbackComponents = {
    badge: {
        root: { background: '{primary.color}', color: '{selectionSurface.onAccent}', borderRadius: '{borderRadius.xl}', fontSize: '0.75rem', fontWeight: '700', size: '1.5rem', padding: '0 0.5rem' },
        large: { fontSize: '1.125rem', size: '2.25rem' },
        xlarge: { fontSize: '1.5rem', size: '3rem' },
        dot: { size: '0.5rem', borderRadius: '50%' },
        noGutter: { borderRadius: '50%' },
        ...filledSeverityTokens(),
        danger: { background: '{red.500}', color: 'color-mix(in srgb, {red.950} 60%, #000000)' }
    },
    chip: {
        root: { background: '{selectionSurface.hover}', color: '{text.color}', borderRadius: '1.5rem', paddingX: '0.75rem', paddingY: '0', gap: '0.5rem' },
        label: { color: 'inherit', fontSize: '1rem', lineHeight: '1.5', marginY: '0.375rem' },
        icon: { color: 'inherit', size: '1rem' },
        image: { size: '2.25rem', borderRadius: '50%' },
        removeIcon: {
            background: 'transparent',
            color: 'inherit',
            hoverBackground: '{surface.200}',
            hoverColor: '{text.color}',
            activeBackground: '{surface.300}',
            activeColor: '{text.color}',
            size: '1rem',
            borderRadius: '{borderRadius.md}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        }
    },
    message: {
        root: { borderRadius: '{borderRadius.md}', borderWidth: '1px', padding: '0.75rem', gap: '0.5rem' },
        icon: { color: 'inherit', size: '1rem' },
        text: { color: 'inherit', fontSize: '1rem', fontWeight: '500' },
        ...noticeSeverityTokens()
    },
    messages: {
        root: { borderRadius: '{borderRadius.md}', borderWidth: '0 0 0 6px', margin: '1rem 0' },
        wrapper: { padding: '1.25rem 1.75rem', gap: '0.5rem' },
        icon: { color: 'inherit', size: '1.5rem' },
        summary: { color: 'inherit', fontSize: '1rem', fontWeight: '700' },
        detail: { color: 'inherit', fontSize: '1rem' },
        closeButton: closeButtonTokens(),
        closeIcon: { color: 'inherit', size: '1rem' },
        ...noticeSeverityFeedbackTokens()
    },
    toast: {
        root: { maxWidth: '25rem' },
        message: { borderRadius: '{borderRadius.md}', borderWidth: '0 0 0 6px', margin: '0 0 1rem', shadow: '0 2px 12px rgba(15, 23, 42, 0.12)' },
        content: { padding: '1rem', gap: '1rem' },
        icon: { color: 'inherit', size: '2rem' },
        summary: { color: 'inherit', fontSize: '1rem', fontWeight: '700' },
        detail: { color: 'inherit', fontSize: '1rem', margin: '0.5rem 0 0' },
        closeButton: closeButtonTokens(),
        closeIcon: { color: 'inherit', size: '1rem' },
        ...noticeSeverityFeedbackTokens()
    },
    progressbar: {
        root: { background: '{surface.200}', borderRadius: '{borderRadius.md}', height: '1.5rem' },
        value: { background: '{primary.color}', borderRadius: '{progressbar.root.borderRadius}', indeterminateBackground: '{progressbar.value.background}' },
        label: { color: '{selectionSurface.onAccent}', fontSize: '1rem', fontWeight: '500' }
    },
    progressspinner: {
        root: { size: '100px', margin: '0 auto' },
        circle: {
            color: '{primary.color}',
            animationName: 'none',
            cycleRed: '#d62d20',
            cycleBlue: '#0057e7',
            cycleGreen: '#008744',
            cycleAmber: '#ffa700'
        }
    },
    skeleton: {
        root: { background: '{surface.200}', borderRadius: '{borderRadius.md}' },
        circle: { borderRadius: '50%' },
        wave: { background: 'linear-gradient(90deg, transparent, color-mix(in srgb, {surface.0} 40%, transparent), transparent)' },
        colorScheme: {
            dark: {
                root: { background: '{surface.800}' },
                wave: { background: 'linear-gradient(90deg, transparent, color-mix(in srgb, {surface.0} 4%, transparent), transparent)' }
            }
        }
    },
    tag: {
        root: { background: '{primary.color}', color: '{primary.contrastColor}', borderRadius: '{borderRadius.sm}', roundedBorderRadius: '10rem', fontSize: '0.75rem', fontWeight: '700', padding: '0.25rem 0.4rem', gap: '0.25rem' },
        icon: { color: 'inherit', size: '0.75rem' },
        label: { color: 'inherit' },
        ...filledSeverityTokens()
    }
};
