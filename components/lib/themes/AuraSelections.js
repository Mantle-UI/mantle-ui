const focusRing = () => ({ width: '{focusRing.width}', style: '{focusRing.style}', color: '{focusRing.color}', offset: '{focusRing.offset}' });

const formField = () => ({
    background: '{formField.background}',
    filledBackground: '{formField.filledBackground}',
    borderColor: '{formField.borderColor}',
    hoverBorderColor: '{formField.hoverBorderColor}',
    focusBorderColor: '{formField.focusBorderColor}',
    invalidBorderColor: '{red.500}',
    color: '{formField.color}',
    borderRadius: '{formField.borderRadius}',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{formField.transitionDuration}',
    focusRing: focusRing()
});

const panel = () => ({ background: '{overlay.background}', borderColor: '{overlay.borderColor}', color: '{overlay.color}', borderRadius: '{borderRadius.md}', shadow: '0 8px 24px rgba(15, 23, 42, 0.12)', padding: '0.25rem' });

const option = () => ({
    background: 'transparent',
    color: '{overlay.color}',
    hoverBackground: 'color-mix(in srgb, {overlay.color}, transparent 94%)',
    hoverColor: '{overlay.color}',
    focusBackground: 'color-mix(in srgb, {overlay.color}, transparent 90%)',
    focusColor: '{overlay.color}',
    selectedBackground: 'color-mix(in srgb, {primary.color}, transparent 84%)',
    selectedColor: '{selectionSurface.selectedText}',
    selectedHoverBackground: 'color-mix(in srgb, {primary.color}, transparent 76%)',
    selectedFocusBackground: 'color-mix(in srgb, {primary.color}, transparent 70%)',
    borderRadius: '{borderRadius.sm}',
    paddingX: '0.75rem',
    paddingY: '0.5rem',
    disabledOpacity: '{disabledOpacity}'
});

const group = () => ({ background: '{selectionSurface.subtle}', color: '{text.mutedColor}', fontWeight: '600', paddingX: '0.75rem', paddingY: '0.5rem' });
const emptyMessage = () => ({ color: '{text.mutedColor}', paddingX: '0.75rem', paddingY: '0.5rem' });
const header = () => ({ background: '{selectionSurface.subtle}', color: '{overlay.color}', borderColor: '{overlay.borderColor}', padding: '0.75rem', gap: '0.5rem' });
const filter = () => ({ ...formField(), placeholderColor: '{formField.placeholderColor}', paddingX: '{formField.paddingX}', paddingY: '{formField.paddingY}', iconColor: '{text.mutedColor}' });
const closeButton = () => ({ color: '{text.mutedColor}', hoverColor: '{text.color}', hoverBackground: '{selectionSurface.hover}', size: '2rem', borderRadius: '50%', focusRing: focusRing() });
const token = () => ({ background: '{selectionSurface.filled}', color: '{formField.color}', borderRadius: '{borderRadius.md}', paddingX: '0.5rem', paddingY: '0.25rem', gap: '0.5rem', margin: '0 0.25rem 0 0' });

const checkbox = () => ({
    width: '1.375rem',
    height: '1.375rem',
    borderRadius: '{borderRadius.md}',
    background: '{formField.background}',
    filledBackground: '{formField.filledBackground}',
    borderColor: '{formField.borderColor}',
    color: '{formField.color}',
    hoverBorderColor: '{primary.color}',
    checkedBackground: '{primary.color}',
    checkedBorderColor: '{primary.color}',
    checkedColor: '{primary.contrastColor}',
    checkedHoverBackground: '{primary.hoverColor}',
    checkedHoverBorderColor: '{primary.hoverColor}',
    focusBorderColor: '{formField.focusBorderColor}',
    invalidBorderColor: '{red.500}',
    disabledOpacity: '{disabledOpacity}',
    transitionDuration: '{transitionDuration}',
    focusRing: focusRing()
});

const selectField = () => ({
    ...formField(),
    focusShadow: 'initial',
    invalidFocusShadow: 'initial',
    filledInvalidFocusShadow: 'initial',
    invalidKeyboardOutline: 'initial',
    filledInvalidKeyboardOutline: 'initial'
});

const select = (name) => ({
    root: selectField(),
    label: { color: `{${name}.root.color}`, placeholderColor: '{formField.placeholderColor}', paddingX: '{formField.paddingX}', paddingY: '{formField.paddingY}' },
    trigger: { color: '{text.mutedColor}', width: '3rem' },
    panel: panel()
});

const buttonParts = (name, part) => ({
    label: { color: `{${name}.${part}.color}`, selectedColor: `{${name}.${part}.selectedColor}`, hoverColor: `{${name}.${part}.color}`, selectedHoverColor: `{${name}.${part}.selectedColor}`, fontWeight: '500' }
});

