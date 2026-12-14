import { useContext, useEffect } from 'react';
import { MantleContext } from '../api/Api';
import { DomHandler } from '../utils/Utils';

/**
 * Priorities of different components (bigger number handled first)
 */
export const ESC_KEY_HANDLING_PRIORITIES = {
    SIDEBAR: 100,
    SLIDE_MENU: 200,
    DIALOG: 300,
    IMAGE: 400,
    MENU: 500,
    OVERLAY_PANEL: 600,
    PASSWORD: 700,
    CASCADE_SELECT: 800,
    SPLIT_BUTTON: 900,
    SPEED_DIAL: 1000,
    TOOLTIP: 1200
};

const escapeHandlersByDocument = new WeakMap();

function addEscapeListener(ownerDocument, callback, [primaryPriority, secondaryPriority]) {
    let priorities = escapeHandlersByDocument.get(ownerDocument);

    if (!priorities) {
        priorities = new Map();
        escapeHandlersByDocument.set(ownerDocument, priorities);
        ownerDocument.addEventListener('keydown', onGlobalKeyDown);
    }

    if (!priorities.has(primaryPriority)) {
        priorities.set(primaryPriority, new Map());
    }

    const handlers = priorities.get(primaryPriority);

    if (handlers.has(secondaryPriority)) {
        throw new Error('Unexpected duplicate global Escape key listener priority.');
    }

    handlers.set(secondaryPriority, callback);

    return () => {
        handlers.delete(secondaryPriority);

        if (!handlers.size) {
            priorities.delete(primaryPriority);
        }

        if (!priorities.size) {
            ownerDocument.removeEventListener('keydown', onGlobalKeyDown);
            escapeHandlersByDocument.delete(ownerDocument);
        }
    };
}

function onGlobalKeyDown(event) {
    if (event.code !== 'Escape' || event.defaultPrevented) {
        return;
    }

    const priorities = escapeHandlersByDocument.get(event.currentTarget);

    if (priorities?.size) {
        const handlers = priorities.get(Math.max(...priorities.keys()));

        handlers.get(Math.max(...handlers.keys()))(event);
    }
}

export const useGlobalOnEscapeKey = ({ callback, when, priority, ownerDocument }) => {
    const context = useContext(MantleContext);
    const target = ownerDocument || context?.appendTo?.ownerDocument;

    useEffect(() => {
        if (!when) {
            return;
        }

        return addEscapeListener(target || DomHandler.getTargetElement('document'), callback, priority);
    }, [callback, when, priority, target]);
};
