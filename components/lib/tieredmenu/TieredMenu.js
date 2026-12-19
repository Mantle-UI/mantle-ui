import * as React from 'react';
import MantleUI, { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { CSSTransition } from '../csstransition/CSSTransition';
import { useEventListener, useMatchMedia, useMergeProps, useMountEffect, useResizeListener, useUnmountEffect, useUpdateEffect } from '../hooks/Hooks';
import { OverlayService } from '../overlayservice/OverlayService';
import { Portal } from '../portal/Portal';
import { DomHandler, ObjectUtils, UniqueComponentId, ZIndexUtils, classNames, mantleCssSelectors } from '../utils/Utils';
import { TieredMenuBase } from './TieredMenuBase';
import { TieredMenuSub } from './TieredMenuSub';

const getItemProp = (item, name) => {
    return item ? ObjectUtils.getItemValue(item[name]) : undefined;
};

const isItemDisabled = (item) => {
    return getItemProp(item, 'disabled');
};

const isProcessedItemGroup = (processedItem) => {
    return processedItem && ObjectUtils.isNotEmpty(processedItem.items);
};

const isValidItem = (processedItem) => {
    const item = processedItem?.item;

    return !!item && getItemProp(item, 'visible') !== false && !isItemDisabled(item) && !getItemProp(item, 'separator');
};

export const TieredMenu = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = TieredMenuBase.getProps(inProps, context);

        const [idState, setIdState] = React.useState(props.id);
        const [visibleState, setVisibleState] = React.useState(!props.popup);
        const [activeItems, setActiveItemPath] = React.useState([]);
        const [focused, setFocused] = React.useState(false);
        const [storedFocus, setFocusedItemInfo] = React.useState({ index: -1, level: 0, parentKey: '' });
        const [dirty, setDirty] = React.useState(false);
        const [attributeSelectorState, setAttributeSelectorState] = React.useState(null);
        const metaData = {
            props,
            ...props.__parentMetadata,
            state: {
                id: idState,
                visible: visibleState,
                attributeSelector: attributeSelectorState
            }
        };
        const { ptm, cx, sx, isUnstyled } = TieredMenuBase.setMetaData(metaData);

        useHandleStyle(TieredMenuBase.css.styles, isUnstyled, { name: 'tieredmenu' });

        const containerRef = React.useRef(null);
        const menuRef = React.useRef(null);
        const targetRef = React.useRef(null);
        const relatedTarget = React.useRef(null);
        const styleElementRef = React.useRef(null);
        const searchValue = React.useRef(null);
        const searchTimeout = React.useRef(null);
        const isMobileMode = useMatchMedia(`screen and (max-width: ${props.breakpoint})`, !!props.breakpoint);

        const [bindDocumentClickListener, unbindDocumentClickListener] = useEventListener({
            target: () => containerRef.current?.ownerDocument || document,
            type: 'click',
            listener: (event) => {
                const isOutsideContainer = containerRef.current && !containerRef.current.contains(event.target);
                const isOutsideTarget = props.popup ? !(targetRef.current && (targetRef.current === event.target || targetRef.current.contains(event.target))) : true;

                if (isOutsideContainer && isOutsideTarget) {
                    hide(event, !props.popup);
                }
            }
        });

        const [bindDocumentResizeListener, unbindDocumentResizeListener] = useResizeListener({
            target: () => containerRef.current?.ownerDocument?.defaultView || window,
            listener: (event) => {
                !isMobileMode && hide(event, true);
            }
        });

        const onPanelClick = (event) => {
            if (props.popup) {
                OverlayService.emit('overlay-click', {
                    originalEvent: event,
                    target: targetRef.current
                });
            }
        };

        const toggle = (event) => {
            if (props.popup) {
                visibleState ? hide(event) : show(event);
            }
        };

        const show = (event) => {
            if (props.popup) {
                targetRef.current = event.currentTarget;
                setVisibleState(true);
                props.onShow && props.onShow(event);
                relatedTarget.current = event.relatedTarget || null;
            }

            setFocusedItemInfo({ index: findFirstFocusedItemIndex(), level: 0, parentKey: '' });
        };

        const hide = (event, isFocus) => {
            if (props.popup) {
                setVisibleState(false);
                props.onHide && props.onHide(event);
            }

            const menuElement = getMenuElement();

            setActiveItemPath([]);
            setFocusedItemInfo({ index: -1, level: 0, parentKey: '' });

            isFocus && DomHandler.focus(relatedTarget.current || targetRef.current || menuElement);
            setDirty(false);
        };

        const onFocus = (event) => {
            setFocused(true);
            setFocusedItemInfo(focusedItemInfo.index !== -1 ? focusedItemInfo : { index: findFirstFocusedItemIndex(), level: 0, parentKey: '' });

            props.onFocus && props.onFocus(event);
        };

        const onBlur = (event) => {
            setFocused(false);
            setFocusedItemInfo({ index: -1, level: 0, parentKey: '' });
            searchValue.current = '';
            setDirty(false);
            props.onBlur && props.onBlur(event);
        };

        const onKeyDown = (event) => {
            const metaKey = event.metaKey || event.ctrlKey;
            const target = event.currentTarget;
            const rtl = target.ownerDocument.defaultView.getComputedStyle(target).direction === 'rtl';

            switch (event.code) {
                case 'ArrowDown':
                    onArrowDownKey(event);
                    break;

                case 'ArrowUp':
                    onArrowUpKey(event);
                    break;

                case 'ArrowLeft':
                    (rtl ? onArrowRightKey : onArrowLeftKey)(event);
                    break;

                case 'ArrowRight':
                    (rtl ? onArrowLeftKey : onArrowRightKey)(event);
                    break;

                case 'Home':
                    onHomeKey(event);
                    break;

                case 'End':
                    onEndKey(event);
                    break;

                case 'Space':
                    onSpaceKey(event);
                    break;

                case 'Enter':
                case 'NumpadEnter':
                    onEnterKey(event);
                    break;

                case 'Escape':
                    props.popup && DomHandler.focus(targetRef.current);
                    onEscapeKey(event);
                    break;

                case 'Tab':
                    onTabKey(event);
                    break;

                case 'PageDown':
                case 'PageUp':
                case 'Backspace':
                case 'ShiftLeft':
                case 'ShiftRight':
                    //NOOP
                    break;

                default:
                    if (!metaKey && ObjectUtils.isPrintableCharacter(event.key)) {
                        searchItems(event.key);
                    }

                    break;
            }
        };

        const onItemChange = (event) => {
            const { processedItem, isFocus } = event;

            if (ObjectUtils.isEmpty(processedItem)) {
                return;
            }

            const { index, key, level, parentKey, items } = processedItem;
            const grouped = ObjectUtils.isNotEmpty(items);

            const _activeItemPath = activeItemPath.filter((p) => key.startsWith(p.key + '_'));

            if (grouped) {
                _activeItemPath.push(processedItem);
            }

            setFocusedItemInfo({ index, level, parentKey });
            setActiveItemPath(_activeItemPath);

            grouped && setDirty(true);
            isFocus && DomHandler.focus(getMenuElement());
        };

        const onItemClick = (event) => {
            const { originalEvent, processedItem } = event;

            if (isItemDisabled(processedItem.item) || props.isMobileMode) {
                return;
            }

            const grouped = isProcessedItemGroup(processedItem);
            const root = ObjectUtils.isEmpty(processedItem.parent);
            const selected = isSelected(processedItem);
            const menuElement = getMenuElement();

            if (selected) {
                const { index, key, level, parentKey } = processedItem;

                setActiveItemPath(activeItemPath.filter((p) => key.startsWith(p.key + '_')));
                setFocusedItemInfo({ index, level, parentKey });

                if (!grouped) {
                    setDirty(!root);
                }

                setTimeout(() => {
                    DomHandler.focus(menuElement);

                    if (grouped) {
                        setDirty(true);
                    }
                }, 0);
            } else if (grouped) {
                DomHandler.focus(menuElement);
                onItemChange(event);
            } else {
                const rootProcessedItem = root ? processedItem : activeItemPath.find((p) => p.parentKey === '');
                const rootProcessedItemIndex = rootProcessedItem ? rootProcessedItem.index : -1;

                hide(originalEvent, true);
                setFocusedItemInfo({ index: rootProcessedItemIndex, parentKey: rootProcessedItem ? rootProcessedItem.parentKey : '' });
            }
        };

        const onItemMouseEnter = (event) => {
            const { originalEvent, processedItem } = event;

            if (isItemDisabled(processedItem.item) || props.isMobileMode) {
                originalEvent.preventDefault();

                return;
            }

            if (dirty) {
                onItemChange(event);
            }
        };

        const onArrowDownKey = (event) => {
            const itemIndex = focusedItemInfo.index !== -1 ? findNextItemIndex(focusedItemInfo.index) : findFirstFocusedItemIndex();

            changeFocusedItemIndex(itemIndex);
            event.preventDefault();
        };

        const onArrowUpKey = (event) => {
            if (event.altKey) {
                if (props.popup) {
                    DomHandler.focus(targetRef.current);
                }

                if (focusedItemInfo.index !== -1) {
                    const processedItem = visibleItems[focusedItemInfo.index];
                    const grouped = isProcessedItemGroup(processedItem);

                    !grouped && onItemChange({ originalEvent: event, processedItem });
                }

                props.popup && hide(event, true);
                event.preventDefault();
            } else {
                const itemIndex = focusedItemInfo.index !== -1 ? findPrevItemIndex(focusedItemInfo.index) : findLastFocusedItemIndex();

                changeFocusedItemIndex(itemIndex);
                event.preventDefault();
            }
        };

        const onArrowLeftKey = (event) => {
            const parentIndex = activeItemPath.findIndex((item) => item.key === focusedItemInfo.parentKey);

            if (parentIndex >= 0) {
                const { index, level, parentKey } = activeItemPath[parentIndex];

                setActiveItemPath(activeItemPath.slice(0, parentIndex));
                setFocusedItemInfo({ index, level, parentKey });
                searchValue.current = '';
            }

            event.preventDefault();
        };

        const onArrowRightKey = (event) => {
            const processedItem = visibleItems[focusedItemInfo.index];
            const grouped = isProcessedItemGroup(processedItem);

            if (grouped) {
                onItemChange({ originalEvent: event, processedItem });
                setFocusedItemInfo({ index: processedItem.items.findIndex(isValidItem), level: processedItem.level + 1, parentKey: processedItem.key });
                searchValue.current = '';
            }

            event.preventDefault();
        };

        const onHomeKey = (event) => {
            changeFocusedItemIndex(findFirstItemIndex());
            event.preventDefault();
        };

        const onEndKey = (event) => {
            changeFocusedItemIndex(findLastItemIndex());
            event.preventDefault();
        };

        const onEnterKey = (event) => {
            if (focusedItemInfo.index !== -1) {
                const element = getMenuItemElement(focusedItemId);
                const anchorElement = element && DomHandler.findSingle(element, '[data-pc-section="action"]');

                props.popup && DomHandler.focus(targetRef.current);
                anchorElement ? anchorElement.click() : element && element.click();
            }

            event.preventDefault();
        };

        const onSpaceKey = (event) => {
            onEnterKey(event);
        };

        const onEscapeKey = (event) => {
            hide(event, true);
            !props.popup && setFocusedItemInfo({ index: processedItems.findIndex(isValidItem), level: 0, parentKey: '' });

            event.preventDefault();
        };

        const onTabKey = (event) => {
            if (focusedItemInfo.index !== -1) {
                const processedItem = visibleItems[focusedItemInfo.index];
                const grouped = isProcessedItemGroup(processedItem);

                !grouped && onItemChange({ originalEvent: event, processedItem });
            }

            hide(event);
        };

        const getMenuElement = () => {
            return menuRef.current.getElement() || null;
        };

        const getItemLabel = (item) => {
            return getItemProp(item, 'label');
        };

        const getProccessedItemLabel = (processedItem) => {
            return processedItem ? getItemLabel(processedItem.item) : undefined;
        };

        const isItemMatched = (processedItem) => {
            return isValidItem(processedItem) && getProccessedItemLabel(processedItem).toLocaleLowerCase().startsWith(searchValue.current.toLocaleLowerCase());
        };

        const isValidSelectedItem = (processedItem) => {
            return isValidItem(processedItem) && isSelected(processedItem);
        };

        const isSelected = (processedItem) => {
            return activeItemPath.some((p) => p.key === processedItem.key);
        };

        const findFirstItemIndex = () => {
            return visibleItems.findIndex((processedItem) => isValidItem(processedItem));
        };

        const findLastItemIndex = () => {
            return ObjectUtils.findLastIndex(visibleItems, (processedItem) => isValidItem(processedItem));
        };

        const findNextItemIndex = (index) => {
            const matchedItemIndex = index < visibleItems.length - 1 ? visibleItems.slice(index + 1).findIndex((processedItem) => isValidItem(processedItem)) : -1;

            return matchedItemIndex > -1 ? matchedItemIndex + index + 1 : index;
        };

        const findPrevItemIndex = (index) => {
            const matchedItemIndex = index > 0 ? ObjectUtils.findLastIndex(visibleItems.slice(0, index), (processedItem) => isValidItem(processedItem)) : -1;

            return matchedItemIndex > -1 ? matchedItemIndex : index;
        };

        const findSelectedItemIndex = () => {
            return visibleItems.findIndex((processedItem) => isValidSelectedItem(processedItem));
        };

        const findFirstFocusedItemIndex = () => {
            const selectedIndex = findSelectedItemIndex();

            return selectedIndex < 0 ? findFirstItemIndex() : selectedIndex;
        };

        const findLastFocusedItemIndex = () => {
            const selectedIndex = findSelectedItemIndex();

            return selectedIndex < 0 ? findLastItemIndex() : selectedIndex;
        };

        const searchItems = (char) => {
            searchValue.current = (searchValue.current || '') + char;

            let itemIndex = -1;
            let matched = false;

            if (focusedItemInfo.index !== -1) {
                itemIndex = visibleItems.slice(focusedItemInfo.index).findIndex((processedItem) => isItemMatched(processedItem));
                itemIndex = itemIndex === -1 ? visibleItems.slice(0, focusedItemInfo.index).findIndex((processedItem) => isItemMatched(processedItem)) : itemIndex + focusedItemInfo.index;
            } else {
                itemIndex = visibleItems.findIndex((processedItem) => isItemMatched(processedItem));
            }

            if (itemIndex !== -1) {
                matched = true;
            }

            if (itemIndex === -1 && focusedItemInfo.index === -1) {
                itemIndex = findFirstFocusedItemIndex();
            }

            if (itemIndex !== -1) {
                changeFocusedItemIndex(itemIndex);
            }

            if (searchTimeout.current) {
                clearTimeout(searchTimeout);
            }

            searchTimeout.current = setTimeout(() => {
                searchValue.current = '';
                searchTimeout.current = null;
            }, 500);

            return matched;
        };

        const changeFocusedItemIndex = (index) => {
            if (focusedItemInfo.index !== index) {
                setFocusedItemInfo({ ...focusedItemInfo, index });
                scrollInView(visibleItems[index]);
            }
        };

        const getMenuItemId = (processedItem) => {
            return processedItem ? processedItem.item.id || `${idState}_${processedItem.key}` : null;
        };

        const getMenuItemElement = (id) => {
            const menu = getMenuElement();
            const element = id && menu?.ownerDocument.getElementById(id);

            return menu?.contains(element) ? element : null;
        };

        const scrollInView = (processedItem) => {
            const element = getMenuItemElement(processedItem ? getMenuItemId(processedItem) : focusedItemId);

            if (element) {
                element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
            }
        };

        const createProcessedItems = React.useCallback((items, level = 0, parent = {}, parentKey = '') => {
            const processedItems = [];

            items &&
                items.forEach((item, index) => {
                    const key = (parentKey !== '' ? parentKey + '_' : '') + index;
                    const newItem = {
                        item,
                        index,
                        level,
                        key,
                        parent,
                        parentKey
                    };

                    newItem.items = createProcessedItems(item.items, level + 1, newItem, key);
                    processedItems.push(newItem);
                });

            return processedItems;
        }, []);

        const createStyle = () => {
            if (!styleElementRef.current) {
                styleElementRef.current = DomHandler.createInlineStyle((context && context.nonce) || MantleUI.nonce, context && context.styleContainer);

                const selector = `${attributeSelectorState}`;
                const innerHTML = `
@media screen and (max-width: ${props.breakpoint}) {
    .mantle-tieredmenu[${selector}] > ul {
        max-height: ${props.scrollHeight};
        overflow: ${props.scrollHeight ? 'auto' : ''};
    }

    .mantle-tieredmenu[${selector}] .mantle-submenu-list {
        position: relative;
    }

    .mantle-tieredmenu[${selector}] .mantle-menuitem-active > .mantle-submenu-list {
        left: 0;
        box-shadow: none;
        border-radius: 0;
        padding: 0 0 0 calc(var(--inline-spacing) * 2); /* @todo */
    }

    .mantle-tieredmenu[${selector}] .mantle-menuitem-active > .mantle-menuitem-link > .mantle-submenu-icon {
        transform: rotate(-180deg);
    }

    .mantle-tieredmenu[${selector}] .mantle-submenu-icon:before {
        content: "\\e930";
    }

    ${!props.popup ? `.mantle-tieredmenu[${selector}] { width: 100%; }` : ''}
}
`;

                styleElementRef.current.innerHTML = mantleCssSelectors(innerHTML);
            }
        };

        const destroyStyle = () => {
            styleElementRef.current = DomHandler.removeInlineStyle(styleElementRef.current);
        };

        const alignOverlay = () => {
            const calculateMinWidth = DomHandler.getOuterWidth(targetRef.current) > DomHandler.getOuterWidth(containerRef.current);

            DomHandler.alignOverlay(containerRef.current, targetRef.current, props.appendTo, calculateMinWidth);
        };

        const onEnter = () => {
            if (props.autoZIndex) {
                ZIndexUtils.set('menu', containerRef.current, (context && context.autoZIndex) || MantleUI.autoZIndex, props.baseZIndex || (context && context.zIndex.menu) || MantleUI.zIndex.menu);
            }

            DomHandler.addStyles(containerRef.current, { position: 'absolute', top: '0', left: '0' });
            alignOverlay();
            DomHandler.focus(menuRef.current.getElement());
            scrollInView();

            if (attributeSelectorState && props.breakpoint) {
                containerRef.current.setAttribute(attributeSelectorState, '');
                createStyle();
            }
        };

        const onEntered = () => {
            bindDocumentClickListener({ target: containerRef.current.ownerDocument });
            bindDocumentResizeListener({ target: containerRef.current.ownerDocument.defaultView });
        };

        const onExit = () => {
            targetRef.current = null;
            unbindDocumentClickListener();
            unbindDocumentResizeListener();
        };

        const onExited = () => {
            ZIndexUtils.clear(containerRef.current);
            destroyStyle();
        };

        useMountEffect(() => {
            const uniqueId = UniqueComponentId();

            !idState && setIdState(uniqueId);

            if (props.breakpoint) {
                !attributeSelectorState && setAttributeSelectorState(uniqueId);
            }
        });

        const processedItems = React.useMemo(() => createProcessedItems(props.model || []), [props.model, createProcessedItems]);
        const activeItemPath = React.useMemo(() => {
            const path = [];
            let currentLevel = processedItems;

            // Always resolve open branches against the current model, not stored child objects.
            for (const oldItem of activeItems) {
                const currentItem = currentLevel[oldItem.index];

                if (!isValidItem(currentItem) || currentItem.key !== oldItem.key || currentItem.item.id !== oldItem.item.id || !isProcessedItemGroup(currentItem)) {
                    break;
                }

                path.push(currentItem);
                currentLevel = currentItem.items;
            }

            return path;
        }, [activeItems, processedItems]);

        const focusedParent = activeItemPath.find((p) => p.key === storedFocus.parentKey);
        const visibleItems = focusedParent ? focusedParent.items : processedItems;
        const focusedItemInfo = React.useMemo(() => {
            const needsRootFocus = storedFocus.parentKey && !focusedParent;
            const needsValidItem = storedFocus.index >= 0 && !isValidItem(visibleItems[storedFocus.index]);

            return needsRootFocus || needsValidItem ? { index: visibleItems.findIndex(isValidItem), level: focusedParent ? focusedParent.level + 1 : 0, parentKey: focusedParent ? focusedParent.key : '' } : storedFocus;
        }, [focusedParent, storedFocus, visibleItems]);
        const focusedItemId = getMenuItemId(visibleItems[focusedItemInfo.index]);
        const hasOpenItems = activeItemPath.length > 0;

        React.useEffect(() => {
            if (activeItemPath.length !== activeItems.length) {
                setActiveItemPath(activeItemPath);
            }

            if (focusedItemInfo !== storedFocus) {
                setFocusedItemInfo(focusedItemInfo);
            }
        }, [activeItemPath, activeItems.length, focusedItemInfo, storedFocus]);

        useUpdateEffect(() => {
            if (!props.popup) {
                if (hasOpenItems) {
                    bindDocumentClickListener({ target: containerRef.current.ownerDocument });
                    bindDocumentResizeListener({ target: containerRef.current.ownerDocument.defaultView });
                } else {
                    unbindDocumentClickListener();
                    unbindDocumentResizeListener();
                }
            }
        }, [hasOpenItems]);

        useUpdateEffect(() => {
            if (attributeSelectorState && containerRef.current) {
                containerRef.current.setAttribute(attributeSelectorState, '');
                createStyle();
            }

            return () => {
                destroyStyle();
            };
        }, [attributeSelectorState, props.breakpoint]);

        useUnmountEffect(() => {
            ZIndexUtils.clear(containerRef.current);
        });

        React.useImperativeHandle(ref, () => ({
            props,
            toggle,
            show,
            hide,
            getElement: () => containerRef.current
        }));

        const createElement = () => {
            const rootProps = mergeProps(
                ptm('root'),
                {
                    ref: containerRef,
                    id: props.id,
                    className: classNames(props.className, cx('root')),
                    style: props.style,
                    onClick: onPanelClick
                },
                TieredMenuBase.getOtherProps(props)
            );

            const transitionProps = mergeProps(
                {
                    classNames: cx('transition'),
                    in: visibleState,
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
                <CSSTransition nodeRef={containerRef} {...transitionProps}>
                    <div {...rootProps}>
                        <TieredMenuSub
                            id={idState + '_list'}
                            ref={menuRef}
                            hostName="TieredMenu"
                            menuProps={props}
                            tabIndex={0}
                            model={processedItems}
                            ariaLabel={props.ariaLabel}
                            ariaLabelledBy={props.ariaLabelledBy}
                            ariaOrientation="vertical"
                            ariaActiveDescendant={focused ? focusedItemId : undefined}
                            menuId={idState}
                            level={0}
                            focusedItemId={focusedItemId}
                            activeItemPath={activeItemPath}
                            onFocus={onFocus}
                            onBlur={onBlur}
                            onKeyDown={onKeyDown}
                            onItemClick={onItemClick}
                            onItemMouseEnter={onItemMouseEnter}
                            root
                            popup={props.popup}
                            onHide={hide}
                            isMobileMode={isMobileMode}
                            submenuIcon={props.submenuIcon}
                            ptm={ptm}
                            cx={cx}
                            sx={sx}
                        />
                    </div>
                </CSSTransition>
            );
        };

        const element = createElement();

        return props.popup ? <Portal themeInstance={() => ptm('root')['data-mantle-theme-instance']} element={element} appendTo={props.appendTo} themeRootRef={isUnstyled() ? undefined : containerRef} themeOrigin={targetRef} /> : element;
    })
);

TieredMenu.displayName = 'TieredMenu';
