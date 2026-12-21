import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    header: 'p-galleria-header',
    footer: 'p-galleria-footer',
    closeIcon: 'p-galleria-close-icon',
    closeButton: 'p-galleria-close p-link',
    root: ({ props, context, thumbnailsPosClassName, indicatorPosClassName }) =>
        classNames(
            'p-galleria p-component',
            {
                'p-galleria-fullscreen': props.fullScreen,
                'p-galleria-indicator-onitem': props.showIndicatorsOnItem,
                'p-galleria-item-nav-onhover': props.showItemNavigatorsOnHover && !props.fullScreen,
                'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
                'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
            },
            thumbnailsPosClassName,
            indicatorPosClassName
        ),
    content: 'p-galleria-content',
    mask: ({ visibleState }) =>
        classNames('p-galleria-mask', {
            'p-galleria-visible': visibleState
        }),
    thumbnailItem: ({ subProps }) =>
        classNames('p-galleria-thumbnail-item', {
            'p-galleria-thumbnail-item-current': subProps.current,
            'p-galleria-thumbnail-item-active': subProps.active,
            'p-galleria-thumbnail-item-start': subProps.start,
            'p-galleria-thumbnail-item-end': subProps.end
        }),
    thumbnailItemContent: 'p-galleria-thumbnail-item-content',
    previousThumbnailIcon: 'p-galleria-thumbnail-prev-icon',
    previousThumbnailButton: ({ isDisabled }) =>
        classNames('p-galleria-thumbnail-prev p-link', {
            'p-disabled': isDisabled
        }),
    nextThumbnailIcon: 'p-galleria-thumbnail-next-icon',
    nextThumbnailButton: ({ isDisabled }) =>
        classNames('p-galleria-thumbnail-next p-link', {
            'p-disabled': isDisabled
        }),
    thumbnailContainer: 'p-galleria-thumbnail-container',
    thumbnailItemsContainer: 'p-galleria-thumbnail-items-container',
    thumbnailItems: 'p-galleria-thumbnail-items',
    thumbnailWrapper: 'p-galleria-thumbnail-wrapper',
    previousItemIcon: 'p-galleria-item-prev-icon',
    previousItemButton: ({ isDisabled }) =>
        classNames('p-galleria-item-prev p-galleria-item-nav p-link', {
            'p-disabled': isDisabled
        }),
    nextItemIcon: 'p-galleria-item-next-icon',
    nextItemButton: ({ isDisabled }) =>
        classNames('p-galleria-item-next p-galleria-item-nav p-link', {
            'p-disabled': isDisabled
        }),
    caption: 'p-galleria-caption',
    indicator: ({ isActive }) =>
        classNames('p-galleria-indicator', {
            'p-highlight': isActive
        }),
    indicators: 'p-galleria-indicators p-reset',
    itemWrapper: 'p-galleria-item-wrapper',
    itemContainer: 'p-galleria-item-container',
    item: 'p-galleria-item',
    transition: 'p-galleria'
};

