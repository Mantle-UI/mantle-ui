const cssVariable = (prefix, path) =>
    `var(--${prefix}-${path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase()})`;

const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;

const focusCss = (name, variable) => `    outline: ${variable(`${name}.focusRing.width`)} ${variable(`${name}.focusRing.style`)} ${variable(`${name}.focusRing.color`)};
    outline-offset: ${variable(`${name}.focusRing.offset`)};
    box-shadow: none;`;

const actionCss = ({ selector, name, variable, enabled = `${selector}:enabled`, rotation = false, motion = false }) =>
    [
        rule(
            selector,
            `    background: ${variable(`${name}.background`)};\n    color: ${variable(`${name}.color`)};\n    border: 0;\n    padding: 0;\n    width: ${variable(`${name}.size`)};\n    height: ${variable(`${name}.size`)};\n    border-radius: ${variable(`${name}.borderRadius`)};\n    transition: background ${variable(`${name}.transitionDuration`)}, color ${variable(`${name}.transitionDuration`)}${rotation ? ', transform 250ms cubic-bezier(0.4, 0, 0.2, 1)' : ''}${motion ? `, opacity ${variable(`${name}.motionDuration`)}` : ''};`
        ),
        rule(`${enabled}:hover`, `    background: ${variable(`${name}.hoverBackground`)};\n    color: ${variable(`${name}.hoverColor`)};`),
        rule(`${enabled}:active`, `    background: ${variable(`${name}.activeBackground`)};\n    color: ${variable(`${name}.activeColor`)};`),
        rule(`${enabled}:focus-visible`, focusCss(name, variable))
    ].join('\n');

