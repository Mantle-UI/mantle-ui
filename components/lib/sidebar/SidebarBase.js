import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    closeButton: 'p-sidebar-close p-sidebar-icon p-link',
    closeIcon: 'p-sidebar-close-icon',
    mask: ({ props, maskVisibleState }) => {
        const positions = ['left', 'right', 'top', 'bottom'];
        const pos = positions.find((item) => item === props.position);

        return classNames(
            'p-sidebar-mask',
            pos && !props.fullScreen ? `p-sidebar-${pos}` : '',
            {
                'p-component-overlay p-component-overlay-enter': props.modal,
                'p-sidebar-mask-scrollblocker': props.blockScroll,
                'p-sidebar-visible': maskVisibleState,
                'p-sidebar-full': props.fullScreen
            },
            props.maskClassName
        );
    },
    header: ({ props }) =>
        classNames('p-sidebar-header', {
            'p-sidebar-custom-header': props.header
        }),
    content: 'p-sidebar-content',
    icons: 'p-sidebar-icons',
    root: ({ props, context }) =>
        classNames('p-sidebar p-component', {
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    transition: 'p-sidebar'
};

const styles = `
@layer primereact {
    .mantle-sidebar-mask {
        display: none;
        justify-content: center;
        align-items: center;
        pointer-events: none;
        background-color: transparent;
        transition-property: background-color;
    }
    
    .mantle-sidebar-visible {
        display: flex;
    }
    
    .mantle-sidebar-mask.mantle-component-overlay {
        pointer-events: auto;
    }
    
    .mantle-sidebar {
        display: flex;
        flex-direction: column;
        pointer-events: auto;
        transform: translate3d(0px, 0px, 0px);
        position: relative;
    }
    
    .mantle-sidebar-content {
        overflow-y: auto;
        flex-grow: 1;
    }
    
    .mantle-sidebar-header {
        display: flex;
        align-items: center;
        justify-content: flex-end;
    }
    
    .mantle-sidebar-custom-header {
        justify-content: space-between;
    }
    
    .mantle-sidebar-icons {
        display: flex;
        align-items: center;
        flex-shrink: 0;
    }
    
    .mantle-sidebar-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
    }
    
    .mantle-sidebar-full .mantle-sidebar {
        transition: none;
        transform: none;
        width: 100vw;
        height: 100vh;
        max-height: 100%;
        top: 0px;
        left: 0px;
    }
    
    /* Animation */
    /* Top, Bottom, Left and Right */
    .mantle-sidebar-top .mantle-sidebar-enter,
    .mantle-sidebar-top .mantle-sidebar-exit-active {
        transform: translate3d(0px, -100%, 0px);
    }
    
    .mantle-sidebar-bottom .mantle-sidebar-enter,
    .mantle-sidebar-bottom .mantle-sidebar-exit-active {
        transform: translate3d(0px, 100%, 0px);
    }
    
    .mantle-sidebar-left .mantle-sidebar-enter,
    .mantle-sidebar-left .mantle-sidebar-exit-active {
        transform: translate3d(-100%, 0px, 0px);
    }
    
    .mantle-sidebar-right .mantle-sidebar-enter,
    .mantle-sidebar-right .mantle-sidebar-exit-active {
        transform: translate3d(100%, 0px, 0px);
    }
    
    .mantle-sidebar-top .mantle-sidebar-enter-active,
    .mantle-sidebar-bottom .mantle-sidebar-enter-active,
    .mantle-sidebar-left .mantle-sidebar-enter-active,
    .mantle-sidebar-right .mantle-sidebar-enter-active {
        transform: translate3d(0px, 0px, 0px);
        transition: all 0.3s;
    }
    
    .mantle-sidebar-top .mantle-sidebar-enter-done,
    .mantle-sidebar-bottom .mantle-sidebar-enter-done,
    .mantle-sidebar-left .mantle-sidebar-enter-done,
    .mantle-sidebar-right .mantle-sidebar-enter-done {
        transform: none;
    }
    
    .mantle-sidebar-top .mantle-sidebar-exit-active,
    .mantle-sidebar-bottom .mantle-sidebar-exit-active,
    .mantle-sidebar-left .mantle-sidebar-exit-active,
    .mantle-sidebar-right .mantle-sidebar-exit-active {
        transition: all 0.3s;
    }
    
    /* Full */
    .mantle-sidebar-full .mantle-sidebar-enter {
        opacity: 0;
        transform: scale(0.5);
    }
    
    .mantle-sidebar-full .mantle-sidebar-enter-active {
        opacity: 1;
        transform: scale(1);
        transition: all 0.15s cubic-bezier(0, 0, 0.2, 1);
    }
    
    .mantle-sidebar-full .mantle-sidebar-enter-done {
        transform: none;
    }
    
    .mantle-sidebar-full .mantle-sidebar-exit-active {
        opacity: 0;
        transform: scale(0.5);
        transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    /* Size */
    .mantle-sidebar-left .mantle-sidebar {
        width: 20rem;
        height: 100%;
    }
    
    .mantle-sidebar-right .mantle-sidebar {
        width: 20rem;
        height: 100%;
    }
    
    .mantle-sidebar-top .mantle-sidebar {
        height: 10rem;
        width: 100%;
    }
    
    .mantle-sidebar-bottom .mantle-sidebar {
        height: 10rem;
        width: 100%;
    }
    
    .mantle-sidebar-left .mantle-sidebar-sm,
    .mantle-sidebar-right .mantle-sidebar-sm {
        width: 20rem;
    }
    
    .mantle-sidebar-left .mantle-sidebar-md,
    .mantle-sidebar-right .mantle-sidebar-md {
        width: 40rem;
    }
    
    .mantle-sidebar-left .mantle-sidebar-lg,
    .mantle-sidebar-right .mantle-sidebar-lg {
        width: 60rem;
    }
    
    .mantle-sidebar-top .mantle-sidebar-sm,
    .mantle-sidebar-bottom .mantle-sidebar-sm {
        height: 10rem;
    }
    
    .mantle-sidebar-top .mantle-sidebar-md,
    .mantle-sidebar-bottom .mantle-sidebar-md {
        height: 20rem;
    }
    
    .mantle-sidebar-top .mantle-sidebar-lg,
    .mantle-sidebar-bottom .mantle-sidebar-lg {
        height: 30rem;
    }
    
    .mantle-sidebar-left .mantle-sidebar-view,
    .mantle-sidebar-right .mantle-sidebar-view,
    .mantle-sidebar-top .mantle-sidebar-view,
    .mantle-sidebar-bottom .mantle-sidebar-view {
        width: 100%;
        height: 100%;
    }
    
    .mantle-sidebar-left .mantle-sidebar-content,
    .mantle-sidebar-right .mantle-sidebar-content,
    .mantle-sidebar-top .mantle-sidebar-content,
    .mantle-sidebar-bottom .mantle-sidebar-content {
        width: 100%;
        height: 100%;
    }
    
    @media screen and (max-width: 64em) {
        .mantle-sidebar-left .mantle-sidebar-lg,
        .mantle-sidebar-left .mantle-sidebar-md,
        .mantle-sidebar-right .mantle-sidebar-lg,
        .mantle-sidebar-right .mantle-sidebar-md {
            width: 20rem;
        }
    }        
}
`;

const inlineStyles = {
    mask: ({ props }) => ({
        position: 'fixed',
        height: '100%',
        width: '100%',
        left: 0,
        top: 0,
        display: 'flex',
        justifyContent: props.position === 'left' ? 'flex-start' : props.position === 'right' ? 'flex-end' : 'center',
        alignItems: props.position === 'top' ? 'flex-start' : props.position === 'bottom' ? 'flex-end' : 'center'
    })
};

export const SidebarBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Sidebar',
        appendTo: null,
        ariaCloseLabel: null,
        baseZIndex: 0,
        blockScroll: false,
        children: undefined,
        className: null,
        closeIcon: null,
        closeOnEscape: true,
        content: null,
        dismissable: true,
        fullScreen: false,
        header: null,
        icons: null,
        id: null,
        maskClassName: null,
        maskStyle: null,
        modal: true,
        onHide: null,
        onShow: null,
        position: 'left',
        showCloseIcon: true,
        style: null,
        transitionOptions: null,
        visible: false
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
