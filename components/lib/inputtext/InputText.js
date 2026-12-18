import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { KeyFilter } from '../keyfilter/KeyFilter';
import { Tooltip } from '../tooltip/Tooltip';
import { DomHandler, ObjectUtils, classNames } from '../utils/Utils';
import { InputTextBase } from './InputTextBase';

export const InputText = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = InputTextBase.getProps(inProps, context);

        const { ptm, cx, isUnstyled } = InputTextBase.setMetaData({
            props,
            ...props.__parentMetadata,
            context: {
                disabled: props.disabled,
                iconPosition: props.iconPosition
            }
        });

        useHandleStyle(InputTextBase.css.styles, isUnstyled, { name: 'inputtext', styled: true });
        const elementRef = React.useRef(null);
        const tooltipTargetRef = React.useRef(null);
        const hasTooltip = ObjectUtils.isNotEmpty(props.tooltip);
        const useTooltipWrapper = hasTooltip && !!props.tooltipOptions?.showOnDisabled;
        const rootPassThrough = ptm('root');
        const isStandaloneStyled = !isUnstyled() && props.variant !== 'outlined' && !props.__parentMetadata && !/(?:^|\s)p-inputotp-input(?:\s|$)/.test(props.className ?? '');

        React.useImperativeHandle(ref, () => elementRef.current);
        React.useImperativeHandle(rootPassThrough?.ref, () => elementRef.current);

        const onKeyDown = (event) => {
            props.onKeyDown && props.onKeyDown(event);

            if (props.keyfilter) {
                KeyFilter.onKeyPress(event, props.keyfilter, props.validateOnly);
            }
        };

        const onBeforeInput = (event) => {
            props.onBeforeInput && props.onBeforeInput(event);

            if (props.keyfilter) {
                KeyFilter.onBeforeInput(event, props.keyfilter, props.validateOnly);
            }
        };

        const onInput = (event) => {
            const target = event.target;
            let validatePattern = true;

            if (props.keyfilter && props.validateOnly) {
                validatePattern = KeyFilter.validate(event, props.keyfilter);
            }

            props.onInput && props.onInput(event, validatePattern);

            // for uncontrolled changes
            ObjectUtils.isNotEmpty(target.value) ? DomHandler.addClass(target, 'p-filled') : DomHandler.removeClass(target, 'p-filled');
        };

        const onPaste = (event) => {
            props.onPaste && props.onPaste(event);

            if (props.keyfilter) {
                KeyFilter.onPaste(event, props.keyfilter, props.validateOnly);
            }
        };

        const isFilled = React.useMemo(() => ObjectUtils.isNotEmpty(props.value) || ObjectUtils.isNotEmpty(props.defaultValue), [props.value, props.defaultValue]);

        React.useEffect(() => {
            if (isFilled || elementRef.current?.value) {
                DomHandler.addClass(elementRef.current, 'p-filled');
            } else {
                DomHandler.removeClass(elementRef.current, 'p-filled');
            }
        }, [props.disabled, isFilled]);

        const rootProps = mergeProps(
            rootPassThrough,
            {
                className: classNames(props.className, cx('root', { context, isFilled })),
                autoComplete: props.autoComplete,
                size: props.size === 'small' || props.size === 'large' ? undefined : (props.size ?? undefined),
                'aria-invalid': props.invalid || undefined,
                'data-mantle-standalone-inputtext': isStandaloneStyled ? '' : undefined,
                onBeforeInput: onBeforeInput,
                onInput: onInput,
                onKeyDown: onKeyDown,
                onPaste: onPaste
            },
            InputTextBase.getOtherProps(props)
        );

        const input = <input {...rootProps} ref={elementRef} />;

        return (
            <>
                {useTooltipWrapper ? (
                    <div className="p-tooltip-target-wrapper p-inputwrapper mantle-tooltip-target-wrapper mantle-inputwrapper" ref={tooltipTargetRef}>
                        {input}
                    </div>
                ) : (
                    input
                )}
                {hasTooltip && <Tooltip target={useTooltipWrapper && props.disabled ? tooltipTargetRef : elementRef} content={props.tooltip} pt={ptm('tooltip')} {...props.tooltipOptions} showOnDisabled={false} />}
            </>
        );
    })
);

InputText.displayName = 'InputText';
