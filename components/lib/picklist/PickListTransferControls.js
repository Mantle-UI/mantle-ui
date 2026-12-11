import * as React from 'react';
import { ariaLabel } from '../api/Locale';
import { Button } from '../button/Button';
import { useMatchMedia, useMergeProps } from '../hooks/Hooks';
import { AngleDoubleDownIcon } from '../icons/angledoubledown';
import { AngleDoubleLeftIcon } from '../icons/angledoubleleft';
import { AngleDoubleRightIcon } from '../icons/angledoubleright';
import { AngleDoubleUpIcon } from '../icons/angledoubleup';
import { AngleDownIcon } from '../icons/angledown';
import { AngleLeftIcon } from '../icons/angleleft';
import { AngleRightIcon } from '../icons/angleright';
import { AngleUpIcon } from '../icons/angleup';
import { IconUtils, ObjectUtils, classNames } from '../utils/Utils';

export const PickListTransferControls = React.memo((props) => {
    const mergeProps = useMergeProps();
    const viewChanged = useMatchMedia(`(max-width: ${props.breakpoint})`, props.breakpoint);
    const { ptm, cx, unstyled } = props;

    const horizontalIconClass = 'p-picklist-horizontal-transfer-icon';

    function getIconComponent(iconType) {
        switch (iconType) {
            case 'moveToTargetIcon':
                return props.moveToTargetIcon || (viewChanged ? <AngleDownIcon /> : <AngleRightIcon className={horizontalIconClass} />);
            case 'moveAllToTargetIcon':
                return props.moveAllToTargetIcon || (viewChanged ? <AngleDoubleDownIcon /> : <AngleDoubleRightIcon className={horizontalIconClass} />);
            case 'moveToSourceIcon':
                return props.moveToSourceIcon || (viewChanged ? <AngleUpIcon /> : <AngleLeftIcon className={horizontalIconClass} />);
            case 'moveAllToSourceIcon':
                return props.moveAllToSourceIcon || (viewChanged ? <AngleDoubleUpIcon /> : <AngleDoubleLeftIcon className={horizontalIconClass} />);
            default:
                return null;
        }
    }

    const moveToTargetIcon = IconUtils.getJSXIcon(getIconComponent('moveToTargetIcon'), undefined, { props, viewChanged });
    const moveAllToTargetIcon = IconUtils.getJSXIcon(getIconComponent('moveAllToTargetIcon'), undefined, { props, viewChanged });
    const moveToSourceIcon = IconUtils.getJSXIcon(getIconComponent('moveToSourceIcon'), undefined, { props, viewChanged });
    const moveAllToSourceIcon = IconUtils.getJSXIcon(getIconComponent('moveAllToSourceIcon'), undefined, { props, viewChanged });

    const moveRightDisabled = ObjectUtils.isEmpty(props.sourceSelection) || ObjectUtils.isEmpty(props.visibleSourceList);
    const moveLeftDisabled = ObjectUtils.isEmpty(props.targetSelection) || ObjectUtils.isEmpty(props.visibleTargetList);
    const moveAllRightDisabled = ObjectUtils.isEmpty(props.visibleSourceList);
    const moveAllLeftDisabled = ObjectUtils.isEmpty(props.visibleTargetList);

    const transfer = (event, direction, candidates) => {
        const toTarget = direction === 'toTarget' || direction === 'allToTarget';
        const from = (toTarget ? props.source : props.target) ?? [];
        const to = (toTarget ? props.target : props.source) ?? [];
        const itemKey = (item) => (props.dataKey ? ObjectUtils.resolveFieldData(item, props.dataKey) : item);
        const moveAll = direction === 'allToTarget' || direction === 'allToSource';
        const occupied = moveAll ? null : new Set(to.map(itemKey));
        const moved = new Set();
        const value = [];

        for (const item of candidates ?? []) {
            if (!moveAll) {
                const key = itemKey(item);

                if (occupied.has(key)) {
                    continue;
                }

                if (key !== null && typeof key === 'object' && (ObjectUtils.findIndexInList(item, to, props.dataKey) >= 0 || ObjectUtils.findIndexInList(item, value, props.dataKey) >= 0)) {
                    continue;
                }

                occupied.add(key);
            }

            moved.add(item);
            value.push(item);
        }

        if (value.length > 0) {
            const remaining = from.filter((item) => !moved.has(item));
            const destination = [...to, ...value];

            props.onTransfer?.({
                originalEvent: event,
                source: toTarget ? remaining : destination,
                target: toTarget ? destination : remaining,
                direction,
                value
            });
        }
    };

    const moveRight = (event) => transfer(event, 'toTarget', props.sourceSelection);
    const moveAllRight = (event) => transfer(event, 'allToTarget', props.visibleSourceList);
    const moveLeft = (event) => transfer(event, 'toSource', props.targetSelection);
    const moveAllLeft = (event) => transfer(event, 'allToSource', props.visibleTargetList);

    const buttonsProps = mergeProps(
        {
            className: classNames(props.className, cx('buttons'))
        },
        ptm('buttons', { hostName: props.hostName })
    );

    return (
        <div {...buttonsProps}>
            <Button disabled={moveRightDisabled} type="button" icon={moveToTargetIcon} onClick={moveRight} pt={ptm('moveToTargetButton')} unstyled={unstyled} aria-label={ariaLabel('moveToTarget')} __parentMetadata={{ parent: props.metaData }} />
            <Button
                disabled={moveAllRightDisabled}
                type="button"
                icon={moveAllToTargetIcon}
                onClick={moveAllRight}
                pt={ptm('moveAllToTargetButton')}
                unstyled={unstyled}
                aria-label={ariaLabel('moveAllToTarget')}
                __parentMetadata={{ parent: props.metaData }}
            />
            <Button disabled={moveLeftDisabled} type="button" icon={moveToSourceIcon} onClick={moveLeft} pt={ptm('moveToSourceButton')} unstyled={unstyled} aria-label={ariaLabel('moveToSource')} __parentMetadata={{ parent: props.metaData }} />
            <Button
                disabled={moveAllLeftDisabled}
                type="button"
                icon={moveAllToSourceIcon}
                onClick={moveAllLeft}
                pt={ptm('moveAllToSourceButton')}
                unstyled={unstyled}
                aria-label={ariaLabel('moveAllToSource')}
                __parentMetadata={{ parent: props.metaData }}
            />
        </div>
    );
});

PickListTransferControls.displayName = 'PickListTransferControls';
