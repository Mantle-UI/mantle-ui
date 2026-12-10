const surfaceTokens = () => ({
    background: '{overlay.background}',
    borderColor: '{overlay.borderColor}',
    color: '{overlay.color}',
    borderRadius: '{overlay.root.borderRadius}',
    shadow: '{overlay.root.shadow}'
});

const focusRingTokens = () => ({
    width: '{focusRing.width}',
    style: '{focusRing.style}',
    color: '{focusRing.color}',
    offset: '{focusRing.offset}'
});

const maskTokens = () => ({
    background: 'color-mix(in srgb, {surface.700} 40%, transparent)',
    color: '{surface.0}',
    transitionDuration: '{transitionDuration}'
});

const closeButtonTokens = () => ({
    background: 'transparent',
    color: '{text.mutedColor}',
    hoverBackground: '{selectionSurface.hover}',
    hoverColor: '{text.color}',
    activeBackground: '{selectionSurface.active}',
    activeColor: '{text.color}',
    size: '2rem',
    borderRadius: '50%',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens()
});

const contentTokens = (name, padding = '1.25rem') => ({
    background: `{${name}.root.background}`,
    color: `{${name}.root.color}`,
    padding
});

const dialogTokens = (name) => ({
    root: { ...surfaceTokens(), borderWidth: '{border.width}', borderStyle: '{border.style}' },
    header: { ...contentTokens(name), gap: '0.5rem' },
    title: { color: `{${name}.header.color}`, fontSize: '1.25rem', fontWeight: '600' },
    content: contentTokens(name, '0 1.25rem 1.25rem'),
    footer: { ...contentTokens(name, '0 1.25rem 1.25rem'), buttonGap: '0.5rem' },
    closeButton: closeButtonTokens(),
    closeIcon: { size: '1rem', color: 'inherit' },
    mask: maskTokens()
});

const menuTokens = (name, nested = false) => ({
    root: { ...surfaceTokens(), padding: '0.25rem' },
    item: {
        background: 'transparent',
        color: '{overlay.color}',
        hoverBackground: `{${name}.item.focusBackground}`,
        hoverColor: `{${name}.item.color}`,
        focusBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
        focusColor: `{${name}.item.color}`,
        activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
        activeColor: '{primary.color}',
        borderRadius: '{borderRadius.sm}',
        padding: '0.75rem 1rem',
        gap: '0.5rem',
        disabledOpacity: '{disabledOpacity}',
        transitionDuration: '{transitionDuration}',
        focusRing: focusRingTokens()
    },
    label: { color: 'inherit' },
    icon: {
        color: '{text.mutedColor}',
        hoverColor: `{${name}.item.hoverColor}`,
        focusColor: `{${name}.item.focusColor}`,
        activeColor: `{${name}.item.activeColor}`,
        size: '1rem'
    },
    separator: { borderColor: '{surface.border}', margin: '0.25rem 0' },
    ...(nested
        ? {
              submenu: { ...surfaceTokens(), padding: '0.25rem' },
              submenuIcon: {
                  color: `{${name}.icon.color}`,
                  hoverColor: `{${name}.icon.hoverColor}`,
                  focusColor: `{${name}.icon.focusColor}`,
                  activeColor: `{${name}.icon.activeColor}`,
                  size: '1rem'
              }
          }
        : {})
});

/** Component tokens for the legacy overlay and navigation DOM. */
const tieredMenuTokens = menuTokens('tieredmenu', true);
const contextMenuTokens = menuTokens('contextmenu', true);

