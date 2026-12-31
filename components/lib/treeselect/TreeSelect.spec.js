import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantleProvider } from '../api/Api';
import { TreeSelect } from './TreeSelect';

const options = [{ key: 'one', label: 'Choice' }];

function setup() {
    const onShow = jest.fn();
    const onFirstFocus = jest.fn();
    const user = userEvent.setup();

    render(
        <MantleProvider value={{ cssTransition: false }}>
            <TreeSelect ariaLabel="First tree" placeholder="Pick first" options={options} onShow={onShow} onFocus={onFirstFocus} />
            <TreeSelect ariaLabel="Second tree" placeholder="Pick second" options={options} />
            <input aria-label="Outside input" />
        </MantleProvider>
    );

    const first = screen.getByRole('listbox', { name: 'First tree' });
    const second = screen.getByRole('listbox', { name: 'Second tree' });

    const openFirst = async () => {
        await user.click(screen.getByText('Pick first'));
        await waitFor(() => expect(onShow).toHaveBeenCalledTimes(1));
        expect(first).toHaveAttribute('aria-expanded', 'true');
    };

    return { first, second, user, openFirst, onFirstFocus };
}

describe('TreeSelect focus when closing the overlay', () => {
    beforeEach(() => {
        // JSDOM doesn't compute layout; prevent measuring visible overlays as hidden.
        jest.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockReturnValue(document.body);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('clicking another TreeSelect keeps focus on the newly opened control', async () => {
        const { first, second, user, openFirst, onFirstFocus } = setup();

        await openFirst();
        onFirstFocus.mockClear();
        await user.click(screen.getByText('Pick second'));

        await waitFor(() => expect(first).toHaveAttribute('aria-expanded', 'false'));
        expect(second).toHaveAttribute('aria-expanded', 'true');
        const secondTree = document.getElementById(second.getAttribute('aria-controls'));

        expect(secondTree).toContainElement(document.activeElement);
        expect(onFirstFocus).not.toHaveBeenCalled();
    });

    test('clicking an outside input allows typing without focus returning to the TreeSelect', async () => {
        const { first, user, openFirst } = setup();

        await openFirst();
        const outside = screen.getByRole('textbox', { name: 'Outside input' });

        await user.click(outside);
        await waitFor(() => expect(first).toHaveAttribute('aria-expanded', 'false'));
        expect(outside).toHaveFocus();

        await user.keyboard('kept');
        expect(outside).toHaveValue('kept');
    });

    test('Escape from the overlay restores focus to its own trigger', async () => {
        const { first, user, openFirst } = setup();

        await openFirst();
        const close = screen.getByRole('button', { name: /close/i });

        close.focus();
        await user.keyboard('{Escape}');

        await waitFor(() => expect(first).toHaveAttribute('aria-expanded', 'false'));
        expect(first).toHaveFocus();
    });

    test('using the overlay close button restores focus to its own trigger', async () => {
        const { first, user, openFirst } = setup();

        await openFirst();
        await user.click(screen.getByRole('button', { name: /close/i }));

        await waitFor(() => expect(first).toHaveAttribute('aria-expanded', 'false'));
        expect(first).toHaveFocus();
    });
});
