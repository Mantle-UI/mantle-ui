import * as React from 'react';
import MantleUI, { MantleContext, localeOption } from '../api/Api';
import { Button } from '../button/Button';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { CSSTransition } from '../csstransition/CSSTransition';
import { useDialogEscapeKey, useMergeProps, useOverlayListener, useUnmountEffect, useUpdateEffect } from '../hooks/Hooks';
import { OverlayService } from '../overlayservice/OverlayService';
import { Portal } from '../portal/Portal';
import { DomHandler, IconUtils, ObjectUtils, ZIndexUtils, classNames } from '../utils/Utils';
import { ConfirmPopupBase } from './ConfirmPopupBase';

export const confirmPopup = (props = {}) => {
    props = { ...props, ...{ visible: props.visible === undefined ? true : props.visible } };
    props.visible && OverlayService.emit('confirm-popup', props);

    let address = { group: props.group, tagKey: props.tagKey };

    const show = (updatedProps = {}) => {
        const request = { ...props, ...updatedProps, visible: true };

        address = { group: request.group, tagKey: request.tagKey };
        OverlayService.emit('confirm-popup', request);
    };

    const hide = () => {
        OverlayService.emit('confirm-popup', { ...address, visible: false });
    };

    return { show, hide };
};

export const ConfirmPopup = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = ConfirmPopupBase.getProps(inProps, context);

        const [visibleState, setVisibleState] = React.useState(props.visible);
        const visibleRef = React.useRef(props.visible);
        const [reshowState, setReshowState] = React.useState(false);
        const metaData = {
            props,
            state: {
                visible: visibleState,
                reshow: reshowState
            }
        };
        const { ptm, cx, isUnstyled } = ConfirmPopupBase.setMetaData(metaData);

        useHandleStyle(ConfirmPopupBase.css.styles, isUnstyled, { name: 'confirmpopup' });

        const overlayRef = React.useRef(null);
        const flippedResizeObserver = React.useRef(null);
        const acceptBtnRef = React.useRef(null);
        const rejectBtnRef = React.useRef(null);
        const isPanelClicked = React.useRef(false);
        const overlayEventListener = React.useRef(null);
        const confirmProps = React.useRef(null);
        const focusElementOnHide = React.useRef(null);
        const activeAction = React.useRef(null);
        const closingRef = React.useRef(false);
        const getCurrentProps = () => confirmProps.current || props;
        const getPropValue = (key) => (confirmProps.current || props)[key];
        const callbackFromProp = (key, ...param) => ObjectUtils.getPropValue(getPropValue(key), param);

        const acceptLabel = getPropValue('acceptLabel') || localeOption('accept');
        const rejectLabel = getPropValue('rejectLabel') || localeOption('reject');
        const dismissable = confirmProps.current?.dismissable ?? props.dismissable;
        const closeOnEscape = confirmProps.current?.closeOnEscape ?? props.closeOnEscape;
        const isCloseOnEscape = closeOnEscape && visibleState;

        useDialogEscapeKey({
            callback: () => {
                hide('hide');
            },
            when: isCloseOnEscape
        });

        const [bindOverlayListener, unbindOverlayListener] = useOverlayListener({
            target: getPropValue('target'),
            overlay: overlayRef,
            listener: (event, { type, valid }) => {
                if (valid) {
                    if (type === 'outside') {
                        if (dismissable && !isPanelClicked.current) {
                            hide('hide');
                        }

                        isPanelClicked.current = false;
                    } else if (context ? context.hideOverlaysOnDocumentScrolling : MantleUI.hideOverlaysOnDocumentScrolling) {
                        hide('hide');
                    } else if (!DomHandler.isDocument(event.target)) {
                        align();
                    }
                }
            },
            when: visibleState
        });

        const onPanelClick = (event) => {
            isPanelClicked.current = true;

            OverlayService.emit('overlay-click', {
                originalEvent: event,
                target: getPropValue('target')
            });
        };

        const accept = () => {
            if (!activeAction.current) {
                activeAction.current = 'accept';
                callbackFromProp('accept');
                hide('accept');
            }
        };

        const reject = () => {
            if (!activeAction.current) {
                activeAction.current = 'reject';
                callbackFromProp('reject');
                hide('reject');
            }
        };

        const show = () => {
            const currentProps = getCurrentProps();

            setReshowState(false);

            if (currentProps.group === props.group) {
                visibleRef.current = true;
                setVisibleState(true);
                activeAction.current = null;
                closingRef.current = false;

                overlayEventListener.current = (e) => {
                    !isOutsideClicked(e.target) && (isPanelClicked.current = true);
                };

                OverlayService.on('overlay-click', overlayEventListener.current);

                // Remember the focused element before we opened the dialog
                // so we can return focus to it once we close the dialog.
                focusElementOnHide.current = document.activeElement;
            }
        };

        const hide = (result) => {
            visibleRef.current = false;
            setVisibleState(false);
            OverlayService.off('overlay-click', overlayEventListener.current);
            overlayEventListener.current = null;

            if (result && !closingRef.current) {
                closingRef.current = true;
                callbackFromProp('onHide', result);
            }

            DomHandler.focus(focusElementOnHide.current);
            focusElementOnHide.current = null;
        };

        const onEnter = () => {
            ZIndexUtils.set('overlay', overlayRef.current, (context && context.autoZIndex) || MantleUI.autoZIndex, (context && context.zIndex.overlay) || MantleUI.zIndex.overlay);
            DomHandler.addStyles(overlayRef.current, { position: 'absolute', top: '0', left: '0' });
            align();
        };

        const disconnectFlippedResizeObserver = () => {
            flippedResizeObserver.current?.disconnect();
            flippedResizeObserver.current = null;
        };

        const observeFlippedBodyPopup = () => {
            disconnectFlippedResizeObserver();

            const target = getPropValue('target');
            const overlay = overlayRef.current;
            const ownerDocument = target?.ownerDocument;

            if (!overlay || !ownerDocument || ownerDocument !== document || isUnstyled() || overlay.parentElement !== ownerDocument.body || !DomHandler.hasClass(overlay, 'p-confirm-popup-flipped')) {
                return;
            }

            // Right-edge placement can rewrap the content after the initial flip measured its height.
            const reconcile = () => {
                if (!visibleRef.current || overlayRef.current !== overlay || target !== getPropValue('target') || !overlay.isConnected || !overlay.style.transformOrigin.endsWith('bottom')) {
                    return;
                }

                const { top } = DomHandler.getOffset(target);
                const finalTop = Math.max(DomHandler.getWindowScrollTop(), top - overlay.offsetHeight);

                if (Number.parseFloat(overlay.style.top) !== finalTop) {
                    overlay.style.top = finalTop + 'px';
                }
            };

            reconcile();

            const ResizeObserver = ownerDocument.defaultView?.ResizeObserver;

            if (ResizeObserver) {
                flippedResizeObserver.current = new ResizeObserver(reconcile);
                flippedResizeObserver.current.observe(overlay);
            }
        };

        const onEntered = () => {
            bindOverlayListener();

            const defaultFocus = getPropValue('defaultFocus');

            if (defaultFocus === undefined || defaultFocus === 'accept') {
                acceptBtnRef.current && acceptBtnRef.current.focus();
            }

            if (defaultFocus === 'reject') {
                rejectBtnRef.current && rejectBtnRef.current.focus();
            }

            observeFlippedBodyPopup();
            callbackFromProp('onShow');
        };

        const onExit = () => {
            disconnectFlippedResizeObserver();
            unbindOverlayListener();
        };

        const onExited = () => {
            ZIndexUtils.clear(overlayRef.current);
            isPanelClicked.current = false;
        };

        const align = () => {
            if (getPropValue('target')) {
                DomHandler.absolutePosition(overlayRef.current, getPropValue('target'));

                const containerOffset = DomHandler.getOffset(overlayRef.current);
                const targetOffset = DomHandler.getOffset(getPropValue('target'));
                let arrowLeft = 0;

                if (containerOffset.left < targetOffset.left) {
                    arrowLeft = targetOffset.left - containerOffset.left;
                }

                overlayRef.current.style.setProperty('--overlayArrowLeft', `${arrowLeft}px`);

                if (containerOffset.top < targetOffset.top) {
                    !isUnstyled() && DomHandler.addClass(overlayRef.current, 'p-confirm-popup-flipped');
                }
            }
        };

        const isOutsideClicked = (target) => {
            return overlayRef && overlayRef.current && !(overlayRef.current.isSameNode(target) || overlayRef.current.contains(target));
        };

        const confirm = (updatedProps) => {
            if (updatedProps.tagKey === props.tagKey && updatedProps.group === props.group) {
                if (updatedProps.visible === false) {
                    if (visibleRef.current) {
                        hide(activeAction.current ?? 'hide');
                    }

                    return;
                }

                const isVisibleChanged = visibleState !== updatedProps.visible;
                const targetChanged = getPropValue('target') !== updatedProps.target;

                if (targetChanged && !props.target) {
                    hide();
                    confirmProps.current = updatedProps;
                    setReshowState(true);
                } else if (isVisibleChanged) {
                    confirmProps.current = updatedProps;
                    updatedProps.visible ? show() : hide();
                }
            }
        };

        React.useEffect(() => {
            props.visible ? show() : hide();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [props.visible]);

        React.useEffect(() => {
            if (!props.target && !props.message) {
                OverlayService.on('confirm-popup', confirm);
            }

            return () => {
                OverlayService.off('confirm-popup', confirm);
            };
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [props.target]);

        useUpdateEffect(() => {
            reshowState && show();
        }, [reshowState]);

        useUnmountEffect(() => {
            disconnectFlippedResizeObserver();

            if (overlayEventListener.current) {
                OverlayService.off('overlay-click', overlayEventListener.current);
                overlayEventListener.current = null;
            }

            OverlayService.off('confirm-popup', confirm);
            ZIndexUtils.clear(overlayRef.current);
        });

        React.useImperativeHandle(ref, () => ({
            props,
            confirm: (request) => confirm({ group: props.group, tagKey: props.tagKey, ...request })
        }));

        const createContent = () => {
            const currentProps = getCurrentProps();
            const message = ObjectUtils.getJSXElement(getPropValue('message'), currentProps);

            const iconProps = mergeProps(
                {
                    className: cx('icon')
                },
                ptm('icon')
            );

            const icon = IconUtils.getJSXIcon(getPropValue('icon'), { ...iconProps }, { props: currentProps });
            const messageProps = mergeProps(
                {
                    className: cx('message')
                },
                ptm('message')
            );

            const contentProps = mergeProps(
                {
                    className: cx('content')
                },
                ptm('content')
            );

            return (
                <div {...contentProps}>
                    {icon}
                    <span {...messageProps}>{message}</span>
                </div>
            );
        };

        const createFooter = () => {
            const acceptClassName = classNames('p-confirm-popup-accept p-button-sm', getPropValue('acceptClassName'));
            const rejectClassName = classNames(
                'p-confirm-popup-reject p-button-sm',
                {
                    'p-button-text': !getPropValue('rejectClassName')
                },
                getPropValue('rejectClassName')
            );

            const footerProps = mergeProps(
                {
                    className: cx('footer')
                },
                ptm('footer')
            );

            const rejectButtonProps = mergeProps({
                ref: rejectBtnRef,
                label: rejectLabel,
                icon: getPropValue('rejectIcon'),
                className: cx('rejectButton', { getPropValue }),
                onClick: reject,
                pt: ptm('rejectButton'),
                unstyled: props.unstyled,
                __parentMetadata: {
                    parent: metaData
                }
            });

            const acceptButtonProps = mergeProps({
                ref: acceptBtnRef,
                label: acceptLabel,
                icon: getPropValue('acceptIcon'),
                className: cx('acceptButton', { getPropValue }),
                onClick: accept,
                pt: ptm('acceptButton'),
                unstyled: props.unstyled,
                __parentMetadata: {
                    parent: metaData
                }
            });

            const content = (
                <div {...footerProps}>
                    <Button {...rejectButtonProps} />
                    <Button {...acceptButtonProps} />
                </div>
            );

            if (getPropValue('footer')) {
                const defaultContentOptions = {
                    accept,
                    reject,
                    className: classNames('p-confirm-popup-footer'),
                    acceptClassName,
                    rejectClassName,
                    acceptLabel,
                    rejectLabel,
                    element: content,
                    props: getCurrentProps()
                };

                return ObjectUtils.getJSXElement(getPropValue('footer'), defaultContentOptions);
            }

            return content;
        };

        const rootProps = mergeProps(
            ptm('root'),
            {
                ref: overlayRef,
                id: getPropValue('id'),
                className: classNames(props.className, cx('root', { context, getPropValue })),
                style: getPropValue('style'),
                onClick: onPanelClick
            },
            ConfirmPopupBase.getOtherProps(props)
        );

        const transitionProps = mergeProps(
            {
                classNames: cx('transition'),
                in: visibleState,
                timeout: { enter: 120, exit: 100 },
                options: getPropValue('transitionOptions'),
                unmountOnExit: true,
                onEnter,
                onEntered,
                onExit,
                onExited
            },
            ptm('transition')
        );

        const createTemplateElement = () => {
            const currentProps = getCurrentProps();
            const message = ObjectUtils.getJSXElement(getPropValue('message'), currentProps);
            const templateElementProps = {
                message,
                acceptBtnRef,
                rejectBtnRef,
                hide
            };

            return (
                <CSSTransition nodeRef={overlayRef} {...transitionProps}>
                    <div {...rootProps}>{ObjectUtils.getJSXElement(inProps.content, templateElementProps)}</div>
                </CSSTransition>
            );
        };

        const createElement = () => {
            const content = createContent();
            const footer = createFooter();

            return (
                <CSSTransition nodeRef={overlayRef} {...transitionProps}>
                    <div {...rootProps}>
                        {content}
                        {footer}
                    </div>
                </CSSTransition>
            );
        };

        const element = inProps?.content ? createTemplateElement() : createElement();

        return (
            <Portal
                themeInstance={() => ptm('root')['data-mantle-theme-instance']}
                element={element}
                appendTo={getPropValue('appendTo')}
                themeRootRef={isUnstyled() ? undefined : overlayRef}
                themeOrigin={() => getPropValue('target')}
                visible={getPropValue('visible')}
            />
        );
    })
);

ConfirmPopup.displayName = 'ConfirmPopup';
