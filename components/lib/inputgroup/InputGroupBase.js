import { ComponentBase } from '../componentbase/ComponentBase';

export const InputGroupBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'InputGroup',
        children: undefined,
        className: null
    },
    css: {
        classes: { root: 'p-inputgroup' }
    }
});

export const InputGroupAddonBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'InputGroupAddon',
        children: undefined,
        className: null
    },
    css: {
        classes: { root: 'p-inputgroup-addon' }
    }
});
