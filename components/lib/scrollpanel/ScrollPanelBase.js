import { ComponentBase } from '../componentbase/ComponentBase';

export const ScrollPanelBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'ScrollPanel',
        id: null,
        style: null,
        className: null,
        children: undefined,
        step: 5
    },
    css: {
        classes: {
            root: 'p-scrollpanel p-component',
            wrapper: 'p-scrollpanel-wrapper',
            content: 'p-scrollpanel-content',
            barx: 'p-scrollpanel-bar p-scrollpanel-bar-x',
            bary: 'p-scrollpanel-bar p-scrollpanel-bar-y'
        },
        styles: `
        @layer primereact {
            .mantle-scrollpanel-wrapper {
                overflow: hidden;
                width: 100%;
                height: 100%;
                position: relative;
                z-index: 1;
                float: left;
            }

            .mantle-scrollpanel-content {
                height: calc(100% + 18px);
                width: calc(100% + 18px);
                padding: 0 18px 18px 0;
                position: relative;
                overflow: auto;
                box-sizing: border-box;
            }

            .mantle-scrollpanel-bar {
                position: relative;
                background: #c1c1c1;
                border-radius: 3px;
                z-index: 2;
                cursor: pointer;
                opacity: 0;
                transition: opacity 0.25s linear;
            }

            .mantle-scrollpanel-bar-y {
                width: 9px;
                top: 0;
            }

            .mantle-scrollpanel-bar-x {
                height: 9px;
                bottom: 0;
            }

            .mantle-scrollpanel-hidden {
                visibility: hidden;
            }

            .mantle-scrollpanel:hover .mantle-scrollpanel-bar,
            .mantle-scrollpanel:active .mantle-scrollpanel-bar {
                opacity: 1;
            }

            .mantle-scrollpanel-grabbed {
                user-select: none;
            }
        }
        `
    }
});
