import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) =>
        classNames('p-togglebutton p-component', {
            'p-disabled': props.disabled,
            'p-highlight': props.checked,
            'p-invalid': props.invalid
        }),
    input: 'p-togglebutton-input',
    box: ({ hasIcon, hasLabel }) =>
        classNames('p-button p-component', {
            'p-button-icon-only': hasIcon && !hasLabel
        }),
    icon: ({ props, label }) =>
        classNames('p-button-icon', {
            'p-button-icon-left': props.iconPos === 'left' && label,
            'p-button-icon-right': props.iconPos === 'right' && label
        }),
    label: 'p-button-label'
};

const styles = `
@layer primereact {
    .mantle-togglebutton {
        position: relative;
        display: inline-flex;
        user-select: none;
        vertical-align: bottom;
    }

    .mantle-togglebutton > .mantle-togglebutton-input {
        appearance: none;
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        padding: 0;
        margin: 0;
        opacity: 0;
        z-index: 1;
        cursor: pointer;
    }

    .mantle-togglebutton > .mantle-togglebutton-input:disabled {
        cursor: default;
    }

    .mantle-togglebutton > .mantle-button {
        flex: 1 1 auto;
    }
}
`;

export const ToggleButtonBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'ToggleButton',
        id: null,
        'aria-describedby': null,
        onIcon: null,
        offIcon: null,
        onLabel: 'Yes',
        offLabel: 'No',
        iconPos: 'left',
        invalid: false,
        style: null,
        className: null,
        checked: false,
        tabIndex: 0,
        tooltip: null,
        tooltipOptions: null,
        onChange: null,
        onFocus: null,
        onBlur: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
