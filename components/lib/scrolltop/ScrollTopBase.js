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
    .mantle-scrolltop {
        position: fixed;
        bottom: 20px;
        right: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .mantle-scrolltop-sticky {
        position: sticky;
    }
    
    .mantle-scrolltop-sticky.mantle-link {
        margin-left: auto;
    }
    
    .mantle-scrolltop-helper {
        display: none;
    }
    
    .mantle-scrolltop-enter-active {
        animation: mantle-scrolltop-fade-in var(--mantle-scrolltop-motion-duration, var(--mantle-scrolltop-root-motion-duration, 150ms)) both;
    }

    .mantle-scrolltop-exit-active {
        animation: mantle-scrolltop-fade-out var(--mantle-scrolltop-motion-duration, var(--mantle-scrolltop-root-motion-duration, 150ms)) both;
    }

    @keyframes mantle-scrolltop-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes mantle-scrolltop-fade-out {
        from { opacity: 1; }
        to { opacity: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
        .mantle-scrolltop-enter-active,
        .mantle-scrolltop-exit-active {
            animation: none;
            transition: none;
        }

        .mantle-scrolltop-exit-active {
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