export const AdvancedCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path) => cssVariable(prefix, path);
    const completedHeaders = ['.mantle-stepper.mantle-stepper-horizontal .mantle-stepper-header:has(~ .mantle-highlight)', '.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel:has(~ .mantle-stepper-panel-active) .mantle-stepper-header'];

    return [
        rule('.mantle-metergroup', `    color: ${variable('metergroup.root.color')};`),
        rule('.mantle-metergroup.mantle-metergroup-vertical', `    gap: ${variable('metergroup.root.gap')};`),
        rule('.mantle-metergroup .mantle-metergroup-meter-container', `    background: ${variable('metergroup.meterContainer.background')};\n    border-radius: ${variable('metergroup.meterContainer.borderRadius')};\n    overflow: hidden;`),
        rule('.mantle-metergroup.mantle-metergroup-horizontal .mantle-metergroup-meter-container', `    height: ${variable('metergroup.meterContainer.size')};`),
        rule('.mantle-metergroup.mantle-metergroup-vertical .mantle-metergroup-meter-container', `    width: ${variable('metergroup.meterContainer.size')};\n    height: 100%;\n    flex-shrink: 0;`),
        rule('.mantle-metergroup .mantle-metergroup-meter', `    background-color: ${variable('metergroup.meter.background')};\n    border: 0;`),
        rule('.mantle-metergroup .mantle-metergroup-label-list', `    gap: ${variable('metergroup.labelList.gap')};\n    flex-wrap: wrap;`),
        rule('.mantle-metergroup.mantle-metergroup-horizontal .mantle-metergroup-label-list-start', `    margin-bottom: ${variable('metergroup.root.gap')};`),
        rule('.mantle-metergroup.mantle-metergroup-horizontal .mantle-metergroup-label-list-end', `    margin-top: ${variable('metergroup.root.gap')};`),
        rule('.mantle-metergroup .mantle-metergroup-label-list-item', `    gap: ${variable('metergroup.label.gap')};\n    line-height: ${variable('metergroup.label.lineHeight')};`),
        rule('.mantle-metergroup .mantle-metergroup-label', `    color: ${variable('metergroup.label.color')};`),
        rule(
            '.mantle-metergroup .mantle-metergroup-label-type',
            `    background-color: ${variable('metergroup.labelMarker.color')};\n    width: ${variable('metergroup.labelMarker.size')};\n    height: ${variable('metergroup.labelMarker.size')};\n    border-radius: ${variable('metergroup.labelMarker.borderRadius')};\n    flex-shrink: 0;`
        ),
        rule(
            '.mantle-metergroup .mantle-metergroup-label-icon',
            `    color: ${variable('metergroup.labelIcon.color')};\n    width: ${variable('metergroup.labelIcon.size')};\n    height: ${variable('metergroup.labelIcon.size')};\n    font-size: ${variable('metergroup.labelIcon.size')};`
        ),
        rule('.mantle-organizationchart', `    color: ${variable('organizationchart.root.color')};`),
        rule('.mantle-organizationchart .mantle-organizationchart-table > tbody > tr > td', `    padding: ${variable('organizationchart.cell.padding')};`),
        rule(
            '.mantle-organizationchart .mantle-organizationchart-node-content',
            `    background: ${variable('organizationchart.node.background')};\n    color: ${variable('organizationchart.node.color')};\n    border: ${variable('border.width')} ${variable('border.style')} ${variable('organizationchart.node.borderColor')};\n    border-radius: ${variable('organizationchart.node.borderRadius')};\n    padding: ${variable('organizationchart.node.padding')};\n    transition: background ${variable('organizationchart.node.transitionDuration')}, color ${variable('organizationchart.node.transitionDuration')}, border-color ${variable('organizationchart.node.transitionDuration')};`
        ),
        rule('.mantle-organizationchart .mantle-organizationchart-selectable-node:not(.mantle-highlight):hover', `    background: ${variable('organizationchart.node.hoverBackground')};\n    color: ${variable('organizationchart.node.hoverColor')};`),
        rule(
            '.mantle-organizationchart .mantle-organizationchart-node-content.mantle-highlight',
            `    background: ${variable('organizationchart.node.selectedBackground')};\n    color: ${variable('organizationchart.node.selectedColor')};\n    border-color: ${variable('organizationchart.node.selectedBorderColor')};`
        ),
        rule('.mantle-organizationchart .mantle-organizationchart-selectable-node:focus-visible', focusCss('organizationchart.node', variable)),
        rule(
            '.mantle-organizationchart .mantle-organizationchart-line-down',
            `    background: ${variable('organizationchart.connector.color')};\n    width: ${variable('organizationchart.connector.width')};\n    height: ${variable('organizationchart.connector.height')};`
        ),
        rule('.mantle-organizationchart .mantle-organizationchart-line-left', `    border-right: ${variable('organizationchart.connector.width')} solid ${variable('organizationchart.connector.color')};`),
        rule('.mantle-organizationchart .mantle-organizationchart-line-top', `    border-top: ${variable('organizationchart.connector.width')} solid ${variable('organizationchart.connector.color')};`),
        actionCss({
            selector: '.mantle-organizationchart .mantle-organizationchart-node-content .mantle-node-toggler',
            name: 'organizationchart.toggler',
            enabled: '.mantle-organizationchart .mantle-organizationchart-node-content .mantle-node-toggler:not(.mantle-disabled)',
            variable
        }),
        rule(
            '.mantle-organizationchart .mantle-organizationchart-node-content .mantle-node-toggler',
            `    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    bottom: calc(-1 * ${variable('organizationchart.toggler.size')} / 2);\n    margin-left: calc(-1 * ${variable('organizationchart.toggler.size')} / 2);`
        ),
        rule('.mantle-organizationchart .mantle-node-toggler > i', '    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    color: inherit;'),
        rule(
            '.mantle-organizationchart .mantle-node-toggler .mantle-node-toggler-icon',
            `    top: 0;\n    color: ${variable('organizationchart.togglerIcon.color')};\n    width: ${variable('organizationchart.togglerIcon.size')};\n    height: ${variable('organizationchart.togglerIcon.size')};\n    font-size: ${variable('organizationchart.togglerIcon.size')};`
        ),
        rule('.mantle-organizationchart .mantle-organizationchart-node-content.mantle-highlight .mantle-node-toggler .mantle-node-toggler-icon', `    color: ${variable('organizationchart.togglerIcon.selectedColor')};`),
        actionCss({ selector: '.mantle-scrolltop.mantle-link', name: 'scrolltop.root', variable, motion: true }),
        rule('.mantle-scrolltop', `    bottom: ${variable('scrolltop.root.bottom')};\n    right: ${variable('scrolltop.root.right')};\n    box-shadow: ${variable('scrolltop.root.shadow')};`),
        rule('.mantle-scrolltop:disabled', `    opacity: ${variable('scrolltop.root.disabledOpacity')};`),
        rule(
            '.mantle-scrolltop .mantle-scrolltop-icon',
            `    color: ${variable('scrolltop.icon.color')};\n    width: ${variable('scrolltop.icon.size')};\n    height: ${variable('scrolltop.icon.size')};\n    font-size: ${variable('scrolltop.icon.size')};`
        ),
        rule('.mantle-speeddial.mantle-speeddial-linear', `    gap: ${variable('speeddial.root.gap')};`),
        rule('.mantle-speeddial.mantle-disabled', `    opacity: ${variable('speeddial.root.disabledOpacity')};`),
        actionCss({ selector: '.mantle-speeddial .mantle-speeddial-button.mantle-button.mantle-button-rounded.mantle-button-icon-only', name: 'speeddial.button', variable, rotation: true }),
        rule(
            '.mantle-speeddial.mantle-speeddial-opened .mantle-speeddial-button.mantle-button.mantle-button-icon-only:enabled:not(:hover):not(:active)',
            `    background: ${variable('speeddial.button.openedBackground')};\n    color: ${variable('speeddial.button.openedColor')};`
        ),
        rule('.mantle-speeddial .mantle-speeddial-button.mantle-button:disabled', '    opacity: 1;'),
        rule(
            '.mantle-speeddial .mantle-speeddial-button.mantle-button .mantle-button-icon',
            `    width: ${variable('speeddial.button.iconSize')};\n    height: ${variable('speeddial.button.iconSize')};\n    font-size: ${variable('speeddial.button.iconSize')};\n    color: inherit;`
        ),
        rule('.mantle-speeddial.mantle-speeddial-linear .mantle-speeddial-list', `    gap: ${variable('speeddial.menu.gap')};\n    outline: 0;`),
        rule('.mantle-speeddial .mantle-speeddial-item', `    margin: 0;\n    transition-duration: ${variable('speeddial.item.transformDuration')}, ${variable('speeddial.item.opacityDuration')};`),
        actionCss({ selector: '.mantle-speeddial .mantle-speeddial-action', name: 'speeddial.action', enabled: '.mantle-speeddial:not(.mantle-disabled) .mantle-speeddial-action:not(.mantle-disabled)', variable }),
        rule(
            ['.mantle-speeddial:not(.mantle-disabled) .mantle-speeddial-item.mantle-focus > .mantle-speeddial-action:not(.mantle-disabled)', '.mantle-speeddial:not(.mantle-disabled) .mantle-speeddial-action:not(.mantle-disabled):focus-visible'],
            `    background: ${variable('speeddial.action.focusBackground')};\n    color: ${variable('speeddial.action.focusColor')};\n${focusCss('speeddial.action', variable)}`
        ),
        rule('.mantle-speeddial:not(.mantle-disabled) .mantle-speeddial-action.mantle-disabled', `    opacity: ${variable('speeddial.action.disabledOpacity')};`),
        rule('.mantle-speeddial.mantle-disabled .mantle-speeddial-action.mantle-disabled', '    opacity: 1;'),
        rule(
            '.mantle-speeddial .mantle-speeddial-action-icon',
            `    color: ${variable('speeddial.actionIcon.color')};\n    width: ${variable('speeddial.actionIcon.size')};\n    height: ${variable('speeddial.actionIcon.size')};\n    font-size: ${variable('speeddial.actionIcon.size')};`
        ),
        rule('.mantle-speeddial-mask', `    background: ${variable('speeddial.mask.background')};\n    border-radius: ${variable('speeddial.mask.borderRadius')};`),
        rule('.mantle-stepper', `    color: ${variable('stepper.root.color')};`),
        rule('.mantle-stepper .mantle-stepper-nav', `    padding: ${variable('stepper.nav.padding')};\n    gap: ${variable('stepper.nav.gap')};`),
        rule('.mantle-stepper .mantle-stepper-header', `    padding: ${variable('stepper.header.padding')};`),
        rule('.mantle-stepper .mantle-stepper-header.mantle-disabled', `    opacity: ${variable('stepper.header.disabledOpacity')};`),
        rule(
            '.mantle-stepper .mantle-stepper-header .mantle-stepper-action',
            `    background: ${variable('stepper.action.background')};\n    color: ${variable('stepper.action.color')};\n    border-radius: ${variable('stepper.action.borderRadius')};\n    padding: ${variable('stepper.action.padding')};\n    gap: ${variable('stepper.action.gap')};\n    transition: background ${variable('stepper.action.transitionDuration')}, color ${variable('stepper.action.transitionDuration')};`
        ),
        rule('.mantle-stepper .mantle-stepper-header:not(.mantle-disabled) .mantle-stepper-action:hover', `    background: ${variable('stepper.action.hoverBackground')};\n    color: ${variable('stepper.action.hoverColor')};`),
        rule('.mantle-stepper .mantle-stepper-header:not(.mantle-disabled) .mantle-stepper-action:focus-visible', focusCss('stepper.action', variable)),
        rule(
            '.mantle-stepper .mantle-stepper-action .mantle-stepper-number',
            `    box-sizing: border-box;\n    background: ${variable('stepper.number.background')};\n    color: ${variable('stepper.number.color')};\n    border: ${variable('stepper.number.borderWidth')} solid ${variable('stepper.number.borderColor')};\n    border-radius: ${variable('stepper.number.borderRadius')};\n    min-width: ${variable('stepper.number.size')};\n    height: ${variable('stepper.number.size')};\n    font-size: ${variable('stepper.number.fontSize')};\n    font-weight: ${variable('stepper.number.fontWeight')};\n    flex-shrink: 0;\n    transition: background ${variable('stepper.action.transitionDuration')}, color ${variable('stepper.action.transitionDuration')}, border-color ${variable('stepper.action.transitionDuration')};`
        ),
        rule('.mantle-stepper .mantle-stepper-action .mantle-stepper-title', `    color: ${variable('stepper.title.color')};\n    font-weight: ${variable('stepper.title.fontWeight')};\n    font-size: ${variable('stepper.title.fontSize')};`),
        rule('.mantle-stepper .mantle-stepper-header:not(.mantle-disabled) .mantle-stepper-action:hover .mantle-stepper-title', `    color: ${variable('stepper.title.hoverColor')};`),
        rule(
            completedHeaders.map((selector) => `${selector} .mantle-stepper-number`),
            `    background: ${variable('stepper.number.completedBackground')};\n    color: ${variable('stepper.number.completedColor')};\n    border-color: ${variable('stepper.number.completedBorderColor')};`
        ),
        rule(
            completedHeaders.map((selector) => `${selector} .mantle-stepper-title`),
            `    color: ${variable('stepper.title.completedColor')};`
        ),
        rule(
            '.mantle-stepper .mantle-stepper-header.mantle-highlight .mantle-stepper-number',
            `    background: ${variable('stepper.number.activeBackground')};\n    color: ${variable('stepper.number.activeColor')};\n    border-color: ${variable('stepper.number.activeBorderColor')};`
        ),
        rule('.mantle-stepper .mantle-stepper-header.mantle-highlight .mantle-stepper-title', `    color: ${variable('stepper.title.activeColor')};`),
        rule(
            '.mantle-stepper .mantle-stepper-separator',
            `    background: ${variable('stepper.separator.color')};\n    width: 100%;\n    height: ${variable('stepper.separator.size')};\n    margin-inline-start: ${variable('stepper.separator.horizontalMargin')};`
        ),
        rule(
            [
                '.mantle-stepper.mantle-stepper-horizontal .mantle-stepper-header:has(~ .mantle-highlight) .mantle-stepper-separator',
                '.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel:has(~ .mantle-stepper-panel-active) .mantle-stepper-separator'
            ],
            `    background: ${variable('stepper.separator.completedColor')};`
        ),
        rule(
            '.mantle-stepper .mantle-stepper-panels',
            `    background: ${variable('stepper.panels.background')};\n    color: ${variable('stepper.panels.color')};\n    border-radius: ${variable('stepper.panels.borderRadius')};\n    padding: ${variable('stepper.panels.padding')};`
        ),
        rule('.mantle-stepper .mantle-stepper-content', `    background: ${variable('stepper.content.background')};\n    color: ${variable('stepper.content.color')};\n    padding: ${variable('stepper.content.padding')};`),
        rule('.mantle-stepper.mantle-stepper-vertical', '    display: flex;\n    flex-direction: column;'),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel', '    display: flex;\n    flex-direction: column;\n    flex: initial;'),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel.mantle-stepper-panel-active', '    flex: 1 1 auto;'),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-header', '    flex: initial;'),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-toggleable-content', `    display: flex;\n    flex: 1 1 auto;\n    background: ${variable('stepper.content.background')};\n    color: ${variable('stepper.content.color')};`),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel .mantle-stepper-content', `    width: 100%;\n    padding: ${variable('stepper.content.verticalPadding')};`),
        rule(
            '.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel .mantle-stepper-separator',
            `    flex: 0 0 auto;\n    width: ${variable('stepper.separator.size')};\n    height: auto;\n    margin-inline-start: ${variable('stepper.separator.verticalMargin')};`
        ),
        rule('.mantle-stepper.mantle-stepper-vertical .mantle-stepper-panel:not(:has(~ .mantle-stepper-panel)) .mantle-stepper-content', `    padding: ${variable('stepper.content.lastVerticalPadding')};`),
        ...['start', 'end'].map((part) => rule(`.mantle-stepper > .mantle-stepper-${part}`, `    color: ${variable(`stepper.${part}.color`)};\n    padding: ${variable(`stepper.${part}.padding`)};`))
    ].join('\n');
};
