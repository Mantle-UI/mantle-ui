import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    icon: 'p-dock-action-icon',
    action: ({ disabled }) => classNames('p-dock-action', { 'p-disabled': disabled }),
    menuitem: ({ currentIndexState, index, active }) =>
        classNames('p-dock-item', {
            'p-dock-item-second-prev': currentIndexState - 2 === index,
            'p-dock-item-prev': currentIndexState - 1 === index,
            'p-dock-item-current': currentIndexState === index,
            'p-dock-item-next': currentIndexState + 1 === index,
            'p-dock-item-second-next': currentIndexState + 2 === index,
            'p-focus': active
        }),
    content: 'p-menuitem-content',
    header: 'p-dock-header',
    menu: 'p-dock-list',
    footer: 'p-dock-footer',
    root: ({ props }) =>
        classNames(`p-dock p-component p-dock-${props.position}`, {
            'p-dock-magnification': props.magnification
        }),
    container: 'p-dock-list-container'
};

const styles = `
@layer primereact {
    .mantle-dock {
        position: absolute;
        z-index: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        pointer-events: none;
    }

    .mantle-dock-list-container {
        display: flex;
        pointer-events: auto;
    }

    .mantle-dock-list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: auto;
    }

    @media (forced-colors: active) {
        .mantle-dock-list:focus-visible,
        .mantle-dock-list:focus-visible .mantle-dock-item.mantle-focus .mantle-dock-action {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }

    .mantle-dock-magnification .mantle-dock-item {
        transition: all .2s cubic-bezier(0.4, 0, 0.2, 1);
        will-change: transform;
    }

    .mantle-dock-action {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        cursor: default;
    }

    .mantle-dock-magnification .mantle-dock-item-second-prev,
    .mantle-dock-magnification .mantle-dock-item-second-next {
        transform: scale(1.2);
    }

    .mantle-dock-magnification .mantle-dock-item-prev,
    .mantle-dock-magnification .mantle-dock-item-next {
        transform: scale(1.4);
    }

    .mantle-dock-magnification .mantle-dock-item-current {
        transform: scale(1.6);
        z-index: 1;
    }

    /* Position */
    /* top */
    .mantle-dock-top {
        left: 0;
        top: 0;
        width: 100%;
    }

    .mantle-dock-top.mantle-dock-magnification .mantle-dock-item {
        transform-origin: center top;
    }

    .mantle-dock-top .mantle-dock-list-container {
        flex-direction: column-reverse;
    }

    /* bottom */
    .mantle-dock-bottom {
        left: 0;
        bottom: 0;
        width: 100%;
    }

    .mantle-dock-bottom.mantle-dock-magnification .mantle-dock-item {
        transform-origin: center bottom;
    }

    .mantle-dock-bottom .mantle-dock-list-container {
        flex-direction: column;
    }

    /* right */
    .mantle-dock-right {
        right: 0;
        top: 0;
        height: 100%;
    }

    .mantle-dock-right.mantle-dock-magnification .mantle-dock-item {
        transform-origin: center right;
    }

    .mantle-dock-right .mantle-dock-list {
        flex-direction: column;
    }

    /* left */
    .mantle-dock-left {
        left: 0;
        top: 0;
        height: 100%;
    }

    .mantle-dock-left.mantle-dock-magnification .mantle-dock-item {
        transform-origin: center left;
    }

    .mantle-dock-left .mantle-dock-list {
        flex-direction: column;
    }

    .mantle-dock-left .mantle-dock-list-container {
        flex-direction: row-reverse;
    }
}
`;

export const DockBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Dock',
        id: null,
        style: null,
        className: null,
        model: null,
        tabIndex: 0,
        onFocus: null,
        onBlur: null,
        position: 'bottom',
        magnification: true,
        header: null,
        footer: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