const styles = `
@layer primereact {
    .mantle-galleria-content {
        display: flex;
        flex-direction: column;
    }
    
    .mantle-galleria-item-wrapper {
        display: flex;
        flex-direction: column;
        position: relative;
    }
    
    .mantle-galleria-item-container {
        position: relative;
        display: flex;
        height: 100%;
    }
    
    .mantle-galleria-item-nav {
        position: absolute;
        top: 50%;
        margin-top: -.5rem;
        display: inline-flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
    }
    
    .mantle-galleria-item-prev {
        left: 0;
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
    }
    
    .mantle-galleria-item-next {
        right: 0;
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
    }
    
    .mantle-galleria-item {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
        width: 100%;
    }
    
    .mantle-galleria-item-nav-onhover .mantle-galleria-item-nav {
        pointer-events: none;
        opacity: 0;
        transition: opacity .2s ease-in-out;
    }
    
    .mantle-galleria-item-nav-onhover .mantle-galleria-item-wrapper:hover .mantle-galleria-item-nav {
        pointer-events: all;
        opacity: 1;
    }
    
    .mantle-galleria-item-nav-onhover .mantle-galleria-item-wrapper:hover .mantle-galleria-item-nav.mantle-disabled {
        pointer-events: none;
    }
    
    .mantle-galleria-caption {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
    }
    
    /* Thumbnails */
    .mantle-galleria-thumbnail-wrapper {
        display: flex;
        flex-direction: column;
        overflow: auto;
        flex-shrink: 0;
    }
    
    .mantle-galleria-thumbnail-prev,
    .mantle-galleria-thumbnail-next {
        align-self: center;
        flex: 0 0 auto;
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        position: relative;
    }
    
    .mantle-galleria-thumbnail-prev span,
    .mantle-galleria-thumbnail-next span {
        display: flex;
        justify-content: center;
        align-items: center;
    }
    
    .mantle-galleria-thumbnail-container {
        display: flex;
        flex-direction: row;
    }
    
    .mantle-galleria-thumbnail-items-container {
        overflow: hidden;
        width: 100%;
    }
    
    .mantle-galleria-thumbnail-items {
        display: flex;
    }
    
    .mantle-galleria-thumbnail-item {
        overflow: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        opacity: .5;
    }
    
    .mantle-galleria-thumbnail-item:hover {
        opacity: 1;
        transition: opacity .3s;
    }
    
    .mantle-galleria-thumbnail-item-current {
        opacity: 1;
    }
    
    /* Positions */
    /* Thumbnails */
    .mantle-galleria-thumbnails-left .mantle-galleria-content,
    .mantle-galleria-thumbnails-right .mantle-galleria-content {
        flex-direction: row;
    }
    
    .mantle-galleria-thumbnails-left .mantle-galleria-item-wrapper,
    .mantle-galleria-thumbnails-right .mantle-galleria-item-wrapper {
        flex-direction: row;
    }
    
    .mantle-galleria-thumbnails-left .mantle-galleria-item-wrapper,
    .mantle-galleria-thumbnails-top .mantle-galleria-item-wrapper {
        order: 2;
    }
    
    .mantle-galleria-thumbnails-left .mantle-galleria-thumbnail-wrapper,
    .mantle-galleria-thumbnails-top .mantle-galleria-thumbnail-wrapper {
        order: 1;
    }
    
    .mantle-galleria-thumbnails-left .mantle-galleria-thumbnail-container,
    .mantle-galleria-thumbnails-right .mantle-galleria-thumbnail-container {
        flex-direction: column;
        flex-grow: 1;
    }
    
    .mantle-galleria-thumbnails-left .mantle-galleria-thumbnail-items,
    .mantle-galleria-thumbnails-right .mantle-galleria-thumbnail-items {
        flex-direction: column;
        height: 100%;
    }
    
    /* Indicators */
    .mantle-galleria-indicators {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .mantle-galleria:not(.mantle-galleria-indicators-left):not(.mantle-galleria-indicators-right) .mantle-galleria-indicators {
        flex-wrap: wrap;
    }

    .mantle-galleria-indicator > button {
        display: inline-flex;
        align-items: center;
    }
    
    .mantle-galleria-indicators-left .mantle-galleria-item-wrapper,
    .mantle-galleria-indicators-right .mantle-galleria-item-wrapper {
        flex-direction: row;
        align-items: center;
    }
    
    .mantle-galleria-indicators-left .mantle-galleria-item-container,
    .mantle-galleria-indicators-top .mantle-galleria-item-container {
        order: 2;
    }
    
    .mantle-galleria-indicators-left .mantle-galleria-indicators,
    .mantle-galleria-indicators-top .mantle-galleria-indicators {
        order: 1;
    }
    
    .mantle-galleria-indicators-left .mantle-galleria-indicators,
    .mantle-galleria-indicators-right .mantle-galleria-indicators {
        flex-direction: column;
    }
    
    .mantle-galleria-indicator-onitem .mantle-galleria-indicators {
        position: absolute;
        display: flex;
        z-index: 1;
    }
    
    .mantle-galleria-indicator-onitem.mantle-galleria-indicators-top .mantle-galleria-indicators {
        top: 0;
        left: 0;
        width: 100%;
        align-items: flex-start;
    }
    
    .mantle-galleria-indicator-onitem.mantle-galleria-indicators-right .mantle-galleria-indicators {
        right: 0;
        top: 0;
        height: 100%;
        align-items: flex-end;
    }
    
    .mantle-galleria-indicator-onitem.mantle-galleria-indicators-bottom .mantle-galleria-indicators {
        bottom: 0;
        left: 0;
        width: 100%;
        align-items: flex-end;
    }
    
    .mantle-galleria-indicator-onitem.mantle-galleria-indicators-left .mantle-galleria-indicators {
        left: 0;
        top: 0;
        height: 100%;
        align-items: flex-start;
    }
    
    /* FullScreen */
    .mantle-galleria-mask {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
    }
    
    .mantle-galleria-mask.mantle-component-overlay {
        pointer-events: auto;
    }
    
    .mantle-galleria-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave) {
        animation: mantle-galleria-mask-fade-in var(--mantle-galleria-mask-motion-duration, var(--mantle-galleria-mask-transition-duration, 150ms)) both;
    }

    .mantle-galleria-mask.mantle-component-overlay-leave {
        animation: mantle-galleria-mask-fade-out var(--mantle-galleria-mask-motion-duration, var(--mantle-galleria-mask-transition-duration, 150ms)) both;
    }

    @keyframes mantle-galleria-mask-fade-in {
        from { background-color: transparent; }
        to { background-color: var(--maskbg); }
    }

    @keyframes mantle-galleria-mask-fade-out {
        from { background-color: var(--maskbg); }
        to { background-color: transparent; }
    }

    @media (prefers-reduced-motion: reduce) {
        .mantle-galleria-mask.mantle-component-overlay-enter:not(.mantle-component-overlay-leave),
        .mantle-galleria-mask.mantle-component-overlay-leave {
            animation: none;
        }
    }

    .mantle-galleria-close {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
    }
    
    .mantle-galleria-mask .mantle-galleria-item-nav {
        position: fixed;
        top: 50%;
        margin-top: -.5rem;
    }
    
    /* Animation */
    .mantle-galleria-enter {
        opacity: 0;
        transform: scale(0.7);
    }
    
    .mantle-galleria-enter-active {
        opacity: 1;
        transform: scale(1);
        transition: all 150ms cubic-bezier(0, 0, 0.2, 1);
    }
    
    .mantle-galleria-enter-done {
        transform: none;
    }
    
    .mantle-galleria-exit {
        opacity: 1;
    }
    
    .mantle-galleria-exit-active {
        opacity: 0;
        transform: scale(0.7);
        transition: all 150ms cubic-bezier(0.4, 0.0, 0.2, 1);
    }
    
    .mantle-galleria-enter-active .mantle-galleria-item-nav {
        opacity: 0;
    }
    
    /* Keyboard Support */
    .mantle-items-hidden .mantle-galleria-thumbnail-item {
        visibility: hidden;
    }
    
    .mantle-items-hidden .mantle-galleria-thumbnail-item.mantle-galleria-thumbnail-item-active {
        visibility: visible;
    }
}
`;

const inlineStyles = {
    thumbnailItemsContainer: ({ height }) => ({ height })
};

export const GalleriaBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Galleria',
        activeIndex: 0,
        autoPlay: false,
        baseZIndex: 0,
        caption: null,
        changeItemOnIndicatorHover: false,
        children: undefined,
        circular: false,
        className: null,
        closeIcon: null,
        footer: null,
        fullScreen: false,
        header: null,
        id: null,
        indicator: null,
        indicatorsPosition: 'bottom',
        item: null,
        itemNextIcon: null,
        itemPrevIcon: null,
        nextThumbnailIcon: null,
        numVisible: 3,
        onHide: null,
        onItemChange: null,
        onShow: null,
        prevThumbnailIcon: null,
        responsiveOptions: null,
        showIndicators: false,
        showIndicatorsOnItem: false,
        showItemNavigators: false,
        showItemNavigatorsOnHover: false,
        showThumbnailNavigators: true,
        showThumbnails: true,
        style: null,
        thumbnail: null,
        thumbnailsPosition: 'bottom',
        transitionInterval: 4000,
        transitionOptions: null,
        value: null,
        verticalThumbnailViewPortHeight: '300px'
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
