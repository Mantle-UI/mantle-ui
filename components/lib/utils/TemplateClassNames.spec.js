import '@testing-library/jest-dom';
import { withMantleClassNames } from './MantleClassNames';
import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { BreadCrumb } from '../breadcrumb/BreadCrumb';
import { Calendar } from '../calendar/Calendar';
import { TabPanel, TabView } from '../tabview/TabView';
import { Tree } from '../tree/Tree';

function expectClasses(element, ...classes) {
    for (const name of classes) {
        expect(element).toHaveClass(name);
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

        expect(screen.getByText('Details content')).toBeInTheDocument();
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

    it('passes aliases to custom inline Calendar month and year navigators', () => {
        render(
            <Calendar
                inline
                value={new Date(2026, 8, 15)}
                monthNavigator
                yearNavigator
                yearRange="2025:2027"
                monthNavigatorTemplate={({ className }) => (
                    <button key="custom-month" className={className}>
                        Custom month
                    </button>
                )}
                yearNavigatorTemplate={({ className }) => (
                    <button key="custom-year" className={className}>
                        Custom year
                    </button>
                )}
            />
        );

        expectClasses(screen.getByRole('button', { name: 'Custom month' }), 'p-datepicker-month', 'mantle-datepicker-month');
        expectClasses(screen.getByRole('button', { name: 'Custom year' }), 'p-datepicker-year', 'mantle-datepicker-year');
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

test('leaves numeric padding utilities alone while mapping Mantle component classes', () => {
    expect(withMantleClassNames('p-4 p-button')).toBe('p-4 p-button mantle-button');
});
