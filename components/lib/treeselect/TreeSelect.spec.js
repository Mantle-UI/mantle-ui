import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { TreeSelect } from './TreeSelect';

const options = [
    { key: 'p', label: 'Parent', children: [{ key: 'c', label: 'Child' }] },
    { key: 's', label: 'Sibling' }
];

describe('TreeSelect overlay focus', () => {
    it('does not steal focus on a pointer open when filter autofocus is disabled', async () => {
        render(<TreeSelect ariaLabel="Choose a node" style={{ direction: 'rtl' }} options={options} filter filterPlaceholder="Filter nodes" filterInputAutoFocus={false} transitionOptions={{ disabled: true }} />);
        const input = screen.getByRole('listbox', { name: 'Choose a node' });

        fireEvent.click(input);
        await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'true'));
        const filter = screen.getByPlaceholderText('Filter nodes');

        expect(input).toHaveFocus();
        expect(filter.closest('[dir]')).toHaveAttribute('dir', 'rtl');
        fireEvent.change(filter, { target: { value: 'Child' } });
        fireEvent.keyDown(filter, { key: 'Escape' });
        await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'));
        fireEvent.click(input);
        await waitFor(() => expect(screen.getByPlaceholderText('Filter nodes')).toHaveValue('Child'));
        expect(input).toHaveFocus();
    });
});
