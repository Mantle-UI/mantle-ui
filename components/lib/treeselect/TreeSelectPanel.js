import * as React from 'react';
import { MantleContext } from '../api/Api';
import { CSSTransition } from '../csstransition/CSSTransition';
import { useMergeProps } from '../hooks/Hooks';
import { Portal } from '../portal/Portal';

export const TreeSelectPanel = React.forwardRef((props, ref) => {
    const mergeProps = useMergeProps();
    const context = React.useContext(MantleContext);
    const { ptm, cx } = props;

    const getPTOptions = (key, options) => {
        return ptm(key, {
            hostName: props.hostName,
            ...options
        });
    };

    const onKeyDown = (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            props.hide();
        }
    };

    const createElement = () => {
        const wrapperStyle = { maxHeight: props.scrollHeight || 'auto' };

        const panelProps = mergeProps(
            {
                className: cx('panel', { panelProps: props, context }),
                style: props.panelStyle,
                dir: props.direction || undefined,
                onKeyDown: onKeyDown,
                onClick: props.onClick
            },
            getPTOptions('panel')
        );

        const wrapperProps = mergeProps(
            {
                className: cx('wrapper'),
                style: wrapperStyle
            },
            getPTOptions('wrapper')
        );

        const transitionProps = mergeProps(
            {
                classNames: cx('transition'),
                in: props.in,
                timeout: { enter: 120, exit: 100 },
                options: props.transitionOptions,
                unmountOnExit: true,
                onEnter: props.onEnter,
                onEntered: props.onEntered,
                onExit: props.onExit,
                onExited: props.onExited
            },
            getPTOptions('transition')
        );

        return (
            <CSSTransition nodeRef={ref} {...transitionProps}>
                <div ref={ref} {...panelProps}>
                    {props.firstHiddenFocusableElementOnOverlay}
                    {props.header}
                    <div {...wrapperProps}>{props.children}</div>
                    {props.footer}
                    {props.lastHiddenFocusableElementOnOverlay}
                </div>
            </CSSTransition>
        );
    };

    const element = createElement();

    return <Portal themeInstance={() => ptm('root')['data-mantle-theme-instance']} element={element} appendTo={props.appendTo} themeRootRef={props.unstyled ? undefined : ref} />;
});

TreeSelectPanel.displayName = 'TreeSelectPanel';
