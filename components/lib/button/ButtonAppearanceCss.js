const severities = ['secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast'];

const severityCss = (prefix) =>
    severities
        .map((severity) => {
            const selector = '.p-button.p-button-' + severity;
            const token = '--' + prefix + '-button-' + severity;
            const filled = selector + ':not(.p-button-text):not(.p-button-link):not(.p-button-outlined)';
            const variants = ['text', 'outlined'];
            const quiet = variants.map((variant) => selector + '.p-button-' + variant).join(', ');
            const hovered = variants.map((variant) => selector + '.p-button-' + variant + ':not(:disabled):hover').join(', ');
            const defaultToken = '--' + prefix + '-button-';
            const quietLink = '--_' + prefix + '-button-link-quiet-';
            const value = (name, fallback) => 'var(' + token + '-' + name + (fallback ? ', ' + fallback : '') + ')';
            const isContrast = severity === 'contrast';
            // Presets that do not define contrast yet continue to inherit the ordinary Button palette.
            const root = (name) => (isContrast ? 'var(' + defaultToken + 'root-' + name + ')' : undefined);
            const foreground = value('color', root('color'));
            const background = value('background', root('background'));
            const hover = value('hover-background', root('hover-background'));
            const active = value('active-background', root('active-background'));
            const quietColor = value('quiet-color', value('background', isContrast ? 'var(' + defaultToken + 'quiet-color)' : undefined));
            const quietHover = value('quiet-hover-background', isContrast ? 'var(' + defaultToken + 'quiet-hover-background)' : undefined);

            return [
                quiet + ' { color: ' + quietColor + '; }',
                selector + '.p-button-outlined { border-color: ' + quietColor + '; }',
                hovered + ' { background: ' + quietHover + '; border-color: ' + quietColor + '; }',
                selector + '.p-button-link { ' + quietLink + 'color: ' + quietColor + '; ' + quietLink + 'hover-background: ' + quietHover + '; ' + quietLink + 'hover-border-color: ' + quietColor + '; }',
                filled + ' { background: ' + background + '; color: ' + foreground + '; border-color: transparent; }',
                filled + ':not(:disabled):hover { background: ' + hover + '; border-color: ' + hover + '; color: ' + value('hover-color', foreground) + '; }',
                filled + ':not(:disabled):active { background: ' + active + '; border-color: ' + active + '; color: ' + value('active-color', foreground) + '; }'
            ].join('\n');
        })
        .join('\n\n');

export const ButtonAppearanceCss = ({ prefix, legacyStatic }) => `
${
    legacyStatic
        ? ''
        : `.p-button {
    border: var(--${prefix}-button-root-border-width) var(--${prefix}-button-root-border-style) transparent;
    border-radius: var(--${prefix}-button-root-border-radius);
    font-size: var(--${prefix}-button-root-font-size);
    padding: var(--${prefix}-button-root-padding-y) var(--${prefix}-button-root-padding-x);
}

.p-button .p-button-label { font-weight: var(--${prefix}-button-label-font-weight, var(--${prefix}-button-root-font-weight)); }
.p-button .p-button-icon-left { margin-inline-end: var(--${prefix}-button-root-icon-gap); }
.p-button .p-button-icon-right { margin-inline-start: var(--${prefix}-button-root-icon-gap); }
.p-button .p-button-icon-top { margin-bottom: var(--${prefix}-button-root-icon-gap); }
.p-button .p-button-icon-bottom { margin-top: var(--${prefix}-button-root-icon-gap); }

.p-button.p-button-sm {
    font-size: var(--${prefix}-button-small-font-size);
    padding: var(--${prefix}-button-small-padding-y) var(--${prefix}-button-small-padding-x);
}

.p-button.p-button-lg {
    font-size: var(--${prefix}-button-large-font-size);
    padding: var(--${prefix}-button-large-padding-y) var(--${prefix}-button-large-padding-x);
}

.p-button:disabled { opacity: var(--${prefix}-button-root-disabled-opacity); }

