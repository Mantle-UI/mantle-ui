import * as React from 'react';
import { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps } from '../hooks/Hooks';
import { DomHandler, IconUtils, ObjectUtils, classNames } from '../utils/Utils';
import { AvatarBase } from './AvatarBase';

export const Avatar = React.forwardRef((inProps, ref) => {
    const mergeProps = useMergeProps();
    const context = React.useContext(MantleContext);
    const props = AvatarBase.getProps(inProps, context);

    const elementRef = React.useRef(null);
    const [imageFailure, setImageFailure] = React.useState(null);
    const [nested, setNested] = React.useState(false);

    const fallback = props.imageFallback === 'default' ? null : props.imageFallback;
    const isPrimaryFailed = imageFailure !== null && imageFailure.source === props.image;
    const canRenderFallback = ObjectUtils.isNotEmpty(fallback) && fallback !== props.image && fallback !== imageFailure?.failedFallback;
    const imageSource = isPrimaryFailed ? (canRenderFallback ? fallback : null) : props.image;
    const imageFailed = isPrimaryFailed && imageSource === null;

    const { ptm, cx, isUnstyled } = AvatarBase.setMetaData({
        props,
        state: {
            imageFailed: imageFailed,
            nested
        }
    });

    useHandleStyle(AvatarBase.css.styles, isUnstyled, { name: 'avatar' });

    const createContent = () => {
        if (ObjectUtils.isNotEmpty(imageSource)) {
            const imageProps = mergeProps(
                {
                    src: imageSource,
                    onLoad: () => {
                        if (!isPrimaryFailed && imageFailure !== null) {
                            setImageFailure(null);
                        }
                    },
                    onError: onImageError
                },
                ptm('image')
            );

            return <img alt={props.imageAlt} {...imageProps} />;
        } else if (props.label) {
            const labelProps = mergeProps(
                {
                    className: cx('label')
                },
                ptm('label')
            );

            return <span {...labelProps}>{props.label}</span>;
        } else if (props.icon) {
            const iconProps = mergeProps(
                {
                    className: cx('icon')
                },
                ptm('icon')
            );

            return IconUtils.getJSXIcon(props.icon, { ...iconProps }, { props });
        }

        return null;
    };

    const onImageError = (event) => {
        // Consumers of the default fallback with an error handler manage the source themselves.
        if (props.imageFallback !== 'default' || !props.onImageError) {
            setImageFailure({ source: props.image, failedFallback: isPrimaryFailed ? fallback : null });
        }

        props.onImageError?.(event);
    };

    React.useEffect(() => {
        const nested = DomHandler.isAttributeEquals(elementRef.current.parentElement, 'data-pc-name', 'avatargroup');

        setNested(nested);
    }, []);

    React.useImperativeHandle(ref, () => ({
        props,
        getElement: () => elementRef.current
    }));

    const rootProps = mergeProps(
        ptm('root'),
        {
            ref: elementRef,
            style: props.style,
            className: classNames(props.className, cx('root', { imageFailed }))
        },
        AvatarBase.getOtherProps(props)
    );

    const content = props.template ? ObjectUtils.getJSXElement(props.template, props) : createContent();

    return (
        <div {...rootProps}>
            {content}
            {props.children}
        </div>
    );
});

Avatar.displayName = 'Avatar';
