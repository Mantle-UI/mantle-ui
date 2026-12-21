import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useMountEffect } from '../hooks/Hooks';
import { DomHandler, UniqueComponentId, classNames } from '../utils/Utils';
import { ScrollPanelBase } from './ScrollPanelBase';

export const ScrollPanel = React.forwardRef((inProps, ref) => {
    const mergeProps = useMergeProps();
    const context = React.useContext(MantleContext);
    const props = ScrollPanelBase.getProps(inProps, context);
    const [idState, setIdState] = React.useState(props.id);

    const { ptm, cx, isUnstyled } = ScrollPanelBase.setMetaData({
        props
    });

    useHandleStyle(ScrollPanelBase.css.styles, isUnstyled, { name: 'scrollpanel' });

    const containerRef = React.useRef(null);
    const contentRef = React.useRef(null);
    const xBarRef = React.useRef(null);
    const yBarRef = React.useRef(null);
    const [lastScrollLeft, setLastScrollLeft] = React.useState(0);
    const [lastScrollTop, setLastScrollTop] = React.useState(0);
    const isXBarClicked = React.useRef(false);
    const isYBarClicked = React.useRef(false);
    const lastPageX = React.useRef(null);
    const lastPageY = React.useRef(null);
    const scrollXRatio = React.useRef(null);
    const scrollYRatio = React.useRef(null);
    const frame = React.useRef(null);
    const barFrame = React.useRef(null);
    const contentId = idState + '_content';

    const calculateContainerHeight = () => {
        const containerStyles = getComputedStyle(containerRef.current);
        const xBarStyles = getComputedStyle(xBarRef.current);
        const pureContainerHeight = DomHandler.getHeight(containerRef.current) - parseInt(xBarStyles.height, 10);

        if (containerStyles['max-height'] !== 'none' && pureContainerHeight === 0) {
            if (contentRef.current.offsetHeight + parseInt(xBarStyles.height, 10) > parseInt(containerStyles['max-height'], 10)) {
                containerRef.current.style.height = containerStyles['max-height'];
            } else {
                containerRef.current.style.height =
                    contentRef.current.offsetHeight + parseFloat(containerStyles.paddingTop) + parseFloat(containerStyles.paddingBottom) + parseFloat(containerStyles.borderTopWidth) + parseFloat(containerStyles.borderBottomWidth) + 'px';
            }
        }
    };

    const moveBar = React.useCallback(() => {
        const ownerWindow = contentRef.current?.ownerDocument.defaultView;

        if (barFrame.current !== null || !ownerWindow) {
            return;
        }

        barFrame.current = ownerWindow.requestAnimationFrame(() => {
            barFrame.current = null;

            const content = contentRef.current;
            const container = containerRef.current;
            const xBar = xBarRef.current;
            const yBar = yBarRef.current;

            if (!content || !container || !xBar || !yBar) {
                return;
            }

            const { clientWidth, scrollWidth, scrollLeft, clientHeight, scrollHeight, scrollTop } = content;
            const width = container.clientWidth;
            const height = container.clientHeight;
            const maxX = scrollWidth - clientWidth;
            const maxY = scrollHeight - clientHeight;
            const hiddenX = maxX <= 0;
            const hiddenY = maxY <= 0;

            DomHandler.toggleClass(xBar, 'p-scrollpanel-hidden', hiddenX);
            DomHandler.toggleClass(yBar, 'p-scrollpanel-hidden', hiddenY);

            if (!hiddenX) {
                const thumbWidth = Math.max((clientWidth / scrollWidth) * 100, 10) + '%';

                if (xBar.style.width !== thumbWidth) {
                    xBar.style.width = thumbWidth;
                }
            }

            if (!hiddenY) {
                const thumbHeight = Math.max((clientHeight / scrollHeight) * 100, 10) + '%';

                if (yBar.style.height !== thumbHeight) {
                    yBar.style.height = thumbHeight;
                }
            }

            // Map native scrolling to the actual thumb travel, including CSS minima.
            const travelX = Math.max(0, width - xBar.getBoundingClientRect().width);
            const travelY = Math.max(0, height - yBar.getBoundingClientRect().height);
            const barHeight = xBar.clientHeight;
            const rtl = ownerWindow.getComputedStyle(content).direction === 'rtl';

            scrollXRatio.current = hiddenX ? 0 : travelX / maxX;
            scrollYRatio.current = hiddenY ? 0 : travelY / maxY;

            if (!hiddenX) {
                const nativeLeft = rtl ? Math.min(0, Math.max(-maxX, scrollLeft)) : Math.max(0, Math.min(maxX, scrollLeft));

                DomHandler.applyStyle(xBar, {
                    left: nativeLeft * scrollXRatio.current + 'px',
                    bottom: barHeight - height + 'px'
                });
            }

            if (!hiddenY) {
                DomHandler.applyStyle(yBar, {
                    top: Math.max(0, Math.min(maxY, scrollTop)) * scrollYRatio.current - barHeight + 'px',
                    right: (rtl ? width - yBar.clientWidth : yBar.clientWidth - width) + 'px'
                });
            }
        });
    }, []);

    const onScroll = (event) => {
        if (lastScrollLeft !== event.target.scrollLeft) {
            setLastScrollLeft(event.target.scrollLeft);
        } else if (lastScrollTop !== event.target.scrollTop) {
            setLastScrollTop(event.target.scrollTop);
        }

        moveBar();
    };

    const onYBarMouseDown = (event) => {
        isYBarClicked.current = true;
        lastPageY.current = event.pageY;
        DomHandler.addClass(yBarRef.current, 'p-scrollpanel-grabbed');
        DomHandler.addClass(document.body, 'p-scrollpanel-grabbed');

        document.addEventListener('mousemove', onDocumentMouseMove);
        document.addEventListener('mouseup', onDocumentMouseUp);
        event.preventDefault();
    };

    const onXBarMouseDown = (event) => {
        isXBarClicked.current = true;
        lastPageX.current = event.pageX;
        DomHandler.addClass(xBarRef.current, 'p-scrollpanel-grabbed');
        DomHandler.addClass(document.body, 'p-scrollpanel-grabbed');

        document.addEventListener('mousemove', onDocumentMouseMove);
        document.addEventListener('mouseup', onDocumentMouseUp);
        event.preventDefault();
    };

    const onDocumentMouseMove = (event) => {
        if (isXBarClicked.current) {
            onMouseMoveForXBar(event);
        } else if (isYBarClicked.current) {
            onMouseMoveForYBar(event);
        } else {
            onMouseMoveForXBar(event);
            onMouseMoveForYBar(event);
        }
    };

    const onMouseMoveForXBar = (event) => {
        const deltaX = event.pageX - lastPageX.current;

        lastPageX.current = event.pageX;

        frame.current =
            contentRef.current?.ownerDocument.defaultView?.requestAnimationFrame(() => {
                if (contentRef.current && scrollXRatio.current > 0) {
                    contentRef.current.scrollLeft += deltaX / scrollXRatio.current;
                }
            }) ?? null;
    };

    const onMouseMoveForYBar = (event) => {
        const deltaY = event.pageY - lastPageY.current;

        lastPageY.current = event.pageY;

        frame.current =
            contentRef.current?.ownerDocument.defaultView?.requestAnimationFrame(() => {
                if (contentRef.current && scrollYRatio.current > 0) {
                    contentRef.current.scrollTop += deltaY / scrollYRatio.current;
                }
            }) ?? null;
    };

    const onDocumentMouseUp = (event) => {
        DomHandler.removeClass(yBarRef.current, 'p-scrollpanel-grabbed');
        DomHandler.removeClass(xBarRef.current, 'p-scrollpanel-grabbed');
        DomHandler.removeClass(document.body, 'p-scrollpanel-grabbed');

        document.removeEventListener('mousemove', onDocumentMouseMove);
        document.removeEventListener('mouseup', onDocumentMouseUp);
        isXBarClicked.current = false;
        isYBarClicked.current = false;
    };

    const onKeyDown = (event) => {
        const horizontal = event.currentTarget === xBarRef.current;
        let delta;

        switch (event.code) {
            case 'ArrowRight':
                delta = horizontal ? props.step : 0;
                break;
            case 'ArrowLeft':
                delta = horizontal ? -props.step : 0;
                break;
            case 'ArrowDown':
                delta = horizontal ? 0 : props.step;
                break;
            case 'ArrowUp':
                delta = horizontal ? 0 : -props.step;
                break;
            default:
                return;
        }

        if (delta) {
            contentRef.current[horizontal ? 'scrollLeft' : 'scrollTop'] += delta;
            moveBar();
        }

        event.preventDefault();
    };

    const refresh = () => {
        moveBar();
    };

    useMountEffect(() => {
        if (!props.id) {
            setIdState(UniqueComponentId());
        }

        calculateContainerHeight();
    });

    React.useEffect(() => {
        const container = containerRef.current;
        const content = contentRef.current;
        const ownerWindow = content.ownerDocument.defaultView;
        const resize = ownerWindow.ResizeObserver && new ownerWindow.ResizeObserver(moveBar);
        let children = new Set();

        const observeChildren = () => {
            const next = new Set(content.children);

            for (const child of children) {
                if (!next.has(child)) {
                    resize.unobserve(child);
                }
            }

            for (const child of next) {
                if (!children.has(child)) {
                    resize.observe(child);
                }
            }

            children = next;
            moveBar();
        };

        const mutation = resize && ownerWindow.MutationObserver && new ownerWindow.MutationObserver(observeChildren);

        if (resize) {
            resize.observe(container);
            resize.observe(content);
            observeChildren();
            mutation?.observe(content, { childList: true });
        }

        ownerWindow.addEventListener('resize', moveBar);
        moveBar();

        return () => {
            ownerWindow.removeEventListener('resize', moveBar);
            mutation?.disconnect();
            resize?.disconnect();

            if (barFrame.current !== null) {
                ownerWindow.cancelAnimationFrame(barFrame.current);
                barFrame.current = null;
            }

            if (frame.current !== null) {
                ownerWindow.cancelAnimationFrame(frame.current);
            }
        };
    }, [moveBar]);

    React.useEffect(() => {
        moveBar();
    }, [moveBar, props.dir]);

    React.useImperativeHandle(ref, () => ({
        props,
        refresh,
        getElement: () => containerRef.current,
        getContent: () => contentRef.current,
        getXBar: () => xBarRef.current,
        getYBar: () => yBarRef.current
    }));

    const rootProps = mergeProps(
        ptm('root'),
        {
            id: props.id,
            ref: containerRef,
            style: props.style,
            className: classNames(props.className, cx('root'))
        },
        ScrollPanelBase.getOtherProps(props)
    );

    const wrapperProps = mergeProps(
        {
            className: cx('wrapper')
        },
        ptm('wrapper')
    );

    const contentProps = mergeProps(
        {
            className: cx('content'),
            onScroll: onScroll,
            onMouseEnter: moveBar
        },
        ptm('content')
    );

    const barXProps = mergeProps(
        {
            ref: xBarRef,
            role: 'scrollbar',
            className: cx('barx'),
            tabIndex: 0,
            'aria-valuenow': lastScrollTop,
            'aria-controls': contentId,
            'aria-orientation': 'horizontal',
            onKeyDown: onKeyDown,
            onMouseDown: onXBarMouseDown
        },
        ptm('barx')
    );

    const barYProps = mergeProps(
        {
            ref: yBarRef,
            role: 'scrollbar',
            className: cx('bary'),
            tabIndex: 0,
            'aria-valuenow': lastScrollLeft,
            'aria-controls': contentId,
            'aria-orientation': 'vertical',
            onKeyDown: onKeyDown,
            onMouseDown: onYBarMouseDown
        },
        ptm('bary')
    );

    return (
        <div {...rootProps}>
            <div {...wrapperProps}>
                <div ref={contentRef} {...contentProps}>
                    {props.children}
                </div>
            </div>
            <div {...barXProps} />
            <div {...barYProps} />
        </div>
    );
});

ScrollPanel.displayName = 'ScrollPanel';