/** Component tokens for selection controls and their actual legacy DOM parts. */
export const auraSelectionComponents = {
    multiselect: {
        ...select('multiselect'),
        list: { padding: '0.25rem' },
        option: option(),
        optionGroup: group(),
        emptyMessage: emptyMessage(),
        header: header(),
        filter: filter(),
        closeButton: closeButton(),
        token: { ...token(), removeIconColor: '{text.mutedColor}', removeIconHoverColor: '{text.color}' },
        checkbox: checkbox()
    },
    listbox: { root: formField(), list: { padding: '0.25rem' }, header: header(), filter: filter(), option: option(), optionGroup: group(), emptyMessage: emptyMessage() },
    treeselect: {
        ...select('treeselect'),
        label: { ...select('treeselect').label, clearance: 'initial' },
        root: { ...selectField(), filledFocusBackground: 'initial' },
        header: header(),
        filter: filter(),
        closeButton: closeButton(),
        token: token(),
        tree: { padding: '0.25rem', indent: '1rem' },
        node: { ...option(), gap: '0.5rem', selectedHoverColor: 'initial', selectedFocusColor: 'initial', legacyFocusShadow: 'none' },
        toggler: { color: '{text.mutedColor}', hoverColor: '{text.color}', hoverBackground: '{selectionSurface.hover}', size: '2rem', borderRadius: '50%', focusRing: focusRing() },
        nodeIcon: { color: '{text.mutedColor}', selectedColor: '{primary.color}' },
        checkbox: checkbox(),
        emptyMessage: emptyMessage()
    },
    cascadeselect: {
        ...select('cascadeselect'),
        root: { ...selectField(), borderWidth: 'initial' },
        panel: { ...panel(), borderWidth: 'initial' },
        option: { ...option(), paddingY: '{cascadeselect.label.paddingY}' },
        groupIcon: { color: '{text.mutedColor}', selectedColor: '{primary.color}', size: '1rem' }
    },
    slider: {
        root: { background: '{surface.200}', hoverBackground: '{surface.300}', borderRadius: '{borderRadius.md}', size: '0.25rem', disabledOpacity: '{disabledOpacity}', transitionDuration: '{transitionDuration}' },
        range: { background: '{primary.color}', hoverBackground: '{primary.hoverColor}' },
        handle: {
            background: '{surface.0}',
            borderColor: '{primary.color}',
            hoverBackground: '{primary.hoverColor}',
            hoverBorderColor: '{primary.hoverColor}',
            activeBackground: '{primary.activeColor}',
            activeBorderColor: '{primary.activeColor}',
            width: '1.25rem',
            height: '1.25rem',
            borderRadius: '50%',
            focusShadow: 'none',
            focusRing: focusRing()
        }
    },
    rating: {
        root: { gap: '0.5rem', disabledOpacity: '{disabledOpacity}' },
        item: { borderRadius: '{borderRadius.sm}', focusRing: focusRing() },
        icon: { size: '1.25rem', color: '{text.mutedColor}', hoverColor: '{primary.hoverColor}', activeColor: '{primary.color}', activeHoverColor: '{primary.hoverColor}' },
        cancelIcon: { color: '{red.500}', hoverColor: '{red.600}' }
    },
    knob: {
        root: { borderRadius: '{borderRadius.md}', disabledOpacity: '{disabledOpacity}', focusRing: focusRing() },
        range: { color: '{surface.border}', hoverColor: '{formField.hoverBorderColor}', strokeLinecap: 'butt' },
        value: { color: '{primary.color}', hoverColor: '{primary.hoverColor}', strokeLinecap: 'butt' },
        text: { color: '{text.mutedColor}', fontSize: '1.3rem' }
    },
    tristatecheckbox: {
        root: checkbox(),
        icon: { size: '0.875rem', customSelectedColor: 'initial' },
        unchecked: {
            background: '{tristatecheckbox.root.checkedBackground}',
            borderColor: '{tristatecheckbox.root.checkedBorderColor}',
            color: '{tristatecheckbox.root.checkedColor}',
            hoverBackground: '{tristatecheckbox.root.checkedHoverBackground}',
            hoverBorderColor: '{tristatecheckbox.root.checkedHoverBorderColor}'
        }
    },
    multistatecheckbox: { root: checkbox(), icon: { size: '0.875rem', customSelectedColor: 'initial' } },
    checkbox: {
        root: {
            filledBackground: '{formField.filledBackground}',
            disabledOpacity: '{disabledOpacity}',
            focusRing: focusRing(),
            invalidCheckedBackground: '{checkbox.root.invalidBorderColor}',
            invalidCheckedColor: '{surface.0}',
            invalidCheckedHoverBackground: '{red.600}',
            invalidHoverBorderColor: '{red.600}',
            invalidFocusColor: '{checkbox.root.invalidBorderColor}'
        },
        icon: { size: '0.875rem' }
    },
    radiobutton: { root: { filledBackground: '{formField.filledBackground}', disabledOpacity: '{disabledOpacity}', focusRing: focusRing() }, icon: { size: '0.625rem', color: '{radiobutton.root.checkedColor}', borderRadius: '50%' } },
    inputswitch: { root: { disabledOpacity: '{disabledOpacity}', focusRing: focusRing() }, handle: { size: '1.25rem', offset: '0.25rem', borderRadius: '50%', checkedTravelAdjustment: '0px', transitionDuration: '{transitionDuration}' } },
    selectButton: {
        root: { gap: '0' },
        button: { borderRadius: '{formField.borderRadius}', paddingX: '{formField.paddingX}', paddingY: '{formField.paddingY}', disabledOpacity: '{disabledOpacity}', focusRing: focusRing() },
        ...buttonParts('selectButton', 'button')
    },
    toggleButton: {
        root: { borderRadius: '{formField.borderRadius}', paddingX: '{formField.paddingX}', paddingY: '{formField.paddingY}', disabledOpacity: '{disabledOpacity}', focusRing: focusRing() },
        ...buttonParts('toggleButton', 'root'),
        label: { ...buttonParts('toggleButton', 'root').label, selectedHoverColor: '{toggleButton.root.selectedHoverColor}' },
        icon: {
            color: '{toggleButton.root.color}',
            selectedColor: '{toggleButton.root.selectedColor}',
            selectedHoverColor: '{toggleButton.icon.selectedColor}',
            size: '1rem',
            gap: '0.5rem'
        }
    }
};
