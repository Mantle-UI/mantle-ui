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
