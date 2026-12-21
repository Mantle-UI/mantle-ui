const severities = ['secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast'];

const severityCss = (prefix) =>
    severities
        .map((severity) => {
            const selector = '.mantle-button.mantle-button-' + severity;
            const token = '--' + prefix + '-button-' + severity;
            const filled = selector + ':not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined)';
            const variants = ['text', 'outlined'];
            const quiet = variants.map((variant) => selector + '.mantle-button-' + variant).join(', ');
            const hovered = variants.map((variant) => selector + '.mantle-button-' + variant + ':not(:disabled):hover').join(', ');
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
                selector + '.mantle-button-outlined { border-color: ' + quietColor + '; }',
                hovered + ' { background: ' + quietHover + '; border-color: ' + quietColor + '; }',
                selector + '.mantle-button-link { ' + quietLink + 'color: ' + quietColor + '; ' + quietLink + 'hover-background: ' + quietHover + '; ' + quietLink + 'hover-border-color: ' + quietColor + '; }',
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
        : `.mantle-button {
    border: var(--${prefix}-button-root-border-width) var(--${prefix}-button-root-border-style) transparent;
    border-radius: var(--${prefix}-button-root-border-radius);
    font-size: var(--${prefix}-button-root-font-size);
    padding: var(--${prefix}-button-root-padding-y) var(--${prefix}-button-root-padding-x);
}

.mantle-button .mantle-button-label { font-weight: var(--${prefix}-button-label-font-weight, var(--${prefix}-button-root-font-weight)); }
.mantle-button .mantle-button-icon-left { margin-inline-end: var(--${prefix}-button-root-icon-gap); }
.mantle-button .mantle-button-icon-right { margin-inline-start: var(--${prefix}-button-root-icon-gap); }
.mantle-button .mantle-button-icon-top { margin-bottom: var(--${prefix}-button-root-icon-gap); }
.mantle-button .mantle-button-icon-bottom { margin-top: var(--${prefix}-button-root-icon-gap); }

.mantle-button.mantle-button-sm {
    font-size: var(--${prefix}-button-small-font-size);
    padding: var(--${prefix}-button-small-padding-y) var(--${prefix}-button-small-padding-x);
}

.mantle-button.mantle-button-lg {
    font-size: var(--${prefix}-button-large-font-size);
    padding: var(--${prefix}-button-large-padding-y) var(--${prefix}-button-large-padding-x);
}

.mantle-button:disabled { opacity: var(--${prefix}-button-root-disabled-opacity); }

`
}.mantle-button:where(:not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined)) {
    background: var(--${prefix}-button-root-background);
    border: var(--${prefix}-button-root-border-width) var(--${prefix}-button-root-border-style) var(--${prefix}-button-root-border-color);
    border-radius: var(--${prefix}-button-root-border-radius);
    color: var(--${prefix}-button-root-color);
    padding: var(--${prefix}-button-root-padding-y) var(--${prefix}-button-root-padding-x);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration);
}

.mantle-button.mantle-button-icon-only:not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined) {
    padding: var(--${prefix}-button-root-icon-only-padding);
    width: var(--${prefix}-button-root-icon-only-width);
}

/* Joined controls keep only their outer corners rounded. */
.mantle-button.mantle-button-rounded { border-radius: var(--${prefix}-button-root-rounded-radius); }
.mantle-button.mantle-button-raised { box-shadow: var(--${prefix}-button-root-raised-shadow); }

.mantle-button-group > .mantle-button.mantle-button:not(:first-child):not(:last-child) {
    border-radius: 0;
}

.mantle-button-group > .mantle-button.mantle-button:first-child:not(:last-child) {
    border-end-end-radius: 0;
    border-start-end-radius: 0;
}

.mantle-button-group > .mantle-button.mantle-button:last-child:not(:first-child) {
    border-end-start-radius: 0;
    border-start-start-radius: 0;
}

.mantle-splitbutton > .mantle-splitbutton-defaultbutton.mantle-button.mantle-button {
    border-end-end-radius: 0;
    border-start-end-radius: 0;
}

