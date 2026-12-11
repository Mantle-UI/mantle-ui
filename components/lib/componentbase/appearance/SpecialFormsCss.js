export const SpecialFormsCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path) => `var(--${prefix}-${path})`;
    const buttons = `.p-button { font-size: ${variable('button-root-font-size')}; font-weight: ${variable('button-root-font-weight')}; gap: ${variable('button-root-gap')}; }
    .p-button:disabled, .p-button.p-disabled { opacity: ${variable('button-root-disabled-opacity')}; }
    .p-button:focus-visible, .p-button.p-focus {
        outline: var(--${prefix}-button-root-focus-outline, ${variable('button-root-focus-width')} ${variable('button-root-focus-style')} ${variable('button-root-focus-color')});
        outline-offset: ${variable('button-root-focus-offset')};
        box-shadow: var(--${prefix}-button-root-focus-shadow, none);
    }
    .p-button.p-button-raised:focus-visible, .p-button.p-button-raised.p-focus {
        box-shadow: var(--${prefix}-button-root-focus-shadow, ${variable('button-root-raised-shadow')});
    }
    .p-button .p-button-icon { width: ${variable('button-icon-size')}; height: ${variable('button-icon-size')}; font-size: ${variable('button-icon-size')}; }
    .p-button.p-button-sm { font-size: ${variable('button-small-font-size')}; padding: ${variable('button-small-padding-y')} ${variable('button-small-padding-x')}; }
    .p-button.p-button-lg { font-size: ${variable('button-large-font-size')}; padding: ${variable('button-large-padding-y')} ${variable('button-large-padding-x')}; }
    .p-splitbutton.p-disabled { opacity: ${variable('splitbutton-root-disabled-opacity')}; }
    .p-splitbutton.p-disabled > .p-button { opacity: 1; }
    .p-splitbutton > .p-splitbutton-defaultbutton.p-button.p-button { border-inline-end-width: 0; }
    .p-splitbutton > .p-splitbutton-defaultbutton.p-button.p-button {
        border-start-start-radius: ${variable('splitbutton-root-border-radius')};
        border-end-start-radius: ${variable('splitbutton-root-border-radius')};
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }
    .p-splitbutton > .p-splitbutton-menubutton.p-button.p-button {
        border-start-end-radius: ${variable('splitbutton-root-border-radius')};
        border-end-end-radius: ${variable('splitbutton-root-border-radius')};
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }
    .p-splitbutton.p-button-rounded > .p-splitbutton-defaultbutton.p-button.p-button {
        border-start-start-radius: ${variable('button-root-rounded-radius')};
        border-end-start-radius: ${variable('button-root-rounded-radius')};
    }
    .p-splitbutton.p-button-rounded > .p-splitbutton-menubutton.p-button.p-button {
        border-start-end-radius: ${variable('button-root-rounded-radius')};
        border-end-end-radius: ${variable('button-root-rounded-radius')};
    }
    .p-splitbutton .p-splitbutton-menubutton { width: ${variable('splitbutton-menu-button-width')}; }
    .p-splitbutton > .p-splitbutton-menubutton > .p-button-icon { flex-shrink: 0; }
    .p-splitbutton-menu.p-tieredmenu { background: ${variable('splitbutton-panel-background')}; color: ${variable('splitbutton-panel-color')}; border-color: ${variable('splitbutton-panel-border-color')}; border-radius: ${variable('splitbutton-panel-border-radius')}; padding: ${variable('splitbutton-panel-padding')}; box-shadow: ${variable('splitbutton-panel-shadow')}; }`;
    const split = '.p-splitbutton:not(.p-button-secondary):not(.p-button-success):not(.p-button-info):not(.p-button-warning):not(.p-button-danger):not(.p-button-help):not(.p-button-contrast):not(.p-button-text):not(.p-button-outlined) > .p-button';
    const splitButtons = `${split} { background: ${variable('splitbutton-button-background')}; color: ${variable('splitbutton-button-color')}; border-color: ${variable('splitbutton-button-background')}; }
    ${split}:not(:disabled):hover { background: ${variable('splitbutton-button-hover-background')}; border-color: ${variable('splitbutton-button-hover-background')}; }
    ${split}:not(:disabled):active { background: ${variable('splitbutton-button-active-background')}; color: var(--${prefix}-splitbutton-button-active-color, var(--${prefix}-button-root-active-color, ${variable('splitbutton-button-color')})); border-color: ${variable('splitbutton-button-active-background')}; }`;
    const utilities = `.p-float-label > label { color: ${variable('floatlabel-label-color')}; left: ${variable('floatlabel-label-offset-x')}; transition-duration: ${variable('floatlabel-label-transition-duration')}; }
    .p-float-label:focus-within > label, .p-float-label:has(.p-inputwrapper-focus) > label { color: ${variable('floatlabel-label-active-color')}; }
    .p-float-label:focus-within:where(:has(> textarea)) > label { color: var(--${prefix}-floatlabel-label-active-textarea-color, ${variable('floatlabel-label-active-color')}); }
    .p-float-label:has(.p-filled) > label, .p-float-label:focus-within > label, .p-float-label:has(.p-inputwrapper-filled) > label { top: ${variable('floatlabel-label-active-top')}; font-size: ${variable('floatlabel-label-active-font-size')}; }
    .p-float-label:has(.p-invalid) > label { color: ${variable('floatlabel-label-invalid-color')}; }
    .p-float-label:has(.p-invalid):where(:has(> input:focus, > .p-inputwrapper-focus)) > label { color: var(--${prefix}-floatlabel-label-invalid-focus-color, ${variable('floatlabel-label-invalid-color')}); }
    .p-icon-field { position: relative; }
    .p-icon-field > .p-input-icon { position: absolute; top: 50%; margin-top: calc(${variable('inputicon-root-size')} / -2); }
    .p-icon-field-left > .p-input-icon { left: ${variable('iconfield-root-icon-offset')}; }
    .p-icon-field-right > .p-input-icon { right: ${variable('iconfield-root-icon-offset')}; }
    .p-icon-field-left > .p-inputtext { padding-left: ${variable('iconfield-root-input-padding')}; }
    .p-icon-field-right > .p-inputtext { padding-right: ${variable('iconfield-root-input-padding')}; }
    .p-input-icon { color: ${variable('inputicon-root-color')}; width: ${variable('inputicon-root-size')}; height: ${variable('inputicon-root-size')}; font-size: ${variable('inputicon-root-size')}; }`;
    const fields = `.p-calendar > .p-inputtext {
        background: ${variable('calendar-input-background')}; color: ${variable('calendar-input-color')};
        border: var(--${prefix}-calendar-input-border-width, ${variable('border-width')}) ${variable('border-style')} ${variable('calendar-input-border-color')}; border-radius: ${variable('calendar-input-border-radius')};
        padding: ${variable('calendar-input-padding-y')} ${variable('calendar-input-padding-x')};
    }
    .p-calendar:not(.p-focus) > .p-inputtext:not(:focus) { box-shadow: ${variable('calendar-input-rest-shadow')}; }
    .p-calendar > .p-inputtext::placeholder { color: ${variable('calendar-input-placeholder-color')}; }
    .p-calendar:not(.p-calendar-disabled) > .p-inputtext:hover { border-color: ${variable('calendar-input-hover-border-color')}; }
    .p-calendar > .p-inputtext:enabled:focus { border-color: ${variable('calendar-input-focus-border-color')}; box-shadow: ${variable('calendar-input-focus-shadow')}; }
    .p-calendar.p-calendar-timeonly:not(.p-calendar-w-btn):not(.p-invalid) > .p-inputtext:enabled:focus:hover {
        border-color: var(--${prefix}-calendar-input-focus-hover-border-color, ${variable('calendar-input-focus-border-color')});
    }
    .p-calendar:not(.p-calendar-disabled):not(.p-calendar-w-btn).p-focus > .p-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-open-focus-shadow, ${variable('calendar-input-focus-shadow')});
    }
    .p-calendar:not(.p-calendar-disabled):not(.p-invalid):not(.p-calendar-w-btn).p-focus > .p-inputtext:hover:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-hover-border-color, ${variable('calendar-input-open-focus-border-color')});
    }
    .p-calendar.p-invalid.p-invalid > .p-inputtext { border-color: ${variable('calendar-input-invalid-border-color')}; }
    .p-calendar.p-invalid.p-invalid:not(.p-calendar-w-btn) > .p-inputtext:focus {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-invalid-focus-shadow, var(--${prefix}-calendar-input-invalid-open-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}));
        outline-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
    }
    .p-calendar.p-invalid.p-invalid:not(.p-calendar-w-btn).p-focus > .p-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-invalid-open-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')});
    }
    .p-calendar > .p-inputtext.p-variant-filled { background: ${variable('calendar-input-filled-background')}; }
    .p-calendar.p-calendar-disabled { opacity: ${variable('calendar-input-disabled-opacity')}; }
    .p-calendar.p-calendar-disabled > .p-inputtext, .p-calendar.p-calendar-disabled > .p-button { opacity: 1; }
    .p-calendar .p-datepicker-trigger { background: ${variable('calendar-dropdown-background')}; border-color: ${variable('calendar-dropdown-background')}; color: ${variable('calendar-dropdown-color')}; width: ${variable('calendar-dropdown-width')}; }
    .p-calendar .p-datepicker-trigger:not(:disabled):hover { background: ${variable('calendar-dropdown-hover-background')}; border-color: ${variable('calendar-dropdown-hover-background')}; }
    .p-calendar.p-calendar-w-btn { border: var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')}) ${variable('border-style')} ${variable('calendar-input-border-color')}; border-radius: ${variable('calendar-input-border-radius')}; transition: border-color ${variable('calendar-input-transition-duration')}, box-shadow ${variable('calendar-input-transition-duration')}; }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid):hover { border-color: ${variable('calendar-input-hover-border-color')}; }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid):is(:focus-within, .p-focus) { border-color: ${variable('calendar-input-focus-border-color')}; box-shadow: var(--${prefix}-calendar-input-joined-frame-focus-shadow, ${variable('calendar-input-focus-shadow')}); }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid).p-focus:not(.p-inputwrapper-focus) {
        border-color: var(--${prefix}-calendar-input-joined-frame-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-frame-open-focus-shadow, var(--${prefix}-calendar-input-joined-frame-focus-shadow, ${variable('calendar-input-focus-shadow')}));
    }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid).p-focus:not(.p-inputwrapper-focus):hover {
        border-color: var(--${prefix}-calendar-input-joined-frame-open-focus-hover-border-color, var(--${prefix}-calendar-input-joined-frame-open-focus-border-color, ${variable('calendar-input-focus-border-color')}));
    }
    .p-calendar.p-calendar-w-btn.p-invalid { border-color: ${variable('calendar-input-invalid-border-color')}; }
    .p-calendar.p-calendar-w-btn.p-invalid:is(:focus-within, .p-focus) { box-shadow: var(--${prefix}-calendar-input-joined-frame-invalid-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}); }
    .p-calendar.p-calendar-w-btn.p-invalid.p-focus:not(.p-inputwrapper-focus) {
        box-shadow: var(--${prefix}-calendar-input-joined-frame-invalid-open-focus-shadow, var(--${prefix}-calendar-input-joined-frame-invalid-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}));
    }
    .p-calendar.p-calendar-w-btn > .p-inputtext,
    .p-calendar.p-calendar-w-btn > .p-inputtext:enabled:focus {
        border-width: var(--${prefix}-calendar-input-joined-border-width, 0px); box-shadow: none;
        border-radius: max(0px, calc(${variable('calendar-input-border-radius')} - var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')})));
    }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid) > .p-inputtext:enabled:focus {
        box-shadow: var(--${prefix}-calendar-input-joined-focus-shadow, none);
    }
    .p-calendar.p-calendar-w-btn:not(.p-calendar-disabled):not(.p-invalid).p-focus > .p-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-open-focus-shadow, none);
    }
    .p-calendar.p-calendar-w-btn.p-invalid.p-invalid > .p-inputtext:enabled:focus {
        border-color: var(--${prefix}-calendar-input-joined-invalid-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-invalid-focus-shadow, none);
    }
    .p-calendar.p-calendar-w-btn.p-invalid.p-focus > .p-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-invalid-open-focus-shadow, none);
    }
    .p-calendar.p-calendar-w-btn > .p-datepicker-trigger.p-button,
    .p-calendar.p-calendar-w-btn > .p-datepicker-trigger.p-button:focus-visible {
        border-width: var(--${prefix}-calendar-dropdown-joined-border-width, 0px); box-shadow: none; outline: 0;
        border-radius: max(0px, calc(${variable('calendar-input-border-radius')} - var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')})));
    }
    .p-calendar.p-calendar-w-btn-right > .p-inputtext { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    .p-calendar.p-calendar-w-btn-right > .p-datepicker-trigger.p-button { border-top-left-radius: 0; border-bottom-left-radius: 0; }
    .p-calendar.p-calendar-w-btn-left > .p-inputtext { border-top-left-radius: 0; border-bottom-left-radius: 0; }
    .p-calendar.p-calendar-w-btn-left > .p-datepicker-trigger.p-button { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    .p-datepicker { background: ${variable('calendar-panel-background')}; color: ${variable('calendar-panel-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-panel-border-color')}; border-radius: ${variable('calendar-panel-border-radius')}; padding: ${variable('calendar-panel-padding')}; box-shadow: ${variable('calendar-panel-shadow')}; }
    .p-datepicker .p-datepicker-header { background: ${variable('calendar-header-background')}; color: ${variable('calendar-header-color')}; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-header-border-color')}; padding: ${variable('calendar-header-padding')}; font-weight: ${variable('calendar-header-font-weight')}; }
    .p-datepicker .p-datepicker-title > button { color: ${variable('calendar-header-color')}; font-weight: ${variable('calendar-header-font-weight')}; }
    .p-datepicker .p-datepicker-prev, .p-datepicker .p-datepicker-next, .p-datepicker .p-timepicker button { color: ${variable('calendar-navigation-button-color')}; background: transparent; border: 0; width: ${variable('calendar-navigation-button-size')}; height: ${variable('calendar-navigation-button-size')}; border-radius: ${variable('calendar-navigation-button-border-radius')}; }
    .p-datepicker .p-datepicker-prev:not(:disabled):hover, .p-datepicker .p-datepicker-next:not(:disabled):hover, .p-datepicker .p-timepicker button:not(:disabled):hover { color: ${variable('calendar-navigation-button-hover-color')}; background: ${variable('calendar-navigation-button-hover-background')}; }
    .p-datepicker .p-datepicker-prev:not(:disabled):active, .p-datepicker .p-datepicker-next:not(:disabled):active, .p-datepicker .p-timepicker button:not(:disabled):active { color: ${variable('calendar-navigation-button-active-color')}; background: ${variable('calendar-navigation-button-active-background')}; }
    .p-datepicker:not(.p-datepicker-inline) :is(.p-datepicker-prev, .p-datepicker-next) {
        border: ${variable('calendar-navigation-button-overlay-border-width')} solid transparent;
    }
    .p-datepicker:not(.p-datepicker-inline) :is(.p-datepicker-prev, .p-datepicker-next):enabled:hover {
        border-color: ${variable('calendar-navigation-button-overlay-hover-border-color')};
    }
    .p-datepicker:not(.p-datepicker-inline) :is(.p-datepicker-prev, .p-datepicker-next):enabled:active {
        color: var(--${prefix}-calendar-navigation-button-overlay-active-color, ${variable('calendar-navigation-button-active-color')});
        background: var(--${prefix}-calendar-navigation-button-overlay-active-background, ${variable('calendar-navigation-button-active-background')});
    }
    .p-datepicker .p-datepicker-prev:disabled, .p-datepicker .p-datepicker-next:disabled, .p-datepicker .p-timepicker button:disabled { opacity: ${variable('calendar-navigation-button-disabled-opacity')}; }
    .p-datepicker button:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-navigation-button-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }
    .p-datepicker table th { padding: ${variable('calendar-grid-header-padding')}; }
    .p-datepicker table td { padding: ${variable('calendar-grid-cell-padding')}; }
    @media screen and (max-width: 769px) {
        .p-datepicker table th { padding: ${variable('calendar-grid-compact-header-padding')}; }
        .p-datepicker table td { padding: ${variable('calendar-grid-compact-cell-padding')}; }
    }
    .p-datepicker table td > span { color: ${variable('calendar-day-color')}; width: ${variable('calendar-day-size')}; height: ${variable('calendar-day-size')}; border-radius: ${variable('calendar-day-border-radius')}; }
    .p-datepicker:where(:not(.p-disabled)) table td > span:not(.p-disabled):not(.p-highlight):hover { background: ${variable('calendar-day-hover-background')}; color: ${variable('calendar-day-hover-color')}; }
    .p-datepicker table td.p-datepicker-today > span { box-shadow: ${variable('calendar-day-today-shadow')}; }
    .p-datepicker table td.p-datepicker-today > span:not(.p-highlight) { background: ${variable('calendar-day-today-background')}; color: ${variable('calendar-day-today-color')}; }
    .p-datepicker:where(:not(.p-disabled)) table td.p-datepicker-today > span:not(.p-disabled):not(.p-highlight):hover { color: var(--${prefix}-calendar-day-today-hover-color, ${variable('calendar-day-hover-color')}); }
    .p-datepicker table td.p-datepicker-other-month > span { color: ${variable('calendar-day-other-month-color')}; }
    .p-datepicker table td > span.p-highlight { background: ${variable('calendar-day-selected-background')}; color: ${variable('calendar-day-selected-color')}; }
    .p-datepicker:where(:not(.p-disabled)) table td > span.p-highlight:not(.p-disabled):hover {
        background: var(--${prefix}-calendar-day-selected-hover-background, ${variable('calendar-day-selected-background')});
        border: var(--${prefix}-calendar-day-selected-hover-border, 0);
    }
    .p-datepicker:where(:not(.p-disabled)) table td.p-datepicker-today > span.p-highlight:not(.p-disabled):hover {
        background: var(--${prefix}-calendar-day-today-selected-hover-background, var(--${prefix}-calendar-day-selected-hover-background, ${variable('calendar-day-selected-background')}));
    }
    .p-datepicker table td > span.p-disabled { opacity: ${variable('calendar-day-disabled-opacity')}; }
    .p-datepicker table td > span:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-day-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }
    .p-datepicker .p-timepicker { color: ${variable('calendar-time-picker-color')}; padding: ${variable('calendar-time-picker-padding')}; gap: ${variable('calendar-time-picker-gap')}; border-top: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-time-picker-border-color')}; font-size: ${variable('calendar-time-picker-font-size')}; }
    .p-datepicker .p-datepicker-buttonbar { border-top: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-buttonbar-border-color')}; padding: ${variable('calendar-buttonbar-padding')}; gap: ${variable('calendar-buttonbar-gap')}; }
    .p-datepicker .p-datepicker-buttonbar > .p-button.p-button.p-button.p-button-text { background: ${variable('calendar-buttonbar-button-background')}; color: ${variable('calendar-buttonbar-button-color')}; border-color: transparent; opacity: 1; }
    .p-datepicker .p-datepicker-buttonbar > .p-button.p-button.p-button.p-button-text:not(:disabled):not(.p-disabled):hover { background: ${variable('calendar-buttonbar-button-hover-background')}; color: ${variable('calendar-buttonbar-button-hover-color')}; }
    .p-datepicker .p-datepicker-buttonbar > .p-button.p-button.p-button.p-button-text:not(:disabled):not(.p-disabled):active { background: ${variable('calendar-buttonbar-button-active-background')}; color: ${variable('calendar-buttonbar-button-active-color')}; }
    .p-datepicker .p-datepicker-buttonbar > .p-button.p-button.p-button.p-button-text:disabled, .p-datepicker .p-datepicker-buttonbar > .p-button.p-button.p-button.p-button-text.p-disabled { opacity: ${variable('calendar-buttonbar-button-disabled-opacity')}; }
    .p-datepicker-mask { background: ${variable('calendar-mask-background')}; }`;
    const periods = ['month', 'year']
        .map((period) => {
            const selector = `.p-datepicker .p-${period}picker-${period}`;

            return `${selector} { color: ${variable(`calendar-${period}-color`)}; padding: ${variable(`calendar-${period}-padding`)}; border-radius: ${variable(`calendar-${period}-border-radius`)}; }
        ${selector}:not(.p-disabled):not(.p-highlight):hover { background: ${variable(`calendar-${period}-hover-background`)}; }
        ${selector}.p-highlight { background: ${variable(`calendar-${period}-selected-background`)}; color: ${variable(`calendar-${period}-selected-color`)}; }
        ${selector}.p-disabled { opacity: ${variable('calendar-day-disabled-opacity')}; }
        ${selector}:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-day-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }`;
        })
        .join('\n');
    const picker = `.p-colorpicker:has(.p-colorpicker-preview:disabled), .p-colorpicker-panel.p-disabled { opacity: ${variable('colorpicker-root-disabled-opacity')}; }
    .p-colorpicker .p-colorpicker-preview { width: ${variable('colorpicker-preview-width')}; height: ${variable('colorpicker-preview-height')}; padding: 0; border: ${variable('border-width')} ${variable('border-style')} ${variable('colorpicker-preview-border-color')}; border-radius: ${variable('colorpicker-preview-border-radius')}; }
    .p-colorpicker .p-colorpicker-preview:disabled { opacity: 1; }
    .p-colorpicker.p-colorpicker-alpha-enabled .p-colorpicker-preview { background-image: var(--p-colorpicker-alpha-background-image); background-size: var(--p-colorpicker-alpha-background-size); }
    .p-colorpicker .p-colorpicker-preview:not(:disabled):hover { border-color: ${variable('colorpicker-preview-hover-border-color')}; }
    .p-colorpicker .p-colorpicker-preview:focus { border-color: ${variable('colorpicker-preview-focus-border-color')}; outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('colorpicker-preview-focus-border-color')}; }
    .p-colorpicker .p-colorpicker-preview.p-inputtext:not(:disabled):focus { box-shadow: none; }
    @media (forced-colors: active) {
        .p-colorpicker .p-colorpicker-preview.p-inputtext:not(:disabled):focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
    }
    .p-colorpicker-panel { background: ${variable('colorpicker-panel-background')}; color: ${variable('colorpicker-panel-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('colorpicker-panel-border-color')}; border-radius: ${variable('colorpicker-panel-border-radius')}; padding: ${variable('colorpicker-panel-padding')}; box-shadow: ${variable('colorpicker-panel-shadow')}; width: max-content; height: auto; }
    .p-colorpicker-panel .p-colorpicker-content { display: flex; align-items: flex-start; gap: ${variable('colorpicker-content-gap')}; }
    .p-colorpicker-alpha-enabled { --p-colorpicker-alpha-checker-dark: ${variable('colorpicker-alpha-checker-dark')}; --p-colorpicker-alpha-checker-light: ${variable('colorpicker-alpha-checker-light')}; --p-colorpicker-alpha-checker-size: ${variable('colorpicker-alpha-checker-size')}; --p-colorpicker-alpha-track-height: ${variable('colorpicker-alpha-track-height')}; --p-colorpicker-alpha-track-radius: ${variable('colorpicker-alpha-track-radius')}; --p-colorpicker-alpha-track-shadow: ${variable('colorpicker-alpha-track-shadow')}; --p-colorpicker-alpha-thumb-size: ${variable('colorpicker-alpha-thumb-size')}; --p-colorpicker-alpha-thumb-color: ${variable('colorpicker-alpha-thumb-color')}; --p-colorpicker-alpha-thumb-border-color: ${variable('colorpicker-alpha-thumb-border-color')}; --p-colorpicker-alpha-thumb-shadow: ${variable('colorpicker-alpha-thumb-shadow')}; }
    .p-colorpicker-panel.p-colorpicker-alpha-enabled { height: auto; --p-colorpicker-alpha-color: ${variable('colorpicker-alpha-color')}; }
    .p-colorpicker-panel.p-colorpicker-alpha-enabled .p-colorpicker-content { display: grid; grid-template-columns: max-content max-content; }
    .p-colorpicker-panel.p-colorpicker-alpha-enabled .p-colorpicker-alpha { position: static; grid-column: 1 / -1; min-width: 0; gap: ${variable('colorpicker-alpha-gap')}; grid-template-columns: ${variable('colorpicker-alpha-swatch-size')} 1fr auto; }
    .p-colorpicker-panel .p-colorpicker-alpha-preview { width: ${variable('colorpicker-alpha-swatch-size')}; height: ${variable('colorpicker-alpha-swatch-size')}; }
    .p-colorpicker-panel .p-colorpicker-alpha-slider { height: ${variable('colorpicker-alpha-slider-height')}; }
    .p-colorpicker-panel .p-colorpicker-color-selector { position: relative; top: auto; left: auto; flex: none; width: ${variable('colorpicker-selector-width')}; height: ${variable('colorpicker-selector-height')}; }
    .p-colorpicker-panel .p-colorpicker-color { width: 100%; height: 100%; }
    .p-colorpicker-panel .p-colorpicker-hue { position: relative; top: auto; left: auto; flex: none; width: ${variable('colorpicker-hue-width')}; height: ${variable('colorpicker-hue-height')}; }
    .p-colorpicker-panel .p-colorpicker-color-handle, .p-colorpicker-panel .p-colorpicker-hue-handle { border-color: ${variable('colorpicker-handle-border-color')}; box-shadow: ${variable('colorpicker-handle-shadow')}; }`;
    const uploadButton = '.p-fileupload .p-button:not(:where(.p-fileupload-row .p-button-text))';
    const upload = `.p-fileupload { border-radius: ${variable('fileupload-root-border-radius')}; }
    .p-fileupload:has(input[type="file"]:disabled) { opacity: ${variable('fileupload-root-disabled-opacity')}; }
    .p-fileupload .p-fileupload-buttonbar { background: ${variable('fileupload-buttonbar-background')}; color: ${variable('fileupload-buttonbar-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-buttonbar-border-color')}; padding: ${variable('fileupload-buttonbar-padding')}; gap: ${variable('fileupload-buttonbar-gap')}; border-radius: ${variable('fileupload-root-border-radius')} ${variable('fileupload-root-border-radius')} 0 0; }
    .p-fileupload .p-fileupload-content { background: ${variable('fileupload-content-background')}; color: ${variable('fileupload-content-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-content-border-color')}; padding: ${variable('fileupload-content-padding')}; border-radius: 0 0 ${variable('fileupload-root-border-radius')} ${variable('fileupload-root-border-radius')}; }
    .p-fileupload .p-fileupload-content.p-fileupload-highlight { background: ${variable('fileupload-content-highlight-background')}; border-color: ${variable('fileupload-content-highlight-border-color')}; }
    .p-fileupload .p-fileupload-row { color: ${variable('fileupload-file-color')}; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-file-border-color')}; padding: ${variable('fileupload-file-padding')}; gap: ${variable('fileupload-file-gap')}; }
    ${uploadButton} { background: ${variable('fileupload-button-background')}; color: ${variable('fileupload-button-color')}; border-color: ${variable('fileupload-button-background')}; border-radius: ${variable('fileupload-button-border-radius')}; padding: ${variable('fileupload-button-padding')}; }
    ${uploadButton}:not(:disabled):not(.p-disabled):hover { background: ${variable('fileupload-button-hover-background')}; border-color: ${variable('fileupload-button-hover-background')}; }
    ${uploadButton}:focus-visible, ${uploadButton}.p-focus { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('fileupload-button-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }`;
    const editor = `[data-pc-name="editor"] { border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-root-border-color')}; border-radius: ${variable('editor-root-border-radius')}; overflow: hidden; }
    [data-pc-name="editor"]:focus-within { border-color: ${variable('editor-root-focus-border-color')}; }
    [data-pc-name="editor"].p-invalid.p-invalid { border-color: ${variable('editor-root-invalid-border-color')}; }
    [data-pc-name="editor"].p-invalid:focus-within { outline: var(--${prefix}-focus-ring-width) solid ${variable('editor-root-invalid-border-color')}; outline-offset: var(--${prefix}-focus-ring-offset); }
    [data-pc-name="editor"]:has(.ql-disabled) { opacity: ${variable('editor-root-disabled-opacity')}; }
    [data-pc-name="editor"] .ql-toolbar { background: ${variable('editor-toolbar-background')}; color: ${variable('editor-toolbar-color')}; border: 0; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('editor-toolbar-border-color')}; padding: ${variable('editor-toolbar-padding')}; }
    [data-pc-name="editor"] .ql-container { background: ${variable('editor-content-background')}; color: ${variable('editor-content-color')}; border: 0; font-family: ${variable('editor-content-font-family')}; font-size: ${variable('editor-content-font-size')}; }
    [data-pc-name="editor"] .ql-editor { padding: ${variable('editor-content-padding')}; }
    [data-pc-name="editor"] .ql-editor.ql-blank::before { color: ${variable('editor-content-placeholder-color')}; }
    [data-pc-name="editor"] .ql-toolbar button, [data-pc-name="editor"] .ql-picker { color: ${variable('editor-tool-color')}; }
    [data-pc-name="editor"] .ql-toolbar .ql-stroke { stroke: ${variable('editor-tool-color')}; }
    [data-pc-name="editor"] .ql-toolbar .ql-fill { fill: ${variable('editor-tool-color')}; }
    [data-pc-name="editor"] .ql-toolbar button:hover { color: ${variable('editor-tool-hover-color')}; background: ${variable('editor-tool-hover-background')}; }
    [data-pc-name="editor"] .ql-toolbar button:hover .ql-stroke { stroke: ${variable('editor-tool-hover-color')}; }
    [data-pc-name="editor"] .ql-toolbar button:hover .ql-fill { fill: ${variable('editor-tool-hover-color')}; }
    [data-pc-name="editor"] .ql-toolbar button.ql-active, [data-pc-name="editor"] .ql-picker-label.ql-active { color: ${variable('editor-tool-active-color')}; }
    [data-pc-name="editor"] .ql-toolbar button.ql-active .ql-stroke { stroke: ${variable('editor-tool-active-color')}; }
    [data-pc-name="editor"] .ql-toolbar button.ql-active .ql-fill { fill: ${variable('editor-tool-active-color')}; }
    [data-pc-name="editor"]:has(> .ql-toolbar .ql-picker.ql-expanded) { overflow: visible; position: relative; z-index: 2; }
    [data-pc-name="editor"] .ql-picker.ql-expanded .ql-picker-options { background: ${variable('editor-picker-background')}; color: ${variable('editor-picker-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-picker-border-color')}; border-radius: ${variable('editor-picker-border-radius')}; box-shadow: ${variable('editor-picker-shadow')}; }
    [data-pc-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item { color: ${variable('editor-picker-color')}; }
    [data-pc-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item.ql-selected { background: ${variable('editor-picker-selected-background')}; color: ${variable('editor-picker-selected-color')}; }
    [data-pc-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item:hover { background: ${variable('editor-picker-hover-background')}; color: ${variable('editor-picker-hover-color')}; }
    [data-pc-name="editor"] .ql-tooltip { background: ${variable('editor-tooltip-background')}; color: ${variable('editor-tooltip-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-tooltip-border-color')}; border-radius: ${variable('editor-tooltip-border-radius')}; }`;

    return [buttons, splitButtons, utilities, fields, periods, picker, upload, editor].join('\n');
};
