import * as React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { BreadCrumb } from './BreadCrumb';

it('does not insert trailing separators for hidden items and keeps a disabled home out of the tab order', () => {
    const { container } = render(<BreadCrumb home={{ label: 'Home', disabled: true }} model={[{ label: 'Overview' }, { label: 'Hidden', visible: false }]} />);

    expect(screen.getAllByRole('separator')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Home' }).tabIndex).toBe(-1);
    expect(container.querySelectorAll('.p-breadcrumb-chevron-default')).toHaveLength(1);
});

it('does not add the mirrored default marker to a supplied separator', () => {
    const { container } = render(<BreadCrumb home={{ label: 'Home' }} model={[{ label: 'Overview' }]} separatorIcon={<i data-testid="custom-separator" />} />);

    expect(screen.getByTestId('custom-separator')).toBeInTheDocument();
    expect(container.querySelector('.p-breadcrumb-chevron-default')).toBeNull();
});
