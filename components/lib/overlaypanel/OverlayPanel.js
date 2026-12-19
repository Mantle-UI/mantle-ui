import * as React from 'react';
import MantleUI, { MantleContext, ariaLabel } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { CSSTransition } from '../csstransition/CSSTransition';
import { ESC_KEY_HANDLING_PRIORITIES, useMergeProps, useMountEffect, useOrderedOverlayEscapeKey, useOverlayListener, useUnmountEffect } from '../hooks/Hooks';
import { TimesIcon } from '../icons/times';
import { OverlayService } from '../overlayservice/OverlayService';
import { Portal } from '../portal/Portal';
import { Ripple } from '../ripple/Ripple';
import { DomHandler, IconUtils, UniqueComponentId, ZIndexUtils, classNames, mantleCssSelectors } from '../utils/Utils';
import { OverlayPanelBase } from './OverlayPanelBase';

export const OverlayPanel = React.forwardRef((inProps, ref) => {
    const mergeProps = useMergeProps();
    const context = React.useContext(MantleContext);
    const props = OverlayPanelBase.getProps(inProps, context);
    const [visibleState, setVisibleState] = React.useState(false);

    const { ptm, cx, sx, isUnstyled } = OverlayPanelBase.setMetaData({
        props,
        state: {
            visible: visibleState
        }
    });

    useHandleStyle(OverlayPanelBase.css.styles, isUnstyled, { name: 'overlaypanel' });

    const attributeSelector = React.useRef('');
    const overlayRef = React.useRef(null);
    const currentTargetRef = React.useRef(null);
    const panelClickEvent = React.useRef(null);
    const styleElement = React.useRef(null);
    const overlayEventListener = React.useRef(null);
    const pendingTargetRef = React.useRef(null);
    const bindOverlayTimer = React.useRef(null);
    const pendingAlignment = React.useRef(null);

    const [bindOverlayListener, unbindOverlayListener] = useOverlayListener({
        target: currentTargetRef,
        overlay: overlayRef,
        listener: (event, { type, valid }) => {
            if (type === 'outside') {
                const fromPanel = panelClickEvent.current === event;

                // Only the click that came from the panel may suppress dismissal.
                panelClickEvent.current = null;

                // A trigger switching this panel is not an outside dismissal, even before exit unbinds.
                const nextTarget = pendingTargetRef.current;
                const onPendingTrigger = nextTarget && (event.composedPath?.().includes(nextTarget) || nextTarget.contains?.(event.target));

                if (valid && props.dismissable && !fromPanel && !onPendingTrigger) {
                    hide();
                }
            } else if (valid) {
                if (context ? context.hideOverlaysOnDocumentScrolling : MantleUI.hideOverlaysOnDocumentScrolling) {
                    hide();
                } else if (!DomHandler.isDocument(event.target)) {
                    align();
                }
            }
        },
        when: visibleState
    });

    useOrderedOverlayEscapeKey({
        callback: () => {
            hide();
        },
        when: visibleState && props.closeOnEscape,
        ownerDocument: props.appendTo?.ownerDocument || currentTargetRef.current?.ownerDocument,
        priority: ESC_KEY_HANDLING_PRIORITIES.OVERLAY_PANEL
    });

    const isOutsideClicked = (target) => {
        return overlayRef && overlayRef.current && !(overlayRef.current.isSameNode(target) || overlayRef.current.contains(target));
    };

    const resolveTarget = (event, target) => target || event?.currentTarget || event?.target;

    const onCloseClick = (event) => {
        hide();

        event.preventDefault();
    };

    const markPanelClick = (event) => {
        panelClickEvent.current = event.nativeEvent ?? event;
    };

    const onPanelClick = (event) => {
        markPanelClick(event);

        OverlayService.emit('overlay-click', {
            originalEvent: event,
            target: currentTargetRef.current
        });
    };

    const onContentClick = markPanelClick;

    const toggle = (event, target) => {
        const nextTarget = resolveTarget(event, target);

        if (pendingTargetRef.current) {
            // The latest trigger owns the pending reopen; clicking it again cancels it.
            pendingTargetRef.current = pendingTargetRef.current === nextTarget ? null : nextTarget;
        } else if (visibleState) {
            if (currentTargetRef.current && currentTargetRef.current !== nextTarget) {
                pendingTargetRef.current = nextTarget;
            }

            close();
        } else {
            show(event, target);
        }
    };

    const openAt = (target) => {
        // A close button click can bubble through the panel after the old session closed.
        panelClickEvent.current = null;
        currentTargetRef.current = target;
        setVisibleState(true);

        if (!overlayEventListener.current) {
            overlayEventListener.current = (e) => {
                if (e.originalEvent && !isOutsideClicked(e.target)) {
                    markPanelClick(e.originalEvent);
                }
            };

            OverlayService.on('overlay-click', overlayEventListener.current);
        }
    };

    const show = (event, target) => {
        const nextTarget = resolveTarget(event, target);

        pendingTargetRef.current = null;

        if (visibleState) {
            currentTargetRef.current = nextTarget;
            align();
            scheduleAlignment();
        } else {
            openAt(nextTarget);
        }
    };

    const close = () => {
        panelClickEvent.current = null;
        setVisibleState(false);

        OverlayService.off('overlay-click', overlayEventListener.current);
        overlayEventListener.current = null;
    };

    const hide = () => {
        pendingTargetRef.current = null;
        close();
    };

    const onEnter = () => {
        overlayRef.current.setAttribute(attributeSelector.current, '');
        ZIndexUtils.set('overlay', overlayRef.current, (context && context.autoZIndex) || MantleUI.autoZIndex, (context && context.zIndex.overlay) || MantleUI.zIndex.overlay);
        DomHandler.addStyles(overlayRef.current, { position: 'absolute', top: '0', left: '0' });
        align();
        scheduleAlignment();
    };

    const onEntered = () => {
        align();
        cancelOverlayBind();
        /**
         * With cssTransition=false, onEntered may run synchronously before visibleState updates, causing the outside-click listener not to bind.
         * Fix: defer the binding to the next tick so it runs with the latest state (when=true). (issue: #8183)
         */
        bindOverlayTimer.current = setTimeout(() => {
            bindOverlayTimer.current = null;
            bindOverlayListener();
        });

        props.onShow && props.onShow();
    };

    const onExit = () => {
        cancelAlignment();
        cancelOverlayBind();
        unbindOverlayListener();
    };

    const cancelOverlayBind = () => {
        if (bindOverlayTimer.current) {
            clearTimeout(bindOverlayTimer.current);
            bindOverlayTimer.current = null;
        }
    };

    const onExited = () => {
        ZIndexUtils.clear(overlayRef.current);

        const nextTarget = pendingTargetRef.current;

        props.onHide && props.onHide();

        if (nextTarget && pendingTargetRef.current === nextTarget) {
            pendingTargetRef.current = null;

            if (nextTarget.isConnected !== false) {
                openAt(nextTarget);
            }
        }
    };

    const cancelAlignment = () => {
        const pending = pendingAlignment.current;

        if (pending) {
            pending.view.cancelAnimationFrame(pending.frame);
            pendingAlignment.current = null;
        }
    };

    const scheduleAlignment = () => {
        cancelAlignment();

        const overlay = overlayRef.current;
        const target = currentTargetRef.current;
        const view = overlay?.ownerDocument.defaultView;

        if (view?.requestAnimationFrame) {
            const frame = view.requestAnimationFrame(() => {
                pendingAlignment.current = null;

                // Portal styling can settle after the initial transition measurement.
                if (overlayRef.current === overlay && currentTargetRef.current === target && target?.isConnected !== false) {
                    align();
                }
            });

            pendingAlignment.current = { view, frame };
        }
    };

    const align = () => {
        const overlay = overlayRef.current;
        const target = currentTargetRef.current;

        if (target && overlay) {
            DomHandler.absolutePosition(overlay, target);

            const containerOffset = DomHandler.getOffset(overlay);
            const targetOffset = DomHandler.getOffset(target);
            const arrowLeft = Math.max(0, targetOffset.left - containerOffset.left);
            // CSSOM may expand 'bottom' to 'center bottom'.
            const flipped = overlay.style.transformOrigin.split(/\s+/).includes('bottom');

            overlay.style.setProperty('--overlayArrowLeft', `${arrowLeft}px`);
            overlay.setAttribute('data-p-overlaypanel-flipped', String(flipped));
            DomHandler.toggleClass(overlay, 'p-overlaypanel-flipped', flipped);
        }
    };

    const createStyle = () => {
        if (!styleElement.current) {
            styleElement.current = DomHandler.createInlineStyle((context && context.nonce) || MantleUI.nonce, context && context.styleContainer);

            let innerHTML = '';

            for (let breakpoint in props.breakpoints) {
                innerHTML =
                    innerHTML +
                    `
                    @media screen and (max-width: ${breakpoint}) {
                        .mantle-overlaypanel[${attributeSelector.current}] {
                            width: ${props.breakpoints[breakpoint]};
                        }
                    }
                `;
            }

            styleElement.current.innerHTML = mantleCssSelectors(innerHTML);
        }
    };

    useMountEffect(() => {
        attributeSelector.current = UniqueComponentId();

        if (props.breakpoints) {
            createStyle();
        }
    });

    useUnmountEffect(() => {
        cancelAlignment();
        cancelOverlayBind();
        pendingTargetRef.current = null;

        styleElement.current = DomHandler.removeInlineStyle(styleElement.current);

        if (overlayEventListener.current) {
            OverlayService.off('overlay-click', overlayEventListener.current);
            overlayEventListener.current = null;
        }

        ZIndexUtils.clear(overlayRef.current);
    });

    React.useImperativeHandle(ref, () => ({
        props,
        toggle,
        show,
        hide,
        align,
        isVisible: () => visibleState,
        getElement: () => overlayRef.current
    }));

    const createCloseIcon = () => {
        const closeIconProps = mergeProps(
            {
                className: cx('closeIcon'),
                'aria-hidden': true
            },
            ptm('closeIcon')
        );
        const icon = props.closeIcon || <TimesIcon {...closeIconProps} />;
        const closeIcon = IconUtils.getJSXIcon(icon, { ...closeIconProps }, { props });
        const closeButtonProps = mergeProps(
            {
                type: 'button',
                className: cx('closeButton'),
                onClick: (e) => onCloseClick(e),
                'aria-label': props.ariaCloseLabel || ariaLabel('close')
            },
            ptm('closeButton')
        );

        if (props.showCloseIcon) {
            return (
                <button {...closeButtonProps}>
                    {closeIcon}
                    <Ripple />
                </button>
            );
        }

        return null;
    };

    const createElement = () => {
        const closeIcon = createCloseIcon();
        const rootProps = mergeProps(
            ptm('root'),
            {
                id: props.id,
                className: classNames(props.className, cx('root', { context })),
                style: props.style,
                onClick: (e) => onPanelClick(e)
            },
            OverlayPanelBase.getOtherProps(props)
        );

        const contentProps = mergeProps(
            {
                className: cx('content'),
                onClick: (e) => onContentClick(e),
                onMouseDown: onContentClick
            },
            OverlayPanelBase.getOtherProps(props),
            ptm('content')
        );

        const transitionProps = mergeProps(
            {
                classNames: cx('transition'),
                in: visibleState,
                timeout: { enter: 120, exit: 100 },
                options: props.transitionOptions,
                unmountOnExit: true,
                onEnter: onEnter,
                onEntered: onEntered,
                onExit: onExit,
                onExited: onExited
            },
            ptm('transition')
        );

        return (
            <CSSTransition nodeRef={overlayRef} {...transitionProps}>
                <div ref={overlayRef} {...rootProps}>
                    <div {...contentProps}>{props.children}</div>
                    {closeIcon}
                </div>
            </CSSTransition>
        );
    };

    const element = createElement();

    return <Portal themeInstance={() => ptm('root')['data-mantle-theme-instance']} element={element} appendTo={props.appendTo} themeRootRef={isUnstyled() ? undefined : overlayRef} themeOrigin={currentTargetRef} />;
});

OverlayPanel.displayName = 'OverlayPanel';
