/** Flat rules are scoped by the Mantle theme engine. */
export const SelectionsCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path) =>
        `var(--${prefix}-${path
            .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
            .replaceAll('.', '-')
            .toLowerCase()})`;
    const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;
    const property = (path) => variable(path).slice(4, -1);
    const ring = (path) => `outline: ${variable(`${path}.width`)} ${variable(`${path}.style`)} ${variable(`${path}.color`)}; outline-offset: ${variable(`${path}.offset`)}; box-shadow: none;`;
    const shadowedSelectionRoots = ['multiselect', 'treeselect'];
    const selectionRoots = [...shadowedSelectionRoots, 'cascadeselect'];
    const rootFocusSelector = (name) => `.p-${name}:not(.p-disabled):not(:disabled).p-focus`;
    const keyboardFocus = ':is(:focus-visible, :has(:focus-visible))';
    const invalidRootFocus = (name) => `${rootFocusSelector(name)}.p-invalid`;
    const filledInvalidRootFocus = (name) => [`.p-input-filled ${invalidRootFocus(name)}`, `${invalidRootFocus(name)}.p-variant-filled`];
    const rootFocusShadow = (name) => `var(${property(`${name}.root.focusShadow`)}, none)`;
    const invalidRootFocusShadow = (name) => `var(${property(`${name}.root.invalidFocusShadow`)}, ${rootFocusShadow(name)})`;
    const rootOutline = (name) => [`${name}.root.focusRing.width`, `${name}.root.focusRing.style`, `${name}.root.focusRing.color`].map(variable).join(' ');
    const invalidKeyboardOutline = (name) => `var(${property(`${name}.root.invalidKeyboardOutline`)}, ${rootOutline(name)})`;

    const fieldCss = ({ name, selector, part = 'root', focus = ':focus-visible' }) => {
        const path = `${name}.${part}`;

        return [
            rule(
                selector,
                `background: ${variable(`${path}.background`)}; border: ${variable('border.width')} ${variable('border.style')} ${variable(`${path}.borderColor`)}; border-radius: ${variable(`${path}.borderRadius`)}; color: ${variable(`${path}.color`)}; transition: background ${variable(`${path}.transitionDuration`)}, border-color ${variable(`${path}.transitionDuration`)}, outline-color ${variable(`${path}.transitionDuration`)};`
            ),
            rule(`${selector}:not(.p-disabled):not(:disabled):hover`, `border-color: ${variable(`${path}.hoverBorderColor`)};`),
            rule(`${selector}.p-variant-filled`, `background: ${variable(`${path}.filledBackground`)};`),
            rule(`${selector}:not(.p-disabled):not(:disabled)${focus}`, `border-color: ${variable(`${path}.focusBorderColor`)}; ${ring(`${path}.focusRing`)}`),
            rule(
                `${selector}.p-invalid.p-invalid.p-invalid`,
                `border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-ring-color: ${variable(`${path}.invalidBorderColor`)};`
            ),
            rule([`${selector}.p-disabled`, `${selector}:disabled`], `opacity: ${variable(`${path}.disabledOpacity`)};`)
        ].join('\n');
    };

    const panelCss = (name) =>
        rule(
            name === 'cascadeselect' ? ['div.p-cascadeselect-panel', 'ul.p-cascadeselect-panel.p-cascadeselect-sublist'] : `.p-${name}-panel`,
            `background: ${variable(`${name}.panel.background`)}; border: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.panel.borderColor`)}; border-radius: ${variable(`${name}.panel.borderRadius`)}; color: ${variable(`${name}.panel.color`)}; box-shadow: ${variable(`${name}.panel.shadow`)}; padding: ${variable(`${name}.panel.padding`)};`
        );
    const selectCss = (name) =>
        [
            fieldCss({ name, selector: `.p-${name}`, focus: '.p-focus' }),
            rule(`.p-${name} .p-${name}-label`, `color: ${variable(`${name}.label.color`)}; padding: ${variable(`${name}.label.paddingY`)} ${variable(`${name}.label.paddingX`)};`),
            rule(`.p-${name} .p-${name}-label.p-placeholder`, `color: ${variable(`${name}.label.placeholderColor`)};`),
            rule(`.p-${name} .p-${name}-trigger`, `color: ${variable(`${name}.trigger.color`)}; width: ${variable(`${name}.trigger.width`)};`),
            rule(`.p-${name} .p-${name}-clear-icon`, `color: ${variable(`${name}.trigger.color`)}; right: ${variable(`${name}.trigger.width`)};`),
            panelCss(name)
        ].join('\n');

    const optionsCss = ({
        name,
        selector,
        enabledSelector = selector,
        part = 'option',
        focusSelectors = [`${enabledSelector}.p-focus`, `${enabledSelector}:focus-visible`],
        selectedFocusSelectors = [`${enabledSelector}.p-highlight.p-focus`, `${enabledSelector}.p-highlight:focus-visible`]
    }) => {
        const path = `${name}.${part}`;

        return [
            rule(selector, `background: ${variable(`${path}.background`)}; color: ${variable(`${path}.color`)}; border-radius: ${variable(`${path}.borderRadius`)}; padding: ${variable(`${path}.paddingY`)} ${variable(`${path}.paddingX`)};`),
            rule(`${enabledSelector}:not(.p-highlight):not(.p-disabled):hover`, `background: ${variable(`${path}.hoverBackground`)}; color: ${variable(`${path}.hoverColor`)};`),
            rule(
                focusSelectors.map((item) => `${item}:not(.p-highlight):not(.p-disabled)`),
                `background: ${variable(`${path}.focusBackground`)}; color: ${variable(`${path}.focusColor`)}; outline: none;`
            ),
            rule(`${selector}.p-highlight`, `background: ${variable(`${path}.selectedBackground`)}; color: ${variable(`${path}.selectedColor`)};`),
            rule(`${enabledSelector}.p-highlight:not(.p-disabled):hover`, `background: ${variable(`${path}.selectedHoverBackground`)};`),
            rule(
                selectedFocusSelectors.map((item) => `${item}:not(.p-disabled)`),
                `background: ${variable(`${path}.selectedFocusBackground`)}; outline: none;`
            ),
            rule(`${selector}.p-disabled`, `opacity: ${variable(`${path}.disabledOpacity`)};`)
        ].join('\n');
    };

    const groupedOptionsCss = (name, container) =>
        [
            rule(
                `${container} .p-${name}-item-group`,
                `background: ${variable(`${name}.optionGroup.background`)}; color: ${variable(`${name}.optionGroup.color`)}; font-weight: ${variable(`${name}.optionGroup.fontWeight`)}; padding: ${variable(`${name}.optionGroup.paddingY`)} ${variable(`${name}.optionGroup.paddingX`)};`
            ),
            rule(`${container} .p-${name}-empty-message`, `color: ${variable(`${name}.emptyMessage.color`)}; padding: ${variable(`${name}.emptyMessage.paddingY`)} ${variable(`${name}.emptyMessage.paddingX`)};`),
            rule(`${container} .p-${name}-${name === 'listbox' ? 'list' : 'items'}`, `padding: ${variable(`${name}.list.padding`)};`)
        ].join('\n');
    const headerCss = (name, container) =>
        rule(
            `${container} .p-${name}-header`,
            `background: ${variable(`${name}.header.background`)}; color: ${variable(`${name}.header.color`)}; border-bottom: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.header.borderColor`)}; padding: ${variable(`${name}.header.padding`)}; gap: ${variable(`${name}.header.gap`)};`
        );

    const filterCss = (name, container) => {
        // The InputText root carries provider attributes too. Include its input
        // class so these component overrides win the base InputText selectors.
        const selector = `${container} .p-${name}-filter.p-inputtext`;

        return [
            fieldCss({ name, selector, part: 'filter' }),
            rule(selector, `padding: ${variable(`${name}.filter.paddingY`)} calc(${variable(`${name}.filter.paddingX`)} + 1.5rem) ${variable(`${name}.filter.paddingY`)} ${variable(`${name}.filter.paddingX`)};`),
            rule(`${selector}::placeholder`, `color: ${variable(`${name}.filter.placeholderColor`)};`),
            rule(`${container} .p-${name}-filter-icon`, `color: ${variable(`${name}.filter.iconColor`)}; right: ${variable(`${name}.filter.paddingX`)};`)
        ].join('\n');
    };

    const closeCss = (name) =>
        [
            rule(
                `.p-${name}-panel .p-${name}-close`,
                `color: ${variable(`${name}.closeButton.color`)}; background: transparent; border: 0; width: ${variable(`${name}.closeButton.size`)}; height: ${variable(`${name}.closeButton.size`)}; border-radius: ${variable(`${name}.closeButton.borderRadius`)};`
            ),
            rule(`.p-${name}-panel .p-${name}-close:not(:disabled):hover`, `color: ${variable(`${name}.closeButton.hoverColor`)}; background: ${variable(`${name}.closeButton.hoverBackground`)};`),
            rule(`.p-${name}-panel .p-${name}-close:focus-visible`, ring(`${name}.closeButton.focusRing`))
        ].join('\n');
    const tokenCss = (name) =>
        rule(
            `.p-${name} .p-${name}-token`,
            `background: ${variable(`${name}.token.background`)}; color: ${variable(`${name}.token.color`)}; border-radius: ${variable(`${name}.token.borderRadius`)}; padding: ${variable(`${name}.token.paddingY`)} ${variable(`${name}.token.paddingX`)}; gap: ${variable(`${name}.token.gap`)}; margin: ${variable(`${name}.token.margin`)};`
        );

    const checkboxCss = ({
        name,
        root,
        box,
        checkedRoot = `${root}.p-highlight`,
        disabledRoot = `${root}.p-disabled`,
        invalidRoot = `${root}.p-invalid`,
        filledRoot = `${root}.p-variant-filled:not(.p-highlight)`,
        focusSelectors = [`${root}:not(.p-disabled):has(.p-checkbox-input:focus-visible) ${box}`],
        part = 'root'
    }) => {
        const path = `${name}.${part}`;

        return [
            rule(root, `width: ${variable(`${path}.width`)}; height: ${variable(`${path}.height`)};`),
            rule(
                `${root} ${box}`,
                `background: ${variable(`${path}.background`)}; border: ${variable('border.strong-width')} ${variable('border.style')} ${variable(`${path}.borderColor`)}; color: ${variable(`${path}.color`)}; width: ${variable(`${path}.width`)}; height: ${variable(`${path}.height`)}; border-radius: ${variable(`${path}.borderRadius`)}; transition: background ${variable(`${path}.transitionDuration`)}, border-color ${variable(`${path}.transitionDuration`)};`
            ),
            rule(`${filledRoot} ${box}`, `background: ${variable(`${path}.filledBackground`)};`),
            rule(`${root}:not(.p-disabled):not(.p-highlight):hover ${box}`, `border-color: ${variable(`${path}.hoverBorderColor`)};`),
            rule(`${checkedRoot} ${box}`, `background: ${variable(`${path}.checkedBackground`)}; border-color: ${variable(`${path}.checkedBorderColor`)}; color: ${variable(`${path}.checkedColor`)};`),
            rule(`${checkedRoot}:not(.p-disabled):hover ${box}`, `background: ${variable(`${path}.checkedHoverBackground`)}; border-color: ${variable(`${path}.checkedHoverBorderColor`)};`),
            rule(focusSelectors, `border-color: ${variable(`${path}.focusBorderColor`)}; ${ring(`${path}.focusRing`)}`),
            rule(`${invalidRoot}.p-invalid.p-invalid ${box}`, `border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-ring-color: ${variable(`${path}.invalidBorderColor`)};`),
            rule(disabledRoot, `opacity: ${variable(`${path}.disabledOpacity`)};`)
        ].join('\n');
    };

    const toggleButtonSelectedHover = '.p-togglebutton.p-highlight:not(.p-disabled):has(> .p-togglebutton-input:hover) > .p-button.p-button.p-button.p-button';
    const buttonCss = ({ name, path, button, checkedButton, checkedHoverButton, enabledButton, focusSelector, invalidButton, disabledButton }) =>
        [
            // Repeat .p-button to outrank the base Button state selectors, whose
            // :not() classes also contribute specificity after provider scoping.
            rule(
                button,
                `background: ${variable(`${path}.background`)}; border: ${variable('border.width')} ${variable('border.style')} ${variable(`${path}.borderColor`)}; color: ${variable(`${path}.color`)}; border-radius: ${variable(`${path}.borderRadius`)}; padding: ${variable(`${path}.paddingY`)} ${variable(`${path}.paddingX`)};`
            ),
            rule(`${enabledButton}:hover`, `background: ${variable(`${path}.hoverBackground`)}; border-color: ${variable(`${path}.hoverBorderColor`)};`),
            rule(checkedButton, `background: ${variable(`${path}.selectedBackground`)}; border-color: ${variable(`${path}.selectedBorderColor`)}; color: ${variable(`${path}.selectedColor`)};`),
            rule(`${checkedHoverButton}:hover`, `background: ${variable(`${path}.selectedHoverBackground`)}; border-color: ${variable(`${path}.selectedHoverBorderColor`)};`),
            rule(focusSelector, `border-color: ${variable(`${path}.focusBorderColor`)}; ${ring(`${path}.focusRing`)}`),
            rule(invalidButton, `border-color: ${variable(`${path}.invalidBorderColor`)}; ${property(`${path}.focusRing.color`)}: ${variable(`${path}.invalidBorderColor`)};`),
            rule(disabledButton, `opacity: ${variable(`${path}.disabledOpacity`)};`),
            rule(`${button} .p-button-label`, `color: ${variable(`${name}.label.color`)}; font-weight: ${variable(`${name}.label.fontWeight`)};`),
            rule(`${checkedButton} .p-button-label`, `color: ${variable(`${name}.label.selectedColor`)};`),
            rule(`${enabledButton}:hover .p-button-label`, `color: ${variable(`${name}.label.hoverColor`)};`),
            rule(`${checkedHoverButton}:hover .p-button-label`, `color: ${variable(`${name}.label.selectedHoverColor`)};`)
        ].join('\n');

    return [
        ...['multiselect', 'treeselect', 'cascadeselect'].map(selectCss),
        ...shadowedSelectionRoots.map((name) => rule(rootFocusSelector(name), `box-shadow: ${rootFocusShadow(name)};`)),
        ...selectionRoots.flatMap((name) => [
            rule(invalidRootFocus(name), `box-shadow: ${invalidRootFocusShadow(name)};`),
            rule(filledInvalidRootFocus(name), `box-shadow: var(${property(`${name}.root.filledInvalidFocusShadow`)}, ${invalidRootFocusShadow(name)});`),
            rule(`${invalidRootFocus(name)}${keyboardFocus}`, `outline: ${invalidKeyboardOutline(name)};`),
            rule(
                filledInvalidRootFocus(name).map((selector) => selector + keyboardFocus),
                `outline: var(${property(`${name}.root.filledInvalidKeyboardOutline`)}, ${invalidKeyboardOutline(name)});`
            )
        ]),
        `@media (forced-colors: active) {\n${rule(
            selectionRoots.flatMap((name) => [rootFocusSelector(name), invalidRootFocus(name), ...filledInvalidRootFocus(name)].map((selector) => selector + keyboardFocus)),
            'outline: 2px solid Highlight; outline-offset: 2px;'
        )}\n}`,
        rule('.p-cascadeselect', `border-width: var(--${prefix}-cascadeselect-root-border-width, ${variable('border.width')});`),
        rule('.p-cascadeselect:not(.p-disabled):not(:disabled).p-focus', `box-shadow: var(--${prefix}-cascadeselect-root-focus-shadow, none);`),
        rule(['div.p-cascadeselect-panel', 'ul.p-cascadeselect-panel.p-cascadeselect-sublist'], `border-width: var(--${prefix}-cascadeselect-panel-border-width, ${variable('border.width')});`),
        fieldCss({ name: 'listbox', selector: '.p-listbox', focus: ':focus-within' }),
        rule('.p-listbox', 'box-shadow: none;'),
        optionsCss({ name: 'multiselect', selector: '.p-multiselect-panel .p-multiselect-item' }),
        optionsCss({ name: 'listbox', selector: '.p-listbox .p-listbox-item', enabledSelector: '.p-listbox:not(.p-disabled) .p-listbox-item' }),
        groupedOptionsCss('multiselect', '.p-multiselect-panel'),
        groupedOptionsCss('listbox', '.p-listbox'),
        ...['multiselect', 'treeselect'].flatMap((name) => [
            headerCss(name, `.p-${name}-panel`),
            filterCss(name, `.p-${name}-panel`),
            closeCss(name),
            tokenCss(name),
            checkboxCss({ name, root: `.p-${name}-panel .p-checkbox`, box: '.p-checkbox-box', part: 'checkbox' })
        ]),
        headerCss('listbox', '.p-listbox'),
        filterCss('listbox', '.p-listbox'),
        rule('.p-listbox.p-disabled .p-listbox-filter.p-inputtext', 'opacity: 1;'),
        rule('.p-multiselect .p-multiselect-token-icon', `color: ${variable('multiselect.token.removeIconColor')};`),
        rule('.p-multiselect:not(.p-disabled) .p-multiselect-token-icon:hover', `color: ${variable('multiselect.token.removeIconHoverColor')};`),
        rule('.p-multiselect-panel.p-multiselect-inline', 'border: 0; box-shadow: none;'),
        rule('.p-treeselect.p-variant-filled:not(.p-disabled):not(:disabled).p-focus', `background: var(${property('treeselect.root.filledFocusBackground')}, ${variable('treeselect.root.filledBackground')});`),
        rule('.p-treeselect .p-treeselect-label', `padding-inline-end: calc(${variable('treeselect.label.paddingX')} + var(--${prefix}-treeselect-active-clearance, 0px));`),
        rule('.p-treeselect:not(.p-treeselect-chip):dir(ltr):has(> .p-treeselect-clear-icon) .p-treeselect-label', `--${prefix}-treeselect-active-clearance: var(${property('treeselect.label.clearance')}, 0px);`),
        rule('.p-treeselect-panel .p-tree', `background: transparent; border: 0; padding: ${variable('treeselect.tree.padding')};`),
        rule('.p-treeselect-panel .p-treenode-children', `padding-inline-start: ${variable('treeselect.tree.indent')};`),
        optionsCss({
            name: 'treeselect',
            part: 'node',
            selector: '.p-treeselect-panel .p-treenode-content',
            focusSelectors: ['.p-treeselect-panel .p-treenode:focus-visible > .p-treenode-content', '.p-treeselect-panel .p-treenode-content:focus-visible'],
            selectedFocusSelectors: ['.p-treeselect-panel .p-treenode:focus-visible > .p-treenode-content.p-highlight', '.p-treeselect-panel .p-treenode-content.p-highlight:focus-visible']
        }),
        rule('.p-treeselect-panel .p-treenode-content.p-highlight:not(.p-disabled):hover', `color: var(${property('treeselect.node.selectedHoverColor')}, ${variable('treeselect.node.selectedColor')});`),
        rule('.p-treeselect-panel .p-treenode:focus-visible > .p-treenode-content.p-highlight:not(.p-disabled)', `color: var(${property('treeselect.node.selectedFocusColor')}, ${variable('treeselect.node.selectedColor')});`),
        rule(
            [
                '.p-treeselect-panel .p-treenode:focus > .p-treenode-content',
                '.p-treeselect-panel .p-treenode:focus-visible > .p-treenode-content.p-highlight:not(.p-disabled)',
                '.p-treeselect-panel .p-treenode:focus-visible > .p-treenode-content:not(.p-highlight):not(.p-disabled)'
            ],
            `box-shadow: ${variable('treeselect.node.legacyFocusShadow')};`
        ),
        rule('.p-treeselect-panel .p-treenode-content', `gap: ${variable('treeselect.node.gap')};`),
        rule(
            '.p-treeselect-panel .p-tree-toggler',
            `color: ${variable('treeselect.toggler.color')}; background: transparent; border: 0; width: ${variable('treeselect.toggler.size')}; height: ${variable('treeselect.toggler.size')}; border-radius: ${variable('treeselect.toggler.borderRadius')};`
        ),
        rule('.p-treeselect-panel .p-treenode-content:not(.p-disabled) .p-tree-toggler:hover', `color: ${variable('treeselect.toggler.hoverColor')}; background: ${variable('treeselect.toggler.hoverBackground')};`),
        rule('.p-treeselect-panel .p-tree-toggler:focus-visible', ring('treeselect.toggler.focusRing')),
        rule('.p-treeselect-panel .p-treenode-icon', `color: ${variable('treeselect.nodeIcon.color')};`),
        rule('.p-treeselect-panel .p-treenode-content.p-highlight .p-treenode-icon', `color: ${variable('treeselect.nodeIcon.selectedColor')};`),
        rule(
            ['.p-treeselect-panel .p-treeselect-empty-message', '.p-treeselect-panel .p-tree-empty-message'],
            `color: ${variable('treeselect.emptyMessage.color')}; padding: ${variable('treeselect.emptyMessage.paddingY')} ${variable('treeselect.emptyMessage.paddingX')};`
        ),
        rule('.p-treeselect-panel .p-tree-empty-message > .p-treenode-content', `color: ${variable('treeselect.emptyMessage.color')};`),
        optionsCss({
            name: 'cascadeselect',
            selector: '.p-cascadeselect-panel .p-cascadeselect-item > .p-cascadeselect-item-content',
            enabledSelector: '.p-cascadeselect-panel .p-cascadeselect-item:not(.p-highlight):not(.p-disabled) > .p-cascadeselect-item-content',
            focusSelectors: ['.p-cascadeselect-panel .p-cascadeselect-item:not(.p-highlight) > .p-cascadeselect-item-content:focus-visible'],
            selectedFocusSelectors: ['.p-cascadeselect-panel .p-cascadeselect-item.p-highlight > .p-cascadeselect-item-content:focus-visible']
        }),
        rule('.p-cascadeselect-panel .p-cascadeselect-items:not(.p-cascadeselect-sublist)', 'background: transparent; color: inherit; border: 0; border-radius: 0; box-shadow: none; padding: 0;'),
        rule('.p-cascadeselect-panel .p-cascadeselect-item.p-cascadeselect-item', 'background: transparent; color: inherit; border: 0; border-radius: 0;'),
        // CascadeSelect puts its highlight class on the list item, while focus
        // and its padded hit target belong to the immediate content child.
        rule('.p-cascadeselect-panel .p-cascadeselect-item.p-highlight > .p-cascadeselect-item-content', `background: ${variable('cascadeselect.option.selectedBackground')}; color: ${variable('cascadeselect.option.selectedColor')};`),
        rule('.p-cascadeselect-panel .p-cascadeselect-item.p-highlight > .p-cascadeselect-item-content:hover', `background: ${variable('cascadeselect.option.selectedHoverBackground')};`),
        rule('.p-cascadeselect-panel .p-cascadeselect-item.p-disabled > .p-cascadeselect-item-content', `opacity: ${variable('cascadeselect.option.disabledOpacity')};`),
        rule('.p-cascadeselect-panel .p-cascadeselect-group-icon', `color: ${variable('cascadeselect.groupIcon.color')}; width: ${variable('cascadeselect.groupIcon.size')}; height: ${variable('cascadeselect.groupIcon.size')};`),
        rule('.p-cascadeselect-panel .p-cascadeselect-item.p-highlight > .p-cascadeselect-item-content > .p-cascadeselect-group-icon', `color: ${variable('cascadeselect.groupIcon.selectedColor')};`),
        rule('.p-slider', `background: ${variable('slider.root.background')}; border-radius: ${variable('slider.root.borderRadius')}; transition: background ${variable('slider.root.transitionDuration')};`),
        rule('.p-slider.p-slider-horizontal', `height: ${variable('slider.root.size')};`),
        rule('.p-slider.p-slider-vertical', `width: ${variable('slider.root.size')};`),
        rule('.p-slider:not(.p-disabled):hover', `background: ${variable('slider.root.hoverBackground')};`),
        rule('.p-slider .p-slider-range', `background: ${variable('slider.range.background')}; border-radius: inherit;`),
        rule('.p-slider:not(.p-disabled):hover .p-slider-range', `background: ${variable('slider.range.hoverBackground')};`),
        rule(
            '.p-slider .p-slider-handle',
            `background: ${variable('slider.handle.background')}; border: ${variable('border.strong-width')} ${variable('border.style')} ${variable('slider.handle.borderColor')}; border-radius: ${variable('slider.handle.borderRadius')}; width: ${variable('slider.handle.width')}; height: ${variable('slider.handle.height')}; transition: background ${variable('slider.root.transitionDuration')}, border-color ${variable('slider.root.transitionDuration')};`
        ),
        rule('.p-slider.p-slider-horizontal .p-slider-handle', `margin-left: calc(${variable('slider.handle.width')} / -2); margin-top: calc(${variable('slider.handle.height')} / -2);`),
        rule('.p-slider.p-slider-vertical .p-slider-handle', `margin-left: calc(${variable('slider.handle.width')} / -2); margin-bottom: calc(${variable('slider.handle.height')} / -2);`),
        rule('.p-slider:not(.p-disabled) .p-slider-handle:hover', `background: ${variable('slider.handle.hoverBackground')}; border-color: ${variable('slider.handle.hoverBorderColor')};`),
        rule(
            ['.p-slider:not(.p-disabled) .p-slider-handle:active', '.p-slider:not(.p-disabled) .p-slider-handle.p-slider-handle-active'],
            `background: ${variable('slider.handle.activeBackground')}; border-color: ${variable('slider.handle.activeBorderColor')};`
        ),
        rule('.p-slider:not(.p-disabled) .p-slider-handle:focus-visible', `${ring('slider.handle.focusRing')} box-shadow: var(${property('slider.handle.focusShadow')}, none);`),
        rule('.p-slider.p-disabled', `opacity: ${variable('slider.root.disabledOpacity')};`),
        rule('.p-rating', `gap: ${variable('rating.root.gap')};`),
        rule('.p-rating .p-rating-item', `border-radius: ${variable('rating.item.borderRadius')};`),
        rule(['.p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item:focus-visible', '.p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item.p-focus'], ring('rating.item.focusRing')),
        rule('.p-rating .p-rating-icon', `color: ${variable('rating.icon.color')}; width: ${variable('rating.icon.size')}; height: ${variable('rating.icon.size')}; font-size: ${variable('rating.icon.size')};`),
        rule('.p-rating .p-rating-item.p-rating-item-active .p-rating-icon', `color: ${variable('rating.icon.activeColor')};`),
        rule('.p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item:hover .p-rating-icon', `color: ${variable('rating.icon.hoverColor')};`),
        rule('.p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item.p-rating-item-active:hover .p-rating-icon', `color: ${variable('rating.icon.activeHoverColor')};`),
        rule('.p-rating .p-rating-icon.p-rating-cancel', `color: ${variable('rating.cancelIcon.color')};`),
        rule('.p-rating:not(.p-disabled):not(.p-readonly) .p-rating-cancel-item:hover .p-rating-icon.p-rating-cancel', `color: ${variable('rating.cancelIcon.hoverColor')};`),
        `@media (forced-colors: active) {
    .p-rating .p-rating-icon,
    .p-rating .p-rating-item.p-rating-item-active .p-rating-icon,
    .p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item:hover .p-rating-icon,
    .p-rating:not(.p-disabled):not(.p-readonly) .p-rating-item.p-rating-item-active:hover .p-rating-icon,
    .p-rating .p-rating-icon.p-rating-cancel,
    .p-rating:not(.p-disabled):not(.p-readonly) .p-rating-cancel-item:hover .p-rating-icon.p-rating-cancel {
        color: CanvasText;
    }
}`,
        rule('.p-rating.p-disabled', `opacity: ${variable('rating.root.disabledOpacity')};`),
        rule('.p-knob > svg', `border-radius: ${variable('knob.root.borderRadius')};`),
        rule('.p-knob:not(.p-disabled) > svg:focus-visible', ring('knob.root.focusRing')),
        `@media (forced-colors: active) {
    .p-knob:not(.p-disabled) > svg:focus-visible {
        outline-color: CanvasText;
    }
}`,
        // CSS wins SVG presentation attributes; !important also makes token
        // overrides work when passthrough supplies inline stroke/fill styles.
        // Apply theme colors only to the SVG attributes used by the legacy defaults.
        // Explicit color props and pass-through attributes keep their own SVG paint.
        rule('.p-knob .p-knob-range', `stroke-linecap: ${variable('knob.range.strokeLinecap')};`),
        rule('.p-knob .p-knob-value', `stroke-linecap: ${variable('knob.value.strokeLinecap')};`),
        rule('.p-knob .p-knob-text', `font-size: ${variable('knob.text.fontSize')};`),
        rule('.p-knob .p-knob-range:where([stroke="var(--surface-border, LightGray)"])', `stroke: ${variable('knob.range.color')} !important;`),
        rule('.p-knob .p-knob-value:where([stroke="var(--primary-color, Black)"])', `stroke: ${variable('knob.value.color')} !important;`),
        rule('.p-knob:not(.p-disabled):hover .p-knob-range:where([stroke="var(--surface-border, LightGray)"])', `stroke: ${variable('knob.range.hoverColor')} !important;`),
        rule('.p-knob:not(.p-disabled):hover .p-knob-value:where([stroke="var(--primary-color, Black)"])', `stroke: ${variable('knob.value.hoverColor')} !important;`),
        rule('.p-knob .p-knob-text:where([fill="var(--text-color-secondary, Black)"])', `fill: ${variable('knob.text.color')} !important;`),
        rule('.p-knob.p-disabled', `opacity: ${variable('knob.root.disabledOpacity')};`),
        checkboxCss({
            name: 'tristatecheckbox',
            root: '.p-tristatecheckbox.p-checkbox',
            box: '> .p-checkbox-box',
            focusSelectors: ['.p-tristatecheckbox.p-checkbox:not(.p-disabled):has(> .p-checkbox-box:focus-visible) > .p-checkbox-box', '.p-tristatecheckbox.p-checkbox:not(.p-disabled):has(> .p-checkbox-input:focus-visible) > .p-checkbox-box']
        }),
        rule(
            '.p-tristatecheckbox.p-highlight:has(> .p-checkbox-input[value="false"]) > .p-checkbox-box',
            `background: ${variable('tristatecheckbox.unchecked.background')}; border-color: ${variable('tristatecheckbox.unchecked.borderColor')}; color: ${variable('tristatecheckbox.unchecked.color')};`
        ),
        rule(
            '.p-tristatecheckbox.p-highlight:not(.p-disabled):has(> .p-checkbox-input[value="false"]):hover > .p-checkbox-box',
            `background: ${variable('tristatecheckbox.unchecked.hoverBackground')}; border-color: ${variable('tristatecheckbox.unchecked.hoverBorderColor')};`
        ),
        rule(
            [
                '.p-tristatecheckbox.p-checkbox:not(.p-disabled):has(> .p-checkbox-box:focus-visible) > .p-checkbox-box.p-checkbox-box',
                '.p-tristatecheckbox.p-checkbox:not(.p-disabled):has(> .p-checkbox-input:focus-visible) > .p-checkbox-box.p-checkbox-box'
            ],
            `border-color: ${variable('tristatecheckbox.root.focusBorderColor')}; ${ring('tristatecheckbox.root.focusRing')}`
        ),
        rule('.p-tristatecheckbox.p-checkbox.p-invalid.p-invalid.p-invalid > .p-checkbox-box.p-checkbox-box', `border-color: ${variable('tristatecheckbox.root.invalidBorderColor')};`),
        rule('.p-tristatecheckbox.p-checkbox .p-checkbox-icon', `width: ${variable('tristatecheckbox.icon.size')}; height: ${variable('tristatecheckbox.icon.size')}; font-size: ${variable('tristatecheckbox.icon.size')};`),
        checkboxCss({ name: 'multistatecheckbox', root: '.p-multistatecheckbox > .p-checkbox', box: '> .p-checkbox-box', filledRoot: '.p-multistatecheckbox.p-variant-filled > .p-checkbox:not(.p-highlight)' }),
        rule('.p-multistatecheckbox > .p-checkbox .p-checkbox-icon', `width: ${variable('multistatecheckbox.icon.size')}; height: ${variable('multistatecheckbox.icon.size')}; font-size: ${variable('multistatecheckbox.icon.size')};`),
        // Authored graphics historically inherited the box ink, unlike the default glyphs.
        ...[
            ['tristatecheckbox', '.p-tristatecheckbox.p-checkbox'],
            ['multistatecheckbox', '.p-multistatecheckbox > .p-checkbox']
        ].map(([name, root]) => rule(`:where(${root}.p-highlight:not(.p-disabled):not(:hover) > .p-checkbox-box > :not(.p-checkbox-icon))`, `color: var(${property(`${name}.icon.customSelectedColor`)}, inherit);`)),
        ...['checkbox', 'radiobutton'].flatMap((name) => [
            rule(`.p-${name}.p-variant-filled:not(.p-highlight) > .p-${name}-box`, `background: ${variable(`${name}.root.filledBackground`)};`),
            rule(`.p-${name}.p-disabled`, `opacity: ${variable(`${name}.root.disabledOpacity`)};`),
            rule(`.p-${name}:not(.p-disabled):has(> .p-${name}-input:focus-visible) > .p-${name}-box`, ring(`${name}.root.focusRing`)),
            rule(`.p-${name}.p-invalid.p-invalid.p-invalid > .p-${name}-box`, `border-color: ${variable(`${name}.root.invalidBorderColor`)}; ${property(`${name}.root.focusRing.color`)}: ${variable(`${name}.root.invalidBorderColor`)};`),
            rule(`.p-${name} .p-${name}-icon`, `width: ${variable(`${name}.icon.size`)}; height: ${variable(`${name}.icon.size`)}; font-size: ${variable(`${name}.icon.size`)};`)
        ]),
        rule('.p-checkbox.p-invalid.p-invalid.p-highlight > .p-checkbox-box', `background: ${variable('checkbox.root.invalidCheckedBackground')}; color: ${variable('checkbox.root.invalidCheckedColor')};`),
        rule('.p-checkbox.p-invalid.p-invalid.p-highlight > .p-checkbox-box .p-checkbox-icon', `color: ${variable('checkbox.root.invalidCheckedColor')};`),
        rule('.p-checkbox.p-invalid.p-invalid:not(.p-disabled):has(> .p-checkbox-input:hover) > .p-checkbox-box', `border-color: ${variable('checkbox.root.invalidHoverBorderColor')};`),
        rule('.p-checkbox.p-invalid.p-invalid.p-highlight:not(.p-disabled):has(> .p-checkbox-input:hover) > .p-checkbox-box', `background: ${variable('checkbox.root.invalidCheckedHoverBackground')};`),
        rule(
            '.p-checkbox.p-invalid.p-invalid:not(.p-disabled):has(> .p-checkbox-input:focus-visible) > .p-checkbox-box',
            `border-color: ${variable('checkbox.root.invalidFocusColor')}; outline-color: ${variable('checkbox.root.invalidFocusColor')}; box-shadow: none;`
        ),
        rule('.p-radiobutton .p-radiobutton-icon', `background: ${variable('radiobutton.icon.color')}; border-radius: ${variable('radiobutton.icon.borderRadius')};`),
        rule('.p-inputswitch.p-disabled', `opacity: ${variable('inputswitch.root.disabledOpacity')};`),
        rule('.p-inputswitch .p-inputswitch-slider', `border: ${variable('border.width')} ${variable('border.style')} ${variable('inputswitch.root.borderColor')};`),
        rule(
            '.p-inputswitch:not(.p-disabled):not(.p-invalid):not(.p-highlight):not(:has(> .p-inputswitch-input:focus-visible)):has(> .p-inputswitch-input:hover) > .p-inputswitch-slider',
            `border-color: var(${property('inputswitch.root.hoverBorderColor')}, ${variable('inputswitch.root.borderColor')});`
        ),
        rule(
            '.p-inputswitch:not(.p-disabled):not(.p-highlight):has(> .p-inputswitch-input:hover) > .p-inputswitch-slider:before',
            `background: var(${property('inputswitch.root.hoverHandleBackground')}, ${variable('inputswitch.root.handleBackground')});`
        ),
        rule('.p-inputswitch:not(.p-disabled):has(> .p-inputswitch-input:focus-visible) > .p-inputswitch-slider', ring('inputswitch.root.focusRing')),
        rule(
            '.p-inputswitch.p-invalid.p-invalid.p-invalid .p-inputswitch-slider',
            `border-color: ${variable('inputswitch.root.invalidBorderColor')}; ${property('inputswitch.root.focusRing.color')}: ${variable('inputswitch.root.invalidBorderColor')}; ${property('inputswitch.root.focusBorderColor')}: ${variable('inputswitch.root.invalidBorderColor')};`
        ),
        rule(
            '.p-inputswitch .p-inputswitch-slider:before',
            `width: ${variable('inputswitch.handle.size')}; height: ${variable('inputswitch.handle.size')}; left: ${variable('inputswitch.handle.offset')}; margin-top: calc(${variable('inputswitch.handle.size')} / -2); border-radius: ${variable('inputswitch.handle.borderRadius')}; transition: transform ${variable('inputswitch.handle.transitionDuration')};`
        ),
        rule(
            '.p-inputswitch.p-highlight .p-inputswitch-slider:before',
            `transform: translateX(calc(${variable('inputswitch.root.width')} - ${variable('inputswitch.handle.size')} - 2 * ${variable('inputswitch.handle.offset')} + ${variable('inputswitch.handle.checkedTravelAdjustment')}));`
        ),
        rule('.p-selectbutton', `display: inline-flex; gap: ${variable('selectButton.root.gap')};`),
        buttonCss({
            name: 'selectButton',
            path: 'selectButton.button',
            button: '.p-selectbutton > .p-button.p-button.p-button.p-button',
            enabledButton: '.p-selectbutton > .p-button.p-button.p-button.p-button:not(.p-disabled)',
            checkedButton: '.p-selectbutton > .p-button.p-button.p-button.p-button.p-highlight',
            checkedHoverButton: '.p-selectbutton > .p-button.p-button.p-button.p-button.p-highlight:not(.p-disabled)',
            focusSelector: ['.p-selectbutton > .p-button.p-button.p-button.p-button:not(.p-disabled):focus-visible', '.p-selectbutton > .p-button.p-button.p-button.p-button:not(.p-disabled).p-focus'],
            invalidButton: '.p-selectbutton.p-invalid.p-invalid.p-invalid > .p-button.p-button.p-button.p-button',
            disabledButton: '.p-selectbutton > .p-button.p-button.p-button.p-button.p-disabled'
        }),
        rule('.p-selectbutton > .p-button.p-button.p-button.p-button.p-highlight:not(.p-disabled):hover', `color: ${variable('selectButton.label.selectedHoverColor')};`),
        rule('.p-selectbutton > .p-button.p-button.p-button.p-button:not(:first-child):not(:last-child)', 'border-radius: 0;'),
        rule('.p-selectbutton > .p-button.p-button.p-button.p-button:first-child:not(:last-child)', 'border-top-right-radius: 0; border-bottom-right-radius: 0;'),
        rule('.p-selectbutton > .p-button.p-button.p-button.p-button:last-child:not(:first-child)', 'border-top-left-radius: 0; border-bottom-left-radius: 0;'),
        buttonCss({
            name: 'toggleButton',
            path: 'toggleButton.root',
            button: '.p-togglebutton > .p-button.p-button.p-button.p-button',
            enabledButton: '.p-togglebutton:not(.p-disabled) > .p-button.p-button.p-button.p-button',
            checkedButton: '.p-togglebutton.p-highlight > .p-button.p-button.p-button.p-button',
            checkedHoverButton: '.p-togglebutton.p-highlight:not(.p-disabled) > .p-button.p-button.p-button.p-button',
            focusSelector: '.p-togglebutton:not(.p-disabled):has(> .p-togglebutton-input:focus-visible) > .p-button.p-button.p-button.p-button',
            invalidButton: '.p-togglebutton.p-invalid.p-invalid.p-invalid > .p-button.p-button.p-button.p-button',
            disabledButton: '.p-togglebutton.p-disabled'
        }),
        rule(
            '.p-togglebutton > .p-button .p-button-icon',
            `color: ${variable('toggleButton.icon.color')}; width: ${variable('toggleButton.icon.size')}; height: ${variable('toggleButton.icon.size')}; font-size: ${variable('toggleButton.icon.size')};`
        ),
        rule('.p-togglebutton.p-highlight > .p-button .p-button-icon', `color: ${variable('toggleButton.icon.selectedColor')};`),
        rule(toggleButtonSelectedHover, `color: ${variable('toggleButton.root.selectedHoverColor')};`),
        rule(`${toggleButtonSelectedHover} .p-button-label`, `color: ${variable('toggleButton.label.selectedHoverColor')};`),
        rule(`${toggleButtonSelectedHover} .p-button-icon`, `color: ${variable('toggleButton.icon.selectedHoverColor')};`),
        rule('.p-togglebutton > .p-button .p-button-icon-left', `margin-right: ${variable('toggleButton.icon.gap')};`),
        rule('.p-togglebutton > .p-button .p-button-icon-right', `margin-left: ${variable('toggleButton.icon.gap')};`),
        rule('.p-togglebutton > .p-button.p-button.p-button.p-button.p-button-icon-only', 'padding-inline: 0;'),
        rule('.p-togglebutton > .p-button.p-button-icon-only .p-button-icon', 'flex-shrink: 0; margin-inline: 0;'),
        '@media (forced-colors: none) {\n' +
            [
                ['checkbox.root', '.p-checkbox.p-invalid.p-invalid:not(.p-disabled):has(> .p-checkbox-input:focus-visible) > .p-checkbox-box', 'checkbox.root.invalidFocusColor'],
                ['inputswitch.root', '.p-inputswitch.p-invalid.p-invalid:not(.p-disabled):has(> .p-inputswitch-input:focus-visible) > .p-inputswitch-slider'],
                ['toggleButton.root', '.p-togglebutton.p-invalid.p-invalid:not(.p-disabled):has(> .p-togglebutton-input:focus-visible) > .p-button.p-button.p-button.p-button'],
                ['selectButton.button', '.p-selectbutton.p-invalid.p-invalid:not(.p-disabled) > .p-button.p-button.p-button.p-button:not(.p-disabled):focus-visible']
            ]
                .map(([path, selector, fallback = path + '.focusRing.color']) => rule(selector, 'outline-color: var(' + property(path + '.invalidKeyboardFocusColor') + ', ' + variable(fallback) + ');'))
                .join('\n') +
            '\n}'
    ].join('\n');
};
