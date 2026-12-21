import * as React from 'react';
import { MantleContext } from '../api/Api';
import { ariaLabel } from '../api/Locale';
import { useMergeProps } from '../hooks/Hooks';
import { InputNumber } from '../inputnumber/InputNumber';
import { ObjectUtils, classNames } from '../utils/Utils';
import { JumpToPageInputBase } from './PaginatorBase';

export const JumpToPageInput = React.memo((inProps) => {
    const mergeProps = useMergeProps();
    const context = React.useContext(MantleContext);
    const props = JumpToPageInputBase.getProps(inProps, context);
    const ariaLabelValue = ariaLabel('jumpToPageInputLabel');
    const inputRef = React.useRef(null);

    const onChange = (event) => {
        if (props.onChange) {
            props.onChange(props.rows * (event.value - 1), props.rows);
        }
    };

    const value = props.totalPages > 0 ? props.page + 1 : 0;

    const onBlur = () => {
        const input = inputRef.current?.getInput();

        if (input) {
            // The input can contain an intermediate number the controlled paginator rejected.
            input.value = inputRef.current.getFormatter().format(value);
            input.setAttribute('aria-valuenow', value);
        }
    };

    const element = (
        <InputNumber
            ref={inputRef}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            className="p-paginator-page-input"
            disabled={props.disabled}
            pt={props.ptm('JTPInput')}
            unstyled={props.unstyled}
            __parentMetadata={{ parent: props.metaData }}
            aria-label={ariaLabelValue}
        />
    );

    if (props.template) {
        const defaultOptions = {
            value,
            onChange: onChange,
            disabled: props.disabled,
            className: classNames('p-paginator-page-input'),
            'aria-label': ariaLabelValue,
            element,
            props
        };

        return ObjectUtils.getJSXElement(props.template, defaultOptions);
    }

    return element;
});

JumpToPageInput.displayName = 'JumpToPageInput';
