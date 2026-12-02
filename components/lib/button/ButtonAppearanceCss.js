export const ButtonAppearanceCss = ({ prefix, legacyStatic }) => `
${
    legacyStatic
        ? ''
        : `.p-button {
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) transparent;
    border-radius: var(--${prefix}-button-root-border-radius);
    font-size: var(--${prefix}-button-root-font-size);
    padding: var(--${prefix}-button-root-padding-y) var(--${prefix}-button-root-padding-x);
}

.p-button .p-button-label { font-weight: var(--${prefix}-button-root-font-weight); }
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
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-button-root-background);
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
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
}

.p-button-group > .p-button.p-button:last-child:not(:first-child) {
    border-bottom-left-radius: 0;
    border-top-left-radius: 0;
}

.p-splitbutton > .p-button.p-button:first-child {
    border-bottom-right-radius: 0;
    border-top-right-radius: 0;
}

.p-splitbutton > .p-button.p-button:last-child {
    border-bottom-left-radius: 0;
    border-top-left-radius: 0;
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
    border-bottom-left-radius: var(--${prefix}-form-field-border-radius);
    border-top-left-radius: var(--${prefix}-form-field-border-radius);
}

.p-inputgroup > .p-button.p-button:last-child,
.p-inputgroup > .p-inputtext:last-child,
.p-inputgroup > .p-inputwrapper:last-child > .p-inputtext {
    border-bottom-right-radius: var(--${prefix}-form-field-border-radius);
    border-top-right-radius: var(--${prefix}-form-field-border-radius);
}

.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)):not(:disabled):hover {
    background: var(--${prefix}-button-root-hover-background);
    border-color: var(--${prefix}-button-root-hover-background);
}

.p-button:where(:not(.p-button-text):not(.p-button-link):not(.p-button-outlined)):not(:disabled):active {
    background: var(--${prefix}-button-root-active-background);
    border-color: var(--${prefix}-button-root-active-background);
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
    background: var(--${prefix}-button-link-background);
    color: var(--${prefix}-button-quiet-color);
    border-color: var(--${prefix}-button-link-border-color);
}

.p-button.p-button-outlined:not(:disabled):hover,
.p-button.p-button-text:not(:disabled):hover,
.p-button.p-button-link:not(:disabled):hover {
    background: var(--${prefix}-button-quiet-hover-background);
    border-color: var(--${prefix}-button-quiet-hover-border-color);
}

.p-button.p-button-secondary.p-button-text, .p-button.p-button-secondary.p-button-link, .p-button.p-button-secondary.p-button-outlined { color: var(--${prefix}-button-secondary-background); }
.p-button.p-button-success.p-button-text, .p-button.p-button-success.p-button-link, .p-button.p-button-success.p-button-outlined { color: var(--${prefix}-button-success-background); }
.p-button.p-button-info.p-button-text, .p-button.p-button-info.p-button-link, .p-button.p-button-info.p-button-outlined { color: var(--${prefix}-button-info-background); }
.p-button.p-button-warning.p-button-text, .p-button.p-button-warning.p-button-link, .p-button.p-button-warning.p-button-outlined { color: var(--${prefix}-button-warning-background); }
.p-button.p-button-danger.p-button-text, .p-button.p-button-danger.p-button-link, .p-button.p-button-danger.p-button-outlined { color: var(--${prefix}-button-danger-background); }
.p-button.p-button-help.p-button-text, .p-button.p-button-help.p-button-link, .p-button.p-button-help.p-button-outlined { color: var(--${prefix}-button-help-background); }

.p-button.p-button-secondary.p-button-outlined { border-color: var(--${prefix}-button-secondary-background); }
.p-button.p-button-success.p-button-outlined { border-color: var(--${prefix}-button-success-background); }
.p-button.p-button-info.p-button-outlined { border-color: var(--${prefix}-button-info-background); }
.p-button.p-button-warning.p-button-outlined { border-color: var(--${prefix}-button-warning-background); }
.p-button.p-button-danger.p-button-outlined { border-color: var(--${prefix}-button-danger-background); }
.p-button.p-button-help.p-button-outlined { border-color: var(--${prefix}-button-help-background); }

