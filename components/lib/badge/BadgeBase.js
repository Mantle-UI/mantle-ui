import { ComponentBase } from '../componentbase/ComponentBase';
import { ObjectUtils, classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) =>
        classNames('p-badge p-component', {
            'p-badge-no-gutter': ObjectUtils.isNotEmpty(props.value) && String(props.value).length === 1,
            'p-badge-dot': ObjectUtils.isEmpty(props.value),
            'p-badge-lg': props.size === 'large',
            'p-badge-xl': props.size === 'xlarge',
            [`p-badge-${props.severity}`]: props.severity !== null
        })
};

const styles = `
@layer primereact {
    .mantle-badge {
        display: inline-block;
        border-radius: 10px;
        text-align: center;
        padding: 0 .5rem;
    }
    
    .mantle-overlay-badge {
        position: relative;
    }
    
    .mantle-overlay-badge .mantle-badge {
        position: absolute;
        top: 0;
        inset-inline-end: 0;
        transform: translate(50%,-50%);
        transform-origin: 100% 0;
        margin: 0;
    }

    .mantle-overlay-badge .mantle-badge:dir(rtl) {
        transform: translate(-50%,-50%);
        transform-origin: 0 0;
    }
    
    .mantle-badge-dot {
        width: .5rem;
        min-width: .5rem;
        height: .5rem;
        border-radius: 50%;
        padding: 0;
    }
    
    .mantle-badge-no-gutter {
        padding: 0;
        border-radius: 50%;
    }
}
`;

export const BadgeBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Badge',
        __parentMetadata: null,
        value: null,
        severity: null,
        size: null,
        style: null,
        className: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