.mantle-splitbutton > .mantle-splitbutton-menubutton.mantle-button.mantle-button {
    border-end-start-radius: 0;
    border-start-start-radius: 0;
}

.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-input.mantle-inputtext {
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
}

.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-dropdown.mantle-button {
    border-bottom-left-radius: 0;
    border-top-left-radius: 0;
}

.mantle-inputgroup > .mantle-component,
.mantle-inputgroup > .mantle-inputwrapper > .mantle-inputtext,
.mantle-inputgroup > :is(.mantle-float-label,.p-float-label) > .mantle-component {
    border-radius: 0;
}

.mantle-inputgroup > .mantle-button.mantle-button:not(.mantle-button-rounded) {
    border-radius: 0;
}

.mantle-inputgroup > .mantle-button.mantle-button:first-child,
.mantle-inputgroup > .mantle-inputtext:first-child,
.mantle-inputgroup > .mantle-inputwrapper:first-child > .mantle-inputtext {
    border-end-start-radius: var(--${prefix}-form-field-border-radius);
    border-start-start-radius: var(--${prefix}-form-field-border-radius);
}

.mantle-inputgroup > .mantle-button.mantle-button:last-child,
.mantle-inputgroup > .mantle-inputtext:last-child,
.mantle-inputgroup > .mantle-inputwrapper:last-child > .mantle-inputtext {
    border-end-end-radius: var(--${prefix}-form-field-border-radius);
    border-start-end-radius: var(--${prefix}-form-field-border-radius);
}

.mantle-button:where(:not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined)):not(:disabled):hover {
    background: var(--${prefix}-button-root-hover-background);
    border-color: var(--${prefix}-button-root-hover-background);
    color: var(--${prefix}-button-root-hover-color);
}

.mantle-button:where(:not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined)):not(:disabled):active {
    background: var(--${prefix}-button-root-active-background);
    border-color: var(--${prefix}-button-root-active-background);
    color: var(--${prefix}-button-root-active-color, var(--${prefix}-button-root-color));
}

.mantle-button:where(:not(.mantle-button-text):not(.mantle-button-link):not(.mantle-button-outlined)):focus-visible {
    background: var(--${prefix}-button-root-focus-background, var(--${prefix}-button-root-background));
    border-color: var(--${prefix}-button-root-focus-border-color, var(--${prefix}-button-root-border-color));
    color: var(--${prefix}-button-root-focus-text-color, var(--${prefix}-button-root-color));
}

.mantle-button.mantle-button-outlined {
    background: var(--${prefix}-button-outlined-background);
    color: var(--${prefix}-button-quiet-color);
    border-color: var(--${prefix}-button-outlined-border-color);
}

.mantle-button.mantle-button-text {
    background: var(--${prefix}-button-text-background);
    color: var(--${prefix}-button-quiet-color);
    border-color: var(--${prefix}-button-text-border-color);
}

.mantle-button.mantle-button-link {
    --_${prefix}-button-link-default-color: var(--_${prefix}-button-link-quiet-color, var(--${prefix}-button-quiet-color));
    --_${prefix}-button-link-state-color: var(--${prefix}-button-link-color, var(--_${prefix}-button-link-default-color));
    --_${prefix}-button-link-state-background: var(--${prefix}-button-link-background);
    --_${prefix}-button-link-state-border-color: var(--${prefix}-button-link-border-color);
    color: var(--_${prefix}-button-link-state-color);
    background: var(--_${prefix}-button-link-state-background);
    border-color: var(--_${prefix}-button-link-state-border-color);
}

.mantle-button.mantle-button-outlined:not(:disabled):hover,
.mantle-button.mantle-button-text:not(:disabled):hover {
    background: var(--${prefix}-button-quiet-hover-background);
    border-color: var(--${prefix}-button-quiet-hover-border-color);
}

.mantle-button.mantle-button-link:not(:disabled):hover {
    --_${prefix}-button-link-state-color: var(--${prefix}-button-link-hover-color, var(--${prefix}-button-link-color, var(--_${prefix}-button-link-default-color)));
    --_${prefix}-button-link-state-background: var(--${prefix}-button-link-hover-background, var(--_${prefix}-button-link-quiet-hover-background, var(--${prefix}-button-quiet-hover-background)));
    --_${prefix}-button-link-state-border-color: var(--${prefix}-button-link-hover-border-color, var(--_${prefix}-button-link-quiet-hover-border-color, var(--${prefix}-button-quiet-hover-border-color)));
}

