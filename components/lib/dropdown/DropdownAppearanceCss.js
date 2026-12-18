export const DropdownAppearanceCss = ({ prefix, legacyStatic }) => `.mantle-dropdown {
    background: var(--${prefix}-dropdown-root-background);
    border: var(--${prefix}-dropdown-root-border-width, var(--${prefix}-border-width)) var(--${prefix}-border-style) var(--${prefix}-dropdown-root-border-color);
    border-radius: var(--${prefix}-dropdown-root-border-radius);
    color: var(--${prefix}-dropdown-root-color);
}

.mantle-dropdown:not(.mantle-disabled):hover {
    border-color: var(--${prefix}-dropdown-root-hover-border-color);
}

.mantle-dropdown:not(.mantle-disabled).mantle-focus {
    border-color: var(--${prefix}-dropdown-root-focus-border-color);
    box-shadow: var(--${prefix}-dropdown-root-focus-shadow, 0 0 0 1px var(--${prefix}-dropdown-root-focus-border-color));
    outline: 0;
}

.mantle-dropdown.mantle-variant-filled {
    background: var(--${prefix}-dropdown-root-filled-background);
}

.mantle-dropdown.mantle-invalid.mantle-invalid.mantle-invalid {
    border-color: var(--${prefix}-dropdown-root-invalid-border-color);
    --${prefix}-dropdown-root-focus-border-color: var(--${prefix}-dropdown-root-invalid-border-color);
    --${prefix}-dropdown-root-focus-shadow: var(--${prefix}-dropdown-root-invalid-focus-shadow, 0 0 0 1px var(--${prefix}-dropdown-root-invalid-border-color));
}

.mantle-dropdown.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible) {
    outline: var(--${prefix}-dropdown-root-invalid-keyboard-outline, 0);
}

:is(.mantle-input-filled,.p-input-filled) .mantle-dropdown.mantle-invalid:not(.mantle-disabled).mantle-focus,
.mantle-dropdown.mantle-variant-filled.mantle-invalid:not(.mantle-disabled).mantle-focus {
    box-shadow: var(--${prefix}-dropdown-root-filled-invalid-focus-shadow, var(--${prefix}-dropdown-root-focus-shadow));
}

:is(.mantle-input-filled,.p-input-filled) .mantle-dropdown.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible),
.mantle-dropdown.mantle-variant-filled.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible) {
    outline: var(--${prefix}-dropdown-root-filled-invalid-keyboard-outline, var(--${prefix}-dropdown-root-invalid-keyboard-outline, 0));
}

/* The keyboard input may be visually hidden; the visible frame owns the focus ring. */
@media (forced-colors: active) {
    .mantle-dropdown:not(.mantle-disabled):has(:focus-visible),
    .mantle-dropdown.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible),
    :is(.mantle-input-filled,.p-input-filled) .mantle-dropdown.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible),
    .mantle-dropdown.mantle-variant-filled.mantle-invalid:not(.mantle-disabled).mantle-focus:has(:focus-visible) {
        outline: 2px solid Highlight;
        outline-offset: 2px;
    }
}

.mantle-dropdown.mantle-disabled {
    opacity: var(--${prefix}-dropdown-root-disabled-opacity);
}

.mantle-dropdown .mantle-dropdown-label {
    color: var(--${prefix}-dropdown-label-color);
}

/* The Dropdown root owns its field frame; the legacy InputText label does not. */
.mantle-dropdown .mantle-dropdown-label.mantle-inputtext,
.mantle-dropdown .mantle-dropdown-label.mantle-inputtext:enabled:focus {
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    outline: 0;
}

.mantle-dropdown .mantle-dropdown-label.mantle-placeholder {
    color: var(--${prefix}-dropdown-label-placeholder-color);
}

.mantle-dropdown .mantle-dropdown-trigger,
.mantle-dropdown .mantle-dropdown-clear-icon,
.mantle-dropdown-panel .mantle-dropdown-filter-icon {
    color: var(--${prefix}-dropdown-trigger-color);
}

.mantle-dropdown .mantle-dropdown-clear-icon {
    right: auto;
    inset-inline-end: var(--${prefix}-dropdown-trigger-width);
}

.mantle-dropdown.mantle-dropdown-clearable .mantle-dropdown-label {
    padding-inline-end: var(--${prefix}-dropdown-label-clear-padding);
}

.mantle-dropdown-panel {
    background: var(--${prefix}-dropdown-panel-background);
    border-color: var(--${prefix}-dropdown-panel-border-color);
    color: var(--${prefix}-dropdown-panel-color);
}

.mantle-dropdown-panel .mantle-dropdown-header {
    background: var(--${prefix}-dropdown-panel-background);
    border-color: var(--${prefix}-dropdown-header-border-color, var(--${prefix}-dropdown-panel-border-color));
    color: var(--${prefix}-dropdown-panel-color);
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item,
.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-empty-message {
    color: var(--${prefix}-dropdown-option-color);
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item:not(.mantle-highlight):not(.mantle-disabled).mantle-focus {
    background: var(--${prefix}-dropdown-option-focus-background);
    color: var(--${prefix}-dropdown-option-color);
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item-group {
    margin: 0;
    cursor: auto;
    padding: var(--${prefix}-dropdown-option-group-padding);
    color: var(--${prefix}-dropdown-option-group-color);
    background: var(--${prefix}-dropdown-option-group-background);
    font-weight: var(--${prefix}-dropdown-option-group-font-weight);
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item .mantle-dropdown-check-icon {
    position: relative;
    margin-inline-start: calc(-1 * var(--${prefix}-dropdown-option-check-icon-gap, 0.5rem));
    margin-inline-end: var(--${prefix}-dropdown-option-check-icon-gap, 0.5rem);
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item.mantle-disabled {
    opacity: var(--${prefix}-dropdown-option-disabled-opacity, var(--${prefix}-dropdown-root-disabled-opacity));
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item.mantle-highlight {
    background: var(--${prefix}-dropdown-option-selected-background);
    color: var(--${prefix}-dropdown-option-selected-color, var(--${prefix}-dropdown-option-color));
}

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item.mantle-highlight.mantle-focus {
    background: var(--${prefix}-dropdown-option-selected-focus-background);
    color: var(--${prefix}-dropdown-option-selected-focus-color, var(--${prefix}-dropdown-option-color));
}

${
    legacyStatic
        ? ''
        : `
