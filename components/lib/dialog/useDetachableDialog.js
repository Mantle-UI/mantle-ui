import { DomHandler } from '../utils/Utils';
import * as React from 'react';
import { createPortal } from 'react-dom';

const popupStyles = `
    [data-mantle-detached-host] > [data-mantle-detached-mask] {
        position: fixed !important;
        inset: 0 !important;
        display: flex !important;
        background: transparent !important;
    }

    [data-mantle-detached-mask] > [data-mantle-detached-dialog] {
        position: relative !important;
        inset: auto !important;
        width: 100% !important;
        height: 100% !important;
        min-width: 0 !important;
        min-height: 0 !important;
        max-width: none !important;
        max-height: none !important;
        margin: 0 !important;
        border-radius: 0 !important;
        box-sizing: border-box;
    }
`;

function moveHost(host, target) {
    // Browsers discard scroll offsets when adopting nodes into another document.
    const offsets = [host, ...host.querySelectorAll('*')].filter((node) => node.scrollTop || node.scrollLeft).map((node) => [node, node.scrollLeft, node.scrollTop]);

    target.appendChild(host);

    for (const [node, left, top] of offsets) {
        node.scrollTo({ left, top, behavior: 'instant' });
    }
}

function mirrorAppearance(source, target, nonce) {
    const styles = new Map();
    const layoutStyle = target.createElement('style');

    if (nonce) {
        layoutStyle.nonce = nonce;
    }

    layoutStyle.textContent = popupStyles;
    target.head.appendChild(layoutStyle);

    function sync() {
        for (const [original, copy] of [
            [source.documentElement, target.documentElement],
            [source.body, target.body]
        ]) {
            // Theme attributes follow the opener, but scrolling belongs to each document.
            const isBody = copy === target.body;
            const bodyLocked = isBody && copy.classList.contains('p-overflow-hidden');
            const localScrollbarWidth = isBody ? copy.style.getPropertyValue('--scrollbar-width') : null;

            for (const attribute of copy.getAttributeNames()) {
                if (/^(class|style|dir|lang|data-.*)$/.test(attribute) && !original.hasAttribute(attribute)) {
                    copy.removeAttribute(attribute);
                }
            }

            for (const attribute of original.getAttributeNames()) {
                if (/^(class|style|dir|lang|data-.*)$/.test(attribute)) {
                    copy.setAttribute(attribute, original.getAttribute(attribute));
                }
            }

            if (isBody) {
                DomHandler.toggleClass(copy, 'p-overflow-hidden', bodyLocked);

                if (localScrollbarWidth) {
                    copy.style.setProperty('--scrollbar-width', localScrollbarWidth);
                } else {
                    copy.style.removeProperty('--scrollbar-width');
                }
            }
        }

        const sheets = [...source.head.querySelectorAll('style, link[rel~="stylesheet"][href]')];
        const active = new Set(sheets);

        for (const [original, { copy }] of styles) {
            if (!active.has(original)) {
                copy.remove();
                styles.delete(original);
            }
        }

        let previous = null;

        for (const original of sheets) {
            const href = original.localName === 'link' ? original.href : null;
            const key = JSON.stringify([href, original.textContent, original.media, original.nonce, original.disabled, original.integrity, original.crossOrigin, original.referrerPolicy]);
            let entry = styles.get(original);

            if (entry?.key !== key) {
                entry?.copy.remove();
                const copy = target.createElement(original.localName);

                if (href) {
                    copy.rel = 'stylesheet';
                    copy.href = href;

                    for (const attribute of ['integrity', 'crossorigin', 'referrerpolicy']) {
                        if (original.hasAttribute(attribute)) {
                            copy.setAttribute(attribute, original.getAttribute(attribute));
                        }
                    }
                } else {
                    copy.textContent = original.textContent;
                }

                copy.media = original.media;
                copy.nonce = original.nonce;
                copy.disabled = original.disabled;
                entry = { key, copy };
                styles.set(original, entry);
            }

            const next = previous ? previous.nextSibling : target.head.firstChild;

            if (next !== entry.copy) {
                target.head.insertBefore(entry.copy, next);
            }

            previous = entry.copy;
        }
    }

    // Resolve relative CSS URLs against the opener, without copying its executable markup.
    const base = target.createElement('base');

    base.href = source.baseURI;
    target.head.appendChild(base);
    sync();

    const observer = new source.defaultView.MutationObserver(sync);

    observer.observe(source.head, { subtree: true, childList: true, attributes: true, characterData: true });
    observer.observe(source.documentElement, { attributes: true });
    observer.observe(source.body, { attributes: true });

    return () => observer.disconnect();
}

