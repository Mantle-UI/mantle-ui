export const CompositeAppearanceCss = ({ prefix }) => `.p-autocomplete-panel {
    background: var(--${prefix}-autocomplete-panel-background);
    border-color: var(--${prefix}-autocomplete-panel-border-color);
    border-radius: var(--${prefix}-autocomplete-panel-border-radius);
    color: var(--${prefix}-autocomplete-panel-color);
}

.p-autocomplete-panel .p-autocomplete-items .p-autocomplete-item,
.p-autocomplete-panel .p-autocomplete-items .p-autocomplete-item-group {
    color: var(--${prefix}-autocomplete-option-color);
}

.p-autocomplete-panel .p-autocomplete-items .p-autocomplete-item:not(.p-highlight):not(.p-disabled):hover {
    background: var(--${prefix}-autocomplete-option-hover-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.p-autocomplete-panel .p-autocomplete-items .p-autocomplete-item.p-highlight {
    background: var(--${prefix}-autocomplete-option-selected-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.p-autocomplete-panel .p-autocomplete-items .p-autocomplete-item-group {
    background: var(--${prefix}-autocomplete-option-group-background);
    color: var(--${prefix}-autocomplete-option-color);
}

.p-autocomplete .p-autocomplete-loader {
    color: var(--${prefix}-autocomplete-loader-color);
}

.p-autocomplete .p-autocomplete-multiple-container {
    background: var(--${prefix}-autocomplete-multiple-container-background);
    border-color: var(--${prefix}-autocomplete-multiple-container-border-color);
    border-radius: var(--${prefix}-autocomplete-multiple-container-border-radius);
    color: var(--${prefix}-autocomplete-multiple-container-color);
    padding: var(--${prefix}-autocomplete-multiple-container-padding-y) var(--${prefix}-autocomplete-multiple-container-padding-x);
}

.p-autocomplete .p-autocomplete-multiple-container:not(.p-disabled):hover {
    border-color: var(--${prefix}-autocomplete-multiple-container-hover-border-color);
}

.p-autocomplete .p-autocomplete-multiple-container:not(.p-disabled).p-focus {
    border-color: var(--${prefix}-autocomplete-multiple-container-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-autocomplete-multiple-container-focus-border-color);
    outline: 0;
}

.p-autocomplete .p-autocomplete-multiple-container.p-variant-filled {
    background: var(--${prefix}-autocomplete-multiple-container-filled-background);
}

.p-autocomplete .p-autocomplete-multiple-container .p-autocomplete-input-token input {
    color: var(--${prefix}-autocomplete-multiple-container-color);
}

.p-autocomplete .p-autocomplete-multiple-container .p-autocomplete-token {
    background: var(--${prefix}-autocomplete-token-background);
    border-radius: var(--${prefix}-autocomplete-token-border-radius);
    color: var(--${prefix}-autocomplete-token-color);
}

.p-autocomplete.p-invalid > .p-inputtext,
.p-autocomplete.p-invalid > .p-autocomplete-multiple-container {
    border-color: var(--${prefix}-autocomplete-root-invalid-border-color);
}

.p-checkbox .p-checkbox-box {
    background: var(--${prefix}-checkbox-root-background);
    border: var(--${prefix}-border-strong-width) var(--${prefix}-border-style) var(--${prefix}-checkbox-root-border-color);
    color: var(--${prefix}-checkbox-root-color);
    height: var(--${prefix}-checkbox-root-height);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
    width: var(--${prefix}-checkbox-root-width);
    border-radius: var(--${prefix}-checkbox-root-border-radius);
}

.p-radiobutton .p-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-background);
    border: var(--${prefix}-border-strong-width) var(--${prefix}-border-style) var(--${prefix}-radiobutton-root-border-color);
    color: var(--${prefix}-radiobutton-root-color);
    border-radius: var(--${prefix}-radiobutton-root-border-radius);
    height: var(--${prefix}-radiobutton-root-height);
    transition: background var(--${prefix}-transition-duration), border-color var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
    width: var(--${prefix}-radiobutton-root-width);
}

.p-checkbox.p-highlight .p-checkbox-box {
    background: var(--${prefix}-checkbox-root-checked-background);
    border-color: var(--${prefix}-checkbox-root-checked-border-color);
    color: var(--${prefix}-checkbox-root-checked-color);
}

.p-radiobutton.p-highlight .p-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-checked-background);
    border-color: var(--${prefix}-radiobutton-root-checked-border-color);
    color: var(--${prefix}-radiobutton-root-checked-color);
}

.p-checkbox:not(.p-disabled):has(.p-checkbox-input:hover):not(.p-highlight) .p-checkbox-box {
    border-color: var(--${prefix}-checkbox-root-hover-border-color);
}

.p-checkbox:not(.p-disabled):has(.p-checkbox-input:hover).p-highlight .p-checkbox-box {
    background: var(--${prefix}-checkbox-root-checked-hover-background);
    border-color: var(--${prefix}-checkbox-root-checked-hover-border-color);
}

.p-radiobutton:not(.p-disabled):has(.p-radiobutton-input:hover):not(.p-highlight) .p-radiobutton-box {
    border-color: var(--${prefix}-radiobutton-root-hover-border-color);
}

.p-radiobutton:not(.p-disabled):has(.p-radiobutton-input:hover).p-highlight .p-radiobutton-box {
    background: var(--${prefix}-radiobutton-root-checked-hover-background);
    border-color: var(--${prefix}-radiobutton-root-checked-hover-border-color);
}

.p-checkbox:not(.p-disabled):has(.p-checkbox-input:focus-visible) .p-checkbox-box {
    border-color: var(--${prefix}-checkbox-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-checkbox-root-focus-border-color);
    outline: 0;
}

.p-radiobutton:not(.p-disabled):has(.p-radiobutton-input:focus-visible) .p-radiobutton-box {
    border-color: var(--${prefix}-radiobutton-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-radiobutton-root-focus-border-color);
    outline: 0;
}

.p-checkbox.p-invalid .p-checkbox-box { border-color: var(--${prefix}-checkbox-root-invalid-border-color); }
.p-radiobutton.p-invalid .p-radiobutton-box { border-color: var(--${prefix}-radiobutton-root-invalid-border-color); }

.p-checkbox.p-disabled,
.p-radiobutton.p-disabled,
.p-inputswitch.p-disabled {
    opacity: var(--${prefix}-disabled-opacity);
}

.p-inputswitch {
    height: var(--${prefix}-inputswitch-root-height);
    width: var(--${prefix}-inputswitch-root-width);
}

.p-inputswitch .p-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-background);
    border-radius: var(--${prefix}-inputswitch-root-border-radius);
    transition: background var(--${prefix}-transition-duration), box-shadow var(--${prefix}-transition-duration);
}

.p-inputswitch .p-inputswitch-slider:before {
    background: var(--${prefix}-inputswitch-root-handle-background);
}

.p-inputswitch.p-highlight .p-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-checked-background);
}

.p-inputswitch.p-highlight .p-inputswitch-slider:before {
    background: var(--${prefix}-inputswitch-root-checked-handle-background);
}

.p-inputswitch:not(.p-disabled):has(.p-inputswitch-input:hover):not(.p-highlight) .p-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-hover-background);
}

.p-inputswitch:not(.p-disabled):has(.p-inputswitch-input:hover).p-highlight .p-inputswitch-slider {
    background: var(--${prefix}-inputswitch-root-checked-hover-background);
}

.p-inputswitch:not(.p-disabled):has(.p-inputswitch-input:focus-visible) .p-inputswitch-slider {
    border-color: var(--${prefix}-inputswitch-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-inputswitch-root-focus-border-color);
    outline: 0;
}

.p-inputswitch.p-invalid .p-inputswitch-slider { border-color: var(--${prefix}-inputswitch-root-invalid-border-color); }

/* Overlay, navigation and data-display foundations. Individual components retain
   their structural Base CSS; these rules provide the shared token skin. */
.p-dialog, .p-sidebar, .p-overlaypanel, .p-menu, .p-tieredmenu, .p-contextmenu, .p-megamenu, .p-listbox, .p-multiselect-panel, .p-datepicker {
    background: var(--${prefix}-overlay-root-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-overlay-root-border-color);
    border-radius: var(--${prefix}-overlay-root-border-radius);
    box-shadow: var(--${prefix}-overlay-root-shadow);
    color: var(--${prefix}-overlay-root-color);
}

.p-panel, .p-card, .p-accordion .p-accordion-header .p-accordion-header-link, .p-tabview .p-tabview-panels {
    background: var(--${prefix}-panel-root-background);
    border-color: var(--${prefix}-panel-root-border-color);
    color: var(--${prefix}-panel-root-color);
}

.p-menuitem-link:not(.p-disabled):hover, .p-tieredmenu .p-menuitem-link:not(.p-disabled):hover, .p-contextmenu .p-menuitem-link:not(.p-disabled):hover {
    background: var(--${prefix}-menu-item-focus-background);
    color: var(--${prefix}-menu-item-color);
}

.p-paginator, .p-datatable .p-datatable-thead > tr > th, .p-datatable .p-datatable-tbody > tr > td {
    background: var(--${prefix}-datatable-row-background);
    border-color: var(--${prefix}-datatable-row-border-color);
    color: var(--${prefix}-datatable-row-color);
}`;
