import React, { useEffect } from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { TabPanel, TabView } from './TabView';

function MountedPane({ name, events }) {
    useEffect(() => {
        events.push('mount ' + name);

        return () => events.push('unmount ' + name);
    }, [events, name]);

    return <input aria-label={name + ' draft'} defaultValue={name} />;
}

function linkedPanel(tab) {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));

    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute('role', 'tabpanel');
    expect(panel).toHaveAttribute('aria-labelledby', tab.id);

    return panel;
}

test('Keeps labelled hidden panel shells while mounting only the selected content by default', () => {
    const events = [];

    render(
        <TabView id="test-tabs" unstyled>
            <TabPanel header="Start">
                <MountedPane name="Start" events={events} />
            </TabPanel>
            <TabPanel header="Disabled" disabled>
                <MountedPane name="Disabled" events={events} />
            </TabPanel>
            <TabPanel header="Details">
                <MountedPane name="Details" events={events} />
            </TabPanel>
            <TabPanel header="Invisible" visible={false}>
                <MountedPane name="Invisible" events={events} />
            </TabPanel>
        </TabView>
    );

    const startTab = screen.getByRole('tab', { name: 'Start' });
    const detailsTab = screen.getByRole('tab', { name: 'Details' });
    const startPanel = linkedPanel(startTab);
    const detailsPanel = linkedPanel(detailsTab);
    const disabledPanel = linkedPanel(screen.getByRole('tab', { name: 'Disabled' }));

    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(3);
    expect(screen.getAllByRole('tabpanel')).toEqual([startPanel]);
    expect(detailsPanel).toHaveAttribute('hidden');
    expect(disabledPanel).toHaveAttribute('hidden');
    expect(detailsPanel).toBeEmptyDOMElement();
    expect(disabledPanel).toBeEmptyDOMElement();
    expect(events).toEqual(['mount Start']);

    fireEvent.click(detailsTab);

    expect(linkedPanel(startTab)).toBe(startPanel);
    expect(linkedPanel(detailsTab)).toBe(detailsPanel);
    expect(startPanel).toHaveAttribute('hidden');
    expect(startPanel).toBeEmptyDOMElement();
    expect(screen.getAllByRole('tabpanel')).toEqual([detailsPanel]);
    expect(events).toEqual(['mount Start', 'unmount Start', 'mount Details']);
});

test('Keeps eager panel content mounted and preserves draft state while hidden', () => {
    render(
        <TabView id="eager-tabs" renderActiveOnly={false} unstyled>
            <TabPanel header="Start">
                <input aria-label="Start draft" defaultValue="Initial" />
            </TabPanel>
            <TabPanel header="Details">
                <p>Details content</p>
            </TabPanel>
        </TabView>
    );

    const startTab = screen.getByRole('tab', { name: 'Start' });
    const detailsTab = screen.getByRole('tab', { name: 'Details' });
    const startPanel = linkedPanel(startTab);
    const detailsPanel = linkedPanel(detailsTab);
    const draft = screen.getByRole('textbox', { name: 'Start draft' });

    expect(detailsPanel).toHaveAttribute('hidden');
    expect(detailsPanel).toHaveTextContent('Details content');
    fireEvent.change(draft, { target: { value: 'Unsaved' } });
    fireEvent.click(detailsTab);

    expect(startPanel).toHaveAttribute('hidden');
    expect(draft).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Start draft' })).not.toBeInTheDocument();

    fireEvent.click(startTab);

    expect(screen.getByRole('textbox', { name: 'Start draft' })).toBe(draft);
    expect(draft).toHaveValue('Unsaved');
});
