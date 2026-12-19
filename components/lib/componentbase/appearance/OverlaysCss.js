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
        contentCss({ selector: `${selector} > .mantle-dialog-header`, name: `${name}.header`, variable }),
        rule(`${selector} > .mantle-dialog-header`, `    gap: ${variable(`${name}.header.gap`)};\n    border-radius: ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)} 0 0;`),
        rule(`${selector} > .mantle-dialog-header > .mantle-dialog-header-icons`, `    gap: ${variable(`${name}.header.gap`)};`),
        rule(`${selector} > .mantle-dialog-header > .mantle-dialog-title`, `    color: ${variable(`${name}.title.color`)};\n    font-size: ${variable(`${name}.title.fontSize`)};\n    font-weight: ${variable(`${name}.title.fontWeight`)};`),
        contentCss({ selector: `${selector} > .mantle-dialog-content`, name: `${name}.content`, variable }),
        rule(`${selector}:not(:has(> .mantle-dialog-footer)) > .mantle-dialog-content`, `    border-radius: 0 0 ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)};`),
        contentCss({ selector: `${selector} > .mantle-dialog-footer`, name: `${name}.footer`, variable }),
        rule(`${selector} > .mantle-dialog-footer`, `    text-align: end;\n    border-radius: 0 0 ${variable(`${name}.root.borderRadius`)} ${variable(`${name}.root.borderRadius`)};`),
        rule(`${selector} > .mantle-dialog-footer > .mantle-button + .mantle-button`, `    margin-inline-start: ${variable(`${name}.footer.buttonGap`)};`),
        closeButtonCss({
            selector: `${selector} > .mantle-dialog-header > .mantle-dialog-header-icons > .mantle-dialog-header-icon`,
            name,
            iconSelector: [
                `${selector} > .mantle-dialog-header > .mantle-dialog-header-icons > .mantle-dialog-header-icon .mantle-dialog-header-close-icon`,
                `${selector} > .mantle-dialog-header > .mantle-dialog-header-icons > .mantle-dialog-header-icon .mantle-dialog-header-maximize-icon`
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
    const enabledItem = `${root} .mantle-menuitem:not(.mantle-disabled):not([aria-disabled="true"])`;
    const enabledLink = '.mantle-menuitem-link:not(.mantle-disabled):not([aria-disabled="true"])';
    const link = direct ? `${root} .mantle-menuitem > .mantle-menuitem-link` : `${root} .mantle-menuitem > .mantle-menuitem-content > .mantle-menuitem-link`;
    const target = direct ? link : `${root} .mantle-menuitem > .mantle-menuitem-content`;
    // Menu's documented template callback can replace the content wrapper with
    // an action that retains the supplied option className.
    const templateLink = name === 'menu' ? `${root} .mantle-menuitem > .mantle-menuitem-link` : null;
    const contextMenu = name === 'contextmenu';
    const stockActiveColor = contextMenu ? variable('contextmenu.item.stockActiveColor') : undefined;
    const stateColor = (part, state) => variable(`${name}.${part}.${state}Color`, state === 'active' ? stockActiveColor : undefined);
    const expandedLink = contextMenu ? `${enabledItem}.mantle-menuitem-active:where([aria-expanded="true"]) > .mantle-menuitem-content:not(.mantle-disabled) > ${enabledLink}` : null;

    const stateTargets = (state) => {
        const itemState = state === 'focus' ? '.mantle-focus' : state === 'active' ? '.mantle-menuitem-active' : '';
        const interaction = state === 'hover' ? ':hover' : state === 'focus' ? ':focus-visible' : ':active';
        const content = `${enabledItem}${itemState} > .mantle-menuitem-content:not(.mantle-disabled)`;
        const action = direct ? `${enabledItem}${itemState} > ${enabledLink}` : `${content} > ${enabledLink}`;
        const interactiveAction = direct ? `${enabledItem} > ${enabledLink}${interaction}` : `${enabledItem} > .mantle-menuitem-content:not(.mantle-disabled) > ${enabledLink}${interaction}`;
        const selectors = state === 'hover' ? (direct ? [interactiveAction] : [`${content}:hover`, interactiveAction]) : direct ? [action, interactiveAction] : [content, action, interactiveAction];
        const painters = direct ? selectors : state === 'hover' ? [`${content}:hover`] : [content, `${enabledItem} > .mantle-menuitem-content:not(.mantle-disabled):has(> ${enabledLink}${interaction})`];
        const templateSelectors = templateLink ? [...(state === 'hover' ? [] : [`${enabledItem}${itemState} > ${enabledLink}`]), `${enabledItem} > ${enabledLink}${interaction}`] : [];

        return { selectors: [...selectors, ...templateSelectors], painters: [...painters, ...templateSelectors] };
    };

    const states = ['hover', 'focus', 'active'].map((state) => {
        const { selectors, painters } = stateTargets(state);

        return [
            rule(painters, `    background: ${variable(`${name}.item.${state}Background`)};`),
            rule(selectors, `    color: ${stateColor('item', state)};${state === 'focus' ? `\n${focusCss(`${name}.item`, variable)}` : ''}`),
            rule(
                selectors.map((selector) => `${selector} .mantle-menuitem-icon`),
                `    color: ${stateColor('icon', state)};`
            ),
            nested
                ? rule(
                      selectors.map((selector) => `${selector} .mantle-submenu-icon`),
                      `    color: ${stateColor('submenuIcon', state)};`
                  )
                : ''
        ].join('\n');
    });
    const separator = name === 'menu' ? '.mantle-menu-separator' : name === 'slidemenu' ? '.mantle-slidemenu-separator:not(.mantle-slidemenu-backward)' : '.mantle-menuitem-separator';
    const list = name === 'menu' ? '.mantle-menu-list' : name === 'slidemenu' ? '.mantle-slidemenu-rootlist' : `.p-${name}-root-list`;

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
        rule(`${root} .mantle-menuitem-text`, `    color: ${variable(`${name}.label.color`)};`),
        rule(`${root} .mantle-menuitem-icon`, `    color: ${variable(`${name}.icon.color`)};\n    font-size: ${variable(`${name}.icon.size`)};\n    width: ${variable(`${name}.icon.size`)};\n    height: ${variable(`${name}.icon.size`)};`),
        nested ? surfaceCss({ selector: `${root} .mantle-submenu-list`, name: `${name}.submenu`, variable, padding: true }) : '',
        nested
            ? rule(
                  `${root} .mantle-submenu-icon`,
                  `    color: ${variable(`${name}.submenuIcon.color`)};\n    width: ${variable(`${name}.submenuIcon.size`)};\n    height: ${variable(`${name}.submenuIcon.size`)};\n    font-size: ${variable(`${name}.submenuIcon.size`)};`
              )
            : '',
        ...states,
        // Color only the expanded action, leaving authored label.color and icon colors independent.
        expandedLink ? rule(expandedLink, `    color: ${variable('contextmenu.item.activeColor', variable('contextmenu.item.expandedColor', stockActiveColor))};`) : '',
        rule(
            direct
                ? `${root} .mantle-menuitem.mantle-disabled > .mantle-menuitem-link`
                : [
                      `${root} .mantle-menuitem.mantle-disabled > .mantle-menuitem-content`,
                      `${root} .mantle-menuitem[aria-disabled="true"] > .mantle-menuitem-content`,
                      `${root} .mantle-menuitem-content.mantle-disabled`,
                      ...(templateLink ? [`${templateLink}.mantle-disabled`, `${root} .mantle-menuitem[aria-disabled="true"] > .mantle-menuitem-link`] : [])
                  ],
            `    opacity: ${variable(`${name}.item.disabledOpacity`)};`
        ),
        rule(`${root} ${separator}`, `    border: 0;\n    border-top: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.separator.borderColor`)};\n    margin: ${variable(`${name}.separator.margin`)};`)
    ].join('\n');
};

const mobileNavCss = (variable) => {
    const action = '.mantle-mobilenav .mantle-mobilenav-item-content';
    const enabledAction = `${action}:not(:disabled):not([aria-disabled="true"])`;
    const activeAction = '.mantle-mobilenav .mantle-mobilenav-item-active > .mantle-mobilenav-item-content:not(:disabled):not([aria-disabled="true"])';
    const states = ['hover', 'focus', 'active'].map((state) => {
        const selectors = state === 'active' ? [activeAction, `${enabledAction}:active`] : [`${enabledAction}${state === 'focus' ? ':focus-visible' : ':hover'}`];

        return [
            rule(selectors, `    background: ${variable(`mobilenav.item.${state}Background`)};\n    color: ${variable(`mobilenav.item.${state}Color`)};${state === 'focus' ? `\n${focusCss('mobilenav.item', variable)}` : ''}`),
            rule(
                selectors.map((selector) => `${selector} .mantle-mobilenav-icon`),
                `    color: ${variable(`mobilenav.icon.${state}Color`)};`
            ),
            rule(
                selectors.map((selector) => `${selector} .mantle-mobilenav-toggle-icon`),
                `    color: ${variable(`mobilenav.submenuIcon.${state}Color`)};`
            )
        ].join('\n');
    });

    return [
        rule('.mantle-mobilenav', `    --surface-overlay: ${variable('mobilenav.root.background')};\n    color: ${variable('mobilenav.root.color')};\n    border-radius: ${variable('mobilenav.root.borderRadius')};`),
        rule(
            action,
            `    background: ${variable('mobilenav.item.background')};\n    color: ${variable('mobilenav.item.color')};\n    border-radius: ${variable('mobilenav.item.borderRadius')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`
        ),
        rule('.mantle-mobilenav .mantle-mobilenav-label', `    color: ${variable('mobilenav.label.color')};`),
        rule(
            '.mantle-mobilenav .mantle-mobilenav-icon',
            `    color: ${variable('mobilenav.icon.color')};\n    border-color: ${variable('mobilenav.icon.borderColor')};\n    border-radius: ${variable('mobilenav.icon.borderRadius')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`
        ),
        rule('.mantle-mobilenav .mantle-mobilenav-toggle-icon', `    color: ${variable('mobilenav.submenuIcon.color')};\n    transition-duration: ${variable('mobilenav.item.transitionDuration')};`),
        rule('.mantle-mobilenav .mantle-mobilenav-sublist .mantle-mobilenav-item-content', `    color: ${variable('mobilenav.submenu.color')};\n    border-left-color: ${variable('mobilenav.submenu.borderColor')};\n    border-radius: 0;`),
        ...states,
        rule('.mantle-mobilenav .mantle-mobilenav-sublist .mantle-mobilenav-item-content:not(:disabled):not([aria-disabled="true"]):hover', `    border-left-color: ${variable('mobilenav.submenu.hoverBorderColor')};`),
        rule('.mantle-mobilenav .mantle-mobilenav-sublist .mantle-mobilenav-item-active > .mantle-mobilenav-item-content:not(:disabled):not([aria-disabled="true"])', `    border-left-color: ${variable('mobilenav.submenu.activeBorderColor')};`),
        rule([`${action}:disabled`, `${action}[aria-disabled="true"]`], `    opacity: ${variable('mobilenav.item.disabledOpacity')};`),
        rule('.mantle-mobilenav .mantle-mobilenav-group-label', `    color: ${variable('mobilenav.groupLabel.color')};`),
        rule('.mantle-mobilenav .mantle-mobilenav-separator', `    background: ${variable('mobilenav.separator.background')};`),
        maskCss({ selector: '.mantle-mobilenav-mask', name: 'mobilenav', variable }),
        rule('.mantle-mobilenav-mask:where(.mantle-mobilenav-mask-unstyled)', `    background: ${variable('mobilenav.mask.unstyledBackground', variable('mobilenav.mask.background', 'rgba(0, 0, 0, 0.4)'))};`)
    ].join('\n');
};

/** Flat rules are scoped by the Mantle theme engine. */
export const OverlaysCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path, fallback) => cssVariable(prefix, path, fallback);

    return [
        dialogCss({ selector: '.mantle-dialog', name: 'dialog', maskSelector: '.mantle-dialog-mask.mantle-component-overlay', variable }),
        surfaceCss({ selector: '.mantle-sidebar', name: 'sidebar.root', variable }),
        contentCss({ selector: '.mantle-sidebar .mantle-sidebar-header', name: 'sidebar.header', variable }),
        rule('.mantle-sidebar .mantle-sidebar-header', `    gap: ${variable('sidebar.header.gap')};`),
        rule('.mantle-sidebar .mantle-sidebar-icons', `    gap: ${variable('sidebar.header.gap')};`),
        contentCss({ selector: '.mantle-sidebar .mantle-sidebar-content', name: 'sidebar.content', variable }),
        closeButtonCss({ selector: '.mantle-sidebar .mantle-sidebar-icon', name: 'sidebar', iconSelector: '.mantle-sidebar .mantle-sidebar-close-icon', variable }),
        maskCss({ selector: '.mantle-sidebar-mask.mantle-component-overlay', name: 'sidebar', variable }),
        surfaceCss({ selector: '.mantle-overlaypanel', name: 'overlaypanel.root', variable }),
        contentCss({ selector: '.mantle-overlaypanel .mantle-overlaypanel-content', name: 'overlaypanel.content', variable }),
        closeButtonCss({ selector: '.mantle-overlaypanel .mantle-overlaypanel-close', name: 'overlaypanel', iconSelector: '.mantle-overlaypanel .mantle-overlaypanel-close-icon', variable }),
        arrowCss({ selector: '.mantle-overlaypanel', name: 'overlaypanel', variable }),
        surfaceCss({ selector: '.mantle-tooltip .mantle-tooltip-text', name: 'tooltip.root', variable }),
        rule('.mantle-tooltip .mantle-tooltip-text', `    padding: ${variable('tooltip.text.padding')}; font-size: ${variable('tooltip.text.fontSize')}; border-width: ${variable('tooltip.root.borderWidth', variable('border.width'))};`),
        rule('.mantle-tooltip .mantle-tooltip-arrow', `    display: ${variable('tooltip.arrow.display')};`),
        rule(
            '.mantle-tooltip.mantle-tooltip-right .mantle-tooltip-arrow',
            `    margin-top: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} 0; border-right-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.mantle-tooltip.mantle-tooltip-left .mantle-tooltip-arrow',
            `    margin-top: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} 0 ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.depth')}; border-left-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.mantle-tooltip.mantle-tooltip-top .mantle-tooltip-arrow',
            `    margin-left: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.thickness')} 0; border-top-color: ${variable('tooltip.arrow.color')};`
        ),
        rule(
            '.mantle-tooltip.mantle-tooltip-bottom .mantle-tooltip-arrow',
            `    margin-left: calc(-1 * ${variable('tooltip.arrow.offset')}); border-width: 0 ${variable('tooltip.arrow.thickness')} ${variable('tooltip.arrow.depth')}; border-bottom-color: ${variable('tooltip.arrow.color')};`
        ),
        surfaceCss({ selector: '.mantle-confirm-popup', name: 'confirmpopup.root', variable }),
        contentCss({ selector: '.mantle-confirm-popup .mantle-confirm-popup-content', name: 'confirmpopup.content', variable }),
        rule('.mantle-confirm-popup .mantle-confirm-popup-content', `    gap: ${variable('confirmpopup.content.gap')};`),
        contentCss({ selector: '.mantle-confirm-popup .mantle-confirm-popup-footer', name: 'confirmpopup.footer', variable }),
        rule('.mantle-confirm-popup .mantle-confirm-popup-footer', '    text-align: end;'),
        rule('.mantle-confirm-popup .mantle-confirm-popup-footer .mantle-button + .mantle-button', `    margin-inline-start: ${variable('confirmpopup.footer.buttonGap')};`),
        rule(
            '.mantle-confirm-popup .mantle-confirm-popup-icon',
            `    color: ${variable('confirmpopup.icon.color')};\n    font-size: ${variable('confirmpopup.icon.size')};\n    width: ${variable('confirmpopup.icon.size')};\n    height: ${variable('confirmpopup.icon.size')};`
        ),
        rule('.mantle-confirm-popup .mantle-confirm-popup-message', `    color: ${variable('confirmpopup.message.color')};`),
        arrowCss({ selector: '.mantle-confirm-popup', name: 'confirmpopup', variable }),
        dialogCss({ selector: '.mantle-dialog.mantle-confirm-dialog', name: 'confirmdialog', maskSelector: '.mantle-dialog-mask.mantle-component-overlay:has(> .mantle-confirm-dialog)', variable }),
        rule(
            '.mantle-confirm-dialog .mantle-confirm-dialog-icon',
            `    color: ${variable('confirmdialog.icon.color')};\n    font-size: ${variable('confirmdialog.icon.size')};\n    width: ${variable('confirmdialog.icon.size')};\n    height: ${variable('confirmdialog.icon.size')};`
        ),
        rule('.mantle-confirm-dialog .mantle-confirm-dialog-message', `    color: ${variable('confirmdialog.message.color')};\n    margin: ${variable('confirmdialog.message.margin')};`),
        menuCss({ name: 'menu', variable }),
        contentCss({ selector: '.mantle-menu .mantle-submenu-header', name: 'menu.submenuHeader', variable }),
        rule('.mantle-menu .mantle-submenu-header', `    font-weight: ${variable('menu.submenuHeader.fontWeight')};`),
        rule('.mantle-menu .mantle-submenu-header.mantle-disabled', `    opacity: ${variable('menu.item.disabledOpacity')};`),
        menuCss({ name: 'tieredmenu', variable, nested: true }),
        rule('.mantle-tieredmenu', `    width: ${variable('tieredmenu.root.width')};`),
        menuCss({ name: 'contextmenu', variable, nested: true }),
        menuCss({ name: 'slidemenu', variable, nested: true, direct: true }),
        contentCss({ selector: '.mantle-slidemenu .mantle-slidemenu-backward', name: 'slidemenu.backward', variable }),
        rule(
            '.mantle-slidemenu .mantle-slidemenu-backward',
            `    border-top: ${variable('border.width')} ${variable('border.style')} ${variable('slidemenu.backward.borderColor')};\n    transition: background ${variable('slidemenu.backward.transitionDuration')}, color ${variable('slidemenu.backward.transitionDuration')};`
        ),
        rule('.mantle-slidemenu .mantle-slidemenu-backward:hover', `    background: ${variable('slidemenu.backward.hoverBackground')};\n    color: ${variable('slidemenu.backward.hoverColor')};`),
        rule('.mantle-slidemenu .mantle-slidemenu-backward:active', `    background: ${variable('slidemenu.backward.activeBackground')};\n    color: ${variable('slidemenu.backward.activeColor')};`),
        rule('.mantle-slidemenu .mantle-slidemenu-backward:focus-visible', focusCss('slidemenu.backward', variable)),
        rule(
            '.mantle-slidemenu .mantle-slidemenu-backward-icon',
            `    color: ${variable('slidemenu.backwardIcon.color')};\n    font-size: ${variable('slidemenu.backwardIcon.size')};\n    width: ${variable('slidemenu.backwardIcon.size')};\n    height: ${variable('slidemenu.backwardIcon.size')};\n    margin: ${variable('slidemenu.backwardIcon.margin')};`
        ),
        mobileNavCss(variable),
        maskCss({ selector: '.mantle-blockui.mantle-component-overlay', name: 'blockui', variable })
    ].join('\n');
};
