import '@testing-library/jest-dom';
import { fireEvent, render } from '@testing-library/react';
import { addLocale, MantleProvider } from '../api/Api';
import { Calendar } from './Calendar';

describe('Calendar', () => {
    function getAllDatesOfYear(year) {
        let startDate = new Date(year, 0, 1);
        let endDate = new Date(year, 11, 31);

        let dates = [];
        let currentDate = startDate;

        while (currentDate <= endDate) {
            dates.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return dates;
    }

    test('Exposes day selection on grid cells rather than their generic inner elements', () => {
        const { getByRole } = render(<Calendar value={new Date(2026, 2, 27)} inline dateFormat="dd/mm/yy" disabledDates={[new Date(2026, 2, 28)]} />);
        const selected = getByRole('gridcell', { name: '27/03/2026' });
        const disabled = getByRole('gridcell', { name: '28/03/2026' });

        expect(selected).toHaveAttribute('aria-selected', 'true');
        expect(disabled).toHaveAttribute('aria-selected', 'false');
        expect(selected.querySelector('span')).not.toHaveAttribute('aria-selected');
        expect(disabled.querySelector('span')).not.toHaveAttribute('aria-selected');
        expect(disabled.querySelector('span')).toHaveAttribute('aria-disabled', 'true');
    });

    test('Gives the roving day button a localized full date independent of the input format', () => {
        addLocale('calendar-a11y-test', {
            dayNames: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
            monthNames: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
        });
        const { getByRole } = render(<Calendar value={new Date(2026, 2, 27)} inline dateFormat="d" locale="calendar-a11y-test" disabledDates={[new Date(2026, 2, 28)]} />);
        const selected = getByRole('button', { name: 'vendredi, mars 27, 2026' });
        const disabled = getByRole('button', { name: 'samedi, mars 28, 2026' });

        expect(selected).toHaveAttribute('tabindex', '0');
        expect(selected).toHaveTextContent('27');
        expect(disabled).toHaveAttribute('aria-disabled', 'true');
        expect(disabled).not.toHaveAttribute('aria-selected');

        selected.focus();
        fireEvent.keyDown(selected, { key: 'ArrowLeft', code: 'ArrowLeft' });
        expect(getByRole('button', { name: 'jeudi, mars 26, 2026' })).toHaveFocus();
    });

    test('Keeps custom day content and allows an accessible name from dayLabel pass through', () => {
        const { getByRole } = render(
            <Calendar value={new Date(2026, 2, 27)} inline dateTemplate={(date) => <strong>{date.day}</strong>} pt={{ dayLabel: ({ context }) => (context.selected ? { 'aria-label': 'March 27, 2026, project milestone' } : {}) }} />
        );

        expect(getByRole('button', { name: 'March 27, 2026, project milestone' }).querySelector('strong')).toHaveTextContent('27');
    });

    test('When the days of the year are disabled, then the years and month should be disabled', async () => {
        const { container } = render(
            <MantleProvider>
                <Calendar value={new Date(2023, 11, 15)} inline view="year" disabledDates={getAllDatesOfYear(2023)} />
            </MantleProvider>
        );

        const years = container.querySelectorAll('.p-yearpicker-year');

        for (const year of years) {
            if (year.innerHTML.startsWith('2023')) {
                expect(year).toHaveAttribute('data-p-disabled', 'true');
                expect(year).toHaveClass('p-disabled');
            } else {
                expect(year).toHaveAttribute('data-p-disabled', 'false');
                expect(year).not.toHaveClass('p-disabled');
            }
        }

        const { container: monthContainer } = render(
            <MantleProvider>
                <Calendar value={new Date(2023, 11, 15)} inline view="month" disabledDates={getAllDatesOfYear(2023)} />
            </MantleProvider>
        );

        const months = monthContainer.querySelectorAll('.p-monthpicker-month');

        for (const month of months) {
            expect(month).toHaveAttribute('data-p-disabled', 'true');
            expect(month).toHaveClass('p-disabled');
        }
    });

    test('If any day of the month is not disabled, then both the year and month can be selected', async () => {
        const disabledDates = getAllDatesOfYear(2023);

        // January and December are not disabled.
        disabledDates.shift();
        disabledDates.pop();

        const { container: yearContainer } = render(
            <MantleProvider>
                <Calendar value={new Date(2023, 11, 15)} inline view="year" disabledDates={disabledDates} />
            </MantleProvider>
        );
        const years = yearContainer.querySelectorAll('.p-yearpicker-year');

        for (const year of years) {
            expect(year).toHaveAttribute('data-p-disabled', 'false');
            expect(year).not.toHaveClass('p-disabled');
        }

        // month
        const { container: monthContainer } = render(
            <MantleProvider>
                <Calendar value={new Date(2023, 11, 15)} inline view="month" disabledDates={disabledDates} />
            </MantleProvider>
        );

        const months = monthContainer.querySelectorAll('.p-monthpicker-month');

        Array.from(months).forEach((month, index) => {
            if (index === 0 || index === 11) {
                expect(month).toHaveAttribute('data-p-disabled', 'false');
                expect(month).not.toHaveClass('p-disabled');
            } else {
                expect(month).toHaveAttribute('data-p-disabled', 'true');
                expect(month).toHaveClass('p-disabled');
            }
        });
    });
});
