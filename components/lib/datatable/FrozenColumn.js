import { useEffect, useRef } from 'react';

export const getFrozenSide = (alignFrozen) => (alignFrozen === 'right' ? 'right' : 'left');

export const getFrozenColumnOffset = (element, side) => {
    const rtl = element.ownerDocument.defaultView?.getComputedStyle(element).direction === 'rtl';
    // alignFrozen names a physical edge. DOM order is reversed only for RTL.
    const step = (side === 'right') !== rtl ? 'nextElementSibling' : 'previousElementSibling';
    let offset = 0;

    for (let sibling = element[step]; sibling; sibling = sibling[step]) {
        if (sibling.dataset.pFrozenSide === side) {
            offset += sibling.getBoundingClientRect().width;
        }
    }

    return offset;
};

/**
 * Body cells are memoized independently of sorting and column sizing. Track
 * the table's column geometry once so those cells can update their offsets
 * even if their row data does not change.
 */
export const useFrozenColumnLayout = (tableRef, enabled, onLayout) => {
    const observation = useRef(null);
    const previousLayout = useRef('');

    useEffect(() => {
        const table = enabled ? tableRef.current : null;

        if (observation.current?.table !== table) {
            observation.current?.disconnect();
            observation.current = null;
        }

        if (!table) {
            return;
        }

        const headerRows = Array.from(table.tHead?.rows ?? []);
        const footerRows = Array.from(table.tFoot?.rows ?? []);
        const bodyRows = Array.from(table.tBodies).map((body) => Array.from(body.rows).find((row) => Array.from(row.cells).some((cell) => cell.dataset.pFrozenSide)));
        const cells = [...headerRows, ...footerRows, ...bodyRows.filter(Boolean)].flatMap((row) => Array.from(row.cells));

        if (!cells.some((cell) => cell.dataset.pFrozenSide)) {
            observation.current?.disconnect();
            observation.current = null;

            return;
        }

        const targets = new Set([table, ...cells]);

        if (!observation.current) {
            const view = table.ownerDocument.defaultView;

            const update = () => {
                if (observation.current?.table !== table) {
                    return;
                }

                const widths = Array.from(observation.current.targets, (target) => target.getBoundingClientRect().width);
                const nextLayout = [view?.getComputedStyle(table).direction, ...widths].join(':');

                if (previousLayout.current !== nextLayout) {
                    previousLayout.current = nextLayout;
                    onLayout(nextLayout);
                }
            };

            const observer = view?.ResizeObserver ? new view.ResizeObserver(update) : null;

            if (!observer) {
                view?.addEventListener('resize', update);
            }

            observation.current = {
                table,
                observer,
                targets: new Set(),
                update,
                disconnect: () => {
                    observer?.disconnect();

                    if (!observer) {
                        view?.removeEventListener('resize', update);
                    }
                }
            };
        }

        const current = observation.current;

        for (const target of current.targets) {
            if (!targets.has(target)) {
                current.observer?.unobserve(target);
            }
        }

        for (const target of targets) {
            if (!current.targets.has(target)) {
                current.observer?.observe(target, { box: 'border-box' });
            }
        }

        current.targets = targets;
        current.update();
    });

    useEffect(
        () => () => {
            observation.current?.disconnect();
            observation.current = null;
        },
        []
    );
};
