import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { MantleProvider } from '../api/Api';
import { InputGroup, InputGroupAddon } from './InputGroup';

describe('InputGroup', () => {
    it('renders the legacy structure and leaves children in order', () => {
        render(
            <InputGroup role="group" aria-label="Amount" className="custom-group">
                <InputGroupAddon>$</InputGroupAddon>
                <input aria-label="Price" />
                <span className="p-inputgroup-addon">per item</span>
                <button type="button">Apply</button>
            </InputGroup>
        );

        const group = screen.getByRole('group', { name: 'Amount' });

        expect(group.tagName).toBe('DIV');
        expect(group).toHaveClass('p-inputgroup');
        expect(group).toHaveClass('custom-group');
        expect([...group.children].map((element) => element.tagName)).toEqual(['SPAN', 'INPUT', 'SPAN', 'BUTTON']);
        expect(group.children[0]).toHaveClass('p-inputgroup-addon');
        expect(group.children[2]).toBe(screen.getByText('per item'));
    });

    it('forwards DOM refs, attributes, events and provider or local passthrough', () => {
        const ref = React.createRef();
        const addonRef = jest.fn();
        const onClick = jest.fn();

        const { unmount } = render(
            <MantleProvider value={{ pt: { inputgroup: { root: { title: 'Provider' } }, inputgroupaddon: { root: { tabIndex: -1 } } } }}>
                <InputGroup ref={ref} id="price-group" pt={{ root: { 'aria-label': 'Cost' } }} onClick={onClick}>
                    <InputGroupAddon ref={addonRef} pt={{ root: { 'data-part': 'currency' } }}>
                        USD
                    </InputGroupAddon>
                </InputGroup>
            </MantleProvider>
        );

        const addon = screen.getByText('USD');

        expect(ref.current.id).toBe('price-group');
        expect(ref.current.title).toBe('Provider');
        expect(ref.current).toHaveAttribute('aria-label', 'Cost');
        expect(addonRef).toHaveBeenLastCalledWith(addon);
        expect(addon).toHaveAttribute('data-part', 'currency');
        expect(addon.tabIndex).toBe(-1);
        fireEvent.click(addon);
        expect(onClick).toHaveBeenCalledTimes(1);

        unmount();

        expect(ref.current).toBeNull();
        expect(addonRef.mock.lastCall[0]).toBeNull();
    });

    it('runs a React 19 callback ref cleanup on unmount', () => {
        const cleanup = jest.fn();
        const assign = jest.fn(() => cleanup);
        const { unmount } = render(<InputGroup ref={assign} role="group" />);

        expect(assign.mock.lastCall[0]).toBe(screen.getByRole('group'));
        unmount();
        expect(cleanup).toHaveBeenCalledTimes(1);
    });
    it('removes only the Mantle classes when unstyled', () => {
        render(
            <InputGroup unstyled className="app-group" data-testid="group">
                <InputGroupAddon unstyled className="app-addon">
                    EUR
                </InputGroupAddon>
            </InputGroup>
        );

        expect(screen.getByTestId('group')).toHaveClass('app-group', { exact: true });
        expect(screen.getByText('EUR')).toHaveClass('app-addon', { exact: true });
    });
});
