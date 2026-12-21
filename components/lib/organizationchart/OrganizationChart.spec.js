import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { MantleProvider } from '../api/Api';
import { Aura } from '../themes/Aura';
import '../themes/Theme';
import { OrganizationChart } from './OrganizationChart';

describe('OrganizationChart empty and initially collapsed nodes', () => {
    it('renders an empty wrapper and can receive data later', () => {
        const { rerender } = render(<OrganizationChart value={[]} data-testid="chart" />);

        expect(screen.getByTestId('chart')).toBeEmptyDOMElement();
        rerender(<OrganizationChart value={[{ label: 'Fleet office' }]} data-testid="chart" />);
        expect(screen.getByText('Fleet office')).toBeVisible();
    });

    it('expands an explicit collapsed node by keyboard and can collapse again', () => {
        render(<OrganizationChart value={[{ label: 'Fleet office', expanded: false, children: [{ label: 'Field technician' }] }]} />);

        const child = screen.getByText('Field technician');
        const toggle = screen.getByRole('link');

        expect(child).not.toBeVisible();
        fireEvent.keyDown(toggle, { key: 'Enter', code: 'Enter' });
        expect(child).toBeVisible();
        fireEvent.keyDown(toggle, { key: ' ', code: 'Space' });
        expect(child).not.toBeVisible();
    });

    it('generates the instance declarations for the documented organizationchart tokens', () => {
        render(
            <MantleProvider value={{ theme: { preset: Aura } }}>
                <OrganizationChart value={[{ label: 'Fleet office' }]} data-testid="chart" dt={{ node: { background: '#112233' } }} />
            </MantleProvider>
        );

        const instance = screen.getByTestId('chart').getAttribute('data-mantle-theme-instance');
        const style = document.querySelector(`style[data-mantle-theme-local="${instance}"]`);

        expect(style).toHaveTextContent(/\-\-mantle\-organizationchart\-node\-background: #112233/);
    });
});
