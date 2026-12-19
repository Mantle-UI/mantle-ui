const cssVariable = (prefix, path, fallback) =>
    `var(--${prefix}-${path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase()}${fallback === undefined ? '' : ', ' + fallback})`;

const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;

const focusCss = (name, variable) => `    outline: ${variable(`${name}.focusRing.width`)} ${variable(`${name}.focusRing.style`)} ${variable(`${name}.focusRing.color`)};
    outline-offset: ${variable(`${name}.focusRing.offset`)};
    box-shadow: none;`;

const surfaceCss = ({ selector, name, variable }) =>
    rule(
        selector,
        `    background: ${variable(`${name}.background`)};
    color: ${variable(`${name}.color`)};
    border: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.borderColor`)};
    border-radius: ${variable(`${name}.borderRadius`)};
    padding: ${variable(`${name}.padding`)};
    box-shadow: ${variable(`${name}.shadow`)};`
    );

const contentCss = ({ selector, name, variable }) => rule(selector, `    background: ${variable(`${name}.background`)};\n    color: ${variable(`${name}.color`)};\n    padding: ${variable(`${name}.padding`)};`);

const iconCss = ({ selector, name, variable }) => rule(selector, `    color: ${variable(`${name}.color`)};\n    width: ${variable(`${name}.size`)};\n    height: ${variable(`${name}.size`)};\n    font-size: ${variable(`${name}.size`)};`);

const linkPaths = ({ root, itemClass, actionClass, contentClass }) => {
    const item = `${root} ${itemClass}`;
    const enabledItem = `${item}:not(.mantle-disabled):not([aria-disabled="true"])`;
    const content = contentClass ? `${item} > ${contentClass}` : '';
    const enabledContent = contentClass ? `${enabledItem} > ${contentClass}:not(.mantle-disabled)` : '';
    const action = `${content || item} > ${actionClass}`;
    const enabledAction = `${enabledContent || enabledItem} > ${actionClass}:not(.mantle-disabled):not([aria-disabled="true"])`;

    return { item, enabledItem, content, enabledContent, action, enabledAction, actionClass, contentClass };
};

const stateTargets = ({ paths, state, activeItem, activeAction, itemFocus }) => {
    const { enabledItem, enabledContent, enabledAction, actionClass, contentClass } = paths;
    const interaction = state === 'focus' ? ':focus-visible' : state === 'hover' ? ':hover' : ':active';
    const selectors = [`${enabledAction}${interaction}`];

    if (state === 'hover' && enabledContent) {
        selectors.push(`${enabledContent}:hover`);
    }

    const itemStates = state === 'focus' && itemFocus ? ['.mantle-focus', ':focus-visible'] : state === 'active' && activeItem ? [activeItem] : [];

    itemStates.forEach((suffix) => {
        const content = contentClass ? `${enabledItem}${suffix} > ${contentClass}:not(.mantle-disabled)` : '';

        if (content) {
            selectors.push(content);
        }

        selectors.push(`${content || `${enabledItem}${suffix}`} > ${actionClass}:not(.mantle-disabled):not([aria-disabled="true"])`);
    });

    if (state === 'active' && activeAction) {
        selectors.push(`${enabledAction}${activeAction}`);
    }

    return selectors;
};

const linkCss = ({
    root,
    name,
    variable,
    itemClass = '.mantle-menuitem',
    actionClass = '.mantle-menuitem-link',
    contentClass = '.mantle-menuitem-content',
    labelClass = '.mantle-menuitem-text',
    iconClass = '.mantle-menuitem-icon',
    iconName,
    labelName,
    submenuIcon = false,
    activeItem = '.mantle-menuitem-active',
    activeAction = '',
    itemFocus = true
}) => {
    const paths = linkPaths({ root, itemClass, actionClass, contentClass });
    const icon = iconName || `${name}.icon`;
    const label = labelName || `${name}.label`;
    const itemToken = labelName ? `${name}.header` : `${name}.item`;
    const target = paths.content || paths.action;
    const states = ['hover', 'focus', 'active'].map((state) => {
        const selectors = stateTargets({ paths, state, activeItem, activeAction, itemFocus });
        const backgrounds = paths.content
            ? selectors.map((selector) => {
                  const actionIndex = selector.lastIndexOf(` > ${actionClass}`);

                  return actionIndex < 0 ? selector : `${selector.slice(0, actionIndex)}:has(> ${selector.slice(actionIndex + 3)})`;
              })
            : selectors;

        return [
            rule(backgrounds, `    background: ${variable(`${itemToken}.${state}Background`)};`),
            rule(selectors, `    color: ${variable(`${itemToken}.${state}Color`)};${state === 'focus' ? `\n${focusCss(itemToken, variable)}` : ''}`),
            rule(
                selectors.map((selector) => `${selector} ${iconClass}`),
                `    color: ${variable(`${icon}.${state}Color`)};`
            ),
            submenuIcon
                ? rule(
                      selectors.map((selector) => `${selector} .mantle-submenu-icon`),
                      `    color: ${variable(`${labelName ? `${name}.headerSubmenuIcon` : `${name}.submenuIcon`}.${state}Color`)};`
                  )
                : ''
        ].join('\n');
    });

    return [
        rule(
            target,
            `    background: ${variable(`${itemToken}.background`)};\n    color: ${variable(`${itemToken}.color`)};\n    border-radius: ${variable(`${itemToken}.borderRadius`)};\n    transition: background ${variable(`${itemToken}.transitionDuration`)}, color ${variable(`${itemToken}.transitionDuration`)};`
        ),
        rule(
            paths.action,
            `    background: ${paths.content ? 'transparent' : variable(`${itemToken}.background`)};\n    color: ${paths.content ? 'inherit' : variable(`${itemToken}.color`)};\n    padding: ${variable(`${itemToken}.padding`)};\n    gap: ${variable(`${itemToken}.gap`)};\n    border-radius: ${variable(`${itemToken}.borderRadius`)};`
        ),
        labelClass ? rule(`${target} ${labelClass}`, `    color: ${variable(`${label}.color`)};`) : '',
        iconCss({ selector: `${target} ${iconClass}`, name: icon, variable }),
        submenuIcon ? iconCss({ selector: `${target} .mantle-submenu-icon`, name: labelName ? `${name}.headerSubmenuIcon` : `${name}.submenuIcon`, variable }) : '',
        ...states,
        rule([`${paths.item}.mantle-disabled > ${contentClass || actionClass}`, `${paths.item}[aria-disabled="true"] > ${contentClass || actionClass}`], `    opacity: ${variable(`${itemToken}.disabledOpacity`)};`)
    ].join('\n');
};

const controlCss = ({ root, name, selector, variable }) => {
    const enabled = `${root} ${selector}:not(:disabled):not(.mantle-disabled):not([aria-disabled="true"])`;

    return [
        rule(
            `${root} ${selector}`,
            `    background: ${variable(`${name}.button.background`)};\n    color: ${variable(`${name}.button.color`)};\n    border-radius: ${variable(`${name}.button.borderRadius`)};\n    width: ${variable(`${name}.button.size`)};\n    height: ${variable(`${name}.button.size`)};\n    padding: ${variable(`${name}.button.padding`)};\n    gap: ${variable(`${name}.button.gap`)};\n    transition: background ${variable(`${name}.button.transitionDuration`)}, color ${variable(`${name}.button.transitionDuration`)};`
        ),
        rule(`${enabled}:hover`, `    background: ${variable(`${name}.button.hoverBackground`)};\n    color: ${variable(`${name}.button.hoverColor`)};`),
        rule(`${enabled}:focus-visible`, `    background: ${variable(`${name}.button.focusBackground`)};\n    color: ${variable(`${name}.button.focusColor`)};\n${focusCss(`${name}.button`, variable)}`),
        rule([`${enabled}:active`, `${enabled}[aria-expanded="true"]`], `    background: ${variable(`${name}.button.activeBackground`)};\n    color: ${variable(`${name}.button.activeColor`)};`),
        rule([`${root} ${selector}:disabled`, `${root} ${selector}.mantle-disabled`, `${root} ${selector}[aria-disabled="true"]`], `    opacity: ${variable(`${name}.button.disabledOpacity`)};`),
        iconCss({ selector: `${root} ${selector} > .mantle-icon`, name: `${name}.buttonIcon`, variable })
    ].join('\n');
};

const separatorCss = ({ root, name, variable }) =>
    rule(`${root} .mantle-menuitem-separator`, `    border: 0;\n    border-top: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.separator.borderColor`)};\n    margin: ${variable(`${name}.separator.margin`)};`);

