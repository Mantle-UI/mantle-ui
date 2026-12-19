import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props, mobileActiveState }) =>
        classNames('p-megamenu p-component', {
            'p-megamenu-horizontal': props.orientation === 'horizontal',
            'p-megamenu-vertical': props.orientation === 'vertical',
            'p-megamenu-mobile-active': mobileActiveState
        }),
    content: 'p-menuitem-content',
    separator: 'p-menuitem-separator',
    submenuIcon: 'p-submenu-icon',
    action: ({ item }) => classNames('p-menuitem-link', { 'p-disabled': item.disabled }),
    submenuItem: ({ focused, disabled, active }) =>
        classNames('p-menuitem', {
            'p-menuitem-active': active,
            'p-focus': focused,
            'p-disabled': disabled
        }),
    submenuHeader: ({ disabled }) =>
        classNames('p-megamenu-submenu-header p-submenu-header', {
            'p-disabled': disabled
        }),
    submenu: 'p-submenu-list p-megamenu-submenu',
    panel: 'p-megamenu-panel',
    grid: 'p-megamenu-grid',
    icon: 'p-menuitem-icon',
    label: 'p-menuitem-text',
    column: ({ category }) => {
        const length = category.items ? category.items.length : 0;
        let columnClass;

        switch (length) {
            case 2:
                columnClass = 'p-megamenu-col-6';
                break;

            case 3:
                columnClass = 'p-megamenu-col-4';
                break;

            case 4:
                columnClass = 'p-megamenu-col-3';
                break;

            case 6:
                columnClass = 'p-megamenu-col-2';
                break;

            default:
                columnClass = 'p-megamenu-col-12';
                break;
        }

        return columnClass;
    },
    menuButton: 'p-megamenu-button',
    menuitem: ({ category, activeItemState, focused, disabled }) => classNames('p-menuitem', { 'p-menuitem-active p-highlight': activeItemState && activeItemState.item === category, 'p-focus': focused, 'p-disabled': disabled }),
    menubar: 'p-megamenu-root-list',
    menu: 'p-megamenu-root-list',
    start: 'p-megamenu-start',
    end: 'p-megamenu-end'
};

const styles = `
@layer primereact {
    .mantle-megamenu {
        display: flex;
    }

    .mantle-megamenu-root-list {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .mantle-megamenu-root-list > .mantle-menuitem {
        position: relative;
    }

    .mantle-megamenu .mantle-menuitem-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
        position: relative;
    }

    .mantle-megamenu .mantle-menuitem-text {
        line-height: 1;
    }

    .mantle-megamenu-panel {
        --mantle-megamenu-fitting-left: initial;
        --mantle-megamenu-fitting-width: initial;
        --mantle-megamenu-fitting-overflow: initial;
        --mantle-megamenu-fitting-grid: initial;
        display: none;
        position: absolute;
        left: var(--mantle-megamenu-fitting-left, auto);
        width: auto;
        max-width: var(--mantle-megamenu-fitting-width, none);
        overflow-x: var(--mantle-megamenu-fitting-overflow, visible);
        z-index: 1;
    }

    .mantle-megamenu-root-list > .mantle-menuitem-active > .mantle-megamenu-panel {
        display: block;
    }

    .mantle-megamenu-submenu {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    /* Horizontal */
    .mantle-megamenu-horizontal {
        align-items: center;
    }

    .mantle-megamenu-horizontal .mantle-megamenu-root-list {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
    }

    .mantle-megamenu-horizontal .mantle-megamenu-custom,
    .mantle-megamenu-horizontal .mantle-megamenu-end {
        margin-left: auto;
        align-self: center;
    }

    /* Vertical */
    .mantle-megamenu-vertical {
        flex-direction: column;
    }

    .mantle-megamenu-vertical .mantle-megamenu-root-list {
        flex-direction: column;
    }

    .mantle-megamenu-vertical .mantle-megamenu-root-list > .mantle-menuitem-active > .mantle-megamenu-panel {
        left: var(--mantle-megamenu-fitting-left, 100%);
        top: 0;
    }

    .mantle-megamenu-vertical .mantle-megamenu-root-list > .mantle-menuitem > .mantle-menuitem-content > .mantle-menuitem-link  > .mantle-submenu-icon {
        margin-left: auto;
    }

    .mantle-megamenu-grid {
        display: flex;
        min-width: var(--mantle-megamenu-fitting-grid, auto);
    }

    .mantle-megamenu-col-2,
    .mantle-megamenu-col-3,
    .mantle-megamenu-col-4,
    .mantle-megamenu-col-6,
    .mantle-megamenu-col-12 {
        flex: 0 0 auto;
        padding: 0.5rem;
    }

    .mantle-megamenu-col-2 {
        width: 16.6667%;
    }

    .mantle-megamenu-col-3 {
        width: 25%;
    }

    .mantle-megamenu-col-4 {
        width: 33.3333%;
    }

    .mantle-megamenu-col-6 {
        width: 50%;
    }

    .mantle-megamenu-col-12 {
        width: 100%;
    }

    .mantle-megamenu-button {
        display: none;
        cursor: pointer;
        align-items: center;
        justify-content: center;
        text-decoration: none;
    }
}
`;

export const MegaMenuBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'MegaMenu',
        id: null,
        model: null,
        style: null,
        className: null,
        orientation: 'horizontal',
        breakpoint: undefined,
        scrollHeight: '400px',
        start: null,
        submenuIcon: null,
        onFocus: null,
        onBlur: null,
        tabIndex: 0,
        menuIcon: null,
        end: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
