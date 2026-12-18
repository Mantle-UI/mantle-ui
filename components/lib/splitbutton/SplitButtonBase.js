import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    icon: 'p-button-icon p-c',
    root: ({ props, size }) =>
        classNames('p-splitbutton p-component', {
            'p-disabled': props.disabled,
            'p-button-loading-label-only': props.loading && !props.icon && props.label,
            [`p-button-${props.severity}`]: props.severity,
            'p-button-raised': props.raised,
            'p-button-rounded': props.rounded,
            'p-button-text': props.text,
            'p-button-outlined': props.outlined,
            [`p-button-${size}`]: size
        }),
    button: 'p-splitbutton-defaultbutton',
    menuButton: 'p-splitbutton-menubutton',
    menu: ({ props }) => classNames('p-splitbutton-menu p-menu p-menu-overlay p-component', props.menuClassName),
    menuList: 'p-menu-list p-reset',
    separator: 'p-menu-separator',
    menuIcon: 'p-menuitem-icon',
    menuLabel: 'p-menuitem-text',
    anchor: ({ _className, disabled }) => classNames('p-menuitem-link', _className, { 'p-disabled': disabled }),
    menuItem: 'p-menuitem',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-splitbutton {
        display: inline-flex;
        position: relative;
    }

    .mantle-splitbutton .mantle-splitbutton-defaultbutton,
    .mantle-splitbutton.mantle-button-rounded > .mantle-splitbutton-defaultbutton.mantle-button,
    .mantle-splitbutton.mantle-button-outlined > .mantle-splitbutton-defaultbutton.mantle-button,
    .mantle-splitbutton.mantle-button-outlined > .mantle-splitbutton-defaultbutton.mantle-button-outlined.mantle-button:hover {
        flex: 1 1 auto;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-inline-end: 0 none;
    }

    .mantle-splitbutton-menubutton,
    .mantle-splitbutton.mantle-button-rounded > .mantle-splitbutton-menubutton.mantle-button,
    .mantle-splitbutton.mantle-button-outlined > .mantle-splitbutton-menubutton.mantle-button {
        display: flex;
        align-items: center;
        justify-content: center;
        border-start-start-radius: 0;
        border-end-start-radius: 0;
    }

    .mantle-splitbutton .mantle-menu {
        min-width: 100%;
    }

    :is(.mantle-fluid,.p-fluid) .mantle-splitbutton  {
        display: flex;
    }
}
`;

export const SplitButtonBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'SplitButton',
        id: null,
        label: null,
        icon: null,
        autoZIndex: true,
        baseZIndex: 0,
        loading: false,
        loadingIcon: null,
        model: null,
        disabled: null,
        style: null,
        className: null,
        buttonClassName: null,
        menuStyle: null,
        menuClassName: null,
        menuButtonClassName: null,
        buttonProps: null,
        menuButtonProps: null,
        tabIndex: null,
        severity: null,
        rounded: false,
        raised: false,
        outlined: false,
        text: false,
        size: null,
        appendTo: null,
        tooltip: null,
        tooltipOptions: null,
        buttonTemplate: null,
        transitionOptions: null,
        dropdownIcon: null,
        onClick: null,
        onShow: null,
        onHide: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
