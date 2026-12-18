import * as React from 'react';
import { useMergeProps } from '../hooks/Hooks';
import { AngleRightIcon } from '../icons/angleright';
import { classNames, IconUtils, ObjectUtils } from '../utils/Utils';

export const SlideMenuSub = React.memo((props) => {
    const [activeItemState, setActiveItemState] = React.useState(null);
    const [renderSubMenu, setRenderSubMenu] = React.useState({});
    const mergeProps = useMergeProps();
    const { ptm, cx, sx } = props;
    const pageActive = props.parentActive && props.level === props.index;

    const getPageActions = (page) => Array.from(page.querySelectorAll('[data-p-slidemenu-action]')).filter((action) => action.closest('[data-p-slidemenu-page]') === page && action.tabIndex >= 0);

    const onPageKeyDown = (event) => {
        const { currentTarget, target, key } = event;

        if (!pageActive || target.closest('[data-p-slidemenu-page]') !== currentTarget || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
            return;
        }

        const rtl = currentTarget.ownerDocument.defaultView?.getComputedStyle(currentTarget).direction === 'rtl';
        const actions = getPageActions(currentTarget);
        const index = actions.indexOf(target.closest('[data-p-slidemenu-action]'));

        if (index < 0) {
            return;
        }

        if (key === (rtl ? 'ArrowRight' : 'ArrowLeft') && props.index > 0) {
            event.preventDefault();
            props.onBack();

            return;
        }

        if (key === ' ' || (key === (rtl ? 'ArrowLeft' : 'ArrowRight') && target.closest('[data-p-slidemenu-action]').getAttribute('aria-haspopup') === 'true')) {
            event.preventDefault();
            actions[index].click();

            return;
        }

        let next;

        if (key === 'ArrowDown') {
            next = (index + 1) % actions.length;
        } else if (key === 'ArrowUp') {
            next = (index + actions.length - 1) % actions.length;
        } else if (key === 'Home') {
            next = 0;
        } else if (key === 'End') {
            next = actions.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        actions[next].focus();
    };

    const getPTOptions = (item, key) => {
        return ptm(key, {
            hostName: props.hostName,
            context: {
                active: activeItemState === item
            }
        });
    };

    const onItemClick = (event, item, index) => {
        if (item.disabled || !pageActive) {
            event.preventDefault();

            return;
        }

        if (item.command) {
            item.command({
                originalEvent: event,
                item: item
            });
        }

        if (item.items?.length) {
            const key = createKey(item, index);

            setRenderSubMenu((previous) => ({ ...previous, [key]: true }));
            setActiveItemState(item);
            props.onForward(`${key}_action`);
        }

        if (!item.url || item.items?.length) {
            event.preventDefault();
            event.stopPropagation();
        }
    };

    const createSeparator = (index) => {
        const key = props.id + '_sep_' + index;

        const separatorProps = mergeProps(
            {
                id: key,
                className: cx('separator'),
                role: 'separator'
            },
            ptm('separator', { hostName: props.hostName })
        );

        return <li {...separatorProps} key={key} />;
    };

    const createSubmenu = (item, index) => {
        const shouldRender = renderSubMenu[createKey(item, index)];

        if (item.items && shouldRender) {
            return (
                <SlideMenuSub
                    id={props.id + '_' + index}
                    menuProps={props.menuProps}
                    model={item.items}
                    index={props.index + 1}
                    menuWidth={props.menuWidth}
                    effectDuration={props.effectDuration}
                    onForward={props.onForward}
                    onBack={props.onBack}
                    level={props.level}
                    easing={props.easing}
                    isUnstyled={props.isUnstyled}
                    parentActive={props.parentActive && item === activeItemState}
                    submenuIcon={props.submenuIcon}
                    ptm={ptm}
                    cx={cx}
                    sx={sx}
                />
            );
        }

        return null;
    };

    const createKey = (item, index) => {
        return item.id || props.id + '_' + index;
    };

    const createMenuitem = (item, index) => {
        if (item.visible === false) {
            return null;
        }

        const key = createKey(item, index);
        const active = activeItemState === item;
        const iconClassName = classNames('p-menuitem-icon', item.icon);
        const iconProps = mergeProps(
            {
                className: cx('icon')
            },
            getPTOptions(item, 'icon')
        );
        const icon = IconUtils.getJSXIcon(item.icon, { ...iconProps }, { props: props.menuProps });
        const submenuIconProps = mergeProps(
            {
                className: classNames(cx('submenuIcon'), !props.submenuIcon && !props.isUnstyled && 'p-slidemenu-direction-icon')
            },
            getPTOptions(item, 'submenuIcon')
        );
        const labelProps = mergeProps(
            {
                className: cx('label')
            },
            getPTOptions(item, 'label')
        );
        const submenuIcon = item.items && IconUtils.getJSXIcon(props.submenuIcon || <AngleRightIcon {...submenuIconProps} />, { ...submenuIconProps }, { props });
        const label = item.label && <span {...labelProps}>{item.label}</span>;
        const submenu = createSubmenu(item, index);
        const actionProps = mergeProps(
            {
                href: item.url || '#',
                className: cx('action'),
                target: item.target,
                id: `${key}_action`,
                'data-p-slidemenu-action': '',
                tabIndex: pageActive && !item.disabled ? 0 : -1,
                'aria-hidden': !pageActive || undefined,
                'aria-haspopup': item.items?.length ? 'true' : undefined,
                'aria-expanded': item.items?.length ? active && props.level > props.index : undefined,
                onClick: (event) => onItemClick(event, item, index),
                'aria-disabled': item.disabled
            },
            getPTOptions(item, 'action')
        );

        let content = (
            <a {...actionProps}>
                {icon}
                {label}
                {submenuIcon}
            </a>
        );

        if (item.template) {
            const defaultContentOptions = {
                onClick: (event) => onItemClick(event, item, index),
                className: classNames('p-menuitem-link'),
                labelClassName: classNames('p-menuitem-text'),
                iconClassName,
                submenuIconClassName: classNames('p-submenu-icon'),
                element: content,
                props,
                active
            };

            content = ObjectUtils.getJSXElement(item.template, item, defaultContentOptions);
        }

        const menuitemProps = mergeProps(
            {
                id: key,
                className: cx('menuitem', { active, item }),
                style: item.style
            },
            getPTOptions(item, 'menuitem')
        );

        return (
            <li {...menuitemProps} key={key}>
                {content}
                {submenu}
            </li>
        );
    };

    const createItem = (item, index) => {
        if (item.visible === false) {
            return null;
        }

        return item.separator ? createSeparator(index) : createMenuitem(item, index);
    };

    const createItems = () => {
        return props.model ? props.model.map(createItem) : null;
    };

    const items = createItems();
    const menuProps = mergeProps(
        {
            className: cx('menu', { subProps: props }),
            style: sx('menu', { subProps: props }),
            'data-p-slidemenu-page': '',
            'data-p-slidemenu-page-active': pageActive,
            onKeyDown: onPageKeyDown
        },
        ptm('menu', { hostName: props.hostName })
    );

    return <ul {...menuProps}>{items}</ul>;
});

SlideMenuSub.displayName = 'SlideMenuSub';
