import * as React from 'react';
import { MantleContext, localeOption } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useMountEffect, useUpdateEffect } from '../hooks/Hooks';
import { ObjectUtils, classNames } from '../utils/Utils';
import { DataScrollerBase } from './DataScrollerBase';

export const DataScroller = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = DataScrollerBase.getProps(inProps, context);

        const [dataToRenderState, setDataToRenderState] = React.useState([]);
        const { ptm, cx, sx, isUnstyled } = DataScrollerBase.setMetaData({
            props
        });

        useHandleStyle(DataScrollerBase.css.styles, isUnstyled, { name: 'datascroller' });

        const elementRef = React.useRef(null);
        const contentRef = React.useRef(null);
        const value = React.useRef(props.value);
        const dataToRender = React.useRef([]);
        const first = React.useRef(0);

        const handleDataChange = () => {
            if (props.lazy) {
                dataToRender.current = value.current;
                setDataToRenderState([...dataToRender.current]);
            } else {
                load();
            }
        };

        const { lazy, onLazyLoad, rows } = props;

        const load = React.useCallback(() => {
            if (lazy) {
                if (onLazyLoad) {
                    onLazyLoad({ first: first.current, rows });
                }

                first.current = first.current + rows;
            } else if (value.current) {
                for (let i = first.current; i < first.current + rows; i++) {
                    if (i >= value.current.length) {
                        break;
                    }

                    dataToRender.current.push(value.current[i]);
                }

                if (value.current.length !== 0) {
                    first.current = first.current + rows;
                }

                setDataToRenderState([...dataToRender.current]);
            }
        }, [lazy, onLazyLoad, rows]);

        const reset = () => {
            first.current = 0;
            dataToRender.current = [];
            setDataToRenderState([...dataToRender.current]);
            load();
        };

        const isEmpty = () => {
            return !dataToRender.current || dataToRender.current.length === 0;
        };

        React.useEffect(() => {
            if (props.loader) {
                return;
            }

            const content = contentRef.current;
            const ownerDocument = content?.ownerDocument;
            const target = props.inline ? content : ownerDocument?.defaultView;

            if (!target) {
                return;
            }

            const onScroll = () => {
                let scrollTop;
                let scrollHeight;
                let viewportHeight;

                if (props.inline) {
                    ({ scrollTop, scrollHeight, clientHeight: viewportHeight } = content);
                } else {
                    const { body, documentElement } = ownerDocument;

                    scrollTop = target.pageYOffset || documentElement.scrollTop;
                    viewportHeight = documentElement.clientHeight;
                    scrollHeight = Math.max(body.scrollHeight, body.offsetHeight, viewportHeight, documentElement.scrollHeight, documentElement.offsetHeight);
                }

                if (scrollTop >= scrollHeight * props.buffer - viewportHeight) {
                    load();
                }
            };

            target.addEventListener('scroll', onScroll);

            return () => target.removeEventListener('scroll', onScroll);
        }, [props.inline, props.loader, props.buffer, load]);

        useMountEffect(() => load());

        useUpdateEffect(() => {
            if (props.value) {
                value.current = props.value;

                if (!props.lazy) {
                    first.current = 0;
                }

                dataToRender.current = [];
                handleDataChange();
            }
        }, [props.value]);

        React.useImperativeHandle(ref, () => ({
            props,
            load,
            reset,
            getElement: () => elementRef.current,
            getContent: () => contentRef.current
        }));

        const createHeader = () => {
            const headerProps = mergeProps(
                {
                    className: cx('header')
                },
                ptm('header')
            );

            if (props.header) {
                return <div {...headerProps}>{props.header}</div>;
            }

            return null;
        };

        const createFooter = () => {
            const footerProps = mergeProps(
                {
                    className: cx('footer')
                },
                ptm('footer')
            );

            if (props.footer) {
                return <div {...footerProps}>{props.footer}</div>;
            }

            return null;
        };

        const createItem = (_value, index) => {
            const itemProps = ptm('item');
            const content = props.itemTemplate ? props.itemTemplate(_value) : _value;

            return (
                <li {...itemProps} key={index + '_datascrollitem'}>
                    {content}
                </li>
            );
        };

        const createEmptyMessage = () => {
            const emptyMessageProps = mergeProps(ptm('emptyMessage'));

            const content = ObjectUtils.getJSXElement(props.emptyMessage, props) || localeOption('emptyMessage');

            return <li {...emptyMessageProps}>{content}</li>;
        };

        const createContent = () => {
            const contentProps = mergeProps(
                {
                    ref: contentRef,
                    className: cx('content'),
                    style: sx('content')
                },
                ptm('content')
            );
            const listProps = mergeProps(
                {
                    className: cx('list')
                },
                ptm('list')
            );
            const content = ObjectUtils.isNotEmpty(dataToRenderState) ? dataToRenderState.map(createItem) : createEmptyMessage();

            return (
                <div {...contentProps}>
                    <ul {...listProps}>{content}</ul>
                </div>
            );
        };

        const header = createHeader();
        const footer = createFooter();
        const content = createContent();

        const rootProps = mergeProps(
            ptm('root'),
            {
                id: props.id,
                ref: elementRef,
                className: classNames(props.className, cx('root'))
            },
            DataScrollerBase.getOtherProps(props)
        );

        return (
            <div {...rootProps}>
                {header}
                {content}
                {footer}
            </div>
        );
    })
);

DataScroller.displayName = 'DataScroller';