export function useDetachableDialog({ dialogRef, detached, enabled, features, nonce, onAttach, onDetach, onDetachedChange, onHide, title, visible }) {
    const anchorRef = React.useRef(null);
    const hostRef = React.useRef(null);
    const sessionRef = React.useRef(null);
    const [popupBody, setPopupBody] = React.useState(null);
    const [ready, setReady] = React.useState(false);
    const [requestNumber, bumpRequest] = React.useReducer((number) => number + 1, 0);
    const pendingRef = React.useRef(null);
    const attemptedRef = React.useRef(false);
    const latestCallbacks = React.useRef({ onDetachedChange, onHide });
    const controlled = typeof detached === 'boolean';

    React.useEffect(() => {
        latestCallbacks.current = { onDetachedChange, onHide };
    }, [onDetachedChange, onHide]);

    const mount = React.useCallback((anchor) => {
        anchorRef.current = anchor;
        setReady(!!anchor);

        if (anchor && hostRef.current && !sessionRef.current) {
            anchor.appendChild(hostRef.current);
        }
    }, []);

    const close = React.useCallback((restoreFocus = false, closeWindow = true) => {
        const session = sessionRef.current;

        if (!session) {
            return;
        }

        sessionRef.current = null;
        const { popup, sourceWindow, disconnect, handlePageHide, handleOpenerPageHide, trigger } = session;

        disconnect();
        popup.removeEventListener('pagehide', handlePageHide);
        sourceWindow.removeEventListener('pagehide', handleOpenerPageHide);
        hostRef.current?.removeAttribute('data-mantle-detached-host');

        if (anchorRef.current && hostRef.current) {
            moveHost(hostRef.current, anchorRef.current);
        }

        if (closeWindow && !popup.closed) {
            popup.close();
        }

        if (restoreFocus && trigger?.isConnected) {
            sourceWindow.focus();
            trigger.focus();
        }
    }, []);

    const discardPending = React.useCallback(() => {
        pendingRef.current?.popup.close();
        pendingRef.current = null;
    }, []);

    React.useEffect(
        () => () => {
            discardPending();
            close();
        },
        [close, discardPending]
    );

    React.useEffect(() => {
        if (popupBody) {
            popupBody.ownerDocument.title = title;
        }
    }, [popupBody, title]);

    const openWindow = React.useCallback(
        (trigger) => {
            const source = hostRef.current?.ownerDocument;
            const sourceWindow = source?.defaultView;

            if (!sourceWindow || !anchorRef.current) {
                return null;
            }

            const windowFeatures = features
                ?.split(',')
                .filter((feature) => !['noopener', 'noreferrer'].includes(feature.split('=')[0].trim().toLowerCase()))
                .join(',');
            const popup = sourceWindow.open('', '_blank', windowFeatures);

            return popup ? { popup, source, sourceWindow, trigger } : null;
        },
        [features]
    );

    const detachWindow = React.useCallback(
        ({ popup, source, sourceWindow, trigger }) => {
            const host = hostRef.current;

            if (popup.closed || !host || !anchorRef.current) {
                return;
            }

            const handlePageHide = () => {
                attemptedRef.current = true;
                close(true, false);
                setPopupBody(null);
                latestCallbacks.current.onDetachedChange?.(false);
                latestCallbacks.current.onHide?.();
            };

            const handleOpenerPageHide = () => {
                close();
                setPopupBody(null);
            };

            const disconnect = mirrorAppearance(source, popup.document, nonce);
            const body = popup.document.body;

            sessionRef.current = { popup, sourceWindow, disconnect, handlePageHide, handleOpenerPageHide, trigger };
            popup.addEventListener('pagehide', handlePageHide);
            sourceWindow.addEventListener('pagehide', handleOpenerPageHide);
            popup.document.title = title;
            host.setAttribute('data-mantle-detached-host', '');
            moveHost(host, body);
            setPopupBody(body);
            popup.focus();
            (trigger?.isConnected ? trigger : dialogRef.current)?.focus();
            onDetach?.();
        },
        [close, dialogRef, nonce, onDetach, title]
    );

    const attachWindow = React.useCallback(() => {
        close(true);
        setPopupBody(null);
        onAttach?.();
    }, [close, onAttach]);

    React.useEffect(() => {
        if (!enabled || !visible) {
            const wasDetached = !!sessionRef.current;

            // Do not reopen from a stale controlled request on the next show.
            attemptedRef.current = controlled && detached && (wasDetached || attemptedRef.current);
            discardPending();
            close();
            setPopupBody(null);

            if (wasDetached) {
                latestCallbacks.current.onDetachedChange?.(false);
            }

            return;
        }

        if (!controlled) {
            discardPending();
            attemptedRef.current = false;

            return;
        }

        if (!detached) {
            discardPending();
            attemptedRef.current = false;

            if (sessionRef.current) {
                attachWindow();
            }

            return;
        }

        if (!ready || sessionRef.current || (attemptedRef.current && !pendingRef.current)) {
            return;
        }

        attemptedRef.current = true;
        const request = pendingRef.current ?? openWindow(null);

        pendingRef.current = null;

        if (request) {
            detachWindow(request);
        }
    }, [attachWindow, close, controlled, detachWindow, detached, discardPending, enabled, openWindow, ready, requestNumber, visible]);

    const toggle = (event) => {
        if (sessionRef.current) {
            if (controlled) {
                onDetachedChange?.(false);
            } else {
                attachWindow();
                onDetachedChange?.(false);
            }

            return;
        }

        // Reserve the popup within the click's user gesture, before a controlled state update commits.
        const request = openWindow(event.currentTarget);

        if (!request) {
            return;
        }

        if (controlled) {
            discardPending();
            pendingRef.current = request;
            onDetachedChange?.(true);
            bumpRequest();
        } else {
            detachWindow(request);
            onDetachedChange?.(true);
        }
    };

    const render = (element, context, Context, fallbackContext) => {
        if (!hostRef.current) {
            const host = document.createElement('div');

            host.style.display = 'contents';
            hostRef.current = host;
        }

        return (
            <>
                <div ref={mount} style={{ display: 'contents' }} />
                {createPortal(<Context.Provider value={popupBody ? { ...(context ?? fallbackContext), appendTo: popupBody } : context}>{element}</Context.Provider>, hostRef.current)}
            </>
        );
    };

    return { popupBody, render, toggle };
}
