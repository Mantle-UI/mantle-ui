import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { MantleProvider } from '../api/Api';
import { Menu } from './Menu';

function renderMenu() {
    const model = [
        { id: 'profile', label: 'Profile' },
        { id: 'messages', label: 'Messages', template: () => <button type="button">Open messages</button> }
    ];

    render(
        <MantleProvider>
            <Menu model={model} />
        </MantleProvider>
    );

    return screen.getByRole('menu');
}

describe('Menu focus with item templates', () => {
    test('does not activate the first row when focus enters a template control', () => {
        const menu = renderMenu();
        const messages = screen.getByRole('button', { name: 'Open messages' });

        act(() => messages.focus());

        expect(messages).toHaveFocus();
        expect(menu).not.toHaveAttribute('aria-activedescendant');
        expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('data-p-focused', 'false');
    });

    test('keeps list keyboard selection and releases it when a template control takes focus', () => {
        const menu = renderMenu();

        act(() => menu.focus());

        expect(menu).toHaveAttribute('aria-activedescendant', 'profile');

        fireEvent.keyDown(menu, { code: 'ArrowDown' });

        expect(menu).toHaveAttribute('aria-activedescendant', 'messages');

        act(() => screen.getByRole('button', { name: 'Open messages' }).focus());

        expect(menu).not.toHaveAttribute('aria-activedescendant');
        expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('data-p-focused', 'false');
        expect(screen.getByRole('menuitem', { name: 'Messages' })).toHaveAttribute('data-p-focused', 'false');
    });
});