const menuCss = ({ name, variable }) => {
    const root = `.p-${name}`;

    return [
        surfaceCss({ selector: root, name: `${name}.root`, variable }),
        linkCss({ root, name, variable, submenuIcon: true }),
        rule(`${root} .p-${name}-root-list:focus-visible`, focusCss(`${name}.item`, variable)),
        surfaceCss({ selector: `${root}.p-${name}-mobile-active > .p-${name}-root-list`, name: `${name}.mobileMenu`, variable }),
        controlCss({ root, name, selector: `.p-${name}-button`, variable }),
        separatorCss({ root, name, variable }),
        rule(`${root} .p-${name}-start`, `    color: ${variable(`${name}.start.color`)};`),
        rule(`${root} .p-${name}-end`, `    color: ${variable(`${name}.end.color`)};`)
    ].join('\n');
};

const breadcrumbCss = (variable) => {
    const root = '.mantle-breadcrumb';
    const paths = linkPaths({ root, itemClass: '.mantle-menuitem', actionClass: '.mantle-menuitem-link' });
    const homeStates = ['hover', 'focus', 'active'].map((state) => {
        const homePaths = linkPaths({ root, itemClass: '.mantle-breadcrumb-home', actionClass: '.mantle-menuitem-link' });
        const selectors = stateTargets({ paths: homePaths, state, activeAction: '[aria-current="page"]', itemFocus: false });

        return rule(
            selectors.map((selector) => `${selector} .mantle-menuitem-icon`),
            `    color: ${variable(`breadcrumb.home.${state}IconColor`)};`
        );
    });

    return [
        surfaceCss({ selector: root, name: 'breadcrumb.root', variable }),
        linkCss({ root, name: 'breadcrumb', variable, contentClass: '', activeItem: '', activeAction: '[aria-current="page"]', itemFocus: false }),
        `@media (forced-colors: active) {\n${rule(`${paths.enabledAction}:focus-visible`, '    outline: 2px solid Highlight;\n    outline-offset: -2px;')}}\n`,
        rule(`${root} .mantle-breadcrumb-home .mantle-menuitem-icon`, `    color: ${variable('breadcrumb.home.iconColor')};`),
        ...homeStates,
        rule(`${root} .mantle-menuitem-separator`, `    color: ${variable('breadcrumb.separator.color')};\n    margin: ${variable('breadcrumb.separator.margin')};`),
        iconCss({ selector: `${root} .mantle-breadcrumb-chevron`, name: 'breadcrumb.separatorIcon', variable }),
        rule(`${paths.enabledAction}[aria-current="page"]`, `    color: ${variable('breadcrumb.item.activeColor')};`)
    ].join('\n');
};

