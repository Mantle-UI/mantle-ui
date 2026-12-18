import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, context }) =>
        classNames('p-tieredmenu p-component', {
            'p-tieredmenu-overlay': props.popup,
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    separator: 'p-menuitem-separator',
    icon: ({ _icon }) => classNames('p-menuitem-icon', _icon),
    content: 'p-menuitem-content',
    label: 'p-menuitem-text',
    submenuIcon: 'p-submenu-icon',
    action: 'p-menuitem-link',
    menuitem: ({ itemClassName, active, focused, disabled }) => classNames('p-menuitem', { 'p-menuitem-active p-highlight': active, 'p-focus': focused, 'p-disabled': disabled }, itemClassName),
    menu: 'p-tieredmenu-root-list',
    submenu: 'p-submenu-list',
    transition: 'p-connected-overlay'
};

const inlineStyles = {
    submenu: ({ subProps: props }) => ({
        display: !props.root && props.parentActive ? 'block' : 'none'
    })
};

const styles = `
@layer primereact {
    .mantle-tieredmenu-overlay {
        position: absolute;
    }

    .mantle-tieredmenu ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .mantle-tieredmenu .mantle-submenu-list {
        position: absolute;
        min-width: 100%;
        z-index: 1;
        display: none;
    }

    .mantle-tieredmenu .mantle-menuitem-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
        position: relative;
    }

    .mantle-tieredmenu .mantle-menuitem-text {
        line-height: 1;
    }

    .mantle-tieredmenu .mantle-menuitem {
        position: relative;
    }

    .mantle-tieredmenu [data-mantle-default-cascade-arrow]:dir(rtl) {
        transform: scaleX(-1);
    }

    .mantle-tieredmenu .mantle-menuitem-link .mantle-submenu-icon {
        margin-inline-start: auto;
    }

    .mantle-tieredmenu .mantle-menuitem-active > .mantle-submenu-list {
        display: block;
        left: 100%;
        top: 0;
    }

    .mantle-tieredmenu .mantle-menuitem-active > .mantle-submenu-list-flipped {
        left: -100%;
    }
}
`;

export const TieredMenuBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'TieredMenu',
        __parentMetadata: null,
        id: null,
        model: null,
        popup: false,
        style: null,
        className: null,
        autoZIndex: true,
        baseZIndex: 0,
        breakpoint: undefined,
        scrollHeight: '400px',
        appendTo: null,
        transitionOptions: null,
        onShow: null,
        onFocus: null,
        onBlur: null,
        onHide: null,
        submenuIcon: null,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
