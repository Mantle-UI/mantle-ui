import MantleUI from '../api/Api';
import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) =>
        classNames('p-colorpicker p-component', {
            'p-colorpicker-overlay': !props.inline,
            'p-colorpicker-alpha-enabled': props.alpha
        }),
    input: ({ props }) =>
        classNames('p-colorpicker-preview p-inputtext', props.inputClassName, {
            'p-disabled': props.disabled
        }),
    panel: ({ panelProps, context }) =>
        classNames('p-colorpicker-panel', panelProps.panelClassName, {
            'p-colorpicker-overlay-panel': !panelProps.inline,
            'p-colorpicker-alpha-enabled': panelProps.alpha,
            'p-disabled': panelProps.disabled,
            'p-input-filled': (context && context.inputStyle === 'filled') || MantleUI.inputStyle === 'filled',
            'p-ripple-disabled': (context && context.ripple === false) || MantleUI.ripple === false
        }),
    content: 'p-colorpicker-content',
    alpha: 'p-colorpicker-alpha',
    alphaLabel: 'p-colorpicker-alpha-label',
    alphaValue: 'p-colorpicker-alpha-value',
    alphaPreview: 'p-colorpicker-alpha-preview',
    alphaSlider: 'p-colorpicker-alpha-slider',
    hueHandle: 'p-colorpicker-hue-handle',
    hue: 'p-colorpicker-hue',
    colorHandle: 'p-colorpicker-color-handle',
    color: 'p-colorpicker-color',
    selector: 'p-colorpicker-color-selector',
    transition: 'p-connected-overlay'
};

