const focusRingTokens = () => ({
    width: '{focusRing.width}',
    style: '{focusRing.style}',
    color: '{focusRing.color}',
    offset: '{focusRing.offset}'
});

const surfaceTokens = () => ({
    background: '{overlay.background}',
    color: '{overlay.color}',
    borderColor: '{overlay.borderColor}',
    borderRadius: '{borderRadius.md}'
});

const actionTokens = (overrides = {}) => ({
    background: 'transparent',
    color: '{text.mutedColor}',
    hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 92%)',
    hoverColor: '{primary.color}',
    activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    activeColor: '{primary.color}',
    borderRadius: '50%',
    size: '2.5rem',
    iconSize: '1rem',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens(),
    ...overrides
});

const indicatorTokens = () => ({
    background: '{surface.300}',
    hoverBackground: '{surface.400}',
    activeBackground: '{primary.color}',
    activeHoverBackground: '{primary.hoverColor}',
    width: '2rem',
    height: '0.5rem',
    borderRadius: '{borderRadius.sm}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens()
});

const maskTokens = () => ({
    background: 'rgba(0, 0, 0, 0.9)',
    color: '{surface.0}',
    transitionDuration: '{transitionDuration}'
});

/** Media component tokens target the existing DOM and leave media transforms to the components. */
export const auraMediaComponents = {
    avatar: {
        root: {
            background: 'color-mix(in srgb, {primary.color}, transparent 88%)',
            color: '{text.color}',
            borderColor: 'transparent',
            borderWidth: '0',
            borderRadius: '{borderRadius.md}',
            width: '2rem',
            height: '2rem',
            fontSize: '1rem',
            fontWeight: '500',
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 80%)',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        icon: { size: '1rem', color: 'inherit' },
        label: { color: 'inherit' },
        image: { background: 'transparent', objectFit: 'cover' },
        circle: { borderRadius: '50%' },
        large: { width: '3rem', height: '3rem', fontSize: '1.5rem', iconSize: '1.5rem' },
        xlarge: { width: '4rem', height: '4rem', fontSize: '2rem', iconSize: '2rem' }
    },
    avatargroup: {
        root: { gap: '0', padding: '0' },
        avatar: { borderColor: '{surface.card}', borderWidth: '2px', overlap: '-1rem', largeOverlap: '-1.5rem', xlargeOverlap: '-2rem' }
    },
    carousel: {
        root: { color: '{text.color}' },
        header: { background: 'transparent', color: '{text.color}', padding: '1rem' },
        footer: { background: 'transparent', color: '{text.color}', padding: '1rem' },
        content: { padding: '0', gap: '0.5rem' },
        item: { padding: '0' },
        navigator: actionTokens(),
        indicators: { padding: '1rem', gap: '0.5rem' },
        indicator: { ...indicatorTokens(), borderRadius: '0' }
    },
    galleria: {
        root: surfaceTokens(),
        header: { background: '{galleria.root.background}', color: '{galleria.root.color}', padding: '1rem' },
        footer: { background: '{galleria.root.background}', color: '{galleria.root.color}', padding: '1rem' },
        itemNavigator: actionTokens({
            background: '{galleria.root.background}',
            color: '{galleria.root.color}',
            hoverBackground: 'color-mix(in srgb, {galleria.root.background}, {galleria.root.color} 8%)',
            hoverColor: '{galleria.itemNavigator.color}',
            activeBackground: 'color-mix(in srgb, {galleria.root.background}, {galleria.root.color} 14%)',
            activeColor: '{galleria.itemNavigator.color}',
            size: '3rem',
            iconSize: '1.5rem'
        }),
        closeButton: actionTokens({
            color: '{surface.0}',
            hoverBackground: 'rgba(255, 255, 255, 0.15)',
            hoverColor: '{galleria.closeButton.color}',
            activeBackground: 'rgba(255, 255, 255, 0.25)',
            activeColor: '{galleria.closeButton.color}',
            size: '3rem',
            iconSize: '1.5rem'
        }),
        caption: { background: 'rgba(0, 0, 0, 0.65)', color: '{surface.0}', padding: '1rem' },
        thumbnailContainer: { background: '{overlay.background}', color: '{overlay.color}', padding: '1rem', gap: '0.5rem' },
        thumbnail: { opacity: '0.5', hoverOpacity: '1', selectedOpacity: '1', borderRadius: '{borderRadius.sm}', transitionDuration: '{transitionDuration}', focusRing: focusRingTokens() },
        thumbnailNavigator: actionTokens(),
        indicators: { background: 'transparent', onItemBackground: 'rgba(0, 0, 0, 0.4)', padding: '1rem', gap: '0.5rem' },
        indicator: { ...indicatorTokens(), width: '1rem', height: '1rem', borderRadius: '50%' },
        mask: { ...maskTokens(), color: '{galleria.closeButton.color}' }
    },
    image: {
        root: { borderRadius: '{borderRadius.md}' },
        indicator: { background: 'rgba(0, 0, 0, 0.5)', color: '{surface.0}', iconSize: '1.5rem', transitionDuration: '{transitionDuration}', focusRing: focusRingTokens() },
        preview: { borderRadius: '{borderRadius.md}' },
        toolbar: { background: 'transparent', padding: '1rem', gap: '0.5rem' },
        action: actionTokens({ color: '{surface.0}', hoverBackground: 'rgba(255, 255, 255, 0.15)', hoverColor: '{surface.0}', activeBackground: 'rgba(255, 255, 255, 0.25)', activeColor: '{surface.0}', iconSize: '1.5rem' }),
        mask: maskTokens()
    },
    timeline: {
        root: { color: '{text.color}' },
        event: { minHeight: '70px' },
        marker: { background: '{surface.card}', color: '{primary.color}', borderColor: '{primary.color}', borderWidth: '2px', borderRadius: '50%', size: '1rem' },
        connector: { color: '{surface.border}', size: '2px' },
        content: { color: '{text.color}', padding: '0 1rem', horizontalPadding: '1rem 0' },
        opposite: { color: '{text.mutedColor}', padding: '0 1rem', horizontalPadding: '1rem 0' }
    },
    inplace: {
        root: { color: '{text.color}' },
        display: {
            background: 'transparent',
            color: '{text.color}',
            hoverBackground: 'color-mix(in srgb, {primary.color}, transparent 92%)',
            hoverColor: '{primary.color}',
            activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
            activeColor: '{primary.color}',
            borderRadius: '{borderRadius.md}',
            padding: '0.75rem',
            disabledOpacity: '{disabledOpacity}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        content: { background: 'transparent', color: '{text.color}', padding: '0' },
        closeButton: actionTokens({
            background: '{button.root.background}',
            color: '{button.root.color}',
            hoverBackground: '{button.root.hoverBackground}',
            hoverColor: '{button.root.color}',
            activeBackground: '{button.root.activeBackground}',
            activeColor: '{button.root.color}',
            borderRadius: '{button.root.borderRadius}',
            size: '{button.root.iconOnlyWidth}'
        }),
        closeButtonMargin: '0.25rem'
    },
    terminal: {
        root: {
            ...surfaceTokens(),
            padding: '1.25rem',
            fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
            fontSize: '1rem',
            lineHeight: '1.5',
            focusBorderColor: '{primary.color}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        welcomeMessage: { color: '{text.color}', margin: '0 0 1rem' },
        content: { color: '{text.color}', margin: '0 0 0.5rem' },
        prompt: { color: '{primary.color}', fontWeight: '600' },
        command: { color: '{text.color}' },
        response: { color: '{text.mutedColor}', margin: '0.25rem 0 0.75rem' },
        input: { background: 'transparent', color: '{text.color}', caretColor: '{primary.color}', placeholderColor: '{text.mutedColor}', padding: '0' }
    }
};
