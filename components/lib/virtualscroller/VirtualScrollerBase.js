import { ComponentBase } from '../componentbase/ComponentBase';

const styles = `
.mantle-virtualscroller {
    position: relative;
    overflow: auto;
    contain: strict;
    transform: translateZ(0);
    will-change: scroll-position;
}

.mantle-virtualscroller-content {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    /*contain: content;*/
    min-height: 100%;
    min-width: 100%;
    will-change: transform;
}

.mantle-virtualscroller-spacer {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    height: 1px;
    width: 1px;
    transform-origin: 0 0;
    pointer-events: none;
}

.mantle-virtualscroller-loader {
    position: sticky;
    top: 0;
    inset-inline-start: 0;
    width: 100%;
    height: 100%;
}

.mantle-virtualscroller-loader.mantle-component-overlay {
    display: flex;
    align-items: center;
    justify-content: center;
}

.mantle-virtualscroller-loading-icon {
    font-size: 2rem;
}

.mantle-virtualscroller-horizontal > .mantle-virtualscroller-content {
    display: flex;
}

/* Inline */
.mantle-virtualscroller-inline .mantle-virtualscroller-content {
    position: static;
}
`;

const styledSizing = `
:where(.mantle-virtualscroller-sizing) {
    box-sizing: border-box;
}
`;

export const VirtualScrollerBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'VirtualScroller',
        __parentMetadata: null,
        id: null,
        style: null,
        className: null,
        tabIndex: 0,
        items: null,
        itemSize: 0,
        scrollHeight: null,
        scrollWidth: null,
        orientation: 'vertical',
        step: 0,
        numToleratedItems: null,
        delay: 0,
        resizeDelay: 10,
        appendOnly: false,
        inline: false,
        lazy: false,
        disabled: false,
        loaderDisabled: false,
        loadingIcon: null,
        columns: null,
        loading: undefined,
        autoSize: false,
        showSpacer: true,
        showLoader: false,
        loadingTemplate: null,
        loaderIconTemplate: null,
        itemTemplate: null,
        contentTemplate: null,
        onScroll: null,
        onScrollIndexChange: null,
        onLazyLoad: null,
        children: undefined
    },
    css: {
        styles,
        styledSizing
    }
});
