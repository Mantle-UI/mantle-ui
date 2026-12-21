const focusRing = () => ({ width: '{focusRing.width}', style: '{focusRing.style}', color: '{focusRing.color}', offset: '{focusRing.offset}' });
const frame = () => ({ background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}', borderWidth: '0', borderRadius: '{borderRadius.md}' });
const section = () => ({ background: '{surface.card}', color: '{text.color}', borderColor: '{surface.border}', paddingX: '0.75rem', paddingY: '0.75rem', fontWeight: '600' });
const content = () => ({ background: '{surface.card}', color: '{text.color}', paddingX: '0', paddingY: '0' });
const emptyMessage = () => ({ color: '{text.mutedColor}', paddingX: '0.75rem', paddingY: '0.75rem' });
const loading = () => ({ background: 'color-mix(in srgb, {surface.card}, transparent 25%)', color: '{primary.color}', iconSize: '2rem' });
const iconButton = () => ({ background: 'transparent', color: '{text.mutedColor}', hoverBackground: '{selectionSurface.hover}', hoverColor: '{text.color}', size: '2rem', borderRadius: '50%', focusRing: focusRing() });
const filter = (withIcon = true) => ({
    background: '{formField.background}',
    color: '{formField.color}',
    borderColor: '{formField.borderColor}',
    hoverBorderColor: '{formField.hoverBorderColor}',
    focusBorderColor: '{formField.focusBorderColor}',
    borderRadius: '{formField.borderRadius}',
    placeholderColor: '{formField.placeholderColor}',
    paddingX: '{formField.paddingX}',
    paddingY: '{formField.paddingY}',
    ...(withIcon ? { iconColor: '{text.mutedColor}' } : {}),
    disabledOpacity: '{disabledOpacity}',
    focusRing: focusRing()
});
const item = () => ({
    background: 'transparent',
    color: '{text.color}',
    hoverBackground: '{selectionSurface.hover}',
    hoverColor: '{text.color}',
    focusBackground: '{selectionSurface.hover}',
    focusColor: '{text.color}',
    selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    selectedColor: '{selectionSurface.selectedText}',
    selectedHoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    selectedFocusBackground: 'color-mix(in srgb, {primary.color}, transparent 70%)',
    borderRadius: '{borderRadius.sm}',
    paddingX: '0.75rem',
    paddingY: '0.5rem',
    focusRing: focusRing()
});
const actionButton = () => ({
    background: '{primary.color}',
    color: '{primary.contrastColor}',
    borderColor: '{primary.color}',
    hoverBackground: '{primary.hoverColor}',
    hoverBorderColor: '{primary.hoverColor}',
    activeBackground: '{primary.activeColor}',
    activeBorderColor: '{primary.activeColor}',
    size: '2.5rem',
    padding: '0.5rem',
    borderRadius: '{borderRadius.md}',
    disabledOpacity: '{disabledOpacity}',
    focusRing: focusRing()
});
const checkbox = () => ({
    background: '{formField.background}',
    color: '{formField.color}',
    borderColor: '{formField.borderColor}',
    hoverBorderColor: '{primary.color}',
    checkedBackground: '{primary.color}',
    checkedBorderColor: '{primary.color}',
    checkedColor: '{primary.contrastColor}',
    checkedHoverBackground: '{primary.hoverColor}',
    checkedHoverBorderColor: '{primary.hoverColor}',
    size: '1.375rem',
    iconSize: '0.875rem',
    borderRadius: '{borderRadius.md}',
    disabledOpacity: '{disabledOpacity}',
    focusRing: focusRing()
});
const row = () => ({
    background: '{surface.card}',
    color: '{text.color}',
    borderColor: '{surface.border}',
    stripedBackground: '{selectionSurface.subtle}',
    hoverBackground: '{selectionSurface.hover}',
    hoverColor: '{text.color}',
    focusBackground: '{selectionSurface.hover}',
    selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    selectedColor: '{selectionSurface.selectedText}',
    selectedHoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    selectedFocusBackground: 'color-mix(in srgb, {primary.color}, transparent 70%)',
    focusRing: { ...focusRing(), offset: '-1px' }
});
const table = (name) => ({
    root: frame(),
    header: section(),
    footer: section(),
    columnHeader: {
        background: `{${name}.header.background}`,
        color: `{${name}.header.color}`,
        borderColor: `{${name}.header.borderColor}`,
        hoverBackground: '{selectionSurface.hover}',
        hoverColor: '{text.color}',
        selectedBackground: '{selectionSurface.hover}',
        selectedColor: '{selectionSurface.selectedText}',
        selectedHoverBackground: '{selectionSurface.active}',
        paddingX: '0.75rem',
        paddingY: '0.75rem',
        fontWeight: '600',
        gap: '0.5rem',
        ...(name === 'datatable' ? { disabledOpacity: '{disabledOpacity}' } : {}),
        focusRing: { ...focusRing(), offset: '-1px' }
    },
    row: row(),
    cell: {
        borderColor: `{${name}.row.borderColor}`,
        hoverBackground: `{${name}.row.hoverBackground}`,
        hoverColor: `{${name}.row.hoverColor}`,
        paddingX: '0.75rem',
        paddingY: '0.75rem',
        borderWidth: '0 0 {border.width} 0',
        ...(name === 'datatable' ? { selectedBackground: `{${name}.row.selectedBackground}`, selectedColor: `{${name}.row.selectedColor}` } : {}),
        editingBackground: '{selectionSurface.hover}',
        focusRing: { ...focusRing(), offset: '-1px' }
    },
    sortIcon: { color: '{text.mutedColor}', selectedColor: '{selectionSurface.selectedText}', size: '1rem' },
    sortBadge: { background: '{primary.color}', color: '{primary.contrastColor}', size: '1.25rem', borderRadius: '50%' },
    emptyMessage: emptyMessage(),
    loading: loading(),
    toggler: iconButton(),
    checkbox: checkbox(),
    columnResize: { color: '{primary.color}' },
    reorderIndicator: { color: '{primary.color}', ...(name === 'datatable' ? { rowColor: 'initial' } : {}) }
});
const transferList = () => ({
    root: { gap: '1rem' },
    header: { ...section(), background: '{selectionSurface.subtle}', borderRadius: '{borderRadius.md}' },
    list: { background: '{formField.background}', color: '{formField.color}', borderColor: '{formField.borderColor}', borderRadius: '{borderRadius.md}', padding: '0.25rem', focusRing: focusRing() },
    item: item(),
    filterContainer: { background: '{surface.card}', borderColor: '{surface.border}', padding: '0.75rem' },
    filter: filter(),
    controls: { gap: '0.5rem' },
    button: actionButton()
});
const paginatorButton = () => ({
    background: 'transparent',
    color: '{text.mutedColor}',
    borderColor: 'transparent',
    hoverBackground: '{selectionSurface.hover}',
    hoverColor: '{text.color}',
    hoverBorderColor: 'transparent',
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '50%',
    disabledOpacity: '{disabledOpacity}',
    focusRing: focusRing()
});

/** Data component tokens mapped to the maintained legacy DOM contracts. */
export const auraDataComponents = {
    datatable: {
        ...table('datatable'),
        size: { small: { paddingX: '0.5rem', paddingY: '0.5rem' }, large: { paddingX: '1rem', paddingY: '1rem' } },
        rowExpansion: { background: '{surface.card}', color: '{text.color}', paddingX: '0.75rem', paddingY: '0.75rem' },
        rowGroup: { ...section(), background: '{selectionSurface.subtle}' },
        rowEditor: iconButton(),
        filter: filter(false),
        filterButton: { ...iconButton(), activeBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)', activeColor: '{primary.color}', iconSize: '1rem' },
        filterPanel: { background: '{overlay.background}', color: '{overlay.color}', borderColor: '{overlay.borderColor}', borderRadius: '{borderRadius.md}', shadow: '0 8px 24px rgba(15, 23, 42, 0.12)', padding: '0.75rem', gap: '0.75rem' },
        filterOption: item(),
        filterSeparator: { color: '{surface.border}' },
        radiobutton: { ...checkbox(), borderRadius: '50%', iconSize: '0.625rem' },
        rowReorderIcon: { color: '{text.mutedColor}' },
        dragSelection: { background: 'color-mix(in srgb, {primary.color}, transparent 90%)', borderColor: '{primary.color}' }
    },
    treetable: { ...table('treetable'), filter: filter(false), partialCheckbox: { background: '{primary.color}', borderColor: '{primary.color}', color: '{primary.contrastColor}' } },
    dataview: {
        root: frame(),
        header: section(),
        footer: section(),
        content: content(),
        emptyMessage: emptyMessage(),
        loading: loading(),
        layoutButton: {
            ...actionButton(),
            background: '{formField.background}',
            color: '{formField.color}',
            borderColor: '{formField.borderColor}',
            hoverBackground: '{selectionSurface.hover}',
            hoverBorderColor: '{formField.hoverBorderColor}',
            activeBackground: '{selectionSurface.active}',
            activeBorderColor: '{formField.hoverBorderColor}',
            selectedBackground: '{primary.color}',
            selectedColor: '{primary.contrastColor}',
            selectedBorderColor: '{primary.color}',
            selectedHoverBackground: '{primary.hoverColor}',
            selectedHoverBorderColor: '{primary.hoverColor}'
        }
    },
    datascroller: { root: frame(), header: section(), footer: section(), content: content(), list: { gap: '0' }, item: { color: '{text.color}', borderColor: '{surface.border}', paddingX: '0', paddingY: '0' }, emptyMessage: emptyMessage() },
    tree: {
        root: { ...frame(), borderWidth: '1px', padding: '0.75rem', disabledOpacity: '{disabledOpacity}', emptySectionScale: '1' },
        header: section(),
        footer: section(),
        node: { ...item(), selectedColor: '{tree.node.color}', gap: '0.5rem', disabledColor: '{text.mutedColor}', dragoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)', dragoverColor: '{primary.color}' },
        children: { indent: '1rem' },
        nodeIcon: { color: '{text.mutedColor}', selectedColor: '{tree.node.selectedColor}', size: '1rem' },
        toggler: iconButton(),
        checkbox: checkbox(),
        partialCheckbox: { background: '{primary.color}', borderColor: '{primary.color}', color: '{primary.contrastColor}' },
        filter: filter(),
        filterContainer: { marginBottom: '0.75rem' },
        emptyMessage: emptyMessage(),
        loading: loading(),
        droppoint: { background: 'transparent', activeBackground: '{primary.color}', size: '0.5rem' }
    },
    orderlist: { ...transferList(), item: { ...item(), selectedColor: '{orderlist.item.color}' }, droppoint: { background: 'transparent', activeBackground: '{primary.color}', size: '0.5rem' } },
    picklist: {
        ...transferList(),
        // Selection is a tint over the list surface, not a solid accent fill.
        item: { ...item(), selectedColor: '{picklist.item.color}' },
        source: { listBackground: '{formField.background}', listColor: '{formField.color}', listBorderColor: '{formField.borderColor}', headerBackground: '{selectionSurface.subtle}', headerColor: '{text.color}' },
        target: { listBackground: '{formField.background}', listColor: '{formField.color}', listBorderColor: '{formField.borderColor}', headerBackground: '{selectionSurface.subtle}', headerColor: '{text.color}' }
    },
    paginator: {
        root: { ...frame(), borderWidth: '1px', paddingX: '0.75rem', paddingY: '0.5rem', gap: '0.25rem' },
        pages: { gap: '0.25rem' },
        pageButton: {
            ...paginatorButton(),
            selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
            selectedColor: '{selectionSurface.selectedText}',
            selectedBorderColor: 'transparent',
            selectedHoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
            selectedHoverColor: '{selectionSurface.selectedText}'
        },
        navigationButton: paginatorButton(),
        icon: { color: '{paginator.navigationButton.color}', hoverColor: '{paginator.navigationButton.hoverColor}', size: '1rem' },
        current: { color: '{text.mutedColor}', paddingX: '0.5rem', paddingY: '0.5rem' },
        dropdown: { ...filter(), triggerWidth: '2.5rem' },
        pageInput: filter(false)
    },
    virtualscroller: { root: { ...frame(), focusRing: focusRing() }, content: { background: '{surface.card}', color: '{text.color}' }, loading: loading() }
};
