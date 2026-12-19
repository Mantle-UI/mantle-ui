import * as React from 'react';
import MantleUI, { FilterService, MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useUpdateEffect } from '../hooks/Hooks';
import { DomHandler, ObjectUtils, UniqueComponentId, classNames, mantleCssSelectors } from '../utils/Utils';
import { PickListBase } from './PickListBase';
import { PickListControls } from './PickListControls';
import { PickListSubList } from './PickListSubList';
import { PickListTransferControls } from './PickListTransferControls';

export const PickList = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = PickListBase.getProps(inProps, context);

        const [sourceSelectionState, setSourceSelectionState] = React.useState([]);
        const [targetSelectionState, setTargetSelectionState] = React.useState([]);
        const [sourceFilterValueState, setSourceFilterValueState] = React.useState('');
        const [targetFilterValueState, setTargetFilterValueState] = React.useState('');
        const [attributeSelectorState, setAttributeSelectorState] = React.useState(props.id);
        const [focusedOptionIndex, setFocusedOptionIndex] = React.useState(-1);
        const [focusedOptionId, setFocusedOptionId] = React.useState(null);
        const [focused, setFocused] = React.useState({ source: false, target: false });

        const metaData = {
            props,
            state: {
                sourceSelection: sourceSelectionState,
                targetSelection: targetSelectionState,
                sourceFilterValue: sourceFilterValueState,
                targetFilterValue: targetFilterValueState,
                attributeSelector: attributeSelectorState
            }
        };
        const { ptm, cx, isUnstyled } = PickListBase.setMetaData(metaData);

        useHandleStyle(PickListBase.css.styles, isUnstyled, { name: 'picklist' });
        const elementRef = React.useRef(null);
        const sourceListElementRef = React.useRef(null);
        const targetListElementRef = React.useRef(null);
        const reorderedListElementRef = React.useRef(null);
        const reorderDirection = React.useRef(null);
        const styleElementRef = React.useRef(null);
        const sourceSelection = props.sourceSelection ? props.sourceSelection : sourceSelectionState;
        const targetSelection = props.targetSelection ? props.targetSelection : targetSelectionState;
        const sourceFilteredValue = props.onSourceFilterChange ? props.sourceFilterValue : sourceFilterValueState;
        const targetFilteredValue = props.onTargetFilterChange ? props.targetFilterValue : targetFilterValueState;
        const hasFilterBy = ObjectUtils.isNotEmpty(props.filterBy);
        const showSourceFilter = hasFilterBy && props.showSourceFilter;
        const showTargetFilter = hasFilterBy && props.showTargetFilter;

        const onSourceReorder = (event) => {
            handleChange(event, mergeReorderedValues(props.source, sourceList, event.value), props.target);
            reorderedListElementRef.current = getListElement('source');
            reorderDirection.current = event.direction;
        };

        const onTargetReorder = (event) => {
            handleChange(event, props.source, mergeReorderedValues(props.target, targetList, event.value));
            reorderedListElementRef.current = getListElement('target');
            reorderDirection.current = event.direction;
        };

        const handleScrollPosition = (listElement, direction) => {
            if (listElement) {
                switch (direction) {
                    case 'up':
                        scrollInView(listElement, -1);
                        break;

                    case 'top':
                        listElement.scrollTop = 0;
                        break;

                    case 'down':
                        scrollInView(listElement, 1);
                        break;

                    case 'bottom':
                        /* TODO: improve this code block */
                        setTimeout(() => (listElement.scrollTop = listElement.scrollHeight), 100);
                        break;

                    default:
                        break;
                }
            }
        };

        const handleChange = (event, source, target) => {
            if (props.onChange) {
                props.onChange({
                    originalEvent: event.originalEvent,
                    source,
                    target
                });
            }
        };

        const onTransfer = (event) => {
            const { originalEvent, source, target, direction, value } = event;
            const onMove = {
                toTarget: props.onMoveToTarget,
                allToTarget: props.onMoveAllToTarget,
                toSource: props.onMoveToSource,
                allToSource: props.onMoveAllToSource
            }[direction];

            onMove?.({ originalEvent, value });

            const selectedValue = direction === 'toTarget' || direction === 'toSource' ? value : [];

            onSelectionChange({ originalEvent, value: selectedValue }, 'sourceSelection', props.onSourceSelectionChange);
            onSelectionChange({ originalEvent, value: selectedValue }, 'targetSelection', props.onTargetSelectionChange);

            setTargetSelectionState([]);
            setSourceSelectionState([]);

            handleChange(event, source, target);
        };

        const scrollInView = (listContainer, direction = 1) => {
            let selectedItems = listContainer.getElementsByClassName('p-highlight');

            if (ObjectUtils.isNotEmpty(selectedItems)) {
                DomHandler.scrollInView(listContainer, direction === -1 ? selectedItems[0] : selectedItems[selectedItems.length - 1]);
            }
        };

        const onSelectionChange = (e, stateKey, callback) => {
            if (stateKey === 'sourceSelection') {
                setSourceSelectionState(e.value);
            } else {
                setTargetSelectionState(e.value);
            }

            if (callback) {
                callback(e);
            }
        };

        const onFilter = (event) => {
            const { originalEvent, value, type } = event;
            const [setFilterState, onFilterChange] = type === 'source' ? [setSourceFilterValueState, props.onSourceFilterChange] : [setTargetFilterValueState, props.onTargetFilterChange];

            if (onFilterChange) {
                onFilterChange({ originalEvent, value });
            } else {
                setFilterState(value);
            }
        };

        const filterSource = (value = '') => {
            const filteredValue = value.trim().toLocaleLowerCase(props.filterLocale);

            return filter(props.source, filteredValue);
        };

        const filterTarget = (value = '') => {
            const filteredValue = value.trim().toLocaleLowerCase(props.filterLocale);

            return filter(props.target, filteredValue);
        };

        const filter = (list, filterValue) => {
            const searchFields = hasFilterBy ? props.filterBy.split(',') : [];

            return FilterService.filter(list, searchFields, filterValue, props.filterMatchMode, props.filterLocale);
        };

        const getVisibleList = (list, type) => {
            const [filteredValue, filterCallback] = type === 'source' ? [sourceFilteredValue, filterSource] : [targetFilteredValue, filterTarget];

            return hasFilterBy && ObjectUtils.isNotEmpty(filteredValue) ? filterCallback(filteredValue) : list;
        };

        const sourceList = getVisibleList(props.source, 'source') ?? [];
        const targetList = getVisibleList(props.target, 'target') ?? [];

        const getVisibleSelection = (list, selection) => {
            if (!selection.length) {
                return [];
            }

            const itemKey = (item) => (props.dataKey ? ObjectUtils.resolveFieldData(item, props.dataKey) : item);
            const selectionKeys = new Set(selection.map(itemKey));

            return list.filter((item) => {
                const key = itemKey(item);

                return selectionKeys.has(key) || (key !== null && typeof key === 'object' && ObjectUtils.findIndexInList(item, selection, props.dataKey) >= 0);
            });
        };

        const sourceVisibleSelection = getVisibleSelection(sourceList, sourceSelection);
        const targetVisibleSelection = getVisibleSelection(targetList, targetSelection);

        const mergeReorderedValues = (fullList, visibleList, reordered) => {
            if (fullList === visibleList) {
                return reordered;
            }

            const visible = new Set(visibleList);
            let visibleIndex = 0;

            return fullList.map((item) => (visible.has(item) ? reordered[visibleIndex++] : item));
        };

        const findCurrentFocusedIndex = (listElement) => {
            if (focusedOptionIndex === -1) {
                const itemList = listElement && listElement.children ? [...listElement.children] : [];
                let selectedOptionIndex = findFirstSelectedOptionIndex(listElement, itemList);

                if (props.autoOptionFocus && selectedOptionIndex === -1) {
                    selectedOptionIndex = findFirstFocusedOptionIndex(listElement, itemList);
                }

                return selectedOptionIndex;
            }

            return -1;
        };

        const findFirstSelectedOptionIndex = (listElement, itemList) => {
            const selectedFirstItem = DomHandler.findSingle(listElement, '[data-p-highlight="true"]');

            return itemList.indexOf(selectedFirstItem);
        };

        const findFirstFocusedOptionIndex = (listElement, itemList) => {
            const firstFocusableItem = DomHandler.findSingle(listElement, '[data-pc-section="item"]');

            return ObjectUtils.findIndexInList(firstFocusableItem, itemList);
        };

        const onListFocus = (event, type) => {
            setFocused({ source: type === 'source', target: type === 'target' });

            const listElement = getListElement(type);
            const currentFocusedIndex = findCurrentFocusedIndex(listElement);

            changeFocusedOptionIndex(currentFocusedIndex, type);
            props.onFocus && props.onFocus(event);
        };

        const onListBlur = (event, type) => {
            setFocused((previous) => ({ ...previous, [type]: false }));
            setFocusedOptionIndex(-1);
            props.onBlur && props.onBlur(event);
        };

        const onItemClick = (event, type, arrowKeyClick = false) => {
            let originalEvent = event.originalEvent;
            let item = event.value;
            let selectedId = event.id;
            let isSource = type === 'source';
            let selection = [...(isSource ? sourceSelection : targetSelection)];
            let index = ObjectUtils.findIndexInList(item, selection, props.dataKey);
            let selected = index !== -1;
            let metaSelection = props.metaKeySelection;

            if (!arrowKeyClick) {
                setFocusedOptionIndex(selectedId);
            }

            if (metaSelection) {
                const metaKey = originalEvent.metaKey || originalEvent.ctrlKey || originalEvent.shiftKey;

                if (selected && metaKey) {
                    selection.splice(index, 1);
                } else {
                    if (!metaKey) {
                        selection.length = 0;
                    }

                    selection.push(item);
                }
            } else if (selected) {
                selection.splice(index, 1);
            } else {
                selection.push(item);
            }

            if (isSource) {
                onSelectionChange({ originalEvent: originalEvent, value: selection }, 'sourceSelection', props.onSourceSelectionChange);
            } else {
                onSelectionChange({ originalEvent: originalEvent, value: selection }, 'targetSelection', props.onTargetSelectionChange);
            }
        };

        const onOptionMouseDown = ({ index, type }) => {
            setFocused({ source: type === 'source', target: type === 'target' });
            changeFocusedOptionIndex(index, type);
        };

        const onListKeyDown = (event, type) => {
            switch (event.code || (event.key === ' ' ? 'Space' : event.key)) {
                case 'ArrowDown':
                    onArrowDownKey(event, type);
                    break;

                case 'ArrowUp':
                    onArrowUpKey(event, type);
                    break;

                case 'Home':
                    onHomeKey(event, type);
                    break;

                case 'End':
                    onEndKey(event, type);
                    break;

                case 'Enter':
                case 'NumpadEnter':
                    onEnterKey(event, type);
                    break;

                case 'Space':
                    onSpaceKey(event, type);
                    break;

                case 'KeyA':
                    if (event.ctrlKey || event.metaKey) {
                        const isSource = type === 'source';

                        if (isSource) {
                            setSourceSelectionState([...sourceList]);
                        } else {
                            setTargetSelectionState([...targetList]);
                        }

                        onSelectionChange({ originalEvent: event, value: isSource ? [...sourceList] : [...targetList] }, isSource ? 'sourceSelection' : 'targetSelection', isSource ? props.onSourceSelectionChange : props.onTargetSelectionChange);
                        event.preventDefault();
                    }

                    break;
                case 'KeyD':
                    if (event.ctrlKey || event.metaKey) {
                        const isSource = type === 'source';

                        if (isSource) {
                            setSourceSelectionState([]);
                        } else {
                            setTargetSelectionState([]);
                        }

                        onSelectionChange({ originalEvent: event, value: [] }, isSource ? 'sourceSelection' : 'targetSelection', isSource ? props.onSourceSelectionChange : props.onTargetSelectionChange);
                        event.preventDefault();
                    }

                    break;
                default:
                    break;
            }
        };

        const onArrowDownKey = (event, type) => {
            const optionIndex = findNextOptionIndex(focusedOptionIndex, type);
            const visibleList = getVisibleList(type === 'source' ? props.source : props.target, type);

            changeFocusedOptionIndex(optionIndex, type);

            if (visibleList?.[optionIndex] !== undefined && event.shiftKey) {
                onItemClick({ originalEvent: event, value: visibleList[optionIndex] }, type, true);
            }

            event.preventDefault();
        };

        const onArrowUpKey = (event, type) => {
            const optionIndex = findPrevOptionIndex(focusedOptionIndex, type);
            const visibleList = getVisibleList(type === 'source' ? props.source : props.target, type);

            changeFocusedOptionIndex(optionIndex, type);

            if (visibleList?.[optionIndex] !== undefined && event.shiftKey) {
                onItemClick({ originalEvent: event, value: visibleList[optionIndex] }, type, true);
            }

            event.preventDefault();
        };

        const onEnterKey = (event, type) => {
            const listElement = getListElement(type);
            const visibleList = getVisibleList(type === 'source' ? props.source : props.target, type);
            const items = DomHandler.find(listElement, '[data-pc-section="item"]');
            const matchedOptionIndex = [...items].findIndex((item) => item.id === focusedOptionIndex);

            if (matchedOptionIndex >= 0 && visibleList?.length > matchedOptionIndex) {
                onItemClick({ originalEvent: event, value: visibleList[matchedOptionIndex], id: focusedOptionIndex }, type);
            }

            event.preventDefault();
        };

        const onSpaceKey = (event, type) => {
            event.preventDefault();

            const isSource = type === 'source';
            const selection = isSource ? sourceSelection : targetSelection;

            if (event.shiftKey && selection && selection.length > 0) {
                const listItems = isSource ? sourceList : targetList;
                const listElement = getListElement(type);
                const items = DomHandler.find(listElement, '[data-pc-section="item"]');
                const selectedItemIndex = ObjectUtils.findIndexInList(selection[0], listItems, props.dataKey);
                const matchedOptionIndex = [...items].findIndex((item) => item.id === focusedOptionIndex);

                if (matchedOptionIndex < 0) {
                    return;
                }

                const anchor = selectedItemIndex < 0 ? matchedOptionIndex : selectedItemIndex;
                const rangeSelection = listItems.slice(Math.min(anchor, matchedOptionIndex), Math.max(anchor, matchedOptionIndex) + 1);

                if (isSource) {
                    onSelectionChange({ originalEvent: event, value: rangeSelection }, 'sourceSelection', props.onSourceSelectionChange);
                } else {
                    onSelectionChange({ originalEvent: event, value: rangeSelection }, 'targetSelection', props.onTargetSelectionChange);
                }
            } else {
                onEnterKey(event, type);
            }
        };

        const onHomeKey = (event, type) => {
            if ((event.ctrlKey || event.metaKey) && event.shiftKey) {
                const isSource = type === 'source';
                const listItems = isSource ? sourceList : targetList;
                const listElement = getListElement(type);
                const items = DomHandler.find(listElement, '[data-pc-section="item"]');
                const matchedOptionIndex = [...items].findIndex((item) => item.id === focusedOptionIndex);

                if (matchedOptionIndex < 0) {
                    return;
                }

                const selection = [...listItems].slice(0, matchedOptionIndex + 1);

                if (isSource) {
                    onSelectionChange({ originalEvent: event, value: selection }, 'sourceSelection', props.onSourceSelectionChange);
                } else {
                    onSelectionChange({ originalEvent: event, value: selection }, 'targetSelection', props.onTargetSelectionChange);
                }
            } else {
                changeFocusedOptionIndex(0, type);
            }

            event.preventDefault();
        };

        const onEndKey = (event, type) => {
            const listElement = getListElement(type);
            const items = DomHandler.find(listElement, '[data-pc-section="item"]');

            if ((event.ctrlKey || event.metaKey) && event.shiftKey) {
                const isSource = type === 'source';
                const listItems = isSource ? sourceList : targetList;
                const matchedOptionIndex = [...items].findIndex((item) => item.id === focusedOptionIndex);

                if (matchedOptionIndex < 0) {
                    return;
                }

                const selection = [...listItems].slice(matchedOptionIndex, items.length);

                if (isSource) {
                    onSelectionChange({ originalEvent: event, value: selection }, 'sourceSelection', props.onSourceSelectionChange);
                } else {
                    onSelectionChange({ originalEvent: event, value: selection }, 'targetSelection', props.onTargetSelectionChange);
                }
            } else {
                changeFocusedOptionIndex(items.length - 1, type);
            }

            event.preventDefault();
        };

        const findNextOptionIndex = (index, type) => {
            const listElement = getListElement(type);
            const items = DomHandler.find(listElement, '[data-pc-section="item"]');

            const matchedOptionIndex = [...items].findIndex((link) => link.id === index);

            return matchedOptionIndex < items.length - 1 ? matchedOptionIndex + 1 : -1;
        };

        const findPrevOptionIndex = (index, type) => {
            const listElement = getListElement(type);
            const items = DomHandler.find(listElement, '[data-pc-section="item"]');
            const matchedOptionIndex = [...items].findIndex((link) => link.id === index);

            return matchedOptionIndex > -1 ? matchedOptionIndex - 1 : 0;
        };

        const changeFocusedOptionIndex = (index, type) => {
            const listElement = getListElement(type);

            const items = DomHandler.find(listElement, '[data-pc-section="item"]');

            let order;

            if (!items.length) {
                setFocusedOptionIndex(-1);

                return;
            }

            if (index >= items.length) {
                order = items.length - 1;
            } else if (index < 0) {
                return;
            } else {
                order = index;
            }

            setFocusedOptionIndex(items[order].getAttribute('id'));
            scrollInViewWithFocus(items[order].getAttribute('id'), type);
        };

        const scrollInViewWithFocus = (id, type) => {
            const listElement = getListElement(type);
            const element = DomHandler.find(listElement, '[data-pc-section="item"]').find((item) => item.id === id);

            if (element) {
                element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
            }
        };

        const getListElement = (type) => {
            return type === 'source' ? sourceListElementRef.current.getElement() : targetListElementRef.current.getElement();
        };

        const createStyle = () => {
            if (!styleElementRef.current) {
                styleElementRef.current = DomHandler.createInlineStyle((context && context.nonce) || MantleUI.nonce, context && context.styleContainer);

                let innerHTML = `
@media screen and (max-width: ${props.breakpoint}) {
    .mantle-picklist[${attributeSelectorState}] {
        flex-direction: column;
    }

    .mantle-picklist[${attributeSelectorState}] .mantle-picklist-buttons {
        padding: var(--content-padding);
        flex-direction: row;
    }

    .mantle-picklist[${attributeSelectorState}] .mantle-picklist-buttons .mantle-button {
        margin-right: var(--inline-spacing);
        margin-bottom: 0;
    }

    .mantle-picklist[${attributeSelectorState}] .mantle-picklist-buttons .mantle-button:last-child {
        margin-right: 0;
    }
}
`;

                styleElementRef.current.innerHTML = mantleCssSelectors(innerHTML);
            }
        };

        const destroyStyle = () => {
            styleElementRef.current = DomHandler.removeInlineStyle(styleElementRef.current);
        };

        React.useImperativeHandle(ref, () => ({
            props,
            getElement: () => elementRef.current
        }));

        useUpdateEffect(() => {
            if (attributeSelectorState) {
                elementRef.current.setAttribute(attributeSelectorState, '');
                createStyle();
            }

            return () => {
                destroyStyle();
            };
        }, [attributeSelectorState, props.breakpoint]);

        useUpdateEffect(() => {
            if (!props.id && !attributeSelectorState) {
                setAttributeSelectorState(UniqueComponentId());
            }

            if (reorderedListElementRef.current) {
                handleScrollPosition(reorderedListElementRef.current, reorderDirection.current);
                reorderedListElementRef.current = null;
                reorderDirection.current = null;
            }
        });

        useUpdateEffect(() => {
            let _focusedOptionId = focusedOptionIndex !== -1 ? focusedOptionIndex : null;

            setFocusedOptionId(_focusedOptionId);
        }, [focusedOptionIndex]);

        const sourceItemTemplate = props.sourceItemTemplate ? props.sourceItemTemplate : props.itemTemplate;
        const targetItemTemplate = props.targetItemTemplate ? props.targetItemTemplate : props.itemTemplate;

        const rootProps = mergeProps(
            ptm('root'),
            {
                id: attributeSelectorState,
                ref: elementRef,
                className: classNames(props.className, cx('root')),
                style: props.style
            },
            PickListBase.getOtherProps(props)
        );

        return (
            <div {...rootProps}>
                {props.showSourceControls && (
                    <PickListControls
                        hostName="PickList"
                        list={sourceList}
                        selection={sourceVisibleSelection}
                        onReorder={onSourceReorder}
                        className={cx('sourceControls')}
                        dataKey={props.dataKey}
                        moveUpIcon={props.moveUpIcon}
                        moveTopIcon={props.moveTopIcon}
                        moveDownIcon={props.moveDownIcon}
                        moveBottomIcon={props.moveBottomIcon}
                        ptm={ptm}
                        cx={cx}
                        unstyled={props.unstyled}
                        metaData={metaData}
                    />
                )}

                <PickListSubList
                    hostName="PickList"
                    ref={sourceListElementRef}
                    type="source"
                    list={sourceList}
                    parentId={attributeSelectorState}
                    selection={sourceSelection}
                    onSelectionChange={(e) => onSelectionChange(e, 'sourceSelection', props.onSourceSelectionChange)}
                    onListKeyDown={(e) => onListKeyDown(e, 'source')}
                    onListFocus={(e) => onListFocus(e, 'source')}
                    onListBlur={(e) => onListBlur(e, 'source')}
                    onOptionMouseDown={(index) => onOptionMouseDown(index, 'source')}
                    onItemClick={(e) => onItemClick(e, 'source')}
                    focusedOptionId={focused.source ? focusedOptionId : null}
                    ariaActivedescendant={focused.source ? focusedOptionId : null}
                    itemTemplate={sourceItemTemplate}
                    header={props.sourceHeader}
                    style={props.sourceStyle}
                    listProps={props.sourceListProps}
                    className={cx('listSourceWrapper')}
                    listClassName={cx('listSource')}
                    metaKeySelection={props.metaKeySelection}
                    tabIndex={props.tabIndex}
                    dataKey={props.dataKey}
                    filterValue={sourceFilteredValue}
                    onFilter={onFilter}
                    showFilter={showSourceFilter}
                    placeholder={props.sourceFilterPlaceholder}
                    filterTemplate={props.sourceFilterTemplate}
                    sourceFilterIcon={props.sourceFilterIcon}
                    ptm={ptm}
                    cx={cx}
                    focusedList={focused}
                    changeFocusedOptionIndex={changeFocusedOptionIndex}
                    focusOnHover={props.focusOnHover}
                />

                <PickListTransferControls
                    hostName="PickList"
                    onTransfer={onTransfer}
                    source={props.source}
                    visibleSourceList={sourceList}
                    target={props.target}
                    breakpoint={props.breakpoint}
                    visibleTargetList={targetList}
                    sourceSelection={sourceVisibleSelection}
                    targetSelection={targetVisibleSelection}
                    dataKey={props.dataKey}
                    moveToTargetIcon={props.moveToTargetIcon}
                    moveAllToTargetIcon={props.moveAllToTargetIcon}
                    moveToSourceIcon={props.moveToSourceIcon}
                    moveAllToSourceIcon={props.moveAllToSourceIcon}
                    ptm={ptm}
                    cx={cx}
                    unstyled={props.unstyled}
                    metaData={metaData}
                />

                <PickListSubList
                    hostName="PickList"
                    ref={targetListElementRef}
                    type="target"
                    list={targetList}
                    selection={targetSelection}
                    parentId={attributeSelectorState}
                    onSelectionChange={(e) => onSelectionChange(e, 'targetSelection', props.onTargetSelectionChange)}
                    onListKeyDown={(e) => onListKeyDown(e, 'target')}
                    onListFocus={(e) => onListFocus(e, 'target')}
                    onListBlur={(e) => onListBlur(e, 'target')}
                    onOptionMouseDown={(index) => onOptionMouseDown(index, 'target')}
                    onItemClick={(e) => onItemClick(e, 'target')}
                    focusedOptionId={focused.target ? focusedOptionId : null}
                    ariaActivedescendant={focused.target ? focusedOptionId : null}
                    itemTemplate={targetItemTemplate}
                    header={props.targetHeader}
                    style={props.targetStyle}
                    listProps={props.targetListProps}
                    className={cx('listTargetWrapper')}
                    listClassName={cx('listWrapper')}
                    metaKeySelection={props.metaKeySelection}
                    tabIndex={props.tabIndex}
                    dataKey={props.dataKey}
                    filterValue={targetFilteredValue}
                    onFilter={onFilter}
                    showFilter={showTargetFilter}
                    placeholder={props.targetFilterPlaceholder}
                    filterTemplate={props.targetFilterTemplate}
                    targetFilterIcon={props.targetFilterIcon}
                    ptm={ptm}
                    cx={cx}
                    focusedList={focused}
                    changeFocusedOptionIndex={changeFocusedOptionIndex}
                    focusOnHover={props.focusOnHover}
                />

                {props.showTargetControls && (
                    <PickListControls
                        hostName="PickList"
                        list={targetList}
                        selection={targetVisibleSelection}
                        onReorder={onTargetReorder}
                        className={cx('targetControls')}
                        dataKey={props.dataKey}
                        moveUpIcon={props.moveUpIcon}
                        moveTopIcon={props.moveTopIcon}
                        moveDownIcon={props.moveDownIcon}
                        moveBottomIcon={props.moveBottomIcon}
                        ptm={ptm}
                        cx={cx}
                        unstyled={props.unstyled}
                        metaData={metaData}
                    />
                )}
            </div>
        );
    })
);

PickList.displayName = 'PickList';
