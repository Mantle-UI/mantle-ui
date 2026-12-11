import * as React from 'react';
import { ObjectUtils } from '../utils/Utils';
import { StyleClassBase } from './StyleClassBase';

const motions = new WeakMap();
const splitClasses = (value) => value?.trim().split(/\s+/).filter(Boolean) || [];
const splitCssList = (value) => value.split(',').map((item) => item.trim());
const toMilliseconds = (value) => (Number.parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);

const getAnimations = (style) => {
    const durations = splitCssList(style.animationDuration);
    const delays = splitCssList(style.animationDelay);
    const iterations = splitCssList(style.animationIterationCount);

    return splitCssList(style.animationName).flatMap((name, index) => {
        const duration = toMilliseconds(durations[index % durations.length]);
        const delay = toMilliseconds(delays[index % delays.length]);
        const count = Number(iterations[index % iterations.length] || '1');
        const time = duration * count + delay;

        return name && name !== 'none' && Number.isFinite(time) && time > 0 ? [{ name, time }] : [];
    });
};

const resolveElement = (nodeRef) => {
    const node = ObjectUtils.getRefElement(nodeRef);

    return typeof node?.getElement === 'function' ? node.getElement() : node;
};

const resolveTarget = (element, selector) => {
    switch (selector) {
        case '@next':
            return element.nextElementSibling;
        case '@prev':
            return element.previousElementSibling;
        case '@parent':
            return element.parentElement;
        case '@grandparent':
            return element.parentElement?.parentElement;
        default:
            return selector ? element.getRootNode()?.querySelector?.(selector) : null;
    }
};

const changeClasses = (target, method, ...values) => {
    const classes = values.flatMap(splitClasses);

    if (classes.length) {
        target.classList[method](...classes);
    }
};

const animate = (target, { activeClass, beforeClass, legacyClass, afterClass }, entering, onEnd) => {
    motions.get(target)?.();
    const view = target.ownerDocument.defaultView;
    const slideDown = entering && splitClasses(activeClass).includes('slidedown');
    const previousMaxHeight = target.style.maxHeight;

    const before = new Map();

    getAnimations(view.getComputedStyle(target)).forEach(({ name }) => before.set(name, (before.get(name) || 0) + 1));
    changeClasses(target, 'remove', legacyClass, beforeClass);

    if (slideDown) {
        target.style.maxHeight = `${target.scrollHeight}px`;
    }

    changeClasses(target, 'add', activeClass);

    const started = getAnimations(view.getComputedStyle(target)).filter(({ name }) => {
        const count = before.get(name) || 0;

        if (count > 0) {
            before.set(name, count - 1);

            return false;
        }

        return true;
    });

    let pending = true;
    let timer;

    const finish = () => {
        if (!pending) {
            return;
        }

        pending = false;
        view.clearTimeout(timer);
        target.removeEventListener('animationend', onAnimation);
        target.removeEventListener('animationcancel', onAnimation);

        if (motions.get(target) === finish) {
            motions.delete(target);
        }

        changeClasses(target, 'remove', activeClass);
        changeClasses(target, 'add', afterClass);

        if (slideDown) {
            target.style.maxHeight = previousMaxHeight;
        }

        onEnd();
    };

    const onAnimation = (event) => {
        if (event.target !== target || event.pseudoElement) {
            return;
        }

        const index = started.findIndex(({ name }) => name === event.animationName);

        if (index >= 0) {
            started.splice(index, 1);

            if (!started.length) {
                finish();
            }
        }
    };

    if (activeClass && started.length) {
        motions.set(target, finish);
        target.addEventListener('animationend', onAnimation);
        target.addEventListener('animationcancel', onAnimation);
        timer = view.setTimeout(finish, Math.max(...started.map(({ time }) => time)) + 50);
    } else {
        finish();
    }

    return finish;
};

