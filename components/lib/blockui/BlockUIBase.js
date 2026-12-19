import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: 'p-blockui-container',
    mask: ({ props }) =>
        classNames('p-blockui p-component-overlay p-component-overlay-enter', {
            'p-blockui-document': props.fullScreen
        })
};

const styles = `
@layer primereact {
    .mantle-blockui-container {
        position: relative;
    }
    
    .mantle-blockui {
        opacity: 1;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .mantle-blockui.mantle-component-overlay {
        position: absolute;
    }
    
    .mantle-blockui-document.mantle-component-overlay {
        position: fixed;
    }
}
`;

export const BlockUIBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'BlockUI',
        autoZIndex: true,
        baseZIndex: 0,
        blocked: false,
        className: null,
        containerClassName: null,
        containerStyle: null,
        fullScreen: false,
        id: null,
        onBlocked: null,
        onUnblocked: null,
        style: null,
        template: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
