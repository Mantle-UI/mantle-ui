import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MantleProvider } from '../api/Api';
import { PanelMenu } from './PanelMenu';

const model = [
    {
        key: 'root',
        label: 'Options',
        expanded: true,
        items: [
            { key: 'child', label: 'Child group', expanded: true, items: [{ key: 'child-leaf', label: 'Child action' }] },
            { key: 'root-leaf', label: 'Root action' }
        ]
    }
];

it('mounts initially expanded nested groups without sending a close event', () => {
    const onClose = jest.fn();

    render(
        <MantleProvider value={{ cssTransition: false }}>
            <PanelMenu id="example" model={model} onClose={onClose} />
        </MantleProvider>
    );

    const tree = screen.getByRole('tree');
    const group = within(tree).getByRole('treeitem', { name: 'Child group' });

    expect(screen.getByRole('button', { name: 'Options' })).toHaveAttribute('aria-expanded', 'true');
    expect(group).toHaveAttribute('aria-expanded', 'true');
    expect(within(tree).getByRole('treeitem', { name: 'Child action' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
});

it('uses controlled expansion keys for both nested content and its keyboard affordance', () => {
    const onExpandedKeysChange = jest.fn();

    render(
        <MantleProvider value={{ cssTransition: false }}>
            <PanelMenu id="controlled" model={model} expandedKeys={{ root: true }} onExpandedKeysChange={onExpandedKeysChange} />
        </MantleProvider>
    );

    const tree = screen.getByRole('tree');
    const group = within(tree).getByRole('treeitem', { name: 'Child group' });

    expect(group).toHaveAttribute('aria-expanded', 'false');
    fireEvent.focus(tree);
    fireEvent.keyDown(tree, { code: 'ArrowRight', key: 'ArrowRight' });
    expect(onExpandedKeysChange).toHaveBeenCalledWith({ root: true, child: true });
    expect(group).toHaveAttribute('aria-expanded', 'false');
});
