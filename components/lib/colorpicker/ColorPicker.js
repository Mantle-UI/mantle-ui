import * as React from 'react';
import MantleUI, { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useEventListener, useMergeProps, useMountEffect, useOverlayListener, useUnmountEffect, useUpdateEffect, useGlobalOnEscapeKey, ESC_KEY_HANDLING_PRIORITIES, useDisplayOrder } from '../hooks/Hooks';
import { OverlayService } from '../overlayservice/OverlayService';
import { Tooltip } from '../tooltip/Tooltip';
import { DomHandler, ObjectUtils, ZIndexUtils, classNames } from '../utils/Utils';
import { ColorPickerBase } from './ColorPickerBase';
import { ColorPickerPanel } from './ColorPickerPanel';

export const ColorPicker = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = ColorPickerBase.getProps(inProps, context);
        const [overlayVisibleState, setOverlayVisibleState] = React.useState(false);
        const { ptm, cx, isUnstyled } = ColorPickerBase.setMetaData({
            props,
            state: {
                overlayVisible: overlayVisibleState
            }
        });
        const isCloseOnEscape = overlayVisibleState && props.closeOnEscape;
        const overlayDisplayOrder = useDisplayOrder('overlay-panel', isCloseOnEscape);

        useHandleStyle(ColorPickerBase.css.styles, isUnstyled, { name: 'colorpicker' });
        useGlobalOnEscapeKey({
            callback: () => {
                hide();
            },
            when: overlayVisibleState && overlayDisplayOrder,
            priority: [ESC_KEY_HANDLING_PRIORITIES.OVERLAY_PANEL, overlayDisplayOrder]
        });
        const elementRef = React.useRef(null);
        const overlayRef = React.useRef(null);
        const inputRef = React.useRef(null);
        const alphaSliderRef = React.useRef(null);
        const alphaValueRef = React.useRef(null);
        const alphaPreviewRef = React.useRef(null);
        const alphaValue = React.useRef(1);
        const rgbValue = React.useRef(null);
        const focusAlphaOnShow = React.useRef(false);
        const tabExitState = React.useRef(null);
        const dragHandlers = React.useRef(null);
        const dragFeedback = React.useRef(null);
        const valueOptions = React.useRef({ alpha: props.alpha, format: props.format, defaultColor: props.defaultColor });
        const colorSelectorRef = React.useRef(null);
        const colorHandleRef = React.useRef(null);
        const hueHandleRef = React.useRef(null);
        const hueViewRef = React.useRef(null);
        const hueDragging = React.useRef(false);
        const hsbValue = React.useRef(null);
        const colorDragging = React.useRef(false);

        const [bindOverlayListener, unbindOverlayListener] = useOverlayListener({
            target: elementRef,
            overlay: overlayRef,
            listener: (event, { valid, type }) => {
                if (valid) {
                    if ((context ? context.hideOverlaysOnDocumentScrolling : MantleUI.hideOverlaysOnDocumentScrolling) || type === 'outside') {
                        hide();
                    } else if (!DomHandler.isDocument(event.target)) {
                        alignOverlay();
                    }
                }
            },
            when: overlayVisibleState
        });

        const [bindDocumentMouseMoveListener, unbindDocumentMouseMoveListener] = useEventListener({
            type: 'mousemove',
            listener: (event) => {
                colorDragging.current && dragHandlers.current.pickColor(event);
                hueDragging.current && dragHandlers.current.pickHue(event);
            }
        });

        const [bindDocumentMouseUpListener, unbindDocumentMouseUpListener] = useEventListener({
            type: 'mouseup',
            listener: () => dragHandlers.current.onDragEnd()
        });

        const onPanelClick = (event) => {
            if (!props.inline) {
                OverlayService.emit('overlay-click', {
                    originalEvent: event,
                    target: elementRef.current
                });
            }
        };

        const onHueMousedown = (event) => {
            if (props.disabled || props.readOnly) {
                return;
            }

            bindDragListeners();
            onHueDragStart(event);
        };

        const onHueDragStart = (event) => {
            if (props.disabled || props.readOnly) {
                return;
            }

            dragFeedback.current = new Set();
            hueDragging.current = true;
            pickHue(event);
            !isUnstyled && DomHandler.addClass(elementRef.current, 'p-colorpicker-dragging');
            event.preventDefault();
        };

        const getPointer = (event) => (event.changedTouches ? event.changedTouches[0] : event);

        const pickHue = (event) => {
            if (props.disabled || props.readOnly) return;

            rgbValue.current = null;

            const rect = hueViewRef.current.getBoundingClientRect();

            if (!rect.height) return;

            const hue = Math.floor(360 * (1 - Math.max(0, Math.min(1, (getPointer(event).clientY - rect.top) / rect.height))));

            hsbValue.current = validateHSB({
                h: hue,
                s: hsbValue.current.s,
                b: hsbValue.current.b
            });

            updateColorSelector();
            updateHue();
            updateInput();
            updateAlpha();
            updateModel();
        };

        const onColorMousedown = (event) => {
            if (props.disabled || props.readOnly) {
                return;
            }

            bindDragListeners();
            onColorDragStart(event);
        };

        const onColorDragStart = (event) => {
            if (props.disabled || props.readOnly) {
                return;
            }

            dragFeedback.current = new Set();
            colorDragging.current = true;
            pickColor(event);
            !isUnstyled && DomHandler.addClass(elementRef.current, 'p-colorpicker-dragging');
            event.preventDefault();
        };

        const onDrag = (event) => {
            if (colorDragging.current) {
                pickColor(event);
                event.preventDefault();
            }

            if (hueDragging.current) {
                pickHue(event);
                event.preventDefault();
            }
        };

        const onDragEnd = () => {
            colorDragging.current = false;
            hueDragging.current = false;
            dragFeedback.current = null;
            !isUnstyled && DomHandler.removeClass(elementRef.current, 'p-colorpicker-dragging');
            unbindDragListeners();
        };

        const bindDragListeners = () => {
            bindDocumentMouseMoveListener();
            bindDocumentMouseUpListener();
        };

        const unbindDragListeners = () => {
            unbindDocumentMouseMoveListener();
            unbindDocumentMouseUpListener();
        };

        const pickColor = (event) => {
            if (props.disabled || props.readOnly) return;

            rgbValue.current = null;

            const rect = colorSelectorRef.current.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            const pointer = getPointer(event);
            const saturation = Math.floor(100 * Math.max(0, Math.min(1, (pointer.clientX - rect.left) / rect.width)));
            const brightness = Math.floor(100 * (1 - Math.max(0, Math.min(1, (pointer.clientY - rect.top) / rect.height))));

            hsbValue.current = validateHSB({
                h: hsbValue.current.h,
                s: saturation,
                b: brightness
            });

            updateColorHandle();
            updateInput();
            updateAlpha();
            updateModel();
        };

        const updateModel = () => {
            const withAlpha = (value) => (props.alpha ? { ...value, a: alphaValue.current } : value);
            const rgb = rgbValue.current || HSBtoRGB(hsbValue.current);

            switch (props.format) {
                case 'hex':
                    onChange(
                        RGBtoHEX(rgb) +
                            (props.alpha
                                ? Math.round(alphaValue.current * 255)
                                      .toString(16)
                                      .padStart(2, '0')
                                : '')
                    );
                    break;

                case 'rgb':
                    onChange(withAlpha(rgb));
                    break;

                case 'hsb':
                    onChange(withAlpha(hsbValue.current));
                    break;

                default:
                    break;
            }
        };

        const toHSB = (value) => {
            let hsb;

            if (value) {
                switch (props.format) {
                    case 'hex':
                        hsb = HEXtoHSB(value);
                        break;

                    case 'rgb':
                        hsb = RGBtoHSB(value);
                        break;

                    case 'hsb':
                        hsb = value;
                        break;

                    default:
                        break;
                }
            } else {
                hsb = HEXtoHSB(props.defaultColor);
            }

            return hsb;
        };

        const updateHSBValue = (value) => {
            hsbValue.current = toHSB(value);
            const source = value || props.defaultColor;
            const isHex = !value || props.format === 'hex';
            const hex = isHex && typeof source === 'string' ? source.replace(/^#/, '') : '';
            const opacity = isHex ? (hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1) : source.a;

            alphaValue.current = props.alpha && Number.isFinite(opacity) ? Math.max(0, Math.min(1, opacity)) : 1;
            // Keep exact source channels for opacity-only edits; the legacy HSB conversion rounds hue/saturation.
            rgbValue.current = props.alpha ? (isHex ? HEXtoRGB(source) : props.format === 'rgb' ? { r: source.r, g: source.g, b: source.b } : null) : null;
        };

        const getDragFeedbackKey = (value) => {
            if (!value || typeof value === 'string') {
                return value;
            }

            return props.format === 'rgb' ? JSON.stringify([value.r, value.g, value.b, value.a]) : JSON.stringify([value.h, value.s, value.b, value.a]);
        };

        const onChange = (value) => {
            if (props.alpha && (colorDragging.current || hueDragging.current)) {
                dragFeedback.current?.add(getDragFeedbackKey(value));
            }

            if (props.onChange) {
                props.onChange({
                    value: value,
                    stopPropagation: () => {},
                    preventDefault: () => {},
                    target: {
                        name: props.name,
                        id: props.id,
                        value: value
                    }
                });
            }
        };

        const updateColorSelector = () => {
            if (colorSelectorRef.current) {
                let newHsbValue = validateHSB({
                    h: hsbValue.current.h,
                    s: 100,
                    b: 100
                });

                colorSelectorRef.current.style.backgroundColor = '#' + HSBtoHEX(newHsbValue);
            }
        };

        const updateColorHandle = () => {
            if (colorHandleRef.current) {
                colorHandleRef.current.style.left = hsbValue.current.s + '%';
                colorHandleRef.current.style.top = 100 - hsbValue.current.b + '%';
            }
        };

        const updateHue = () => {
            if (hueHandleRef.current) {
                hueHandleRef.current.style.top = 100 - (100 * hsbValue.current.h) / 360 + '%';
            }
        };

        const updateInput = () => {
            if (inputRef.current) {
                inputRef.current.style.backgroundColor = props.alpha ? 'transparent' : '#' + HSBtoHEX(hsbValue.current);
                inputRef.current.style.setProperty('--mantle-colorpicker-preview-color', getPreviewColor());
            }
        };

        const getPreviewColor = () => {
            const { r, g, b } = rgbValue.current || HSBtoRGB(hsbValue.current);

            return `rgba(${r}, ${g}, ${b}, ${alphaValue.current})`;
        };

        const updateAlpha = () => {
            const percent = Math.round(alphaValue.current * 100);

            if (alphaSliderRef.current) {
                const { r, g, b } = rgbValue.current || HSBtoRGB(hsbValue.current);

                alphaSliderRef.current.value = percent;
                alphaSliderRef.current.setAttribute('aria-valuetext', `${percent}%`);
                alphaSliderRef.current.style.setProperty('--mantle-colorpicker-alpha-rgb', `${r}, ${g}, ${b}`);
            }

            if (alphaValueRef.current) alphaValueRef.current.textContent = `${percent}%`;
            if (alphaPreviewRef.current) alphaPreviewRef.current.style.setProperty('--mantle-colorpicker-preview-color', getPreviewColor());
        };

        const onAlphaChange = (event) => {
            if (props.disabled || props.readOnly) {
                updateAlpha();

                return;
            }

            alphaValue.current = Math.max(0, Math.min(100, Number(event.target.value))) / 100;
            updateInput();
            updateAlpha();
            updateModel();
        };

        const onAlphaKeyDown = (event) => {
            if (props.inline) return;

            if (event.key === 'Escape') {
                hide();
                DomHandler.focus(inputRef.current);
                event.preventDefault();
                event.stopPropagation();
            } else if (event.key === 'Tab') {
                // Let the browser choose the next native tab stop from the preview, skipping the exiting panel.
                DomHandler.focus(inputRef.current);
                hide();

                if (event.shiftKey) event.preventDefault();
            }
        };

        const show = () => {
            !props.disabled && setOverlayVisibleState(true);
        };

        const hide = () => {
            const panel = overlayRef.current;
            const slider = alphaSliderRef.current;

            if (props.alpha && !props.inline && panel) {
                if (!tabExitState.current || tabExitState.current.panel !== panel) {
                    tabExitState.current = { panel, slider, inert: panel.getAttribute('inert'), tabIndex: slider?.getAttribute('tabindex') };
                }

                panel.setAttribute('inert', '');
                slider?.setAttribute('tabindex', '-1');
            }

            focusAlphaOnShow.current = false;
            setOverlayVisibleState(false);
        };

        const onOverlayEnter = () => {
            const styles = !props.inline ? { position: 'absolute', top: '0', left: '0' } : undefined;
            const exitState = tabExitState.current;

            if (exitState?.panel === overlayRef.current) {
                exitState.inert === null ? exitState.panel.removeAttribute('inert') : exitState.panel.setAttribute('inert', exitState.inert);

                if (exitState.slider && exitState.slider === alphaSliderRef.current) {
                    exitState.tabIndex == null ? exitState.slider.removeAttribute('tabindex') : exitState.slider.setAttribute('tabindex', exitState.tabIndex);
                }
            }

            tabExitState.current = null;

            ZIndexUtils.set('overlay', overlayRef.current, (context && context.autoZIndex) || MantleUI.autoZIndex, (context && context.zIndex.overlay) || MantleUI.zIndex.overlay);
            DomHandler.addStyles(overlayRef.current, styles);
            alignOverlay();
            hsbValue.current && updateUI();
        };

        const onOverlayEntered = () => {
            bindOverlayListener();

            if (focusAlphaOnShow.current && alphaSliderRef.current?.ownerDocument.activeElement === inputRef.current) {
                DomHandler.focus(alphaSliderRef.current);
                focusAlphaOnShow.current = alphaSliderRef.current.ownerDocument.activeElement === inputRef.current;
            }

            props.onShow && props.onShow();
        };

        const onOverlayExit = () => {
            unbindOverlayListener();
        };

        const onOverlayExited = () => {
            ZIndexUtils.clear(overlayRef.current);

            props.onHide && props.onHide();
        };

        const onInputClick = () => {
            togglePanel();
        };

        const togglePanel = () => {
            overlayVisibleState ? hide() : show();
        };

        const onInputKeydown = (event) => {
            if (props.alpha && (event.key === 'Enter' || event.key === ' ' || event.which === 32)) {
                if (overlayVisibleState) {
                    DomHandler.focus(alphaSliderRef.current);
                } else {
                    focusAlphaOnShow.current = true;
                    show();
                }

                event.preventDefault();

                return;
            }

            if (props.alpha && event.key === 'Tab' && !event.shiftKey && overlayVisibleState && !props.readOnly) {
                DomHandler.focus(alphaSliderRef.current);
                event.preventDefault();

                return;
            }

            switch (event.which) {
                //space
                case 32:
                    togglePanel();
                    event.preventDefault();
                    break;

                //escape and tab
                case 27:
                case 9:
                    hide();
                    break;

                default:
                    break;
            }
        };

        const validateHSB = (hsb) => {
            return {
                h: Math.min(360, Math.max(0, hsb.h)),
                s: Math.min(100, Math.max(0, hsb.s)),
                b: Math.min(100, Math.max(0, hsb.b))
            };
        };

        const HEXtoRGB = (hex) => {
            if (props.alpha) hex = hex.replace(/^#/, '').slice(0, 6);

            const hexValue = parseInt(hex.indexOf('#') > -1 ? hex.substring(1) : hex, 16);

            return { r: hexValue >> 16, g: (hexValue & 0x00ff00) >> 8, b: hexValue & 0x0000ff };
        };

        const HEXtoHSB = (hex) => {
            return RGBtoHSB(HEXtoRGB(hex));
        };

        const RGBtoHSB = (rgb) => {
            let hsb = {
                h: 0,
                s: 0,
                b: 0
            };
            let min = Math.min(rgb.r, rgb.g, rgb.b);
            let max = Math.max(rgb.r, rgb.g, rgb.b);
            let delta = max - min;

            hsb.b = max;
            hsb.s = max !== 0 ? (255 * delta) / max : 0;

            if (hsb.s !== 0) {
                if (rgb.r === max) {
                    hsb.h = (rgb.g - rgb.b) / delta;
                } else if (rgb.g === max) {
                    hsb.h = 2 + (rgb.b - rgb.r) / delta;
                } else {
                    hsb.h = 4 + (rgb.r - rgb.g) / delta;
                }
            } else {
                hsb.h = -1;
            }

            hsb.h = hsb.h * 60;

            if (hsb.h < 0) {
                hsb.h = hsb.h + 360;
            }

            hsb.s = hsb.s * (100 / 255);
            hsb.b = hsb.b * (100 / 255);

            return hsb;
        };

        const HSBtoRGB = (hsb) => {
            let rgb = {
                r: null,
                g: null,
                b: null
            };
            let h = Math.round(hsb.h);
            let s = Math.round((hsb.s * 255) / 100);
            let v = Math.round((hsb.b * 255) / 100);

            if (s === 0) {
                rgb = {
                    r: v,
                    g: v,
                    b: v
                };
            } else {
                let t1 = v;
                let t2 = ((255 - s) * v) / 255;
                let t3 = ((t1 - t2) * (h % 60)) / 60;

                if (h === 360) {
                    h = 0;
                }

                if (h < 60) {
                    rgb.r = t1;
                    rgb.b = t2;
                    rgb.g = t2 + t3;
                } else if (h < 120) {
                    rgb.g = t1;
                    rgb.b = t2;
                    rgb.r = t1 - t3;
                } else if (h < 180) {
                    rgb.g = t1;
                    rgb.r = t2;
                    rgb.b = t2 + t3;
                } else if (h < 240) {
                    rgb.b = t1;
                    rgb.r = t2;
                    rgb.g = t1 - t3;
                } else if (h < 300) {
                    rgb.b = t1;
                    rgb.g = t2;
                    rgb.r = t2 + t3;
                } else if (h < 360) {
                    rgb.r = t1;
                    rgb.g = t2;
                    rgb.b = t1 - t3;
                } else {
                    rgb.r = 0;
                    rgb.g = 0;
                    rgb.b = 0;
                }
            }

            return { r: Math.round(rgb.r), g: Math.round(rgb.g), b: Math.round(rgb.b) };
        };

        const RGBtoHEX = (rgb) => {
            let hex = [rgb.r.toString(16), rgb.g.toString(16), rgb.b.toString(16)];

            for (let key in hex) {
                if (hex[key].length === 1) {
                    hex[key] = '0' + hex[key];
                }
            }

            return hex.join('');
        };

        const HSBtoHEX = (hsb) => {
            return RGBtoHEX(HSBtoRGB(hsb));
        };

        const updateUI = () => {
            updateHue();
            updateColorHandle();
            updateInput();
            updateColorSelector();
            updateAlpha();
        };

        const alignOverlay = () => {
            if (inputRef.current) {
                DomHandler.alignOverlay(overlayRef.current, inputRef.current.parentElement, props.appendTo || (context && context.appendTo) || MantleUI.appendTo);
            }
        };

        dragHandlers.current = { pickColor, pickHue, onDragEnd };

        React.useImperativeHandle(ref, () => ({
            props,
            show,
            hide,
            focus: () => DomHandler.focus(inputRef.current),
            getElement: () => elementRef.current,
            getOverlay: () => overlayRef.current,
            getInput: () => inputRef.current
        }));

        React.useEffect(() => {
            ObjectUtils.combinedRefs(inputRef, props.inputRef);
        }, [inputRef, props.inputRef]);

        useMountEffect(() => {
            updateHSBValue(props.value);
            updateUI();

            if (props.autoFocus) {
                DomHandler.focus(inputRef.current, props.autoFocus);
            }

            alignOverlay();
        });

        useUpdateEffect(() => {
            const previous = valueOptions.current;
            const optionsChanged = previous.alpha !== props.alpha || previous.format !== props.format || previous.defaultColor !== props.defaultColor;
            const isDragging = colorDragging.current || hueDragging.current;
            // React can commit a value emitted earlier than the latest pointer move.
            const isFeedback = props.alpha && dragFeedback.current?.has(getDragFeedbackKey(props.value));

            if (!isDragging || ((props.alpha || previous.alpha) && (optionsChanged || !isFeedback))) {
                // Accepted drag feedback preserves the precise HSB cursor; external replacements cancel the drag.
                isDragging && onDragEnd();
                updateHSBValue(props.value);
            }

            valueOptions.current = { alpha: props.alpha, format: props.format, defaultColor: props.defaultColor };
        }, [props.value, props.format, props.defaultColor, props.alpha]);

        useUpdateEffect(() => {
            updateUI();
        });

        useUpdateEffect(() => {
            if (props.disabled || props.readOnly) onDragEnd();
        }, [props.disabled, props.readOnly]);

        useUnmountEffect(() => {
            ZIndexUtils.clear(overlayRef.current);
        });

        const createColorSelector = () => {
            const selectorProps = mergeProps(
                {
                    ref: colorSelectorRef,
                    className: cx('selector'),
                    onMouseDown: (e) => onColorMousedown(e),
                    onTouchStart: (e) => onColorDragStart(e),
                    onTouchMove: (e) => onDrag(e),
                    onTouchEnd: onDragEnd
                },
                ptm('selector')
            );

            const colorProps = mergeProps(
                {
                    className: cx('color')
                },
                ptm('color')
            );

            const colorHandlerProps = mergeProps(
                {
                    ref: colorHandleRef,
                    className: cx('colorHandle')
                },
                ptm('colorHandle')
            );

            return (
                <div {...selectorProps}>
                    <div {...colorProps}>
                        <div {...colorHandlerProps} />
                    </div>
                </div>
            );
        };

        const createHue = () => {
            const hueProps = mergeProps(
                {
                    className: cx('hue'),
                    onMouseDown: (e) => onHueMousedown(e),
                    onTouchStart: (e) => onHueDragStart(e),
                    onTouchMove: (e) => onDrag(e),
                    onTouchEnd: onDragEnd
                },
                ptm('hue')
            );

            const hueHandlerProps = mergeProps(
                {
                    className: cx('hueHandle')
                },
                ptm('hueHandle')
            );

            return (
                <div ref={hueViewRef} {...hueProps}>
                    <div ref={hueHandleRef} {...hueHandlerProps} />
                </div>
            );
        };

        const setAlphaSliderRef = React.useCallback((slider) => {
            alphaSliderRef.current = slider;

            if (!slider || !focusAlphaOnShow.current) {
                return;
            }

            // The portal can mount with its transition already open. Focus when the actual slider is attached.
            slider.ownerDocument.defaultView?.requestAnimationFrame(() => {
                if (!focusAlphaOnShow.current || alphaSliderRef.current !== slider || !slider.isConnected) {
                    return;
                }

                focusAlphaOnShow.current = false;

                if (slider.ownerDocument.activeElement === inputRef.current) {
                    DomHandler.focus(slider);
                }
            });
        }, []);

        const createAlpha = () => {
            if (!props.alpha) return null;

            const alphaProps = mergeProps({ className: cx('alpha') }, ptm('alpha'));
            const labelProps = mergeProps({ className: cx('alphaLabel') }, ptm('alphaLabel'));
            const valueProps = mergeProps({ ref: alphaValueRef, className: cx('alphaValue'), 'aria-hidden': true }, ptm('alphaValue'));
            const previewProps = mergeProps({ ref: alphaPreviewRef, className: cx('alphaPreview'), 'aria-hidden': true }, ptm('alphaPreview'));
            const sliderProps = mergeProps(
                {
                    ref: setAlphaSliderRef,
                    type: 'range',
                    className: cx('alphaSlider'),
                    min: 0,
                    max: 100,
                    step: 1,
                    defaultValue: 100,
                    tabIndex: props.disabled || props.readOnly ? undefined : 0,
                    disabled: props.disabled || props.readOnly,
                    'aria-label': props.alphaLabel,
                    'aria-readonly': props.readOnly || undefined,
                    onChange: onAlphaChange,
                    onKeyDown: onAlphaKeyDown
                },
                ptm('alphaSlider')
            );

            return (
                <div {...alphaProps}>
                    <span {...labelProps}>{props.alphaLabel}</span>
                    <span {...valueProps}>100%</span>
                    <div {...previewProps} />
                    <input {...sliderProps} />
                </div>
            );
        };

        const createContent = () => {
            const colorSelector = createColorSelector();
            const hue = createHue();
            const contentProps = mergeProps(
                {
                    className: cx('content')
                },
                ptm('content')
            );

            return (
                <div {...contentProps}>
                    {colorSelector}
                    {hue}
                    {createAlpha()}
                </div>
            );
        };

        const createInput = () => {
            if (!props.inline) {
                const inputProps = ColorPickerBase.getOtherProps(props);
                const _inputProps = mergeProps(
                    {
                        ref: inputRef,
                        type: 'text',
                        readOnly: true,
                        className: cx('input'),
                        style: props.inputStyle,
                        id: props.inputId,
                        tabIndex: props.tabIndex,
                        disabled: props.disabled,
                        onClick: onInputClick,
                        onKeyDown: onInputKeydown,
                        ...inputProps
                    },
                    ptm('input')
                );

                return <input {..._inputProps} />;
            }

            return null;
        };

        const hasTooltip = ObjectUtils.isNotEmpty(props.tooltip);
        const content = createContent();
        const input = createInput();
        const rootProps = mergeProps(
            ptm('root'),
            {
                id: props.id,
                ref: elementRef,
                style: props.style,
                className: classNames(props.className, cx('root'))
            },
            ColorPickerBase.getOtherProps(props)
        );

        return (
            <>
                <div {...rootProps}>
                    {input}
                    <ColorPickerPanel
                        hostName="ColorPicker"
                        unstyled={isUnstyled()}
                        ref={overlayRef}
                        appendTo={props.appendTo}
                        inline={props.inline}
                        alpha={props.alpha}
                        disabled={props.disabled}
                        panelStyle={props.panelStyle}
                        panelClassName={props.panelClassName}
                        onClick={onPanelClick}
                        in={props.inline || overlayVisibleState}
                        onEnter={onOverlayEnter}
                        onEntered={onOverlayEntered}
                        onExit={onOverlayExit}
                        onExited={onOverlayExited}
                        transitionOptions={props.transitionOptions}
                        ptm={ptm}
                        cx={cx}
                    >
                        {content}
                    </ColorPickerPanel>
                </div>
                {hasTooltip && <Tooltip target={elementRef} content={props.tooltip} pt={ptm('tooltip')} {...props.tooltipOptions} />}
            </>
        );
    })
);

ColorPicker.displayName = 'ColorPicker';
