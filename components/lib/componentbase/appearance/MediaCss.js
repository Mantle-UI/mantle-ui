const cssVariable = (prefix, path) =>
    `var(--${prefix}-${path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase()})`;

const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;

const focusCss = (name, variable) => `    outline: ${variable(`${name}.focusRing.width`)} ${variable(`${name}.focusRing.style`)} ${variable(`${name}.focusRing.color`)};
    outline-offset: ${variable(`${name}.focusRing.offset`)};
    box-shadow: none;`;

const contentCss = (selector, name, variable) => rule(selector, `    background: ${variable(`${name}.background`)};\n    color: ${variable(`${name}.color`)};\n    padding: ${variable(`${name}.padding`)};`);

const surfaceCss = (selector, name, variable) =>
    rule(
        selector,
        `    background: ${variable(`${name}.background`)};\n    color: ${variable(`${name}.color`)};\n    border: ${variable('border.width')} ${variable('border.style')} ${variable(`${name}.borderColor`)};\n    border-radius: ${variable(`${name}.borderRadius`)};`
    );

const actionCss = ({ selectors, name, iconSelectors, variable }) => {
    const enabled = selectors.map((selector) => `${selector}:enabled:not(.mantle-disabled)`);

    return [
        rule(
            selectors,
            `    background: ${variable(`${name}.background`)};\n    color: ${variable(`${name}.color`)};\n    border: 0;\n    padding: 0;\n    border-radius: ${variable(`${name}.borderRadius`)};\n    width: ${variable(`${name}.size`)};\n    height: ${variable(`${name}.size`)};\n    transition: background ${variable(`${name}.transitionDuration`)}, color ${variable(`${name}.transitionDuration`)};`
        ),
        rule(
            enabled.map((selector) => `${selector}:hover`),
            `    background: ${variable(`${name}.hoverBackground`)};\n    color: ${variable(`${name}.hoverColor`)};`
        ),
        rule(
            enabled.map((selector) => `${selector}:active`),
            `    background: ${variable(`${name}.activeBackground`)};\n    color: ${variable(`${name}.activeColor`)};`
        ),
        rule(
            enabled.map((selector) => `${selector}:focus-visible`),
            focusCss(name, variable)
        ),
        rule(
            selectors.map((selector) => `${selector}:disabled`),
            `    opacity: ${variable(`${name}.disabledOpacity`)};`
        ),
        rule(iconSelectors, `    width: ${variable(`${name}.iconSize`)};\n    height: ${variable(`${name}.iconSize`)};\n    font-size: ${variable(`${name}.iconSize`)};\n    color: inherit;`)
    ].join('\n');
};

const indicatorsCss = ({ name, variable }) => {
    const root = `.p-${name}`;
    const indicator = `${root} .p-${name}-indicator`;
    const button = `${indicator} > button`;

    return [
        rule(`${root} .p-${name}-indicators`, `    padding: ${variable(`${name}.indicators.padding`)};\n    gap: ${variable(`${name}.indicators.gap`)};`),
        rule(
            button,
            `    background: ${variable(`${name}.indicator.background`)};\n    width: ${variable(`${name}.indicator.width`)};\n    height: ${variable(`${name}.indicator.height`)};\n    border-radius: ${variable(`${name}.indicator.borderRadius`)};\n    border: 0;\n    padding: 0;\n    transition: background ${variable(`${name}.indicator.transitionDuration`)};`
        ),
        rule(`${button}:hover`, `    background: ${variable(`${name}.indicator.hoverBackground`)};`),
        rule(`${indicator}.mantle-highlight > button`, `    background: ${variable(`${name}.indicator.activeBackground`)};`),
        rule(`${indicator}.mantle-highlight > button:hover`, `    background: ${variable(`${name}.indicator.activeHoverBackground`)};`),
        rule(`${button}:focus-visible`, focusCss(`${name}.indicator`, variable)),
        name === 'galleria' ? rule(`${indicator}:focus-visible`, focusCss(`${name}.indicator`, variable)) : ''
    ].join('\n');
};

