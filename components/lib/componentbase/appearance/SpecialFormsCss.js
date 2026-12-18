export const SpecialFormsCss = ({ prefix = 'mantle' } = {}) => {
    const variable = (path) => `var(--${prefix}-${path})`;
    const buttons = `.mantle-button { font-size: ${variable('button-root-font-size')}; font-weight: ${variable('button-root-font-weight')}; gap: ${variable('button-root-gap')}; }
    .mantle-button:disabled, .mantle-button.mantle-disabled { opacity: ${variable('button-root-disabled-opacity')}; }
    .mantle-button:focus-visible, .mantle-button.mantle-focus {
        outline: var(--${prefix}-button-root-focus-outline, ${variable('button-root-focus-width')} ${variable('button-root-focus-style')} ${variable('button-root-focus-color')});
        outline-offset: ${variable('button-root-focus-offset')};
        box-shadow: var(--${prefix}-button-root-focus-shadow, none);
    }
    .mantle-button.mantle-button-raised:focus-visible, .mantle-button.mantle-button-raised.mantle-focus {
        box-shadow: var(--${prefix}-button-root-focus-shadow, ${variable('button-root-raised-shadow')});
    }
    .mantle-button .mantle-button-icon { width: ${variable('button-icon-size')}; height: ${variable('button-icon-size')}; font-size: ${variable('button-icon-size')}; }
    .mantle-button.mantle-button-sm { font-size: ${variable('button-small-font-size')}; padding: ${variable('button-small-padding-y')} ${variable('button-small-padding-x')}; }
    .mantle-button.mantle-button-lg { font-size: ${variable('button-large-font-size')}; padding: ${variable('button-large-padding-y')} ${variable('button-large-padding-x')}; }
    .mantle-splitbutton.mantle-disabled { opacity: ${variable('splitbutton-root-disabled-opacity')}; }
    .mantle-splitbutton.mantle-disabled > .mantle-button { opacity: 1; }
    .mantle-splitbutton > .mantle-splitbutton-defaultbutton.mantle-button.mantle-button { border-inline-end-width: 0; }
    .mantle-splitbutton > .mantle-splitbutton-defaultbutton.mantle-button.mantle-button {
        border-start-start-radius: ${variable('splitbutton-root-border-radius')};
        border-end-start-radius: ${variable('splitbutton-root-border-radius')};
        border-start-end-radius: 0;
        border-end-end-radius: 0;
    }
    .mantle-splitbutton > .mantle-splitbutton-menubutton.mantle-button.mantle-button {
        border-start-end-radius: ${variable('splitbutton-root-border-radius')};
        border-end-end-radius: ${variable('splitbutton-root-border-radius')};
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }
    .mantle-splitbutton.mantle-button-rounded > .mantle-splitbutton-defaultbutton.mantle-button.mantle-button {
        border-start-start-radius: ${variable('button-root-rounded-radius')};
        border-end-start-radius: ${variable('button-root-rounded-radius')};
    }
    .mantle-splitbutton.mantle-button-rounded > .mantle-splitbutton-menubutton.mantle-button.mantle-button {
        border-start-end-radius: ${variable('button-root-rounded-radius')};
        border-end-end-radius: ${variable('button-root-rounded-radius')};
    }
    .mantle-splitbutton .mantle-splitbutton-menubutton { width: ${variable('splitbutton-menu-button-width')}; }
    .mantle-splitbutton > .mantle-splitbutton-menubutton > .mantle-button-icon { flex-shrink: 0; }
    .mantle-splitbutton-menu.mantle-tieredmenu { background: ${variable('splitbutton-panel-background')}; color: ${variable('splitbutton-panel-color')}; border-color: ${variable('splitbutton-panel-border-color')}; border-radius: ${variable('splitbutton-panel-border-radius')}; padding: ${variable('splitbutton-panel-padding')}; box-shadow: ${variable('splitbutton-panel-shadow')}; }`;
    const split =
        '.mantle-splitbutton:not(.mantle-button-secondary):not(.mantle-button-success):not(.mantle-button-info):not(.mantle-button-warning):not(.mantle-button-danger):not(.mantle-button-help):not(.mantle-button-contrast):not(.mantle-button-text):not(.mantle-button-outlined) > .mantle-button';
    const splitButtons = `${split} { background: ${variable('splitbutton-button-background')}; color: ${variable('splitbutton-button-color')}; border-color: ${variable('splitbutton-button-background')}; }
    ${split}:not(:disabled):hover { background: ${variable('splitbutton-button-hover-background')}; border-color: ${variable('splitbutton-button-hover-background')}; }
    ${split}:not(:disabled):active { background: ${variable('splitbutton-button-active-background')}; color: var(--${prefix}-splitbutton-button-active-color, var(--${prefix}-button-root-active-color, ${variable('splitbutton-button-color')})); border-color: ${variable('splitbutton-button-active-background')}; }`;
    const utilities = `:is(.mantle-float-label,.p-float-label) > label { color: ${variable('floatlabel-label-color')}; left: ${variable('floatlabel-label-offset-x')}; transition-duration: ${variable('floatlabel-label-transition-duration')}; }
    :is(.mantle-float-label,.p-float-label):focus-within > label, :is(.mantle-float-label,.p-float-label):has(.mantle-inputwrapper-focus) > label { color: ${variable('floatlabel-label-active-color')}; }
    :is(.mantle-float-label,.p-float-label):focus-within:where(:has(> textarea)) > label { color: var(--${prefix}-floatlabel-label-active-textarea-color, ${variable('floatlabel-label-active-color')}); }
    :is(.mantle-float-label,.p-float-label):has(.mantle-filled) > label, :is(.mantle-float-label,.p-float-label):focus-within > label, :is(.mantle-float-label,.p-float-label):has(.mantle-inputwrapper-filled) > label { top: ${variable('floatlabel-label-active-top')}; font-size: ${variable('floatlabel-label-active-font-size')}; }
    :is(.mantle-float-label,.p-float-label):has(.mantle-invalid) > label { color: ${variable('floatlabel-label-invalid-color')}; }
    :is(.mantle-float-label,.p-float-label):has(.mantle-invalid):where(:has(> input:focus, > .mantle-inputwrapper-focus)) > label { color: var(--${prefix}-floatlabel-label-invalid-focus-color, ${variable('floatlabel-label-invalid-color')}); }
    .mantle-icon-field { position: relative; }
    .mantle-icon-field > .mantle-input-icon { position: absolute; top: 50%; margin-top: calc(${variable('inputicon-root-size')} / -2); }
    .mantle-icon-field-left > .mantle-input-icon { left: ${variable('iconfield-root-icon-offset')}; }
    .mantle-icon-field-right > .mantle-input-icon { right: ${variable('iconfield-root-icon-offset')}; }
    .mantle-icon-field-left > .mantle-inputtext { padding-left: ${variable('iconfield-root-input-padding')}; }
    .mantle-icon-field-right > .mantle-inputtext { padding-right: ${variable('iconfield-root-input-padding')}; }
    .mantle-input-icon { color: ${variable('inputicon-root-color')}; width: ${variable('inputicon-root-size')}; height: ${variable('inputicon-root-size')}; font-size: ${variable('inputicon-root-size')}; }`;
    const fields = `.mantle-calendar > .mantle-inputtext {
        background: ${variable('calendar-input-background')}; color: ${variable('calendar-input-color')};
        border: var(--${prefix}-calendar-input-border-width, ${variable('border-width')}) ${variable('border-style')} ${variable('calendar-input-border-color')}; border-radius: ${variable('calendar-input-border-radius')};
        padding: ${variable('calendar-input-padding-y')} ${variable('calendar-input-padding-x')};
    }
    .mantle-calendar:not(.mantle-focus) > .mantle-inputtext:not(:focus) { box-shadow: ${variable('calendar-input-rest-shadow')}; }
    .mantle-calendar > .mantle-inputtext::placeholder { color: ${variable('calendar-input-placeholder-color')}; }
    .mantle-calendar:not(.mantle-calendar-disabled) > .mantle-inputtext:hover { border-color: ${variable('calendar-input-hover-border-color')}; }
    .mantle-calendar > .mantle-inputtext:enabled:focus { border-color: ${variable('calendar-input-focus-border-color')}; box-shadow: ${variable('calendar-input-focus-shadow')}; }
    .mantle-calendar.mantle-calendar-timeonly:not(.mantle-calendar-w-btn):not(.mantle-invalid) > .mantle-inputtext:enabled:focus:hover {
        border-color: var(--${prefix}-calendar-input-focus-hover-border-color, ${variable('calendar-input-focus-border-color')});
    }
    .mantle-calendar:not(.mantle-calendar-disabled):not(.mantle-calendar-w-btn).mantle-focus > .mantle-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-open-focus-shadow, ${variable('calendar-input-focus-shadow')});
    }
    .mantle-calendar:not(.mantle-calendar-disabled):not(.mantle-invalid):not(.mantle-calendar-w-btn).mantle-focus > .mantle-inputtext:hover:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-hover-border-color, ${variable('calendar-input-open-focus-border-color')});
    }
    .mantle-calendar.mantle-invalid.mantle-invalid > .mantle-inputtext { border-color: ${variable('calendar-input-invalid-border-color')}; }
    .mantle-calendar.mantle-invalid.mantle-invalid:not(.mantle-calendar-w-btn) > .mantle-inputtext:focus {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-invalid-focus-shadow, var(--${prefix}-calendar-input-invalid-open-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}));
        outline-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
    }
    .mantle-calendar.mantle-invalid.mantle-invalid:not(.mantle-calendar-w-btn).mantle-focus > .mantle-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-invalid-open-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')});
    }
    .mantle-calendar > .mantle-inputtext.mantle-variant-filled { background: ${variable('calendar-input-filled-background')}; }
    .mantle-calendar.mantle-calendar-disabled { opacity: ${variable('calendar-input-disabled-opacity')}; }
    .mantle-calendar.mantle-calendar-disabled > .mantle-inputtext, .mantle-calendar.mantle-calendar-disabled > .mantle-button { opacity: 1; }
    .mantle-calendar .mantle-datepicker-trigger { background: ${variable('calendar-dropdown-background')}; border-color: ${variable('calendar-dropdown-background')}; color: ${variable('calendar-dropdown-color')}; width: ${variable('calendar-dropdown-width')}; }
    .mantle-calendar .mantle-datepicker-trigger:not(:disabled):hover { background: ${variable('calendar-dropdown-hover-background')}; border-color: ${variable('calendar-dropdown-hover-background')}; }
    .mantle-calendar.mantle-calendar-w-btn { border: var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')}) ${variable('border-style')} ${variable('calendar-input-border-color')}; border-radius: ${variable('calendar-input-border-radius')}; transition: border-color ${variable('calendar-input-transition-duration')}, box-shadow ${variable('calendar-input-transition-duration')}; }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid):hover { border-color: ${variable('calendar-input-hover-border-color')}; }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid):is(:focus-within, .mantle-focus) { border-color: ${variable('calendar-input-focus-border-color')}; box-shadow: var(--${prefix}-calendar-input-joined-frame-focus-shadow, ${variable('calendar-input-focus-shadow')}); }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid).mantle-focus:not(.mantle-inputwrapper-focus) {
        border-color: var(--${prefix}-calendar-input-joined-frame-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-frame-open-focus-shadow, var(--${prefix}-calendar-input-joined-frame-focus-shadow, ${variable('calendar-input-focus-shadow')}));
    }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid).mantle-focus:not(.mantle-inputwrapper-focus):hover {
        border-color: var(--${prefix}-calendar-input-joined-frame-open-focus-hover-border-color, var(--${prefix}-calendar-input-joined-frame-open-focus-border-color, ${variable('calendar-input-focus-border-color')}));
    }
    .mantle-calendar.mantle-calendar-w-btn.mantle-invalid { border-color: ${variable('calendar-input-invalid-border-color')}; }
    .mantle-calendar.mantle-calendar-w-btn.mantle-invalid:is(:focus-within, .mantle-focus) { box-shadow: var(--${prefix}-calendar-input-joined-frame-invalid-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}); }
    .mantle-calendar.mantle-calendar-w-btn.mantle-invalid.mantle-focus:not(.mantle-inputwrapper-focus) {
        box-shadow: var(--${prefix}-calendar-input-joined-frame-invalid-open-focus-shadow, var(--${prefix}-calendar-input-joined-frame-invalid-focus-shadow, 0 0 0 var(--${prefix}-focus-ring-width) ${variable('calendar-input-invalid-border-color')}));
    }
    .mantle-calendar.mantle-calendar-w-btn > .mantle-inputtext,
    .mantle-calendar.mantle-calendar-w-btn > .mantle-inputtext:enabled:focus {
        border-width: var(--${prefix}-calendar-input-joined-border-width, 0px); box-shadow: none;
        border-radius: max(0px, calc(${variable('calendar-input-border-radius')} - var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')})));
    }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid) > .mantle-inputtext:enabled:focus {
        box-shadow: var(--${prefix}-calendar-input-joined-focus-shadow, none);
    }
    .mantle-calendar.mantle-calendar-w-btn:not(.mantle-calendar-disabled):not(.mantle-invalid).mantle-focus > .mantle-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-open-focus-border-color, ${variable('calendar-input-focus-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-open-focus-shadow, none);
    }
    .mantle-calendar.mantle-calendar-w-btn.mantle-invalid.mantle-invalid > .mantle-inputtext:enabled:focus {
        border-color: var(--${prefix}-calendar-input-joined-invalid-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-invalid-focus-shadow, none);
    }
    .mantle-calendar.mantle-calendar-w-btn.mantle-invalid.mantle-focus > .mantle-inputtext:not(:focus) {
        border-color: var(--${prefix}-calendar-input-invalid-open-focus-border-color, ${variable('calendar-input-invalid-border-color')});
        box-shadow: var(--${prefix}-calendar-input-joined-invalid-open-focus-shadow, none);
    }
    .mantle-calendar.mantle-calendar-w-btn > .mantle-datepicker-trigger.mantle-button,
    .mantle-calendar.mantle-calendar-w-btn > .mantle-datepicker-trigger.mantle-button:focus-visible {
        border-width: var(--${prefix}-calendar-dropdown-joined-border-width, 0px); box-shadow: none; outline: 0;
        border-radius: max(0px, calc(${variable('calendar-input-border-radius')} - var(--${prefix}-calendar-input-joined-frame-width, ${variable('border-width')})));
    }
    .mantle-calendar.mantle-calendar-w-btn-right > .mantle-inputtext { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    .mantle-calendar.mantle-calendar-w-btn-right > .mantle-datepicker-trigger.mantle-button { border-top-left-radius: 0; border-bottom-left-radius: 0; }
    .mantle-calendar.mantle-calendar-w-btn-left > .mantle-inputtext { border-top-left-radius: 0; border-bottom-left-radius: 0; }
    .mantle-calendar.mantle-calendar-w-btn-left > .mantle-datepicker-trigger.mantle-button { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    .mantle-datepicker { background: ${variable('calendar-panel-background')}; color: ${variable('calendar-panel-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-panel-border-color')}; border-radius: ${variable('calendar-panel-border-radius')}; padding: ${variable('calendar-panel-padding')}; box-shadow: ${variable('calendar-panel-shadow')}; }
    .mantle-datepicker .mantle-datepicker-header { background: ${variable('calendar-header-background')}; color: ${variable('calendar-header-color')}; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-header-border-color')}; padding: ${variable('calendar-header-padding')}; font-weight: ${variable('calendar-header-font-weight')}; }
    .mantle-datepicker .mantle-datepicker-title > button { color: ${variable('calendar-header-color')}; font-weight: ${variable('calendar-header-font-weight')}; }
    .mantle-datepicker .mantle-datepicker-prev, .mantle-datepicker .mantle-datepicker-next, .mantle-datepicker .mantle-timepicker button { color: ${variable('calendar-navigation-button-color')}; background: transparent; border: 0; width: ${variable('calendar-navigation-button-size')}; height: ${variable('calendar-navigation-button-size')}; border-radius: ${variable('calendar-navigation-button-border-radius')}; }
    .mantle-datepicker .mantle-datepicker-prev:not(:disabled):hover, .mantle-datepicker .mantle-datepicker-next:not(:disabled):hover, .mantle-datepicker .mantle-timepicker button:not(:disabled):hover { color: ${variable('calendar-navigation-button-hover-color')}; background: ${variable('calendar-navigation-button-hover-background')}; }
    .mantle-datepicker .mantle-datepicker-prev:not(:disabled):active, .mantle-datepicker .mantle-datepicker-next:not(:disabled):active, .mantle-datepicker .mantle-timepicker button:not(:disabled):active { color: ${variable('calendar-navigation-button-active-color')}; background: ${variable('calendar-navigation-button-active-background')}; }
    .mantle-datepicker:not(.mantle-datepicker-inline) :is(.mantle-datepicker-prev, .mantle-datepicker-next) {
        border: ${variable('calendar-navigation-button-overlay-border-width')} solid transparent;
    }
    .mantle-datepicker:not(.mantle-datepicker-inline) :is(.mantle-datepicker-prev, .mantle-datepicker-next):enabled:hover {
        border-color: ${variable('calendar-navigation-button-overlay-hover-border-color')};
    }
    .mantle-datepicker:not(.mantle-datepicker-inline) :is(.mantle-datepicker-prev, .mantle-datepicker-next):enabled:active {
        color: var(--${prefix}-calendar-navigation-button-overlay-active-color, ${variable('calendar-navigation-button-active-color')});
        background: var(--${prefix}-calendar-navigation-button-overlay-active-background, ${variable('calendar-navigation-button-active-background')});
    }
    .mantle-datepicker .mantle-datepicker-prev:disabled, .mantle-datepicker .mantle-datepicker-next:disabled, .mantle-datepicker .mantle-timepicker button:disabled { opacity: ${variable('calendar-navigation-button-disabled-opacity')}; }
    .mantle-datepicker button:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-navigation-button-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }
    .mantle-datepicker table th { padding: ${variable('calendar-grid-header-padding')}; }
    .mantle-datepicker table td { padding: ${variable('calendar-grid-cell-padding')}; }
    @media screen and (max-width: 769px) {
        .mantle-datepicker table th { padding: ${variable('calendar-grid-compact-header-padding')}; }
        .mantle-datepicker table td { padding: ${variable('calendar-grid-compact-cell-padding')}; }
    }
    .mantle-datepicker table td > span { color: ${variable('calendar-day-color')}; width: ${variable('calendar-day-size')}; height: ${variable('calendar-day-size')}; border-radius: ${variable('calendar-day-border-radius')}; }
    .mantle-datepicker:where(:not(.mantle-disabled)) table td > span:not(.mantle-disabled):not(.mantle-highlight):hover { background: ${variable('calendar-day-hover-background')}; color: ${variable('calendar-day-hover-color')}; }
    .mantle-datepicker table td.mantle-datepicker-today > span { box-shadow: ${variable('calendar-day-today-shadow')}; }
    .mantle-datepicker table td.mantle-datepicker-today > span:not(.mantle-highlight) { background: ${variable('calendar-day-today-background')}; color: ${variable('calendar-day-today-color')}; }
    .mantle-datepicker:where(:not(.mantle-disabled)) table td.mantle-datepicker-today > span:not(.mantle-disabled):not(.mantle-highlight):hover { color: var(--${prefix}-calendar-day-today-hover-color, ${variable('calendar-day-hover-color')}); }
    .mantle-datepicker table td.mantle-datepicker-other-month > span { color: ${variable('calendar-day-other-month-color')}; }
    .mantle-datepicker table td > span.mantle-highlight { background: ${variable('calendar-day-selected-background')}; color: ${variable('calendar-day-selected-color')}; }
    .mantle-datepicker:where(:not(.mantle-disabled)) table td > span.mantle-highlight:not(.mantle-disabled):hover {
        background: var(--${prefix}-calendar-day-selected-hover-background, ${variable('calendar-day-selected-background')});
        border: var(--${prefix}-calendar-day-selected-hover-border, 0);
    }
    .mantle-datepicker:where(:not(.mantle-disabled)) table td.mantle-datepicker-today > span.mantle-highlight:not(.mantle-disabled):hover {
        background: var(--${prefix}-calendar-day-today-selected-hover-background, var(--${prefix}-calendar-day-selected-hover-background, ${variable('calendar-day-selected-background')}));
    }
    .mantle-datepicker table td > span.mantle-disabled { opacity: ${variable('calendar-day-disabled-opacity')}; }
    .mantle-datepicker table td > span:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-day-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }
    .mantle-datepicker .mantle-timepicker { color: ${variable('calendar-time-picker-color')}; padding: ${variable('calendar-time-picker-padding')}; gap: ${variable('calendar-time-picker-gap')}; border-top: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-time-picker-border-color')}; font-size: ${variable('calendar-time-picker-font-size')}; }
    .mantle-datepicker .mantle-datepicker-buttonbar { border-top: ${variable('border-width')} ${variable('border-style')} ${variable('calendar-buttonbar-border-color')}; padding: ${variable('calendar-buttonbar-padding')}; gap: ${variable('calendar-buttonbar-gap')}; }
    .mantle-datepicker .mantle-datepicker-buttonbar > .mantle-button.mantle-button.mantle-button.mantle-button-text { background: ${variable('calendar-buttonbar-button-background')}; color: ${variable('calendar-buttonbar-button-color')}; border-color: transparent; opacity: 1; }
    .mantle-datepicker .mantle-datepicker-buttonbar > .mantle-button.mantle-button.mantle-button.mantle-button-text:not(:disabled):not(.mantle-disabled):hover { background: ${variable('calendar-buttonbar-button-hover-background')}; color: ${variable('calendar-buttonbar-button-hover-color')}; }
    .mantle-datepicker .mantle-datepicker-buttonbar > .mantle-button.mantle-button.mantle-button.mantle-button-text:not(:disabled):not(.mantle-disabled):active { background: ${variable('calendar-buttonbar-button-active-background')}; color: ${variable('calendar-buttonbar-button-active-color')}; }
    .mantle-datepicker .mantle-datepicker-buttonbar > .mantle-button.mantle-button.mantle-button.mantle-button-text:disabled, .mantle-datepicker .mantle-datepicker-buttonbar > .mantle-button.mantle-button.mantle-button.mantle-button-text.mantle-disabled { opacity: ${variable('calendar-buttonbar-button-disabled-opacity')}; }
    .mantle-datepicker-mask { background: ${variable('calendar-mask-background')}; }`;
    const periods = ['month', 'year']
        .map((period) => {
            const selector = `.mantle-datepicker .p-${period}picker-${period}`;

            return `${selector} { color: ${variable(`calendar-${period}-color`)}; padding: ${variable(`calendar-${period}-padding`)}; border-radius: ${variable(`calendar-${period}-border-radius`)}; }
        ${selector}:not(.mantle-disabled):not(.mantle-highlight):hover { background: ${variable(`calendar-${period}-hover-background`)}; }
        ${selector}.mantle-highlight { background: ${variable(`calendar-${period}-selected-background`)}; color: ${variable(`calendar-${period}-selected-color`)}; }
        ${selector}.mantle-disabled { opacity: ${variable('calendar-day-disabled-opacity')}; }
        ${selector}:focus-visible { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('calendar-day-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }`;
        })
        .join('\n');
    const picker = `.mantle-colorpicker:has(.mantle-colorpicker-preview:disabled), .mantle-colorpicker-panel.mantle-disabled { opacity: ${variable('colorpicker-root-disabled-opacity')}; }
    .mantle-colorpicker .mantle-colorpicker-preview { width: ${variable('colorpicker-preview-width')}; height: ${variable('colorpicker-preview-height')}; padding: 0; border: ${variable('border-width')} ${variable('border-style')} ${variable('colorpicker-preview-border-color')}; border-radius: ${variable('colorpicker-preview-border-radius')}; }
    .mantle-colorpicker .mantle-colorpicker-preview:disabled { opacity: 1; }
    .mantle-colorpicker.mantle-colorpicker-alpha-enabled .mantle-colorpicker-preview { background-image: var(--mantle-colorpicker-alpha-background-image); background-size: var(--mantle-colorpicker-alpha-background-size); }
    .mantle-colorpicker .mantle-colorpicker-preview:not(:disabled):hover { border-color: ${variable('colorpicker-preview-hover-border-color')}; }
    .mantle-colorpicker .mantle-colorpicker-preview:focus { border-color: ${variable('colorpicker-preview-focus-border-color')}; outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('colorpicker-preview-focus-border-color')}; }
    .mantle-colorpicker .mantle-colorpicker-preview.mantle-inputtext:not(:disabled):focus { box-shadow: none; }
    @media (forced-colors: active) {
        .mantle-colorpicker .mantle-colorpicker-preview.mantle-inputtext:not(:disabled):focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
    }
    .mantle-colorpicker-panel { background: ${variable('colorpicker-panel-background')}; color: ${variable('colorpicker-panel-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('colorpicker-panel-border-color')}; border-radius: ${variable('colorpicker-panel-border-radius')}; padding: ${variable('colorpicker-panel-padding')}; box-shadow: ${variable('colorpicker-panel-shadow')}; width: max-content; height: auto; }
    .mantle-colorpicker-panel .mantle-colorpicker-content { display: flex; align-items: flex-start; gap: ${variable('colorpicker-content-gap')}; }
    .mantle-colorpicker-alpha-enabled { --mantle-colorpicker-local-alpha-checker-dark: ${variable('colorpicker-alpha-checker-dark')}; --mantle-colorpicker-local-alpha-checker-light: ${variable('colorpicker-alpha-checker-light')}; --mantle-colorpicker-local-alpha-checker-size: ${variable('colorpicker-alpha-checker-size')}; --mantle-colorpicker-local-alpha-track-height: ${variable('colorpicker-alpha-track-height')}; --mantle-colorpicker-local-alpha-track-radius: ${variable('colorpicker-alpha-track-radius')}; --mantle-colorpicker-local-alpha-track-shadow: ${variable('colorpicker-alpha-track-shadow')}; --mantle-colorpicker-local-alpha-thumb-size: ${variable('colorpicker-alpha-thumb-size')}; --mantle-colorpicker-local-alpha-thumb-color: ${variable('colorpicker-alpha-thumb-color')}; --mantle-colorpicker-local-alpha-thumb-border-color: ${variable('colorpicker-alpha-thumb-border-color')}; --mantle-colorpicker-local-alpha-thumb-shadow: ${variable('colorpicker-alpha-thumb-shadow')}; }
    .mantle-colorpicker-panel.mantle-colorpicker-alpha-enabled { height: auto; --mantle-colorpicker-local-alpha-color: ${variable('colorpicker-alpha-color')}; }
    .mantle-colorpicker-panel.mantle-colorpicker-alpha-enabled .mantle-colorpicker-content { display: grid; grid-template-columns: max-content max-content; }
    .mantle-colorpicker-panel.mantle-colorpicker-alpha-enabled .mantle-colorpicker-alpha { position: static; grid-column: 1 / -1; min-width: 0; gap: ${variable('colorpicker-alpha-gap')}; grid-template-columns: ${variable('colorpicker-alpha-swatch-size')} 1fr auto; }
    .mantle-colorpicker-panel .mantle-colorpicker-alpha-preview { width: ${variable('colorpicker-alpha-swatch-size')}; height: ${variable('colorpicker-alpha-swatch-size')}; }
    .mantle-colorpicker-panel .mantle-colorpicker-alpha-slider { height: ${variable('colorpicker-alpha-slider-height')}; }
    .mantle-colorpicker-panel .mantle-colorpicker-color-selector { position: relative; top: auto; left: auto; flex: none; width: ${variable('colorpicker-selector-width')}; height: ${variable('colorpicker-selector-height')}; }
    .mantle-colorpicker-panel .mantle-colorpicker-color { width: 100%; height: 100%; }
    .mantle-colorpicker-panel .mantle-colorpicker-hue { position: relative; top: auto; left: auto; flex: none; width: ${variable('colorpicker-hue-width')}; height: ${variable('colorpicker-hue-height')}; }
    .mantle-colorpicker-panel .mantle-colorpicker-color-handle, .mantle-colorpicker-panel .mantle-colorpicker-hue-handle { border-color: ${variable('colorpicker-handle-border-color')}; box-shadow: ${variable('colorpicker-handle-shadow')}; }`;
    const uploadButton = '.mantle-fileupload .mantle-button:not(:where(.mantle-fileupload-row .mantle-button-text))';
    const upload = `.mantle-fileupload { border-radius: ${variable('fileupload-root-border-radius')}; }
    .mantle-fileupload:has(input[type="file"]:disabled) { opacity: ${variable('fileupload-root-disabled-opacity')}; }
    .mantle-fileupload .mantle-fileupload-buttonbar { background: ${variable('fileupload-buttonbar-background')}; color: ${variable('fileupload-buttonbar-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-buttonbar-border-color')}; padding: ${variable('fileupload-buttonbar-padding')}; gap: ${variable('fileupload-buttonbar-gap')}; border-radius: ${variable('fileupload-root-border-radius')} ${variable('fileupload-root-border-radius')} 0 0; }
    .mantle-fileupload .mantle-fileupload-content { background: ${variable('fileupload-content-background')}; color: ${variable('fileupload-content-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-content-border-color')}; padding: ${variable('fileupload-content-padding')}; border-radius: 0 0 ${variable('fileupload-root-border-radius')} ${variable('fileupload-root-border-radius')}; }
    .mantle-fileupload .mantle-fileupload-content.mantle-fileupload-highlight { background: ${variable('fileupload-content-highlight-background')}; border-color: ${variable('fileupload-content-highlight-border-color')}; }
    .mantle-fileupload .mantle-fileupload-row { color: ${variable('fileupload-file-color')}; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('fileupload-file-border-color')}; padding: ${variable('fileupload-file-padding')}; gap: ${variable('fileupload-file-gap')}; }
    ${uploadButton} { background: ${variable('fileupload-button-background')}; color: ${variable('fileupload-button-color')}; border-color: ${variable('fileupload-button-background')}; border-radius: ${variable('fileupload-button-border-radius')}; padding: ${variable('fileupload-button-padding')}; }
    ${uploadButton}:not(:disabled):not(.mantle-disabled):hover { background: ${variable('fileupload-button-hover-background')}; border-color: ${variable('fileupload-button-hover-background')}; }
    ${uploadButton}:focus-visible, ${uploadButton}.mantle-focus { outline: ${variable('focus-ring-width')} ${variable('focus-ring-style')} ${variable('fileupload-button-focus-color')}; outline-offset: ${variable('focus-ring-offset')}; }`;
    const editor = `[data-mantle-name="editor"] { border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-root-border-color')}; border-radius: ${variable('editor-root-border-radius')}; overflow: hidden; }
    [data-mantle-name="editor"]:focus-within { border-color: ${variable('editor-root-focus-border-color')}; }
    [data-mantle-name="editor"].mantle-invalid.mantle-invalid { border-color: ${variable('editor-root-invalid-border-color')}; }
    [data-mantle-name="editor"].mantle-invalid:focus-within { outline: var(--${prefix}-focus-ring-width) solid ${variable('editor-root-invalid-border-color')}; outline-offset: var(--${prefix}-focus-ring-offset); }
    [data-mantle-name="editor"]:has(.ql-disabled) { opacity: ${variable('editor-root-disabled-opacity')}; }
    [data-mantle-name="editor"] .ql-toolbar { background: ${variable('editor-toolbar-background')}; color: ${variable('editor-toolbar-color')}; border: 0; border-bottom: ${variable('border-width')} ${variable('border-style')} ${variable('editor-toolbar-border-color')}; padding: ${variable('editor-toolbar-padding')}; }
    [data-mantle-name="editor"] .ql-container { background: ${variable('editor-content-background')}; color: ${variable('editor-content-color')}; border: 0; font-family: ${variable('editor-content-font-family')}; font-size: ${variable('editor-content-font-size')}; }
    [data-mantle-name="editor"] .ql-editor { padding: ${variable('editor-content-padding')}; }
    [data-mantle-name="editor"] .ql-editor.ql-blank::before { color: ${variable('editor-content-placeholder-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button, [data-mantle-name="editor"] .ql-picker { color: ${variable('editor-tool-color')}; }
    [data-mantle-name="editor"] .ql-toolbar .ql-stroke { stroke: ${variable('editor-tool-color')}; }
    [data-mantle-name="editor"] .ql-toolbar .ql-fill { fill: ${variable('editor-tool-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button:hover { color: ${variable('editor-tool-hover-color')}; background: ${variable('editor-tool-hover-background')}; }
    [data-mantle-name="editor"] .ql-toolbar button:hover .ql-stroke { stroke: ${variable('editor-tool-hover-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button:hover .ql-fill { fill: ${variable('editor-tool-hover-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button.ql-active, [data-mantle-name="editor"] .ql-picker-label.ql-active { color: ${variable('editor-tool-active-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button.ql-active .ql-stroke { stroke: ${variable('editor-tool-active-color')}; }
    [data-mantle-name="editor"] .ql-toolbar button.ql-active .ql-fill { fill: ${variable('editor-tool-active-color')}; }
    [data-mantle-name="editor"]:has(> .ql-toolbar .ql-picker.ql-expanded) { overflow: visible; position: relative; z-index: 2; }
    [data-mantle-name="editor"] .ql-picker.ql-expanded .ql-picker-options { background: ${variable('editor-picker-background')}; color: ${variable('editor-picker-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-picker-border-color')}; border-radius: ${variable('editor-picker-border-radius')}; box-shadow: ${variable('editor-picker-shadow')}; }
    [data-mantle-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item { color: ${variable('editor-picker-color')}; }
    [data-mantle-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item.ql-selected { background: ${variable('editor-picker-selected-background')}; color: ${variable('editor-picker-selected-color')}; }
    [data-mantle-name="editor"] .ql-picker.ql-expanded:not(.ql-color-picker) .ql-picker-item:hover { background: ${variable('editor-picker-hover-background')}; color: ${variable('editor-picker-hover-color')}; }
    [data-mantle-name="editor"] .ql-tooltip { background: ${variable('editor-tooltip-background')}; color: ${variable('editor-tooltip-color')}; border: ${variable('border-width')} ${variable('border-style')} ${variable('editor-tooltip-border-color')}; border-radius: ${variable('editor-tooltip-border-radius')}; }`;

    return [buttons, splitButtons, utilities, fields, periods, picker, upload, editor].join('\n');
};
