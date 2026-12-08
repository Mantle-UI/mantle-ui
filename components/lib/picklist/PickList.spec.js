import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import React from 'react';
import { PickList } from './PickList';

jest.mock('../hooks/useMatchMedia', () => ({ useMatchMedia: () => false }));

const source = [{ id: 'alpha', label: 'Alpha' }];
const target = [{ id: 'beta', label: 'Beta' }];

describe('PickList listbox attributes', () => {
    it('applies each documented accessible name to the corresponding listbox, not the root', () => {
        const { container } = render(
            <PickList
                source={source}
                target={target}
                dataKey="id"
                itemTemplate={(item) => item.label}
                sourceListProps={{ 'aria-label': 'Source choices' }}
                targetHeader={<span id="target-header">Target choices</span>}
                targetListProps={{ 'aria-labelledby': 'target-header' }}
            />
        );

        expect(within(screen.getByRole('listbox', { name: 'Source choices' })).getByRole('option', { name: 'Alpha' })).toBeVisible();
        expect(within(screen.getByRole('listbox', { name: 'Target choices' })).getByRole('option', { name: 'Beta' })).toBeVisible();
        expect(container.firstElementChild).not.toHaveAttribute('sourcelistprops');
        expect(container.firstElementChild).not.toHaveAttribute('targetlistprops');
    });

    it('retains the internal role and keyboard handler, while composing the caller key handler', () => {
        const onKeyDown = jest.fn();
        const onChange = jest.fn();

        render(<PickList source={source} target={target} dataKey="id" itemTemplate={(item) => item.label} sourceListProps={{ 'aria-label': 'Source choices', role: 'presentation', onKeyDown }} onChange={onChange} />);
        const sourceListbox = screen.getByRole('listbox', { name: 'Source choices' });

        fireEvent.focus(sourceListbox);
        fireEvent.keyDown(sourceListbox, { code: 'Home', key: 'Home' });
        fireEvent.keyDown(sourceListbox, { code: 'Space', key: ' ' });
        expect(onKeyDown).toHaveBeenCalledTimes(2);
        expect(within(sourceListbox).getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
        fireEvent.click(screen.getByRole('button', { name: /^move to target$/i }));
        expect(onChange.mock.calls[0][0].target).toEqual([...target, ...source]);
    });
});

describe('PickList filtered transfers', () => {
    const choices = [
        { id: 'alpha', label: 'Alpha' },
        { id: 'bravo', label: 'Bravo' },
        { id: 'alpine', label: 'Alpine' }
    ];

    function renderFiltered(props) {
        const view = render(<PickList source={choices} target={target} dataKey="id" filter filterBy="label" sourceFilterPlaceholder="Filter source" itemTemplate={(item) => item.label} {...props} />);

        fireEvent.change(screen.getByPlaceholderText('Filter source'), { target: { value: 'Al' } });

        return view;
    }

    it('transfers exactly the visible controlled selection, ignoring hidden and stale keys', () => {
        const onChange = jest.fn();
        const onMoveToTarget = jest.fn();

        renderFiltered({ sourceSelection: [{ id: 'alpha' }, { id: 'bravo' }, { id: 'stale' }], onSourceSelectionChange: jest.fn(), onChange, onMoveToTarget });
        fireEvent.click(screen.getByRole('button', { name: /^move to target$/i }));

        expect(onMoveToTarget).toHaveBeenCalledWith(expect.objectContaining({ value: [choices[0]] }));
        expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ source: [choices[1], choices[2]], target: [...target, choices[0]] }));
    });

    it('reports the filtered subset for a move-all without removing hidden items', () => {
        const onChange = jest.fn();
        const onMoveAllToTarget = jest.fn();

        renderFiltered({ onChange, onMoveAllToTarget });
        fireEvent.click(screen.getByRole('button', { name: /^move all to target$/i }));

        expect(onMoveAllToTarget).toHaveBeenCalledWith(expect.objectContaining({ value: [choices[0], choices[2]] }));
        expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ source: [choices[1]], target: [...target, choices[0], choices[2]] }));
    });
});