const maskCss = (selector, name, variable) => rule(selector, `    background: ${variable(`${name}.mask.background`)};\n    color: ${variable(`${name}.mask.color`)};\n    transition-duration: ${variable(`${name}.mask.transitionDuration`)};`);

export const MediaCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path) => cssVariable(prefix, path);
    const fullscreenNavigator = '.mantle-galleria.mantle-galleria-fullscreen .mantle-galleria-item-nav';
    const enabledFullscreenNavigator = fullscreenNavigator + ':enabled:not(.mantle-disabled)';

    return [
        rule(
            '.mantle-avatar',
            `    box-sizing: border-box;\n    background: ${variable('avatar.root.background')};\n    color: ${variable('avatar.root.color')};\n    border: ${variable('avatar.root.borderWidth')} solid ${variable('avatar.root.borderColor')};\n    border-radius: ${variable('avatar.root.borderRadius')};\n    width: ${variable('avatar.root.width')};\n    height: ${variable('avatar.root.height')};\n    font-size: ${variable('avatar.root.fontSize')};\n    font-weight: ${variable('avatar.root.fontWeight')};\n    transition: background ${variable('avatar.root.transitionDuration')};`
        ),
        rule('.mantle-avatar .mantle-avatar-text', `    color: ${variable('avatar.label.color')};`),
        rule('.mantle-avatar .mantle-avatar-icon', `    color: ${variable('avatar.icon.color')};\n    width: ${variable('avatar.icon.size')};\n    height: ${variable('avatar.icon.size')};\n    font-size: ${variable('avatar.icon.size')};`),
        rule('.mantle-avatar.mantle-avatar-image', `    background: ${variable('avatar.image.background')};`),
        rule('.mantle-avatar > img', `    object-fit: ${variable('avatar.image.objectFit')};\n    border-radius: inherit;`),
        rule('.mantle-avatar.mantle-avatar-circle', `    border-radius: ${variable('avatar.circle.borderRadius')};`),
        rule('.mantle-avatar.mantle-avatar-circle > img', `    border-radius: inherit;`),
        ...['large', 'xlarge'].flatMap((size) => {
            const selector = `.mantle-avatar.mantle-avatar-${size === 'large' ? 'lg' : 'xl'}`;

            return [
                rule(selector, `    width: ${variable(`avatar.${size}.width`)};\n    height: ${variable(`avatar.${size}.height`)};\n    font-size: ${variable(`avatar.${size}.fontSize`)};`),
                rule(`${selector} .mantle-avatar-icon`, `    width: ${variable(`avatar.${size}.iconSize`)};\n    height: ${variable(`avatar.${size}.iconSize`)};\n    font-size: ${variable(`avatar.${size}.iconSize`)};`)
            ];
        }),
        rule('.mantle-avatar.mantle-avatar-clickable:not(.mantle-avatar-image):hover', `    background: ${variable('avatar.root.hoverBackground')};`),
        rule('.mantle-avatar.mantle-avatar-clickable:focus-visible', focusCss('avatar.root', variable)),
        rule('.mantle-avatar-group', `    gap: ${variable('avatargroup.root.gap')};\n    padding: ${variable('avatargroup.root.padding')};`),
        rule('.mantle-avatar-group .mantle-avatar', `    border-color: ${variable('avatargroup.avatar.borderColor')};\n    border-width: ${variable('avatargroup.avatar.borderWidth')};`),
        rule('.mantle-avatar-group .mantle-avatar + .mantle-avatar', `    margin-left: 0;\n    margin-inline-start: ${variable('avatargroup.avatar.overlap')};`),
        rule('.mantle-avatar-group .mantle-avatar + .mantle-avatar.mantle-avatar-lg', `    margin-inline-start: ${variable('avatargroup.avatar.largeOverlap')};`),
        rule('.mantle-avatar-group .mantle-avatar + .mantle-avatar.mantle-avatar-xl', `    margin-inline-start: ${variable('avatargroup.avatar.xlargeOverlap')};`),
        rule('.mantle-carousel', `    color: ${variable('carousel.root.color')};`),
        contentCss('.mantle-carousel .mantle-carousel-header', 'carousel.header', variable),
        contentCss('.mantle-carousel .mantle-carousel-footer', 'carousel.footer', variable),
        rule('.mantle-carousel .mantle-carousel-content', `    padding: ${variable('carousel.content.padding')};`),
        rule('.mantle-carousel .mantle-carousel-container', `    gap: ${variable('carousel.content.gap')};`),
        rule('.mantle-carousel .mantle-carousel-item', `    padding: ${variable('carousel.item.padding')};`),
        actionCss({
            selectors: ['.mantle-carousel .mantle-carousel-prev', '.mantle-carousel .mantle-carousel-next'],
            name: 'carousel.navigator',
            iconSelectors: ['.mantle-carousel .mantle-carousel-prev-icon', '.mantle-carousel .mantle-carousel-next-icon'],
            variable
        }),
        indicatorsCss({ name: 'carousel', variable }),
        surfaceCss('.mantle-galleria', 'galleria.root', variable),
        contentCss('.mantle-galleria .mantle-galleria-header', 'galleria.header', variable),
        contentCss('.mantle-galleria .mantle-galleria-footer', 'galleria.footer', variable),
        actionCss({
            selectors: ['.mantle-galleria .mantle-galleria-item-prev', '.mantle-galleria .mantle-galleria-item-next'],
            name: 'galleria.itemNavigator',
            iconSelectors: ['.mantle-galleria .mantle-galleria-item-prev-icon', '.mantle-galleria .mantle-galleria-item-next-icon'],
            variable
        }),
        // Inline navigation needs a reliable surface even over arbitrary image content.
        // Fullscreen navigation uses the same translucent backgrounds as the close control over the mask.
        rule(fullscreenNavigator, `    background: ${variable('galleria.closeButton.background')};\n    color: ${variable('galleria.mask.color')};`),
        rule(`${enabledFullscreenNavigator}:hover`, `    background: ${variable('galleria.closeButton.hoverBackground')};\n    color: ${variable('galleria.mask.color')};`),
        rule(`${enabledFullscreenNavigator}:active`, `    background: ${variable('galleria.closeButton.activeBackground')};\n    color: ${variable('galleria.mask.color')};`),
        rule('.mantle-galleria-item-nav-onhover .mantle-galleria-item-wrapper:not(:hover) .mantle-galleria-item-nav:disabled', '    opacity: 0;'),
        rule('.mantle-galleria.mantle-galleria-enter-active .mantle-galleria-item-nav', '    opacity: 0;'),
        rule('.mantle-galleria .mantle-galleria-item-prev', `    border-start-start-radius: 0;\n    border-end-start-radius: 0;`),
        rule('.mantle-galleria .mantle-galleria-item-next', `    border-start-end-radius: 0;\n    border-end-end-radius: 0;`),
        actionCss({ selectors: ['.mantle-galleria .mantle-galleria-close'], name: 'galleria.closeButton', iconSelectors: ['.mantle-galleria .mantle-galleria-close-icon'], variable }),
        contentCss('.mantle-galleria .mantle-galleria-caption', 'galleria.caption', variable),
        contentCss('.mantle-galleria .mantle-galleria-thumbnail-container', 'galleria.thumbnailContainer', variable),
        rule('.mantle-galleria .mantle-galleria-thumbnail-container', `    gap: ${variable('galleria.thumbnailContainer.gap')};`),
        rule('.mantle-galleria .mantle-galleria-thumbnail-item', `    opacity: ${variable('galleria.thumbnail.opacity')};\n    transition: opacity ${variable('galleria.thumbnail.transitionDuration')};`),
        rule('.mantle-galleria .mantle-galleria-thumbnail-item:hover', `    opacity: ${variable('galleria.thumbnail.hoverOpacity')};`),
        rule(['.mantle-galleria .mantle-galleria-thumbnail-item-current', '.mantle-galleria .mantle-galleria-thumbnail-item:focus-within'], `    opacity: ${variable('galleria.thumbnail.selectedOpacity')};`),
        rule('.mantle-galleria .mantle-galleria-thumbnail-item-content', `    border-radius: ${variable('galleria.thumbnail.borderRadius')};`),
        rule('.mantle-galleria .mantle-galleria-thumbnail-item-content:focus-visible', focusCss('galleria.thumbnail', variable)),
        actionCss({
            selectors: ['.mantle-galleria .mantle-galleria-thumbnail-prev', '.mantle-galleria .mantle-galleria-thumbnail-next'],
            name: 'galleria.thumbnailNavigator',
            iconSelectors: ['.mantle-galleria .mantle-galleria-thumbnail-prev-icon', '.mantle-galleria .mantle-galleria-thumbnail-next-icon'],
            variable
        }),
        indicatorsCss({ name: 'galleria', variable }),
        rule('.mantle-galleria .mantle-galleria-indicators', `    background: ${variable('galleria.indicators.background')};`),
        rule('.mantle-galleria.mantle-galleria-indicator-onitem .mantle-galleria-indicators', `    background: ${variable('galleria.indicators.onItemBackground')};`),
        // Fullscreen portals remain mounted while closed, without a backdrop.
        rule('.mantle-galleria-mask', `    --maskbg: ${variable('galleria.mask.background')};`),
        maskCss('.mantle-galleria-mask.mantle-galleria-visible', 'galleria', variable),
        rule(['.mantle-image', '.mantle-image > img'], `    border-radius: ${variable('image.root.borderRadius')};`),
        rule(
            '.mantle-image > .mantle-image-preview-indicator',
            `    background: ${variable('image.indicator.background')};\n    color: ${variable('image.indicator.color')};\n    border-radius: inherit;\n    transition-duration: ${variable('image.indicator.transitionDuration')};`
        ),
        rule('.mantle-image > .mantle-image-preview-indicator:focus-visible', `    opacity: 1;\n${focusCss('image.indicator', variable)}`),
        rule('.mantle-image .mantle-image-preview-icon', `    width: ${variable('image.indicator.iconSize')};\n    height: ${variable('image.indicator.iconSize')};\n    font-size: ${variable('image.indicator.iconSize')};`),
        rule('.mantle-image-mask .mantle-image-preview', `    border-radius: ${variable('image.preview.borderRadius')};`),
        rule('.mantle-image-mask .mantle-image-toolbar', `    background: ${variable('image.toolbar.background')};\n    padding: ${variable('image.toolbar.padding')};\n    gap: ${variable('image.toolbar.gap')};`),
        actionCss({
            selectors: ['.mantle-image-mask .mantle-image-action'],
            name: 'image.action',
            iconSelectors: ['.mantle-image-mask .mantle-image-action > svg', '.mantle-image-mask .mantle-image-action > .mantle-icon', '.mantle-image-mask .mantle-image-action > .pi'],
            variable
        }),
        maskCss('.mantle-image-mask', 'image', variable),
        rule('.mantle-timeline', `    color: ${variable('timeline.root.color')};`),
        rule('.mantle-timeline .mantle-timeline-event', `    min-height: ${variable('timeline.event.minHeight')};`),
        rule('.mantle-timeline .mantle-timeline-event:last-child', '    min-height: 0;'),
        rule(
            '.mantle-timeline .mantle-timeline-event-marker',
            `    box-sizing: border-box;\n    background: ${variable('timeline.marker.background')};\n    color: ${variable('timeline.marker.color')};\n    border: ${variable('timeline.marker.borderWidth')} solid ${variable('timeline.marker.borderColor')};\n    border-radius: ${variable('timeline.marker.borderRadius')};\n    width: ${variable('timeline.marker.size')};\n    height: ${variable('timeline.marker.size')};\n    flex-shrink: 0;`
        ),
        rule('.mantle-timeline .mantle-timeline-event-connector', `    background: ${variable('timeline.connector.color')};\n    width: ${variable('timeline.connector.size')};`),
        rule('.mantle-timeline.mantle-timeline-horizontal .mantle-timeline-event-connector', `    width: 100%;\n    height: ${variable('timeline.connector.size')};`),
        ...['content', 'opposite'].flatMap((part) => [
            rule(`.mantle-timeline .mantle-timeline-event-${part}`, `    color: ${variable(`timeline.${part}.color`)};\n    padding: ${variable(`timeline.${part}.padding`)};`),
            rule(`.mantle-timeline.mantle-timeline-horizontal .mantle-timeline-event-${part}`, `    padding: ${variable(`timeline.${part}.horizontalPadding`)};`)
        ]),
        rule('.mantle-inplace', `    color: ${variable('inplace.root.color')};`),
        rule(
            '.mantle-inplace .mantle-inplace-display',
            `    background: ${variable('inplace.display.background')};\n    color: ${variable('inplace.display.color')};\n    border-radius: ${variable('inplace.display.borderRadius')};\n    padding: ${variable('inplace.display.padding')};\n    transition: background ${variable('inplace.display.transitionDuration')}, color ${variable('inplace.display.transitionDuration')};`
        ),
        rule('.mantle-inplace .mantle-inplace-display:not(.mantle-disabled):hover', `    background: ${variable('inplace.display.hoverBackground')};\n    color: ${variable('inplace.display.hoverColor')};`),
        rule('.mantle-inplace .mantle-inplace-display:not(.mantle-disabled):active', `    background: ${variable('inplace.display.activeBackground')};\n    color: ${variable('inplace.display.activeColor')};`),
        rule('.mantle-inplace .mantle-inplace-display:not(.mantle-disabled):focus-visible', focusCss('inplace.display', variable)),
        rule('.mantle-inplace .mantle-inplace-display.mantle-disabled', `    opacity: ${variable('inplace.display.disabledOpacity')};`),
        contentCss('.mantle-inplace .mantle-inplace-content', 'inplace.content', variable),
        actionCss({
            selectors: ['.mantle-inplace .mantle-inplace-content .mantle-inplace-content-close.mantle-button'],
            name: 'inplace.closeButton',
            iconSelectors: ['.mantle-inplace .mantle-inplace-content .mantle-inplace-content-close.mantle-button .mantle-button-icon'],
            variable
        }),
        rule('.mantle-inplace .mantle-inplace-content .mantle-inplace-content-close.mantle-button', `    margin-left: 0;\n    margin-inline-start: ${variable('inplace.closeButtonMargin')};`),
        surfaceCss('.mantle-terminal', 'terminal.root', variable),
        rule(
            '.mantle-terminal',
            `    padding: ${variable('terminal.root.padding')};\n    font-family: ${variable('terminal.root.fontFamily')};\n    font-size: ${variable('terminal.root.fontSize')};\n    line-height: ${variable('terminal.root.lineHeight')};\n    transition: border-color ${variable('terminal.root.transitionDuration')};`
        ),
        rule('.mantle-terminal:focus-within', `    border-color: ${variable('terminal.root.focusBorderColor')};\n${focusCss('terminal.root', variable)}`),
        rule('.mantle-terminal > [data-mantle-section="welcomemessage"]', `    color: ${variable('terminal.welcomeMessage.color')};\n    margin: ${variable('terminal.welcomeMessage.margin')};`),
        rule('.mantle-terminal .mantle-terminal-content', `    color: ${variable('terminal.content.color')};\n    margin: ${variable('terminal.content.margin')};`),
        rule('.mantle-terminal .mantle-terminal-prompt', `    color: ${variable('terminal.prompt.color')};\n    font-weight: ${variable('terminal.prompt.fontWeight')};`),
        rule('.mantle-terminal .mantle-terminal-command', `    color: ${variable('terminal.command.color')};`),
        rule('.mantle-terminal .mantle-terminal-response', `    color: ${variable('terminal.response.color')};\n    margin: ${variable('terminal.response.margin')};`),
        rule(
            '.mantle-terminal .mantle-terminal-input',
            `    background: ${variable('terminal.input.background')};\n    color: ${variable('terminal.input.color')};\n    caret-color: ${variable('terminal.input.caretColor')};\n    padding: ${variable('terminal.input.padding')};\n    font-family: inherit;\n    font-size: inherit;\n    line-height: inherit;\n    box-shadow: none;\n    outline: 0;`
        ),
        rule('.mantle-terminal .mantle-terminal-input::placeholder', `    color: ${variable('terminal.input.placeholderColor')};`)
    ].join('\n');
};
