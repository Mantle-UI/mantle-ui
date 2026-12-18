import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useMountEffect } from '../hooks/Hooks';
import { ChevronRightIcon } from '../icons/chevronright';
import { IconUtils, ObjectUtils, UniqueComponentId, classNames } from '../utils/Utils';
import { BreadCrumbBase } from './BreadCrumbBase';

export const BreadCrumb = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = BreadCrumbBase.getProps(inProps, context);
        const [idState, setIdState] = React.useState(props.id);
        const elementRef = React.useRef(null);
        const { ptm, cx, isUnstyled } = BreadCrumbBase.setMetaData({
            props,
            state: {
                id: idState
            }
        });

        useHandleStyle(BreadCrumbBase.css.styles, isUnstyled, { name: 'breadcrumb' });

        const itemClick = (event, item) => {
            if (item.disabled) {
                event.preventDefault();

                return;
            }

            if (item.command) {
                item.command({
                    originalEvent: event,
                    item
                });
            }

            if (!item.url) {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        const isCurrent = (url) => {
            const lastPath = typeof window !== 'undefined' ? window.location.pathname : '';

            return url === lastPath ? 'page' : undefined;
        };

        const createHome = () => {
            const home = props.home;

            if (home) {
                if (home.visible === false) {
                    return null;
                }

                const { icon: _icon, target, url, disabled, style, className: _className, template, label: _label } = home;
                const iconProps = mergeProps(
                    {
                        className: cx('icon')
                    },
                    ptm('icon')
                );
                const icon = IconUtils.getJSXIcon(_icon, { ...iconProps }, { props });
                const actionProps = mergeProps(
                    {
                        href: url || '#',
                        className: cx('action'),
                        'aria-disabled': disabled,
                        'aria-current': isCurrent(url),
                        tabIndex: disabled ? -1 : undefined,
                        target,
                        onClick: (event) => itemClick(event, home)
                    },
                    ptm('action')
                );

                const labelProps = mergeProps(
                    {
                        className: cx('label')
                    },
                    ptm('label')
                );
                const label = _label && <span {...labelProps}>{_label}</span>;
                let content = (
                    <a {...actionProps}>
                        {icon}
                        {label}
                    </a>
                );

                if (template) {
                    const defaultContentOptions = {
                        onClick: (event) => itemClick(event, home),
                        className: classNames('p-menuitem-link'),
                        labelClassName: classNames('p-menuitem-text'),
                        element: content,
                        props
                    };

                    content = ObjectUtils.getJSXElement(template, home, defaultContentOptions);
                }

                const key = idState + '_home';
                const menuitemProps = mergeProps(
                    {
                        id: key,
                        className: cx('home', { _className, disabled }),
                        style
                    },
                    ptm('home')
                );

                return (
                    <li {...menuitemProps} key={key}>
                        {content}
                    </li>
                );
            }

            return null;
        };

        const createSeparator = (index) => {
            const key = idState + '_sep_' + index;
            const separatorIconProps = mergeProps(
                {
                    className: cx('separatorIcon'),
                    'aria-hidden': 'true'
                },
                ptm('separatorIcon')
            );
            const separatorIcon = props.separatorIcon ? (
                IconUtils.getJSXIcon(props.separatorIcon, separatorIconProps, { props })
            ) : (
                <ChevronRightIcon {...separatorIconProps} className={classNames(separatorIconProps.className, !isUnstyled() && 'p-breadcrumb-chevron-default')} />
            );
            const separatorProps = mergeProps(
                {
                    id: key,
                    className: cx('separator'),
                    role: 'separator'
                },
                ptm('separator')
            );

            return (
                <li {...separatorProps} key={key}>
                    {separatorIcon}
                </li>
            );
        };

        const createMenuitem = (item, index) => {
            if (item.visible === false) {
                return null;
            }

            const labelProps = mergeProps(
                {
                    className: cx('label')
                },
                ptm('label')
            );
            const label = item.label && <span {...labelProps}>{item.label}</span>;
            const actionProps = mergeProps(
                {
                    href: item.url || '#',
                    className: cx('action'),
                    target: item.target,
                    'aria-current': isCurrent(item.url),
                    onClick: (event) => itemClick(event, item),
                    'aria-disabled': item.disabled,
                    tabIndex: item.disabled ? -1 : undefined
                },
                ptm('action')
            );
            let content = <a {...actionProps}>{label}</a>;

            if (item.template) {
                const defaultContentOptions = {
                    onClick: (event) => itemClick(event, item),
                    className: classNames('p-menuitem-link'),
                    labelClassName: classNames('p-menuitem-text'),
                    element: content,
                    props
                };

                content = ObjectUtils.getJSXElement(item.template, item, defaultContentOptions);
            }

            const key = item.id || idState + '_' + index;
            const menuitemProps = mergeProps(
                {
                    id: key,
                    className: cx('menuitem', { item }),
                    style: item.style
                },
                ptm('menuitem')
            );

            return (
                <li {...menuitemProps} key={key}>
                    {content}
                </li>
            );
        };

        const createMenuitems = () => {
            const visibleItems = (props.model || []).map((item, index) => ({ item, index })).filter(({ item }) => item.visible !== false);

            return visibleItems.map(({ item, index }, visibleIndex) => (
                <React.Fragment key={item.id || idState + '_' + index}>
                    {createMenuitem(item, index)}
                    {visibleIndex < visibleItems.length - 1 && createSeparator(index)}
                </React.Fragment>
            ));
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

        const home = createHome();
        const items = createMenuitems();
        const separator = createSeparator('home');
        const menuProps = mergeProps(
            {
                className: cx('menu')
            },
            ptm('menu')
        );
        const rootProps = mergeProps(
            ptm('root'),
            {
                id: props.id,
                ref: elementRef,
                className: classNames(props.className, cx('root')),
                style: props.style
            },
            BreadCrumbBase.getOtherProps(props)
        );

        return (
            <nav {...rootProps}>
                <ol {...menuProps}>
                    {home}
                    {home && !!items?.length && separator}
                    {items}
                </ol>
            </nav>
        );
    })
);

BreadCrumb.displayName = 'BreadCrumb';
