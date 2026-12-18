import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

export const TimelineBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Timeline',
        align: 'left',
        className: null,
        content: null,
        dataKey: null,
        layout: 'vertical',
        marker: null,
        opposite: null,
        value: null,
        children: undefined
    },
    css: {
        classes: {
            marker: 'p-timeline-event-marker',
            connector: 'p-timeline-event-connector',
            event: 'p-timeline-event',
            opposite: 'p-timeline-event-opposite',
            separator: 'p-timeline-event-separator',
            content: 'p-timeline-event-content',
            root: ({ props }) =>
                classNames(
                    'p-timeline p-component',
                    {
                        [`p-timeline-${props.align}`]: true,
                        [`p-timeline-${props.layout}`]: true
                    },
                    props.className
                )
        },
        styles: `
        @layer primereact {
            .mantle-timeline {
                display: flex;
                flex-grow: 1;
                flex-direction: column;
            }
        
            .mantle-timeline-left .mantle-timeline-event-opposite {
                text-align: right;
            }
        
            .mantle-timeline-left .mantle-timeline-event-content {
                text-align: left;
            }
        
            .mantle-timeline-right .mantle-timeline-event {
                flex-direction: row-reverse;
            }
        
            .mantle-timeline-right .mantle-timeline-event-opposite {
                text-align: left;
            }
        
            .mantle-timeline-right .mantle-timeline-event-content {
                text-align: right;
            }
        
            .mantle-timeline-vertical.mantle-timeline-alternate .mantle-timeline-event:nth-child(even) {
                flex-direction: row-reverse;
            }
        
            .mantle-timeline-vertical.mantle-timeline-alternate .mantle-timeline-event:nth-child(odd) .mantle-timeline-event-opposite {
                text-align: right;
            }
        
            .mantle-timeline-vertical.mantle-timeline-alternate .mantle-timeline-event:nth-child(odd) .mantle-timeline-event-content {
                text-align: left;
            }
        
            .mantle-timeline-vertical.mantle-timeline-alternate .mantle-timeline-event:nth-child(even) .mantle-timeline-event-opposite {
                text-align: left;
            }
        
            .mantle-timeline-vertical.mantle-timeline-alternate .mantle-timeline-event:nth-child(even) .mantle-timeline-event-content {
                text-align: right;
            }
        
            .mantle-timeline-event {
                display: flex;
                position: relative;
                min-height: 70px;
            }
        
            .mantle-timeline-event:last-child {
                min-height: 0;
            }
        
            .mantle-timeline-event-opposite {
                flex: 1;
                padding: 0 1rem;
            }
        
            .mantle-timeline-event-content {
                flex: 1;
                padding: 0 1rem;
            }
        
            .mantle-timeline-event-separator {
                flex: 0;
                display: flex;
                align-items: center;
                flex-direction: column;
            }
        
            .mantle-timeline-event-marker {
                display: flex;
                align-self: baseline;
            }
        
            .mantle-timeline-event-connector {
                flex-grow: 1;
            }
        
            .mantle-timeline-horizontal {
                flex-direction: row;
            }
        
            .mantle-timeline-horizontal .mantle-timeline-event {
                flex-direction: column;
                flex: 1;
            }
        
            .mantle-timeline-horizontal .mantle-timeline-event:last-child {
                flex: 0;
            }
        
            .mantle-timeline-horizontal .mantle-timeline-event-separator {
                flex-direction: row;
            }
        
            .mantle-timeline-horizontal .mantle-timeline-event-connector  {
                width: 100%;
            }
        
            .mantle-timeline-bottom .mantle-timeline-event {
                flex-direction: column-reverse;
            }
        
            .mantle-timeline-horizontal.mantle-timeline-alternate .mantle-timeline-event:nth-child(even) {
                flex-direction: column-reverse;
            }
        }
    `
    }
});
