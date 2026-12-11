import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Dock } from './Dock';

it('honours horizontal RTL keyboard reading order and skips disabled and hidden items', () => {
    const onCommand = jest.fn();

    render(
        <div style={{ direction: 'rtl' }}>
            <Dock model={[{ label: 'First' }, { label: 'Disabled', disabled: true }, { label: 'Hidden', visible: false }, { label: 'Last', command: onCommand }]} aria-label="Actions" />
        </div>
    );

    const menu = screen.getByRole('menu');
    const first = screen.getByRole('menuitem', { name: 'First' });
    const last = screen.getByRole('menuitem', { name: 'Last' });

    menu.style.direction = 'rtl';
    fireEvent.focus(menu);
    expect(menu).toHaveAttribute('aria-activedescendant', first.id);

    fireEvent.keyDown(menu, { code: 'ArrowLeft', key: 'ArrowLeft' });
    expect(menu).toHaveAttribute('aria-activedescendant', last.id);

    fireEvent.keyDown(menu, { code: 'Enter', key: 'Enter' });
    expect(onCommand).toHaveBeenCalledTimes(1);
});
