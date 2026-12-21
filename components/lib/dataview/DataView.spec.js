import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import React from 'react';
import { DataViewLayoutOptions } from './DataView';

function ControlledLayout() {
    const [layout, setLayout] = React.useState('list');

    return <DataViewLayoutOptions layout={layout} onChange={(event) => setLayout(event.value)} />;
}

describe('DataViewLayoutOptions accessibility', () => {
    it('labels both choices and reflects the controlled pressed state', () => {
        render(<ControlledLayout />);

        const group = screen.getByRole('group');
        const list = within(group).getByRole('button', { name: 'List View' });
        const grid = within(group).getByRole('button', { name: 'Grid View' });

        expect(list).toHaveAttribute('aria-pressed', 'true');
        expect(grid).toHaveAttribute('aria-pressed', 'false');
        fireEvent.click(grid);
        expect(list).toHaveAttribute('aria-pressed', 'false');
        expect(grid).toHaveAttribute('aria-pressed', 'true');
    });
});