const dockCss = (variable) => {
    const paths = linkPaths({ root: '.mantle-dock', itemClass: '.mantle-dock-item', actionClass: '.mantle-dock-action', contentClass: '.mantle-menuitem-content' });

    return [
        rule('.mantle-dock', `    color: ${variable('dock.root.color')};`),
        surfaceCss({ selector: '.mantle-dock .mantle-dock-list-container', name: 'dock.container', variable }),
        contentCss({ selector: '.mantle-dock .mantle-dock-header', name: 'dock.header', variable }),
        contentCss({ selector: '.mantle-dock .mantle-dock-footer', name: 'dock.footer', variable }),
        rule('.mantle-dock .mantle-dock-list', `    gap: ${variable('dock.menu.gap')};`),
        linkCss({ root: '.mantle-dock', name: 'dock', variable, itemClass: '.mantle-dock-item', actionClass: '.mantle-dock-action', iconClass: '.mantle-dock-action-icon', labelClass: '', activeItem: '', iconName: 'dock.icon', labelName: '' }),
        rule(paths.action, `    width: ${variable('dock.item.size')};\n    height: ${variable('dock.item.size')};`),
        rule('.mantle-dock .mantle-dock-list:focus-visible', focusCss('dock.item', variable)),
        rule(
            '.mantle-dock .mantle-dock-item-current:not(.mantle-focus):not([aria-disabled="true"]) > .mantle-menuitem-content > .mantle-dock-action:not(.mantle-disabled)',
            `    background: ${variable('dock.item.hoverBackground')};\n    color: ${variable('dock.item.hoverColor')};`
        ),
        rule('.mantle-dock .mantle-dock-item-current:not(.mantle-focus):not([aria-disabled="true"]) > .mantle-menuitem-content > .mantle-dock-action:not(.mantle-disabled) .mantle-dock-action-icon', `    color: ${variable('dock.icon.hoverColor')};`)
    ].join('\n');
};

