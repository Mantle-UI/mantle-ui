import { ComponentBase } from '../componentbase/ComponentBase';
import { classNames, ObjectUtils } from '../utils/Utils';

const classes = {
    icon: ({ item }) => classNames('p-menuitem-icon', item.icon),
    label: 'p-steps-title',
    step: 'p-steps-number',
    action: 'p-menuitem-link',
    menuitem: ({ active, disabled, item }) =>
        classNames('p-steps-item', item.className, {
            'p-highlight p-steps-current': active,
            'p-disabled': disabled
        }),
    root: ({ props }) =>
        classNames('p-steps p-component', {
            'p-readonly': props.readOnly
        })
};

const styles = `
@layer primereact {
    .mantle-steps {
        position: relative;
    }

    .mantle-steps ol {
        padding: 0;
        margin: 0;
        list-style-type: none;
        display: flex;
    }

    .mantle-steps-item {
        position: relative;
        display: flex;
        justify-content: center;
        flex: 1 1 auto;
    }

    .mantle-steps-item .mantle-menuitem-link {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        overflow: hidden;
        text-decoration: none;
    }

    .mantle-steps.mantle-readonly .mantle-steps-item {
        cursor: auto;
    }

    .mantle-steps-item.mantle-steps-current .mantle-menuitem-link {
        cursor: default;
    }

    .mantle-steps-title {
        white-space: nowrap;
    }

    .mantle-steps-number {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .mantle-steps-title {
        display: block;
    }
}
`;

export const StepsBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'Steps',
        id: null,
        model: null,
        activeIndex: 0,
        readOnly: true,
        style: null,
        className: null,
        onSelect: null,
        children: undefined
    },
    css: {
        classes,
        styles
    },
    getCProp: (step, name) => ObjectUtils.getComponentProp(step, name, StepsBase.defaultProps)
});
