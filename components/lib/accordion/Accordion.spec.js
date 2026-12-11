import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { MantleProvider } from '../api/Api';
import { Accordion, AccordionTab } from './Accordion';

test('AccordionTab can suppress only its own built-in styling', async () => {
    render(
        <MantleProvider value={{ cssTransition: false }}>
            <Accordion id="mixed-accordion" activeIndex={0}>
                <AccordionTab header="Unstyled tab" unstyled headerClassName="consumer-heading" contentClassName="consumer-panel" pt={{ root: { 'data-testid': 'unstyled-tab' }, headerAction: { className: 'consumer-action' } }}>
                    <Accordion id="nested-accordion" activeIndex={0}>
                        <AccordionTab header="Styled nested heading">Nested details</AccordionTab>
                    </Accordion>
                </AccordionTab>
                <AccordionTab header="Styled sibling">Sibling details</AccordionTab>
            </Accordion>
        </MantleProvider>
    );

    const wrapper = screen.getByTestId('unstyled-tab');
    const header = screen.getByRole('button', { name: 'Unstyled tab' });
    const nested = screen.getByRole('button', { name: 'Styled nested heading' });
    const sibling = screen.getByRole('button', { name: 'Styled sibling' });
    const panel = document.getElementById(header.getAttribute('aria-controls'));

    expect(document.getElementById('mixed-accordion')).toHaveClass('p-accordion');
    expect(wrapper).not.toHaveClass('p-accordion-tab', 'p-accordion-tab-active');
    expect(wrapper).not.toHaveAttribute('unstyled');
    expect(header).toHaveClass('consumer-action');
    expect(header).not.toHaveClass('p-accordion-header-link');
    expect(header.parentElement).toHaveClass('consumer-heading');
    expect(header.parentElement).not.toHaveClass('p-accordion-header', 'p-highlight');
    expect(panel).toHaveClass('consumer-panel');
    expect(panel).not.toHaveClass('p-toggleable-content');
    expect(panel.firstElementChild).not.toHaveClass('p-accordion-content');
    expect(panel).toHaveAttribute('aria-labelledby', header.getAttribute('id'));
    expect(nested).toHaveClass('p-accordion-header-link');
    expect(sibling).toHaveClass('p-accordion-header-link');

    header.focus();
    fireEvent.keyDown(header, { code: 'ArrowDown' });
    expect(sibling).toHaveFocus();
    fireEvent.keyDown(sibling, { code: 'ArrowUp' });
    expect(header).toHaveFocus();
});
