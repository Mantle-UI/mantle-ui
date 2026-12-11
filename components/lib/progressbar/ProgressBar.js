import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { classNames } from '../utils/Utils';
import { ProgressBarBase } from './ProgressBarBase';

const useClientLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export const ProgressBar = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = ProgressBarBase.getProps(inProps, context);
        const { ptm, cx, isUnstyled } = ProgressBarBase.setMetaData({
            props,
            ...props.__parentMetadata
        });

        useHandleStyle(ProgressBarBase.css.styles, isUnstyled, { name: 'progressbar' });
        const elementRef = React.useRef(null);
        const valueRef = React.useRef(null);
        const labelRef = React.useRef(null);
        const [labelPlacement, setLabelPlacement] = React.useState(() => (props.value <= 1 ? 'track' : 'fill'));

        const createLabel = () => {
            if (props.showValue && props.value != null) {
                const label = props.displayValueTemplate ? props.displayValueTemplate(props.value) : props.value + props.unit;

                return label;
            }

            return null;
        };

        const label = props.mode === 'determinate' ? createLabel() : null;
        const hasStyledLabel = label != null && !isUnstyled();

        useClientLayoutEffect(() => {
            if (!hasStyledLabel) {
                return;
            }

            const root = elementRef.current;
            const fill = valueRef.current;
            const caption = labelRef.current;

            const updatePlacement = () => {
                const available = root.clientWidth;
                const filled = fill.offsetWidth;
                const labelWidth = Math.max(caption.scrollWidth, caption.offsetWidth);
                const placement = labelWidth <= filled ? 'fill' : labelWidth + 12 <= available - filled ? 'track' : 'track-overlap';

                setLabelPlacement((current) => (current === placement ? current : placement));
            };

            updatePlacement();
            const ResizeObserver = root.ownerDocument.defaultView?.ResizeObserver;

            const observer = ResizeObserver ? new ResizeObserver(updatePlacement) : null;

            observer?.observe(root);
            observer?.observe(fill);
            observer?.observe(caption);

            return () => {
                observer?.disconnect();
            };
        }, [hasStyledLabel]);

        const createDeterminate = () => {
            const rootProps = mergeProps(
                ptm('root'),
                {
                    className: classNames(props.className, cx('root')),
                    style: props.style,
                    role: 'progressbar',
                    'aria-valuemin': '0',
                    'aria-valuenow': props.value,
                    'aria-valuemax': '100'
                },
                ProgressBarBase.getOtherProps(props)
            );
            const valueProps = mergeProps(
                {
                    className: cx('value'),
                    ref: valueRef,
                    style: { width: props.value + '%', display: 'flex', backgroundColor: props.color }
                },
                ptm('value')
            );

            const labelProps = mergeProps(
                {
                    className: cx('label'),
                    ref: labelRef,
                    style: hasStyledLabel && labelPlacement !== 'fill' ? { color: 'var(--mantle-overlay-color, var(--mantle-text-color, CanvasText))' } : undefined
                },
                ptm('label')
            );

            const labelElement = label != null && <div {...labelProps}>{label}</div>;

            return (
                <div id={props.id} ref={elementRef} {...rootProps}>
                    <div {...valueProps}>{!hasStyledLabel && labelElement}</div>
                    {hasStyledLabel && (
                        <div className={cx('labelOverlay', { labelPlacement })} style={{ '--p-progressbar-value-size': props.value + '%' }}>
                            {labelElement}
                        </div>
                    )}
                </div>
            );
        };

        const createIndeterminate = () => {
            const rootProps = mergeProps(
                ptm('root'),
                {
                    className: classNames(props.className, cx('root')),
                    style: props.style,
                    role: 'progressbar',
                    'aria-valuemin': '0',
                    'aria-valuenow': props.value,
                    'aria-valuemax': '100'
                },
                ProgressBarBase.getOtherProps(props)
            );

            const containerProps = mergeProps(
                {
                    className: cx('container')
                },
                ptm('container')
            );

            const valueProps = mergeProps(
                {
                    className: cx('value'),
                    style: { backgroundColor: props.color }
                },
                ptm('value')
            );

            return (
                <div id={props.id} ref={elementRef} {...rootProps}>
                    <div {...containerProps}>
                        <div {...valueProps} />
                    </div>
                </div>
            );
        };

        React.useImperativeHandle(ref, () => ({
            props,
            getElement: () => elementRef.current
        }));

        if (props.mode === 'determinate') {
            return createDeterminate();
        } else if (props.mode === 'indeterminate') {
            return createIndeterminate();
        }

        throw new Error(props.mode + " is not a valid mode for the ProgressBar. Valid values are 'determinate' and 'indeterminate'");
    })
);

ProgressBar.displayName = 'ProgressBar';
