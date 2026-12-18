import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const styles = `
@layer primereact {
    .mantle-chips {
        display: inline-flex;
    }
    
    .mantle-chips-multiple-container {
        margin: 0;
        padding: 0;
        list-style-type: none;
        cursor: text;
        overflow: hidden;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
    }
    
    .mantle-chips-token {
        cursor: default;
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
    }
    
    .mantle-chips-input-token {
        flex: 1 1 auto;
        display: inline-flex;
    }
    
    .mantle-chips-token-icon {
        cursor: pointer;
    }
    
    .mantle-chips-input-token input {
        border: 0 none;
        outline: 0 none;
        background-color: transparent;
        margin: 0;
        padding: 0;
        box-shadow: none;
        border-radius: 0;
        width: 100%;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-chips {
        display: flex;
    }
    
    .mantle-chips-icon-left,
    .mantle-chips-icon-right {
        position: relative;
        display: inline-block;
    }
    
    .mantle-chips-icon-left > i,
    .mantle-chips-icon-right > i,
    .mantle-chips-icon-left > svg,
    .mantle-chips-icon-right > svg,
    .mantle-chips-icon-left > .mantle-chips-prefix,
    .mantle-chips-icon-right > .mantle-chips-suffix {
        position: absolute;
        top: 50%;
        margin-top: -0.5rem;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-chips-icon-left,
    :is(.mantle-fluid,.p-fluid) .mantle-chips-icon-right {
        display: block;
        width: 100%;
    }
}
`;

const classes = {
    removeTokenIcon: 'p-chips-token-icon',
    label: 'p-chips-token-label',
    token: ({ focusedIndex, index }) =>
        classNames('p-chips-token', {
            'p-focus': focusedIndex === index
        }),
    inputToken: 'p-chips-input-token',
    container: ({ props, context }) =>
        classNames('p-inputtext p-chips-multiple-container', {
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled'
        }),
    root: ({ isFilled, focusedState, disabled, invalid }) =>
        classNames('p-chips p-component p-inputwrapper', {
            'p-inputwrapper-filled': isFilled,
            'p-inputwrapper-focus': focusedState,
            'p-disabled': disabled,
            'p-invalid': invalid,
            'p-focus': focusedState
        })
};

export const ChipsBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Chips',
        addOnBlur: null,
        allowDuplicate: true,
        ariaLabelledBy: null,
        autoFocus: false,
        className: null,
        disabled: null,
        id: null,
        inputId: null,
        inputRef: null,
        invalid: false,
        variant: null,
        itemTemplate: null,
        keyfilter: null,
        max: null,
        name: null,
        onAdd: null,
        onBlur: null,
        onChange: null,
        onFocus: null,
        onKeyDown: null,
        onRemove: null,
        placeholder: null,
        readOnly: false,
        removable: true,
        removeIcon: null,
        separator: null,
        style: null,
        tooltip: null,
        tooltipOptions: null,
        value: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