export const auraOverlayComponents = {
    dialog: dialogTokens('dialog'),
    sidebar: {
        root: surfaceTokens(),
        header: { ...contentTokens('sidebar'), gap: '0.5rem' },
        content: contentTokens('sidebar', '0 1.25rem 1.25rem'),
        closeButton: closeButtonTokens(),
        closeIcon: { size: '1rem', color: 'inherit' },
        mask: { ...maskTokens(), background: 'rgba(0, 0, 0, 0.4)' }
    },
    overlaypanel: {
        root: surfaceTokens(),
        content: contentTokens('overlaypanel'),
        closeButton: closeButtonTokens(),
        closeIcon: { size: '1rem', color: 'inherit' },
        arrow: { color: '{overlaypanel.root.background}', borderColor: '{overlaypanel.root.borderColor}', size: '8px', outerSize: '10px', inset: '1.25rem', gap: '10px' }
    },
    tooltip: {
        root: { ...surfaceTokens(), borderWidth: '{border.width}' },
        text: { padding: '0.5rem 0.75rem', fontSize: 'inherit' },
        arrow: { display: 'block', color: '{tooltip.root.background}', thickness: '0.25em', depth: '0.25rem', offset: '0.25rem' }
    },
    confirmpopup: {
        root: surfaceTokens(),
        content: { ...contentTokens('confirmpopup'), gap: '0.75rem' },
        footer: { ...contentTokens('confirmpopup', '0 1.25rem 1.25rem'), buttonGap: '0.5rem' },
        icon: { color: '{text.mutedColor}', size: '1.5rem' },
        message: { color: '{confirmpopup.content.color}' },
        arrow: { color: '{confirmpopup.root.background}', borderColor: '{confirmpopup.root.borderColor}', size: '8px', outerSize: '10px', inset: '1.25rem', gap: '10px' }
    },
    confirmdialog: {
        ...dialogTokens('confirmdialog'),
        icon: { color: '{text.mutedColor}', size: '2rem' },
        message: { color: '{confirmdialog.content.color}', margin: '0 0 0 1rem' }
    },
    menu: {
        ...menuTokens('menu'),
        submenuHeader: { background: '{menu.root.background}', color: '{text.mutedColor}', padding: '0.75rem 1rem', fontWeight: '600' }
    },
    tieredmenu: { ...tieredMenuTokens, root: { ...tieredMenuTokens.root, width: '12.5rem' } },
    contextmenu: {
        ...contextMenuTokens,
        item: { ...contextMenuTokens.item, stockActiveColor: contextMenuTokens.item.activeColor, expandedColor: 'initial' }
    },
    slidemenu: {
        ...menuTokens('slidemenu', true),
        backward: {
            background: '{slidemenu.root.background}',
            color: '{text.mutedColor}',
            hoverBackground: '{slidemenu.item.hoverBackground}',
            hoverColor: '{slidemenu.item.hoverColor}',
            activeBackground: '{slidemenu.item.activeBackground}',
            activeColor: '{slidemenu.item.activeColor}',
            padding: '0.75rem 1rem',
            borderColor: '{slidemenu.separator.borderColor}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        backwardIcon: { color: 'inherit', size: '1rem', margin: '0 0.5rem 0 0' }
    },
    mobilenav: {
        // The Base's important native surface rules consume this local alias.
        root: { background: '{surface.overlay}', color: '{text.color}', borderRadius: '0' },
        item: {
            background: 'transparent',
            color: '{text.color}',
            hoverBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
            hoverColor: '{primary.color}',
            focusBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
            focusColor: '{text.color}',
            activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
            activeColor: '{primary.color}',
            borderRadius: '{borderRadius.md}',
            disabledOpacity: '{disabledOpacity}',
            transitionDuration: '{transitionDuration}',
            focusRing: focusRingTokens()
        },
        label: { color: 'inherit' },
        icon: {
            color: '{text.mutedColor}',
            borderColor: '{surface.border}',
            borderRadius: '{borderRadius.md}',
            hoverColor: '{primary.color}',
            focusColor: '{mobilenav.item.focusColor}',
            activeColor: '{primary.color}'
        },
        submenu: { color: '{text.mutedColor}', borderColor: '{surface.border}', hoverBorderColor: '{primary.color}', activeBorderColor: '{primary.color}' },
        submenuIcon: { color: '{text.mutedColor}', hoverColor: '{primary.color}', focusColor: '{mobilenav.item.focusColor}', activeColor: '{primary.color}' },
        groupLabel: { color: '{text.color}' },
        separator: { background: '{surface.border}' },
        mask: { ...maskTokens(), unstyledBackground: 'initial' }
    },
    blockui: {
        // The mask is the fullscreen root; it is a backdrop, not a content card.
        root: { background: 'color-mix(in srgb, {surface.700} 40%, transparent)', color: '{surface.0}' },
        mask: { background: '{blockui.root.background}', color: '{blockui.root.color}', transitionDuration: '{transitionDuration}' }
    }
};
