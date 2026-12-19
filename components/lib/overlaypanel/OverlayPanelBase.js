import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, context }) =>
        classNames('p-overlaypanel p-component', {
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    closeIcon: 'p-overlaypanel-close-icon',
    closeButton: 'p-overlaypanel-close p-link',
    content: 'p-overlaypanel-content',
    transition: 'p-overlaypanel'
};

const styles = `
@layer primereact {
    .mantle-overlaypanel {
        position: absolute;
        margin-top: 10px;
        /* Github #3122: Prevent animation flickering  */
        top: -9999px;
        left: -9999px;
    }
    
    .mantle-overlaypanel-flipped {
        margin-top: -10px;
        margin-bottom: 10px;
    }
    
    .mantle-overlaypanel-close {
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        position: absolute;
        inset-block-start: calc(-0.5 * var(--mantle-overlaypanel-close-button-size, 2rem));
        inset-inline-end: calc(-0.5 * var(--mantle-overlaypanel-close-button-size, 2rem));
    }
    
    /* Animation */
    .mantle-overlaypanel-enter {
        opacity: 0;
        transform: scaleY(0.8);
    }
    
    .mantle-overlaypanel-enter-active {
        opacity: 1;
        transform: scaleY(1);
        transition: transform .12s cubic-bezier(0, 0, 0.2, 1), opacity .12s cubic-bezier(0, 0, 0.2, 1);
    }
    
    .mantle-overlaypanel-enter-done {
        transform: none;
    }
    
    .mantle-overlaypanel-exit {
        opacity: 1;
    }
    
    .mantle-overlaypanel-exit-active {
        opacity: 0;
        transition: opacity .1s linear;
    }
    
    .mantle-overlaypanel:after, .mantle-overlaypanel:before {
        bottom: 100%;
        left: calc(var(--overlayArrowLeft, 0) + 1.25rem);
        content: " ";
        height: 0;
        width: 0;
        position: absolute;
        pointer-events: none;
    }
    
    .mantle-overlaypanel:after {
        border-width: 8px;
        margin-left: -8px;
    }
    
    .mantle-overlaypanel:before {
        border-width: 10px;
        margin-left: -10px;
    }
    
    .mantle-overlaypanel-flipped:after, .mantle-overlaypanel-flipped:before {
        bottom: auto;
        top: 100%;
    }
    
    .mantle-overlaypanel.mantle-overlaypanel-flipped:after {
        border-bottom-color: transparent;
    }
    
    .mantle-overlaypanel.mantle-overlaypanel-flipped:before {
        border-bottom-color: transparent
    }
}
`;

export const OverlayPanelBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'OverlayPanel',
        id: null,
        dismissable: true,
        showCloseIcon: false,
        closeIcon: null,
        style: null,
        className: null,
        appendTo: null,
        breakpoints: null,
        ariaCloseLabel: null,
        transitionOptions: null,
        onShow: null,
        onHide: null,
        children: undefined,
        closeOnEscape: true
    },
    css: {
        classes,
        styles
    }
});
