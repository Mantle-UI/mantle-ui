import * as React from 'react';
import { ariaLabel, localeOption, MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { BanIcon } from '../icons/ban';
import { StarIcon } from '../icons/star';
import { StarFillIcon } from '../icons/starfill';
import { Tooltip } from '../tooltip/Tooltip';
import { IconUtils, ObjectUtils, classNames } from '../utils/Utils';
import { RatingBase } from './RatingBase';

export const Rating = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = RatingBase.getProps(inProps, context);

        const [focusedOptionIndex, setFocusedOptionIndex] = React.useState(-1);

        const elementRef = React.useRef(null);
        const starsRef = React.useRef([]);

        const { ptm, cx, isUnstyled } = RatingBase.setMetaData({
            props
        });

        useHandleStyle(RatingBase.css.styles, isUnstyled, { name: 'rating' });

        const getPTOptions = (value, key) => {
            return ptm(key, {
                context: {
                    active: value <= props.value
                }
            });
        };

        const enabled = !props.disabled && !props.readOnly;
        const score = Number(props.value);
        const tabStop = Number.isFinite(score) && score >= 1 && score <= props.stars ? Math.floor(score) : 1;
        const focusStar = (value) => starsRef.current[value]?.focus();

        const rate = (event, i) => {
            if (enabled && props.onChange) {
                props.onChange({
                    originalEvent: event,
                    value: i,
                    stopPropagation: () => {
                        event?.stopPropagation();
                    },
                    preventDefault: () => {
                        event?.preventDefault();
                    },
                    target: {
                        name: props.name,
                        id: props.id,
                        value: i
                    }
                });
            }

            event.preventDefault();
        };

        const clear = (event) => {
            if (enabled && props.onChange) {
                props.onChange({
                    originalEvent: event,
                    value: null,
                    stopPropagation: () => {
                        event?.stopPropagation();
                    },
                    preventDefault: () => {
                        event?.preventDefault();
                    },
                    target: {
                        name: props.name,
                        id: props.id,
                        value: null
                    }
                });
            }

            event.preventDefault();
        };

        const onStarKeyDown = (event, value) => {
            if (!enabled) {
                return;
            }

            let step;

            switch (event.key) {
                case 'Enter':
                case ' ':
                    rate(event, value);

                    return;
                case 'ArrowLeft':
                    step = getComputedStyle(event.currentTarget).direction === 'rtl' ? 1 : -1;
                    break;
                case 'ArrowRight':
                    step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
                    break;
                case 'ArrowUp':
                    step = -1;
                    break;
                case 'ArrowDown':
                    step = 1;
                    break;
                default:
                    return;
            }

            const next = ((value - 1 + step + props.stars) % props.stars) + 1;

            rate(event, next);
            focusStar(next);
        };

        const onCancelKeyDown = (event) => {
            if (enabled && (event.key === 'Enter' || event.key === ' ')) {
                clear(event);
                focusStar(1);
            }
        };

        const renderIcon = (icon, iconProps) => {
            if (typeof icon === 'string') {
                return <span {...iconProps} className={classNames(iconProps.className, icon)} />;
            }

            return IconUtils.getJSXIcon(icon, iconProps, { props });
        };

        const createIcons = () => {
            return Array.from({ length: props.stars }, (_, i) => i + 1).map((value) => {
                const active = value <= props.value;
                const onIconProps = mergeProps(
                    {
                        className: cx('onIcon')
                    },
                    getPTOptions(value, 'onIcon'),
                    props.onIconProps
                );
                const offIconProps = mergeProps(
                    {
                        className: cx('onIcon')
                    },
                    getPTOptions(value, 'offIcon'),
                    props.offIconProps
                );
                const icon = active ? props.onIcon || <StarFillIcon {...onIconProps} /> : props.offIcon || <StarIcon {...offIconProps} />;
                const content = renderIcon(icon, active ? onIconProps : offIconProps);

                const itemProps = mergeProps(
                    {
                        className: cx('item', { active, focusedOptionIndex, value }),
                        ref: (element) => {
                            starsRef.current[value] = element;
                        },
                        role: 'radio',
                        'aria-checked': value === score,
                        'aria-label': ariaLabel(value === 1 ? 'star' : 'stars', { star: value }),
                        'aria-disabled': props.disabled || undefined,
                        'data-p-focused': value === focusedOptionIndex,
                        tabIndex: enabled ? (value === tabStop ? 0 : -1) : undefined,
                        onClick: (event) => {
                            if (enabled) {
                                rate(event, value);
                                focusStar(value);
                            }
                        },
                        onKeyDown: (event) => onStarKeyDown(event, value),
                        onFocus: () => setFocusedOptionIndex(value),
                        onBlur: () => setFocusedOptionIndex(-1)
                    },
                    getPTOptions(value, 'item')
                );

                return (
                    <div {...itemProps} key={value}>
                        {content}
                    </div>
                );
            });
        };

        const createCancelIcon = () => {
            if (props.cancel) {
                const cancelIconProps = mergeProps(
                    {
                        className: cx('cancelIcon')
                    },
                    ptm('cancelIcon'),
                    props.cancelIconProps
                );
                const icon = props.cancelIcon || <BanIcon {...cancelIconProps} />;
                const content = renderIcon(icon, cancelIconProps);

                const cancelItemProps = mergeProps(
                    {
                        className: cx('cancelItem'),
                        role: 'button',
                        'aria-label': localeOption('clear'),
                        'aria-disabled': !enabled || undefined,
                        onClick: clear,
                        tabIndex: enabled ? 0 : undefined,
                        onKeyDown: onCancelKeyDown
                    },
                    ptm('cancelItem')
                );

                return <div {...cancelItemProps}>{content}</div>;
            }

            return null;
        };

        React.useImperativeHandle(ref, () => ({
            props,
            getElement: () => elementRef.current
        }));

        const hasTooltip = ObjectUtils.isNotEmpty(props.tooltip);
        const rootProps = mergeProps(
            ptm('root'),
            {
                ref: elementRef,
                id: props.id,
                className: classNames(props.className, cx('root')),
                style: props.style
            },
            RatingBase.getOtherProps(props)
        );

        const { 'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, ...containerProps } = rootProps;
        const groupProps = {
            role: 'radiogroup',
            'aria-label': label ?? (labelledBy ? undefined : ariaLabel(props.stars === 1 ? 'star' : 'stars', { star: props.stars })),
            'aria-labelledby': labelledBy,
            'aria-describedby': describedBy,
            'aria-disabled': props.disabled || undefined,
            'aria-readonly': props.readOnly || undefined
        };
        const cancelIcon = createCancelIcon();
        const icons = createIcons();
        const group = cancelIcon ? (
            <div {...containerProps}>
                {cancelIcon}
                <div {...mergeProps({ className: cx('group'), ...groupProps }, ptm('group'))}>{icons}</div>
            </div>
        ) : (
            <div {...mergeProps(groupProps, containerProps, ptm('group'))}>{icons}</div>
        );

        return (
            <>
                {group}
                {hasTooltip && <Tooltip target={elementRef} content={props.tooltip} pt={ptm('tooltip')} {...props.tooltipOptions} />}
            </>
        );
    })
);

Rating.displayName = 'Rating';
