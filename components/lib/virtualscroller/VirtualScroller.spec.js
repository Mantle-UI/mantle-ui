import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { VirtualScroller } from './VirtualScroller';

async function setup(props) {
    const ref = React.createRef();
    const view = render(<VirtualScroller {...props} ref={ref} />);
    const element = ref.current.getElementRef().current;

    Object.defineProperties(element, {
        clientHeight: { value: 100 },
        clientWidth: { value: 80 },
        offsetHeight: { value: 100 },
        offsetWidth: { value: 80 },
        offsetParent: { value: view.container }
    });
    element.getBoundingClientRect = () => ({ height: 100, width: 80 });

    element.scrollTo = ({ top, left }) => {
        element.scrollTop = top;
        element.scrollLeft = left;
    };

    await act(async () => {});

    return { element, ref };
}

describe('VirtualScroller rendered ranges', () => {
    it('updates both ends of a backward jump without mounting the intervening list', async () => {
        const items = Array.from({ length: 10_000 }, (_, i) => i);
        const itemTemplate = jest.fn((item) => <div data-testid="item">{item}</div>);
        const { ref } = await setup({ items, itemSize: 20, itemTemplate });

        act(() => ref.current.scrollToIndex(9_000));
        expect(screen.getAllByTestId('item')[0]).toHaveTextContent('9000');
        expect(screen.getAllByTestId('item').length).toBeLessThan(20);

        itemTemplate.mockClear();
        act(() => ref.current.scrollToIndex(0));
        expect(screen.getAllByTestId('item')[0]).toHaveTextContent('0');
        expect(itemTemplate.mock.calls.length).toBeLessThan(20);
        expect(ref.current.getRenderedRange()).toMatchObject({ first: 0, last: 11 });
    });

    it('does not substitute computed tolerance when overscan is explicitly zero', async () => {
        const items = Array.from({ length: 100 }, (_, i) => i);
        const { ref } = await setup({ items, itemSize: 20, numToleratedItems: 0, itemTemplate: (item) => <div data-testid="item">{item}</div> });

        expect(ref.current.getRenderedRange()).toMatchObject({ first: 0, last: 5 });
        expect(screen.getAllByTestId('item')).toHaveLength(5);
    });

    it('reports valid object-shaped lazy ranges for two axes', async () => {
        const items = Array.from({ length: 100 }, () => Array.from({ length: 40 }));
        const onLazyLoad = jest.fn();
        const { element } = await setup({ items, itemSize: [20, 20], orientation: 'both', lazy: true, onLazyLoad });

        expect(onLazyLoad).toHaveBeenLastCalledWith({ first: { rows: 0, cols: 0 }, last: { rows: 11, cols: 8 } });
        element.scrollLeft = 120;
        element.scrollTop = 500;
        fireEvent.scroll(element);
        expect(onLazyLoad).toHaveBeenLastCalledWith(
            expect.objectContaining({ first: expect.objectContaining({ rows: expect.any(Number), cols: expect.any(Number) }), last: expect.objectContaining({ rows: expect.any(Number), cols: expect.any(Number) }) })
        );
        expect(onLazyLoad.mock.calls.length).toBeGreaterThan(1);
    });
});
