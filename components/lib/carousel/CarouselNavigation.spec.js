import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Carousel } from './Carousel';

const cards = ['One', 'Two', 'Three', 'Four'];

const renderCarousel = (dir) => {
    return render(
        <div dir={dir}>
            <Carousel value={cards} style={{ direction: dir }} itemTemplate={(item) => <span>{item}</span>} />
        </div>
    );
};

it.each([
    ['ltr', 'ArrowRight'],
    ['rtl', 'ArrowLeft']
])('moves focus in reading order in %s and supports Home and End', (dir, nextKey) => {
    const { container } = renderCarousel(dir);
    const buttons = Array.from(container.querySelectorAll('[data-p-carousel-indicator]'));

    buttons[0].focus();
    fireEvent.keyDown(buttons[0], { key: nextKey });
    expect(buttons[1]).toHaveFocus();

    fireEvent.keyDown(buttons[1], { key: 'End' });
    expect(buttons[3]).toHaveFocus();

    fireEvent.keyDown(buttons[3], { key: 'Home' });
    expect(buttons[0]).toHaveFocus();

    expect(buttons[0]).toHaveAttribute('aria-current', 'page');
});

it.each([
    ['ltr', 30],
    ['rtl', 190]
])('moves a tracked swipe in %s and ignores orthogonal gestures', (dir, nextX) => {
    const { container } = renderCarousel(dir);
    const viewport = container.querySelector('[data-pc-section="itemscontent"]');
    const start = { identifier: 1, pageX: 100, pageY: 100 };

    fireEvent.touchStart(viewport, { touches: [start], changedTouches: [start] });
    fireEvent.touchEnd(viewport, { changedTouches: [{ ...start, pageX: 120, pageY: 200 }] });
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');

    fireEvent.touchStart(viewport, { touches: [start], changedTouches: [start] });
    fireEvent.touchEnd(viewport, { changedTouches: [{ ...start, pageX: nextX }] });
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
});
