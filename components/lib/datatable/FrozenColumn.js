import { useEffect, useRef } from 'react';

export const getFrozenSide = (alignFrozen) => (alignFrozen === 'right' ? 'right' : 'left');

// alignFrozen names a physical edge. DOM order is reversed only for RTL.
const frozenCellsFollow = (element, side) => {
    const rtl = element.ownerDocument.defaultView?.getComputedStyle(element).direction === 'rtl';

    return (side === 'right') !== rtl;
};

export const getFrozenColumnOffset = (element, side) => {
    const step = frozenCellsFollow(element, side) ? 'nextElementSibling' : 'previousElementSibling';
    let offset = 0;

    for (let sibling = element[step]; sibling; sibling = sibling[step]) {
        if (sibling.dataset.pFrozenSide === side) {
            offset += sibling.getBoundingClientRect().width;
        }
    }

    return offset;
};

export const getGroupedFrozenColumnOffset = (element, side) => {
    const rowIndex = element.parentElement.sectionRowIndex;
    const rows = element.parentElement.parentElement.rows;
    const grid = Array.from({ length: rowIndex + 1 }, () => []);

    // A row-spanning header still occupies its column slots in each covered row.
    for (let row = 0; row <= rowIndex; row++) {
        let column = 0;

        for (const cell of rows[row].cells) {
            while (grid[row][column]) {
                column++;
            }

            const columnEnd = column + cell.colSpan;
            const rowEnd = cell.rowSpan === 0 ? rowIndex + 1 : Math.min(rowIndex + 1, row + cell.rowSpan);

            for (let index = row; index < rowEnd; index++) {
                for (let slot = column; slot < columnEnd; slot++) {
                    grid[index][slot] = cell;
                }
            }

            column = columnEnd;
        }
    }

    const slots = grid[rowIndex];
    const start = slots.indexOf(element);
    const outward = frozenCellsFollow(element, side) ? slots.slice(start + element.colSpan) : slots.slice(0, start);
    let offset = 0;

    // A spanning header contributes its rendered width once, not once per slot.
    for (const cell of new Set(outward)) {
        if (cell?.dataset.pFrozenSide === side) {
            offset += cell.getBoundingClientRect().width;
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
