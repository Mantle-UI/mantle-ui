import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useMountEffect } from '../hooks/Hooks';
import { Ripple } from '../ripple/Ripple';
import { IconUtils, ObjectUtils, UniqueComponentId, classNames } from '../utils/Utils';
import { DockBase } from './DockBase';

export const Dock = React.memo(
    React.forwardRef((inProps, ref) => {
        const [currentIndexState, setCurrentIndexState] = React.useState(-3);
        const [focused, setFocused] = React.useState(false);
        const [focusedOptionIndex, setFocusedOptionIndex] = React.useState(-1);
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = DockBase.getProps(inProps, context);
        const [idState, setIdState] = React.useState(props.id);
        const { ptm, cx, isUnstyled } = DockBase.setMetaData({
            props,
            state: {
                id: idState,
                currentIndex: currentIndexState
            }
        });
        const elementRef = React.useRef(null);
        const listRef = React.useRef(null);

        useHandleStyle(DockBase.css.styles, isUnstyled, { name: 'dock' });

        const getPTOptions = (key, item, index) => {
            return ptm(key, {
                context: {
                    index,
                    item
                }
            });
        };

        const onListMouseLeave = () => {
            setCurrentIndexState(-3);
        };

        const onItemMouseEnter = (index) => {
            setCurrentIndexState(index);
        };

        const onItemClick = (e, item) => {
            if (item.disabled) {
                e.preventDefault();

                return;
            }

            if (item.command) {
                item.command({ originalEvent: e, item });
            }

            e.preventDefault();
        };

        const onListFocus = (event) => {
            if (event.currentTarget !== event.target) {
                return;
            }

            setFocused(true);
            changeFocusedOptionIndex(0);
            props.onFocus && props.onFocus(event);
        };

        const onListBlur = (event) => {
            if (event.currentTarget.contains(event.relatedTarget)) {
                return;
            }

            setFocused(false);
            setFocusedOptionIndex(-1);
            props.onBlur && props.onBlur(event);
        };

        const onListKeyDown = (event) => {
            const horizontal = props.position === 'top' || props.position === 'bottom';
            const rtl = horizontal && event.currentTarget.ownerDocument.defaultView?.getComputedStyle(event.currentTarget).direction === 'rtl';

            switch (event.code) {
                case 'ArrowDown':
                case 'ArrowUp':
                    if (!horizontal) {
                        event.code === 'ArrowDown' ? onArrowDownKey() : onArrowUpKey();
                        event.preventDefault();
                    }

                    break;

                case 'ArrowRight':
                case 'ArrowLeft':
                    if (horizontal) {
                        (event.code === 'ArrowRight') !== rtl ? onArrowDownKey() : onArrowUpKey();
                        event.preventDefault();
                    }

                    break;

                case 'Home':
                    onHomeKey();
                    event.preventDefault();
                    break;

                case 'End':
                    onEndKey();
                    event.preventDefault();
                    break;

                case 'Enter':
                case 'NumpadEnter':
                case 'Space':
                    onSpaceKey();
                    event.preventDefault();
                    break;

                default:
                    break;
            }
        };

        const onArrowDownKey = () => {
            const optionIndex = findNextOptionIndex(focusedOptionIndex);

            changeFocusedOptionIndex(optionIndex);
        };

        const onArrowUpKey = () => {
            const optionIndex = findPrevOptionIndex(focusedOptionIndex);

            changeFocusedOptionIndex(optionIndex);
        };

        const onHomeKey = () => {
            changeFocusedOptionIndex(0);
        };

        const onEndKey = () => {
            changeFocusedOptionIndex(getEnabledItems().length - 1);
        };

        const onSpaceKey = () => {
            const element = getEnabledItems().find((item) => item.id === focusedOptionIndex);

            element?.querySelector('[data-pc-section="action"], a, button')?.click();
        };

        const getEnabledItems = () => Array.from(listRef.current?.children || []).filter((item) => item.hasAttribute('data-p-dock-item') && item.getAttribute('aria-disabled') !== 'true');

        const findNextOptionIndex = (index) => {
            const matchedOptionIndex = getEnabledItems().findIndex((link) => link.id === index);

            return matchedOptionIndex > -1 ? matchedOptionIndex + 1 : 0;
        };

        const findPrevOptionIndex = (index) => {
            const matchedOptionIndex = getEnabledItems().findIndex((link) => link.id === index);

            return matchedOptionIndex > -1 ? matchedOptionIndex - 1 : 0;
        };

        const changeFocusedOptionIndex = (index) => {
            const menuitems = getEnabledItems();
            const order = Math.min(Math.max(0, index), menuitems.length - 1);

            setFocusedOptionIndex(menuitems[order]?.id ?? -1);
        };

        const isItemActive = (id) => {
            return id === focusedOptionIndex;
        };

        const createItem = (item, index) => {
            if (item.visible === false) {
                return null;
            }

            const { disabled, icon: _icon, label, template, url, target } = item;
            const key = item.id || idState + '_' + index;
            const contentClassName = classNames('p-dock-action', { 'p-disabled': disabled });
            const iconClassName = classNames('p-dock-action-icon', _icon);
            const iconProps = mergeProps(
                {
                    className: cx('icon')
                },
                getPTOptions('icon', item, index)
            );
            const icon = IconUtils.getJSXIcon(_icon, { ...iconProps }, { props });
            const actionProps = mergeProps(
                {
                    href: url || '#',
                    onFocus: (event) => event.stopPropagation(),
                    className: cx('action', { disabled }),
                    tabIndex: -1,
                    target,
                    'data-pr-tooltip': label,
                    onClick: (e) => onItemClick(e, item)
                },
                getPTOptions('action', item, index)
            );

            let content = (
                <a {...actionProps}>
                    {icon}
                    <Ripple />
                </a>
            );

            if (template) {
                const defaultContentOptions = {
                    onClick: (e) => onItemClick(e, item),
                    className: contentClassName,
                    iconClassName,
                    'aria-hidden': 'true',
                    tabIndex: -1,
                    element: content,
                    props,
                    index
                };

                content = ObjectUtils.getJSXElement(template, item, defaultContentOptions);
            }

            const contentProps = mergeProps(
                {
                    className: cx('content')
                },
                getPTOptions('content', item, index)
            );

            const active = isItemActive(key);

            const menuitemProps = mergeProps(
                {
                    id: key,
                    role: 'menuitem',
                    'aria-label': label,
                    'aria-disabled': disabled,
                    'data-p-dock-item': '',
                    'data-p-focused': active,
                    'data-p-disabled': disabled || false,
                    className: cx('menuitem', { currentIndexState, index, active }),
                    onMouseEnter: () => onItemMouseEnter(index)
                },
                getPTOptions('menuitem', item, index)
            );

            return (
                <li {...menuitemProps} key={key}>
                    <div {...contentProps}>{content}</div>
                </li>
            );
        };

        const createItems = () => {
            return props.model ? props.model.map(createItem) : null;
        };

        const createHeader = () => {
            if (props.header) {
                const header = ObjectUtils.getJSXElement(props.header, { props });
                const headerProps = mergeProps(
                    {
                        className: cx('header')
                    },
                    ptm('header')
                );

                return <div {...headerProps}>{header}</div>;
            }

            return null;
        };

        const createList = () => {
            const items = createItems();
            const menuProps = mergeProps(
                {
                    ref: listRef,
                    className: cx('menu'),
                    role: 'menu',
                    'aria-label': props['aria-label'],
                    'aria-labelledby': props['aria-labelledby'],
                    'aria-orientation': props.position === 'bottom' || props.position === 'top' ? 'horizontal' : 'vertical',
                    'aria-activedescendant': focused ? (focusedOptionIndex !== -1 ? focusedOptionIndex : null) : undefined,
                    tabIndex: props.tabIndex ?? 0,
                    onFocus: onListFocus,
                    onBlur: onListBlur,
                    onKeyDown: onListKeyDown,
                    onMouseLeave: onListMouseLeave
                },
                ptm('menu')
            );

            return <ul {...menuProps}>{items}</ul>;
        };

        const createFooter = () => {
            if (props.footer) {
                const footer = ObjectUtils.getJSXElement(props.footer, { props });
                const footerProps = mergeProps(
                    {
                        className: cx('footer')
                    },
                    ptm('footer')
                );

                return <div {...footerProps}>{footer}</div>;
            }

            return null;
        };

        useMountEffect(() => {
            if (!idState) {
                setIdState(UniqueComponentId());
            }
        });

        React.useImperativeHandle(ref, () => ({
            props,
            getElement: () => elementRef.current
        }));

        const header = createHeader();
        const list = createList();
        const footer = createFooter();
        const rootProps = mergeProps(
            ptm('root'),
            {
                className: classNames(props.className, cx('root')),
                style: props.style
            },
            DockBase.getOtherProps(props)
        );

        const containerProps = mergeProps(
            {
                className: cx('container')
            },
            ptm('container')
        );

        return (
            <div id={props.id} ref={elementRef} {...rootProps}>
                <div {...containerProps}>
                    {header}
                    {list}
                    {footer}
                </div>
            </div>
        );
    })
);

Dock.displayName = 'Dock';