const styles = `
@layer primereact {
    .mantle-colorpicker {
        display: inline-block;
    }
    
    .mantle-colorpicker-dragging {
        cursor: pointer;
    }
    
    .mantle-colorpicker-overlay {
        position: relative;
    }
    
    .mantle-colorpicker-panel {
        position: relative;
        width: 193px;
        height: 166px;
    }
    
    .mantle-colorpicker-overlay-panel {
        position: absolute;
        top: 0;
        left: 0;
    }
    
    .mantle-colorpicker-preview {
        cursor: pointer;
    }
    
    .mantle-colorpicker-preview[readonly] {
        caret-color: transparent;
    }

    .mantle-colorpicker-panel .mantle-colorpicker-content {
        position: relative;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-color-selector {
        width: 150px;
        height: 150px;
        top: 8px;
        left: 8px;
        position: absolute;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-color {
        width: 150px;
        height: 150px;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-color-handle {
        position: absolute;
        top: 0px;
        left: 150px;
        border-radius: 100%;
        width: 10px;
        height: 10px;
        border-width: 1px;
        border-style: solid;
        margin: -5px 0 0 -5px;
        cursor: pointer;
        opacity: 0.85;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-hue {
        width: 17px;
        height: 150px;
        top: 8px;
        left: 167px;
        position: absolute;
        opacity: 0.85;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-hue-handle {
        position: absolute;
        top: 150px;
        left: 0px;
        width: 21px;
        margin-left: -2px;
        margin-top: -5px;
        height: 10px;
        border-width: 2px;
        border-style: solid;
        opacity: 0.85;
        cursor: pointer;
    }
    
    .mantle-colorpicker-panel .mantle-colorpicker-color {
        background: linear-gradient(to top, #000 0%, rgb(0 0 0 / 0) 100%), linear-gradient(to right, #fff 0%, rgb(255 255 255 / 0) 100%)
    }
    .mantle-colorpicker-panel .mantle-colorpicker-hue {
        background: linear-gradient(0deg, red 0, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, red)
    }
    .mantle-colorpicker-panel.mantle-colorpicker-alpha-enabled {
        height: 232px;
    }
    .mantle-colorpicker-alpha {
        position: absolute;
        top: 166px;
        left: 8px;
        right: 8px;
        display: grid;
        grid-template-columns: 24px 1fr auto;
        align-items: center;
        gap: 8px;
        color: var(--mantle-colorpicker-local-alpha-color, #fff);
    }
    .mantle-colorpicker-alpha-label {
        grid-column: 1 / 3;
    }
    .mantle-colorpicker-alpha-value {
        text-align: end;
    }
    .mantle-colorpicker-alpha-preview {
        width: 24px;
        height: 24px;
        border: 1px solid currentColor;
    }
    .mantle-colorpicker-alpha-slider {
        grid-column: 2 / 4;
        width: 100%;
        height: 1rem;
        margin: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        border-radius: 1rem;
        direction: ltr;
        cursor: pointer;
    }
    .mantle-colorpicker-alpha-slider::-webkit-slider-runnable-track {
        height: var(--mantle-colorpicker-local-alpha-track-height, 0.75rem);
        border-radius: var(--mantle-colorpicker-local-alpha-track-radius, 1rem);
        background-image: linear-gradient(to right, rgba(var(--mantle-colorpicker-alpha-rgb, 255, 0, 0), 0), rgba(var(--mantle-colorpicker-alpha-rgb, 255, 0, 0), 1)), conic-gradient(var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 25%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0 50%, var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 0 75%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0);
        background-size: 100% 100%, var(--mantle-colorpicker-local-alpha-checker-size, 8px) var(--mantle-colorpicker-local-alpha-checker-size, 8px);
        box-shadow: var(--mantle-colorpicker-local-alpha-track-shadow, inset 0 0 0 1px rgb(0 0 0 / 0.35));
    }
    .mantle-colorpicker-alpha-slider::-moz-range-track {
        height: var(--mantle-colorpicker-local-alpha-track-height, 0.75rem);
        border-radius: var(--mantle-colorpicker-local-alpha-track-radius, 1rem);
        background-image: linear-gradient(to right, rgba(var(--mantle-colorpicker-alpha-rgb, 255, 0, 0), 0), rgba(var(--mantle-colorpicker-alpha-rgb, 255, 0, 0), 1)), conic-gradient(var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 25%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0 50%, var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 0 75%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0);
        background-size: 100% 100%, var(--mantle-colorpicker-local-alpha-checker-size, 8px) var(--mantle-colorpicker-local-alpha-checker-size, 8px);
        box-shadow: var(--mantle-colorpicker-local-alpha-track-shadow, inset 0 0 0 1px rgb(0 0 0 / 0.35));
    }
    .mantle-colorpicker-alpha-slider::-webkit-slider-thumb {
        appearance: none;
        -webkit-appearance: none;
        width: var(--mantle-colorpicker-local-alpha-thumb-size, 1rem);
        height: var(--mantle-colorpicker-local-alpha-thumb-size, 1rem);
        margin-top: calc((var(--mantle-colorpicker-local-alpha-track-height, 0.75rem) - var(--mantle-colorpicker-local-alpha-thumb-size, 1rem)) / 2);
        border: 1px solid var(--mantle-colorpicker-local-alpha-thumb-border-color, #fff);
        border-radius: 50%;
        background: var(--mantle-colorpicker-local-alpha-thumb-color, #323232);
        box-shadow: var(--mantle-colorpicker-local-alpha-thumb-shadow, 0 0 0 1px #000);
    }
    .mantle-colorpicker-alpha-slider::-moz-range-thumb {
        width: var(--mantle-colorpicker-local-alpha-thumb-size, 1rem);
        height: var(--mantle-colorpicker-local-alpha-thumb-size, 1rem);
        border: 1px solid var(--mantle-colorpicker-local-alpha-thumb-border-color, #fff);
        border-radius: 50%;
        background: var(--mantle-colorpicker-local-alpha-thumb-color, #323232);
        box-shadow: var(--mantle-colorpicker-local-alpha-thumb-shadow, 0 0 0 1px #000);
    }
    .mantle-colorpicker-alpha-slider::-moz-range-progress {
        background: transparent;
    }
    .mantle-colorpicker-alpha-slider:focus-visible {
        outline: 2px solid var(--mantle-colorpicker-local-alpha-color, #fff);
        outline-offset: 3px;
    }
    .mantle-colorpicker-alpha-slider:disabled {
        cursor: default;
        opacity: 0.6;
    }
    .mantle-colorpicker-alpha-preview,
    .mantle-colorpicker-alpha-enabled .mantle-colorpicker-preview {
        --mantle-colorpicker-alpha-background-image: linear-gradient(var(--mantle-colorpicker-preview-color), var(--mantle-colorpicker-preview-color)), conic-gradient(var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 25%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0 50%, var(--mantle-colorpicker-local-alpha-checker-dark, #ddd) 0 75%, var(--mantle-colorpicker-local-alpha-checker-light, #fff) 0);
        --mantle-colorpicker-alpha-background-size: 100% 100%, var(--mantle-colorpicker-local-alpha-checker-size, 8px) var(--mantle-colorpicker-local-alpha-checker-size, 8px);
        background-image: var(--mantle-colorpicker-alpha-background-image);
        background-size: var(--mantle-colorpicker-alpha-background-size);
    }
}
`;

export const ColorPickerBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'ColorPicker',
        alpha: false,
        alphaLabel: 'Opacity',
        appendTo: null,
        autoFocus: false,
        children: undefined,
        className: null,
        defaultColor: 'ff0000',
        disabled: false,
        format: 'hex',
        id: null,
        inline: false,
        inputClassName: null,
        inputId: null,
        inputRef: null,
        inputStyle: null,
        onChange: null,
        onHide: null,
        onShow: null,
        panelClassName: null,
        panelStyle: null,
        readOnly: false,
        style: null,
        tabIndex: null,
        tooltip: null,
        tooltipOptions: null,
        transitionOptions: null,
        value: null
    },
    css: {
        classes,
        styles
    }
});
