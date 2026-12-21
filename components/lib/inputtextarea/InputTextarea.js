import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { KeyFilter } from '../keyfilter/KeyFilter';
import { Tooltip } from '../tooltip/Tooltip';
import { DomHandler, ObjectUtils, classNames } from '../utils/Utils';
import { InputTextareaBase } from './InputTextareaBase';

export const InputTextarea = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = InputTextareaBase.getProps(inProps, context);

        const elementRef = React.useRef(ref);
        const cachedScrollHeight = React.useRef(0);

        const { ptm, cx, isUnstyled } = InputTextareaBase.setMetaData({
            props,
            ...props.__parentMetadata,
            context: {
                disabled: props.disabled
            }
        });

        useHandleStyle(InputTextareaBase.css.styles, isUnstyled, { name: 'inputtextarea' });

        const onFocus = (event) => {
            if (props.autoResize) {
                resize();
            }

            props.onFocus && props.onFocus(event);
        };

        const onBlur = (event) => {
            if (props.autoResize) {
                resize();
            }

            props.onBlur && props.onBlur(event);
        };

        const onKeyUp = (event) => {
            if (props.autoResize) {
                resize();
            }

            props.onKeyUp && props.onKeyUp(event);
        };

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

        const onPaste = (event) => {
            props.onPaste && props.onPaste(event);

            if (props.keyfilter) {
                KeyFilter.onPaste(event, props.keyfilter, props.validateOnly);
            }
        };

        const onInput = (event) => {
            const target = event.target;

            if (props.autoResize) {
                resize(ObjectUtils.isEmpty(target.value));
            }

            props.onInput && props.onInput(event);

            ObjectUtils.isNotEmpty(target.value) ? DomHandler.addClass(target, 'p-filled') : DomHandler.removeClass(target, 'p-filled');
        };

        const resize = React.useCallback((initial) => {
            const inputEl = elementRef.current;
            const rect = inputEl?.getBoundingClientRect();

            if (rect?.width > 0 && rect.height > 0 && DomHandler.isVisible(inputEl)) {
                if (!cachedScrollHeight.current) {
                    cachedScrollHeight.current = inputEl.scrollHeight;
                    inputEl.style.overflow = 'hidden';
                }

                if (cachedScrollHeight.current !== inputEl.scrollHeight || initial) {
                    inputEl.style.height = '';
                    inputEl.style.height = inputEl.scrollHeight + 'px';

                    if (parseFloat(inputEl.style.height) >= parseFloat(inputEl.style.maxHeight)) {
                        inputEl.style.overflowY = 'scroll';
                        inputEl.style.height = inputEl.style.maxHeight;
                    } else {
                        inputEl.style.overflow = 'hidden';
                    }

                    cachedScrollHeight.current = inputEl.scrollHeight;
                }
            }
        }, []);

        React.useEffect(() => {
            if (!props.autoResize) {
                return;
            }

            const textarea = elementRef.current;
            const ownerWindow = textarea?.ownerDocument.defaultView;
            const Observer = ownerWindow?.ResizeObserver;

            if (!Observer) {
                return;
            }

            let lastLayout = '';
            let pending = null;

            const refreshLayout = () => {
                const width = textarea.getBoundingClientRect().width;

                if (!width) {
                    lastLayout = '';

                    return;
                }

                const style = ownerWindow.getComputedStyle(textarea);
                // Only width and text metrics can change the natural height. The height set
                // by resize() itself must not schedule another pass.
                const layout = [
                    width,
                    textarea.rows,
                    textarea.wrap,
                    style.fontFamily,
                    style.fontSize,
                    style.fontWeight,
                    style.fontStyle,
                    style.lineHeight,
                    style.letterSpacing,
                    style.whiteSpace,
                    style.overflowWrap,
                    style.wordBreak,
                    style.padding,
                    style.borderWidth,
                    style.boxSizing,
                    style.maxHeight
                ].join('|');

                if (layout !== lastLayout) {
                    lastLayout = layout;

                    if (pending === null) {
                        pending = ownerWindow.requestAnimationFrame(() => {
                            pending = null;
                            resize(true);
                        });
                    }
                }
            };

            const observer = new Observer(refreshLayout);
            const styleObserver = ownerWindow.MutationObserver ? new ownerWindow.MutationObserver(refreshLayout) : null;
            const fonts = textarea.ownerDocument.fonts;

            let fontReadiness;
            let watching = true;

            const watchFontLayout = () => {
                const ready = fonts?.ready;

                if (!ready || ready === fontReadiness) {
                    return;
                }

                fontReadiness = ready;
                // FontFaceSet.ready resolves after layout; some engines do not fire
                // loadingdone for every loaded face.
                ready.then(() => {
                    if (watching && fontReadiness === ready) {
                        lastLayout = '';
                        refreshLayout();
                    }
                });
            };

            // The first browser layout can follow the component mount effect, e.g.
            // when a runtime theme is applied or an initially hidden field is revealed.
            observer.observe(textarea);
            // A font-only style/class change can rewrap content without changing the box.
            styleObserver?.observe(textarea, { attributes: true, attributeFilter: ['class', 'style', 'rows', 'wrap'] });
            fonts?.addEventListener('loading', watchFontLayout);
            watchFontLayout();

            return () => {
                observer.disconnect();
                styleObserver?.disconnect();
                watching = false;
                fonts?.removeEventListener('loading', watchFontLayout);

                if (pending !== null) {
                    ownerWindow.cancelAnimationFrame(pending);
                }
            };
        }, [props.autoResize, resize]);

        React.useEffect(() => {
            ObjectUtils.combinedRefs(elementRef, ref);
        }, [elementRef, ref]);

        React.useEffect(() => {
            if (props.autoResize) {
                resize(true);
            }
        }, [props.autoResize, props.value, resize]);

        const isFilled = React.useMemo(() => ObjectUtils.isNotEmpty(props.value) || ObjectUtils.isNotEmpty(props.defaultValue), [props.value, props.defaultValue]);
        const hasTooltip = ObjectUtils.isNotEmpty(props.tooltip);

        const rootProps = mergeProps(
            ptm('root'),
            {
                ref: elementRef,
                className: classNames(props.className, cx('root', { context, isFilled })),
                autoComplete: props.autoComplete,
                onFocus: onFocus,
                onBlur: onBlur,
                onKeyUp: onKeyUp,
                onKeyDown: onKeyDown,
                onBeforeInput: onBeforeInput,
                onInput: onInput,
                onPaste: onPaste
            },
            InputTextareaBase.getOtherProps(props)
        );

        return (
            <>
                <textarea {...rootProps} />
                {hasTooltip && <Tooltip target={elementRef} content={props.tooltip} pt={ptm('tooltip')} {...props.tooltipOptions} />}
            </>
        );
    })
);

InputTextarea.displayName = 'InputTextarea';
