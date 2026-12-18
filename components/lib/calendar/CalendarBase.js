import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const styles = `
@layer primereact {
    .mantle-calendar {
        position: relative;
        display: inline-flex;
        max-width: 100%;
    }

    .mantle-calendar .mantle-inputtext {
        flex: 1 1 auto;
        width: 1%;
    }

    .mantle-calendar-w-btn-right .mantle-inputtext {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
    }

    .mantle-calendar-w-btn-right .mantle-datepicker-trigger {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
    }

    .mantle-calendar-w-btn-left .mantle-inputtext {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
    }

    .mantle-calendar-w-btn-left .mantle-datepicker-trigger {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
    }

    /* Fluid */
    :is(.mantle-fluid,.p-fluid) .mantle-calendar {
        display: flex;
    }

    :is(.mantle-fluid,.p-fluid) .mantle-calendar .mantle-inputtext {
        width: 1%;
    }

    /* Datepicker */
    .mantle-calendar .mantle-datepicker {
        min-width: 100%;
    }

    .mantle-datepicker {
        width: auto;
        position: absolute;
        top: 0;
        left: 0;
    }

    .mantle-datepicker-inline {
        display: inline-block;
        position: static;
        overflow-x: auto;
    }

    /* Header */
    .mantle-datepicker-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .mantle-datepicker-header .mantle-datepicker-title {
        margin: 0 auto;
        column-gap: 0.25em;
    }

    .mantle-datepicker-prev,
    .mantle-datepicker-next {
        cursor: pointer;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        position: relative;
    }

    /* Multiple Month DatePicker */
    .mantle-datepicker-multiple-month .mantle-datepicker-group-container {
        display: flex;
    }

    .mantle-datepicker-multiple-month .mantle-datepicker-group-container .mantle-datepicker-group {
        flex: 1 1 auto;
    }

    /* Multiple Month DatePicker */
    .mantle-datepicker-multiple-month .mantle-datepicker-group-container {
        display: flex;
    }

    /* DatePicker Table */
    .mantle-datepicker table {
        width: 100%;
        border-collapse: collapse;
    }

    .mantle-datepicker td > span {
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        margin: 0 auto;
        overflow: hidden;
        position: relative;
    }

    /* Month Picker */
    .mantle-monthpicker-month {
        width: 33.3%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        overflow: hidden;
        position: relative;
    }

    /*  Button Bar */
    .mantle-datepicker-buttonbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    /* Time Picker */
    .mantle-timepicker {
        display: flex;
        justify-content: center;
        align-items: center;
    }

    .mantle-timepicker button {
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        overflow: hidden;
        position: relative;
    }

    .mantle-timepicker > div {
        display: flex;
        align-items: center;
        flex-direction: column;
    }

    .mantle-timepicker > .mantle-hour-picker,
    .mantle-timepicker > .mantle-minute-picker {
        row-gap: 0.1875rem;
    }

    .mantle-timepicker .mantle-timepicker-input {
        box-sizing: border-box;
        inline-size: 4em;
        min-block-size: 2.5em;
        padding: var(--mantle-form-field-padding-y, 0.5em) 0.5em;
        border: 1px solid var(--mantle-form-field-border-color, currentColor);
        border-radius: var(--mantle-form-field-border-radius, var(--border-radius, 0.375em));
        background: var(--mantle-form-field-background, var(--surface-ground, transparent));
        color: var(--mantle-form-field-color, inherit);
        font: inherit;
        font-variant-numeric: tabular-nums;
        text-align: center;
    }

    .mantle-timepicker .mantle-timepicker-input:focus-visible {
        outline: 1px solid var(--mantle-form-field-focus-border-color, currentColor);
        outline-offset: 2px;
    }

    /* Touch UI */
    .mantle-datepicker-touch-ui,
    .mantle-calendar .mantle-datepicker-touch-ui {
        position: fixed;
        top: 50%;
        left: 50%;
        min-width: 80vw;
        transform: translate(-50%, -50%);
    }

    /* Year Picker */
    .mantle-yearpicker-year {
        width: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        overflow: hidden;
        position: relative;
    }
}
`;

