import * as React from 'react';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Button } from '../button/Button';
import { StyleClass } from './StyleClass';

const ToggleExample = () => {
    const trigger = React.useRef(null);

    return (
        <React.StrictMode>
            <StyleClass nodeRef={trigger} selector="@next" toggleClassName="first second" />
            <Button ref={trigger} label="Toggle" />
            <div data-testid="target" />
        </React.StrictMode>
    );
};

const OutsideExample = ({ animated = false }) => {
    const trigger = React.useRef(null);

    return (
        <>
            <style>{'.hidden { display:none } .opening { animation: enter-test 10s } .child-motion { animation: child-test 1s }'}</style>
            <StyleClass
                nodeRef={trigger}
                selector="#target"
                enterFromClassName="hidden"
                enterActiveClassName={animated ? 'opening' : 'no-animation'}
                enterToClassName="opened"
                leaveFromClassName="opened"
                leaveActiveClassName="no-animation"
                leaveToClassName="hidden"
                hideOnOutsideClick
            >
                <button ref={trigger}>Open</button>
            </StyleClass>
            <div id="target" data-testid="target" className="hidden">
                <button className="child-motion">Inside</button>
            </div>
            <button>Outside</button>
        </>
    );
};

describe('StyleClass lifecycle', () => {
    it('uses the DOM element behind the documented Mantle Button ref without duplicate binding', async () => {
        render(<ToggleExample />);
        await act(async () => {});
        const target = screen.getByTestId('target');

        fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
        expect(target).toHaveClass('first second', { exact: true });
        fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
        expect(target.matches('[class=""]')).toBe(true);
    });

    it('settles when no CSS animation exists and dismisses a static panel only for an outside click', () => {
        render(<OutsideExample />);
        const target = screen.getByTestId('target');

        fireEvent.click(screen.getByRole('button', { name: 'Open' }));
        expect(target).toHaveClass('opened', { exact: true });
        fireEvent.click(screen.getByRole('button', { name: 'Inside' }));
        expect(target).toHaveClass('opened', { exact: true });
        fireEvent.click(screen.getByRole('button', { name: 'Outside' }));
        expect(target).toHaveClass('hidden', { exact: true });
    });

    it('ignores a child animation event and cleans up its own pending motion on unmount', () => {
        const view = render(<OutsideExample animated />);
        const target = screen.getByTestId('target');
        const getStyle = window.getComputedStyle;
        const spy = jest.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
            if (element === target && element.classList.contains('opening')) {
                return { display: 'block', animationName: 'enter-test', animationDuration: '10s', animationDelay: '0s', animationIterationCount: '1' };
            }

            return getStyle(element);
        });

        fireEvent.click(screen.getByRole('button', { name: 'Open' }));
        expect(target).toHaveClass('opening', { exact: true });
        const nestedEvent = new Event('animationend', { bubbles: true });

        Object.defineProperty(nestedEvent, 'animationName', { value: 'enter-test' });
        fireEvent(screen.getByRole('button', { name: 'Inside' }), nestedEvent);
        expect(target).toHaveClass('opening', { exact: true });
        view.unmount();
        expect(target).toHaveClass('opened', { exact: true });
        spy.mockRestore();
    });
});
