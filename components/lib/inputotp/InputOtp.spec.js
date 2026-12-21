import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { InputOtp } from './InputOtp';

describe('InputOtp paste', () => {
    it('does not emit characters beyond the configured input length', () => {
        const onChange = jest.fn();

        render(<InputOtp integerOnly length={4} onChange={onChange} />);

        const inputs = screen.getAllByRole('textbox');

        fireEvent.paste(inputs[0], { clipboardData: { getData: () => '876543' } });

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toBe('8765');
        expect(inputs.map((input) => input.value)).toEqual(['8', '7', '6', '5']);
    });
});

describe('InputOtp keyboard and read-only state', () => {
    it('deletes the targeted digit without requiring DOM ids', () => {
        const onChange = jest.fn();

        render(<InputOtp value="7896" onChange={onChange} />);
        const inputs = screen.getAllByRole('textbox');

        fireEvent.keyDown(inputs[2], { key: 'Delete', code: 'Delete' });
        expect(onChange.mock.calls[0][0].value).toBe('786');
        expect(inputs.map((input) => input.value)).toEqual(['7', '8', '6', '']);
        expect(inputs[3]).toHaveFocus();
    });

    it.each([{ readOnly: true }, { readonly: true }])('enforces input read-only for %o', (props) => {
        const onChange = jest.fn();

        render(<InputOtp value="1234" onChange={onChange} {...props} />);
        const inputs = screen.getAllByRole('textbox');

        expect(inputs.every((input) => input.readOnly)).toBe(true);
        fireEvent.paste(inputs[0], { clipboardData: { getData: () => '9876' } });
        fireEvent.keyDown(inputs[1], { key: 'Delete', code: 'Delete' });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('gives canonical readOnly priority if both spellings are present', () => {
        render(<InputOtp readOnly={false} readonly value="1234" />);
        expect(screen.getAllByRole('textbox').every((input) => !input.readOnly)).toBe(true);
    });
});
