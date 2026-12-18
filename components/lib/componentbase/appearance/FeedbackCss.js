const cssVariableName = (prefix, path) =>
    '--' +
    prefix +
    '-' +
    path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase();
const cssVariable = (prefix, path, fallback) => 'var(' + cssVariableName(prefix, path) + (fallback ? ', ' + fallback : '') + ')';

const rule = (selectors, declarations) => `${Array.isArray(selectors) ? selectors.join(',\n') : selectors} {\n${declarations}\n}\n`;

const focusCss = (name, variable) => `    outline: ${variable(`${name}.focusRing.width`)} ${variable(`${name}.focusRing.style`)} ${variable(`${name}.focusRing.color`)};
    outline-offset: ${variable(`${name}.focusRing.offset`)};
    box-shadow: none;`;

const iconCss = ({ selector, name, variable }) => rule(selector, `    color: ${variable(`${name}.color`)};\n    font-size: ${variable(`${name}.size`)};\n    width: ${variable(`${name}.size`)};\n    height: ${variable(`${name}.size`)};`);

const filledSeverityCss = ({ selector, className, name, variable }) =>
    ['success', 'info', 'warning', 'danger', 'secondary', 'contrast']
        .map((severity) => rule(`${selector}.${className}-${severity}`, `    background: ${variable(`${name}.${severity}.background`)};\n    color: ${variable(`${name}.${severity}.color`)};`))
        .join('\n');

const noticeSeverityCss = ({ selector, className, name, variable }) =>
    ['success', 'info', 'warn', 'error', 'secondary', 'contrast']
        .map((severity) =>
            rule(`${selector}.${className}-${severity}`, `    background: ${variable(`${name}.${severity}.background`)};\n    border-color: ${variable(`${name}.${severity}.borderColor`)};\n    color: ${variable(`${name}.${severity}.color`)};`)
        )
        .join('\n');