const panelMenuCss = (variable) => {
    const header = '.mantle-panelmenu .mantle-panelmenu-header';
    const paths = linkPaths({ root: '.mantle-panelmenu', itemClass: '.mantle-menuitem', actionClass: '.mantle-menuitem-link', contentClass: '.mantle-menuitem-content' });

    return [
        rule('.mantle-panelmenu', `    color: ${variable('panelmenu.root.color')};`),
        rule('.mantle-panelmenu .mantle-panelmenu-panel', `    margin: ${variable('panelmenu.panel.margin')};`),
        rule(`${header} > .mantle-panelmenu-header-content`, `    border: ${variable('border.width')} ${variable('border.style')} ${variable('panelmenu.header.borderColor')};\n    font-weight: ${variable('panelmenu.header.fontWeight')};`),
        linkCss({
            root: '.mantle-panelmenu',
            name: 'panelmenu',
            variable,
            itemClass: '.mantle-panelmenu-header',
            actionClass: '.mantle-panelmenu-header-link',
            contentClass: '.mantle-panelmenu-header-content',
            iconName: 'panelmenu.headerIcon',
            labelName: 'panelmenu.headerLabel',
            submenuIcon: true,
            activeItem: '[aria-expanded="true"]'
        }),
        rule(`${header}:focus-visible`, '    outline: 0;'),
        rule(`${header}[aria-expanded="true"] > .mantle-panelmenu-header-content`, `    border-radius: ${variable('panelmenu.header.borderRadius')} ${variable('panelmenu.header.borderRadius')} 0 0;`),
        contentCss({ selector: '.mantle-panelmenu .mantle-panelmenu-content', name: 'panelmenu.content', variable }),
        rule(
            '.mantle-panelmenu .mantle-panelmenu-content',
            `    border: ${variable('border.width')} ${variable('border.style')} ${variable('panelmenu.content.borderColor')};\n    border-top: 0;\n    border-radius: 0 0 ${variable('panelmenu.content.borderRadius')} ${variable('panelmenu.content.borderRadius')};`
        ),
        linkCss({ root: '.mantle-panelmenu', name: 'panelmenu', variable, submenuIcon: true, activeItem: '[aria-expanded="true"]' }),
        rule('.mantle-panelmenu .mantle-panelmenu-content .mantle-panelmenu-root-list:focus-visible', focusCss('panelmenu.item', variable)),
        rule('.mantle-panelmenu .mantle-submenu-list:not(.mantle-panelmenu-root-list)', `    padding-inline-start: ${variable('panelmenu.submenu.indent')};`),
        rule(`${paths.enabledItem}[aria-expanded="true"] > .mantle-menuitem-content > .mantle-menuitem-link`, `    color: ${variable('panelmenu.item.activeColor')};`),
        separatorCss({ root: '.mantle-panelmenu', name: 'panelmenu', variable })
    ].join('\n');
};

