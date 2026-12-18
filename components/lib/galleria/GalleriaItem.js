import * as React from 'react';
import { ariaLabel, localeOption } from '../api/Api';
import { useMergeProps, useMountEffect } from '../hooks/Hooks';
import { ChevronLeftIcon } from '../icons/chevronleft';
import { ChevronRightIcon } from '../icons/chevronright';
import { Ripple } from '../ripple/Ripple';
import { DomHandler, IconUtils, classNames } from '../utils/Utils';

export const GalleriaItem = React.memo(
    React.forwardRef((props, ref) => {
        const mergeProps = useMergeProps();
        const indicatorContent = React.useRef(null);

        const { ptm, cx } = props;

        const getPTOptions = (key, options) => {
            return ptm(key, {
                hostName: props.hostName,
                ...options
            });
        };

        const ariaSlideNumber = (value) => {
            return ariaLabel('slideNumber', { slideNumber: value });
        };

        const ariaPageLabel = (value) => {
            return ariaLabel('pageLabel', { page: value });
        };

        const next = () => {
            const nextItemIndex = props.activeItemIndex + 1;

            props.onActiveItemChange({
                index: props.circular && props.value.length - 1 === props.activeItemIndex ? 0 : nextItemIndex
            });
        };

        const prev = () => {
            const prevItemIndex = props.activeItemIndex !== 0 ? props.activeItemIndex - 1 : 0;

            props.onActiveItemChange({
                index: props.circular && props.activeItemIndex === 0 ? props.value.length - 1 : prevItemIndex
            });
        };

        const stopSlideShow = () => {
            if (props.slideShowActive && props.stopSlideShow) {
                props.stopSlideShow();
            }
        };

        const navBackward = (e) => {
            stopSlideShow();
            prev();

            if (e && e.cancelable) {
                e.preventDefault();
            }
        };

        const navForward = (e) => {
            stopSlideShow();
            next();

            if (e && e.cancelable) {
                e.preventDefault();
            }
        };

        const onIndicatorClick = (index) => {
            stopSlideShow();
            props.onActiveItemChange({
                index
            });
        };

        const onIndicatorMouseEnter = (index) => {
            if (props.changeItemOnIndicatorHover) {
                stopSlideShow();

                props.onActiveItemChange({
                    index
                });
            }
        };

        const onIndicatorKeyDown = (event, index) => {
            switch (event.code) {
                case 'Enter':
                case 'NumpadEnter':
                case 'Space':
                    stopSlideShow();

                    props.onActiveItemChange({
                        index
                    });
                    event.preventDefault();
                    break;

                case 'ArrowRight':
                    focusIndicator(index, index + 1);
                    event.preventDefault();
                    break;

                case 'ArrowLeft':
                    focusIndicator(index, index - 1);
                    event.preventDefault();
                    break;

                case 'Home':
                    focusIndicator(index, 0);
                    event.preventDefault();
                    break;

                case 'End':
                    focusIndicator(index, props.value.length - 1);
                    event.preventDefault();
                    break;

                case 'ArrowDown':
                case 'ArrowUp':
                case 'PageUp':
                case 'PageDown':
                    event.preventDefault();
                    break;

                default:
                    break;
            }
        };

        const [focusedIndicator, setFocusedIndicator] = React.useState(null);

        const focusIndicator = (index, requestedIndex) => {
            const nextIndex = Math.min(Math.max(requestedIndex, 0), props.value.length - 1);
            const tabs = DomHandler.find(indicatorContent.current, '[role="tab"]');

            if (nextIndex !== index && tabs[nextIndex]) {
                setFocusedIndicator(nextIndex);
                tabs[nextIndex].focus();
            }
        };

        useMountEffect(() => {
            if (props.autoPlay) {
                props.startSlideShow();
            }
        });

        const createBackwardNavigator = () => {
            if (props.showItemNavigators) {
                const isDisabled = !props.circular && props.activeItemIndex === 0;

                const previousItemIconProps = mergeProps(
                    {
                        className: cx('previousItemIcon')
                    },
                    getPTOptions('previousItemIcon')
                );
                const icon = props.itemPrevIcon || <ChevronLeftIcon {...previousItemIconProps} />;
                const itemPrevIcon = IconUtils.getJSXIcon(icon, { ...previousItemIconProps }, { props });

                const previousItemButtonProps = mergeProps(
                    {
                        type: 'button',
                        className: cx('previousItemButton', { isDisabled }),
                        onClick: navBackward,
                        disabled: isDisabled,
                        'data-p-disabled': isDisabled,
                        'data-pc-group-section': 'itemnavigator'
                    },
                    getPTOptions('previousItemButton')
                );

                return (
                    <button {...previousItemButtonProps}>
                        {itemPrevIcon}
                        <Ripple />
                    </button>
                );
            }

            return null;
        };

        const createForwardNavigator = () => {
            if (props.showItemNavigators) {
                const isDisabled = !props.circular && props.activeItemIndex === props.value.length - 1;

                const nextItemIconProps = mergeProps(
                    {
                        className: cx('nextItemIcon')
                    },
                    getPTOptions('nextItemIcon')
                );
                const icon = props.itemNextIcon || <ChevronRightIcon {...nextItemIconProps} />;
                const itemNextIcon = IconUtils.getJSXIcon(icon, { ...nextItemIconProps }, { props });

                const nextItemButtonProps = mergeProps(
                    {
                        type: 'button',
                        className: cx('nextItemButton', { isDisabled }),
                        onClick: navForward,
                        disabled: isDisabled,
                        'data-p-disabled': isDisabled,
                        'data-pc-group-section': 'itemnavigator'
                    },
                    getPTOptions('nextItemButton')
                );

                return (
                    <button {...nextItemButtonProps}>
                        {itemNextIcon}
                        <Ripple />
                    </button>
                );
            }

            return null;
        };

        const createCaption = () => {
            const captionProps = mergeProps(
                {
                    className: cx('caption')
                },
                getPTOptions('caption')
            );

            if (props.caption) {
                const content = props.caption(props.value[props.activeItemIndex]);

                return <div {...captionProps}>{content}</div>;
            }

            return null;
        };

        const slideId = (index) => props.id + '_item_' + index;
        const slidePickerId = (index) => props.id + (props.showIndicators ? '_indicator_' : '_thumbnail_') + index;
        const hasSlidePickers = props.showIndicators || props.showThumbnails;

        const createIndicator = (index) => {
            const key = 'p-galleria-indicator-' + index;
            const isActive = props.activeItemIndex === index;
            const indicator = props.indicator && props.indicator(index);
            const tabProps = {
                id: props.id + '_indicator_' + index,
                role: 'tab',
                tabIndex: (focusedIndicator ?? props.activeItemIndex) === index ? 0 : -1,
                'aria-label': ariaPageLabel(index + 1),
                'aria-selected': isActive,
                'aria-controls': slideId(index)
            };

            const indicatorProps = mergeProps(
                {
                    className: cx('indicator', { isActive }),
                    ...(indicator ? tabProps : { role: 'presentation' }),
                    'data-p-highlight': isActive,
                    onClick: () => onIndicatorClick(index),
                    onMouseEnter: () => onIndicatorMouseEnter(index),
                    onKeyDown: (e) => onIndicatorKeyDown(e, index)
                },
                getPTOptions('indicator')
            );

            return (
                <li {...indicatorProps} key={key}>
                    {indicator || (
                        <button {...tabProps} type="button" className="p-link mantle-link">
                            <Ripple />
                        </button>
                    )}
                </li>
            );
        };

        const createIndicators = () => {
            if (props.showIndicators) {
                let indicators = [];
                const indicatorsProps = mergeProps(
                    {
                        className: classNames(props.indicatorsContentClassName, cx('indicators')),
                        role: 'tablist',
                        onBlur: (event) => {
                            if (!event.currentTarget.contains(event.relatedTarget)) {
                                setFocusedIndicator(null);
                            }
                        }
                    },
                    getPTOptions('indicators')
                );

                for (let i = 0; i < props.value.length; i++) {
                    indicators.push(createIndicator(i));
                }

                return (
                    <ul ref={indicatorContent} {...indicatorsProps}>
                        {indicators}
                    </ul>
                );
            }

            return null;
        };

        const content = props.itemTemplate && props.itemTemplate(props.value[props.activeItemIndex]);
        const backwardNavigator = createBackwardNavigator();
        const forwardNavigator = createForwardNavigator();
        const caption = createCaption();
        const indicators = createIndicators();

        const itemWrapperProps = mergeProps(
            {
                ref: ref,
                className: cx('itemWrapper')
            },
            getPTOptions('itemWrapper')
        );

        const itemContainerProps = mergeProps(
            {
                className: cx('itemContainer')
            },
            getPTOptions('itemContainer')
        );

        const itemProps = mergeProps(
            {
                className: cx('item'),
                id: slideId(props.activeItemIndex),
                ...(hasSlidePickers
                    ? {
                          role: 'tabpanel',
                          'aria-labelledby': slidePickerId(props.activeItemIndex)
                      }
                    : {
                          role: 'group',
                          'aria-label': ariaSlideNumber(props.activeItemIndex + 1),
                          'aria-roledescription': localeOption('aria') ? localeOption('aria').slide : undefined
                      })
            },
            getPTOptions('item')
        );

        // Keep a target for every tab without rendering an inactive slide's content.
        const inactivePanels = hasSlidePickers ? props.value.map((_, index) => (index === props.activeItemIndex ? null : <div key={index} id={slideId(index)} role="tabpanel" aria-labelledby={slidePickerId(index)} hidden />)) : null;

        return (
            <div {...itemWrapperProps}>
                <div {...itemContainerProps}>
                    {backwardNavigator}
                    <div {...itemProps}>{content}</div>
                    {inactivePanels}
                    {forwardNavigator}
                    {caption}
                </div>

                {indicators}
            </div>
        );
    })
);

GalleriaItem.displayName = 'GalleriaItem';
