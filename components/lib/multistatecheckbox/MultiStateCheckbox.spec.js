import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { MultiStateCheckbox } from './MultiStateCheckbox';

const options = ['review', 'approve', 'reject'];

describe('MultiStateCheckbox protected and writable controls', () => {
    it('does not change with pointer or Space when read only', () => {
        const onChange = jest.fn();

        render(<MultiStateCheckbox aria-label="Status" value="review" options={options} readOnly onChange={onChange} />);
        const input = screen.getByRole('checkbox', { name: 'Status' });

        expect(input).toHaveAttribute('readonly');
        fireEvent.click(input);
        fireEvent.keyDown(input, { key: ' ', code: 'Space', keyCode: 32 });
        expect(onChange).not.toHaveBeenCalled();
    });

    it('accepts one change from Space and one from a pointer on a writable native input', () => {
        const onChange = jest.fn();

        render(<MultiStateCheckbox aria-label="Status" value="review" options={options} onChange={onChange} />);
        const input = screen.getByRole('checkbox', { name: 'Status' });

        fireEvent.keyDown(input, { key: ' ', code: 'Space', keyCode: 32 });
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toBe('approve');
        onChange.mockClear();
        fireEvent.click(input);
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toBe('approve');
    });
});
