import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { OrderList } from './OrderList';

const alpha = { id: 'alpha', label: 'Alpha', visible: 'show' };
const hidden = { id: 'hidden', label: 'Duplicate', visible: 'hide' };
const beta = { id: 'beta', label: 'Duplicate', visible: 'show' };
const gamma = { id: 'gamma', label: 'Gamma', visible: 'show' };
const hiddenLast = { id: 'last-hidden', label: 'Other hidden', visible: 'hide' };
const items = [alpha, hidden, beta, gamma, hiddenLast];

function renderList(onChange, props = {}) {
    return render(<OrderList value={items} dataKey="id" itemTemplate={(item) => item.label} onChange={onChange} dragdrop filter filterBy="visible" filterPlaceholder="Filter items" {...props} />);
}

describe('OrderList filtered reorder', () => {
    it('reorders only visible slots with keyboard selection, emitting the full list', () => {
        const onChange = jest.fn();

        renderList(onChange);
        fireEvent.change(screen.getByPlaceholderText('Filter items'), { target: { value: 'show' } });
        const list = screen.getByRole('listbox');

        fireEvent.focus(list);
        fireEvent.keyDown(list, { code: 'Home', key: 'Home' });
        fireEvent.keyDown(list, { code: 'ArrowDown', key: 'ArrowDown' });
        fireEvent.keyDown(list, { code: 'Space', key: ' ' });
        fireEvent.click(screen.getByRole('button', { name: /move up/i }));

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toEqual([beta, hidden, alpha, gamma, hiddenLast]);
    });

    it('emits all rows after filtered drag, preserves hidden order and slots, and keeps duplicate labels distinct', () => {
        const onChange = jest.fn();
        const { container } = renderList(onChange);

        fireEvent.change(screen.getByPlaceholderText('Filter items'), { target: { value: 'show' } });
        const target = container.querySelectorAll('.p-orderlist-droppoint')[3];

        fireEvent.dragStart(screen.getByRole('option', { name: 'Alpha' }), { dataTransfer: { setData: jest.fn() } });
        fireEvent.dragOver(target);
        fireEvent.drop(target);

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toEqual([beta, hidden, gamma, alpha, hiddenLast]);
    });

    it('keeps unfiltered drag ordering on the complete list', () => {
        const onChange = jest.fn();
        const { container } = renderList(onChange);
        const target = container.querySelectorAll('.p-orderlist-droppoint')[5];

        fireEvent.dragStart(screen.getByRole('option', { name: 'Alpha' }), { dataTransfer: { setData: jest.fn() } });
        fireEvent.dragOver(target);
        fireEvent.drop(target);

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].value).toEqual([hidden, beta, gamma, hiddenLast, alpha]);
    });
});
