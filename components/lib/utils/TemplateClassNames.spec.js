import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { BreadCrumb } from '../breadcrumb/BreadCrumb';
import { TabPanel, TabView } from '../tabview/TabView';
import { Tree } from '../tree/Tree';

function expectClasses(element, ...classes) {
    for (const name of classes) {
        expect(element.classList.contains(name)).toBe(true);
    }
}

describe('Component-authored template class names', () => {
    it('styles custom TabView headers without requiring the supplied default element', () => {
        render(
            <TabView>
                <TabPanel header="Overview">Overview content</TabPanel>
                <TabPanel
                    header="Details"
                    headerTemplate={({ className, titleClassName, onClick }) => (
                        <button type="button" className={className} onClick={onClick}>
                            <span className={titleClassName}>Custom detail tab</span>
                        </button>
                    )}
                >
                    Details content
                </TabPanel>
            </TabView>
        );

        const header = screen.getByRole('button', { name: 'Custom detail tab' });

        expectClasses(header, 'p-tabview-nav-link', 'mantle-tabview-nav-link');
        expectClasses(header.firstElementChild, 'p-tabview-title', 'mantle-tabview-title');

        fireEvent.click(header);

        expect(screen.getByText('Details content')).toBeTruthy();
    });

    it('gives custom Tree headers both filter container and nested input class names', () => {
        render(
            <Tree
                value={[{ key: 'alpha', label: 'Alpha' }]}
                filter
                header={({ filterContainerClassName, filterInput }) => (
                    <div className={filterContainerClassName}>
                        <input {...filterInput} aria-label="Custom tree filter" />
                    </div>
                )}
            />
        );

        const filter = screen.getByRole('textbox', { name: 'Custom tree filter' });

        expectClasses(filter, 'p-tree-filter', 'mantle-tree-filter', 'p-inputtext', 'mantle-inputtext', 'p-component', 'mantle-component');
        expectClasses(filter.parentElement, 'p-tree-filter-container', 'mantle-tree-filter-container');
    });

    it('gives custom Breadcrumb links and labels their default namespaces', () => {
        const model = [
            {
                label: 'Custom breadcrumb',
                template: (item, { className, labelClassName }) => (
                    <a href="#custom" className={className}>
                        <span className={labelClassName}>{item.label}</span>
                    </a>
                )
            }
        ];

        render(<BreadCrumb model={model} />);

        const link = screen.getByRole('link', { name: 'Custom breadcrumb' });

        expectClasses(link, 'p-menuitem-link', 'mantle-menuitem-link');
        expectClasses(link.firstElementChild, 'p-menuitem-text', 'mantle-menuitem-text');
    });
});
