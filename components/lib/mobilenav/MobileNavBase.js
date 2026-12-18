import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const styles = `
@layer primereact {
    .mantle-mobilenav-mask {
        position: fixed;
        inset: 0;
        z-index: 1101;
        pointer-events: none;
        background: rgba(0, 0, 0, 0);
        transition: background-color .5s;
    }

    .mantle-mobilenav-mask-active {
        pointer-events: auto;
        background: rgba(0, 0, 0, .4);
    }

    .mantle-mobilenav {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 1102;
        height: 100%;
        width: 18.75rem;
        /* Solid overlay fallback for browsers without color-mix support. */
        background: var(--surface-overlay) !important;
        border: 0 none !important;
        box-shadow: none !important;
        -webkit-backdrop-filter: blur(20px);
        backdrop-filter: blur(20px);
        opacity: 0;
        transform: translateX(-100%);
        transition: transform .4s cubic-bezier(.05,.74,.2,.99), opacity .3s;
    }

    .mantle-mobilenav-active { opacity: 1; transform: translateX(0); }

    @supports (color: light-dark(white, black)) and (background: color-mix(in srgb, black, transparent)) {
        /* Mantle themes set color-scheme, allowing the component to select an
         * opaque light surface and a frosted dark surface without app classes. */
        .mantle-mobilenav {
            background: light-dark(var(--surface-overlay), color-mix(in srgb, var(--surface-overlay) 30%, transparent)) !important;
        }
    }

    .mantle-mobilenav-mask {
        background-color: rgba(0, 0, 0, 0.4);
    }

    .mantle-mobilenav nav {
        padding: 1rem !important;
        height: 100%;
        overflow: auto;
    }

    .mantle-mobilenav-list,
    .mantle-mobilenav-sublist {
        list-style: none;
        margin: 0;
        padding: 0;
    }

    .mantle-mobilenav-list > .mantle-mobilenav-item {
        margin-bottom: .25rem;
    }

    .mantle-mobilenav-item-content {
        display: flex;
        width: 100%;
        align-items: center;
        padding: .5rem 0;
        padding-inline-end: .5rem;
        color: var(--surface-900);
        font-weight: 600;
        text-align: start;
        text-decoration: none;
        border: 0;
        border-radius: var(--border-radius);
        background: transparent;
        cursor: pointer;
        transition: color .2s;
    }

    .mantle-mobilenav-item-content:focus-visible {
        outline: 0 none;
        box-shadow: inset var(--focus-ring);
    }

    .mantle-mobilenav-item-content:hover,
    .mantle-mobilenav-item-active > .mantle-mobilenav-item-content {
        color: var(--primary-color);
    }

    .mantle-mobilenav-icon {
        display: inline-flex;
        width: 2rem;
        height: 2rem;
        align-items: center;
        justify-content: center;
        margin-right: .5rem;
        color: var(--surface-700);
        border: 1px solid var(--surface-border);
        border-radius: var(--border-radius);
        transition: color .2s;
    }

    .mantle-mobilenav-item-content:hover .mantle-mobilenav-icon,
    .mantle-mobilenav-item-active > .mantle-mobilenav-item-content .mantle-mobilenav-icon {
        color: var(--primary-color);
    }

    .mantle-mobilenav-toggle-icon {
        flex: 0 0 .875rem;
        width: .875rem;
        height: .875rem;
        margin-inline-start: auto;
        color: var(--surface-700);
        transition: transform .2s, color .2s;
    }

    .mantle-mobilenav-item-expanded > .mantle-mobilenav-item-content .mantle-mobilenav-toggle-icon {
        transform: rotate(180deg);
    }

    .mantle-mobilenav-item-content[aria-expanded="true"] .mantle-mobilenav-toggle-icon {
        transform: rotate(180deg);
    }

    .mantle-mobilenav-sublist {
        margin-left: 1rem;
        padding: .25rem 0;
    }

    .mantle-mobilenav-submenu-wrapper {
        overflow-y: hidden;
    }

    .mantle-mobilenav-sublist .mantle-mobilenav-item-content {
        padding-inline-start: 1rem;
        color: var(--surface-700);
        font-weight: 450;
        border-left: 1px solid var(--surface-border);
        border-radius: 0;
    }

    .mantle-mobilenav-sublist .mantle-mobilenav-item-content:hover,
    .mantle-mobilenav-sublist .mantle-mobilenav-item-active > .mantle-mobilenav-item-content {
        color: var(--primary-color);
        border-left-color: var(--primary-color);
    }

    .mantle-mobilenav-sublist .mantle-mobilenav-icon {
        display: none;
    }

    .mantle-mobilenav-group-label {
        display: flex;
        padding: .5rem .5rem .5rem 0;
        margin-bottom: .25rem;
        color: var(--surface-900);
        font-size: .875rem;
        font-weight: 600;
        letter-spacing: 1px;
    }

    .mantle-mobilenav-sublist > .mantle-mobilenav-item:has(> .mantle-mobilenav-group-label) {
        margin-top: 1rem;
    }

    .mantle-mobilenav-sublist > .mantle-mobilenav-item:has(> .mantle-mobilenav-group-label):first-child {
        margin-top: 0;
    }

    .mantle-mobilenav-separator {
        height: 1px;
        margin: .5rem 0;
        background: var(--surface-border);
    }
}
`;

const classes = {
    root: ({ props }) => classNames('p-mobilenav', props.className),
    menu: 'p-mobilenav-list',
    submenu: 'p-mobilenav-sublist',
    submenuWrapper: 'p-mobilenav-submenu-wrapper',
    item: ({ active, expanded, item }) => classNames('p-mobilenav-item', item.className, { 'p-mobilenav-item-active': active, 'p-mobilenav-item-expanded': expanded }),
    action: 'p-mobilenav-item-content',
    icon: 'p-mobilenav-icon',
    toggleIcon: 'p-mobilenav-toggle-icon',
    label: 'p-mobilenav-label',
    groupLabel: 'p-mobilenav-group-label',
    separator: 'p-mobilenav-separator'
};

export const MobileNavBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'MobileNav',
        activeItem: null,
        appendTo: null,
        ariaLabel: 'Navigation',
        baseZIndex: 0,
        blockScroll: true,
        className: null,
        closeOnSelect: true,
        dismissable: true,
        expandedKeys: null,
        id: null,
        maskClassName: null,
        maskStyle: null,
        model: null,
        onExpandedKeysChange: null,
        onHide: null,
        onItemSelect: null,
        onShow: null,
        position: 'left',
        style: null,
        visible: false
    },
    css: {
        classes,
        styles
    }
});
