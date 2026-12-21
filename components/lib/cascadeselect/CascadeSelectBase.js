import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, focusedState, overlayVisibleState, context }) =>
        classNames('p-cascadeselect p-component p-inputwrapper', {
            'p-disabled': props.disabled,
            'p-invalid': props.invalid,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled',
            'p-focus': focusedState,
            'p-inputwrapper-filled': props.value,
            'p-inputwrapper-focus': focusedState || overlayVisibleState
        }),
    label: ({ props, label }) =>
        classNames('p-cascadeselect-label ', {
            'p-placeholder': label === props.placeholder,
            'p-cascadeselect-label-empty': !props.value && label === 'p-emptylabel'
        }),
    list: 'p-cascadeselect-panel p-cascadeselect-items',
    sublistWrapper: 'p-cascadeselect-sublist-wrapper',
    sublist: 'p-cascadeselect-panel p-cascadeselect-items p-cascadeselect-sublist',
    item: ({ option, isGroup, isSelected }) =>
        classNames('p-cascadeselect-item', {
            'p-cascadeselect-item-group': isGroup,
            'p-cascadeselect-item-active p-highlight': isSelected
        }),
    dropdownIcon: 'p-cascadeselect-trigger-icon',
    clearIcon: 'p-cascadeselect-clear-icon p-clickable',
    loadingIcon: 'p-cascadeselect-trigger-icon',
    dropdownButton: 'p-cascadeselect-trigger',
    loadingButton: 'p-cascadeselect-trigger',
    wrapper: 'p-cascadeselect-items-wrapper',
    panel: 'p-cascadeselect-panel p-component',
    content: 'p-cascadeselect-item-content',
    optionGroupIcon: 'p-cascadeselect-group-icon',
    text: 'p-cascadeselect-item-text',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-cascadeselect {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
    }

    .mantle-cascadeselect-trigger {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .mantle-cascadeselect-label {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        flex: 1 1 auto;
        width: 1%;
        text-overflow: ellipsis;
        cursor: pointer;
    }

    .mantle-cascadeselect-label-empty {
        overflow: hidden;
        visibility: hidden;
    }

    .mantle-cascadeselect .mantle-cascadeselect-panel {
        min-width: 100%;
    }

    .mantle-cascadeselect-item {
        cursor: pointer;
        font-weight: normal;
        white-space: nowrap;
    }

    .mantle-cascadeselect-item-content {
        display: flex;
        align-items: center;
        overflow: hidden;
        position: relative;
    }

    .mantle-cascadeselect-group-icon {
        margin-left: auto;
    }

    .mantle-cascadeselect-items {
        margin: 0;
        padding: 0;
        list-style-type: none;
        min-width: 100%;
    }

    :is(.mantle-fluid,.p-fluid) .mantle-cascadeselect {
        display: flex;
    }

    :is(.mantle-fluid,.p-fluid) .mantle-cascadeselect .mantle-cascadeselect-label {
        width: 1%;
    }

    .mantle-cascadeselect-sublist-wrapper {
        position: absolute;
        min-width: 100%;
        z-index: 1;
        display: none;
    }

    .mantle-cascadeselect-item-active {
        overflow: visible;
    }

    .mantle-cascadeselect-item-active > .mantle-cascadeselect-sublist-wrapper {
        display: block;
        left: 100%;
        top: 0;
    }
    .mantle-cascadeselect-clear-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
        right: 3rem;
    }
}
`;

export const CascadeSelectBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'CascadeSelect',
        appendTo: null,
        ariaLabelledBy: null,
        autoFocus: false,
        breakpoint: undefined,
        showClear: false,
        className: null,
        dataKey: null,
        disabled: false,
        loadingIcon: null,
        dropdownIcon: null,
        loading: false,
        id: null,
        inputId: null,
        inputRef: null,
        invalid: false,
        variant: null,
        itemTemplate: null,
        name: null,
        onBeforeHide: null,
        onBeforeShow: null,
        onChange: null,
        onGroupChange: null,
        onHide: null,
        onShow: null,
        optionGroupChildren: null,
        optionGroupIcon: null,
        optionGroupLabel: null,
        optionLabel: null,
        optionValue: null,
        options: null,
        panelClassName: null,
        panelStyle: null,
        placeholder: null,
        scrollHeight: '400px',
        style: null,
        tabIndex: null,
        transitionOptions: null,
        value: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