const stepsCss = (variable) => {
    const paths = linkPaths({ root: '.mantle-steps', itemClass: '.mantle-steps-item', actionClass: '.mantle-menuitem-link' });
    const current = `${paths.enabledItem}.mantle-steps-current > .mantle-menuitem-link`;

    return [
        contentCss({ selector: '.mantle-steps', name: 'steps.root', variable }),
        linkCss({ root: '.mantle-steps', name: 'steps', variable, itemClass: '.mantle-steps-item', contentClass: '', labelClass: '.mantle-steps-title', activeItem: '.mantle-steps-current', itemFocus: false }),
        rule('.mantle-steps > ol:focus-visible', focusCss('steps.item', variable)),
        rule(
            '.mantle-steps .mantle-steps-item:before',
            `    content: '';\n    position: absolute;\n    top: ${variable('steps.connector.offset')};\n    left: 0;\n    width: 100%;\n    border-top: ${variable('steps.connector.width')} solid ${variable('steps.connector.color')};`
        ),
        rule(paths.action, '    position: relative;'),
        rule(
            '.mantle-steps .mantle-steps-number',
            `    background: ${variable('steps.number.background')};\n    color: ${variable('steps.number.color')};\n    border: ${variable('border.width')} ${variable('border.style')} ${variable('steps.number.borderColor')};\n    border-radius: ${variable('steps.number.borderRadius')};\n    width: ${variable('steps.number.size')};\n    height: ${variable('steps.number.size')};\n    font-size: ${variable('steps.number.fontSize')};`
        ),
        rule(
            `${paths.enabledAction.replace('.mantle-steps-item', '.mantle-steps-item:not(.mantle-steps-current)')}:hover .mantle-steps-number`,
            `    background: ${variable('steps.number.hoverBackground')};\n    color: ${variable('steps.number.hoverColor')};\n    border-color: ${variable('steps.number.hoverBorderColor')};`
        ),
        rule(`${current} .mantle-steps-number`, `    background: ${variable('steps.number.activeBackground')};\n    color: ${variable('steps.number.activeColor')};\n    border-color: ${variable('steps.number.activeBorderColor')};`),
        rule('.mantle-steps .mantle-steps-title', `    font-weight: ${variable('steps.label.fontWeight')};\n    margin-top: ${variable('steps.label.marginTop')};`),
        rule(`${current} .mantle-steps-title`, `    color: ${variable('steps.label.activeColor')};\n    font-weight: ${variable('steps.label.activeFontWeight')};`)
    ].join('\n');
};

const tabMenuCss = (variable) => {
    const paths = linkPaths({ root: '.mantle-tabmenu', itemClass: '.mantle-tabmenuitem', actionClass: '.mantle-menuitem-link' });

    return [
        rule('.mantle-tabmenu', `    background: ${variable('tabmenu.root.background')};\n    color: ${variable('tabmenu.root.color')};`),
        rule('.mantle-tabmenu .mantle-tabmenu-nav', `    position: relative;\n    border-bottom: ${variable('tabmenu.root.borderWidth')} solid ${variable('tabmenu.root.borderColor')};`),
        linkCss({ root: '.mantle-tabmenu', name: 'tabmenu', variable, itemClass: '.mantle-tabmenuitem', contentClass: '', activeItem: '.mantle-highlight', itemFocus: false }),
        rule(
            paths.action,
            `    border-bottom: ${variable('tabmenu.root.borderWidth')} solid ${variable('tabmenu.item.borderColor')};\n    margin-bottom: calc(-1 * ${variable('tabmenu.root.borderWidth')});\n    font-weight: ${variable('tabmenu.item.fontWeight')};\n    border-radius: ${variable('tabmenu.item.borderRadius')} ${variable('tabmenu.item.borderRadius')} 0 0;`
        ),
        rule(`${paths.enabledAction.replace('.mantle-tabmenuitem', '.mantle-tabmenuitem:not(.mantle-highlight)')}:hover`, `    border-bottom-color: ${variable('tabmenu.item.hoverBorderColor')};`),
        rule(`${paths.enabledItem}.mantle-highlight > .mantle-menuitem-link`, `    border-bottom-color: ${variable('tabmenu.item.activeBorderColor')};`),
        rule(
            `${paths.enabledAction.replace('.mantle-tabmenuitem', '.mantle-tabmenuitem:not(.mantle-highlight)')}:active`,
            `    color: ${variable('tabmenu.item.pressedColor', variable('tabmenu.item.activeColor'))};\n    background: ${variable('tabmenu.item.pressedBackground', variable('tabmenu.item.activeBackground'))};`
        ),
        // Width and left are measured and written inline by TabMenu.
        rule(
            '.mantle-tabmenu .mantle-tabmenu-ink-bar',
            `    display: block;\n    position: absolute;\n    bottom: 0;\n    pointer-events: none;\n    background: ${variable('tabmenu.inkbar.background')};\n    height: ${variable('tabmenu.inkbar.height')};\n    border-radius: ${variable('tabmenu.inkbar.borderRadius')};\n    transition: left ${variable('tabmenu.inkbar.transitionDuration')}, width ${variable('tabmenu.inkbar.transitionDuration')};`
        )
    ].join('\n');
};

