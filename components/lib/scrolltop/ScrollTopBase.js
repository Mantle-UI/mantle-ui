import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames } from '../utils/Utils';

const classes = {
    root: ({ props }) =>
        classNames('p-scrolltop p-link p-component', {
            'p-scrolltop-sticky': props.target !== 'window'
        }),
    icon: 'p-scrolltop-icon',
    transition: 'p-scrolltop'
};

const styles = `
@layer primereact {
    .p-scrolltop {
        position: fixed;
        bottom: 20px;
        right: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .p-scrolltop-sticky {
        position: sticky;
    }
    
    .p-scrolltop-sticky.p-link {
        margin-left: auto;
    }
    
    .p-scrolltop-helper {
        display: none;
    }
    
    .p-scrolltop-enter-active {
        animation: p-scrolltop-fade-in var(--p-scrolltop-motion-duration, var(--mantle-scrolltop-root-motion-duration, 150ms)) both;
    }

    .p-scrolltop-exit-active {
        animation: p-scrolltop-fade-out var(--p-scrolltop-motion-duration, var(--mantle-scrolltop-root-motion-duration, 150ms)) both;
    }

    @keyframes p-scrolltop-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes p-scrolltop-fade-out {
        from { opacity: 1; }
        to { opacity: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-scrolltop-enter-active,
        .p-scrolltop-exit-active {
            animation: none;
            transition: none;
        }

        .p-scrolltop-exit-active {
            opacity: 0;
        }
    }
}
`;

export const ScrollTopBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'ScrollTop',
        target: 'window',
        threshold: 400,
        icon: null,
        behavior: 'smooth',
        className: null,
        style: null,
        transitionOptions: null,
        onShow: null,
        onHide: null,
        children: undefined
    },
    css: {
        classes,
        styles
    }
});
