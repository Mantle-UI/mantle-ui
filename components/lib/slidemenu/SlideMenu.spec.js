import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { SlideMenu } from './SlideMenu';

it('passes keyboard focus into the new page and restores the original action on Back', () => {
    render(
        <SlideMenu
            id="settings"
            model={[
                {
                    label: 'Settings',
                    items: [{ label: 'Disabled', disabled: true }, { label: 'Profile' }, { label: 'Security' }]
                },
                { label: 'Help' }
            ]}
        />
    );

    const settings = screen.getByRole('link', { name: 'Settings' });

    settings.focus();
    fireEvent.keyDown(settings, { key: 'ArrowRight' });

    const profile = screen.getByRole('link', { name: 'Profile' });

    expect(profile).toHaveFocus();
    expect(settings.tabIndex).toBe(-1);

    fireEvent.keyDown(profile, { key: 'End' });

    const security = screen.getByRole('link', { name: 'Security' });

    expect(security).toHaveFocus();
    fireEvent.keyDown(security, { key: 'ArrowLeft' });
    expect(settings).toHaveFocus();
});
