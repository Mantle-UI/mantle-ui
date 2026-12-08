import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Paginator } from './Paginator';

describe('Paginator controlled state', () => {
    it.each([0, 10])('reports zero pages for an empty dataset using %i rows per page', (rows) => {
        render(<Paginator rows={rows} totalRecords={0} template="FirstPageLink CurrentPageReport NextPageLink" currentPageReportTemplate="{currentPage}/{totalPages} ({first}-{last})" />);

        expect(screen.getByText('0/0 (0-0)')).toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(2);
        screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
    });

    it('reports the page count of the new page size in its event', () => {
        const onPageChange = jest.fn();
        const template = {
            layout: 'RowsPerPageDropdown',
            RowsPerPageDropdown: ({ onChange }) => (
                <button type="button" onClick={() => onChange({ value: 25 })}>
                    Use 25 rows
                </button>
            )
        };

        render(<Paginator rows={10} first={20} totalRecords={95} onPageChange={onPageChange} template={template} rowsPerPageOptions={[10, 25]} />);
        fireEvent.click(screen.getByRole('button', { name: 'Use 25 rows' }));
        expect(onPageChange).toHaveBeenCalledWith({ first: 0, rows: 25, page: 0, totalPages: 4 });
    });

    it.each(['9', ''])('restores controlled page after an unaccepted draft %j loses focus', (draft) => {
        const onPageChange = jest.fn();

        render(<Paginator rows={10} first={20} totalRecords={24} onPageChange={onPageChange} template="JumpToPageInput" />);
        const jump = screen.getByRole('spinbutton');

        fireEvent.focus(jump);
        fireEvent.change(jump, { target: { value: draft } });
        fireEvent.blur(jump);
        expect(jump).toHaveDisplayValue('3');
        expect(Number(jump.getAttribute('aria-valuenow'))).toBe(3);
        expect(onPageChange).not.toHaveBeenCalled();
    });
});
