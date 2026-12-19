import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    icon: 'p-menuitem-icon',
    action: 'p-menuitem-link',
    label: 'p-menuitem-text',
    home: ({ _className, disabled }) => classNames('p-breadcrumb-home p-menuitem', { 'p-disabled': disabled }, _className),
    separatorIcon: 'p-breadcrumb-chevron',
    separator: 'p-menuitem-separator',
    menuitem: ({ item }) => classNames('p-menuitem', item.className, { 'p-disabled': item.disabled }),
    menu: 'p-breadcrumb-list',
    root: 'p-breadcrumb p-component'
};

const styles = `
@layer primereact {
    .mantle-breadcrumb {
        overflow-x: auto;
        display: flex;
    }

    .mantle-breadcrumb ol {
        margin: 0;
        padding: 0;
        list-style-type: none;
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
    }

    .mantle-breadcrumb .mantle-menuitem-text {
        line-height: 1;
    }

    .mantle-breadcrumb .mantle-menuitem-link {
        text-decoration: none;
        display: flex;
        align-items: center;
    }

    .mantle-breadcrumb .mantle-menuitem-separator {
        display: flex;
        align-items: center;
    }

    .mantle-breadcrumb .mantle-breadcrumb-chevron-default:dir(rtl) {
        transform: scaleX(-1);
    }

    /* Keep a visible focus ring even when no theme is loaded. */
    @media (forced-colors: active) {
        .mantle-breadcrumb .mantle-menuitem-link:focus-visible {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }

    .mantle-breadcrumb::-webkit-scrollbar {
        display: none;
    }
}
`;

export const BreadCrumbBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'BreadCrumb',
        id: null,
        model: null,
        home: null,
        separatorIcon: null,
        style: null,
        className: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