const closeButtonCss = ({ selector, iconSelector, name, variable, pressFallback = () => undefined }) => {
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
    padding: 0;
    transition: background ${variable(`${token}.transitionDuration`)}, color ${variable(`${token}.transitionDuration`)};`
        ),
        rule(`${selector}:enabled:hover`, `    background: ${variable(`${token}.hoverBackground`, pressFallback('hoverBackground'))};\n    color: ${variable(`${token}.hoverColor`)};`),
        rule(`${selector}:enabled:active`, `    background: ${variable(`${token}.activeBackground`, pressFallback('activeBackground'))};\n    color: ${variable(`${token}.activeColor`)};`),
        rule(`${selector}:enabled:focus-visible`, focusCss(token, variable)),
        rule(`${selector}:disabled`, `    opacity: ${variable(`${token}.disabledOpacity`)};`),
        iconCss({ selector: iconSelector, name: `${name}.closeIcon`, variable })
    ].join('\n');
};

const noticeCloseFeedbackCss = ({ selector, iconSelector, noticeSelector, severityClass, name, variable, prefix }) => {
    const states = {
        hoverBackground: 'color-mix(in srgb, currentColor 10%, transparent)',
        activeBackground: 'color-mix(in srgb, currentColor 16%, transparent)'
    };
    const close = closeButtonCss({
        selector,
        iconSelector,
        name,
        variable,
        pressFallback: (state) => variable(name + '.closeFeedback.' + state, states[state])
    });
    const aliases = ['success', 'info', 'warn', 'error', 'secondary', 'contrast']
        .map((severity) =>
            rule(
                noticeSelector + '.' + severityClass + '-' + severity,
                Object.keys(states)
                    .map((state) => '    ' + cssVariableName(prefix, name + '.closeFeedback.' + state) + ': ' + variable(name + '.' + severity + '.closeButton.' + state) + ';')
                    .join('\n')
            )
        )
        .join('\n');

    return [close, aliases].join('\n');
};

/** Flat CSS keeps provider scoping deterministic and leaves progress animation timing in the Base styles. */
export const FeedbackCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path, fallback) => cssVariable(prefix, path, fallback);

    return [
        rule(
            '.mantle-badge',
            `    background: ${variable('badge.root.background')};
    color: ${variable('badge.root.color')};
    border-radius: ${variable('badge.root.borderRadius')};
    font-size: ${variable('badge.root.fontSize')};
    font-weight: ${variable('badge.root.fontWeight')};
    min-width: ${variable('badge.root.size')};
    height: ${variable('badge.root.size')};
    line-height: ${variable('badge.root.size')};
    padding: ${variable('badge.root.padding')};`
        ),
        ...[
            ['large', 'lg'],
            ['xlarge', 'xl']
        ].map(([name, className]) =>
            rule(
                `.mantle-badge.mantle-badge-${className}`,
                `    font-size: ${variable(`badge.${name}.fontSize`)};\n    min-width: ${variable(`badge.${name}.size`)};\n    height: ${variable(`badge.${name}.size`)};\n    line-height: ${variable(`badge.${name}.size`)};`
            )
        ),
        rule('.mantle-badge.mantle-badge-no-gutter', `    border-radius: ${variable('badge.noGutter.borderRadius')};\n    padding: 0;`),
        rule(
            '.mantle-badge.mantle-badge-dot',
            `    width: ${variable('badge.dot.size')};\n    min-width: ${variable('badge.dot.size')};\n    height: ${variable('badge.dot.size')};\n    border-radius: ${variable('badge.dot.borderRadius')};\n    padding: 0;`
        ),
        filledSeverityCss({ selector: '.mantle-badge', className: 'p-badge', name: 'badge', variable }),
        rule(
            '.mantle-chip',
            `    background: ${variable('chip.root.background')};
    color: ${variable('chip.root.color')};
    border-radius: ${variable('chip.root.borderRadius')};
    padding: ${variable('chip.root.paddingY')} ${variable('chip.root.paddingX')};
    gap: ${variable('chip.root.gap')};`
        ),
        rule(
            '.mantle-chip .mantle-chip-text',
            `    color: ${variable('chip.label.color')};\n    font-size: ${variable('chip.label.fontSize')};\n    line-height: ${variable('chip.label.lineHeight')};\n    margin-block: ${variable('chip.label.marginY')};`
        ),
        iconCss({ selector: '.mantle-chip .mantle-chip-icon', name: 'chip.icon', variable }),
        rule(
            '.mantle-chip img',
            `    width: ${variable('chip.image.size')};\n    height: ${variable('chip.image.size')};\n    border-radius: ${variable('chip.image.borderRadius')};\n    margin-inline-start: calc(-1 * ${variable('chip.root.paddingX')});`
        ),
        iconCss({ selector: '.mantle-chip .mantle-chip-remove-icon', name: 'chip.removeIcon', variable }),
        rule(
            '.mantle-chip .mantle-chip-remove-icon',
            `    background: ${variable('chip.removeIcon.background')};\n    border-radius: ${variable('chip.removeIcon.borderRadius')};\n    transition: background ${variable('chip.removeIcon.transitionDuration')}, color ${variable('chip.removeIcon.transitionDuration')};`
        ),
        rule('.mantle-chip .mantle-chip-remove-icon:hover', `    background: ${variable('chip.removeIcon.hoverBackground')};\n    color: ${variable('chip.removeIcon.hoverColor')};`),
        rule('.mantle-chip .mantle-chip-remove-icon:active', `    background: ${variable('chip.removeIcon.activeBackground')};\n    color: ${variable('chip.removeIcon.activeColor')};`),
        rule('.mantle-chip .mantle-chip-remove-icon:focus-visible', focusCss('chip.removeIcon', variable)),
        rule(
            '.mantle-inline-message',
            `    border: solid transparent;
    border-width: ${variable('message.root.borderWidth')};
    border-radius: ${variable('message.root.borderRadius')};
    padding: ${variable('message.root.padding')};
    gap: ${variable('message.root.gap')};`
        ),
        rule('.mantle-inline-message.mantle-inline-message-icon-only', '    gap: 0;'),
        iconCss({ selector: '.mantle-inline-message .mantle-inline-message-icon', name: 'message.icon', variable }),
        rule('.mantle-inline-message .mantle-inline-message-text', `    color: ${variable('message.text.color')};\n    font-size: ${variable('message.text.fontSize')};\n    font-weight: ${variable('message.text.fontWeight')};`),
        noticeSeverityCss({ selector: '.mantle-inline-message', className: 'p-inline-message', name: 'message', variable }),
        rule('.mantle-message', `    border: solid transparent;\n    border-width: ${variable('messages.root.borderWidth')};\n    border-radius: ${variable('messages.root.borderRadius')};\n    margin: ${variable('messages.root.margin')};`),
        rule('.mantle-message.mantle-message-exit-active', '    margin: 0;'),
        rule('.mantle-message .mantle-message-wrapper', `    padding: ${variable('messages.wrapper.padding')};\n    gap: ${variable('messages.wrapper.gap')};`),
        iconCss({ selector: '.mantle-message .mantle-message-icon', name: 'messages.icon', variable }),
        rule('.mantle-message .mantle-message-summary', `    color: ${variable('messages.summary.color')};\n    font-size: ${variable('messages.summary.fontSize')};\n    font-weight: ${variable('messages.summary.fontWeight')};`),
        rule('.mantle-message .mantle-message-detail', `    color: ${variable('messages.detail.color')};\n    font-size: ${variable('messages.detail.fontSize')};`),
        noticeCloseFeedbackCss({ selector: '.mantle-message .mantle-message-close', iconSelector: '.mantle-message .mantle-message-close-icon', noticeSelector: '.mantle-message', severityClass: 'p-message', name: 'messages', variable, prefix }),
        noticeSeverityCss({ selector: '.mantle-message', className: 'p-message', name: 'messages', variable }),
        rule('.mantle-toast', `    max-width: ${variable('toast.root.maxWidth')};`),
        rule(
            '.mantle-toast .mantle-toast-message',
            `    border: solid transparent;
    border-width: ${variable('toast.message.borderWidth')};
    border-radius: ${variable('toast.message.borderRadius')};
    margin: ${variable('toast.message.margin')};
    box-shadow: ${variable('toast.message.shadow')};`
        ),
        rule('.mantle-toast .mantle-toast-message-content', `    padding: ${variable('toast.content.padding')};\n    gap: ${variable('toast.content.gap')};`),
        rule('.mantle-toast .mantle-toast-message.mantle-toast-message-exit-active', '    margin-bottom: 0;'),
        iconCss({ selector: '.mantle-toast .mantle-toast-message-icon', name: 'toast.icon', variable }),
        rule('.mantle-toast .mantle-toast-summary', `    color: ${variable('toast.summary.color')};\n    font-size: ${variable('toast.summary.fontSize')};\n    font-weight: ${variable('toast.summary.fontWeight')};`),
        rule('.mantle-toast .mantle-toast-detail', `    color: ${variable('toast.detail.color')};\n    font-size: ${variable('toast.detail.fontSize')};\n    margin: ${variable('toast.detail.margin')};`),
        noticeCloseFeedbackCss({
            selector: '.mantle-toast .mantle-toast-icon-close',
            iconSelector: '.mantle-toast .mantle-toast-icon-close-icon',
            noticeSelector: '.mantle-toast .mantle-toast-message',
            severityClass: 'p-toast-message',
            name: 'toast',
            variable,
            prefix
        }),
        noticeSeverityCss({ selector: '.mantle-toast .mantle-toast-message', className: 'p-toast-message', name: 'toast', variable }),
        rule('.mantle-progressbar', `    background: ${variable('progressbar.root.background')};\n    border: 0;\n    border-radius: ${variable('progressbar.root.borderRadius')};\n    height: ${variable('progressbar.root.height')};`),
        rule('.mantle-progressbar .mantle-progressbar-value', `    background-color: ${variable('progressbar.value.background')};\n    border-radius: ${variable('progressbar.value.borderRadius')};\n    margin: 0;`),
        rule('.mantle-progressbar.mantle-progressbar-indeterminate .mantle-progressbar-value', `    background-color: ${variable('progressbar.value.indeterminateBackground')};`),
        rule('.mantle-progressbar .mantle-progressbar-label', `    color: ${variable('progressbar.label.color')};\n    font-size: ${variable('progressbar.label.fontSize')};\n    font-weight: ${variable('progressbar.label.fontWeight')};`),
        rule(
            '.mantle-progress-spinner',
            `    width: ${variable('progressspinner.root.size')};
    height: ${variable('progressspinner.root.size')};
    margin: ${variable('progressspinner.root.margin')};
    --${prefix}-progress-spinner-cycle-red: ${variable('progressspinner.circle.cycleRed', '#d62d20')};
    --${prefix}-progress-spinner-cycle-blue: ${variable('progressspinner.circle.cycleBlue', '#0057e7')};
    --${prefix}-progress-spinner-cycle-green: ${variable('progressspinner.circle.cycleGreen', '#008744')};
    --${prefix}-progress-spinner-cycle-amber: ${variable('progressspinner.circle.cycleAmber', '#ffa700')};
    stroke: var(--${prefix}-progress-spinner-cycle-red);
    animation-name: ${variable('progressspinner.circle.animationName', 'none')};
    animation-duration: 6s;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;`
        ),
        // Animate the inherited stroke, leaving circle DT and inline stroke overrides in control.
        rule('.mantle-progress-spinner .mantle-progress-spinner-circle', `    stroke: ${variable('progressspinner.circle.color', 'inherit')};\n    animation-name: mantle-progress-spinner-dash;`),
        `@keyframes mantle-progress-spinner-legacy-palette {
    0%, 100% { stroke: var(--${prefix}-progress-spinner-cycle-red); }
    40% { stroke: var(--${prefix}-progress-spinner-cycle-blue); }
    66% { stroke: var(--${prefix}-progress-spinner-cycle-green); }
    80%, 90% { stroke: var(--${prefix}-progress-spinner-cycle-amber); }
}`,
        rule('.mantle-skeleton', `    background: ${variable('skeleton.root.background')};\n    border-radius: ${variable('skeleton.root.borderRadius')};`),
        rule('.mantle-skeleton.mantle-skeleton-circle', `    border-radius: ${variable('skeleton.circle.borderRadius')};`),
        rule('.mantle-skeleton:after', `    background: ${variable('skeleton.wave.background')};`),
        rule(
            '.mantle-tag',
            `    background: ${variable('tag.root.background')};
    color: ${variable('tag.root.color')};
    border-radius: ${variable('tag.root.borderRadius')};
    font-size: ${variable('tag.root.fontSize')};
    font-weight: ${variable('tag.root.fontWeight')};
    padding: ${variable('tag.root.padding')};
    gap: ${variable('tag.root.gap')};`
        ),
        rule('.mantle-tag.mantle-tag-rounded', `    border-radius: ${variable('tag.root.roundedBorderRadius')};`),
        iconCss({ selector: '.mantle-tag .mantle-tag-icon', name: 'tag.icon', variable }),
        rule('.mantle-tag .mantle-tag-value', `    color: ${variable('tag.label.color')};`),
        filledSeverityCss({ selector: '.mantle-tag', className: 'p-tag', name: 'tag', variable })
    ].join('\n');
};
