import * as React from 'react';
import { MantleContext, localeOption } from '../api/Api';
import { Button } from '../button/Button';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { Dialog } from '../dialog/Dialog';
import { useMergeProps, useUnmountEffect, useUpdateEffect } from '../hooks/Hooks';
import { OverlayService } from '../overlayservice/OverlayService';
import { DomHandler, IconUtils, ObjectUtils, classNames } from '../utils/Utils';
import { ConfirmDialogBase } from './ConfirmDialogBase';

export const confirmDialog = (props = {}) => {
    props = { ...props, ...{ visible: props.visible === undefined ? true : props.visible } };
    props.visible && OverlayService.emit('confirm-dialog', props);

    let address = { group: props.group, tagKey: props.tagKey };

    const show = (updatedProps = {}) => {
        const request = { ...props, ...updatedProps, visible: true };

        address = { group: request.group, tagKey: request.tagKey };
        OverlayService.emit('confirm-dialog', request);
    };

    const hide = () => {
        OverlayService.emit('confirm-dialog', { ...address, visible: false });
    };

    return { show, hide };
};

export const ConfirmDialog = React.memo(
    React.forwardRef((inProps, ref) => {
        const mergeProps = useMergeProps();
        const context = React.useContext(MantleContext);
        const props = ConfirmDialogBase.getProps(inProps, context);

        const [visibleState, setVisibleState] = React.useState(props.visible);
        const visibleRef = React.useRef(props.visible);
        const [reshowState, setReshowState] = React.useState(false);
        const confirmProps = React.useRef(null);
        const activeAction = React.useRef(null);
        const focusElementOnHide = React.useRef(null);

        const getCurrentProps = () => {
            let group = props.group;

            if (confirmProps.current) {
                group = confirmProps.current.group;
            }

            return Object.assign({}, props, confirmProps.current, { group });
        };

        const getPropValue = (key) => getCurrentProps()[key];
        const callbackFromProp = (key, ...param) => ObjectUtils.getPropValue(getPropValue(key), param);

        const acceptLabel = getPropValue('acceptLabel') || localeOption('accept');
        const rejectLabel = getPropValue('rejectLabel') || localeOption('reject');

        const metaData = {
            props,
            state: {
                visible: visibleState
            }
        };
        const { ptm, cx, isUnstyled } = ConfirmDialogBase.setMetaData(metaData);

        useHandleStyle(ConfirmDialogBase.css.styles, isUnstyled, { name: 'confirmdialog' });

        const accept = () => {
            if (!activeAction.current) {
                activeAction.current = 'accept';
                callbackFromProp('accept');
                hide('accept');
            }
        };

        const reject = () => {
            if (!activeAction.current) {
                activeAction.current = 'reject';
                callbackFromProp('reject');
                hide('reject');
            }
        };

        const show = () => {
            const currentProps = getCurrentProps();

            if (currentProps.group === props.group) {
                visibleRef.current = true;
                setVisibleState(true);
                activeAction.current = null;

                // Remember the focused element before we opened the dialog
                // so we can return focus to it once we close the dialog.
                focusElementOnHide.current = document.activeElement;
            }
        };

        const hide = (result = 'cancel', visible = visibleState) => {
            if (visible && visibleRef.current) {
                if (typeof result !== 'string') {
                    result = 'cancel';
                }

                visibleRef.current = false;
                setVisibleState(false);
                callbackFromProp('onHide', result);
                DomHandler.focus(focusElementOnHide.current);
                focusElementOnHide.current = null;
            }
        };

        const confirm = (updatedProps) => {
            if (updatedProps.tagKey === props.tagKey && updatedProps.group === props.group) {
                if (updatedProps.visible === false) {
                    // The service listener may predate the current React visibility state.
                    hide(activeAction.current ?? 'cancel', visibleRef.current);

                    return;
                }

                const isVisibleChanged = visibleState !== updatedProps.visible;
                const targetChanged = getPropValue('target') !== updatedProps.target;

                if (targetChanged && !props.target) {
                    hide();
                    confirmProps.current = updatedProps;
                    setReshowState(true);
                } else if (isVisibleChanged) {
                    confirmProps.current = updatedProps;
                    updatedProps.visible ? show() : hide();
                }
            }
        };

        React.useEffect(() => {
            props.visible ? show() : hide();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [props.visible]);

        React.useEffect(() => {
            if (!props.target && !props.message) {
                OverlayService.on('confirm-dialog', confirm);
            }

            return () => {
                OverlayService.off('confirm-dialog', confirm);
            };
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [props.target]);

        useUpdateEffect(() => {
            reshowState && show();
        }, [reshowState]);

        useUnmountEffect(() => {
            OverlayService.off('confirm-dialog', confirm);
        });

        React.useImperativeHandle(ref, () => ({
            props,
            confirm: (request) => confirm({ group: props.group, tagKey: props.tagKey, ...request })
        }));

        const createFooter = () => {
            const defaultFocus = getPropValue('defaultFocus');
            const acceptClassName = classNames('p-confirm-dialog-accept', getPropValue('acceptClassName'));
            const rejectClassName = classNames(
                'p-confirm-dialog-reject',
                {
                    'p-button-text': !getPropValue('rejectClassName')
                },
                getPropValue('rejectClassName')
            );

            const rejectButtonProps = mergeProps(
                {
                    label: rejectLabel,
                    autoFocus: defaultFocus === 'reject',
                    icon: getPropValue('rejectIcon'),
                    className: classNames(getPropValue('rejectClassName'), cx('rejectButton', { getPropValue })),
                    onClick: reject,
                    pt: ptm('rejectButton'),
                    unstyled: props.unstyled,
                    __mantleThemeInstance: ptm('root')['data-mantle-theme-instance'],
                    __parentMetadata: {
                        parent: metaData
                    }
                },
                ptm('rejectButton')
            );

            const acceptButtonProps = mergeProps(
                {
                    label: acceptLabel,
                    autoFocus: defaultFocus === undefined || defaultFocus === 'accept',
                    icon: getPropValue('acceptIcon'),
                    className: classNames(getPropValue('acceptClassName'), cx('acceptButton')),
                    onClick: accept,
                    pt: ptm('acceptButton'),
                    unstyled: props.unstyled,
                    __parentMetadata: {
                        parent: metaData
                    }
                },
                ptm('acceptButton')
            );

            const content = (
                <>
                    <Button {...rejectButtonProps} />
                    <Button {...acceptButtonProps} />
                </>
            );

            if (getPropValue('footer')) {
                const defaultContentOptions = {
                    accept,
                    reject,
                    acceptClassName,
                    rejectClassName,
                    acceptLabel,
                    rejectLabel,
                    element: content,
                    props: getCurrentProps()
                };

                return ObjectUtils.getJSXElement(getPropValue('footer'), defaultContentOptions);
            }

            return content;
        };

        const createElement = () => {
            const currentProps = getCurrentProps();
            const message = ObjectUtils.getJSXElement(getPropValue('message'), currentProps);

            const iconProps = mergeProps(
                {
                    className: cx('icon')
                },
                ptm('icon')
            );

            const icon = IconUtils.getJSXIcon(getPropValue('icon'), { ...iconProps }, { props: currentProps });
            const footer = createFooter();

            const messageProps = mergeProps(
                {
                    className: cx('message')
                },
                ptm('message')
            );

            const rootProps = mergeProps(
                {
                    visible: visibleState,
                    className: classNames(getPropValue('className'), cx('root')),
                    footer,
                    onHide: hide,
                    breakpoints: getPropValue('breakpoints'),
                    pt: currentProps.pt,
                    unstyled: props.unstyled,
                    appendTo: getPropValue('appendTo'),
                    themeOrigin: () => getPropValue('target') || (confirmProps.current && focusElementOnHide.current !== document.body ? focusElementOnHide.current : null),
                    __parentMetadata: {
                        parent: metaData
                    }
                },
                ConfirmDialogBase.getOtherProps(currentProps)
            );

            return (
                <Dialog {...rootProps} content={inProps?.content}>
                    {icon}
                    <span {...messageProps}>{message}</span>
                </Dialog>
            );
        };

        const element = createElement();

        return element;
    })
);

ConfirmDialog.displayName = 'ConfirmDialog';
