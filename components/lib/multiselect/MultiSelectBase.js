import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { ObjectUtils, classNames } from '../utils/Utils';

const classes = {
    root: ({ props, context, focusedState, overlayVisibleState }) =>
        classNames('p-multiselect p-component p-inputwrapper', {
            'p-multiselect-chip': props.display === 'chip' && (props.maxSelectedLabels == null ? true : props.value?.length <= props.maxSelectedLabels),
            'p-disabled': props.disabled,
            'p-invalid': props.invalid,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled',
            'p-multiselect-clearable': props.showClear && !props.disabled,
            'p-focus': focusedState,
            'p-inputwrapper-filled': ObjectUtils.isNotEmpty(props.value),
            'p-inputwrapper-focus': focusedState || overlayVisibleState
        }),
    label: ({ props, empty }) =>
        classNames('p-multiselect-label', {
            'p-placeholder': empty && props.placeholder,
            'p-multiselect-label-empty': empty && !props.placeholder && !props.selectedItemTemplate,
            'p-multiselect-items-label': !empty && props.display !== 'chip' && props.value?.length > props.maxSelectedLabels
        }),
    panel: ({ panelProps: props, context, allowOptionSelect }) =>
        classNames('p-multiselect-panel p-component', {
            'p-multiselect-inline': props.inline,
            'p-multiselect-flex': props.flex,
            'p-multiselect-limited': !allowOptionSelect,
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    list: ({ virtualScrollerOptions }) => (virtualScrollerOptions ? 'p-multiselect-items p-component' : 'p-multiselect-items p-component'),
    labelContainer: 'p-multiselect-label-container',
    triggerIcon: 'p-multiselect-trigger-icon p-c',
    trigger: 'p-multiselect-trigger',
    clearIcon: 'p-multiselect-clear-icon',
    tokenLabel: 'p-multiselect-token-label',
    token: 'p-multiselect-token',
    removeTokenIcon: 'p-multiselect-token-icon',
    wrapper: 'p-multiselect-items-wrapper',
    emptyMessage: 'p-multiselect-empty-message',
    itemGroup: 'p-multiselect-item-group',
    closeButton: 'p-multiselect-close p-link',
    header: 'p-multiselect-header',
    closeIcon: 'p-multiselect-close-icon',
    headerCheckboxContainer: 'p-multiselect-select-all',
    headerCheckboxIcon: 'p-multiselect-select-all p-checkbox-icon p-c',
    headerSelectAllLabel: 'p-multiselect-select-all-label',
    filterContainer: 'p-multiselect-filter-container',
    filterIcon: 'p-multiselect-filter-icon',
    item: ({ itemProps: props }) =>
        classNames('p-multiselect-item', {
            'p-highlight': props.selected,
            'p-disabled': props.disabled,
            'p-focus': props.focusedOptionIndex === props.index
        }),
    checkboxContainer: 'p-multiselect-checkbox',
    checkboxIcon: 'p-checkbox-icon p-c',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-multi-select {
        display: inline-flex;
        user-select: none;
        cursor: pointer;
    }
    
    .mantle-multi-select-trigger {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        cursor: pointer;
    }
    
    .mantle-multi-select-label-container {
        overflow: hidden;
        flex: 1 1 auto;
        cursor: pointer;
    }
    
    .mantle-multi-select-label  {
        display: block;
        white-space: nowrap;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .mantle-multi-select-label-empty {
        overflow: hidden;
        visibility: hidden;
    }
    
    .mantle-multi-select-token {
        cursor: default;
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
    }
    
    .mantle-multi-select-token-icon {
        cursor: pointer;
    }
    
    .mantle-multi-select .mantle-multi-select-panel {
        min-width: 100%;
    }
    
    .mantle-multi-select-inline.mantle-multi-select-panel {
        border: none;
        position: initial;
        background: none;
        box-shadow: none;
    }
    
    .mantle-multi-select-inline.mantle-multi-select-panel .mantle-multi-select-items {
        padding: 0;
    }
    
    .mantle-multi-select-flex.mantle-multi-select-panel .mantle-multi-select-items {
        display: flex;
        flex-wrap: wrap;
    }
    
    .mantle-multi-select-items-wrapper {
        overflow: auto;
    }
    
    .mantle-multi-select-items {
        margin: 0;
        padding: 0;
        list-style-type: none;
    }
    
    .mantle-multi-select-item {
        cursor: pointer;
        display: flex;
        align-items: center;
        font-weight: normal;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
        outline: none;
    }
    
    .mantle-multi-select-item > .mantle-multi-select-checkbox {
        flex-shrink: 0;
        margin-inline-end: var(--mantle-multiselect-option-gap, .5rem);
    }

    .mantle-multi-select-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    
    .mantle-multi-select-select-all-label {
        margin-left: 0.5rem;
    }
    
    .mantle-multi-select-filter-container {
        position: relative;
        flex: 1 1 auto;
    }
    
    .mantle-multi-select-filter-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
    }
    
    .mantle-multi-select-filter-container .mantle-inputtext {
        width: 100%;
    }
    
    .mantle-multi-select-close {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        position: relative;
        margin-left: auto;
    }
    
    .mantle-multi-select-clear-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
        right: 3rem;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-multi-select {
        display: flex;
    }
}
`;

const inlineStyles = {
    root: ({ props }) =>
        props.showClear &&
        !props.disabled && {
            position: 'relative'
        },
    itemGroup: ({ scrollerOptions }) => ({ height: scrollerOptions.props ? scrollerOptions.props.itemSize : undefined })
};

export const MultiSelectBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'MultiSelect',
        appendTo: null,
        ariaLabelledBy: null,
        checkboxIcon: null,
        className: null,
        clearIcon: null,
        closeIcon: null,
        dataKey: null,
        disabled: false,
        display: 'comma',
        dropdownIcon: null,
        emptyFilterMessage: null,
        emptyMessage: null,
        filter: false,
        filterBy: null,
        filterDelay: 300,
        filterInputAutoFocus: true,
        filterLocale: undefined,
        selectOnFocus: false,
        focusOnHover: true,
        autoOptionFocus: false,
        filterMatchMode: 'contains',
        filterPlaceholder: null,
        filterTemplate: null,
        fixedPlaceholder: false,
        flex: false,
        id: null,
        inline: false,
        inputId: null,
        inputRef: null,
        invalid: false,
        variant: null,
        itemCheckboxIcon: null,
        itemClassName: null,
        itemTemplate: null,
        loading: false,
        loadingIcon: null,
        maxSelectedLabels: null,
        name: null,
        onBlur: null,
        onChange: null,
        onClick: null,
        onFilter: null,
        onFocus: null,
        onHide: null,
        onRemove: null,
        onSelectAll: null,
        onShow: null,
        optionDisabled: null,
        optionGroupChildren: null,
        optionGroupLabel: null,
        optionGroupTemplate: null,
        optionLabel: null,
        optionValue: null,
        options: null,
        overlayVisible: false,
        panelClassName: null,
        panelFooterTemplate: null,
        panelHeaderTemplate: null,
        panelStyle: null,
        placeholder: null,
        removeIcon: null,
        resetFilterOnHide: false,
        scrollHeight: '200px',
        selectAll: false,
        selectAllLabel: null,
        selectedItemTemplate: null,
        selectedItemsLabel: undefined,
        selectionLimit: null,
        showClear: false,
        showSelectAll: true,
        style: null,
        tabIndex: 0,
        tooltip: null,
        tooltipOptions: null,
        transitionOptions: null,
        useOptionAsValue: false,
        value: null,
        virtualScrollerOptions: null,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
