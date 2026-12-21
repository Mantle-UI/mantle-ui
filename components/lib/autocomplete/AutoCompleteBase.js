import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, focusedState }) =>
        classNames('p-autocomplete p-component p-inputwrapper', {
            'p-autocomplete-dd': props.dropdown,
            'p-autocomplete-multiple': props.multiple,
            'p-inputwrapper-filled': props.value,
            'p-invalid': props.invalid,
            'p-inputwrapper-focus': focusedState
        }),
    container: ({ props, context }) =>
        classNames('p-autocomplete-multiple-container p-component p-inputtext', {
            'p-disabled': props.disabled,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled'
        }),
    loadingIcon: 'p-autocomplete-loader',
    dropdownButton: 'p-autocomplete-dropdown',
    removeTokenIcon: 'p-autocomplete-token-icon',
    token: 'p-autocomplete-token p-highlight',
    tokenLabel: 'p-autocomplete-token-label',
    inputToken: 'p-autocomplete-input-token',
    input: ({ props, context }) =>
        classNames('p-autocomplete-input', {
            'p-autocomplete-dd-input': props.dropdown,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled'
        }),
    panel: ({ context }) =>
        classNames('p-autocomplete-panel p-component', {
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    listWrapper: 'p-autocomplete-items-wrapper',
    list: ({ virtualScrollerOptions, options }) => (virtualScrollerOptions ? classNames('p-autocomplete-items', options.className) : 'p-autocomplete-items'),
    emptyMessage: 'p-autocomplete-item',
    item: ({ suggestion, optionGroupLabel, selected }) =>
        optionGroupLabel ? classNames('p-autocomplete-item', { 'p-disabled': suggestion.disabled }, { selected: selected }) : classNames('p-autocomplete-item', { 'p-disabled': suggestion.disabled }, { 'p-highlight': selected }),
    itemGroup: 'p-autocomplete-item-group',
    footer: 'p-autocomplete-footer',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-autocomplete {
        display: inline-flex;
        position: relative;
    }
    
    .mantle-autocomplete-loader {
        position: relative;
        align-self: center;
        flex: 0 0 1rem;
        inline-size: 1rem;
        margin-inline-start: -1rem;
        inset-inline-end: .75rem;
        pointer-events: none;
    }
    
    .mantle-autocomplete-dd .mantle-autocomplete-input {
        flex: 1 1 auto;
        width: 1%;
    }
    
    .mantle-autocomplete-dd .mantle-autocomplete-input,
    .mantle-autocomplete-dd .mantle-autocomplete-multiple-container {
         border-top-right-radius: 0;
         border-bottom-right-radius: 0;
     }
    
    .mantle-autocomplete-dd .mantle-autocomplete-dropdown {
         border-top-left-radius: 0;
         border-bottom-left-radius: 0px;
    }
    
    .mantle-autocomplete .mantle-autocomplete-panel {
        min-width: 100%;
    }
    
    .mantle-autocomplete-panel {
        position: absolute;
        top: 0;
        left: 0;
    }
    
    .mantle-autocomplete-items {
        margin: 0;
        padding: 0;
        list-style-type: none;
    }
    
    .mantle-autocomplete-item {
        cursor: pointer;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
    }
    
    .mantle-autocomplete-multiple-container {
        margin: 0;
        padding: 0;
        list-style-type: none;
        cursor: text;
        overflow: hidden;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
    }
    
    .mantle-autocomplete-token {
        cursor: default;
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
    }
    
    .mantle-autocomplete-token-icon {
        cursor: pointer;
    }
    
    .mantle-autocomplete-input-token {
        flex: 1 1 auto;
        display: inline-flex;
    }
    
    .mantle-autocomplete-input-token input {
        border: 0 none;
        outline: 0 none;
        background-color: transparent;
        margin: 0;
        padding: 0;
        box-shadow: none;
        border-radius: 0;
        width: 100%;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-autocomplete {
        display: flex;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-autocomplete-dd .mantle-autocomplete-input {
        width: 1%;
    }
    
    .mantle-autocomplete-items-wrapper {
        overflow: auto;
    } 
}
`;

export const AutoCompleteBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'AutoComplete',
        appendTo: null,
        autoFocus: false,
        autoHighlight: false,
        children: undefined,
        className: null,
        completeMethod: null,
        delay: 300,
        disabled: false,
        dropdown: false,
        dropdownAriaLabel: null,
        dropdownAutoFocus: true,
        dropdownIcon: null,
        dropdownMode: 'blank',
        emptyMessage: null,
        field: null,
        forceSelection: false,
        iconPosition: null,
        id: null,
        inputClassName: null,
        inputId: null,
        inputRef: null,
        inputStyle: null,
        invalid: false,
        itemTemplate: null,
        loadingIcon: null,
        maxLength: null,
        minLength: 1,
        multiple: false,
        name: null,
        onBlur: null,
        onChange: null,
        onClear: null,
        onClick: null,
        onContextMenu: null,
        onDblClick: null,
        onDropdownClick: null,
        onFocus: null,
        onHide: null,
        onKeyPress: null,
        onKeyUp: null,
        onMouseDown: null,
        onSelect: null,
        onShow: null,
        onUnselect: null,
        optionGroupChildren: null,
        optionGroupLabel: null,
        optionGroupTemplate: null,
        panelClassName: null,
        panelFooterTemplate: null,
        panelStyle: null,
        placeholder: null,
        readOnly: false,
        removeTokenIcon: null,
        scrollHeight: '200px',
        selectedItemTemplate: null,
        selectionLimit: null,
        showEmptyMessage: false,
        size: null,
        style: null,
        suggestions: null,
        tabIndex: null,
        tooltip: null,
        tooltipOptions: null,
        transitionOptions: null,
        type: 'text',
        value: null,
        variant: null,
        virtualScrollerOptions: null
    },
    css: {
        classes,
        styles
    }
});
