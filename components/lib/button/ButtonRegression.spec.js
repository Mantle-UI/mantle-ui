import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Button } from './Button';

describe('Button loading and disabled tooltip', () => {
    it('merges loading props into the custom icon', () => {
        render(<Button label="Save" loading loadingIcon={(options) => <span {...options.iconProps}>Waiting</span>} pt={{ loadingIcon: { 'data-loading-icon': 'custom' } }} />);

        expect(screen.getByText('Waiting')).toHaveAttribute('data-loading-icon', 'custom');
        expect(screen.getByText('Waiting')).toHaveClass('p-button-loading-icon');
        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    it('uses a React-owned target and keeps native refs after toggling the tooltip', async () => {
        const ref = createRef();
        const rootRef = createRef();
        const pt = { root: { ref: rootRef } };
        const { rerender } = render(<Button label="Save" ref={ref} pt={pt} disabled tooltip="Not available" tooltipOptions={{ showOnDisabled: true }} />);
        const button = screen.getByRole('button', { name: 'Save' });
        const wrapper = button.parentElement;

        expect(wrapper).toHaveClass('p-tooltip-target-wrapper');
        expect(ref.current).toBe(button);
        expect(rootRef.current).toBe(button);
        fireEvent.mouseEnter(wrapper);
        expect(await screen.findByText('Not available')).toBeVisible();

        rerender(<Button label="Save" ref={ref} pt={pt} tooltip="Available" tooltipOptions={{ showOnDisabled: true }} />);
        expect(screen.getByRole('button', { name: 'Save' })).toBe(button);
        expect(button).toBeEnabled();

        rerender(<Button label="Save" ref={ref} pt={pt} />);
        const plain = screen.getByRole('button', { name: 'Save' });

        expect(plain.parentElement).not.toHaveClass('p-tooltip-target-wrapper');
        expect(ref.current).toBe(plain);
        expect(rootRef.current).toBe(plain);
    });
});
