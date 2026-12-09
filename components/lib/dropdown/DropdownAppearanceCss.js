export const DropdownAppearanceCss = ({ prefix, legacyStatic }) => `.p-dropdown {
    background: var(--${prefix}-dropdown-root-background);
    border: var(--${prefix}-dropdown-root-border-width, var(--${prefix}-border-width)) var(--${prefix}-border-style) var(--${prefix}-dropdown-root-border-color);
    border-radius: var(--${prefix}-dropdown-root-border-radius);
    color: var(--${prefix}-dropdown-root-color);
}

.p-dropdown:not(.p-disabled):hover {
    border-color: var(--${prefix}-dropdown-root-hover-border-color);
}

.p-dropdown:not(.p-disabled).p-focus {
    border-color: var(--${prefix}-dropdown-root-focus-border-color);
    box-shadow: var(--${prefix}-dropdown-root-focus-shadow, 0 0 0 1px var(--${prefix}-dropdown-root-focus-border-color));
    outline: 0;
}

.p-dropdown.p-variant-filled {
    background: var(--${prefix}-dropdown-root-filled-background);
}

.p-dropdown.p-invalid.p-invalid.p-invalid {
    border-color: var(--${prefix}-dropdown-root-invalid-border-color);
    --${prefix}-dropdown-root-focus-border-color: var(--${prefix}-dropdown-root-invalid-border-color);
    --${prefix}-dropdown-root-focus-shadow: var(--${prefix}-dropdown-root-invalid-focus-shadow, 0 0 0 1px var(--${prefix}-dropdown-root-invalid-border-color));
}

.p-dropdown.p-invalid:not(.p-disabled).p-focus:has(:focus-visible) {
    outline: var(--${prefix}-dropdown-root-invalid-keyboard-outline, 0);
}

.p-input-filled .p-dropdown.p-invalid:not(.p-disabled).p-focus,
.p-dropdown.p-variant-filled.p-invalid:not(.p-disabled).p-focus {
    box-shadow: var(--${prefix}-dropdown-root-filled-invalid-focus-shadow, var(--${prefix}-dropdown-root-focus-shadow));
}

.p-input-filled .p-dropdown.p-invalid:not(.p-disabled).p-focus:has(:focus-visible),
.p-dropdown.p-variant-filled.p-invalid:not(.p-disabled).p-focus:has(:focus-visible) {
    outline: var(--${prefix}-dropdown-root-filled-invalid-keyboard-outline, var(--${prefix}-dropdown-root-invalid-keyboard-outline, 0));
}

/* The keyboard input may be visually hidden; the visible frame owns the focus ring. */
@media (forced-colors: active) {
    .p-dropdown:not(.p-disabled):has(:focus-visible),
    .p-dropdown.p-invalid:not(.p-disabled).p-focus:has(:focus-visible),
    .p-input-filled .p-dropdown.p-invalid:not(.p-disabled).p-focus:has(:focus-visible),
    .p-dropdown.p-variant-filled.p-invalid:not(.p-disabled).p-focus:has(:focus-visible) {
        outline: 2px solid Highlight;
        outline-offset: 2px;
    }
}

.p-dropdown.p-disabled {
    opacity: var(--${prefix}-dropdown-root-disabled-opacity);
}

.p-dropdown .p-dropdown-label {
    color: var(--${prefix}-dropdown-label-color);
}

/* The Dropdown root owns its field frame; the legacy InputText label does not. */
.p-dropdown .p-dropdown-label.p-inputtext,
.p-dropdown .p-dropdown-label.p-inputtext:enabled:focus {
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    outline: 0;
}

.p-dropdown .p-dropdown-label.p-placeholder {
    color: var(--${prefix}-dropdown-label-placeholder-color);
}

.p-dropdown .p-dropdown-trigger,
.p-dropdown .p-dropdown-clear-icon,
.p-dropdown-panel .p-dropdown-filter-icon {
    color: var(--${prefix}-dropdown-trigger-color);
}

.p-dropdown .p-dropdown-clear-icon {
    right: auto;
    inset-inline-end: var(--${prefix}-dropdown-trigger-width);
}

.p-dropdown.p-dropdown-clearable .p-dropdown-label {
    padding-inline-end: var(--${prefix}-dropdown-label-clear-padding);
}

.p-dropdown-panel {
    background: var(--${prefix}-dropdown-panel-background);
    border-color: var(--${prefix}-dropdown-panel-border-color);
    color: var(--${prefix}-dropdown-panel-color);
}

.p-dropdown-panel .p-dropdown-header {
    background: var(--${prefix}-dropdown-panel-background);
    border-color: var(--${prefix}-dropdown-header-border-color, var(--${prefix}-dropdown-panel-border-color));
    color: var(--${prefix}-dropdown-panel-color);
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item,
.p-dropdown-panel .p-dropdown-items .p-dropdown-empty-message {
    color: var(--${prefix}-dropdown-option-color);
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item:not(.p-highlight):not(.p-disabled).p-focus {
    background: var(--${prefix}-dropdown-option-focus-background);
    color: var(--${prefix}-dropdown-option-color);
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item-group {
    margin: 0;
    cursor: auto;
    padding: var(--${prefix}-dropdown-option-group-padding);
    color: var(--${prefix}-dropdown-option-group-color);
    background: var(--${prefix}-dropdown-option-group-background);
    font-weight: var(--${prefix}-dropdown-option-group-font-weight);
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item .p-dropdown-check-icon {
    position: relative;
    margin-inline-start: calc(-1 * var(--${prefix}-dropdown-option-check-icon-gap, 0.5rem));
    margin-inline-end: var(--${prefix}-dropdown-option-check-icon-gap, 0.5rem);
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item.p-disabled {
    opacity: var(--${prefix}-dropdown-option-disabled-opacity, var(--${prefix}-dropdown-root-disabled-opacity));
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item.p-highlight {
    background: var(--${prefix}-dropdown-option-selected-background);
    color: var(--${prefix}-dropdown-option-selected-color, var(--${prefix}-dropdown-option-color));
}

.p-dropdown-panel .p-dropdown-items .p-dropdown-item.p-highlight.p-focus {
    background: var(--${prefix}-dropdown-option-selected-focus-background);
    color: var(--${prefix}-dropdown-option-selected-focus-color, var(--${prefix}-dropdown-option-color));
}

${
    legacyStatic
        ? ''
        : `
