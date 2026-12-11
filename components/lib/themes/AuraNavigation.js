const focusRingTokens = () => ({ width: '{focusRing.width}', style: '{focusRing.style}', color: '{focusRing.color}', offset: '{focusRing.offset}' });

const surfaceTokens = (overlay = false) => ({
    background: overlay ? '{overlay.background}' : '{surface.card}',
    color: overlay ? '{overlay.color}' : '{text.color}',
    borderColor: overlay ? '{overlay.borderColor}' : '{surface.border}',
    borderRadius: '{borderRadius.md}',
    padding: '0.5rem',
    shadow: overlay ? '0 8px 24px rgba(15, 23, 42, 0.12)' : 'none'
});

const itemTokens = (name, color = '{text.color}') => ({
    background: 'transparent',
    color,
    hoverBackground: 'color-mix(in srgb, {text.color}, transparent 94%)',
    hoverColor: `{${name}.color}`,
    focusBackground: `{${name}.hoverBackground}`,
    focusColor: `{${name}.color}`,
    activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    activeColor: '{primary.color}',
    borderRadius: '{borderRadius.sm}',
    padding: '0.75rem 1rem',
    gap: '0.5rem',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRingTokens()
});

const iconTokens = (name) => ({
    color: '{text.mutedColor}',
    hoverColor: `{${name}.hoverColor}`,
    focusColor: `{${name}.focusColor}`,
    activeColor: `{${name}.activeColor}`,
    size: '1rem'
});

const menuTokens = (name, overlay = false) => ({
    root: surfaceTokens(overlay),
    item: itemTokens(`${name}.item`, overlay ? '{overlay.color}' : '{text.color}'),
    label: { color: 'inherit' },
    icon: iconTokens(`${name}.item`),
    submenuIcon: iconTokens(`${name}.item`),
    separator: { borderColor: '{surface.border}', margin: '0.25rem 0' },
    button: { ...itemTokens(`${name}.button`), size: '2rem', padding: '0', borderRadius: '50%' },
    buttonIcon: { color: 'inherit', size: '1.25rem' },
    mobileMenu: surfaceTokens(true),
    start: { color: `{${name}.root.color}` },
    end: { color: `{${name}.root.color}` }
});

/** Component tokens for the legacy navigation DOM and its native state classes. */
export const auraNavigationComponents = {
    breadcrumb: {
        root: { ...surfaceTokens(), padding: '1rem' },
        item: { ...itemTokens('breadcrumb.item'), padding: '0.25rem' },
        label: { color: 'inherit' },
        icon: iconTokens('breadcrumb.item'),
        home: { iconColor: '{breadcrumb.icon.color}', hoverIconColor: '{breadcrumb.icon.hoverColor}', focusIconColor: '{breadcrumb.icon.focusColor}', activeIconColor: '{breadcrumb.icon.activeColor}' },
        separator: { color: '{text.mutedColor}', margin: '0 0.5rem' },
        separatorIcon: { color: '{breadcrumb.separator.color}', size: '0.875rem' }
    },
    dock: {
        root: { color: '{text.color}' },
        container: { ...surfaceTokens(true), borderRadius: '{borderRadius.lg}' },
        menu: { gap: '0.25rem' },
        item: { ...itemTokens('dock.item'), padding: '0.5rem', size: '3rem' },
        icon: { ...iconTokens('dock.item'), size: '2rem' },
        header: { background: 'transparent', color: '{dock.root.color}', padding: '0.5rem' },
        footer: { background: 'transparent', color: '{dock.root.color}', padding: '0.5rem' }
    },
    megamenu: {
        ...menuTokens('megamenu', true),
        item: {
            ...itemTokens('megamenu.item', '{overlay.color}'),
            rootHoverBackground: 'initial',
            rootPressedBackground: 'initial',
            rootPressedColor: 'initial',
            leafPressedBackground: 'initial',
            leafPressedColor: 'initial'
        },
        panel: surfaceTokens(true),
        submenu: { padding: '0.25rem', width: '12.5rem' },
        submenuHeader: { background: 'transparent', color: '{text.mutedColor}', padding: '0.75rem 1rem', fontWeight: '600' },
        grid: { gap: '0' },
        column: { padding: '0.5rem' }
    },
    menubar: { ...menuTokens('menubar'), submenu: surfaceTokens(true) },
    panelmenu: {
        root: { color: '{text.color}' },
        panel: { margin: '0 0 0.25rem' },
        header: { ...itemTokens('panelmenu.header'), background: '{surface.card}', borderColor: '{surface.border}', borderRadius: '{borderRadius.md}', fontWeight: '600' },
        headerLabel: { color: 'inherit' },
        headerIcon: iconTokens('panelmenu.header'),
        headerSubmenuIcon: iconTokens('panelmenu.header'),
        content: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}', borderRadius: '{borderRadius.md}', padding: '0.25rem' },
        item: itemTokens('panelmenu.item'),
        label: { color: 'inherit' },
        icon: iconTokens('panelmenu.item'),
        submenuIcon: iconTokens('panelmenu.item'),
        submenu: { indent: '1rem' },
        separator: { borderColor: '{surface.border}', margin: '0.25rem 0' }
    },
    steps: {
        root: { background: '{surface.card}', color: '{text.color}', padding: '0.5rem' },
        item: { ...itemTokens('steps.item', '{text.mutedColor}'), activeBackground: 'transparent', activeColor: '{text.color}', padding: '0.25rem', gap: '0' },
        number: {
            background: '{steps.root.background}',
            color: '{text.mutedColor}',
            borderColor: '{surface.border}',
            hoverBackground: '{selectionSurface.hover}',
            hoverColor: '{text.color}',
            hoverBorderColor: '{surface.border}',
            activeBackground: '{primary.color}',
            activeColor: '{primary.contrastColor}',
            activeBorderColor: '{primary.color}',
            size: '2rem',
            borderRadius: '50%',
            fontSize: '1rem'
        },
        label: { color: 'inherit', activeColor: '{text.color}', fontWeight: '400', activeFontWeight: '600', marginTop: '0.5rem' },
        icon: iconTokens('steps.item'),
        connector: { color: '{surface.border}', width: '1px', offset: 'calc({steps.number.size} / 2 + 0.25rem)' }
    },
    tabmenu: {
        root: { background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}', borderWidth: '2px' },
        item: {
            ...itemTokens('tabmenu.item', '{text.mutedColor}'),
            padding: '1rem 1.25rem',
            borderColor: 'transparent',
            hoverBorderColor: '{surface.border}',
            activeBorderColor: '{primary.color}',
            activeBackground: 'transparent',
            pressedBackground: 'initial',
            pressedColor: 'initial',
            fontWeight: '600'
        },
        label: { color: 'inherit' },
        icon: iconTokens('tabmenu.item'),
        inkbar: { background: '{primary.color}', height: '{tabmenu.root.borderWidth}', borderRadius: '{borderRadius.sm}', transitionDuration: '{transitionDuration}' }
    }
};
