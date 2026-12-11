import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import React from 'react';
import { Tree } from './Tree';

const value = [
    { key: 'p', label: 'Parent', children: [{ key: 'c', label: 'Child' }] },
    { key: 's', label: 'Sibling' }
];

describe('Tree keyboard direction', () => {
    it.each([
        ['ltr', 'ArrowRight', 'ArrowLeft'],
        ['rtl', 'ArrowLeft', 'ArrowRight']
    ])('expands, returns to parent and collapses with %s navigation', (direction, expand, collapse) => {
        render(<Tree value={value} pt={{ node: { style: { direction } } }} />);
        const parent = screen.getByRole('treeitem', { name: 'Parent' });

        fireEvent.keyDown(parent, { code: expand, key: expand });
        expect(parent).toHaveAttribute('aria-expanded', 'true');
        const child = screen.getByRole('treeitem', { name: 'Child' });

        expect(child).toHaveFocus();
        fireEvent.keyDown(child, { code: collapse, key: collapse });
        expect(parent).toHaveFocus();
        fireEvent.keyDown(parent, { code: collapse, key: collapse });
        expect(parent).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('treeitem', { name: 'Child' })).not.toBeInTheDocument();
    });

    it('does not navigate on arrows pressed in a custom editable node', () => {
        render(<Tree value={value} nodeTemplate={(node) => <input aria-label={node.label} defaultValue={node.label} />} />);
        const parent = screen.getByRole('treeitem', { name: 'Parent' });

        fireEvent.keyDown(within(parent).getByRole('textbox', { name: 'Parent' }), { code: 'ArrowRight', key: 'ArrowRight' });
        expect(parent).toHaveAttribute('aria-expanded', 'false');
    });
});