const classes = {
    root: ({ props, focusedState, isFilled, panelVisible }) =>
        classNames('p-calendar p-component p-inputwrapper', {
            [`p-calendar-w-btn p-calendar-w-btn-${props.iconPos}`]: props.showIcon,
            'p-calendar-disabled': props.disabled,
            'p-invalid': props.invalid,
            'p-calendar-timeonly': props.timeOnly,
            'p-inputwrapper-filled': props.value || isFilled,
            'p-inputwrapper-focus': focusedState,
            'p-focus': focusedState || panelVisible
        }),
    input: ({ props, context }) =>
        classNames('p-inputtext p-component', {
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled'
        }),
    dropdownButton: 'p-datepicker-trigger',
    buttonbar: 'p-datepicker-buttonbar',
    todayButton: 'p-button-text',
    clearButton: 'p-button-text',
    footer: 'p-datepicker-footer',
    yearPicker: 'p-yearpicker',
    year: ({ isYearSelected, y, isMonthYearDisabled }) => classNames('p-yearpicker-year', { 'p-highlight': isYearSelected(y), 'p-disabled': isMonthYearDisabled(-1, y) }),
    monthPicker: 'p-monthpicker',
    month: ({ isMonthSelected, isMonthYearDisabled, i, currentYear }) => classNames('p-monthpicker-month', { 'p-highlight': isMonthSelected(i), 'p-disabled': isMonthYearDisabled(i, currentYear) }),
    hourPicker: 'p-hour-picker',
    secondPicker: 'p-second-picker',
    minutePicker: 'p-minute-picker',
    millisecondPicker: 'p-millisecond-picker',
    ampmPicker: 'p-ampm-picker',
    separatorContainer: 'p-separator',
    dayLabel: ({ className }) => className,
    day: ({ date }) => classNames({ 'p-datepicker-other-month': date.otherMonth, 'p-datepicker-today': date.today }),
    panel: ({ panelClassName }) => panelClassName,
    previousIcon: 'p-datepicker-prev-icon',
    previousButton: 'p-datepicker-prev',
    nextIcon: 'p-datepicker-next-icon',
    nextButton: 'p-datepicker-next',
    incrementButton: 'p-link',
    decrementButton: 'p-link',
    title: 'p-datepicker-title',
    timePicker: 'p-timepicker',
    timeInput: 'p-timepicker-input',
    monthTitle: 'p-datepicker-month p-link',
    yearTitle: 'p-datepicker-year p-link',
    decadeTitle: 'p-datepicker-decade',
    header: 'p-datepicker-header',
    groupContainer: 'p-datepicker-group-container',
    group: 'p-datepicker-group',
    select: ({ props }) => (props.monthNavigator && props.view !== 'month' ? 'p-datepicker-month' : props.yearNavigator ? 'p-datepicker-year' : undefined),
    weekHeader: 'p-datepicker-weekheader p-disabled',
    weekNumber: 'p-datepicker-weeknumber',
    weekLabelContainer: 'p-disabled',
    container: 'p-datepicker-calendar-container',
    table: 'p-datepicker-calendar',
    transition: 'p-connected-overlay'
};

export const CalendarBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Calendar',
        appendTo: null,
        ariaLabelledBy: null,
        ariaLabel: null,
        autoZIndex: true,
        autoFocus: false,
        baseZIndex: 0,
        className: null,
        clearButtonClassName: 'p-button-secondary',
        dateFormat: null,
        dateTemplate: null,
        decadeTemplate: null,
        decrementIcon: null,
        disabled: false,
        disabledDates: null,
        disabledDays: null,
        enabledDates: null,
        footerTemplate: null,
        formatDateTime: null,
        headerTemplate: null,
        hideOnDateTimeSelect: false,
        hideOnRangeSelection: false,
        hourFormat: '24',
        icon: null,
        iconPos: 'right',
        id: null,
        incrementIcon: null,
        inline: false,
        inputClassName: null,
        inputId: null,
        inputMode: 'none',
        inputRef: null,
        inputStyle: null,
        variant: null,
        invalid: false,
        keepInvalid: false,
        locale: null,
        mask: null,
        maskSlotChar: '_',
        maxDate: null,
        maxDateCount: null,
        minDate: null,
        monthNavigator: false,
        monthNavigatorTemplate: null,
        name: null,
        nextIcon: null,
        numberOfMonths: 1,
        onBlur: null,
        onChange: null,
        onClearButtonClick: null,
        onFocus: null,
        onHide: null,
        onInput: null,
        onMonthChange: null,
        onSelect: null,
        onShow: null,
        onTodayButtonClick: null,
        onViewDateChange: null,
        onVisibleChange: null,
        panelClassName: null,
        panelStyle: null,
        parseDateTime: null,
        placeholder: null,
        prevIcon: null,
        readOnlyInput: false,
        required: false,
        selectOtherMonths: false,
        selectionMode: 'single',
        shortYearCutoff: '+10',
        showButtonBar: false,
        showIcon: false,
        showMillisec: false,
        showMinMaxRange: false,
        showOnFocus: true,
        showOtherMonths: true,
        showSeconds: false,
        showTime: false,
        showWeek: false,
        stepHour: 1,
        stepMillisec: 1,
        stepMinute: 1,
        stepSecond: 1,
        style: null,
        tabIndex: null,
        timeOnly: false,
        todayButtonClassName: 'p-button-secondary',
        tooltip: null,
        tooltipOptions: null,
        touchUI: false,
        transitionOptions: null,
        value: null,
        view: 'date',
        viewDate: null,
        visible: false,
        yearNavigator: false,
        yearNavigatorTemplate: null,
        yearRange: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
