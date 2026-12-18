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
    const rootFocusSelector = (name) => `.p-${name}:not(.mantle-disabled):not(:disabled).mantle-focus`;
    const keyboardFocus = ':is(:focus-visible, :has(:focus-visible))';
    const invalidRootFocus = (name) => `${rootFocusSelector(name)}.mantle-invalid`;
    const filledInvalidRootFocus = (name) => [`:is(.mantle-input-filled,.p-input-filled) ${invalidRootFocus(name)}`, `${invalidRootFocus(name)}.mantle-variant-filled`];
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
            rule(`${selector}:not(.mantle-disabled):not(:disabled):hover`, `border-color: ${variable(`${path}.hoverBorderColor`)};`),
            rule(`${selector}.mantle-variant-filled`, `background: ${variable(`${path}.filledBackground`)};`),
            rule(`${selector}:not(.mantle-disabled):not(:disabled)${focus}`, `border-color: ${variable(`${path}.focusBorderColor`)}; ${ring(`${path}.focusRing`)}`),
            rule(
                `${selector}.mantle-invalid.mantle-invalid.mantle-invalid`,
                `border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-ring-color: ${variable(`${path}.invalidBorderColor`)};`
            ),
            rule([`${selector}.mantle-disabled`, `${selector}:disabled`], `opacity: ${variable(`${path}.disabledOpacity`)};`)
        ].join('\n');
    };

    const panelCss = (name) =>
        rule(
            name === 'cascadeselect' ? ['div.mantle-cascadeselect-panel', 'ul.mantle-cascadeselect-panel.mantle-cascadeselect-sublist'] : `.p-${name}-panel`,
            `background: ${variable(`${name}.panel.background`)}; border: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.panel.borderColor`)}; border-radius: ${variable(`${name}.panel.borderRadius`)}; color: ${variable(`${name}.panel.color`)}; box-shadow: ${variable(`${name}.panel.shadow`)}; padding: ${variable(`${name}.panel.padding`)};`
        );
    const selectCss = (name) =>
        [
            fieldCss({ name, selector: `.p-${name}`, focus: '.mantle-focus' }),
            rule(`.p-${name} .p-${name}-label`, `color: ${variable(`${name}.label.color`)}; padding: ${variable(`${name}.label.paddingY`)} ${variable(`${name}.label.paddingX`)};`),
            rule(`.p-${name} .p-${name}-label.mantle-placeholder`, `color: ${variable(`${name}.label.placeholderColor`)};`),
            rule(`.p-${name} .p-${name}-trigger`, `color: ${variable(`${name}.trigger.color`)}; width: ${variable(`${name}.trigger.width`)};`),
            rule(`.p-${name} .p-${name}-clear-icon`, `color: ${variable(`${name}.trigger.color`)}; right: ${variable(`${name}.trigger.width`)};`),
            panelCss(name)
        ].join('\n');

    const optionsCss = ({
        name,
        selector,
        enabledSelector = selector,
        part = 'option',
        focusSelectors = [`${enabledSelector}.mantle-focus`, `${enabledSelector}:focus-visible`],
        selectedFocusSelectors = [`${enabledSelector}.mantle-highlight.mantle-focus`, `${enabledSelector}.mantle-highlight:focus-visible`]
    }) => {
        const path = `${name}.${part}`;

        return [
            rule(selector, `background: ${variable(`${path}.background`)}; color: ${variable(`${path}.color`)}; border-radius: ${variable(`${path}.borderRadius`)}; padding: ${variable(`${path}.paddingY`)} ${variable(`${path}.paddingX`)};`),
            rule(`${enabledSelector}:not(.mantle-highlight):not(.mantle-disabled):hover`, `background: ${variable(`${path}.hoverBackground`)}; color: ${variable(`${path}.hoverColor`)};`),
            rule(
                focusSelectors.map((item) => `${item}:not(.mantle-highlight):not(.mantle-disabled)`),
                `background: ${variable(`${path}.focusBackground`)}; color: ${variable(`${path}.focusColor`)}; outline: none;`
            ),
            rule(`${selector}.mantle-highlight`, `background: ${variable(`${path}.selectedBackground`)}; color: ${variable(`${path}.selectedColor`)};`),
            rule(`${enabledSelector}.mantle-highlight:not(.mantle-disabled):hover`, `background: ${variable(`${path}.selectedHoverBackground`)};`),
            rule(
                selectedFocusSelectors.map((item) => `${item}:not(.mantle-disabled)`),
                `background: ${variable(`${path}.selectedFocusBackground`)}; outline: none;`
            ),
            rule(`${selector}.mantle-disabled`, `opacity: ${variable(`${path}.disabledOpacity`)};`)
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
        const selector = `${container} .p-${name}-filter.mantle-inputtext`;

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
        checkedRoot = `${root}.mantle-highlight`,
        disabledRoot = `${root}.mantle-disabled`,
        invalidRoot = `${root}.mantle-invalid`,
        filledRoot = `${root}.mantle-variant-filled:not(.mantle-highlight)`,
        focusSelectors = [`${root}:not(.mantle-disabled):has(.mantle-checkbox-input:focus-visible) ${box}`],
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
            rule(`${root}:not(.mantle-disabled):not(.mantle-highlight):hover ${box}`, `border-color: ${variable(`${path}.hoverBorderColor`)};`),
            rule(`${checkedRoot} ${box}`, `background: ${variable(`${path}.checkedBackground`)}; border-color: ${variable(`${path}.checkedBorderColor`)}; color: ${variable(`${path}.checkedColor`)};`),
            rule(`${checkedRoot}:not(.mantle-disabled):hover ${box}`, `background: ${variable(`${path}.checkedHoverBackground`)}; border-color: ${variable(`${path}.checkedHoverBorderColor`)};`),
            rule(focusSelectors, `border-color: ${variable(`${path}.focusBorderColor`)}; ${ring(`${path}.focusRing`)}`),
            rule(`${invalidRoot}.mantle-invalid.mantle-invalid ${box}`, `border-color: ${variable(`${path}.invalidBorderColor`)}; --${prefix}-${name}-${part}-focus-ring-color: ${variable(`${path}.invalidBorderColor`)};`),
            rule(disabledRoot, `opacity: ${variable(`${path}.disabledOpacity`)};`)
        ].join('\n');
    };

    const toggleButtonSelectedHover = '.mantle-togglebutton.mantle-highlight:not(.mantle-disabled):has(> .mantle-togglebutton-input:hover) > .mantle-button.mantle-button.mantle-button.mantle-button';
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
            rule(`${button} .mantle-button-label`, `color: ${variable(`${name}.label.color`)}; font-weight: ${variable(`${name}.label.fontWeight`)};`),
            rule(`${checkedButton} .mantle-button-label`, `color: ${variable(`${name}.label.selectedColor`)};`),
            rule(`${enabledButton}:hover .mantle-button-label`, `color: ${variable(`${name}.label.hoverColor`)};`),
            rule(`${checkedHoverButton}:hover .mantle-button-label`, `color: ${variable(`${name}.label.selectedHoverColor`)};`)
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
        rule('.mantle-cascadeselect', `border-width: var(--${prefix}-cascadeselect-root-border-width, ${variable('border.width')});`),
        rule('.mantle-cascadeselect:not(.mantle-disabled):not(:disabled).mantle-focus', `box-shadow: var(--${prefix}-cascadeselect-root-focus-shadow, none);`),
        rule(['div.mantle-cascadeselect-panel', 'ul.mantle-cascadeselect-panel.mantle-cascadeselect-sublist'], `border-width: var(--${prefix}-cascadeselect-panel-border-width, ${variable('border.width')});`),
        fieldCss({ name: 'listbox', selector: '.mantle-listbox', focus: ':focus-within' }),
        rule('.mantle-listbox', 'box-shadow: none;'),
        optionsCss({ name: 'multiselect', selector: '.mantle-multi-select-panel .mantle-multi-select-item' }),
        optionsCss({ name: 'listbox', selector: '.mantle-listbox .mantle-listbox-item', enabledSelector: '.mantle-listbox:not(.mantle-disabled) .mantle-listbox-item' }),
        groupedOptionsCss('multiselect', '.mantle-multi-select-panel'),
        groupedOptionsCss('listbox', '.mantle-listbox'),
        ...['multiselect', 'treeselect'].flatMap((name) => [
            headerCss(name, `.p-${name}-panel`),
            filterCss(name, `.p-${name}-panel`),
            closeCss(name),
            tokenCss(name),
            checkboxCss({ name, root: `.p-${name}-panel .mantle-checkbox`, box: '.mantle-checkbox-box', part: 'checkbox' })
        ]),
        headerCss('listbox', '.mantle-listbox'),
        filterCss('listbox', '.mantle-listbox'),
        rule('.mantle-listbox.mantle-disabled .mantle-listbox-filter.mantle-inputtext', 'opacity: 1;'),
        rule('.mantle-multi-select .mantle-multi-select-token-icon', `color: ${variable('multiselect.token.removeIconColor')};`),
        rule('.mantle-multi-select:not(.mantle-disabled) .mantle-multi-select-token-icon:hover', `color: ${variable('multiselect.token.removeIconHoverColor')};`),
        rule('.mantle-multi-select-panel.mantle-multi-select-inline', 'border: 0; box-shadow: none;'),
        rule('.mantle-treeselect.mantle-variant-filled:not(.mantle-disabled):not(:disabled).mantle-focus', `background: var(${property('treeselect.root.filledFocusBackground')}, ${variable('treeselect.root.filledBackground')});`),
        rule('.mantle-treeselect .mantle-treeselect-label', `padding-inline-end: calc(${variable('treeselect.label.paddingX')} + var(--${prefix}-treeselect-active-clearance, 0px));`),
        rule('.mantle-treeselect:not(.mantle-treeselect-chip):dir(ltr):has(> .mantle-treeselect-clear-icon) .mantle-treeselect-label', `--${prefix}-treeselect-active-clearance: var(${property('treeselect.label.clearance')}, 0px);`),
        rule('.mantle-treeselect-panel .mantle-tree', `background: transparent; border: 0; padding: ${variable('treeselect.tree.padding')};`),
        rule('.mantle-treeselect-panel .mantle-treenode-children', `padding-inline-start: ${variable('treeselect.tree.indent')};`),
        optionsCss({
            name: 'treeselect',
            part: 'node',
            selector: '.mantle-treeselect-panel .mantle-treenode-content',
            focusSelectors: ['.mantle-treeselect-panel .mantle-treenode:focus-visible > .mantle-treenode-content', '.mantle-treeselect-panel .mantle-treenode-content:focus-visible'],
            selectedFocusSelectors: ['.mantle-treeselect-panel .mantle-treenode:focus-visible > .mantle-treenode-content.mantle-highlight', '.mantle-treeselect-panel .mantle-treenode-content.mantle-highlight:focus-visible']
        }),
        rule('.mantle-treeselect-panel .mantle-treenode-content.mantle-highlight:not(.mantle-disabled):hover', `color: var(${property('treeselect.node.selectedHoverColor')}, ${variable('treeselect.node.selectedColor')});`),
        rule('.mantle-treeselect-panel .mantle-treenode:focus-visible > .mantle-treenode-content.mantle-highlight:not(.mantle-disabled)', `color: var(${property('treeselect.node.selectedFocusColor')}, ${variable('treeselect.node.selectedColor')});`),
        rule(
            [
                '.mantle-treeselect-panel .mantle-treenode:focus > .mantle-treenode-content',
                '.mantle-treeselect-panel .mantle-treenode:focus-visible > .mantle-treenode-content.mantle-highlight:not(.mantle-disabled)',
                '.mantle-treeselect-panel .mantle-treenode:focus-visible > .mantle-treenode-content:not(.mantle-highlight):not(.mantle-disabled)'
            ],
            `box-shadow: ${variable('treeselect.node.legacyFocusShadow')};`
        ),
        rule('.mantle-treeselect-panel .mantle-treenode-content', `gap: ${variable('treeselect.node.gap')};`),
        rule(
            '.mantle-treeselect-panel .mantle-tree-toggler',
            `color: ${variable('treeselect.toggler.color')}; background: transparent; border: 0; width: ${variable('treeselect.toggler.size')}; height: ${variable('treeselect.toggler.size')}; border-radius: ${variable('treeselect.toggler.borderRadius')};`
        ),
        rule('.mantle-treeselect-panel .mantle-treenode-content:not(.mantle-disabled) .mantle-tree-toggler:hover', `color: ${variable('treeselect.toggler.hoverColor')}; background: ${variable('treeselect.toggler.hoverBackground')};`),
        rule('.mantle-treeselect-panel .mantle-tree-toggler:focus-visible', ring('treeselect.toggler.focusRing')),
        rule('.mantle-treeselect-panel .mantle-treenode-icon', `color: ${variable('treeselect.nodeIcon.color')};`),
        rule('.mantle-treeselect-panel .mantle-treenode-content.mantle-highlight .mantle-treenode-icon', `color: ${variable('treeselect.nodeIcon.selectedColor')};`),
        rule(
            ['.mantle-treeselect-panel .mantle-treeselect-empty-message', '.mantle-treeselect-panel .mantle-tree-empty-message'],
            `color: ${variable('treeselect.emptyMessage.color')}; padding: ${variable('treeselect.emptyMessage.paddingY')} ${variable('treeselect.emptyMessage.paddingX')};`
        ),
        rule('.mantle-treeselect-panel .mantle-tree-empty-message > .mantle-treenode-content', `color: ${variable('treeselect.emptyMessage.color')};`),
        optionsCss({
            name: 'cascadeselect',
            selector: '.mantle-cascadeselect-panel .mantle-cascadeselect-item > .mantle-cascadeselect-item-content',
            enabledSelector: '.mantle-cascadeselect-panel .mantle-cascadeselect-item:not(.mantle-highlight):not(.mantle-disabled) > .mantle-cascadeselect-item-content',
            focusSelectors: ['.mantle-cascadeselect-panel .mantle-cascadeselect-item:not(.mantle-highlight) > .mantle-cascadeselect-item-content:focus-visible'],
            selectedFocusSelectors: ['.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-highlight > .mantle-cascadeselect-item-content:focus-visible']
        }),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-items:not(.mantle-cascadeselect-sublist)', 'background: transparent; color: inherit; border: 0; border-radius: 0; box-shadow: none; padding: 0;'),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-cascadeselect-item', 'background: transparent; color: inherit; border: 0; border-radius: 0;'),
        // CascadeSelect puts its highlight class on the list item, while focus
        // and its padded hit target belong to the immediate content child.
        rule(
            '.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-highlight > .mantle-cascadeselect-item-content',
            `background: ${variable('cascadeselect.option.selectedBackground')}; color: ${variable('cascadeselect.option.selectedColor')};`
        ),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-highlight > .mantle-cascadeselect-item-content:hover', `background: ${variable('cascadeselect.option.selectedHoverBackground')};`),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-disabled > .mantle-cascadeselect-item-content', `opacity: ${variable('cascadeselect.option.disabledOpacity')};`),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-group-icon', `color: ${variable('cascadeselect.groupIcon.color')}; width: ${variable('cascadeselect.groupIcon.size')}; height: ${variable('cascadeselect.groupIcon.size')};`),
        rule('.mantle-cascadeselect-panel .mantle-cascadeselect-item.mantle-highlight > .mantle-cascadeselect-item-content > .mantle-cascadeselect-group-icon', `color: ${variable('cascadeselect.groupIcon.selectedColor')};`),
        rule('.mantle-slider', `background: ${variable('slider.root.background')}; border-radius: ${variable('slider.root.borderRadius')}; transition: background ${variable('slider.root.transitionDuration')};`),
        rule('.mantle-slider.mantle-slider-horizontal', `height: ${variable('slider.root.size')};`),
        rule('.mantle-slider.mantle-slider-vertical', `width: ${variable('slider.root.size')};`),
        rule('.mantle-slider:not(.mantle-disabled):hover', `background: ${variable('slider.root.hoverBackground')};`),
        rule('.mantle-slider .mantle-slider-range', `background: ${variable('slider.range.background')}; border-radius: inherit;`),
        rule('.mantle-slider:not(.mantle-disabled):hover .mantle-slider-range', `background: ${variable('slider.range.hoverBackground')};`),
        rule(
            '.mantle-slider .mantle-slider-handle',
            `background: ${variable('slider.handle.background')}; border: ${variable('border.strong-width')} ${variable('border.style')} ${variable('slider.handle.borderColor')}; border-radius: ${variable('slider.handle.borderRadius')}; width: ${variable('slider.handle.width')}; height: ${variable('slider.handle.height')}; transition: background ${variable('slider.root.transitionDuration')}, border-color ${variable('slider.root.transitionDuration')};`
        ),
        rule('.mantle-slider.mantle-slider-horizontal .mantle-slider-handle', `margin-left: calc(${variable('slider.handle.width')} / -2); margin-top: calc(${variable('slider.handle.height')} / -2);`),
        rule('.mantle-slider.mantle-slider-vertical .mantle-slider-handle', `margin-left: calc(${variable('slider.handle.width')} / -2); margin-bottom: calc(${variable('slider.handle.height')} / -2);`),
        rule('.mantle-slider:not(.mantle-disabled) .mantle-slider-handle:hover', `background: ${variable('slider.handle.hoverBackground')}; border-color: ${variable('slider.handle.hoverBorderColor')};`),
        rule(
            ['.mantle-slider:not(.mantle-disabled) .mantle-slider-handle:active', '.mantle-slider:not(.mantle-disabled) .mantle-slider-handle.mantle-slider-handle-active'],
            `background: ${variable('slider.handle.activeBackground')}; border-color: ${variable('slider.handle.activeBorderColor')};`
        ),
        rule('.mantle-slider:not(.mantle-disabled) .mantle-slider-handle:focus-visible', `${ring('slider.handle.focusRing')} box-shadow: var(${property('slider.handle.focusShadow')}, none);`),
        rule('.mantle-slider.mantle-disabled', `opacity: ${variable('slider.root.disabledOpacity')};`),
        rule('.mantle-rating', `gap: ${variable('rating.root.gap')};`),
        rule('.mantle-rating .mantle-rating-item', `border-radius: ${variable('rating.item.borderRadius')};`),
        rule(['.mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item:focus-visible', '.mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item.mantle-focus'], ring('rating.item.focusRing')),
        rule('.mantle-rating .mantle-rating-icon', `color: ${variable('rating.icon.color')}; width: ${variable('rating.icon.size')}; height: ${variable('rating.icon.size')}; font-size: ${variable('rating.icon.size')};`),
        rule('.mantle-rating .mantle-rating-item.mantle-rating-item-active .mantle-rating-icon', `color: ${variable('rating.icon.activeColor')};`),
        rule('.mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item:hover .mantle-rating-icon', `color: ${variable('rating.icon.hoverColor')};`),
        rule('.mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item.mantle-rating-item-active:hover .mantle-rating-icon', `color: ${variable('rating.icon.activeHoverColor')};`),
        rule('.mantle-rating .mantle-rating-icon.mantle-rating-cancel', `color: ${variable('rating.cancelIcon.color')};`),
        rule('.mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-cancel-item:hover .mantle-rating-icon.mantle-rating-cancel', `color: ${variable('rating.cancelIcon.hoverColor')};`),
        `@media (forced-colors: active) {
    .mantle-rating .mantle-rating-icon,
    .mantle-rating .mantle-rating-item.mantle-rating-item-active .mantle-rating-icon,
    .mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item:hover .mantle-rating-icon,
    .mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-item.mantle-rating-item-active:hover .mantle-rating-icon,
    .mantle-rating .mantle-rating-icon.mantle-rating-cancel,
    .mantle-rating:not(.mantle-disabled):not(.mantle-readonly) .mantle-rating-cancel-item:hover .mantle-rating-icon.mantle-rating-cancel {
        color: CanvasText;
    }
}`,
        rule('.mantle-rating.mantle-disabled', `opacity: ${variable('rating.root.disabledOpacity')};`),
        rule('.mantle-knob > svg', `border-radius: ${variable('knob.root.borderRadius')};`),
        rule('.mantle-knob:not(.mantle-disabled) > svg:focus-visible', ring('knob.root.focusRing')),
        `@media (forced-colors: active) {
    .mantle-knob:not(.mantle-disabled) > svg:focus-visible {
        outline-color: CanvasText;
    }
}`,
        // CSS wins SVG presentation attributes; !important also makes token
        // overrides work when passthrough supplies inline stroke/fill styles.
        // Apply theme colors only to the SVG attributes used by the legacy defaults.
        // Explicit color props and pass-through attributes keep their own SVG paint.
        rule('.mantle-knob .mantle-knob-range', `stroke-linecap: ${variable('knob.range.strokeLinecap')};`),
        rule('.mantle-knob .mantle-knob-value', `stroke-linecap: ${variable('knob.value.strokeLinecap')};`),
        rule('.mantle-knob .mantle-knob-text', `font-size: ${variable('knob.text.fontSize')};`),
        rule('.mantle-knob .mantle-knob-range:where([stroke="var(--surface-border, LightGray)"])', `stroke: ${variable('knob.range.color')} !important;`),
        rule('.mantle-knob .mantle-knob-value:where([stroke="var(--primary-color, Black)"])', `stroke: ${variable('knob.value.color')} !important;`),
        rule('.mantle-knob:not(.mantle-disabled):hover .mantle-knob-range:where([stroke="var(--surface-border, LightGray)"])', `stroke: ${variable('knob.range.hoverColor')} !important;`),
        rule('.mantle-knob:not(.mantle-disabled):hover .mantle-knob-value:where([stroke="var(--primary-color, Black)"])', `stroke: ${variable('knob.value.hoverColor')} !important;`),
        rule('.mantle-knob .mantle-knob-text:where([fill="var(--text-color-secondary, Black)"])', `fill: ${variable('knob.text.color')} !important;`),
        rule('.mantle-knob.mantle-disabled', `opacity: ${variable('knob.root.disabledOpacity')};`),
        checkboxCss({
            name: 'tristatecheckbox',
            root: '.mantle-tristatecheckbox.mantle-checkbox',
            box: '> .mantle-checkbox-box',
            focusSelectors: [
                '.mantle-tristatecheckbox.mantle-checkbox:not(.mantle-disabled):has(> .mantle-checkbox-box:focus-visible) > .mantle-checkbox-box',
                '.mantle-tristatecheckbox.mantle-checkbox:not(.mantle-disabled):has(> .mantle-checkbox-input:focus-visible) > .mantle-checkbox-box'
            ]
        }),
        rule(
            '.mantle-tristatecheckbox.mantle-highlight:has(> .mantle-checkbox-input[value="false"]) > .mantle-checkbox-box',
            `background: ${variable('tristatecheckbox.unchecked.background')}; border-color: ${variable('tristatecheckbox.unchecked.borderColor')}; color: ${variable('tristatecheckbox.unchecked.color')};`
        ),
        rule(
            '.mantle-tristatecheckbox.mantle-highlight:not(.mantle-disabled):has(> .mantle-checkbox-input[value="false"]):hover > .mantle-checkbox-box',
            `background: ${variable('tristatecheckbox.unchecked.hoverBackground')}; border-color: ${variable('tristatecheckbox.unchecked.hoverBorderColor')};`
        ),
        rule(
            [
                '.mantle-tristatecheckbox.mantle-checkbox:not(.mantle-disabled):has(> .mantle-checkbox-box:focus-visible) > .mantle-checkbox-box.mantle-checkbox-box',
                '.mantle-tristatecheckbox.mantle-checkbox:not(.mantle-disabled):has(> .mantle-checkbox-input:focus-visible) > .mantle-checkbox-box.mantle-checkbox-box'
            ],
            `border-color: ${variable('tristatecheckbox.root.focusBorderColor')}; ${ring('tristatecheckbox.root.focusRing')}`
        ),
        rule('.mantle-tristatecheckbox.mantle-checkbox.mantle-invalid.mantle-invalid.mantle-invalid > .mantle-checkbox-box.mantle-checkbox-box', `border-color: ${variable('tristatecheckbox.root.invalidBorderColor')};`),
        rule('.mantle-tristatecheckbox.mantle-checkbox .mantle-checkbox-icon', `width: ${variable('tristatecheckbox.icon.size')}; height: ${variable('tristatecheckbox.icon.size')}; font-size: ${variable('tristatecheckbox.icon.size')};`),
        checkboxCss({ name: 'multistatecheckbox', root: '.mantle-multistatecheckbox > .mantle-checkbox', box: '> .mantle-checkbox-box', filledRoot: '.mantle-multistatecheckbox.mantle-variant-filled > .mantle-checkbox:not(.mantle-highlight)' }),
        rule('.mantle-multistatecheckbox > .mantle-checkbox .mantle-checkbox-icon', `width: ${variable('multistatecheckbox.icon.size')}; height: ${variable('multistatecheckbox.icon.size')}; font-size: ${variable('multistatecheckbox.icon.size')};`),
        // Authored graphics historically inherited the box ink, unlike the default glyphs.
        ...[
            ['tristatecheckbox', '.mantle-tristatecheckbox.mantle-checkbox'],
            ['multistatecheckbox', '.mantle-multistatecheckbox > .mantle-checkbox']
        ].map(([name, root]) => rule(`:where(${root}.mantle-highlight:not(.mantle-disabled):not(:hover) > .mantle-checkbox-box > :not(.mantle-checkbox-icon))`, `color: var(${property(`${name}.icon.customSelectedColor`)}, inherit);`)),
        ...['checkbox', 'radiobutton'].flatMap((name) => [
            rule(`.p-${name}.mantle-variant-filled:not(.mantle-highlight) > .p-${name}-box`, `background: ${variable(`${name}.root.filledBackground`)};`),
            rule(`.p-${name}.mantle-disabled`, `opacity: ${variable(`${name}.root.disabledOpacity`)};`),
            rule(`.p-${name}:not(.mantle-disabled):has(> .p-${name}-input:focus-visible) > .p-${name}-box`, ring(`${name}.root.focusRing`)),
            rule(
                `.p-${name}.mantle-invalid.mantle-invalid.mantle-invalid > .p-${name}-box`,
                `border-color: ${variable(`${name}.root.invalidBorderColor`)}; ${property(`${name}.root.focusRing.color`)}: ${variable(`${name}.root.invalidBorderColor`)};`
            ),
            rule(`.p-${name} .p-${name}-icon`, `width: ${variable(`${name}.icon.size`)}; height: ${variable(`${name}.icon.size`)}; font-size: ${variable(`${name}.icon.size`)};`)
        ]),
        rule('.mantle-checkbox.mantle-invalid.mantle-invalid.mantle-highlight > .mantle-checkbox-box', `background: ${variable('checkbox.root.invalidCheckedBackground')}; color: ${variable('checkbox.root.invalidCheckedColor')};`),
        rule('.mantle-checkbox.mantle-invalid.mantle-invalid.mantle-highlight > .mantle-checkbox-box .mantle-checkbox-icon', `color: ${variable('checkbox.root.invalidCheckedColor')};`),
        rule('.mantle-checkbox.mantle-invalid.mantle-invalid:not(.mantle-disabled):has(> .mantle-checkbox-input:hover) > .mantle-checkbox-box', `border-color: ${variable('checkbox.root.invalidHoverBorderColor')};`),
        rule('.mantle-checkbox.mantle-invalid.mantle-invalid.mantle-highlight:not(.mantle-disabled):has(> .mantle-checkbox-input:hover) > .mantle-checkbox-box', `background: ${variable('checkbox.root.invalidCheckedHoverBackground')};`),
        rule(
            '.mantle-checkbox.mantle-invalid.mantle-invalid:not(.mantle-disabled):has(> .mantle-checkbox-input:focus-visible) > .mantle-checkbox-box',
            `border-color: ${variable('checkbox.root.invalidFocusColor')}; outline-color: ${variable('checkbox.root.invalidFocusColor')}; box-shadow: none;`
        ),
        rule('.mantle-radiobutton .mantle-radiobutton-icon', `background: ${variable('radiobutton.icon.color')}; border-radius: ${variable('radiobutton.icon.borderRadius')};`),
        rule('.mantle-inputswitch.mantle-disabled', `opacity: ${variable('inputswitch.root.disabledOpacity')};`),
        rule('.mantle-inputswitch .mantle-inputswitch-slider', `border: ${variable('border.width')} ${variable('border.style')} ${variable('inputswitch.root.borderColor')};`),
        rule(
            '.mantle-inputswitch:not(.mantle-disabled):not(.mantle-invalid):not(.mantle-highlight):not(:has(> .mantle-inputswitch-input:focus-visible)):has(> .mantle-inputswitch-input:hover) > .mantle-inputswitch-slider',
            `border-color: var(${property('inputswitch.root.hoverBorderColor')}, ${variable('inputswitch.root.borderColor')});`
        ),
        rule(
            '.mantle-inputswitch:not(.mantle-disabled):not(.mantle-highlight):has(> .mantle-inputswitch-input:hover) > .mantle-inputswitch-slider:before',
            `background: var(${property('inputswitch.root.hoverHandleBackground')}, ${variable('inputswitch.root.handleBackground')});`
        ),
        rule('.mantle-inputswitch:not(.mantle-disabled):has(> .mantle-inputswitch-input:focus-visible) > .mantle-inputswitch-slider', ring('inputswitch.root.focusRing')),
        rule(
            '.mantle-inputswitch.mantle-invalid.mantle-invalid.mantle-invalid .mantle-inputswitch-slider',
            `border-color: ${variable('inputswitch.root.invalidBorderColor')}; ${property('inputswitch.root.focusRing.color')}: ${variable('inputswitch.root.invalidBorderColor')}; ${property('inputswitch.root.focusBorderColor')}: ${variable('inputswitch.root.invalidBorderColor')};`
        ),
        rule(
            '.mantle-inputswitch .mantle-inputswitch-slider:before',
            `width: ${variable('inputswitch.handle.size')}; height: ${variable('inputswitch.handle.size')}; left: ${variable('inputswitch.handle.offset')}; margin-top: calc(${variable('inputswitch.handle.size')} / -2); border-radius: ${variable('inputswitch.handle.borderRadius')}; transition: transform ${variable('inputswitch.handle.transitionDuration')};`
        ),
        rule(
            '.mantle-inputswitch.mantle-highlight .mantle-inputswitch-slider:before',
            `transform: translateX(calc(${variable('inputswitch.root.width')} - ${variable('inputswitch.handle.size')} - 2 * ${variable('inputswitch.handle.offset')} + ${variable('inputswitch.handle.checkedTravelAdjustment')}));`
        ),
        rule('.mantle-selectbutton', `display: inline-flex; gap: ${variable('selectButton.root.gap')};`),
        buttonCss({
            name: 'selectButton',
            path: 'selectButton.button',
            button: '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button',
            enabledButton: '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:not(.mantle-disabled)',
            checkedButton: '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button.mantle-highlight',
            checkedHoverButton: '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button.mantle-highlight:not(.mantle-disabled)',
            focusSelector: [
                '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:not(.mantle-disabled):focus-visible',
                '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:not(.mantle-disabled).mantle-focus'
            ],
            invalidButton: '.mantle-selectbutton.mantle-invalid.mantle-invalid.mantle-invalid > .mantle-button.mantle-button.mantle-button.mantle-button',
            disabledButton: '.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button.mantle-disabled'
        }),
        rule('.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button.mantle-highlight:not(.mantle-disabled):hover', `color: ${variable('selectButton.label.selectedHoverColor')};`),
        rule('.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:not(:first-child):not(:last-child)', 'border-radius: 0;'),
        rule('.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:first-child:not(:last-child)', 'border-top-right-radius: 0; border-bottom-right-radius: 0;'),
        rule('.mantle-selectbutton > .mantle-button.mantle-button.mantle-button.mantle-button:last-child:not(:first-child)', 'border-top-left-radius: 0; border-bottom-left-radius: 0;'),
        buttonCss({
            name: 'toggleButton',
            path: 'toggleButton.root',
            button: '.mantle-togglebutton > .mantle-button.mantle-button.mantle-button.mantle-button',
            enabledButton: '.mantle-togglebutton:not(.mantle-disabled) > .mantle-button.mantle-button.mantle-button.mantle-button',
            checkedButton: '.mantle-togglebutton.mantle-highlight > .mantle-button.mantle-button.mantle-button.mantle-button',
            checkedHoverButton: '.mantle-togglebutton.mantle-highlight:not(.mantle-disabled) > .mantle-button.mantle-button.mantle-button.mantle-button',
            focusSelector: '.mantle-togglebutton:not(.mantle-disabled):has(> .mantle-togglebutton-input:focus-visible) > .mantle-button.mantle-button.mantle-button.mantle-button',
            invalidButton: '.mantle-togglebutton.mantle-invalid.mantle-invalid.mantle-invalid > .mantle-button.mantle-button.mantle-button.mantle-button',
            disabledButton: '.mantle-togglebutton.mantle-disabled'
        }),
        rule(
            '.mantle-togglebutton > .mantle-button .mantle-button-icon',
            `color: ${variable('toggleButton.icon.color')}; width: ${variable('toggleButton.icon.size')}; height: ${variable('toggleButton.icon.size')}; font-size: ${variable('toggleButton.icon.size')};`
        ),
        rule('.mantle-togglebutton.mantle-highlight > .mantle-button .mantle-button-icon', `color: ${variable('toggleButton.icon.selectedColor')};`),
        rule(toggleButtonSelectedHover, `color: ${variable('toggleButton.root.selectedHoverColor')};`),
        rule(`${toggleButtonSelectedHover} .mantle-button-label`, `color: ${variable('toggleButton.label.selectedHoverColor')};`),
        rule(`${toggleButtonSelectedHover} .mantle-button-icon`, `color: ${variable('toggleButton.icon.selectedHoverColor')};`),
        rule('.mantle-togglebutton > .mantle-button .mantle-button-icon-left', `margin-right: ${variable('toggleButton.icon.gap')};`),
        rule('.mantle-togglebutton > .mantle-button .mantle-button-icon-right', `margin-left: ${variable('toggleButton.icon.gap')};`),
        rule('.mantle-togglebutton > .mantle-button.mantle-button.mantle-button.mantle-button.mantle-button-icon-only', 'padding-inline: 0;'),
        rule('.mantle-togglebutton > .mantle-button.mantle-button-icon-only .mantle-button-icon', 'flex-shrink: 0; margin-inline: 0;'),
        '@media (forced-colors: none) {\n' +
            [
                ['checkbox.root', '.mantle-checkbox.mantle-invalid.mantle-invalid:not(.mantle-disabled):has(> .mantle-checkbox-input:focus-visible) > .mantle-checkbox-box', 'checkbox.root.invalidFocusColor'],
                ['inputswitch.root', '.mantle-inputswitch.mantle-invalid.mantle-invalid:not(.mantle-disabled):has(> .mantle-inputswitch-input:focus-visible) > .mantle-inputswitch-slider'],
                ['toggleButton.root', '.mantle-togglebutton.mantle-invalid.mantle-invalid:not(.mantle-disabled):has(> .mantle-togglebutton-input:focus-visible) > .mantle-button.mantle-button.mantle-button.mantle-button'],
                ['selectButton.button', '.mantle-selectbutton.mantle-invalid.mantle-invalid:not(.mantle-disabled) > .mantle-button.mantle-button.mantle-button.mantle-button:not(.mantle-disabled):focus-visible']
            ]
                .map(([path, selector, fallback = path + '.focusRing.color']) => rule(selector, 'outline-color: var(' + property(path + '.invalidKeyboardFocusColor') + ', ' + variable(fallback) + ');'))
                .join('\n') +
            '\n}'
    ].join('\n');
};
