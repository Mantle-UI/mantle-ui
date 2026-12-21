import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    start: 'p-menubar-start',
    end: 'p-menubar-end',
    button: 'p-menubar-button',
    root: ({ mobileActiveState }) =>
        classNames('p-menubar p-component', {
            'p-menubar-mobile-active': mobileActiveState
        }),
    separator: 'p-menuitem-separator',
    icon: 'p-menuitem-icon',
    label: 'p-menuitem-text',
    submenuIcon: 'p-submenu-icon',
    menuitem: ({ active, focused, disabled }) => classNames('p-menuitem', { 'p-menuitem-active p-highlight': active, 'p-focus': focused, 'p-disabled': disabled }),
    menu: 'p-menubar-root-list',
    content: 'p-menuitem-content',
    submenu: 'p-submenu-list',
    action: ({ disabled }) => classNames('p-menuitem-link', { 'p-disabled': disabled })
};

const styles = `
@layer primereact {
    .mantle-menubar {
        display: flex;
        align-items: center;
    }

    .mantle-menubar ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .mantle-menubar .mantle-menuitem-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
        position: relative;
    }

    .mantle-menubar .mantle-menuitem-text {
        line-height: 1;
    }

    .mantle-menubar .mantle-menuitem {
        position: relative;
    }

    .mantle-menubar-root-list {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
    }

    .mantle-menubar-root-list > li ul {
        display: none;
        z-index: 1;
    }

    .mantle-menubar-root-list > .mantle-menuitem-active > .mantle-submenu-list {
        display: block;
    }

    .mantle-menubar .mantle-submenu-list {
        display: none;
        position: absolute;
        z-index: 5;
    }

    .mantle-menubar .mantle-submenu-list > .mantle-menuitem-active > .mantle-submenu-list {
        display: block;
        left: 100%;
        top: 0;
    }

    .mantle-menubar .mantle-submenu-list .mantle-menuitem .mantle-menuitem-content .mantle-menuitem-link .mantle-submenu-icon {
        margin-left: auto;
    }

    .mantle-menubar .mantle-menubar-end {
        margin-left: auto;
        align-self: center;
    }

    .mantle-menubar-button {
        display: none;
        cursor: pointer;
        align-items: center;
        justify-content: center;
        text-decoration: none;
    }

    /* Keep responsive navigation functional without a legacy theme stylesheet. */
    @media screen and (max-width: 960px) {
        .mantle-menubar {
            position: relative;
        }

        .mantle-menubar .mantle-menubar-button {
            display: flex;
        }

        .mantle-menubar > .mantle-menubar-root-list {
            display: none;
            position: absolute;
            width: 100%;
            top: 100%;
            left: 0;
        }

        .mantle-menubar .mantle-menubar-root-list .mantle-menuitem {
            width: 100%;
            position: static;
        }

        .mantle-menubar .mantle-menubar-root-list .mantle-submenu-list {
            width: 100%;
            position: static;
        }

        .mantle-menubar .mantle-menubar-root-list .mantle-menuitem > .mantle-menuitem-content > .mantle-menuitem-link > .mantle-submenu-icon {
            margin-left: auto;
        }

        .mantle-menubar .mantle-menubar-root-list > .mantle-menuitem-active > .mantle-menuitem-content > .mantle-menuitem-link > .mantle-submenu-icon {
            transform: rotate(-180deg);
        }

        .mantle-menubar .mantle-menubar-root-list .mantle-submenu-list .mantle-submenu-icon {
            transform: rotate(90deg);
        }

        .mantle-menubar .mantle-menubar-root-list .mantle-submenu-list > .mantle-menuitem-active > .mantle-menuitem-content > .mantle-menuitem-link > .mantle-submenu-icon {
            transform: rotate(-90deg);
        }

        .mantle-menubar.mantle-menubar-mobile-active > .mantle-menubar-root-list {
            display: flex;
            flex-direction: column;
            z-index: 1;
        }
    }
}
`;

export const MenubarBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Menubar',
        id: null,
        model: null,
        style: null,
        className: null,
        start: null,
        ariaLabel: null,
        ariaLabelledBy: null,
        onFocus: null,
        onBlur: null,
        submenuIcon: null,
        menuIcon: null,
        end: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
