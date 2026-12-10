const cssVariable = (prefix, path, fallback) =>
    `var(--${prefix}-${path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase()}${fallback ? ', ' + fallback : ''})`;

const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;

const surfaceCss = ({ selector, name, variable, padding = false, tokenizedBorder = false }) =>
    rule(
        selector,
        `    background: ${variable(`${name}.background`)};
    border: ${variable(tokenizedBorder ? `${name}.borderWidth` : 'border.width')} ${variable(tokenizedBorder ? `${name}.borderStyle` : 'border.style')} ${variable(`${name}.borderColor`)};
    border-radius: ${variable(`${name}.borderRadius`)};
    box-shadow: ${variable(`${name}.shadow`)};
    color: ${variable(`${name}.color`)};${padding ? `\n    padding: ${variable(`${name}.padding`)};` : ''}`
    );

const contentCss = ({ selector, name, variable }) =>
    rule(
        selector,
        `    background: ${variable(`${name}.background`)};
    color: ${variable(`${name}.color`)};
    padding: ${variable(`${name}.padding`)};`
    );

const focusCss = (name, variable) => `    outline: ${variable(`${name}.focusRing.width`)} ${variable(`${name}.focusRing.style`)} ${variable(`${name}.focusRing.color`)};
    outline-offset: ${variable(`${name}.focusRing.offset`)};
    box-shadow: none;`;

const closeButtonCss = ({ selector, name, iconSelector, variable }) => {
    const token = `${name}.closeButton`;

    return [
        rule(
            selector,
            `    background: ${variable(`${token}.background`)};
    border: 0;
    border-radius: ${variable(`${token}.borderRadius`)};
    color: ${variable(`${token}.color`)};
    width: ${variable(`${token}.size`)};
    height: ${variable(`${token}.size`)};
    transition: background ${variable(`${token}.transitionDuration`)}, color ${variable(`${token}.transitionDuration`)};`
        ),
        rule(`${selector}:enabled:hover`, `    background: ${variable(`${token}.hoverBackground`)};\n    color: ${variable(`${token}.hoverColor`)};`),
        rule(`${selector}:enabled:active`, `    background: ${variable(`${token}.activeBackground`)};\n    color: ${variable(`${token}.activeColor`)};`),
        rule(`${selector}:enabled:focus-visible`, focusCss(token, variable)),
        rule(`${selector}:disabled`, `    opacity: ${variable(`${token}.disabledOpacity`)};`),
        rule(iconSelector, `    color: ${variable(`${name}.closeIcon.color`)};\n    width: ${variable(`${name}.closeIcon.size`)};\n    height: ${variable(`${name}.closeIcon.size`)};\n    font-size: ${variable(`${name}.closeIcon.size`)};`)
    ].join('\n');
};

const maskCss = ({ selector, name, variable }) => rule(selector, `    background: ${variable(`${name}.mask.background`)};\n    color: ${variable(`${name}.mask.color`)};\n    transition-duration: ${variable(`${name}.mask.transitionDuration`)};`);

const dialogCss = ({ selector, name, maskSelector, variable }) =>
    [
        surfaceCss({ selector, name: `${name}.root`, variable, tokenizedBorder: true }),
        contentCss({ selector: `${selector} > .p-dialog-header`, name: `${name}.header`, variable }),
        rule(`${selector} > .p-dialog-header`, `    gap: ${variable(`${name}.header.gap`)};\n    border-radius: ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)} 0 0;`),
        rule(`${selector} > .p-dialog-header > .p-dialog-header-icons`, `    gap: ${variable(`${name}.header.gap`)};`),
        rule(`${selector} > .p-dialog-header > .p-dialog-title`, `    color: ${variable(`${name}.title.color`)};\n    font-size: ${variable(`${name}.title.fontSize`)};\n    font-weight: ${variable(`${name}.title.fontWeight`)};`),
        contentCss({ selector: `${selector} > .p-dialog-content`, name: `${name}.content`, variable }),
        rule(`${selector}:not(:has(> .p-dialog-footer)) > .p-dialog-content`, `    border-radius: 0 0 ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)};`),
        contentCss({ selector: `${selector} > .p-dialog-footer`, name: `${name}.footer`, variable }),
        rule(`${selector} > .p-dialog-footer`, `    text-align: end;\n    border-radius: 0 0 ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)};`),
        rule(`${selector} > .p-dialog-footer > .p-button + .p-button`, `    margin-inline-start: ${variable(`${name}.footer.buttonGap`)};`),
        closeButtonCss({
            selector: `${selector} > .p-dialog-header > .p-dialog-header-icons > .p-dialog-header-icon`,
            name,
            iconSelector: [
                `${selector} > .p-dialog-header > .p-dialog-header-icons > .p-dialog-header-icon .p-dialog-header-close-icon`,
                `${selector} > .p-dialog-header > .p-dialog-header-icons > .p-dialog-header-icon .p-dialog-header-maximize-icon`
            ],
            variable
        }),
        maskCss({ selector: maskSelector, name, variable })
    ].join('\n');

