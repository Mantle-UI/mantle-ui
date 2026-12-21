import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    previousIcon: 'p-slidemenu-backward-icon',
    previous: ({ levelState }) =>
        classNames('p-slidemenu-backward', {
            'p-hidden-space': levelState === 0,
            'p-slidemenu-separator': levelState > 0
        }),
    root: ({ props }) =>
        classNames('p-slidemenu p-component', {
            'p-slidemenu-overlay': props.popup
        }),
    wrapper: 'p-slidemenu-wrapper',
    content: 'p-slidemenu-content',
    separator: 'p-slidemenu-separator',
    icon: 'p-menuitem-icon',
    submenuIcon: 'p-submenu-icon',
    label: 'p-menuitem-text',
    action: 'p-menuitem-link',
    menu: ({ subProps: props }) =>
        classNames({
            'p-slidemenu-rootlist': props.root,
            'p-submenu-list': !props.root,
            'p-active-submenu': props.parentActive
        }),
    menuitem: ({ item, active }) => classNames('p-menuitem', { 'p-menuitem-active': active, 'p-disabled': item.disabled }, item.className),
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-slidemenu {
        width: 12.5em;
    }
    
    .mantle-slidemenu.mantle-slidemenu-overlay {
        position: absolute;
    }
    
    .mantle-slidemenu .mantle-menu-separator {
        border-width: 1px 0 0 0;
    }
    
    .mantle-slidemenu ul {
        list-style: none;
        margin: 0;
        padding: 0;
    }
    
    .mantle-slidemenu .mantle-slidemenu-rootlist {
        position: absolute;
        top: 0;
    }
    
    .mantle-slidemenu .mantle-submenu-list {
        display: none;
        position: absolute;
        top: 0;
        width: 12.5em;
    }
    
    .mantle-slidemenu .mantle-menuitem-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
    }
    
    .mantle-slidemenu .mantle-menuitem-icon {
        vertical-align: middle;
    }
    
    .mantle-slidemenu .mantle-menuitem-text {
        vertical-align: middle;
    }
    
    .mantle-slidemenu .mantle-menuitem {
        position: relative;
    }
    
    .mantle-slidemenu .mantle-menuitem-link .mantle-submenu-icon {
        margin-inline-start: auto;
    }
    
    .mantle-slidemenu .mantle-slidemenu-direction-icon:dir(rtl) {
        transform: scaleX(-1);
    }

    @media (prefers-reduced-motion: reduce) {
        .mantle-slidemenu .mantle-slidemenu-rootlist,
        .mantle-slidemenu.mantle-connected-overlay-enter-active,
        .mantle-slidemenu.mantle-connected-overlay-exit-active {
            transition-duration: 0s !important;
        }
    }

    @media (forced-colors: active) {
        .mantle-slidemenu .mantle-menuitem-link:focus-visible,
        .mantle-slidemenu .mantle-slidemenu-backward:focus-visible {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }

    .mantle-slidemenu .mantle-slidemenu-wrapper {
        position: relative;
    }
    
    .mantle-slidemenu .mantle-slidemenu-content {
        overflow-x: hidden;
        overflow-y: auto;
        position: relative;
        height: 100%;
    }
    
    .mantle-slidemenu-backward {
        bottom: 0;
        width: 100%;
        padding: 0.25em;
        cursor: pointer;
    }
    
    .mantle-slidemenu-backward .mantle-slidemenu-backward-icon {
        vertical-align: middle;
    }
    
    .mantle-slidemenu-backward span {
        vertical-align: middle;
    }
    
    .mantle-slidemenu .mantle-menuitem-active {
        position: static;
    }
    
    .mantle-slidemenu .mantle-menuitem-active > .mantle-submenu-list {
        display: block;
    }
}
`;

const inlineStyles = {
    menu: ({ subProps: props }) => ({
        width: props.menuWidth + 'px',
        insetInlineStart: props.root ? -1 * props.level * props.menuWidth + 'px' : props.menuWidth + 'px',
        transitionProperty: props.root ? 'inset-inline-start' : 'none',
        transitionDuration: props.effectDuration + 'ms',
        transitionTimingFunction: props.easing
    })
};

export const SlideMenuBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'SlideMenu',
        appendTo: null,
        autoZIndex: true,
        backIcon: null,
        backLabel: 'Back',
        baseZIndex: 0,
        className: null,
        easing: 'ease-out',
        effectDuration: 250,
        id: null,
        menuWidth: 190,
        model: null,
        onHide: null,
        onShow: null,
        onNavigate: null,
        popup: false,
        style: null,
        submenuIcon: null,
        transitionOptions: null,
        viewportHeight: 175,
        children: undefined,
        closeOnEscape: true
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
