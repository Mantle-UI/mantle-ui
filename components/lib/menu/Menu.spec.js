import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';

import { MantleProvider } from '../api/Api';
import { DomHandler } from '../utils/Utils';
import { Menu } from './Menu';

const model = [
    { id: 'profile', label: 'Profile' },
    { id: 'messages', label: 'Messages', template: () => <button type="button">Open messages</button> }
];

function renderMenu(props) {
    render(
        <MantleProvider>
            <Menu model={model} {...props} />
            <button type="button">Outside menu</button>
        </MantleProvider>
    );

    return screen.getByRole('menu');
}

describe('Menu focus with item templates', () => {
    afterEach(() => jest.restoreAllMocks());

    test('clicking a template control reports focus and blur without activating the first row', async () => {
        const user = userEvent.setup();
        const onFocus = jest.fn();
        const onBlur = jest.fn();
        const menu = renderMenu({ onFocus, onBlur });
        const messages = screen.getByRole('button', { name: 'Open messages' });
        const outside = screen.getByRole('button', { name: 'Outside menu' });

        await user.click(messages);

        expect(messages).toHaveFocus();
        expect(onFocus).toHaveBeenCalledTimes(1);
        expect(onFocus).toHaveBeenCalledWith(expect.objectContaining({ target: messages }));
        expect(onBlur).not.toHaveBeenCalled();
        expect(menu).not.toHaveAttribute('aria-activedescendant');
        expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('data-p-focused', 'false');

        await user.click(outside);

        expect(outside).toHaveFocus();
        expect(onBlur).toHaveBeenCalledTimes(1);
        expect(onBlur).toHaveBeenCalledWith(expect.objectContaining({ target: messages, relatedTarget: outside }));
    });

    test('keeps list keyboard selection and releases it when a template control takes focus', () => {
        const onBlur = jest.fn();
        const menu = renderMenu({ onBlur });

        act(() => menu.focus());

        expect(menu).toHaveAttribute('aria-activedescendant', 'profile');

        fireEvent.keyDown(menu, { code: 'ArrowDown' });

        expect(menu).toHaveAttribute('aria-activedescendant', 'messages');

        act(() => screen.getByRole('button', { name: 'Open messages' }).focus());

        expect(menu).not.toHaveAttribute('aria-activedescendant');
        expect(onBlur).not.toHaveBeenCalled();
        expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('data-p-focused', 'false');
        expect(screen.getByRole('menuitem', { name: 'Messages' })).toHaveAttribute('data-p-focused', 'false');
    });

    test('popup keeps keyboard navigation and returns focus to its trigger on Escape', async () => {
        // jsdom has no layout boxes; provide dimensions without changing the focus code.
        jest.spyOn(DomHandler, 'getHiddenElementDimensions').mockReturnValue({ width: 100, height: 80 });

        const user = userEvent.setup();
        const ref = createRef();

        render(
            <MantleProvider>
                <button type="button" onClick={(event) => ref.current.toggle(event)}>
                    Open menu
                </button>
                <Menu ref={ref} model={model} popup />
            </MantleProvider>
        );

        const trigger = screen.getByRole('button', { name: 'Open menu' });

        await user.tab();
        expect(trigger).toHaveFocus();
        await user.keyboard('{Enter}');

        const menu = await screen.findByRole('menu');

        expect(menu).toHaveFocus();
        expect(menu).toHaveAttribute('aria-activedescendant', 'profile');

        await user.keyboard('{ArrowDown}');
        expect(menu).toHaveAttribute('aria-activedescendant', 'messages');
        await user.keyboard('{ArrowUp}');
        expect(menu).toHaveAttribute('aria-activedescendant', 'profile');

        await user.keyboard('{Escape}');
        expect(trigger).toHaveFocus();
        await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    });
});
