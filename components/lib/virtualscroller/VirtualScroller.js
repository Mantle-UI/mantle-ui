import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useEventListener, useMergeProps, usePrevious, useResizeListener, useStyle, useUpdateEffect } from '../hooks/Hooks';
import { SpinnerIcon } from '../icons/spinner';
import { DomHandler, IconUtils, ObjectUtils, classNames } from '../utils/Utils';
import { VirtualScrollerBase } from './VirtualScrollerBase';

const VirtualScrollerView = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = VirtualScrollerBase.getProps(inProps, context);
        const prevProps = usePrevious(inProps) || {};

        const vertical = props.orientation === 'vertical';
        const horizontal = props.orientation === 'horizontal';
        const both = props.orientation === 'both';

        const initialIndex = both ? { rows: 0, cols: 0 } : 0;
        const [{ first: firstState, last: lastState }, setRange] = React.useState(() => ({ first: initialIndex, last: initialIndex }));
        const pageRef = React.useRef(0);
        const [numItemsInViewportState, setNumItemsInViewportState] = React.useState(both ? { rows: 0, cols: 0 } : 0);
        const [numToleratedItemsState, setNumToleratedItemsState] = React.useState(props.numToleratedItems);
        const [loadingPropState, setLoadingState] = React.useState(props.loading || false);
        const [scrollLoading, setScrollLoading] = React.useState(false);
        const useScrollLoader = props.showLoader && (!props.lazy || props.loading === undefined);
        const loadingState = loadingPropState || (useScrollLoader && scrollLoading);
        const [loaderArrState, setLoaderArrState] = React.useState([]);
        const { ptm, isUnstyled } = VirtualScrollerBase.setMetaData({
            props,
            state: {
                first: firstState,
                last: lastState,
                page: pageRef.current,
                numItemsInViewport: numItemsInViewportState,
                numToleratedItems: numToleratedItemsState,
                loading: loadingState,
                loaderArr: loaderArrState
            }
        });

        useStyle(VirtualScrollerBase.css.styles, { name: 'virtualscroller' });
        useStyle(VirtualScrollerBase.css.styledSizing, { name: 'virtualscroller-sizing', manual: isUnstyled() });
        useHandleStyle('', isUnstyled, { name: 'virtualscroller', styled: true });
        const elementRef = React.useRef(null);
        const contentRef = React.useRef(null);
        const spacerRef = React.useRef(null);
        const stickyRef = React.useRef(null);
        const lastScrollPos = React.useRef(both ? { top: 0, left: 0 } : 0);
        const scrollTimeout = React.useRef(null);
        const resizeTimeout = React.useRef(null);
        const contentStyle = React.useRef({});
        const spacerStyle = React.useRef({});
        const defaultWidth = React.useRef(null);
        const defaultHeight = React.useRef(null);
        const defaultContentWidth = React.useRef(null);
        const defaultContentHeight = React.useRef(null);
        const isItemRangeChanged = React.useRef(false);
        const lazyLoadState = React.useRef(null);
        const viewInitialized = React.useRef(false);

        const [bindWindowResizeListener] = useResizeListener({ listener: (event) => onResize(event), when: !props.disabled });
        const [bindOrientationChangeListener] = useEventListener({ target: 'window', type: 'orientationchange', listener: (event) => onResize(event), when: !props.disabled });

        const getElementRef = () => {
            return elementRef;
        };

        const getPageByFirst = (first) => {
            const row = both ? first.rows : first;
            const toleratedRows = both ? numToleratedItemsState?.[0] : numToleratedItemsState;

            return Math.floor((row + (toleratedRows ?? 0) * 4) / (props.step || 1));
        };

        const setContentElement = (element) => {
            contentRef.current = element || contentRef.current || DomHandler.findSingle(elementRef.current, '.p-virtualscroller-content');
        };

        const isPageChanged = (first) => {
            return props.step ? pageRef.current !== getPageByFirst(first) : true;
        };

        const scrollTo = (options) => {
            elementRef.current && elementRef.current.scrollTo(options);
        };

        // RTL scrollLeft is negative when scrolling away from inline-start.
        const getLogicalLeft = (left, rtl) => Math.max(0, rtl ? -left : left);

        const scrollToLogical = ({ left, top, behavior }) => {
            scrollTo({ left: getContentPosition().rtl ? -left : left, top, behavior });
        };

        const scrollToIndex = (index, behavior = 'auto') => {
            const { numItemsInViewport, numToleratedItems } = calculateNumItems();
            const contentPos = getContentPosition();

            const calculateFirst = (itemIndex, tolerance, columns = false) => {
                const end = getLast(Infinity, columns);

                return itemIndex <= tolerance ? 0 : Math.max(0, Math.min(itemIndex, end - 1));
            };

            const calculateCoord = (first, size, offset) => (first > 0 ? first * size + offset : 0);
            const first = both ? { rows: calculateFirst(index[0], numToleratedItems[0]), cols: calculateFirst(index[1], numToleratedItems[1], true) } : calculateFirst(index, numToleratedItems, horizontal);
            const left = both ? calculateCoord(first.cols, props.itemSize[1], contentPos.start) : horizontal ? calculateCoord(first, props.itemSize, contentPos.start) : 0;
            const top = both ? calculateCoord(first.rows, props.itemSize[0], contentPos.top) : vertical ? calculateCoord(first, props.itemSize, contentPos.top) : 0;

            scrollToLogical({ left, top, behavior });

            // Smooth scrolling must keep rendering the rows along the way.
            if (behavior === 'smooth' || !elementRef.current) {
                return;
            }

            // Browsers clamp scrolling near the end. Use the actual viewport so
            // that an immediate jump to the last row still renders preceding rows.
            const { scrollTop, scrollLeft } = elementRef.current;
            const viewportTop = Math.max(0, scrollTop - contentPos.top);
            const viewportLeft = Math.max(0, getLogicalLeft(scrollLeft, contentPos.rtl) - contentPos.start);
            const getIndex = (offset, size) => (size > 0 ? Math.floor(offset / size) : 0);
            const newFirst = both
                ? { rows: Math.min(first.rows, getIndex(viewportTop, props.itemSize[0])), cols: Math.min(first.cols, getIndex(viewportLeft, props.itemSize[1])) }
                : Math.min(first, getIndex(horizontal ? viewportLeft : viewportTop, props.itemSize));
            const newLast = calculateRangeEnd(newFirst, numItemsInViewport, numToleratedItems);
            const changed = !sameIndex(firstState, newFirst) || !sameIndex(lastState, newLast);

            if (changed) {
                isItemRangeChanged.current = true;
                setContentPosition({ first: newFirst });
                setRange({ first: newFirst, last: newLast });
            }
        };

        const scrollInView = (index, to, behavior = 'auto') => {
            if (to) {
                const { first, viewport } = getRenderedRange();
                const scrollToItem = (left = 0, top = 0) => scrollToLogical({ left, top, behavior });
                const isToStart = to === 'to-start';
                const isToEnd = to === 'to-end';

                if (isToStart) {
                    if (both) {
                        if (viewport.first.rows - first.rows > index[0]) {
                            scrollToItem(viewport.first.cols * props.itemSize[1], (viewport.first.rows - 1) * props.itemSize[0]);
                        } else if (viewport.first.cols - first.cols > index[1]) {
                            scrollToItem((viewport.first.cols - 1) * props.itemSize[1], viewport.first.rows * props.itemSize[0]);
                        }
                    } else if (viewport.first - first > index) {
                        const pos = (viewport.first - 1) * props.itemSize;

                        horizontal ? scrollToItem(pos, 0) : scrollToItem(0, pos);
                    }
                } else if (isToEnd) {
                    if (both) {
                        if (viewport.last.rows - first.rows <= index[0] + 1) {
                            scrollToItem(viewport.first.cols * props.itemSize[1], (viewport.first.rows + 1) * props.itemSize[0]);
                        } else if (viewport.last.cols - first.cols <= index[1] + 1) {
                            scrollToItem((viewport.first.cols + 1) * props.itemSize[1], viewport.first.rows * props.itemSize[0]);
                        }
                    } else if (viewport.last - first <= index + 1) {
                        const pos = (viewport.first + 1) * props.itemSize;

                        horizontal ? scrollToItem(pos, 0) : scrollToItem(0, pos);
                    }
                }
            } else {
                scrollToIndex(index, behavior);
            }
        };

        const getRows = () => {
            return loadingState && props.loaderDisabled && !props.appendOnly ? loaderArrState : loadedItems();
        };

        const getColumns = () => {
            if ((props.columns && both) || horizontal) {
                return loadingState && props.loaderDisabled && !props.appendOnly
                    ? both
                        ? loaderArrState[0]
                        : loaderArrState
                    : (props.columns ?? props.items ?? []).slice(props.appendOnly ? 0 : both ? firstState.cols : firstState, both ? lastState.cols : lastState);
            }

            return props.columns;
        };

        const getRenderedRange = () => {
            const calculateFirstInViewport = (position, size) => (size > 0 ? Math.floor(position / size) : 0);

            const first = props.appendOnly ? (both ? { rows: 0, cols: 0 } : 0) : firstState;
            let firstInViewport = first;
            let lastInViewport = 0;

            if (elementRef.current) {
                const { scrollTop, scrollLeft } = elementRef.current;
                const inlineOffset = getLogicalLeft(scrollLeft, getContentPosition().rtl);

                if (both) {
                    firstInViewport = { rows: calculateFirstInViewport(scrollTop, props.itemSize[0]), cols: calculateFirstInViewport(inlineOffset, props.itemSize[1]) };
                    lastInViewport = { rows: firstInViewport.rows + numItemsInViewportState.rows, cols: firstInViewport.cols + numItemsInViewportState.cols };
                } else {
                    const scrollPos = horizontal ? inlineOffset : scrollTop;

                    firstInViewport = calculateFirstInViewport(scrollPos, props.itemSize);
                    lastInViewport = firstInViewport + numItemsInViewportState;
                }
            }

            return {
                first,
                last: lastState,
                viewport: {
                    first: firstInViewport,
                    last: lastInViewport
                }
            };
        };

        const sameIndex = (left, right) => Object.is(left, right) || (left != null && right != null && typeof left === 'object' && typeof right === 'object' && left.rows === right.rows && left.cols === right.cols);

        const calculateNumItems = () => {
            const contentPos = getContentPosition();
            const contentWidth = Math.max(0, (elementRef.current?.clientWidth || elementRef.current?.offsetWidth || 0) - contentPos.start);
            const contentHeight = Math.max(0, (elementRef.current?.clientHeight || elementRef.current?.offsetHeight || 0) - contentPos.top);
            const calculateNumItemsInViewport = (contentSize, itemSize) => (contentSize > 0 && itemSize > 0 ? Math.ceil(contentSize / itemSize) : 0);
            const numItemsInViewport = both
                ? { rows: calculateNumItemsInViewport(contentHeight, props.itemSize[0]), cols: calculateNumItemsInViewport(contentWidth, props.itemSize[1]) }
                : calculateNumItemsInViewport(horizontal ? contentWidth : contentHeight, props.itemSize);
            const getTolerance = (configured, count) => (Number.isFinite(configured) && configured >= 0 ? Math.floor(configured) : Math.ceil(count / 2));
            const configured = props.numToleratedItems;
            const numToleratedItems = both
                ? [getTolerance(Array.isArray(configured) ? configured[0] : configured, numItemsInViewport.rows), getTolerance(Array.isArray(configured) ? configured[1] : configured, numItemsInViewport.cols)]
                : getTolerance(configured, numItemsInViewport);

            return { numItemsInViewport, numToleratedItems };
        };

        const calculateRangeEnd = (first, viewport, tolerance) => {
            const calculateLast = (start, count, tolerated, last, columns = false) => {
                const end = start + count + (start < tolerated ? 2 : 3) * tolerated;

                return getLast(props.appendOnly ? Math.max(last, end) : end, columns);
            };

            return both
                ? { rows: calculateLast(first.rows, viewport.rows, tolerance[0], lastState.rows), cols: calculateLast(first.cols, viewport.cols, tolerance[1], lastState.cols, true) }
                : calculateLast(first, viewport, tolerance, lastState, horizontal);
        };

        const getLazyRange = (first, last, page) => {
            if (!props.step) {
                return { first, last };
            }

            const length = getLast(Infinity, horizontal);
            const pageStart = Math.max(0, Math.min(page * props.step, Math.max(0, length - props.step)));
            const pageEnd = Math.min((page + 1) * props.step, length);

            return both ? { first: { rows: pageStart, cols: first.cols }, last: { rows: pageEnd, cols: last.cols } } : { first: pageStart, last: pageEnd };
        };

        const notifyLazyLoad = (range) => {
            const previous = lazyLoadState.current;

            if (!previous || !sameIndex(previous.first, range.first) || !sameIndex(previous.last, range.last)) {
                lazyLoadState.current = range;
                props.onLazyLoad?.(range);
            }
        };

        const calculateOptions = () => {
            const { numItemsInViewport, numToleratedItems } = calculateNumItems();
            const previousFirst = firstState;
            const first = both
                ? { rows: Math.min(previousFirst.rows, Math.max(0, getLast(Infinity) - 1)), cols: Math.min(previousFirst.cols, Math.max(0, getLast(Infinity, true) - 1)) }
                : Math.min(previousFirst, Math.max(0, getLast(Infinity, horizontal) - 1));
            const last = calculateRangeEnd(first, numItemsInViewport, numToleratedItems);

            setNumItemsInViewportState(numItemsInViewport);
            setNumToleratedItemsState(numToleratedItems);
            setContentPosition({ first });
            setRange((previous) => (sameIndex(previous.first, first) && sameIndex(previous.last, last) ? previous : { first, last }));

            if (props.showLoader) {
                setLoaderArrState(both ? Array.from({ length: numItemsInViewport.rows }).map(() => Array.from({ length: numItemsInViewport.cols })) : Array.from({ length: numItemsInViewport }));
            }

            if (props.lazy) {
                const range = getLazyRange(first, last, pageRef.current);

                Promise.resolve().then(() => {
                    if (elementRef.current) {
                        notifyLazyLoad(range);
                    }
                });
            }
        };

        const calculateAutoSize = (loading) => {
            if (props.autoSize && !loading) {
                Promise.resolve().then(() => {
                    if (contentRef.current) {
                        contentRef.current.style.minHeight = contentRef.current.style.minWidth = 'auto';
                        contentRef.current.style.position = 'relative';
                        elementRef.current.style.contain = 'none';

                        /*const [contentWidth, contentHeight] = [DomHandler.getWidth(contentRef.current), DomHandler.getHeight(contentRef.current)];

                        contentWidth !== defaultContentWidth.current && (elementRef.current.style.width = '');
                        contentHeight !== defaultContentHeight.current && (elementRef.current.style.height = '');*/

                        const [width, height] = [DomHandler.getWidth(elementRef.current), DomHandler.getHeight(elementRef.current)];

                        (both || horizontal) && (elementRef.current.style.width = (width < defaultWidth.current ? width : props.scrollWidth || defaultWidth.current) + 'px');
                        (both || vertical) && (elementRef.current.style.height = (height < defaultHeight.current ? height : props.scrollHeight || defaultHeight.current) + 'px');

                        contentRef.current.style.minHeight = contentRef.current.style.minWidth = '';
                        contentRef.current.style.position = '';
                        elementRef.current.style.contain = '';
                    }
                });
            }
        };

        const getLast = (last = 0, isCols) => {
            const items = props.items ?? [];
            const columns = props.columns ?? (both ? items[0] : items);

            return Math.min(isCols ? (columns?.length ?? 0) : items.length, last);
        };

        const getContentPosition = () => {
            if (contentRef.current) {
                const style = getComputedStyle(contentRef.current);
                const rtl = style.direction === 'rtl';
                const left = (parseFloat(style.paddingLeft) || 0) + Math.max(parseFloat(style.left) || 0, 0);
                const right = (parseFloat(style.paddingRight) || 0) + Math.max(parseFloat(style.right) || 0, 0);
                const top = (parseFloat(style.paddingTop) || 0) + Math.max(parseFloat(style.top) || 0, 0);
                const bottom = (parseFloat(style.paddingBottom) || 0) + Math.max(parseFloat(style.bottom) || 0, 0);

                return { start: rtl ? right : left, top, x: left + right, y: top + bottom, rtl };
            }

            return { start: 0, top: 0, x: 0, y: 0, rtl: elementRef.current && getComputedStyle(elementRef.current).direction === 'rtl' };
        };

        const setSize = () => {
            if (elementRef.current) {
                const parentElement = elementRef.current.parentElement;
                const width = props.scrollWidth || `${elementRef.current.offsetWidth || parentElement.offsetWidth}px`;
                const height = props.scrollHeight || `${elementRef.current.offsetHeight || parentElement.offsetHeight}px`;
                const setProp = (_name, _value) => (elementRef.current.style[_name] = _value);

                if (both || horizontal) {
                    setProp('height', height);
                    setProp('width', width);
                } else {
                    setProp('height', height);
                }
            }
        };

        const setSpacerSize = () => {
            const items = props.items;

            if (items) {
                const contentPos = getContentPosition();
                const setProp = (_name, _value, _size, _cpos = 0) => (spacerStyle.current = { ...spacerStyle.current, ...{ [`${_name}`]: (_value || []).length * _size + _cpos + 'px' } });

                if (both) {
                    setProp('height', items, props.itemSize[0], contentPos.y);
                    setProp('width', props.columns || items[0], props.itemSize[1], contentPos.x);
                } else {
                    horizontal ? setProp('width', props.columns || items, props.itemSize, contentPos.x) : setProp('height', items, props.itemSize, contentPos.y);
                }
            }
        };

        const setContentPosition = (pos) => {
            if (contentRef.current && !props.appendOnly) {
                const first = pos ? pos.first : firstState;
                const calculateTranslateVal = (_first, _size) => _first * _size;

                const setTransform = (_x = 0, _y = 0) => {
                    stickyRef.current && (stickyRef.current.style.top = `-${_y}px`);
                    const x = _x && getContentPosition().rtl ? -_x : _x;

                    contentStyle.current = { ...contentStyle.current, ...{ transform: `translate3d(${x}px, ${_y}px, 0)` } };
                };

                if (both) {
                    setTransform(calculateTranslateVal(first.cols, props.itemSize[1]), calculateTranslateVal(first.rows, props.itemSize[0]));
                } else {
                    const translateVal = calculateTranslateVal(first, props.itemSize);

                    horizontal ? setTransform(translateVal, 0) : setTransform(0, translateVal);
                }
            }
        };

        const onScrollPositionChange = (event) => {
            const target = event.target;
            const contentPos = getContentPosition();
            const calculateScrollPos = (_pos, _cpos) => (_pos ? (_pos > _cpos ? _pos - _cpos : _pos) : 0);
            const calculateCurrentIndex = (position, size) => (size > 0 ? Math.floor(position / size) : 0);

            const calculateTriggerIndex = (_currentIndex, _first, _last, _num, _numT, _isScrollDownOrRight) => {
                return _currentIndex <= _numT ? _numT : _isScrollDownOrRight ? _last - _num - _numT : _first + _numT - 1;
            };

            const calculateFirst = (_currentIndex, _triggerIndex, _first, _last, _num, _numT, _isScrollDownOrRight) => {
                if (_currentIndex <= _numT) {
                    return 0;
                }

                return Math.max(0, _isScrollDownOrRight ? (_currentIndex < _triggerIndex ? _first : _currentIndex - _numT) : _currentIndex > _triggerIndex ? _first : _currentIndex - 2 * _numT);
            };

            const calculateLast = (_currentIndex, _first, _last, _num, _numT, _isCols) => {
                let lastValue = _first + _num + 2 * _numT;

                if (_currentIndex >= _numT) {
                    lastValue = lastValue + (_numT + 1);
                }

                return getLast(props.appendOnly ? Math.max(_last, lastValue) : lastValue, _isCols);
            };

            const scrollTop = calculateScrollPos(target.scrollTop, contentPos.top);
            const scrollLeft = calculateScrollPos(getLogicalLeft(target.scrollLeft, contentPos.rtl), contentPos.start);

            let newFirst = both ? { rows: 0, cols: 0 } : 0;
            let newLast = lastState;
            let isRangeChanged = false;
            let newScrollPos = lastScrollPos.current;

            if (both) {
                const isScrollDown = lastScrollPos.current.top <= scrollTop;
                const isScrollRight = lastScrollPos.current.left <= scrollLeft;

                if (!props.appendOnly || (props.appendOnly && (isScrollDown || isScrollRight))) {
                    const currentIndex = { rows: calculateCurrentIndex(scrollTop, props.itemSize[0]), cols: calculateCurrentIndex(scrollLeft, props.itemSize[1]) };
                    const triggerIndex = {
                        rows: calculateTriggerIndex(currentIndex.rows, firstState.rows, lastState.rows, numItemsInViewportState.rows, numToleratedItemsState?.[0] ?? 0, isScrollDown),
                        cols: calculateTriggerIndex(currentIndex.cols, firstState.cols, lastState.cols, numItemsInViewportState.cols, numToleratedItemsState?.[1] ?? 0, isScrollRight)
                    };

                    newFirst = {
                        rows: calculateFirst(currentIndex.rows, triggerIndex.rows, firstState.rows, lastState.rows, numItemsInViewportState.rows, numToleratedItemsState?.[0] ?? 0, isScrollDown),
                        cols: calculateFirst(currentIndex.cols, triggerIndex.cols, firstState.cols, lastState.cols, numItemsInViewportState.cols, numToleratedItemsState?.[1] ?? 0, isScrollRight)
                    };
                    newLast = {
                        rows: calculateLast(currentIndex.rows, newFirst.rows, lastState.rows, numItemsInViewportState.rows, numToleratedItemsState?.[0] ?? 0),
                        cols: calculateLast(currentIndex.cols, newFirst.cols, lastState.cols, numItemsInViewportState.cols, numToleratedItemsState?.[1] ?? 0, true)
                    };

                    isRangeChanged = newFirst.rows !== firstState.rows || newLast.rows !== lastState.rows || newFirst.cols !== firstState.cols || newLast.cols !== lastState.cols || isItemRangeChanged.current;
                    newScrollPos = { top: scrollTop, left: scrollLeft };
                }
            } else {
                const scrollPos = horizontal ? scrollLeft : scrollTop;
                const isScrollDownOrRight = lastScrollPos.current <= scrollPos;

                if (!props.appendOnly || (props.appendOnly && isScrollDownOrRight)) {
                    const currentIndex = calculateCurrentIndex(scrollPos, props.itemSize);
                    const triggerIndex = calculateTriggerIndex(currentIndex, firstState, lastState, numItemsInViewportState, numToleratedItemsState ?? 0, isScrollDownOrRight);

                    newFirst = calculateFirst(currentIndex, triggerIndex, firstState, lastState, numItemsInViewportState, numToleratedItemsState ?? 0, isScrollDownOrRight);
                    newLast = calculateLast(currentIndex, newFirst, lastState, numItemsInViewportState, numToleratedItemsState ?? 0, horizontal);
                    isRangeChanged = newFirst !== firstState || newLast !== lastState || isItemRangeChanged.current;
                    newScrollPos = scrollPos;
                }
            }

            return {
                first: newFirst,
                last: newLast,
                isRangeChanged,
                scrollPos: newScrollPos
            };
        };

        const onScrollChange = ({ first, last, isRangeChanged, scrollPos }) => {
            lastScrollPos.current = scrollPos;

            if (isRangeChanged) {
                const newState = { first, last };

                setContentPosition(newState);

                setRange(newState);
                isItemRangeChanged.current = false;
                props.onScrollIndexChange?.(newState);

                if (props.lazy && isPageChanged(first)) {
                    notifyLazyLoad(getLazyRange(first, last, getPageByFirst(first)));
                }

                if (props.step) {
                    pageRef.current = getPageByFirst(first);
                }
            }
        };

        const onScroll = (event) => {
            props.onScroll && props.onScroll(event);

            const range = onScrollPositionChange(event);

            if (props.delay) {
                clearTimeout(scrollTimeout.current);

                if (useScrollLoader) {
                    setScrollLoading(range.isRangeChanged);
                }

                scrollTimeout.current = setTimeout(() => {
                    scrollTimeout.current = null;
                    onScrollChange(range);
                    setScrollLoading(false);
                }, props.delay);
            } else {
                onScrollChange(range);
            }
        };

        const onResize = () => {
            if (resizeTimeout.current) {
                clearTimeout(resizeTimeout.current);
            }

            resizeTimeout.current = setTimeout(() => {
                if (elementRef.current) {
                    const [width, height] = [DomHandler.getWidth(elementRef.current), DomHandler.getHeight(elementRef.current)];
                    const [isDiffWidth, isDiffHeight] = [width !== defaultWidth.current, height !== defaultHeight.current];
                    const reinit = both ? isDiffWidth || isDiffHeight : horizontal ? isDiffWidth : vertical ? isDiffHeight : false;

                    if (reinit) {
                        init();
                        defaultWidth.current = width;
                        defaultHeight.current = height;
                        defaultContentWidth.current = DomHandler.getWidth(contentRef.current);
                        defaultContentHeight.current = DomHandler.getHeight(contentRef.current);
                    }
                }
            }, props.resizeDelay);
        };

        const getOptions = (renderedIndex) => {
            const count = (props.items || []).length;
            const index = props.appendOnly ? renderedIndex : (both ? firstState.rows : firstState) + renderedIndex;

            return {
                index,
                count,
                first: index === 0,
                last: index === count - 1,
                even: index % 2 === 0,
                odd: index % 2 !== 0,
                props
            };
        };

        const loaderOptions = (index, extOptions) => {
            const count = loaderArrState.length || 0;

            return {
                index,
                count,
                first: index === 0,
                last: index === count - 1,
                even: index % 2 === 0,
                odd: index % 2 !== 0,
                props,
                ...extOptions
            };
        };

        const loadedItems = () => {
            const items = props.items;

            if (items && (!loadingState || props.appendOnly)) {
                if (both) {
                    return items.slice(props.appendOnly ? 0 : firstState.rows, lastState.rows).map((item) => (props.columns ? item : item.slice(props.appendOnly ? 0 : firstState.cols, lastState.cols)));
                } else if (horizontal && props.columns) {
                    return items;
                }

                return items.slice(props.appendOnly ? 0 : firstState, lastState);
            }

            return [];
        };

        const viewInit = () => {
            if (elementRef.current && isVisible()) {
                setContentElement(contentRef.current);
                init();
                bindWindowResizeListener();
                bindOrientationChangeListener();

                defaultWidth.current = DomHandler.getWidth(elementRef.current);
                defaultHeight.current = DomHandler.getHeight(elementRef.current);
                defaultContentWidth.current = DomHandler.getWidth(contentRef.current);
                defaultContentHeight.current = DomHandler.getHeight(contentRef.current);
            }
        };

        const init = () => {
            if (!props.disabled && isVisible()) {
                setSize();
                setSpacerSize();
                calculateOptions();
            }
        };

        const isVisible = () => {
            if (DomHandler.isVisible(elementRef.current)) {
                const rect = elementRef.current.getBoundingClientRect();

                return rect.width > 0 && rect.height > 0;
            }

            return false;
        };

        React.useEffect(() => {
            let cancelled = false;

            // Let the owning overlay attach and apply its theme before reading
            // dimensions. The cleanup also cancels the StrictMode rehearsal.
            if (!viewInitialized.current) {
                Promise.resolve().then(() => {
                    if (!cancelled && !viewInitialized.current && isVisible()) {
                        viewInitialized.current = true;
                        viewInit();
                    }
                });
            }

            return () => {
                cancelled = true;
            };
        });

        useUpdateEffect(() => {
            init();
        }, [props.itemSize, props.scrollHeight, props.scrollWidth]);

        useUpdateEffect(() => {
            init();
        }, [props.numToleratedItems]);

        useUpdateEffect(() => {
            // Check if the previous/current rows array exists
            const prevRowsExist = prevProps.items !== undefined && prevProps.items !== null;
            const currentRowsExist = props.items !== undefined && props.items !== null;

            // Get the length of the previous/current rows array, or 0 if it doesn't exist
            const prevRowsLength = prevRowsExist ? prevProps.items.length : 0;
            const currentRowsLength = currentRowsExist ? props.items.length : 0;

            // Check if the length of the rows arrays has changed
            let valuesChanged = prevRowsLength !== currentRowsLength;

            // If both is true, we also need to check the lengths of the first element (assuming it's a matrix)
            if (both && !valuesChanged) {
                // Get the length of the columns or 0
                const prevColumnsLength = prevRowsExist && prevProps.items.length > 0 ? ((prevProps.columns ?? prevProps.items[0])?.length ?? 0) : 0;
                const currentColumnsLength = currentRowsExist && props.items.length > 0 ? ((props.columns ?? props.items[0])?.length ?? 0) : 0;

                // Check if the length of the columns has changed
                valuesChanged = prevColumnsLength !== currentColumnsLength;
            }

            // If the previous items array doesn't exist or if any values have changed, call the init function
            if ((!prevRowsExist && currentRowsExist) || valuesChanged) {
                init();
            }

            let loading = loadingState;

            if (props.lazy && prevProps.loading !== props.loading && props.loading !== loadingState) {
                setLoadingState(props.loading);
                loading = props.loading;
            }

            calculateAutoSize(loading);
        });

        React.useEffect(
            () => () => {
                clearTimeout(scrollTimeout.current);
                clearTimeout(resizeTimeout.current);
            },
            []
        );

        React.useImperativeHandle(ref, () => ({
            props,
            getElementRef,
            scrollTo,
            scrollToIndex,
            scrollInView,
            getRenderedRange
        }));

        const createLoaderItem = (index, extOptions = {}) => {
            const options = loaderOptions(index, extOptions);
            const content = ObjectUtils.getJSXElement(props.loadingTemplate, options);

            return <React.Fragment key={index}>{content}</React.Fragment>;
        };

        const createLoader = () => {
            const iconClassName = 'p-virtualscroller-loading-icon';
            const loadingIconProps = mergeProps(
                {
                    className: iconClassName
                },
                ptm('loadingIcon')
            );
            const icon = props.loadingIcon || <SpinnerIcon {...loadingIconProps} spin />;
            const loadingIcon = IconUtils.getJSXIcon(icon, { ...loadingIconProps }, { props });

            if (!props.loaderDisabled && props.showLoader && loadingState) {
                const className = classNames('p-virtualscroller-loader', {
                    'p-component-overlay': !props.loadingTemplate
                });

                let content = loadingIcon;

                if (props.loadingTemplate) {
                    content = loaderArrState.map((_, index) => {
                        return createLoaderItem(index, both && { numCols: numItemsInViewportState.cols });
                    });
                } else if (props.loaderIconTemplate) {
                    const defaultContentOptions = {
                        iconClassName,
                        element: content,
                        props
                    };

                    content = ObjectUtils.getJSXElement(props.loaderIconTemplate, defaultContentOptions);
                }

                const loaderProps = mergeProps(
                    {
                        className
                    },
                    ptm('loader')
                );

                return <div {...loaderProps}>{content}</div>;
            }

            return null;
        };

        const createSpacer = () => {
            if (props.showSpacer) {
                const spacerProps = mergeProps(
                    {
                        ref: spacerRef,
                        style: spacerStyle.current,
                        className: 'p-virtualscroller-spacer'
                    },
                    ptm('spacer')
                );

                return <div {...spacerProps} />;
            }

            return null;
        };

        const createItem = (item, index) => {
            const options = getOptions(index);
            const content = ObjectUtils.getJSXElement(props.itemTemplate, item, options);

            return <React.Fragment key={options.index}>{content}</React.Fragment>;
        };

        const createItems = () => {
            const items = loadedItems();

            return items.map(createItem);
        };

        const createContent = () => {
            const items = createItems();
            const className = classNames('p-virtualscroller-content', { 'p-virtualscroller-loading': loadingState });
            const contentProps = mergeProps(
                {
                    ref: contentRef,
                    style: contentStyle.current,
                    className
                },
                ptm('content')
            );
            const content = <div {...contentProps}>{items}</div>;

            if (props.contentTemplate) {
                const defaultOptions = {
                    style: contentStyle.current,
                    className,
                    spacerStyle: spacerStyle.current,
                    contentRef: (el) => (contentRef.current = ObjectUtils.getRefElement(el)),
                    spacerRef: (el) => (spacerRef.current = ObjectUtils.getRefElement(el)),
                    stickyRef: (el) => (stickyRef.current = ObjectUtils.getRefElement(el)),
                    items: loadedItems(),
                    getItemOptions: (index) => getOptions(index),
                    children: items,
                    element: content,
                    props,
                    loading: loadingState,
                    getLoaderOptions: (index, ext) => loaderOptions(index, ext),
                    loadingTemplate: props.loadingTemplate,
                    itemSize: props.itemSize,
                    rows: getRows(),
                    columns: getColumns(),
                    vertical,
                    horizontal,
                    both
                };

                return ObjectUtils.getJSXElement(props.contentTemplate, defaultOptions);
            }

            return content;
        };

        if (props.disabled) {
            const content = ObjectUtils.getJSXElement(props.contentTemplate, { items: props.items, rows: props.items, columns: props.columns });

            return (
                <React.Fragment>
                    {props.children}
                    {content}
                </React.Fragment>
            );
        }

        const className = classNames(
            'p-virtualscroller',
            {
                'p-virtualscroller-sizing': !isUnstyled(),
                'p-virtualscroller-inline': props.inline,
                'p-virtualscroller-both p-both-scroll': both,
                'p-virtualscroller-horizontal p-horizontal-scroll': horizontal
            },
            props.className
        );

        const loader = createLoader();
        const content = createContent();
        const spacer = createSpacer();
        const rootPassThrough = ptm('root');
        const rootProps = mergeProps(
            rootPassThrough,
            {
                ref: elementRef,
                id: rootPassThrough?.id ?? props.id,
                className,
                tabIndex: props.tabIndex,
                style: props.style,
                onScroll: (e) => onScroll(e)
            },
            VirtualScrollerBase.getOtherProps(props)
        );

        return (
            <div {...rootProps}>
                {content}
                {spacer}
                {loader}
            </div>
        );
    })
);

VirtualScrollerView.displayName = 'VirtualScrollerView';

export const VirtualScroller = React.memo(
    React.forwardRef((props, ref) => (
        // Each orientation has a different native coordinate system and range shape.
        <VirtualScrollerView key={props.orientation ?? 'vertical'} {...props} ref={ref} />
    ))
);

VirtualScroller.displayName = 'VirtualScroller';
