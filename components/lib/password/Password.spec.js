import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Password } from './Password';

describe('Password visibility while disabled', () => {
    it('does not expose the reveal control or allow the imperative toggle while disabled', () => {
        const ref = React.createRef();

        const { container } = render(<Password disabled ref={ref} toggleMask value="test-only" />);
        const input = () => container.querySelector('input');

        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
        act(() => ref.current.toggleMask());
        expect(input().type).toBe('password');
    });

    it('remasks a revealed controlled value across disable and re-enable', () => {
        const props = { value: 'test-only', toggleMask: true, feedback: false };
        const { container, rerender } = render(<Password {...props} />);
        const input = () => container.querySelector('input');

        fireEvent.keyDown(screen.getByRole('switch'), { key: 'Enter' });
        expect(input().type).toBe('text');
        rerender(<Password {...props} disabled />);
        expect(input().type).toBe('password');
        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
        rerender(<Password {...props} />);
        expect(input().type).toBe('password');
        fireEvent.click(screen.getByRole('switch'));
        expect(input().type).toBe('text');
    });
});
