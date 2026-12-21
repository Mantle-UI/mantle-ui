import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames, ObjectUtils } from '../utils/Utils';

const classes = {
    root: ({ props, focusedState, overlayVisibleState, context }) =>
        classNames('p-dropdown p-component p-inputwrapper', {
            'p-disabled': props.disabled,
            'p-invalid': props.invalid,
            'p-focus': focusedState,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled',
            'p-dropdown-clearable': props.showClear && !props.disabled,
            'p-inputwrapper-filled': ObjectUtils.isNotEmpty(props.value),
            'p-inputwrapper-focus': focusedState || overlayVisibleState
        }),
    input: ({ props, label }) =>
        props.editable
            ? 'p-dropdown-label p-inputtext'
            : classNames('p-dropdown-label p-inputtext', {
                  'p-placeholder': label === null && props.placeholder,
                  'p-dropdown-label-empty': label === null && !props.placeholder
              }),
    trigger: 'p-dropdown-trigger',
    emptyMessage: 'p-dropdown-empty-message',
    itemGroup: ({ optionGroupLabel }) =>
        classNames('p-dropdown-item-group', {
            'p-dropdown-item-empty': !optionGroupLabel || optionGroupLabel.length === 0
        }),
    itemGroupLabel: 'p-dropdown-item-group-label',
    dropdownIcon: 'p-dropdown-trigger-icon p-clickable',
    loadingIcon: 'p-dropdown-trigger-icon p-clickable',
    clearIcon: 'p-dropdown-clear-icon p-clickable',
    filterIcon: 'p-dropdown-filter-icon',
    filterClearIcon: 'p-dropdown-filter-clear-icon',
    filterContainer: ({ clearIcon }) => classNames('p-dropdown-filter-container', { 'p-dropdown-clearable-filter': !!clearIcon }),
    filterInput: ({ props, context }) =>
        classNames('p-dropdown-filter p-inputtext p-component', {
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled'
        }),
    list: ({ virtualScrollerOptions }) => (virtualScrollerOptions ? 'p-dropdown-items' : 'p-dropdown-items'),
    panel: ({ context }) =>
        classNames('p-dropdown-panel p-component', {
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    item: ({ selected, disabled, label, index, focusedOptionIndex, highlightOnSelect }) =>
        classNames('p-dropdown-item', {
            'p-highlight': selected && highlightOnSelect,
            'p-disabled': disabled,
            'p-focus': index === focusedOptionIndex,
            'p-dropdown-item-empty': !label || label.length === 0
        }),
    itemLabel: 'p-dropdown-item-label',
    checkIcon: 'p-dropdown-check-icon',
    blankIcon: 'p-dropdown-blank-icon',
    wrapper: 'p-dropdown-items-wrapper',
    header: 'p-dropdown-header',
    footer: 'p-dropdown-footer',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-dropdown {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
    }
    
    .mantle-dropdown-trigger {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }
    
    .mantle-dropdown-label {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        flex: 1 1 auto;
        width: 1%;
        text-overflow: ellipsis;
        cursor: pointer;
    }
    
    .mantle-dropdown-label-empty {
        overflow: hidden;
        visibility: hidden;
    }
    
    input.mantle-dropdown-label  {
        cursor: default;
    }
    
    .mantle-dropdown .mantle-dropdown-panel {
        min-width: 100%;
    }
    
    .mantle-dropdown-panel {
        position: absolute;
        top: 0;
        left: 0;
    }
    
    .mantle-dropdown-items-wrapper {
        overflow: auto;
    }
    
    .mantle-dropdown-item {
        cursor: pointer;
        font-weight: normal;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
    }
    
    .mantle-dropdown-items {
        margin: 0;
        padding: 0;
        list-style-type: none;
    }
    
    .mantle-dropdown-filter {
        width: 100%;
    }
    
    .mantle-dropdown-filter-container {
        position: relative;
    }
    
    .mantle-dropdown-clear-icon,
    .mantle-dropdown-filter-icon,
    .mantle-dropdown-filter-clear-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
        right: 2rem;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-dropdown {
        display: flex;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-dropdown .mantle-dropdown-label {
        width: 1%;
    }
}
`;

const inlineStyles = {
    wrapper: ({ props }) => ({ maxHeight: props.scrollHeight || 'auto' }),
    panel: ({ props }) => ({
        ...props.panelStyle
    })
};

export const DropdownBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Dropdown',
        __parentMetadata: null,
        appendTo: null,
        ariaLabel: null,
        ariaLabelledBy: null,
        autoFocus: false,
        autoOptionFocus: false,
        checkmark: false,
        children: undefined,
        className: null,
        clearIcon: null,
        collapseIcon: null,
        dataKey: null,
        disabled: false,
        dropdownIcon: null,
        editable: false,
        emptyFilterMessage: null,
        emptyMessage: null,
        filter: false,
        filterBy: null,
        filterClearIcon: null,
        filterDelay: 300,
        filterIcon: null,
        filterInputAutoFocus: false,
        filterLocale: undefined,
        filterMatchMode: 'contains',
        filterPlaceholder: null,
        filterTemplate: null,
        focusInputRef: null,
        focusOnHover: true,
        highlightOnSelect: true,
        id: null,
        inputId: null,
        inputRef: null,
        invalid: false,
        itemTemplate: null,
        loading: false,
        loadingIcon: null,
        maxLength: null,
        name: null,
        onBlur: null,
        onChange: null,
        onClick: null,
        onContextMenu: null,
        onFilter: null,
        onFocus: null,
        onHide: null,
        onMouseDown: null,
        onShow: null,
        optionDisabled: null,
        optionGroupChildren: 'items',
        optionGroupLabel: null,
        optionGroupTemplate: null,
        optionLabel: null,
        options: null,
        optionValue: null,
        panelClassName: null,
        panelFooterTemplate: null,
        panelStyle: null,
        placeholder: null,
        required: false,
        resetFilterOnHide: false,
        scrollHeight: '200px',
        selectOnFocus: false,
        showClear: false,
        showFilterClear: false,
        showOnFocus: false,
        style: null,
        tabIndex: null,
        tooltip: null,
        tooltipOptions: null,
        transitionOptions: null,
        useOptionAsValue: false,
        value: null,
        valueTemplate: null,
        variant: null,
        virtualScrollerOptions: null
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
