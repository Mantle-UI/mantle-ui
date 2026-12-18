import '@testing-library/jest-dom';
import * as React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dropdown } from '../dropdown/Dropdown';
import { Stepper } from '../stepper/Stepper';
import { StepperPanel } from '../stepperpanel/StepperPanel';
import { mantleTransitionClassNames } from '../utils/Utils';
import { CSSTransition } from './CSSTransition';

describe('CSS transition class namespace', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        cleanup();
        jest.useRealTimers();
    });

    it('applies and removes both class namespaces throughout real Dropdown transitions', () => {
        const dropdownRef = React.createRef();

        render(<Dropdown ref={dropdownRef} options={['One', 'Two']} />);

        act(() => dropdownRef.current.show());

        const panel = dropdownRef.current.getOverlay();

        expect(panel).not.toHaveClass('p-connected-overlay');

        for (const prefix of ['p', 'mantle']) {
            expect(panel).toHaveClass(prefix + '-connected-overlay-enter');
            expect(panel).toHaveClass(prefix + '-connected-overlay-enter-active');
        }

        act(() => jest.advanceTimersByTime(150));

        for (const prefix of ['p', 'mantle']) {
            expect(panel).not.toHaveClass(prefix + '-connected-overlay-enter');
            expect(panel).toHaveClass(prefix + '-connected-overlay-enter-done');
        }

        act(() => dropdownRef.current.hide());

        for (const prefix of ['p', 'mantle']) {
            expect(panel).not.toHaveClass(prefix + '-connected-overlay-enter-done');
            expect(panel).toHaveClass(prefix + '-connected-overlay-exit');
            expect(panel).toHaveClass(prefix + '-connected-overlay-exit-active');
        }

        act(() => jest.advanceTimersByTime(150));

        expect(panel.isConnected).toBe(false);
    });

    it('uses the dedicated toggleable transition prefix in a vertical Stepper', () => {
        const { container } = render(
            <Stepper orientation="vertical">
                <StepperPanel header="First">First content</StepperPanel>
                <StepperPanel header="Second">Second content</StepperPanel>
            </Stepper>
        );

        fireEvent.click(screen.getByRole('tab', { name: /Second/ }));

        const entering = container.querySelector('.mantle-stepper-panel-active .mantle-stepper-toggleable-content');

        for (const prefix of ['p', 'mantle']) {
            expect(entering).toHaveClass(prefix + '-toggleable-content-enter');
            expect(entering).toHaveClass(prefix + '-toggleable-content-enter-active');
            expect(entering).not.toHaveClass(prefix + '-stepper-content');
        }
    });

    it('preserves application transition strings and object class maps', () => {
        const nodeRef = React.createRef();
        const appClassMap = { enter: 'p-4 app-start', enterActive: 'app-active', enterDone: 'app-done' };

        expect(mantleTransitionClassNames('app-transition')).toBe('app-transition');
        expect(mantleTransitionClassNames('p-custom custom-other')).toBe('p-custom custom-other');
        expect(mantleTransitionClassNames(appClassMap)).toBe(appClassMap);

        const createElement = (visible) => (
            <CSSTransition nodeRef={nodeRef} classNames="p-connected-overlay mantle-connected-overlay" in={visible} timeout={100} options={{ classNames: appClassMap }}>
                <div ref={nodeRef} />
            </CSSTransition>
        );

        const { rerender } = render(createElement(false));

        rerender(createElement(true));

        expect(nodeRef.current).toHaveClass('p-4');
        expect(nodeRef.current).toHaveClass('app-start');
        expect(nodeRef.current).toHaveClass('app-active');
        expect(nodeRef.current).not.toHaveClass('mantle-4');
        expect(nodeRef.current).not.toHaveClass('mantle-connected-overlay-enter');
    });
});
