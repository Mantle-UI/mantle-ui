/**
 * Align the two native tables used for frozen TreeTable columns. Only the
 * shorter cell row gets a minimum height, so the taller one remains free to
 * resize independently and notifies the observer when its intrinsic size changes.
 */
export function syncFrozenRowHeights(frozenTable, movingTable) {
    const view = movingTable?.ownerDocument.defaultView;

    if (!view || !frozenTable || !view.ResizeObserver || !view.MutationObserver) {
        return;
    }

    const ownedHeights = new Map();
    const observedRows = new Set();
    let frame = null;

    const restoreHeights = () => {
        for (const [row, { value, priority, applied }] of ownedHeights) {
            // A consumer may have updated the row's inline style since the last measurement.
            if (row.style.height === applied && !row.style.getPropertyPriority('height')) {
                row.style.setProperty('height', value, priority);
            }
        }

        ownedHeights.clear();
    };

    const resize = new view.ResizeObserver(() => scheduleMeasure());
    const mutations = new view.MutationObserver(() => scheduleMeasure());

    const getRows = (table) => Array.from(table.tBodies[0]?.rows ?? []);

    const observeRows = (frozenRows, movingRows) => {
        const currentRows = new Set([...frozenRows, ...movingRows]);

        for (const row of observedRows) {
            if (!currentRows.has(row)) {
                resize.unobserve(row);
                observedRows.delete(row);
            }
        }

        for (const row of currentRows) {
            if (!observedRows.has(row)) {
                resize.observe(row);
                observedRows.add(row);
            }
        }
    };

    const measure = () => {
        frame = null;

        const frozenRows = getRows(frozenTable);
        const movingRows = getRows(movingTable);
        const movingBody = movingTable.parentElement;
        const frozenBody = frozenTable.parentElement;
        const scrollTop = movingBody.scrollTop;

        observeRows(frozenRows, movingRows);
        restoreHeights();

        if (frozenRows.length !== movingRows.length) {
            return;
        }

        // Read both panes before applying anything to avoid layout thrashing.
        const sizes = frozenRows.map((row, index) => {
            const peer = movingRows[index];
            const frozenHeight = row.getBoundingClientRect().height;
            const movingHeight = peer.getBoundingClientRect().height;

            return { row, peer, frozenHeight, movingHeight };
        });

        for (const { row, peer, frozenHeight, movingHeight } of sizes) {
            if (!frozenHeight || !movingHeight || frozenHeight === movingHeight) {
                continue;
            }

            const shorter = frozenHeight < movingHeight ? row : peer;
            const height = Math.max(frozenHeight, movingHeight);
            const value = shorter.style.height;
            const priority = shorter.style.getPropertyPriority('height');

            // An author-specified important height must not be overwritten.
            if (priority) {
                continue;
            }

            shorter.style.height = height + 'px';
            ownedHeights.set(shorter, { value, priority, applied: shorter.style.height });
        }

        movingBody.scrollTop = scrollTop;
        frozenBody.scrollTop = movingBody.scrollTop;
    };

    function scheduleMeasure() {
        // A ResizeObserver observes rendered changes. Write outside its
        // delivery cycle so the new row heights don't produce a resize loop.
        if (frame === null) {
            frame = view.requestAnimationFrame(measure);
        }
    }

    resize.observe(frozenTable.parentElement);
    resize.observe(movingTable.parentElement);
    // Expanding, collapsing and lazy loading can replace the rows without
    // necessarily changing the total pane height.
    mutations.observe(frozenTable, { childList: true, subtree: true });
    mutations.observe(movingTable, { childList: true, subtree: true });
    measure();

    return () => {
        if (frame !== null) {
            view.cancelAnimationFrame(frame);
        }

        resize.disconnect();
        mutations.disconnect();
        restoreHeights();
    };
}
