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
            '.p-badge',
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
                `.p-badge.p-badge-${className}`,
                `    font-size: ${variable(`badge.${name}.fontSize`)};\n    min-width: ${variable(`badge.${name}.size`)};\n    height: ${variable(`badge.${name}.size`)};\n    line-height: ${variable(`badge.${name}.size`)};`
            )
        ),
        rule('.p-badge.p-badge-no-gutter', `    border-radius: ${variable('badge.noGutter.borderRadius')};\n    padding: 0;`),
        rule('.p-badge.p-badge-dot', `    width: ${variable('badge.dot.size')};\n    min-width: ${variable('badge.dot.size')};\n    height: ${variable('badge.dot.size')};\n    border-radius: ${variable('badge.dot.borderRadius')};\n    padding: 0;`),
        filledSeverityCss({ selector: '.p-badge', className: 'p-badge', name: 'badge', variable }),
        rule(
            '.p-chip',
            `    background: ${variable('chip.root.background')};
    color: ${variable('chip.root.color')};
    border-radius: ${variable('chip.root.borderRadius')};
    padding: ${variable('chip.root.paddingY')} ${variable('chip.root.paddingX')};
    gap: ${variable('chip.root.gap')};`
        ),
        rule('.p-chip .p-chip-text', `    color: ${variable('chip.label.color')};\n    font-size: ${variable('chip.label.fontSize')};\n    line-height: ${variable('chip.label.lineHeight')};\n    margin-block: ${variable('chip.label.marginY')};`),
        iconCss({ selector: '.p-chip .p-chip-icon', name: 'chip.icon', variable }),
        rule(
            '.p-chip img',
            `    width: ${variable('chip.image.size')};\n    height: ${variable('chip.image.size')};\n    border-radius: ${variable('chip.image.borderRadius')};\n    margin-inline-start: calc(-1 * ${variable('chip.root.paddingX')});`
        ),
        iconCss({ selector: '.p-chip .p-chip-remove-icon', name: 'chip.removeIcon', variable }),
        rule(
            '.p-chip .p-chip-remove-icon',
            `    background: ${variable('chip.removeIcon.background')};\n    border-radius: ${variable('chip.removeIcon.borderRadius')};\n    transition: background ${variable('chip.removeIcon.transitionDuration')}, color ${variable('chip.removeIcon.transitionDuration')};`
        ),
        rule('.p-chip .p-chip-remove-icon:hover', `    background: ${variable('chip.removeIcon.hoverBackground')};\n    color: ${variable('chip.removeIcon.hoverColor')};`),
        rule('.p-chip .p-chip-remove-icon:active', `    background: ${variable('chip.removeIcon.activeBackground')};\n    color: ${variable('chip.removeIcon.activeColor')};`),
        rule('.p-chip .p-chip-remove-icon:focus-visible', focusCss('chip.removeIcon', variable)),
        rule(
            '.p-inline-message',
            `    border: solid transparent;
    border-width: ${variable('message.root.borderWidth')};
    border-radius: ${variable('message.root.borderRadius')};
    padding: ${variable('message.root.padding')};
    gap: ${variable('message.root.gap')};`
        ),
        rule('.p-inline-message.p-inline-message-icon-only', '    gap: 0;'),
        iconCss({ selector: '.p-inline-message .p-inline-message-icon', name: 'message.icon', variable }),
        rule('.p-inline-message .p-inline-message-text', `    color: ${variable('message.text.color')};\n    font-size: ${variable('message.text.fontSize')};\n    font-weight: ${variable('message.text.fontWeight')};`),
        noticeSeverityCss({ selector: '.p-inline-message', className: 'p-inline-message', name: 'message', variable }),
        rule('.p-message', `    border: solid transparent;\n    border-width: ${variable('messages.root.borderWidth')};\n    border-radius: ${variable('messages.root.borderRadius')};\n    margin: ${variable('messages.root.margin')};`),
        rule('.p-message.p-message-exit-active', '    margin: 0;'),
        rule('.p-message .p-message-wrapper', `    padding: ${variable('messages.wrapper.padding')};\n    gap: ${variable('messages.wrapper.gap')};`),
        iconCss({ selector: '.p-message .p-message-icon', name: 'messages.icon', variable }),
        rule('.p-message .p-message-summary', `    color: ${variable('messages.summary.color')};\n    font-size: ${variable('messages.summary.fontSize')};\n    font-weight: ${variable('messages.summary.fontWeight')};`),
        rule('.p-message .p-message-detail', `    color: ${variable('messages.detail.color')};\n    font-size: ${variable('messages.detail.fontSize')};`),
        noticeCloseFeedbackCss({ selector: '.p-message .p-message-close', iconSelector: '.p-message .p-message-close-icon', noticeSelector: '.p-message', severityClass: 'p-message', name: 'messages', variable, prefix }),
        noticeSeverityCss({ selector: '.p-message', className: 'p-message', name: 'messages', variable }),
        rule('.p-toast', `    max-width: ${variable('toast.root.maxWidth')};`),
        rule(
            '.p-toast .p-toast-message',
            `    border: solid transparent;
    border-width: ${variable('toast.message.borderWidth')};
    border-radius: ${variable('toast.message.borderRadius')};
    margin: ${variable('toast.message.margin')};
    box-shadow: ${variable('toast.message.shadow')};`
        ),
        rule('.p-toast .p-toast-message-content', `    padding: ${variable('toast.content.padding')};\n    gap: ${variable('toast.content.gap')};`),
        rule('.p-toast .p-toast-message.p-toast-message-exit-active', '    margin-bottom: 0;'),
        iconCss({ selector: '.p-toast .p-toast-message-icon', name: 'toast.icon', variable }),
        rule('.p-toast .p-toast-summary', `    color: ${variable('toast.summary.color')};\n    font-size: ${variable('toast.summary.fontSize')};\n    font-weight: ${variable('toast.summary.fontWeight')};`),
        rule('.p-toast .p-toast-detail', `    color: ${variable('toast.detail.color')};\n    font-size: ${variable('toast.detail.fontSize')};\n    margin: ${variable('toast.detail.margin')};`),
        noticeCloseFeedbackCss({ selector: '.p-toast .p-toast-icon-close', iconSelector: '.p-toast .p-toast-icon-close-icon', noticeSelector: '.p-toast .p-toast-message', severityClass: 'p-toast-message', name: 'toast', variable, prefix }),
        noticeSeverityCss({ selector: '.p-toast .p-toast-message', className: 'p-toast-message', name: 'toast', variable }),
        rule('.p-progressbar', `    background: ${variable('progressbar.root.background')};\n    border: 0;\n    border-radius: ${variable('progressbar.root.borderRadius')};\n    height: ${variable('progressbar.root.height')};`),
        rule('.p-progressbar .p-progressbar-value', `    background-color: ${variable('progressbar.value.background')};\n    border-radius: ${variable('progressbar.value.borderRadius')};\n    margin: 0;`),
        rule('.p-progressbar.p-progressbar-indeterminate .p-progressbar-value', `    background-color: ${variable('progressbar.value.indeterminateBackground')};`),
        rule('.p-progressbar .p-progressbar-label', `    color: ${variable('progressbar.label.color')};\n    font-size: ${variable('progressbar.label.fontSize')};\n    font-weight: ${variable('progressbar.label.fontWeight')};`),
        rule(
            '.p-progress-spinner',
            `    width: ${variable('progressspinner.root.size')};
    height: ${variable('progressspinner.root.size')};
    margin: ${variable('progressspinner.root.margin')};
    --p-progress-spinner-cycle-red: ${variable('progressspinner.circle.cycleRed', '#d62d20')};
    --p-progress-spinner-cycle-blue: ${variable('progressspinner.circle.cycleBlue', '#0057e7')};
    --p-progress-spinner-cycle-green: ${variable('progressspinner.circle.cycleGreen', '#008744')};
    --p-progress-spinner-cycle-amber: ${variable('progressspinner.circle.cycleAmber', '#ffa700')};
    stroke: var(--p-progress-spinner-cycle-red);
    animation-name: ${variable('progressspinner.circle.animationName', 'none')};
    animation-duration: 6s;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;`
        ),
        // Animate the inherited stroke, leaving circle DT and inline stroke overrides in control.
        rule('.p-progress-spinner .p-progress-spinner-circle', `    stroke: ${variable('progressspinner.circle.color', 'inherit')};\n    animation-name: p-progress-spinner-dash;`),
        `@keyframes mantle-progress-spinner-legacy-palette {
    0%, 100% { stroke: var(--p-progress-spinner-cycle-red); }
    40% { stroke: var(--p-progress-spinner-cycle-blue); }
    66% { stroke: var(--p-progress-spinner-cycle-green); }
    80%, 90% { stroke: var(--p-progress-spinner-cycle-amber); }
}`,
        rule('.p-skeleton', `    background: ${variable('skeleton.root.background')};\n    border-radius: ${variable('skeleton.root.borderRadius')};`),
        rule('.p-skeleton.p-skeleton-circle', `    border-radius: ${variable('skeleton.circle.borderRadius')};`),
        rule('.p-skeleton:after', `    background: ${variable('skeleton.wave.background')};`),
        rule(
            '.p-tag',
            `    background: ${variable('tag.root.background')};
    color: ${variable('tag.root.color')};
    border-radius: ${variable('tag.root.borderRadius')};
    font-size: ${variable('tag.root.fontSize')};
    font-weight: ${variable('tag.root.fontWeight')};
    padding: ${variable('tag.root.padding')};
    gap: ${variable('tag.root.gap')};`
        ),
        rule('.p-tag.p-tag-rounded', `    border-radius: ${variable('tag.root.roundedBorderRadius')};`),
        iconCss({ selector: '.p-tag .p-tag-icon', name: 'tag.icon', variable }),
        rule('.p-tag .p-tag-value', `    color: ${variable('tag.label.color')};`),
        filledSeverityCss({ selector: '.p-tag', className: 'p-tag', name: 'tag', variable })
    ].join('\n');
};
