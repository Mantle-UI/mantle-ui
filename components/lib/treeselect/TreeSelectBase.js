import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, focusedState, context, overlayVisibleState, isValueEmpty }) =>
        classNames('p-treeselect p-component p-inputwrapper', {
            'p-treeselect-chip': props.display === 'chip',
            'p-treeselect-clearable': props.showClear && !props.disabled,
            'p-disabled': props.disabled,
            'p-invalid': props.invalid,
            'p-focus': focusedState,
            'p-variant-filled': props.variant ? props.variant === 'filled' : context && context.inputStyle === 'filled',
            'p-inputwrapper-filled': !isValueEmpty,
            'p-inputwrapper-focus': focusedState || overlayVisibleState
        }),
    label: ({ props, isValueEmpty, getLabel }) =>
        classNames('p-treeselect-label', {
            'p-placeholder': getLabel() === props.placeholder,
            'p-treeselect-label-empty': !props.placeholder && isValueEmpty
        }),
    panel: ({ panelProps: props, context }) =>
        classNames('p-treeselect-panel p-component', props.panelClassName, {
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    labelContainer: 'p-treeselect-label-container',
    tokenLabel: 'p-treeselect-token-label',
    token: 'p-treeselect-token',
    trigger: 'p-treeselect-trigger',
    triggerIcon: 'p-treeselect-trigger-icon p-clickable',
    emptyMessage: 'p-treeselect-empty-message',
    filterContainer: 'p-treeselect-filter-container',
    filter: 'p-treeselect-filter p-inputtext p-component',
    filterIcon: 'p-treeselect-filter-icon',
    closeIcon: 'p-treeselect-close-icon',
    clearIcon: 'p-treeselect-clear-icon p-clickable',
    closeButton: 'p-treeselect-close p-link',
    header: 'p-treeselect-header',
    wrapper: 'p-treeselect-items-wrapper',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-treeselect {
        display: inline-flex;
        cursor: pointer;
        position: relative;
        user-select: none;
    }

    .mantle-treeselect-trigger {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .mantle-treeselect-label-container {
        overflow: hidden;
        flex: 1 1 auto;
        cursor: pointer;
    }

    .mantle-treeselect-label  {
        display: block;
        white-space: nowrap;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .mantle-treeselect-label-empty {
        overflow: hidden;
        visibility: hidden;
    }

    .mantle-treeselect-token {
        cursor: default;
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
    }

    .mantle-treeselect .mantle-treeselect-panel {
        min-width: 100%;
    }

    .mantle-treeselect-items-wrapper {
        overflow: auto;
    }

    .mantle-treeselect-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .mantle-treeselect-filter-container {
        position: relative;
        flex: 1 1 auto;
    }

    .mantle-treeselect-filter-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
    }

    .mantle-treeselect-filter-container .mantle-inputtext {
        width: 100%;
    }

    .mantle-treeselect-close {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        position: relative;
        margin-left: auto;
    }

    .mantle-treeselect-clear-icon {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
    }

    :is(.mantle-fluid,.p-fluid) .mantle-treeselect {
        display: flex;
}
}
`;

export const TreeSelectBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'TreeSelect',
        appendTo: null,
        ariaLabel: null,
        ariaLabelledBy: null,
        className: null,
        closeIcon: null,
        clearIcon: null,
        disabled: false,
        display: 'comma',
        dropdownIcon: null,
        emptyMessage: null,
        expandedKeys: null,
        filter: false,
        filterBy: 'label',
        filterDelay: 300,
        filterIcon: null,
        filterInputAutoFocus: true,
        filterLocale: undefined,
        filterMode: 'lenient',
        filterPlaceholder: null,
        filterTemplate: null,
        filterValue: null,
        inputId: null,
        inputRef: null,
        invalid: false,
        variant: null,
        metaKeySelection: false,
        name: null,
        nodeTemplate: null,
        onChange: null,
        onFocus: null,
        onBlur: null,
        onFilterValueChange: null,
        onHide: null,
        onNodeClick: null,
        onNodeCollapse: null,
        onNodeDoubleClick: null,
        onNodeExpand: null,
        onNodeSelect: null,
        onNodeUnselect: null,
        onShow: null,
        options: null,
        panelClassName: null,
        panelFooterTemplate: null,
        panelHeaderTemplate: null,
        panelStyle: null,
        placeholder: null,
        resetFilterOnHide: false,
        scrollHeight: '400px',
        selectionMode: 'single',
        showClear: false,
        style: null,
        tabIndex: null,
        togglerTemplate: null,
        transitionOptions: null,
        value: null,
        valueTemplate: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