const megaMenuPaletteStatesCss = (variable) => {
    const baseRoot = '.mantle-megamenu > .mantle-megamenu-root-list > .mantle-menuitem';
    const baseLeaf = '.mantle-megamenu .mantle-megamenu-submenu > .mantle-menuitem';
    const enabled = (base) => `${base}:not(.mantle-disabled):not([aria-disabled="true"]) > .mantle-menuitem-content:not(.mantle-disabled)`;
    const action = '.mantle-menuitem-link:not(.mantle-disabled):not([aria-disabled="true"])';

    const pressed = (base, kind) => {
        const content = enabled(base);
        const ink = variable('megamenu.item.' + kind + 'PressedColor', variable('megamenu.item.activeColor'));
        const fill = variable('megamenu.item.' + kind + 'PressedBackground', variable('megamenu.item.activeBackground'));

        return [rule(`${content}:has(> ${action}:active)`, `    background: ${fill};`), rule(`${content} > ${action}:active`, `    color: ${ink};`)].join('\n');
    };

    const hovered = enabled(baseRoot + ':not(.mantle-menuitem-active)');

    return [rule(`${hovered}:has(> ${action}:hover:not(:active))`, `    background: ${variable('megamenu.item.rootHoverBackground', variable('megamenu.item.hoverBackground'))};`), pressed(baseRoot, 'root'), pressed(baseLeaf, 'leaf')].join('\n');
};

/** Flat rules are scoped by the Mantle theme engine. */
export const NavigationCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path, fallback) => cssVariable(prefix, path, fallback);

    return [
        breadcrumbCss(variable),
        dockCss(variable),
        menuCss({ name: 'megamenu', variable }),
        megaMenuPaletteStatesCss(variable),
        surfaceCss({ selector: '.mantle-megamenu .mantle-megamenu-panel', name: 'megamenu.panel', variable }),
        rule('.mantle-megamenu .mantle-megamenu-submenu', `    padding: ${variable('megamenu.submenu.padding')};`),
        rule('.mantle-megamenu:where(:not(.mantle-megamenu-mobile-active)) .mantle-megamenu-submenu', `    width: ${variable('megamenu.submenu.width')};`),
        contentCss({ selector: '.mantle-megamenu .mantle-megamenu-submenu-header', name: 'megamenu.submenuHeader', variable }),
        rule('.mantle-megamenu .mantle-megamenu-submenu-header', `    font-weight: ${variable('megamenu.submenuHeader.fontWeight')};`),
        rule('.mantle-megamenu .mantle-megamenu-submenu-header.mantle-disabled', `    opacity: ${variable('megamenu.item.disabledOpacity')};`),
        rule('.mantle-megamenu .mantle-megamenu-grid', `    gap: ${variable('megamenu.grid.gap')};`),
        rule('.mantle-megamenu .mantle-megamenu-grid > div[class*="mantle-megamenu-col-"]', `    padding: ${variable('megamenu.column.padding')};`),
        menuCss({ name: 'menubar', variable }),
        surfaceCss({ selector: '.mantle-menubar .mantle-submenu-list', name: 'menubar.submenu', variable }),
        panelMenuCss(variable),
        stepsCss(variable),
        tabMenuCss(variable)
    ].join('\n');
};
