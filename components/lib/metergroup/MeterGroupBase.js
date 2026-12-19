import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) => [
        classNames('p-metergroup p-component', {
            'p-metergroup-horizontal': props.orientation === 'horizontal',
            'p-metergroup-vertical': props.orientation === 'vertical'
        })
    ],
    metercontainer: 'p-metergroup-meter-container',
    meter: 'p-metergroup-meter',
    labellist: ({ props }) =>
        classNames('p-metergroup-label-list', {
            'p-metergroup-label-list-start': props.labelPosition === 'start',
            'p-metergroup-label-list-end': props.labelPosition === 'end',
            'p-metergroup-label-list-vertical': props.labelOrientation === 'vertical',
            'p-metergroup-label-list-horizontal': props.labelOrientation === 'horizontal'
        }),
    labellistitem: 'p-metergroup-label-list-item',
    labelicon: 'p-metergroup-label-icon',
    labellisttype: 'p-metergroup-label-type',
    label: 'p-metergroup-label'
};

const styles = `
@layer primereact {
    .mantle-metergroup {
        position: relative;
        overflow: hidden;
    }

    .mantle-metergroup-vertical.mantle-metergroup {
        display: flex;
    }

    .mantle-metergroup-vertical .mantle-metergroup-meter-container {
        flex-direction: column;
    }

    .mantle-metergroup-meter-container {
        display: flex;
    }

    .mantle-metergroup-label-list {
        display: flex;
        margin: 0;
        padding: 0;
        list-style-type: none;
    }

    .mantle-metergroup-vertical .mantle-metergroup-label-list {
        align-items: start;
    }

    .mantle-metergroup-label-list-vertical {
        flex-direction: column;
    }

    .mantle-metergroup-label-list-horizontal {
        flex-direction: row;
    }

    .mantle-metergroup-label-list-item {
        display: inline-flex;
        align-items: center;
    }

    .mantle-metergroup-label-type {
        display: inline-block;
    }
}
`;

export const MeterGroupBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'MeterGroup',
        __parentMetadata: null,
        children: undefined,
        className: null,
        values: null,
        min: 0,
        max: 100,
        orientation: 'horizontal',
        labelPosition: 'end',
        labelOrientation: 'horizontal',
        start: null,
        end: null,
        meter: null,
        labelList: null
    },
    css: {
        classes,
        styles
    }
});
