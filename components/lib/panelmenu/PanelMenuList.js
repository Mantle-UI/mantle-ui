import * as React from 'react';
import { DomHandler, ObjectUtils } from '../utils/Utils';
import { PanelMenuSub } from './PanelMenuSub';

const createProcessedItems = (items, level = 0, parent = {}, parentKey = '', rootItems) => {
    const processedItems = [];
    const normalizedRoot = rootItems ?? processedItems;

    items &&
        items.forEach((item, index) => {
            const key = item.key ? item.key : (parentKey !== '' ? parentKey + '_' : '') + index;
            const newItem = {
                item,
                index,
                level,
                key,
                parent,
                parentKey,
                siblings: processedItems,
                rootItems: normalizedRoot
            };

            newItem.items = createProcessedItems(item.items, level + 1, newItem, key, normalizedRoot);
            processedItems.push(newItem);
        });

    return processedItems;
};

export const PanelMenuList = React.memo((props) => {
    const { ptm, cx } = props;

    const [focused, setFocused] = React.useState(false);
    const [storedFocusedItem, setFocusedItem] = React.useState(null);
    const [expandedItems, setExpandedItems] = React.useState(null);
    const processedItems = React.useMemo(() => createProcessedItems(props.model), [props.model]);

    const getExpandedItems = (items) =>
        items.flatMap((item) => {
            const expanded = props.expandedKeys ? Boolean(props.expandedKeys[item.key]) : Boolean(ObjectUtils.getItemValue(item.item.expanded));

            return [...(expanded ? [item] : []), ...getExpandedItems(item.items)];
        });

    const activeItemPath = props.expandedKeys ? getExpandedItems(processedItems) : (expandedItems ?? getExpandedItems(processedItems));

    const searchValue = React.useRef(null);
    const searchTimeout = React.useRef(null);
    const elementRef = React.useRef(null);

    const getItemProp = (processedItem, name) => {
        return processedItem && processedItem.item ? ObjectUtils.getItemValue(processedItem.item[name]) : undefined;
    };

    const getItemLabel = (processedItem) => {
        return getItemProp(processedItem, 'label');
    };

    const isItemVisible = (processedItem) => {
        return getItemProp(processedItem, 'visible') !== false;
    };

    const isItemDisabled = (processedItem) => {
        return getItemProp(processedItem, 'disabled');
    };

    const isItemActive = (processedItem) => {
        return activeItemPath && activeItemPath.some((path) => path.key === processedItem.parentKey);
    };

    const isItemGroup = (processedItem) => {
        return ObjectUtils.isNotEmpty(processedItem.items);
    };

    const getListElement = () => {
        return elementRef.current && elementRef.current.getElement();
    };

    const onFocus = () => {
        setFocused(true);

        if (!focusedItem) {
            setFocusedItem(findFirstItem() ?? null);
        }
    };

    const onBlur = () => {
        setFocused(false);
        setFocusedItem(null);
        searchValue.current = '';
    };

    const onKeyDown = (event) => {
        const metaKey = event.metaKey || event.ctrlKey;

        switch (event.code) {
            case 'ArrowDown':
                onArrowDownKey(event);
                break;

            case 'ArrowUp':
                onArrowUpKey(event);
                break;

            case 'ArrowLeft':

            case 'ArrowRight': {
                const rtl = event.currentTarget.ownerDocument.defaultView?.getComputedStyle(event.currentTarget).direction === 'rtl';
                const expand = (event.code === 'ArrowRight') !== rtl;

                if (expand) {
                    onArrowRightKey(event);
                } else {
                    onArrowLeftKey(event);
                }

                break;
            }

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
            case 'Tab':
            case 'PageDown':
            case 'PageUp':
            case 'Backspace':
            case 'ShiftLeft':
            case 'ShiftRight':
                //NOOP
                break;

            default:
                if (!metaKey && ObjectUtils.isPrintableCharacter(event.key)) {
                    searchItems(event, event.key);
                }

                break;
        }
    };

    const onArrowDownKey = (event) => {
        const processedItem = ObjectUtils.isNotEmpty(focusedItem) ? findNextItem(focusedItem) : findFirstItem();

        changeFocusedItem({ originalEvent: event, processedItem, focusOnNext: true });
        event.preventDefault();
    };

    const onArrowUpKey = (event) => {
        const processedItem = ObjectUtils.isNotEmpty(focusedItem) ? findPrevItem(focusedItem) : findLastItem();

        changeFocusedItem({ originalEvent: event, processedItem, selfCheck: true });
        event.preventDefault();
    };

    const onArrowLeftKey = (event) => {
        if (ObjectUtils.isNotEmpty(focusedItem)) {
            const matched = activeItemPath.some((p) => p.key === focusedItem.key);

            if (matched) {
                onItemToggle({ processedItem: focusedItem, expanded: false });
            } else {
                setFocusedItem(ObjectUtils.isNotEmpty(focusedItem.parent) ? focusedItem.parent : focusedItem);
            }

            event.preventDefault();
        }
    };

    const onArrowRightKey = (event) => {
        if (ObjectUtils.isNotEmpty(focusedItem)) {
            const grouped = isItemGroup(focusedItem);

            if (grouped) {
                const matched = activeItemPath.some((p) => p.key === focusedItem.key);

                if (matched) {
                    onArrowDownKey(event);
                } else {
                    onItemToggle({ processedItem: focusedItem, expanded: true });
                }
            }

            event.preventDefault();
        }
    };

    const onHomeKey = (event) => {
        changeFocusedItem({ originalEvent: event, processedItem: findFirstItem(), allowHeaderFocus: false });
        event.preventDefault();
    };

    const onEndKey = (event) => {
        changeFocusedItem({ originalEvent: event, processedItem: findLastItem(), focusOnNext: true, allowHeaderFocus: false });
        event.preventDefault();
    };

    const onEnterKey = (event) => {
        if (ObjectUtils.isNotEmpty(focusedItem)) {
            const element = DomHandler.findSingle(getListElement(), `li[id="${`${focusedItemId}`}"]`);
            const anchorElement = element && (DomHandler.findSingle(element, '[data-pc-section="action"]') || DomHandler.findSingle(element, 'a,button'));

            anchorElement ? anchorElement.click() : element && element.click();
        }

        event.preventDefault();
    };

    const onSpaceKey = (event) => {
        onEnterKey(event);
    };

    const onItemToggle = (event) => {
        const { processedItem, expanded } = event;

        if (props.expandedKeys) {
            props.onToggle && props.onToggle({ item: processedItem.item, expanded });
        } else {
            const _activeItemPath = activeItemPath.filter((p) => p.parentKey !== processedItem.parentKey);

            expanded && _activeItemPath.push(processedItem);
            setExpandedItems(_activeItemPath);
        }

        DomHandler.focus(getListElement());
        setFocusedItem(processedItem);
    };

    const isElementInPanel = (event, element) => {
        const panel = event.currentTarget.closest('[data-pc-section="panel"]');

        return panel && panel.contains(element);
    };

    const isItemMatched = (processedItem) => {
        const label = getItemLabel(processedItem);

        return isValidItem(processedItem) && typeof label === 'string' && label.toLocaleLowerCase().startsWith(searchValue.current.toLocaleLowerCase());
    };

    const isVisibleItem = (processedItem) => {
        return !!processedItem && (processedItem.level === 0 || isItemActive(processedItem)) && isItemVisible(processedItem);
    };

    const isValidItem = (processedItem) => {
        return !!processedItem && !isItemDisabled(processedItem) && !getItemProp(processedItem, 'separator');
    };

    const findFirstItem = () => {
        return visibleItems.find((processedItem) => isValidItem(processedItem));
    };

    const findLastItem = () => {
        return ObjectUtils.findLast(visibleItems, (processedItem) => isValidItem(processedItem));
    };

    const findNextItem = (processedItem) => {
        const index = visibleItems.findIndex((item) => item.key === processedItem.key);
        const matchedItem = index < visibleItems.length - 1 ? visibleItems.slice(index + 1).find((pItem) => isValidItem(pItem)) : undefined;

        return matchedItem || processedItem;
    };

    const findPrevItem = (processedItem) => {
        const index = visibleItems.findIndex((item) => item.key === processedItem.key);
        const matchedItem = index > 0 ? ObjectUtils.findLast(visibleItems.slice(0, index), (pItem) => isValidItem(pItem)) : undefined;

        return matchedItem || processedItem;
    };

    const searchItems = (event, char) => {
        searchValue.current = (searchValue.current || '') + char;

        let matchedItem = null;
        let matched = false;

        if (ObjectUtils.isNotEmpty(focusedItem)) {
            const focusedItemIndex = visibleItems.findIndex((processedItem) => processedItem.key === focusedItem.key);

            matchedItem = visibleItems.slice(focusedItemIndex).find((processedItem) => isItemMatched(processedItem));
            matchedItem = ObjectUtils.isEmpty(matchedItem) ? visibleItems.slice(0, focusedItemIndex).find((processedItem) => isItemMatched(processedItem)) : matchedItem;
        } else {
            matchedItem = visibleItems.find((processedItem) => isItemMatched(processedItem));
        }

        if (ObjectUtils.isNotEmpty(matchedItem)) {
            matched = true;
        }

        if (ObjectUtils.isEmpty(matchedItem) && ObjectUtils.isEmpty(focusedItem)) {
            matchedItem = findFirstItem();
        }

        if (ObjectUtils.isNotEmpty(matchedItem)) {
            changeFocusedItem({
                originalEvent: event,
                processedItem: matchedItem,
                allowHeaderFocus: false
            });
        }

        if (searchTimeout) {
            clearTimeout(searchTimeout.current);
        }

        searchTimeout.current = setTimeout(() => {
            searchValue.current = '';
            searchTimeout.current = null;
        }, 500);

        return matched;
    };

    const changeFocusedItem = (event) => {
        const { originalEvent, processedItem, focusOnNext, selfCheck, allowHeaderFocus = true } = event;

        if (processedItem && processedItem.key !== focusedItem?.key) {
            setFocusedItem(processedItem);
            scrollInView(`${props.panelId}_${processedItem.key}`);
        } else if (allowHeaderFocus) {
            props.onHeaderFocus && props.onHeaderFocus({ originalEvent, focusOnNext, selfCheck });
        }
    };

    const scrollInView = (id) => {
        const list = getListElement();
        const element = list?.ownerDocument.getElementById(id);

        if (element) {
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
        }
    };

    const flatItems = (processedItems, processedFlattenItems = []) => {
        processedItems &&
            processedItems.forEach((processedItem) => {
                if (isVisibleItem(processedItem)) {
                    processedFlattenItems.push(processedItem);
                    flatItems(processedItem.items, processedFlattenItems);
                }
            });

        return processedFlattenItems;
    };

    const visibleItems = flatItems(processedItems);

    // Explicit keys identify the item across replacements; generated keys only describe its path.
    const hasSameFocusIdentity = (item, previous) => {
        if (item.item === previous.item) {
            return true;
        }

        if (item.item.key || previous.item.key) {
            return Boolean(item.item.key && item.item.key === previous.item.key);
        }

        const label = getItemLabel(previous);

        return typeof label === 'string' && label === getItemLabel(item) && item.item.url === previous.item.url && item.item.id === previous.item.id;
    };

    const hasSameFocusParent = (item, previous) => {
        let next = item.parent;
        let prior = previous.parent;

        while (next?.item && prior?.item) {
            if (!hasSameFocusIdentity(next, prior)) {
                return false;
            }

            next = next.parent;
            prior = prior.parent;
        }

        return !next?.item && !prior?.item;
    };

    const isCurrentVisibleItem = (item) => {
        if (!isValidItem(item)) {
            return false;
        }

        let candidate = item;

        while (candidate?.item) {
            if (!isVisibleItem(candidate)) {
                return false;
            }

            candidate = candidate.parent;
        }

        return true;
    };

    const findUniqueFocusItem = (items, matches) => {
        let match = null;

        for (const item of items) {
            if (!matches(item)) {
                continue;
            }

            if (match) {
                return null;
            }

            match = item;
        }

        return match;
    };

    const findContinuingItem = (previous) => {
        // Ordinary key navigation reuses the already normalized item.
        if (previous.rootItems === processedItems) {
            return isCurrentVisibleItem(previous) ? previous : null;
        }

        if (previous.item.key) {
            return visibleItems.find((item) => item.key === previous.key && item.item.key && isValidItem(item));
        }

        const existing = findUniqueFocusItem(visibleItems, (item) => item.item === previous.item && hasSameFocusParent(item, previous) && isValidItem(item));

        if (existing) {
            return existing;
        }

        const sameSlot = findUniqueFocusItem(visibleItems, (item) => !item.item.key && hasSameFocusIdentity(item, previous) && hasSameFocusParent(item, previous));
        const oldMatch = sameSlot && findUniqueFocusItem(previous.siblings, (item) => !item.item.key && hasSameFocusIdentity(item, previous));

        return oldMatch && sameSlot.key === previous.key && isValidItem(sameSlot) ? sameSlot : null;
    };

    const resolveFocusedItem = () => {
        let candidate = storedFocusedItem;

        while (candidate?.item) {
            const match = findContinuingItem(candidate);

            if (match) {
                return match;
            }

            candidate = candidate.parent;
        }

        if (!storedFocusedItem) {
            return null;
        }

        // Do not move focus to an unrelated item that now occupies the removed positional slot.
        return visibleItems.find((item) => item.key !== storedFocusedItem.key && isValidItem(item)) ?? null;
    };

    const focusedItem = resolveFocusedItem();
    const focusedItemId = focusedItem ? `${props.panelId}_${focusedItem.key}` : null;

    React.useEffect(() => {
        setExpandedItems(null);
    }, [props.model]);

    React.useEffect(() => {
        if (storedFocusedItem !== focusedItem) {
            setFocusedItem(focusedItem);
        }
    }, [focusedItem, storedFocusedItem]);

    React.useEffect(() => () => clearTimeout(searchTimeout.current), []);

    return (
        <PanelMenuSub
            hostName="PanelMenu"
            id={props.panelId + '_list'}
            ref={elementRef}
            role="tree"
            tabIndex={-1}
            ariaActivedescendant={focused ? focusedItemId : undefined}
            panelId={props.panelId}
            focusedItemId={focused ? focusedItemId : undefined}
            model={processedItems}
            activeItemPath={activeItemPath}
            menuProps={props.menuProps}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            onItemToggle={onItemToggle}
            level={0}
            className={cx('submenu')}
            expandIcon={props.expandIcon}
            collapseIcon={props.collapseIcon}
            root
            ptm={ptm}
            cx={cx}
        />
    );
});

PanelMenuList.displayName = 'PanelMenuList';
