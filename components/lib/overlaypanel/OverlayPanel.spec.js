import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { MantleProvider } from '../api/Api';
import { OverlayPanel } from './OverlayPanel';

function Fixture({ dismissable = true, onHide }) {
    const panel = useRef(null);
    const [count, setCount] = useState(0);

    return (
        <MantleProvider value={{ cssTransition: false }}>
            <button type="button" onClick={(event) => panel.current.show(event)}>
                Open
            </button>
            <button type="button">Outside</button>
            <OverlayPanel pt={{ root: { 'data-testid': 'overlay-panel' } }} ref={panel} dismissable={dismissable} onHide={onHide}>
                <button type="button" onClick={() => setCount((value) => value + 1)}>
                    Inside {count}
                </button>
                {createPortal(<button type="button">Portaled child</button>, document.body)}
            </OverlayPanel>
        </MantleProvider>
    );
}

function openPanel(props) {
    render(<Fixture {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    act(() => jest.runOnlyPendingTimers());
}

describe('OverlayPanel outside dismissal', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    test('closes on the first outside click after interacting inside', () => {
        const onHide = jest.fn();

        openPanel({ onHide });
        fireEvent.click(screen.getByText('Inside 0'));
        expect(screen.getByText('Inside 1')).toBeInTheDocument();
        expect(onHide).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: 'Outside' }));

        expect(screen.queryByTestId('overlay-panel')).not.toBeInTheDocument();
        expect(onHide).toHaveBeenCalledTimes(1);
    });

    test('keeps the panel open for its portaled child and closes on the next outside click', () => {
        openPanel({});
        const dialog = screen.getByTestId('overlay-panel');
        const child = screen.getByRole('button', { name: 'Portaled child' });

        expect(dialog).not.toContainElement(child);
        fireEvent.click(child);
        expect(screen.getByTestId('overlay-panel')).toBe(dialog);

        fireEvent.click(screen.getByRole('button', { name: 'Outside' }));

        expect(screen.queryByTestId('overlay-panel')).not.toBeInTheDocument();
    });

    test('does not close when outside dismissal is disabled', () => {
        openPanel({ dismissable: false });
        fireEvent.click(screen.getByText('Inside 0'));
        fireEvent.click(screen.getByRole('button', { name: 'Outside' }));

        expect(screen.getByTestId('overlay-panel')).toBeInTheDocument();
    });
});
