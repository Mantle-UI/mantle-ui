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
