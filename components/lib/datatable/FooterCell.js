import * as React from 'react';
import { ColumnBase } from '../column/ColumnBase';
import { useMergeProps } from '../hooks/Hooks';
import { classNames, ObjectUtils } from '../utils/Utils';
import { getFrozenColumnOffset, getFrozenSide } from './FrozenColumn';

export const FooterCell = React.memo((props) => {
    const [styleObjectState, setStyleObjectState] = React.useState({});
    const elementRef = React.useRef(null);
    const mergeProps = useMergeProps();
    const getColumnProps = () => ColumnBase.getCProps(props.column);
    const { ptm, ptmo, cx } = props.ptCallbacks;

    const getColumnPTOptions = (key) => {
        const cProps = getColumnProps();
        const columnMetaData = {
            props: cProps,
            parent: props.metaData,
            hostName: props.hostName,
            state: {
                styleObject: styleObjectState
            },
            context: {
                index: props.index,
                size: props.metaData.props.size,
                showGridlines: props.metaData.props.showGridlines
            }
        };

        return mergeProps(ptm(`column.${key}`, { column: columnMetaData }), ptm(`column.${key}`, columnMetaData), ptmo(cProps, key, columnMetaData));
    };

    const getColumnProp = (name) => ColumnBase.getCProp(props.column, name);

    const getStyle = () => {
        const footerStyle = getColumnProp('footerStyle');
        const columnStyle = getColumnProp('style');

        return getColumnProp('frozen') ? Object.assign({}, columnStyle, footerStyle, styleObjectState) : Object.assign({}, columnStyle, footerStyle);
    };

    const updateStickyPosition = () => {
        if (getColumnProp('frozen') && elementRef.current) {
            const side = getFrozenSide(getColumnProp('alignFrozen'));
            const nextStyle = { [side]: `${getFrozenColumnOffset(elementRef.current, side)}px` };

            if (nextStyle.left !== styleObjectState.left || nextStyle.right !== styleObjectState.right) {
                setStyleObjectState(nextStyle);
            }
        }
    };

    React.useEffect(() => {
        if (getColumnProp('frozen')) {
            updateStickyPosition();
        }
    });

    const style = getStyle();
    const align = getColumnProp('align');
    const colSpan = getColumnProp('colSpan');
    const rowSpan = getColumnProp('rowSpan');
    const content = ObjectUtils.getJSXElement(getColumnProp('footer'), { props: props.tableProps });
    const footerCellProps = mergeProps(
        {
            style,
            className: classNames(getColumnProp('footerClassName'), getColumnProp('className'), cx('footerCell', { getColumnProp, align })),
            role: 'cell',
            'data-p-frozen-side': getColumnProp('frozen') ? getFrozenSide(getColumnProp('alignFrozen')) : undefined,
            colSpan,
            rowSpan
        },
        getColumnPTOptions('root'),
        getColumnPTOptions('footerCell')
    );

    return (
        <td ref={elementRef} {...footerCellProps}>
            {content}
        </td>
    );
});

FooterCell.displayName = 'FooterCell';
