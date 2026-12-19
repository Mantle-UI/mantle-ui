import * as React from 'react';
import { MantleContext } from '../api/Api';
import { Badge } from '../badge/Badge';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { SpinnerIcon } from '../icons/spinner';
import { Ripple } from '../ripple/Ripple';
import { Tooltip } from '../tooltip/Tooltip';
import { IconUtils, ObjectUtils, classNames } from '../utils/Utils';
import { ButtonBase } from './ButtonBase';

export const Button = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = ButtonBase.getProps(inProps, context);
        const disabled = props.disabled || props.loading;

        const metaData = {
            props,
            ...props.__parentMetadata,
            context: {
                disabled
            }
        };

        const { ptm, cx, isUnstyled } = ButtonBase.setMetaData(metaData);

        useHandleStyle(ButtonBase.css.styles, isUnstyled, { name: 'button', styled: true });

        const elementRef = React.useRef(null);
        const tooltipTargetRef = React.useRef(null);
        const rootPassThrough = ptm('root');
        const useTooltipWrapper = ObjectUtils.isNotEmpty(props.tooltip) && !!props.tooltipOptions?.showOnDisabled;

        React.useImperativeHandle(ref, () => elementRef.current);
        React.useImperativeHandle(rootPassThrough?.ref, () => elementRef.current);

        if (props.visible === false) {
            return null;
        }

        const createIcon = () => {
            const iconProps = mergeProps({ className: cx('icon') }, ptm('icon'));

            if (props.loading) {
                const loadingIconProps = mergeProps({ className: cx('loadingIcon', { className: cx('icon') }) }, ptm('loadingIcon'));

                if (React.isValidElement(props.loadingIcon)) {
                    return React.cloneElement(props.loadingIcon, mergeProps(loadingIconProps, props.loadingIcon.props));
                }

                return props.loadingIcon ? IconUtils.getJSXIcon(props.loadingIcon, loadingIconProps, { props }) : <SpinnerIcon {...loadingIconProps} spin />;
            }

            return IconUtils.getJSXIcon(props.icon, iconProps, { props });
        };

        const createLabel = () => {
            const labelProps = mergeProps(
                {
                    className: cx('label')
                },
                ptm('label')
            );

            if (props.label) {
                return <span {...labelProps}>{props.label}</span>;
            }

            return !props.children && !props.label && <span {...labelProps} dangerouslySetInnerHTML={{ __html: '&nbsp;' }} />;
        };

        const createBadge = () => {
            if (props.badge) {
                const badgeProps = mergeProps(
                    {
                        className: classNames(props.badgeClassName),
                        value: props.badge,
                        unstyled: props.unstyled,
                        __parentMetadata: { parent: metaData }
                    },
                    ptm('badge')
                );

                return <Badge {...badgeProps}>{props.badge}</Badge>;
            }

            return null;
        };

        const showTooltip = !disabled || (props.tooltipOptions && props.tooltipOptions.showOnDisabled);
        const hasTooltip = ObjectUtils.isNotEmpty(props.tooltip) && showTooltip;
        const sizeMapping = {
            large: 'lg',
            small: 'sm'
        };
        const size = sizeMapping[props.size];

        const icon = createIcon();
        const label = createLabel();
        const badge = createBadge();
        const defaultAriaLabel = props.label ? props.label + (props.badge ? ' ' + props.badge : '') : props['aria-label'];

        const rootProps = mergeProps(
            rootPassThrough,
            {
                'aria-label': defaultAriaLabel,
                'data-pc-autofocus': props.autoFocus,
                className: classNames(props.className, cx('root', { size, disabled })),
                disabled: disabled
            },
            ButtonBase.getOtherProps(props)
        );

        const button = (
            <button {...rootProps} ref={elementRef}>
                {icon}
                {label}
                {props.children}
                {badge}
                <Ripple />
            </button>
        );

        return (
            <>
                {useTooltipWrapper ? (
                    <div ref={tooltipTargetRef} className="p-tooltip-target-wrapper mantle-tooltip-target-wrapper">
                        {button}
                    </div>
                ) : (
                    button
                )}
                {hasTooltip && (
                    <Tooltip
                        {...props.tooltipOptions}
                        key={useTooltipWrapper && disabled ? 'disabled' : 'active'}
                        target={useTooltipWrapper && disabled ? tooltipTargetRef : elementRef}
                        content={props.tooltip}
                        pt={ptm('tooltip')}
                        showOnDisabled={false}
                    />
                )}
            </>
        );
    })
);

Button.displayName = 'Button';
