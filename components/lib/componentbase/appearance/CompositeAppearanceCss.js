export const CompositeAppearanceCss = ({ prefix }) => `.mantle-autocomplete-panel {
    background: var(--${prefix}-autocomplete-panel-background);
    border-color: var(--${prefix}-autocomplete-panel-border-color);
    border-radius: var(--${prefix}-autocomplete-panel-border-radius);
    color: var(--${prefix}-autocomplete-panel-color);
}

.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item,
.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item-group {
    color: var(--${prefix}-autocomplete-option-color);
}

.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item:not(.mantle-highlight):not(.mantle-disabled):hover {
    background: var(--${prefix}-autocomplete-option-hover-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item.mantle-highlight {
    background: var(--${prefix}-autocomplete-option-selected-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item-group {
    background: var(--${prefix}-autocomplete-option-group-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.mantle-autocomplete .mantle-autocomplete-loader {
    color: var(--${prefix}-autocomplete-loader-color);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container {
    background: var(--${prefix}-autocomplete-multiple-container-background);
    border-color: var(--${prefix}-autocomplete-multiple-container-border-color);
    border-radius: var(--${prefix}-autocomplete-multiple-container-border-radius);
    color: var(--${prefix}-autocomplete-multiple-container-color);
    padding: var(--${prefix}-autocomplete-multiple-container-padding-y) var(--${prefix}-autocomplete-multiple-container-padding-x);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container:not(.mantle-disabled):hover {
    border-color: var(--${prefix}-autocomplete-multiple-container-hover-border-color);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container:not(.mantle-disabled).mantle-focus {
    border-color: var(--${prefix}-autocomplete-multiple-container-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-autocomplete-multiple-container-focus-border-color);
    outline: 0;
}

.mantle-autocomplete .mantle-autocomplete-multiple-container.mantle-variant-filled {
    background: var(--${prefix}-autocomplete-multiple-container-filled-background);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container .mantle-autocomplete-input-token input {
    color: var(--${prefix}-autocomplete-multiple-container-color);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container .mantle-autocomplete-token {
    background: var(--${prefix}-autocomplete-token-background);
    border-radius: var(--${prefix}-autocomplete-token-border-radius);
    color: var(--${prefix}-autocomplete-token-color);
}

.mantle-autocomplete.mantle-invalid > .mantle-inputtext,
.mantle-autocomplete.mantle-invalid > .mantle-autocomplete-multiple-container {
    border-color: var(--${prefix}-autocomplete-root-invalid-border-color);
}

.mantle-checkbox .mantle-checkbox-box {
    background: var(--${prefix}-checkbox-root-background);
    border: var(--${prefix}-border-strong-width) var(--${prefix}-border-style) var(--${prefix}-checkbox-root-border-color);
    color: var(--${prefix}-checkbox-root-color);
    height: var(--${prefix}-checkbox-root-height);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
    width: var(--${prefix}-checkbox-root-width);
    border-radius: var(--${prefix}-checkbox-root-border-radius);
}

.mantle-radiobutton .mantle-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-background);
    border: var(--${prefix}-border-strong-width) var(--${prefix}-border-style) var(--${prefix}-radiobutton-root-border-color);
    color: var(--${prefix}-radiobutton-root-color);
    border-radius: var(--${prefix}-radiobutton-root-border-radius);
    height: var(--${prefix}-radiobutton-root-height);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
    width: var(--${prefix}-radiobutton-root-width);
}

.mantle-checkbox.mantle-highlight .mantle-checkbox-box {
    background: var(--${prefix}-checkbox-root-checked-background);
    border-color: var(--${prefix}-checkbox-root-checked-border-color);
    color: var(--${prefix}-checkbox-root-checked-color);
}

.mantle-radiobutton.mantle-highlight .mantle-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-checked-background);
    border-color: var(--${prefix}-radiobutton-root-checked-border-color);
    color: var(--${prefix}-radiobutton-root-checked-color);
}

.mantle-checkbox:not(.mantle-disabled):has(.mantle-checkbox-input:hover):not(.mantle-highlight) .mantle-checkbox-box {
    border-color: var(--${prefix}-checkbox-root-hover-border-color);
}

.mantle-checkbox:not(.mantle-disabled):has(.mantle-checkbox-input:hover).mantle-highlight .mantle-checkbox-box {
    background: var(--${prefix}-checkbox-root-checked-hover-background);
    border-color: var(--${prefix}-checkbox-root-checked-hover-border-color);
}

.mantle-radiobutton:not(.mantle-disabled):has(.mantle-radiobutton-input:hover):not(.mantle-highlight) .mantle-radiobutton-box {
    border-color: var(--${prefix}-radiobutton-root-hover-border-color);
}

.mantle-radiobutton:not(.mantle-disabled):has(.mantle-radiobutton-input:hover).mantle-highlight .mantle-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-checked-hover-background);
    border-color: var(--${prefix}-radiobutton-root-checked-hover-border-color);
}

.mantle-checkbox:not(.mantle-disabled):has(.mantle-checkbox-input:focus-visible) .mantle-checkbox-box {
    border-color: var(--${prefix}-checkbox-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-checkbox-root-focus-border-color);
    outline: 0;
}

.mantle-radiobutton:not(.mantle-disabled):has(.mantle-radiobutton-input:focus-visible) .mantle-radiobutton-box {
    border-color: var(--${prefix}-radiobutton-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-radiobutton-root-focus-border-color);
    outline: 0;
}

.mantle-checkbox.mantle-invalid .mantle-checkbox-box { border-color: var(--${prefix}-checkbox-root-invalid-border-color); }
.mantle-radiobutton.mantle-invalid .mantle-radiobutton-box { border-color: var(--${prefix}-radiobutton-root-invalid-border-color); }

.mantle-checkbox.mantle-disabled,
.mantle-radiobutton.mantle-disabled,
.mantle-inputswitch.mantle-disabled {
    opacity: var(--${prefix}-disabled-opacity);
}

.mantle-inputswitch {
    height: var(--${prefix}-inputswitch-root-height);
    width: var(--${prefix}-inputswitch-root-width);
}

.mantle-inputswitch .mantle-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-background);
    border-radius: var(--${prefix}-inputswitch-root-border-radius);
    transition: background var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
}

.mantle-inputswitch .mantle-inputswitch-slider:before {
    background: var(--${prefix}-inputswitch-root-handle-background);
}

.mantle-inputswitch.mantle-highlight .mantle-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-checked-background);
}

.mantle-inputswitch.mantle-highlight .mantle-inputswitch-slider:before {
    background: var(--${prefix}-inputswitch-root-checked-handle-background);
}

.mantle-inputswitch:not(.mantle-disabled):has(.mantle-inputswitch-input:hover):not(.mantle-highlight) .mantle-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-hover-background);
}

.mantle-inputswitch:not(.mantle-disabled):has(.mantle-inputswitch-input:hover).mantle-highlight .mantle-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-checked-hover-background);
}

.mantle-inputswitch:not(.mantle-disabled):has(.mantle-inputswitch-input:focus-visible) .mantle-inputswitch-slider {
    border-color: var(--${prefix}-inputswitch-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-inputswitch-root-focus-border-color);
    outline: 0;
}

.mantle-inputswitch.mantle-invalid .mantle-inputswitch-slider { border-color: var(--${prefix}-inputswitch-root-invalid-border-color); }

/* Overlay, navigation and data-display foundations. Individual components retain
   their structural Base CSS; these rules provide the shared token skin. */
.mantle-dialog, .mantle-sidebar, .mantle-overlaypanel, .mantle-menu, .mantle-tieredmenu, .mantle-contextmenu, .mantle-megamenu, .mantle-listbox, .mantle-multi-select-panel, .mantle-datepicker {
    background: var(--${prefix}-overlay-root-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-overlay-root-border-color);
    border-radius: var(--${prefix}-overlay-root-border-radius);
    box-shadow: var(--${prefix}-overlay-root-shadow);
    color: var(--${prefix}-overlay-root-color);
}

.mantle-panel, .mantle-card, .mantle-accordion .mantle-accordion-header .mantle-accordion-header-link, .mantle-tabview .mantle-tabview-panels {
    background: var(--${prefix}-panel-root-background);
    border-color: var(--${prefix}-panel-root-border-color);
    color: var(--${prefix}-panel-root-color);
}

.mantle-menuitem-link:not(.mantle-disabled):hover, .mantle-tieredmenu .mantle-menuitem-link:not(.mantle-disabled):hover, .mantle-contextmenu .mantle-menuitem-link:not(.mantle-disabled):hover {
    background: var(--${prefix}-menu-item-focus-background);
    color: var(--${prefix}-menu-item-color);
}

.mantle-paginator, .mantle-datatable .mantle-datatable-thead > tr > th, .mantle-datatable .mantle-datatable-tbody > tr > td {
    background: var(--${prefix}-datatable-row-background);
    border-color: var(--${prefix}-datatable-row-border-color);
    color: var(--${prefix}-datatable-row-color);
}`;
