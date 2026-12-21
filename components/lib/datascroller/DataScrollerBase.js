import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    header: 'p-datascroller-header',
    footer: 'p-datascroller-footer',
    content: 'p-datascroller-content',
    list: 'p-datascroller-list',
    root: ({ props }) =>
        classNames('p-datascroller p-component', {
            'p-datascroller-inline': props.inline
        })
};

const styles = `
@layer primereact {
    .mantle-datascroller .mantle-datascroller-header {
        text-align: center;
        padding: .5em .75em;
        border-bottom: 0 none;
    }
    
    .mantle-datascroller .mantle-datascroller-footer {
        text-align: center;
        padding: .25em .625em;
        border-top: 0px none;
    }
    
    .mantle-datascroller .mantle-datascroller-content {
        padding: .25em .625em;
    }
    
    .mantle-datascroller-inline .mantle-datascroller-content {
        overflow: auto;
    }
    
    .mantle-datascroller .mantle-datascroller-list {
        list-style-type: none; 
        margin: 0;
        padding: 0;
    }
}
`;

const inlineStyles = {
    content: ({ props }) => ({
        maxHeight: props.scrollHeight
    })
};

export const DataScrollerBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'DataScroller',
        id: null,
        value: null,
        rows: 0,
        inline: false,
        scrollHeight: null,
        loader: false,
        buffer: 0.9,
        style: null,
        className: null,
        onLazyLoad: null,
        emptyMessage: null,
        itemTemplate: null,
        header: null,
        footer: null,
        lazy: false,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