.mantle-button.mantle-button-link:focus-visible,
.mantle-button.mantle-button-link.mantle-focus {
    outline: var(--${prefix}-button-link-focus-outline, var(--${prefix}-button-root-focus-outline, var(--${prefix}-button-root-focus-width) var(--${prefix}-button-root-focus-style) var(--${prefix}-button-root-focus-color)));
}

.mantle-button.mantle-button-link:not(:disabled):active {
    color: var(--${prefix}-button-link-active-color, var(--_${prefix}-button-link-state-color));
    background: var(--${prefix}-button-link-active-background, var(--_${prefix}-button-link-state-background));
    border-color: var(--${prefix}-button-link-active-border-color, var(--_${prefix}-button-link-state-border-color));
}

${severityCss(prefix)}

.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button:not(.mantle-highlight) {
    background: var(--${prefix}-select-button-button-background);
    border-color: var(--${prefix}-select-button-button-border-color);
    color: var(--${prefix}-select-button-button-color);
}

.mantle-togglebutton.mantle-component:not(.mantle-highlight) .mantle-button {
    background: var(--${prefix}-toggle-button-root-background);
    border-color: var(--${prefix}-toggle-button-root-border-color);
    color: var(--${prefix}-toggle-button-root-color);
}

.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button:not(.mantle-disabled):not(.mantle-highlight):hover {
    background: var(--${prefix}-select-button-button-hover-background);
    border-color: var(--${prefix}-select-button-button-hover-border-color);
}

.mantle-togglebutton.mantle-component:not(.mantle-disabled):has(.mantle-togglebutton-input:hover):not(.mantle-highlight) .mantle-button {
    background: var(--${prefix}-toggle-button-root-hover-background);
    border-color: var(--${prefix}-toggle-button-root-hover-border-color);
}

.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button.mantle-highlight {
    background: var(--${prefix}-select-button-button-selected-background);
    border-color: var(--${prefix}-select-button-button-selected-border-color);
    color: var(--${prefix}-select-button-button-selected-color);
}

.mantle-togglebutton.mantle-component.mantle-highlight .mantle-button {
    background: var(--${prefix}-toggle-button-root-selected-background);
    border-color: var(--${prefix}-toggle-button-root-selected-border-color);
    color: var(--${prefix}-toggle-button-root-selected-color);
}

.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button.mantle-highlight:not(.mantle-disabled):hover {
    background: var(--${prefix}-select-button-button-selected-hover-background);
    border-color: var(--${prefix}-select-button-button-selected-hover-border-color);
}

.mantle-togglebutton.mantle-component:not(.mantle-disabled):has(.mantle-togglebutton-input:hover).mantle-highlight .mantle-button {
    background: var(--${prefix}-toggle-button-root-selected-hover-background);
    border-color: var(--${prefix}-toggle-button-root-selected-hover-border-color);
}

.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button.mantle-focus {
    border-color: var(--${prefix}-select-button-button-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-select-button-button-focus-border-color);
    outline: 0;
}

.mantle-togglebutton.mantle-component:not(.mantle-disabled):has(.mantle-togglebutton-input:focus-visible) .mantle-button {
    border-color: var(--${prefix}-toggle-button-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-toggle-button-root-focus-border-color);
    outline: 0;
}

.mantle-selectbutton.mantle-invalid > .mantle-button {
    border-color: var(--${prefix}-select-button-button-invalid-border-color);
}

.mantle-togglebutton.mantle-invalid > .mantle-button {
    border-color: var(--${prefix}-toggle-button-root-invalid-border-color);
}


/* Forced colors suppress the legacy presets' shadow-only focus rings. */
@media (forced-colors: active) {
    .mantle-button.mantle-component:focus-visible {
        outline: 2px solid Highlight;
        outline-offset: 2px;
    }
}
`;
