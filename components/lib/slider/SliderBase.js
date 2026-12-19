import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    handle: ({ index, handleIndex }) =>
        classNames('p-slider-handle', {
            'p-slider-handle-start': index === 0,
            'p-slider-handle-end': index === 1,
            'p-slider-handle-active': handleIndex.current === index
        }),
    range: 'p-slider-range',
    root: ({ props, vertical, horizontal }) =>
        classNames('p-slider p-component', {
            'p-disabled': props.disabled,
            'p-slider-horizontal': horizontal,
            'p-slider-vertical': vertical
        })
};

const styles = `
@layer primereact {
    .mantle-slider {
        position: relative;
    }
    
    .mantle-slider .mantle-slider-handle {
        position: absolute;
        cursor: grab;
        touch-action: none;
        display: block;
        z-index: 1;
    }
    
    .mantle-slider .mantle-slider-handle.mantle-slider-handle-active {
        z-index: 2;
    }
    
    .mantle-slider-range {
        position: absolute;
        display: block;
    }
    
    .mantle-slider-horizontal .mantle-slider-range {
        top: 0;
        left: 0;
        height: 100%;
    }
    
    .mantle-slider-horizontal .mantle-slider-handle {
        top: 50%;
    }
    
    .mantle-slider-vertical {
        height: 100px;
    }
    
    .mantle-slider-vertical .mantle-slider-handle {
        left: 50%;
    }
    
    .mantle-slider-vertical .mantle-slider-range {
        bottom: 0;
        left: 0;
        width: 100%;
    }
}
`;

const inlineStyles = {
    handle: { position: 'absolute' },
    range: { position: 'absolute' }
};

export const SliderBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Slider',
        id: null,
        value: null,
        min: 0,
        max: 100,
        orientation: 'horizontal',
        step: null,
        range: false,
        style: null,
        className: null,
        disabled: false,
        tabIndex: 0,
        onChange: null,
        onSlideEnd: null,
        children: undefined
    },
    css: {
        classes,
        styles,
        inlineStyles
    }
});
