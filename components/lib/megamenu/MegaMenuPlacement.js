const fittingLeft = '--mantle-megamenu-fitting-left';
const fittingWidth = '--mantle-megamenu-fitting-width';
const fittingOverflow = '--mantle-megamenu-fitting-overflow';
const fittingGrid = '--mantle-megamenu-fitting-grid';
const fittingProperties = [fittingLeft, fittingWidth, fittingOverflow, fittingGrid];

const scaleOf = (element, rect) => rect.width / Math.max(1, element.offsetWidth) || 1;

function getHorizontalBounds(panel, window) {
    const { documentElement, body } = panel.ownerDocument;
    const viewport = window.visualViewport;
    let left = viewport?.offsetLeft || 0;
    let right = Math.min(documentElement.clientWidth, left + (viewport?.width || window.innerWidth));

    // Menus rendered inside a positioned scroll container should fit that container, too.
    for (let ancestor = panel.offsetParent; ancestor && ancestor !== body && ancestor !== documentElement; ancestor = ancestor.parentElement) {
        if (!['auto', 'hidden', 'scroll', 'clip'].includes(window.getComputedStyle(ancestor).overflowX)) {
            continue;
        }

        const rect = ancestor.getBoundingClientRect();
        const scale = scaleOf(ancestor, rect);
        const start = rect.left + ancestor.clientLeft * scale;

        left = Math.max(left, start);
        right = Math.min(right, start + ancestor.clientWidth * scale);
    }

    return { left: left + 4, right: right - 4 };
}

function hasInlinePosition(panel) {
    const { left, right, inset, insetInline, insetInlineStart, insetInlineEnd } = panel.style;

    return Boolean(left || right || inset || insetInline || insetInlineStart || insetInlineEnd);
}

/** Fit one open desktop panel without moving the trigger, focus or the panel's DOM. */
export function bindMegaMenuPanelPlacement(panel) {
    const window = panel.ownerDocument.defaultView;

    if (!window || hasInlinePosition(panel) || window.getComputedStyle(panel).position !== 'absolute') {
        return undefined;
    }

    const grid = panel.querySelector(':scope > .mantle-megamenu-grid');
    const vertical = panel.closest('.p-megamenu')?.classList.contains('p-megamenu-vertical');
    let frame = null;

    const clear = () => {
        for (const property of fittingProperties) {
            panel.style.removeProperty(property);
        }
    };

    const place = () => {
        const previousScroll = panel.scrollLeft;

        clear();

        if (!panel.isConnected || hasInlinePosition(panel) || !panel.getClientRects().length) {
            return;
        }

        const bounds = getHorizontalBounds(panel, window);
        const natural = panel.getBoundingClientRect();
        const scale = scaleOf(panel, natural);
        const available = bounds.right - bounds.left;

        if (available <= 0) {
            return;
        }

        if (natural.width > available + 1) {
            panel.style.setProperty(fittingWidth, `${available / scale}px`);

            if (grid && !panel.style.overflow && !panel.style.overflowX) {
                panel.style.setProperty(fittingOverflow, 'auto');
                panel.style.setProperty(fittingGrid, 'max-content');
            }
        }

        const rect = panel.getBoundingClientRect();
        const trigger = panel.parentElement.getBoundingClientRect();
        let left = rect.left;

        if (rect.right > bounds.right) {
            const align = (vertical ? trigger.left : trigger.right) - rect.width;

            left = align >= bounds.left && align + rect.width <= bounds.right ? align : bounds.right - rect.width;
        } else if (rect.left < bounds.left) {
            const align = vertical ? trigger.right : trigger.left;

            left = align >= bounds.left && align + rect.width <= bounds.right ? align : bounds.left;
        }

        left = Math.max(bounds.left, Math.min(left, bounds.right - rect.width));

        if (Math.abs(left - rect.left) >= 0.5) {
            panel.style.setProperty(fittingLeft, `${panel.offsetLeft + (left - rect.left) / scale}px`);
        }

        if (previousScroll !== panel.scrollLeft) {
            panel.scrollLeft = previousScroll;
        }
    };

    const schedule = (event) => {
        if ((event?.target?.nodeType && panel.contains(event.target)) || frame !== null) {
            return;
        }

        frame = window.requestAnimationFrame(() => {
            frame = null;
            place();
        });
    };

    place();
    window.addEventListener('scroll', schedule, { capture: true, passive: true });

    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', schedule);
    } else {
        window.addEventListener('resize', schedule);
    }

    window.visualViewport?.addEventListener('scroll', schedule);

    return () => {
        if (frame !== null) {
            window.cancelAnimationFrame(frame);
        }

        window.removeEventListener('scroll', schedule, true);

        if (window.visualViewport) {
            window.visualViewport.removeEventListener('resize', schedule);
        } else {
            window.removeEventListener('resize', schedule);
        }

        window.visualViewport?.removeEventListener('scroll', schedule);
        clear();
    };
}
