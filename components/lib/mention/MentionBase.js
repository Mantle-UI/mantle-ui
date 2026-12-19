import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    item: ({ isSelected }) =>
        classNames('p-mention-item', {
            'p-highlight': isSelected
        }),
    items: 'p-mention-items',
    panel: ({ props }) => classNames('p-mention-panel p-component', props.panelClassName),
    input: ({ props }) => classNames('p-mention-input', props.inputClassName),
    root: ({ props, isFilled, focusedState }) =>
        classNames('p-mention p-component p-inputwrapper', {
            'p-inputwrapper-filled': isFilled,
            'p-inputwrapper-focus': focusedState
        }),
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-mention {
        display: inline-flex;
        position: relative;
    }
    
    .mantle-autocomplete-loader {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
    }
    
    .mantle-mention .mantle-mention-panel {
        min-width: 100%;
    }
    
    .mantle-mention-panel {
        position: absolute;
        top: 0;
        left: 0;
        overflow: auto;
    }
    
    .mantle-mention-items {
        margin: 0;
        padding: 0;
        list-style-type: none;
    }
    
    .mantle-mention-item {
        cursor: pointer;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
    }
    
    :is(.mantle-fluid,.p-fluid) .mantle-mention {
        display: flex;
    }
}
`;

export const MentionBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Mention',
        autoHighlight: true,
        autoResize: false,
        className: null,
        delay: 0,
        field: null,
        footerTemplate: null,
        headerTemplate: null,
        id: null,
        inputClassName: null,
        inputId: null,
        inputRef: null,
        inputStyle: null,
        itemTemplate: null,
        onBlur: null,
        onChange: null,
        onFocus: null,
        onHide: null,
        onInput: null,
        onSearch: null,
        onSelect: null,
        onShow: null,
        panelClassName: null,
        panelStyle: null,
        scrollHeight: '200px',
        style: null,
        suggestions: null,
        transitionOptions: null,
        trigger: '@',
        variant: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