const arrowCss = ({ selector, name, variable }) =>
    [
        rule(`${selector}`, `    margin-top: ${variable(`${name}.arrow.gap`)};`),
        rule(`${selector}.${selector.slice(1)}-flipped`, `    margin-top: calc(-1 * ${variable(`${name}.arrow.gap`)});${name === 'overlaypanel' ? ` margin-bottom: ${variable('overlaypanel.arrow.gap')};` : ''}`),
        rule(`${selector}:before`, `    left: calc(var(--overlayArrowLeft, 0) + ${variable(`${name}.arrow.inset`)}); border-width: ${variable(`${name}.arrow.outerSize`)}; margin-left: calc(-1 * ${variable(`${name}.arrow.outerSize`)});`),
        rule(`${selector}:after`, `    left: calc(var(--overlayArrowLeft, 0) + ${variable(`${name}.arrow.inset`)}); border-width: ${variable(`${name}.arrow.size`)}; margin-left: calc(-1 * ${variable(`${name}.arrow.size`)});`),
        rule(`${selector}:before`, `    border-style: solid;\n    border-color: transparent;\n    border-bottom-color: ${variable(`${name}.arrow.borderColor`)};`),
        rule(`${selector}:after`, `    border-style: solid;\n    border-color: transparent;\n    border-bottom-color: ${variable(`${name}.arrow.color`)};`),
        rule(`${selector}.${selector.slice(1)}-flipped:before`, `    border-bottom-color: transparent;\n    border-top-color: ${variable(`${name}.arrow.borderColor`)};`),
        rule(`${selector}.${selector.slice(1)}-flipped:after`, `    border-bottom-color: transparent;\n    border-top-color: ${variable(`${name}.arrow.color`)};`)
    ].join('\n');

