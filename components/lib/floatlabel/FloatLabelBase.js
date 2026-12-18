import { ComponentBase } from '../componentbase/ComponentBase';

const classes = {
    root: 'p-float-label'
};

const styles = `
@layer primereact {
    :is(.mantle-float-label,.p-float-label) {
        display: block;
        position: relative;
    }
    
    :is(.mantle-float-label,.p-float-label) label {
        position: absolute;
        pointer-events: none;
        top: 50%;
        margin-top: -.5rem;
        transition-property: all;
        transition-timing-function: ease;
        line-height: 1;
    }
    
    :is(.mantle-float-label,.p-float-label):has(textarea) label {
        top: 1rem;
    }
    
    :is(.mantle-float-label,.p-float-label):has(input:focus) label,
    :is(.mantle-float-label,.p-float-label):has(input.mantle-filled) label,
    :is(.mantle-float-label,.p-float-label):has(input:-webkit-autofill) label,
    :is(.mantle-float-label,.p-float-label):has(textarea:focus) label,
    :is(.mantle-float-label,.p-float-label):has(textarea.mantle-filled) label,
    :is(.mantle-float-label,.p-float-label):has(.mantle-inputwrapper-focus) label,
    :is(.mantle-float-label,.p-float-label):has(.mantle-inputwrapper-filled) label {
        top: -.75rem;
        font-size: 12px;
    }
    
    :is(.mantle-float-label,.p-float-label) .mantle-placeholder,
    :is(.mantle-float-label,.p-float-label) input::placeholder,
    :is(.mantle-float-label,.p-float-label) .mantle-inputtext::placeholder {
        opacity: 0;
        transition-property: all;
        transition-timing-function: ease;
    }
    
    :is(.mantle-float-label,.p-float-label) .mantle-focus .mantle-placeholder,
    :is(.mantle-float-label,.p-float-label) input:focus::placeholder,
    :is(.mantle-float-label,.p-float-label) .mantle-inputtext:focus::placeholder {
        opacity: 1;
        transition-property: all;
        transition-timing-function: ease;
    }
}`;

export const FloatLabelBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'FloatLabel',
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
