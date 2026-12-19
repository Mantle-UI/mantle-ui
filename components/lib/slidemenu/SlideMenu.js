import * as React from 'react';
import MantleUI, { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { CSSTransition } from '../csstransition/CSSTransition';
import { ESC_KEY_HANDLING_PRIORITIES, useDisplayOrder, useGlobalOnEscapeKey, useMergeProps, useMountEffect, useOverlayListener, useUnmountEffect, useUpdateEffect } from '../hooks/Hooks';
import { ChevronLeftIcon } from '../icons/chevronleft';
import { OverlayService } from '../overlayservice/OverlayService';
import { Portal } from '../portal/Portal';
import { DomHandler, IconUtils, UniqueComponentId, ZIndexUtils, classNames } from '../utils/Utils';
import { SlideMenuBase } from './SlideMenuBase';
import { SlideMenuSub } from './SlideMenuSub';

export const SlideMenu = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = SlideMenuBase.getProps(inProps, context);

        const [idState, setIdState] = React.useState(props.id);
        const [levelState, setLevelState] = React.useState(0);
        const [visibleState, setVisibleState] = React.useState(false);
        const { ptm, cx, sx, isUnstyled } = SlideMenuBase.setMetaData({
            props,
            state: {
                id: idState,
                visible: visibleState,
                level: levelState
            }
        });

        useHandleStyle(SlideMenuBase.css.styles, isUnstyled, { name: 'slidemenu' });

        const menuRef = React.useRef(null);
        const targetRef = React.useRef(null);
        const backward = React.useRef(null);
        const slideMenuContent = React.useRef(null);
        const focusIntent = React.useRef(null);
        const parentActions = React.useRef([]);
        const isCloseOnEscape = visibleState && props.popup && props.closeOnEscape;
        const slideMenuDisplayOrder = useDisplayOrder('slide-menu', isCloseOnEscape);

        useGlobalOnEscapeKey({
            callback: (event) => {
                hide(event);
            },
            when: isCloseOnEscape && slideMenuDisplayOrder,
            priority: [ESC_KEY_HANDLING_PRIORITIES.SLIDE_MENU, slideMenuDisplayOrder]
        });

        const [bindOverlayListener, unbindOverlayListener] = useOverlayListener({
            target: targetRef,
            overlay: menuRef,
            listener: (event, { valid, type }) => {
                if (valid) {
                    if (type === 'outside' || (context ? context.hideOverlaysOnDocumentScrolling : MantleUI.hideOverlaysOnDocumentScrolling)) {
                        hide(event);
                    } else if (!DomHandler.isDocument(event.target)) {
                        DomHandler.absolutePosition(menuRef.current, targetRef.current);
                    }
                }
            },
            when: visibleState
        });

        const onPanelClick = (event) => {
            if (props.popup) {
                OverlayService.emit('overlay-click', {
                    originalEvent: event,
                    target: targetRef.current
                });
            }
        };

        const focusPage = React.useCallback((id) => {
            const page = slideMenuContent.current?.querySelector('[data-p-slidemenu-page-active="true"]');
            const actions = page && Array.from(page.querySelectorAll(':scope > li [data-p-slidemenu-action]')).filter((action) => action.closest('[data-p-slidemenu-page]') === page && action.tabIndex >= 0);
            const action = actions?.find((item) => item.id === id) || actions?.[0];

            (action || backward.current)?.focus();
        }, []);

        const navigateForward = (id) => {
            parentActions.current[levelState] = id;
            focusIntent.current = { id: null };
            setLevelState((prevLevel) => prevLevel + 1);
        };

        const navigateBack = () => {
            if (levelState > 0) {
                focusIntent.current = { id: parentActions.current[levelState - 1] };
                setLevelState((prevLevel) => Math.max(0, prevLevel - 1));
            }
        };

        React.useLayoutEffect(() => {
            const intent = focusIntent.current;

            if (intent) {
                focusIntent.current = null;
                focusPage(intent.id);
            }
        }, [focusPage, levelState]);

        const toggle = (event) => {
            if (props.popup) {
                visibleState ? hide(event) : show(event);
            }
        };

        const show = (event) => {
            targetRef.current = event?.currentTarget || event?.target;
            setVisibleState(true);
            props.onShow && props.onShow(event);
        };

        const hide = (event) => {
            if (event?.key === 'Escape') {
                targetRef.current?.focus();
            }

            setVisibleState(false);
            props.onHide && props.onHide(event);
        };

        const onEnter = () => {
            if (props.autoZIndex) {
                ZIndexUtils.set('menu', menuRef.current, (context && context.autoZIndex) || MantleUI.autoZIndex, props.baseZIndex || (context && context.zIndex.menu) || MantleUI.zIndex.menu);
            }

            DomHandler.addStyles(menuRef.current, { position: 'absolute', top: '0', left: '0' });
            DomHandler.absolutePosition(menuRef.current, targetRef.current);
        };

        const onEntered = () => {
            bindOverlayListener();
            focusPage();
        };

        const onExit = () => {
            targetRef.current = null;
            unbindOverlayListener();
        };

        const onExited = () => {
            ZIndexUtils.clear(menuRef.current);
            setLevelState(0);
        };

        useMountEffect(() => {
            if (!idState) {
                setIdState(UniqueComponentId());
            }
        });

        useUpdateEffect(() => {
            focusIntent.current = null;
            parentActions.current = [];
            setLevelState(0);
        }, [props.model]);

        useUpdateEffect(() => {
            props.onNavigate && props.onNavigate({ level: levelState });
        }, [levelState]);

        useUnmountEffect(() => {
            ZIndexUtils.clear(menuRef.current);
        });

        React.useImperativeHandle(ref, () => ({
            props,
            toggle,
            show,
            hide,
            navigateForward,
            navigateBack,
            setLevelState,
            getElement: () => menuRef.current
        }));

        const createBackward = () => {
            const previousIconProps = mergeProps(
                {
                    className: classNames(cx('previousIcon'), !props.backIcon && !isUnstyled() && 'p-slidemenu-direction-icon')
                },
                ptm('previousIcon')
            );
            const icon = props.backIcon || <ChevronLeftIcon {...previousIconProps} />;
            const backIcon = IconUtils.getJSXIcon(icon, { ...previousIconProps }, { props });
            const previousLabelProps = mergeProps(ptm('previousLabel'));
            const previousProps = mergeProps(
                {
                    ref: backward,
                    className: cx('previous', { levelState }),
                    role: 'button',
                    tabIndex: levelState > 0 ? 0 : -1,
                    'aria-hidden': levelState === 0 || undefined,
                    onClick: navigateBack,
                    onKeyDown: (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            navigateBack();
                        }
                    }
                },
                ptm('previous')
            );

            return (
                <div {...previousProps}>
                    {backIcon}
                    <span {...previousLabelProps}>{props.backLabel}</span>
                </div>
            );
        };

        const createElement = () => {
            const wrapperStyle = { height: props.viewportHeight + 'px' };
            const backward = createBackward();
            const rootProps = mergeProps(
                ptm('root'),
                {
                    ref: menuRef,
                    id: props.id,
                    className: classNames(props.className, cx('root')),
                    style: props.style,
                    onClick: (e) => onPanelClick(e)
                },
                SlideMenuBase.getOtherProps(props)
            );

            const wrapperProps = mergeProps(
                {
                    className: cx('wrapper'),
                    style: wrapperStyle
                },
                ptm('wrapper')
            );

            const contentProps = mergeProps(
                {
                    ref: slideMenuContent,
                    className: cx('content')
                },
                ptm('content')
            );

            const transitionProps = mergeProps(
                {
                    classNames: cx('transition'),
                    in: !props.popup || visibleState,
                    timeout: { enter: 120, exit: 100 },
                    options: props.transitionOptions,
                    unmountOnExit: true,
                    onEnter,
                    onEntered,
                    onExit,
                    onExited
                },
                ptm('transition')
            );

            return (
                <CSSTransition nodeRef={menuRef} {...transitionProps}>
                    <div {...rootProps}>
                        <div {...wrapperProps}>
                            <div {...contentProps}>
                                <SlideMenuSub
                                    id={idState}
                                    hostName="SlideMenu"
                                    menuProps={props}
                                    model={props.model}
                                    root
                                    index={0}
                                    menuWidth={props.menuWidth}
                                    effectDuration={props.effectDuration}
                                    level={levelState}
                                    parentActive
                                    onForward={navigateForward}
                                    onBack={navigateBack}
                                    easing={props.easing}
                                    isUnstyled={isUnstyled()}
                                    submenuIcon={props.submenuIcon}
                                    ptm={ptm}
                                    cx={cx}
                                    sx={sx}
                                />
                            </div>
                        </div>
                        {backward}
                    </div>
                </CSSTransition>
            );
        };

        const element = createElement();

        return props.popup ? <Portal themeInstance={() => ptm('root')['data-mantle-theme-instance']} element={element} appendTo={props.appendTo} themeRootRef={isUnstyled() ? undefined : menuRef} themeOrigin={targetRef} /> : element;
    })
);

SlideMenu.displayName = 'SlideMenu';
