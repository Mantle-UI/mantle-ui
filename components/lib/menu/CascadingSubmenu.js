import { DomHandler } from '../utils/Utils';

export function positionCascadingSubmenu(submenu) {
    const parent = submenu.parentElement;
    const owner = parent.ownerDocument;
    const { left, right, top, width } = parent.getBoundingClientRect();
    const viewport = owner.documentElement;
    const submenuWidth = submenu.offsetWidth || DomHandler.getHiddenElementOuterWidth(submenu);
    const preferLeft = owner.defaultView.getComputedStyle(parent).direction === 'rtl';
    const availableLeft = left;
    const availableRight = viewport.clientWidth - right;
    const preferredSpace = preferLeft ? availableLeft : availableRight;
    const alternateSpace = preferLeft ? availableRight : availableLeft;
    const flipped = preferredSpace < submenuWidth && alternateSpace > preferredSpace;
    const openLeft = flipped ? !preferLeft : preferLeft;

    DomHandler.toggleClass(submenu, 'p-submenu-list-flipped', flipped);
    submenu.style.left = (openLeft ? -submenuWidth : width) + 'px';
    submenu.style.top = Math.min(0, viewport.clientHeight - top - submenu.offsetHeight) + 'px';
}
