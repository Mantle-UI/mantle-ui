import * as React from 'react';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MantleProvider } from '../api/Api';
import { Dropdown } from './Dropdown';

describe('Dropdown popup accessibility', () => {
    it('associates each trigger with its own rendered list and active option', async () => {
        const first = React.createRef();
        const second = React.createRef();

        render(
            <MantleProvider value={{ cssTransition: false }}>
                <Dropdown ref={first} options={['First choice']} value="First choice" aria-label="First dropdown" />
                <Dropdown ref={second} options={['Second choice']} value="Second choice" aria-label="Second dropdown" />
            </MantleProvider>
        );

        const firstTrigger = screen.getByRole('combobox', { name: 'First dropdown' });
        const secondTrigger = screen.getByRole('combobox', { name: 'Second dropdown' });

        expect(firstTrigger).not.toHaveAttribute('aria-controls');
        act(() => {
            first.current.show();
            second.current.show();
        });

        await waitFor(() => {
            const firstList = document.getElementById(firstTrigger.getAttribute('aria-controls'));
            const secondList = document.getElementById(secondTrigger.getAttribute('aria-controls'));

            expect(firstList).toHaveAttribute('role', 'listbox');
            expect(secondList).toHaveAttribute('role', 'listbox');
            expect(firstList).not.toBe(secondList);
            expect(within(firstList).getByRole('option', { hidden: true })).not.toHaveAttribute('id', within(secondList).getByRole('option', { hidden: true }).id);
            expect(document.getElementById(firstTrigger.getAttribute('aria-activedescendant'))).toBe(within(firstList).getByRole('option', { hidden: true }));
            expect(document.getElementById(secondTrigger.getAttribute('aria-activedescendant'))).toBe(within(secondList).getByRole('option', { hidden: true }));
        });

        act(() => first.current.hide());
        expect(firstTrigger).not.toHaveAttribute('aria-controls');
        expect(firstTrigger).not.toHaveAttribute('aria-activedescendant');
    });

    it('hides an expanded popup on Alt+ArrowUp without stale state', async () => {
        const dropdown = React.createRef();

        render(
            <MantleProvider value={{ cssTransition: false }}>
                <Dropdown ref={dropdown} options={['One']} />
            </MantleProvider>
        );

        act(() => dropdown.current.show());
        const input = screen.getByRole('combobox');

        fireEvent.keyDown(input, { code: 'ArrowUp', key: 'ArrowUp', altKey: true });
        await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'));
    });
});