const menuCss = ({ name, variable, nested = false, direct = false }) => {
    const root = `.p-${name}`;
    const enabledItem = `${root} .p-menuitem:not(.p-disabled):not([aria-disabled="true"])`;
    const enabledLink = '.p-menuitem-link:not(.p-disabled):not([aria-disabled="true"])';
    const link = direct ? `${root} .p-menuitem > .p-menuitem-link` : `${root} .p-menuitem > .p-menuitem-content > .p-menuitem-link`;
    const target = direct ? link : `${root} .p-menuitem > .p-menuitem-content`;
    // Menu's documented template callback can replace the content wrapper with
    // an action that retains the supplied option className.
    const templateLink = name === 'menu' ? `${root} .p-menuitem > .p-menuitem-link` : null;
    const contextMenu = name === 'contextmenu';
    const stockActiveColor = contextMenu ? variable('contextmenu.item.stockActiveColor') : undefined;
    const stateColor = (part, state) => variable(`${name}.${part}.${state}Color`, state === 'active' ? stockActiveColor : undefined);
    const expandedLink = contextMenu ? `${enabledItem}.p-menuitem-active:where([aria-expanded="true"]) > .p-menuitem-content:not(.p-disabled) > ${enabledLink}` : null;

    const stateTargets = (state) => {
        const itemState = state === 'focus' ? '.p-focus' : state === 'active' ? '.p-menuitem-active' : '';
        const interaction = state === 'hover' ? ':hover' : state === 'focus' ? ':focus-visible' : ':active';
        const content = `${enabledItem}${itemState} > .p-menuitem-content:not(.p-disabled)`;
        const action = direct ? `${enabledItem}${itemState} > ${enabledLink}` : `${content} > ${enabledLink}`;
        const interactiveAction = direct ? `${enabledItem} > ${enabledLink}${interaction}` : `${enabledItem} > .p-menuitem-content:not(.p-disabled) > ${enabledLink}${interaction}`;
        const selectors = state === 'hover' ? (direct ? [interactiveAction] : [`${content}:hover`, interactiveAction]) : direct ? [action, interactiveAction] : [content, action, interactiveAction];
        const painters = direct ? selectors : state === 'hover' ? [`${content}:hover`] : [content, `${enabledItem} > .p-menuitem-content:not(.p-disabled):has(> ${enabledLink}${interaction})`];
        const templateSelectors = templateLink ? [...(state === 'hover' ? [] : [`${enabledItem}${itemState} > ${enabledLink}`]), `${enabledItem} > ${enabledLink}${interaction}`] : [];

        return { selectors: [...selectors, ...templateSelectors], painters: [...painters, ...templateSelectors] };
    };

    const states = ['hover', 'focus', 'active'].map((state) => {
        const { selectors, painters } = stateTargets(state);

        return [
            rule(painters, `    background: ${variable(`${name}.item.${state}Background`)};`),
            rule(selectors, `    color: ${stateColor('item', state)};${state === 'focus' ? `\n${focusCss(`${name}.item`, variable)}` : ''}`),
            rule(
                selectors.map((selector) => `${selector} .p-menuitem-icon`),
                `    color: ${stateColor('icon', state)};`
            ),
            nested
                ? rule(
                      selectors.map((selector) => `${selector} .p-submenu-icon`),
                      `    color: ${stateColor('submenuIcon', state)};`
                  )
                : ''
        ].join('\n');
    });
    const separator = name === 'menu' ? '.p-menu-separator' : name === 'slidemenu' ? '.p-slidemenu-separator:not(.p-slidemenu-backward)' : '.p-menuitem-separator';
    const list = name === 'menu' ? '.p-menu-list' : name === 'slidemenu' ? '.p-slidemenu-rootlist' : `.p-${name}-root-list`;

    return [
        surfaceCss({ selector: root, name: `${name}.root`, variable, padding: true }),
        rule(`${root} ${list}:focus-visible`, focusCss(`${name}.item`, variable)),
        rule(
            templateLink ? [target, templateLink] : target,
            `    background: ${variable(`${name}.item.background`)};\n    color: ${variable(`${name}.item.color`)};\n    border-radius: ${variable(`${name}.item.borderRadius`)};\n    transition: background ${variable(`${name}.item.transitionDuration`)}, color ${variable(`${name}.item.transitionDuration`)};`
        ),
        rule(
            templateLink ? [link, templateLink] : link,
            `    color: ${direct ? variable(`${name}.item.color`) : 'inherit'};\n    border-radius: ${variable(`${name}.item.borderRadius`)};\n    padding: ${variable(`${name}.item.padding`)};\n    gap: ${variable(`${name}.item.gap`)};`
        ),
        // A wrapped action inherits text states but its content wrapper paints
        // the background once, including translucent normal/state colors.
        !direct ? rule(link, '    background: transparent;') : '',
        templateLink ? rule(templateLink, `    color: ${variable(`${name}.item.color`)};`) : '',
        rule(`${root} .p-menuitem-text`, `    color: ${variable(`${name}.label.color`)};`),
        rule(`${root} .p-menuitem-icon`, `    color: ${variable(`${name}.icon.color`)};\n    font-size: ${variable(`${name}.icon.size`)};\n    width: ${variable(`${name}.icon.size`)};\n    height: ${variable(`${name}.icon.size`)};`),
        nested ? surfaceCss({ selector: `${root} .p-submenu-list`, name: `${name}.submenu`, variable, padding: true }) : '',
        nested
            ? rule(
                  `${root} .p-submenu-icon`,
                  `    color: ${variable(`${name}.submenuIcon.color`)};\n    width: ${variable(`${name}.submenuIcon.size`)};\n    height: ${variable(`${name}.submenuIcon.size`)};\n    font-size: ${variable(`${name}.submenuIcon.size`)};`
              )
            : '',
        ...states,
        // Color only the expanded action, leaving authored label.color and icon colors independent.
        expandedLink ? rule(expandedLink, `    color: ${variable('contextmenu.item.activeColor', variable('contextmenu.item.expandedColor', stockActiveColor))};`) : '',
        rule(
            direct
                ? `${root} .p-menuitem.p-disabled > .p-menuitem-link`
                : [
                      `${root} .p-menuitem.p-disabled > .p-menuitem-content`,
                      `${root} .p-menuitem[aria-disabled="true"] > .p-menuitem-content`,
                      `${root} .p-menuitem-content.p-disabled`,
                      ...(templateLink ? [`${templateLink}.p-disabled`, `${root} .p-menuitem[aria-disabled="true"] > .p-menuitem-link`] : [])
                  ],
            `    opacity: ${variable(`${name}.item.disabledOpacity`)};`
        ),
        rule(`${root} ${separator}`, `    border: 0;\n    border-top: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.separator.borderColor`)};\n    margin: ${variable(`${name}.separator.margin`)};`)
    ].join('\n');
};

const mobileNavCss = (variable) => {
    const action = '.p-mobilenav .p-mobilenav-item-content';
    const enabledAction = `${action}:not(:disabled):not([aria-disabled="true"])`;
    const activeAction = '.p-mobilenav .p-mobilenav-item-active > .p-mobilenav-item-content:not(:disabled):not([aria-disabled="true"])';
    const states = ['hover', 'focus', 'active'].map((state) => {
        const selectors = state === 'active' ? [activeAction, `${enabledAction}:active`] : [`${enabledAction}${state === 'focus' ? ':focus-visible' : ':hover'}`];

        return [
            rule(selectors, `    background: ${variable(`mobilenav.item.${state}Background`)};\n    color: ${variable(`mobilenav.item.${state}Color`)};${state === 'focus' ? `\n${focusCss('mobilenav.item', variable)}` : ''}`),
            rule(
                selectors.map((selector) => `${selector} .p-mobilenav-icon`),
                `    color: ${variable(`mobilenav.icon.${state}Color`)};`
            ),
            rule(
                selectors.map((selector) => `${selector} .p-mobilenav-toggle-icon`),
                `    color: ${variable(`mobilenav.submenuIcon.${state}Color`)};`
            )
        ].join('\n');
    });

    return [
        rule('.p-mobilenav', `    --surface-overlay: ${variable('mobilenav.root.background')};\n    color: ${variable('mobilenav.root.color')};\n    border-radius: ${variable('mobilenav.root.borderRadius')};`),
        rule(
            action,
            `    background: ${variable('mobilenav.item.background')};\n    color: ${variable('mobilenav.item.color')};\n    border-radius: ${variable('mobilenav.item.borderRadius')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`
        ),
        rule('.p-mobilenav .p-mobilenav-label', `    color: ${variable('mobilenav.label.color')};`),
        rule(
            '.p-mobilenav .p-mobilenav-icon',
            `    color: ${variable('mobilenav.icon.color')};\n    border-color: ${variable('mobilenav.icon.borderColor')};\n    border-radius: ${variable('mobilenav.icon.borderRadius')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`
        ),
        rule('.p-mobilenav .p-mobilenav-toggle-icon', `    color: ${variable('mobilenav.submenuIcon.color')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`),
        rule('.p-mobilenav .p-mobilenav-sublist .p-mobilenav-item-content', `    color: ${variable('mobilenav.submenu.color')};\n    border-left-color: ${variable('mobilenav.submenu.borderColor')};\n    border-radius: 0;`),
        ...states,
        rule('.p-mobilenav .p-mobilenav-sublist .p-mobilenav-item-content:not(:disabled):not([aria-disabled="true"]):hover', `    border-left-color: ${variable('mobilenav.submenu.hoverBorderColor')};`),
        rule('.p-mobilenav .p-mobilenav-sublist .p-mobilenav-item-active > .p-mobilenav-item-content:not(:disabled):not([aria-disabled="true"])', `    border-left-color: ${variable('mobilenav.submenu.activeBorderColor')};`),
        rule([`${action}:disabled`, `${action}[aria-disabled="true"]`], `    opacity: ${variable('mobilenav.item.disabledOpacity')};`),
        rule('.p-mobilenav .p-mobilenav-group-label', `    color: ${variable('mobilenav.groupLabel.color')};`),
        rule('.p-mobilenav .p-mobilenav-separator', `    background: ${variable('mobilenav.separator.background')};`),
        maskCss({ selector: '.p-mobilenav-mask', name: 'mobilenav', variable }),
        rule('.p-mobilenav-mask:where(.p-mobilenav-mask-unstyled)', `    background: ${variable('mobilenav.mask.unstyledBackground', variable('mobilenav.mask.background', 'rgba(0, 0, 0, 0.4)'))};`)
    ].join('\n');
};

/** Flat rules are scoped by the Mantle theme engine. */
export const OverlaysCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path, fallback) => cssVariable(prefix, path, fallback);

    return [
        dialogCss({ selector: '.p-dialog', name: 'dialog', maskSelector: '.p-dialog-mask.p-component-overlay', variable }),
        surfaceCss({ selector: '.p-sidebar', name: 'sidebar.root', variable }),
        contentCss({ selector: '.p-sidebar .p-sidebar-header', name: 'sidebar.header', variable }),
        rule('.p-sidebar .p-sidebar-header', `    gap: ${variable('sidebar.header.gap')};`),
        rule('.p-sidebar .p-sidebar-icons', `    gap: ${variable('sidebar.header.gap')};`),
        contentCss({ selector: '.p-sidebar .p-sidebar-content', name: 'sidebar.content', variable }),
        closeButtonCss({ selector: '.p-sidebar .p-sidebar-icon', name: 'sidebar', iconSelector: '.p-sidebar .p-sidebar-close-icon', variable }),
        maskCss({ selector: '.p-sidebar-mask.p-component-overlay', name: 'sidebar', variable }),
        surfaceCss({ selector: '.p-overlaypanel', name: 'overlaypanel.root', variable }),
        contentCss({ selector: '.p-overlaypanel .p-overlaypanel-content', name: 'overlaypanel.content', variable }),
        closeButtonCss({ selector: '.p-overlaypanel .p-overlaypanel-close', name: 'overlaypanel', iconSelector: '.p-overlaypanel .p-overlaypanel-close-icon', variable }),
        arrowCss({ selector: '.p-overlaypanel', name: 'overlaypanel', variable }),
        surfaceCss({ selector: '.p-tooltip .p-tooltip-text', name: 'tooltip.root', variable }),
        rule('.p-tooltip .p-tooltip-text', `    padding: ${variable('tooltip.text.padding')}; font-size: ${variable('tooltip.text.fontSize')}; border-width: ${variable('tooltip.root.borderWidth', variable('border.width'))};`),
        rule('.p-tooltip .p-tooltip-arrow', `    display: ${variable('tooltip.arrow.display')};`),
        rule(
            '.p-tooltip.p-tooltip-right .p-tooltip-arrow',
            `    margin-top: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} 0; border-right-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.p-tooltip.p-tooltip-left .p-tooltip-arrow',
            `    margin-top: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} 0 ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.depth')}; border-left-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.p-tooltip.p-tooltip-top .p-tooltip-arrow',
            `    margin-left: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} 0; border-top-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.p-tooltip.p-tooltip-bottom .p-tooltip-arrow',
            `    margin-left: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: 0 ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.depth')}; border-bottom-color: ${variable('tooltip.arrow.color')};`
        ),
        surfaceCss({ selector: '.p-confirm-popup', name: 'confirmpopup.root', variable }),
        contentCss({ selector: '.p-confirm-popup .p-confirm-popup-content', name: 'confirmpopup.content', variable }),
        rule('.p-confirm-popup .p-confirm-popup-content', `    gap: ${variable('confirmpopup.content.gap')};`),
        contentCss({ selector: '.p-confirm-popup .p-confirm-popup-footer', name: 'confirmpopup.footer', variable }),
        rule('.p-confirm-popup .p-confirm-popup-footer', '    text-align: end;'),
        rule('.p-confirm-popup .p-confirm-popup-footer .p-button + .p-button', `    margin-inline-start: ${variable('confirmpopup.footer.buttonGap')};`),
        rule(
            '.p-confirm-popup .p-confirm-popup-icon',
            `    color: ${variable('confirmpopup.icon.color')};\n    font-size: ${variable('confirmpopup.icon.size')};\n    width: ${variable('confirmpopup.icon.size')};\n    height: ${variable('confirmpopup.icon.size')};`
        ),
        rule('.p-confirm-popup .p-confirm-popup-message', `    color: ${variable('confirmpopup.message.color')};`),
        arrowCss({ selector: '.p-confirm-popup', name: 'confirmpopup', variable }),
        dialogCss({ selector: '.p-dialog.p-confirm-dialog', name: 'confirmdialog', maskSelector: '.p-dialog-mask.p-component-overlay:has(> .p-confirm-dialog)', variable }),
        rule(
            '.p-confirm-dialog .p-confirm-dialog-icon',
            `    color: ${variable('confirmdialog.icon.color')};\n    font-size: ${variable('confirmdialog.icon.size')};\n    width: ${variable('confirmdialog.icon.size')};\n    height: ${variable('confirmdialog.icon.size')};`
        ),
        rule('.p-confirm-dialog .p-confirm-dialog-message', `    color: ${variable('confirmdialog.message.color')};\n    margin: ${variable('confirmdialog.message.margin')};`),
        menuCss({ name: 'menu', variable }),
        contentCss({ selector: '.p-menu .p-submenu-header', name: 'menu.submenuHeader', variable }),
        rule('.p-menu .p-submenu-header', `    font-weight: ${variable('menu.submenuHeader.fontWeight')};`),
        rule('.p-menu .p-submenu-header.p-disabled', `    opacity: ${variable('menu.item.disabledOpacity')};`),
        menuCss({ name: 'tieredmenu', variable, nested: true }),
        rule('.p-tieredmenu', `    width: ${variable('tieredmenu.root.width')};`),
        menuCss({ name: 'contextmenu', variable, nested: true }),
        menuCss({ name: 'slidemenu', variable, nested: true, direct: true }),
        contentCss({ selector: '.p-slidemenu .p-slidemenu-backward', name: 'slidemenu.backward', variable }),
        rule(
            '.p-slidemenu .p-slidemenu-backward',
            `    border-top: ${variable('border.width')} ${variable('border.style')} ${variable('slidemenu.backward.borderColor')};\n    transition: background ${variable('slidemenu.backward.transitionDuration')}, color ${variable('slidemenu.backward.transitionDuration')};`
        ),
        rule('.p-slidemenu .p-slidemenu-backward:hover', `    background: ${variable('slidemenu.backward.hoverBackground')};\n    color: ${variable('slidemenu.backward.hoverColor')};`),
        rule('.p-slidemenu .p-slidemenu-backward:active', `    background: ${variable('slidemenu.backward.activeBackground')};\n    color: ${variable('slidemenu.backward.activeColor')};`),
        rule('.p-slidemenu .p-slidemenu-backward:focus-visible', focusCss('slidemenu.backward', variable)),
        rule(
            '.p-slidemenu .p-slidemenu-backward-icon',
            `    color: ${variable('slidemenu.backwardIcon.color')};\n    font-size: ${variable('slidemenu.backwardIcon.size')};\n    width: ${variable('slidemenu.backwardIcon.size')};\n    height: ${variable('slidemenu.backwardIcon.size')};\n    margin: ${variable('slidemenu.backwardIcon.margin')};`
        ),
        mobileNavCss(variable),
        maskCss({ selector: '.p-blockui.p-component-overlay', name: 'blockui', variable })
    ].join('\n');
};