.p-dropdown .p-dropdown-label {
    padding: var(--${prefix}-dropdown-label-padding-y) var(--${prefix}-dropdown-label-padding-x);
}

.p-dropdown .p-dropdown-trigger { width: var(--${prefix}-dropdown-trigger-width); }

.p-dropdown-panel {
    border: var(--${prefix}-dropdown-panel-border-width) var(--${prefix}-border-style) var(--${prefix}-dropdown-panel-border-color);
    border-radius: var(--${prefix}-dropdown-panel-border-radius);
    box-shadow: var(--${prefix}-dropdown-panel-shadow);
}

.p-dropdown-panel .p-dropdown-header {
    padding: var(--${prefix}-dropdown-header-padding);
    border-bottom: var(--${prefix}-dropdown-header-border-width, var(--${prefix}-border-width)) var(--${prefix}-border-style) var(--${prefix}-dropdown-header-border-color, var(--${prefix}-dropdown-panel-border-color));
    border-radius: var(--${prefix}-dropdown-panel-border-radius) var(--${prefix}-dropdown-panel-border-radius) 0 0;
}

.p-dropdown-panel .p-dropdown-filter {
    padding-inline-end: var(--${prefix}-dropdown-header-filter-padding);
    /* The icon reserve must not add to the portaled panel's intrinsic width. */
    margin-inline-end: var(--${prefix}-dropdown-header-filter-margin-inline-end, calc(-1 * var(--${prefix}-dropdown-header-filter-padding)));
}
.p-dropdown-panel .p-dropdown-filter-icon {
    right: auto;
    inset-inline-end: var(--${prefix}-dropdown-header-filter-icon-offset);
}
.p-dropdown-panel .p-dropdown-items { padding: var(--${prefix}-dropdown-panel-list-padding); }

.p-dropdown-panel .p-dropdown-items .p-dropdown-item,
.p-dropdown-panel .p-dropdown-items .p-dropdown-empty-message {
    padding: var(--${prefix}-dropdown-option-padding);
}
`
}`;
