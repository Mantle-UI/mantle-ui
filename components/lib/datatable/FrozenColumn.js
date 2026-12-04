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