`
}.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)) {
    background: var(--${prefix}-button-root-background);
    border: var(--${prefix}-button-root-border-width) var(--${prefix}-button-root-border-style) var(--${prefix}-button-root-border-color);
    border-radius: var(--${prefix}-button-root-border-radius);
    color: var(--${prefix}-button-root-color);
    padding: var(--${prefix}-button-root-padding-y) var(--${prefix}-button-root-padding-x);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration);
}

.p-button.p-button-icon-only:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    padding: var(--${prefix}-button-root-icon-only-padding);
    width: var(--${prefix}-button-root-icon-only-width);
}

/* Joined controls keep only their outer corners rounded. */
.p-button.p-button-rounded { border-radius: var(--${prefix}-button-root-rounded-radius); }
.p-button.p-button-raised { box-shadow: var(--${prefix}-button-root-raised-shadow); }

.p-button-group > .p-button.p-button:not(:first-child):not(:last-child) {
    border-radius: 0;
}

.p-button-group > .p-button.p-button:first-child:not(:last-child) {
    border-end-end-radius: 0;
    border-start-end-radius: 0;
}

.p-button-group > .p-button.p-button:last-child:not(:first-child) {
    border-end-start-radius: 0;
    border-start-start-radius: 0;
}

.p-splitbutton > .p-splitbutton-defaultbutton.p-button.p-button {
    border-end-end-radius: 0;
    border-start-end-radius: 0;
}

.p-splitbutton > .p-splitbutton-menubutton.p-button.p-button {
    border-end-start-radius: 0;
    border-start-start-radius: 0;
}

.p-autocomplete.p-autocomplete-dd .p-autocomplete-input.p-inputtext {
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
}

.p-autocomplete.p-autocomplete-dd .p-autocomplete-dropdown.p-button {
    border-bottom-left-radius: 0;
    border-top-left-radius: 0;
}

.p-inputgroup > .p-component,
.p-inputgroup > .p-inputwrapper > .p-inputtext,
.p-inputgroup > .p-float-label > .p-component {
    border-radius: 0;
}

.p-inputgroup > .p-button.p-button:not(.p-button-rounded) {
    border-radius: 0;
}

.p-inputgroup > .p-button.p-button:first-child,
.p-inputgroup > .p-inputtext:first-child,
.p-inputgroup > .p-inputwrapper:first-child > .p-inputtext {
    border-end-start-radius: var(--${prefix}-form-field-border-radius);
    border-start-start-radius: var(--${prefix}-form-field-border-radius);
}

.p-inputgroup > .p-button.p-button:last-child,
.p-inputgroup > .p-inputtext:last-child,
.p-inputgroup > .p-inputwrapper:last-child > .p-inputtext {
    border-end-end-radius: var(--${prefix}-form-field-border-radius);
    border-start-end-radius: var(--${prefix}-form-field-border-radius);
}

.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)):not(:disabled):hover {
    background: var(--${prefix}-button-root-hover-background);
    border-color: var(--${prefix}-button-root-hover-background);
    color: var(--${prefix}-button-root-hover-color);
}

.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)):not(:disabled):active {
    background: var(--${prefix}-button-root-active-background);
    border-color: var(--${prefix}-button-root-active-background);
    color: var(--${prefix}-button-root-active-color, var(--${prefix}-button-root-color));
}

.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)):focus-visible {
    background: var(--${prefix}-button-root-focus-background, var(--${prefix}-button-root-background));
    border-color: var(--${prefix}-button-root-focus-border-color, var(--${prefix}-button-root-border-color));
    color: var(--${prefix}-button-root-focus-text-color, var(--${prefix}-button-root-color));
}

.p-button.p-button-outlined {
    background: var(--${prefix}-button-outlined-background);
    color: var(--${prefix}-button-quiet-color);
    border-color: var(--${prefix}-button-outlined-border-color);
}

.p-button.p-button-text {
    background: var(--${prefix}-button-text-background);
    color: var(--${prefix}-button-quiet-color);
    border-color: var(--${prefix}-button-text-border-color);
}

.p-button.p-button-link {
    --_${prefix}-button-link-default-color: var(--_${prefix}-button-link-quiet-color, var(--${prefix}-button-quiet-color));
    --_${prefix}-button-link-state-color: var(--${prefix}-button-link-color, var(--_${prefix}-button-link-default-color));
    --_${prefix}-button-link-state-background: var(--${prefix}-button-link-background);
    --_${prefix}-button-link-state-border-color: var(--${prefix}-button-link-border-color);
    color: var(--_${prefix}-button-link-state-color);
    background: var(--_${prefix}-button-link-state-background);
    border-color: var(--_${prefix}-button-link-state-border-color);
}

.p-button.p-button-outlined:not(:disabled):hover,
.p-button.p-button-text:not(:disabled):hover {
    background: var(--${prefix}-button-quiet-hover-background);
    border-color: var(--${prefix}-button-quiet-hover-border-color);
}

.p-button.p-button-link:not(:disabled):hover {
    --_${prefix}-button-link-state-color: var(--${prefix}-button-link-hover-color, var(--${prefix}-button-link-color, var(--_${prefix}-button-link-default-color)));
    --_${prefix}-button-link-state-background: var(--${prefix}-button-link-hover-background, var(--_${prefix}-button-link-quiet-hover-background, var(--${prefix}-button-quiet-hover-background)));
    --_${prefix}-button-link-state-border-color: var(--${prefix}-button-link-hover-border-color, var(--_${prefix}-button-link-quiet-hover-border-color, var(--${prefix}-button-quiet-hover-border-color)));
}

.p-button.p-button-link:focus-visible,
.p-button.p-button-link.p-focus {
    outline: var(--${prefix}-button-link-focus-outline, var(--${prefix}-button-root-focus-outline, var(--${prefix}-button-root-focus-width) var(--${prefix}-button-root-focus-style) var(--${prefix}-button-root-focus-color)));
}

.p-button.p-button-link:not(:disabled):active {
    color: var(--${prefix}-button-link-active-color, var(--_${prefix}-button-link-state-color));
    background: var(--${prefix}-button-link-active-background, var(--_${prefix}-button-link-state-background));
    border-color: var(--${prefix}-button-link-active-border-color, var(--_${prefix}-button-link-state-border-color));
}

${severityCss(prefix)}

.p-selectbutton.p-button-group.p-component > .p-button:not(.p-highlight) {
    background: var(--${prefix}-select-button-button-background);
    border-color: var(--${prefix}-select-button-button-border-color);
    color: var(--${prefix}-select-button-button-color);
}

.p-togglebutton.p-component:not(.p-highlight) .p-button {
    background: var(--${prefix}-toggle-button-root-background);
    border-color: var(--${prefix}-toggle-button-root-border-color);
    color: var(--${prefix}-toggle-button-root-color);
}

.p-selectbutton.p-button-group.p-component > .p-button:not(.p-disabled):not(.p-highlight):hover {
    background: var(--${prefix}-select-button-button-hover-background);
    border-color: var(--${prefix}-select-button-button-hover-border-color);
}

.p-togglebutton.p-component:not(.p-disabled):has(.p-togglebutton-input:hover):not(.p-highlight) .p-button {
    background: var(--${prefix}-toggle-button-root-hover-background);
    border-color: var(--${prefix}-toggle-button-root-hover-border-color);
}

.p-selectbutton.p-button-group.p-component > .p-button.p-highlight {
    background: var(--${prefix}-select-button-button-selected-background);
    border-color: var(--${prefix}-select-button-button-selected-border-color);
    color: var(--${prefix}-select-button-button-selected-color);
}

.p-togglebutton.p-component.p-highlight .p-button {
    background: var(--${prefix}-toggle-button-root-selected-background);
    border-color: var(--${prefix}-toggle-button-root-selected-border-color);
    color: var(--${prefix}-toggle-button-root-selected-color);
}

.p-selectbutton.p-button-group.p-component > .p-button.p-highlight:not(.p-disabled):hover {
    background: var(--${prefix}-select-button-button-selected-hover-background);
    border-color: var(--${prefix}-select-button-button-selected-hover-border-color);
}

.p-togglebutton.p-component:not(.p-disabled):has(.p-togglebutton-input:hover).p-highlight .p-button {
    background: var(--${prefix}-toggle-button-root-selected-hover-background);
    border-color: var(--${prefix}-toggle-button-root-selected-hover-border-color);
}

.p-selectbutton.p-button-group.p-component > .p-button.p-focus {
    border-color: var(--${prefix}-select-button-button-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-select-button-button-focus-border-color);
    outline: 0;
}

.p-togglebutton.p-component:not(.p-disabled):has(.p-togglebutton-input:focus-visible) .p-button {
    border-color: var(--${prefix}-toggle-button-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-toggle-button-root-focus-border-color);
    outline: 0;
}

.p-selectbutton.p-invalid > .p-button {
    border-color: var(--${prefix}-select-button-button-invalid-border-color);
}

.p-togglebutton.p-invalid > .p-button {
    border-color: var(--${prefix}-toggle-button-root-invalid-border-color);
}


/* Forced colors suppress the legacy presets' shadow-only focus rings. */
@media (forced-colors: active) {
    .p-button.p-component:focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
    }
}
`;
