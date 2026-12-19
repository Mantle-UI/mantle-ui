import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

export const MessageBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Message',
        id: null,
        className: null,
        style: null,
        text: null,
        icon: null,
        severity: 'info',
        content: null,
        children: undefined
    },
    css: {
        classes: {
            root: ({ props: { severity } }) =>
                classNames('p-inline-message p-component', {
                    [`p-inline-message-${severity}`]: severity
                }),
            icon: 'p-inline-message-icon',
            text: 'p-inline-message-text'
        },
        styles: `
        @layer primereact {
            .mantle-inline-message {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                vertical-align: top;
            }

            .mantle-inline-message-icon {
                flex-shrink: 0;
            }
            
            .mantle-inline-message-icon-only .mantle-inline-message-text {
                visibility: hidden;
                width: 0;
            }
            
            :is(.mantle-fluid,.p-fluid) .mantle-inline-message {
                display: flex;
            }        
        }
        `
    }
});