.p-button.p-button-secondary.p-button-text:not(:disabled):hover, .p-button.p-button-secondary.p-button-link:not(:disabled):hover, .p-button.p-button-secondary.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-secondary-quiet-hover-background); border-color: var(--${prefix}-button-secondary-background); }
.p-button.p-button-success.p-button-text:not(:disabled):hover, .p-button.p-button-success.p-button-link:not(:disabled):hover, .p-button.p-button-success.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-success-quiet-hover-background); border-color: var(--${prefix}-button-success-background); }
.p-button.p-button-info.p-button-text:not(:disabled):hover, .p-button.p-button-info.p-button-link:not(:disabled):hover, .p-button.p-button-info.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-info-quiet-hover-background); border-color: var(--${prefix}-button-info-background); }
.p-button.p-button-warning.p-button-text:not(:disabled):hover, .p-button.p-button-warning.p-button-link:not(:disabled):hover, .p-button.p-button-warning.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-warning-quiet-hover-background); border-color: var(--${prefix}-button-warning-background); }
.p-button.p-button-danger.p-button-text:not(:disabled):hover, .p-button.p-button-danger.p-button-link:not(:disabled):hover, .p-button.p-button-danger.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-danger-quiet-hover-background); border-color: var(--${prefix}-button-danger-background); }
.p-button.p-button-help.p-button-text:not(:disabled):hover, .p-button.p-button-help.p-button-link:not(:disabled):hover, .p-button.p-button-help.p-button-outlined:not(:disabled):hover { background: var(--${prefix}-button-help-quiet-hover-background); border-color: var(--${prefix}-button-help-background); }

.p-button.p-button-secondary:not(.p-button-text):not(.p-button-link):not(.p-button-outlined),
.p-button.p-button-success:not(.p-button-text):not(.p-button-link):not(.p-button-outlined),
.p-button.p-button-info:not(.p-button-text):not(.p-button-link):not(.p-button-outlined),
.p-button.p-button-warning:not(.p-button-text):not(.p-button-link):not(.p-button-outlined),
.p-button.p-button-danger:not(.p-button-text):not(.p-button-link):not(.p-button-outlined),
.p-button.p-button-help:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    border-color: transparent;
}

.p-button.p-button-secondary:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-secondary-background);
    color: var(--${prefix}-button-secondary-color);
}

.p-button.p-button-success:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-success-background);
    color: var(--${prefix}-button-success-color);
}

.p-button.p-button-info:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-info-background);
    color: var(--${prefix}-button-info-color);
}

.p-button.p-button-warning:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-warning-background);
    color: var(--${prefix}-button-warning-color);
}

.p-button.p-button-danger:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-danger-background);
    color: var(--${prefix}-button-danger-color);
}

.p-button.p-button-help:not(.p-button-text):not(.p-button-link):not(.p-button-outlined) {
    background: var(--${prefix}-button-help-background);
    color: var(--${prefix}-button-help-color);
}

.p-button.p-button-secondary:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-secondary-hover-background); border-color: var(--${prefix}-button-secondary-hover-background); }
.p-button.p-button-success:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-success-hover-background); border-color: var(--${prefix}-button-success-hover-background); }
.p-button.p-button-info:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-info-hover-background); border-color: var(--${prefix}-button-info-hover-background); }
.p-button.p-button-warning:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-warning-hover-background); border-color: var(--${prefix}-button-warning-hover-background); }
.p-button.p-button-danger:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-danger-hover-background); border-color: var(--${prefix}-button-danger-hover-background); }
.p-button.p-button-help:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):hover { background: var(--${prefix}-button-help-hover-background); border-color: var(--${prefix}-button-help-hover-background); }

.p-button.p-button-secondary:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-secondary-active-background); border-color: var(--${prefix}-button-secondary-active-background); }
.p-button.p-button-success:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-success-active-background); border-color: var(--${prefix}-button-success-active-background); }
.p-button.p-button-info:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-info-active-background); border-color: var(--${prefix}-button-info-active-background); }
.p-button.p-button-warning:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-warning-active-background); border-color: var(--${prefix}-button-warning-active-background); }
.p-button.p-button-danger:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-danger-active-background); border-color: var(--${prefix}-button-danger-active-background); }
.p-button.p-button-help:not(.p-button-text):not(.p-button-link):not(.p-button-outlined):not(:disabled):active { background: var(--${prefix}-button-help-active-background); border-color: var(--${prefix}-button-help-active-background); }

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

`;