const isVisible = (target) => {
    const style = target.ownerDocument.defaultView.getComputedStyle(target);

    return style.display !== 'none' && style.visibility !== 'hidden';
};

export const StyleClass = React.forwardRef((inProps, ref) => {
    const props = StyleClassBase.getProps(inProps);
    const propsRef = React.useRef(props);
    const triggerRef = React.useRef(null);
    const targetRef = React.useRef(null);
    const motionRef = React.useRef(null);
    const outsideRef = React.useRef(null);

    propsRef.current = props;

    const removeOutsideListener = React.useCallback(() => {
        if (outsideRef.current) {
            const { document, listener } = outsideRef.current;

            document.removeEventListener('click', listener);
            outsideRef.current = null;
        }
    }, []);

    const applyVisibility = React.useCallback(
        (target, entering) => {
            const current = propsRef.current;
            const options = entering
                ? { activeClass: current.enterActiveClassName, beforeClass: current.enterFromClassName, legacyClass: current.enterClassName, afterClass: current.enterToClassName }
                : { activeClass: current.leaveActiveClassName, beforeClass: current.leaveFromClassName, legacyClass: current.leaveClassName, afterClass: current.leaveToClassName };

            motionRef.current?.();
            removeOutsideListener();

            // The target may be a static, fixed, or absolutely positioned panel.
            // Ownership is based on the click path, not its CSS positioning.
            if (entering && current.hideOnOutsideClick) {
                const trigger = triggerRef.current;
                const document = target.ownerDocument;

                const listener = (event) => {
                    const path = event.composedPath?.() || [];
                    const didClickInside = path.includes(trigger) || path.includes(target) || trigger?.contains(event.target) || target.contains(event.target);

                    if (propsRef.current.hideOnOutsideClick && !didClickInside && target.isConnected && isVisible(target)) {
                        applyVisibility(target, false);
                    }
                };

                outsideRef.current = { document, listener };
                document.addEventListener('click', listener);
            }

            motionRef.current = animate(target, options, entering, () => {
                motionRef.current = null;
            });
        },
        [removeOutsideListener]
    );

    const onClick = React.useCallback(() => {
        const current = propsRef.current;
        const trigger = triggerRef.current;
        const target = trigger && resolveTarget(trigger, current.selector);

        if (targetRef.current !== target) {
            motionRef.current?.();
            removeOutsideListener();
        }

        targetRef.current = target;

        if (!target) {
            return;
        }

        if (current.toggleClassName) {
            splitClasses(current.toggleClassName).forEach((value) => target.classList.toggle(value));
        } else {
            applyVisibility(target, !isVisible(target));
        }
    }, [applyVisibility, removeOutsideListener]);

    React.useEffect(() => {
        let cancelled = false;

        const synchronizeTrigger = () => {
            if (cancelled) {
                return;
            }

            const trigger = resolveElement(propsRef.current.nodeRef);

            if (trigger !== triggerRef.current) {
                triggerRef.current?.removeEventListener('click', onClick);
                motionRef.current?.();
                removeOutsideListener();
                targetRef.current = null;
                triggerRef.current = trigger?.addEventListener ? trigger : null;
                triggerRef.current?.addEventListener('click', onClick);
            }
        };

        synchronizeTrigger();
        // A sibling Mantle Button forwards its DOM ref in a passive effect.
        // Check once more after every component in the commit assigns its refs.
        Promise.resolve().then(synchronizeTrigger);

        return () => {
            cancelled = true;
        };
    });

    React.useEffect(
        () => () => {
            triggerRef.current?.removeEventListener('click', onClick);
            triggerRef.current = null;
            removeOutsideListener();
            motionRef.current?.();
            targetRef.current = null;
        },
        [onClick, removeOutsideListener]
    );

    React.useImperativeHandle(ref, () => ({
        props,
        getElement: () => triggerRef.current,
        getTarget: () => targetRef.current
    }));

    return props.children;
});

StyleClass.displayName = 'StyleClass';
