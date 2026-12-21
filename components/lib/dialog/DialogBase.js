import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    detachButton: 'p-dialog-header-icon p-dialog-header-detach p-link',
    closeButtonIcon: 'p-dialog-header-close-icon',
    closeButton: 'p-dialog-header-icon p-dialog-header-close p-link',
    maximizableIcon: 'p-dialog-header-maximize-icon',
    maximizableButton: 'p-dialog-header-icon p-dialog-header-maximize p-link',
    minimizableIcon: 'p-dialog-header-minimize-icon',
    minimizableButton: 'p-dialog-header-icon p-dialog-header-minimize p-link',
    header: ({ props }) => classNames('p-dialog-header', props.headerClassName),
    headerTitle: 'p-dialog-title',
    headerIcons: 'p-dialog-header-icons',
    content: ({ props }) => classNames('p-dialog-content', props.contentClassName),
    footer: ({ props }) => classNames('p-dialog-footer', props.footerClassName),
    mask: ({ props, minimized, maskVisibleState }) => {
        const positions = ['center', 'left', 'right', 'top', 'top-left', 'top-right', 'bottom', 'bottom-left', 'bottom-right'];
        const pos = positions.find((item) => item === props.position || item.replace('-', '') === props.position);

        return classNames(
            'p-dialog-mask',
            pos ? `p-dialog-${pos}` : '',
            {
                'p-component-overlay p-component-overlay-enter': props.modal && !minimized,
                'p-dialog-visible': maskVisibleState,
                'p-dialog-draggable': props.draggable,
                'p-dialog-resizable': props.resizable
            },
            props.maskClassName
        );
    },
    root: ({ props, maximized, minimized, context }) =>
        classNames('p-dialog p-component', {
            'p-dialog-rtl': props.rtl,
            'p-dialog-maximized': maximized && !minimized,
            'p-dialog-minimized': minimized,
            'p-dialog-default': !maximized,
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    transition: 'p-dialog'
};

const styles = `
@layer primereact {
    .mantle-dialog-mask {
        background-color: transparent;
        transition-property: background-color;
    }

    .mantle-dialog-visible {
        display: flex;
    }

    .mantle-dialog-mask.mantle-component-overlay {
        pointer-events: auto;
    }

    .mantle-dialog {
        display: flex;
        flex-direction: column;
        pointer-events: auto;
        max-height: 90%;
        transform: scale(1);
        position: relative;
    }

    .mantle-dialog-content {
        overflow-y: auto;
        flex-grow: 1;
    }

    .mantle-dialog-header {
        display: flex;
        align-items: center;
        flex-shrink: 0;
    }

    .mantle-dialog-footer {
        flex-shrink: 0;
    }

    .mantle-dialog .mantle-dialog-header-icons {
        display: flex;
        align-items: center;
        align-self: flex-start;
        flex-shrink: 0;
    }

    .mantle-dialog .mantle-dialog-header-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
    }

    .mantle-dialog .mantle-dialog-title {
        flex-grow: 1;
    }

    /* Fluid */
    :is(.mantle-fluid,.p-fluid) .mantle-dialog-footer .mantle-button {
        width: auto;
    }

    /* Animation */
    /* Center */
    .mantle-dialog-enter {
        opacity: 0;
        transform: scale(0.7);
    }

    .mantle-dialog-enter-active {
        opacity: 1;
        transform: scale(1);
        transition: all 150ms cubic-bezier(0, 0, 0.2, 1);
    }

    .mantle-dialog-enter-done {
        transform: none;
    }

    .mantle-dialog-exit-active {
        opacity: 0;
        transform: scale(0.7);
        transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Top, Bottom, Left, Right, Top* and Bottom* */
    .mantle-dialog-top .mantle-dialog,
    .mantle-dialog-bottom .mantle-dialog,
    .mantle-dialog-left .mantle-dialog,
    .mantle-dialog-right .mantle-dialog,
    .mantle-dialog-top-left .mantle-dialog,
    .mantle-dialog-top-right .mantle-dialog,
    .mantle-dialog-bottom-left .mantle-dialog,
    .mantle-dialog-bottom-right .mantle-dialog {
        margin: 0.75em;
    }

    .mantle-dialog-top .mantle-dialog-enter,
    .mantle-dialog-top .mantle-dialog-exit-active {
        transform: translate3d(0px, -100%, 0px);
    }

    .mantle-dialog-bottom .mantle-dialog-enter,
    .mantle-dialog-bottom .mantle-dialog-exit-active {
        transform: translate3d(0px, 100%, 0px);
    }

    .mantle-dialog-left .mantle-dialog-enter,
    .mantle-dialog-left .mantle-dialog-exit-active,
    .mantle-dialog-top-left .mantle-dialog-enter,
    .mantle-dialog-top-left .mantle-dialog-exit-active,
    .mantle-dialog-bottom-left .mantle-dialog-enter,
    .mantle-dialog-bottom-left .mantle-dialog-exit-active {
        transform: translate3d(-100%, 0px, 0px);
    }

    .mantle-dialog-right .mantle-dialog-enter,
    .mantle-dialog-right .mantle-dialog-exit-active,
    .mantle-dialog-top-right .mantle-dialog-enter,
    .mantle-dialog-top-right .mantle-dialog-exit-active,
    .mantle-dialog-bottom-right .mantle-dialog-enter,
    .mantle-dialog-bottom-right .mantle-dialog-exit-active {
        transform: translate3d(100%, 0px, 0px);
    }

    .mantle-dialog-top .mantle-dialog-enter-active,
    .mantle-dialog-bottom .mantle-dialog-enter-active,
    .mantle-dialog-left .mantle-dialog-enter-active,
    .mantle-dialog-top-left .mantle-dialog-enter-active,
    .mantle-dialog-bottom-left .mantle-dialog-enter-active,
    .mantle-dialog-right .mantle-dialog-enter-active,
    .mantle-dialog-top-right .mantle-dialog-enter-active,
    .mantle-dialog-bottom-right .mantle-dialog-enter-active {
        transform: translate3d(0px, 0px, 0px);
        transition: all 0.3s ease-out;
    }

    .mantle-dialog-top .mantle-dialog-exit-active,
    .mantle-dialog-bottom .mantle-dialog-exit-active,
    .mantle-dialog-left .mantle-dialog-exit-active,
    .mantle-dialog-top-left .mantle-dialog-exit-active,
    .mantle-dialog-bottom-left .mantle-dialog-exit-active,
    .mantle-dialog-right .mantle-dialog-exit-active,
    .mantle-dialog-top-right .mantle-dialog-exit-active,
    .mantle-dialog-bottom-right .mantle-dialog-exit-active {
        transition: all 0.3s ease-out;
    }

    /* Maximize */
    .mantle-dialog-maximized {
        transition: none;
        transform: none;
        margin: 0;
        width: 100vw !important;
        height: 100vh !important;
        max-height: 100%;
        top: 0px !important;
        left: 0px !important;
    }

    .mantle-dialog-maximized .mantle-dialog-content {
        flex-grow: 1;
    }

    /* Minimize */
    .mantle-dialog-minimized {
        width: min(20rem, calc(100vw - 1.5rem)) !important;
        min-width: 0 !important;
        max-width: calc(100vw - 1.5rem);
        height: auto !important;
        max-height: none;
    }

    .mantle-dialog-minimized .mantle-dialog-header {
        padding: 0.5rem 0.75rem !important;
    }

    .mantle-dialog-minimized .mantle-dialog-title {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .mantle-dialog-minimized .mantle-dialog-content,
    .mantle-dialog-minimized .mantle-dialog-footer,
    .mantle-dialog-minimized .mantle-resizable-handle {
        display: none;
    }

    .mantle-confirm-dialog .mantle-dialog-content {
        display: flex;
        align-items: center;
    }

    /* Resizable */
    .mantle-dialog .mantle-resizable-handle {
        position: absolute;
        font-size: 0.1px;
        display: block;
        cursor: se-resize;
        width: 12px;
        height: 12px;
        right: 1px;
        bottom: 1px;
    }

    .mantle-dialog-draggable .mantle-dialog-header {
        cursor: move;
    }
}
`;

const inlineStyles = {
    mask: ({ props, minimized }) => ({
        position: 'fixed',
        height: '100%',
        width: '100%',
        left: 0,
        top: 0,
        display: 'flex',
        justifyContent:
            props.position === 'left' || props.position === 'top-left' || props.position === 'bottom-left' ? 'flex-start' : props.position === 'right' || props.position === 'top-right' || props.position === 'bottom-right' ? 'flex-end' : 'center',
        alignItems:
            props.position === 'top' || props.position === 'top-left' || props.position === 'top-right' ? 'flex-start' : props.position === 'bottom' || props.position === 'bottom-left' || props.position === 'bottom-right' ? 'flex-end' : 'center',
        pointerEvents: (!props.modal || minimized) && 'none',
        ...props.maskStyle
    })
};

export const DialogBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Dialog',
        __parentMetadata: null,
        appendTo: null,
        ariaCloseIconLabel: null,
        ariaAttachIconLabel: null,
        ariaDetachIconLabel: null,
        attachIcon: null,
        ariaMinimizeIconLabel: null,
        ariaRestoreIconLabel: null,
        baseZIndex: 0,
        blockScroll: false,
        breakpoints: null,
        className: null,
        closable: true,
        closeIcon: null,
        closeOnEscape: true,
        content: null,
        contentClassName: null,
        contentStyle: null,
        detachIcon: null,
        detachable: false,
        detached: undefined,
        detachWindowFeatures: 'popup,width=800,height=650',
        detachedTitle: null,
        dismissableMask: false,
        draggable: true,
        focusOnShow: true,
        footer: null,
        footerClassName: null,
        header: null,
        headerClassName: null,
        headerStyle: null,
        icons: null,
        id: null,
        keepInViewport: true,
        maskClassName: null,
        maskStyle: null,
        maximizable: false,
        maximizeIcon: null,
        maximized: false,
        minX: 0,
        minY: 0,
        minimizeIcon: null,
        minimizable: false,
        minimizableIcon: null,
        minimized: false,
        modal: true,
        onClick: null,
        onDrag: null,
        onDragEnd: null,
        onDragStart: null,
        onAttach: null,
        onDetach: null,
        onDetachedChange: null,
        onHide: null,
        onMaskClick: null,
        onMaximize: null,
        onMinimize: null,
        onResize: null,
        onResizeEnd: null,
        onResizeStart: null,
        onShow: null,
        position: 'center',
        resizable: true,
        restoreIcon: null,
        rtl: false,
        showHeader: true,
        showCloseIcon: true,
        style: null,
        transitionOptions: null,
        themeOrigin: null,
        visible: false,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