.mantle-dropdown .mantle-dropdown-label {
    padding: var(--${prefix}-dropdown-label-padding-y) var(--${prefix}-dropdown-label-padding-x);
}

.mantle-dropdown .mantle-dropdown-trigger { width: var(--${prefix}-dropdown-trigger-width); }

.mantle-dropdown-panel {
    border: var(--${prefix}-dropdown-panel-border-width) var(--${prefix}-border-style) var(--${prefix}-dropdown-panel-border-color);
    border-radius: var(--${prefix}-dropdown-panel-border-radius);
    box-shadow: var(--${prefix}-dropdown-panel-shadow);
}

.mantle-dropdown-panel .mantle-dropdown-header {
    padding: var(--${prefix}-dropdown-header-padding);
    border-bottom: var(--${prefix}-dropdown-header-border-width, var(--${prefix}-border-width)) var(--${prefix}-border-style) var(--${prefix}-dropdown-header-border-color, var(--${prefix}-dropdown-panel-border-color));
    border-radius: var(--${prefix}-dropdown-panel-border-radius) var(--${prefix}-dropdown-panel-border-radius) 0 0;
}

.mantle-dropdown-panel .mantle-dropdown-filter {
    padding-inline-end: var(--${prefix}-dropdown-header-filter-padding);
    /* The icon reserve must not add to the portaled panel's intrinsic width. */
    margin-inline-end: var(--${prefix}-dropdown-header-filter-margin-inline-end, calc(-1 * var(--${prefix}-dropdown-header-filter-padding)));
}
.mantle-dropdown-panel .mantle-dropdown-filter-icon {
    right: auto;
    inset-inline-end: var(--${prefix}-dropdown-header-filter-icon-offset);
}
.mantle-dropdown-panel .mantle-dropdown-items { padding: var(--${prefix}-dropdown-panel-list-padding); }

.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-item,
.mantle-dropdown-panel .mantle-dropdown-items .mantle-dropdown-empty-message {
    padding: var(--${prefix}-dropdown-option-padding);
}
`
}`;
