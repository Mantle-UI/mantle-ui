import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    button: 'p-image-preview-indicator',
    mask: 'p-image-mask p-component-overlay p-component-overlay-enter',
    toolbar: 'p-image-toolbar',
    downloadButton: 'p-image-action p-link',
    rotateRightButton: 'p-image-action p-link',
    rotateLeftButton: 'p-image-action p-link',
    zoomOutButton: 'p-image-action p-link',
    zoomInButton: 'p-image-action p-link',
    closeButton: 'p-image-action p-link',
    preview: 'p-image-preview',
    icon: 'p-image-preview-icon',
    root: ({ props }) =>
        classNames('p-image p-component', {
            'p-image-preview-container': props.preview
        }),
    transition: 'p-image-preview'
};

const styles = `
@layer primereact {
    .mantle-image-mask {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .mantle-image-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave) {
        animation: p-image-mask-fade-in var(--p-image-mask-motion-duration, var(--mantle-image-mask-transition-duration, 150ms)) both;
    }

    .mantle-image-mask.mantle-component-overlay-leave {
        animation: p-image-mask-fade-out var(--p-image-mask-motion-duration, var(--mantle-image-mask-transition-duration, 150ms)) both;
    }

    @keyframes p-image-mask-fade-in {
        from { background-color: transparent; }
        to { background-color: var(--p-image-mask-background, var(--mantle-image-mask-background, var(--maskbg, rgba(0, 0, 0, 0.9)))); }
    }

    @keyframes p-image-mask-fade-out {
        from { background-color: var(--p-image-mask-background, var(--mantle-image-mask-background, var(--maskbg, rgba(0, 0, 0, 0.9)))); }
        to { background-color: transparent; }
    }

    .mantle-image-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave) > .mantle-image-toolbar {
        animation: p-image-toolbar-fade-in var(--p-image-mask-motion-duration, var(--mantle-image-mask-transition-duration, 150ms)) both;
    }

    .mantle-image-mask.mantle-component-overlay-leave > .mantle-image-toolbar {
        animation: p-image-toolbar-fade-out var(--p-image-mask-motion-duration, var(--mantle-image-mask-transition-duration, 150ms)) both;
        pointer-events: none;
    }

    @keyframes p-image-toolbar-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes p-image-toolbar-fade-out {
        from { opacity: 1; }
        to { opacity: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
        .mantle-image-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave),
        .mantle-image-mask.mantle-component-overlay-leave,
        .mantle-image-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave) > .mantle-image-toolbar,
        .mantle-image-mask.mantle-component-overlay-leave > .mantle-image-toolbar {
            animation: none;
        }
    }

    .mantle-image-preview-container {
        position: relative;
        display: inline-block;
        line-height: 0;
    }
    
    .mantle-image-preview-indicator {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity .3s;
        border: none;
        padding: 0;
    }
    
    .mantle-image-preview-icon {
        font-size: 1.5rem;
    }
    
    .mantle-image-preview-container:hover > .mantle-image-preview-indicator {
        opacity: 1;
        cursor: pointer;
    }
    
    .mantle-image-preview-container > img {
        cursor: pointer;
    }
    
    .mantle-image-toolbar {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        z-index: 1;
    }
    
    .mantle-image-action.mantle-link {
        display: flex;
        justify-content: center;
        align-items: center;
    }
    
    .mantle-image-preview {
        transition: transform .15s;
        max-width: 100vw;
        max-height: 100vh;
        width: 100%;
        height: 100%;
    }
    
    .mantle-image-preview-enter {
        opacity: 0;
        transform: scale(0.7);
    }
    
    .mantle-image-preview-enter-active {
        opacity: 1;
        transform: scale(1);
        transition: all 150ms cubic-bezier(0, 0, 0.2, 1);
    }
    
    .mantle-image-preview-enter-done {
        transform: none;
    }
    
    .mantle-image-preview-exit {
        opacity: 1;
    }
    
    .mantle-image-preview-exit-active {
        opacity: 0;
        transform: scale(0.7);
        transition: all 150ms cubic-bezier(0.4, 0.0, 0.2, 1);
    }
}
`;

const inlineStyles = {
    preview: ({ rotateState, scaleState }) => ({
        transform: 'rotate(' + rotateState + 'deg) scale(' + scaleState + ')'
    })
};

export const ImageBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Image',
        alt: null,
        className: null,
        closeIcon: null,
        crossOrigin: null,
        decoding: null,
        downloadIcon: null,
        downloadable: false,
        height: null,
        imageClassName: null,
        imageStyle: null,
        indicatorIcon: null,
        loading: null,
        onError: null,
        onHide: null,
        onShow: null,
        preview: false,
        referrerPolicy: null,
        rotateLeftIcon: null,
        rotateRightIcon: null,
        src: null,
        template: null,
        useMap: null,
        width: null,
        zoomInIcon: null,
        zoomOutIcon: null,
        zoomSrc: null,
        children: undefined,
        closeOnEscape: true
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
