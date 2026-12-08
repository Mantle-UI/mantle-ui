import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { Rating } from './Rating';

function ControlledRating({ cancel = true, ...props }) {
    const [value, setValue] = useState(2);

    return (
        <Rating
            {...props}
            cancel={cancel}
            stars={4}
            value={value}
            onChange={(event) => {
                setValue(event.value);
                props.onChange?.(event);
            }}
        />
    );
}

describe('Rating selection navigation', () => {
    it('labels each star and focuses its wrapped destination without extra callbacks', () => {
        const onChange = jest.fn();

        render(<ControlledRating cancel={false} aria-label="Score" onChange={onChange} />);
        const group = screen.getByRole('radiogroup', { name: 'Score' });
        const items = within(group).getAllByRole('radio');

        expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1, -1]);
        act(() => items[1].focus());
        fireEvent.keyDown(items[1], { key: 'ArrowUp' });
        fireEvent.keyDown(items[0], { key: 'ArrowUp' });
        expect(items[3]).toHaveFocus();
        expect(within(group).getByRole('radio', { name: '4 stars', checked: true })).toBe(items[3]);
        expect(onChange.mock.calls.map(([event]) => event.value)).toEqual([1, 4]);
    });

    it('keeps one rendered tab stop for fractional and invalid controlled values', () => {
        const { rerender } = render(<Rating aria-label="Score" cancel={false} stars={4} value={2.5} />);
        const group = screen.getByRole('radiogroup', { name: 'Score' });
        const items = within(group).getAllByRole('radio');

        expect(items.map((item) => item.tabIndex)).toEqual([-1, 0, -1, -1]);
        expect(group.querySelectorAll('.p-rating-item-active')).toHaveLength(2);
        expect(within(group).queryByRole('radio', { checked: true })).not.toBeInTheDocument();

        rerender(<Rating aria-label="Score" cancel={false} stars={4} value={5} />);
        expect(items.map((item) => item.tabIndex)).toEqual([0, -1, -1, -1]);
        expect(within(group).queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    });

    it('clears with Space and returns focus to the first star', () => {
        const onChange = jest.fn();

        render(<ControlledRating aria-label="Score" onChange={onChange} />);
        const group = screen.getByRole('radiogroup', { name: 'Score' });
        const clear = screen.getByRole('button', { name: 'Clear' });

        expect(group.contains(clear)).toBe(false);
        act(() => clear.focus());
        fireEvent.keyDown(clear, { key: ' ' });
        expect(within(group).queryByRole('radio', { checked: true })).not.toBeInTheDocument();
        expect(within(group).getByRole('radio', { name: '1 star' })).toHaveFocus();
        expect(onChange.mock.calls.map(([event]) => event.value)).toEqual([null]);
    });

    it('does not replace a class-name icon between pointer down and click and respects its props', () => {
        const onChange = jest.fn();

        render(
            <ControlledRating
                aria-label="Score"
                onIcon="chosen"
                offIcon="unchosen"
                cancelIcon="cancel"
                onIconProps={{ 'data-icon': 'on' }}
                offIconProps={{ 'data-icon': 'off' }}
                cancelIconProps={{ 'data-icon': 'clear' }}
                pt={{ item: ({ context }) => ({ 'data-active': context.active }) }}
                onChange={onChange}
            />
        );

        const first = screen.getByRole('radio', { name: '1 star' });
        const third = screen.getByRole('radio', { name: '3 stars' });
        const icon = third.querySelector('.unchosen');

        expect(first).toHaveAttribute('data-active', 'true');
        expect(third).toHaveAttribute('data-active', 'false');
        expect(first.querySelector('.chosen')).toHaveAttribute('data-icon', 'on');
        expect(icon).toHaveAttribute('data-icon', 'off');
        expect(screen.getByRole('button', { name: 'Clear' }).querySelector('.cancel')).toHaveAttribute('data-icon', 'clear');

        fireEvent.pointerDown(icon);
        act(() => third.focus());
        expect(third.querySelector('.unchosen')).toBe(icon);
        fireEvent.click(icon);
        expect(onChange.mock.calls.map(([event]) => event.value)).toEqual([3]);
    });
});
