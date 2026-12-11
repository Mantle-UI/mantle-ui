import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { classNames } from '../utils/Utils';
import { InputGroupAddonBase, InputGroupBase } from './InputGroupBase';

function useRootProps(inProps, base, name) {
    const context = React.useContext(MantleContext);
    const mergeProps = useMergeProps();
    const props = base.getProps(inProps, context);
    const { ptm, cx, isUnstyled } = base.setMetaData({ props });

    useHandleStyle(base.css.styles, isUnstyled, { name, styled: true });

    const rootProps = mergeProps(ptm('root'), { className: classNames(props.className, cx('root')) }, base.getOtherProps(props));

    return { rootProps, children: props.children };
}

export const InputGroup = React.forwardRef((props, ref) => {
    const { rootProps, children } = useRootProps(props, InputGroupBase, 'inputgroup');

    return (
        <div {...rootProps} ref={ref}>
            {children}
        </div>
    );
});

InputGroup.displayName = 'InputGroup';

export const InputGroupAddon = React.forwardRef((props, ref) => {
    const { rootProps, children } = useRootProps(props, InputGroupAddonBase, 'inputgroupaddon');

    return (
        <span {...rootProps} ref={ref}>
            {children}
        </span>
    );
});

InputGroupAddon.displayName = 'InputGroupAddon';
