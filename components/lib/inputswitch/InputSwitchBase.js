import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, checked }) =>
        classNames('p-inputswitch p-component', {
            'p-highlight': checked,
            'p-disabled': props.disabled,
            'p-invalid': props.invalid
        }),
    input: 'p-inputswitch-input',
    slider: 'p-inputswitch-slider'
};

const styles = `
@layer primereact {
    .mantle-inputswitch {
        display: inline-block;
        position: relative;
    }

    .mantle-inputswitch-input {
        appearance: none;
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        opacity: 0;
        z-index: 1;
        cursor: pointer;
    }

    .mantle-inputswitch-input:disabled {
        cursor: default;
    }

    .mantle-inputswitch-slider {
        position: absolute;
        inset: 0;
        pointer-events: none;
    }

    .mantle-inputswitch-slider::before {
        position: absolute;
        top: 50%;
        content: "";
    }
}
`;

export const InputSwitchBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'InputSwitch',
        autoFocus: false,
        checked: false,
        className: null,
        disabled: false,
        falseValue: false,
        id: null,
        inputId: null,
        inputRef: null,
        invalid: false,
        name: null,
        onBlur: null,
        onChange: null,
        onFocus: null,
        style: null,
        tabIndex: null,
        tooltip: null,
        tooltipOptions: null,
        trueValue: true,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
