import * as React from 'react';
import MantleUI from '../api/Api';
import { useMountEffect, useStyle, useUnmountEffect, useUpdateEffect } from '../hooks/Hooks';
import { getThemeCompiler, Theme } from '../themebridge/themebridge';
import { encodeThemeId, useThemeId } from '../themes/ThemeScope';
import { ObjectUtils, classNames, mergeProps, withMantleClassNames } from '../utils/Utils';

const stylingMetadataNames = new Set(['dropdown', 'editor', 'inputtext']);

// Keep instance tokens available to the first client paint.
const useLocalThemeStyleEffect = React.useInsertionEffect ?? React.useEffect;

const baseStyle = `
.mantle-hidden-accessible {
    border: 0;
    clip: rect(0 0 0 0);
    height: 1px;
    margin: -1px;
    opacity: 0;
    overflow: hidden;
    padding: 0;
    pointer-events: none;
    position: absolute;
    white-space: nowrap;
    width: 1px;
}

.mantle-overflow-hidden {
    overflow: hidden;
    padding-right: var(--scrollbar-width);
}
`;

const buttonStyles = `
.mantle-button {
    margin: 0;
    display: inline-flex;
    cursor: pointer;
    user-select: none;
    align-items: center;
    vertical-align: bottom;
    text-align: center;
    overflow: hidden;
    position: relative;
}

.mantle-button-label {
    flex: 1 1 auto;
}

.mantle-button-icon {
    pointer-events: none;
}

.mantle-button-icon-right {
    order: 1;
}

.mantle-button:disabled {
    cursor: default;
}

.mantle-button-icon-only {
    justify-content: center;
}

.mantle-button-icon-only .mantle-button-label {
    display: none;
    visibility: hidden;
    width: 0;
    flex: 0 0 auto;
}

.mantle-button-vertical {
    flex-direction: column;
}

.mantle-button-icon-bottom {
    order: 2;
}

.mantle-button-group .mantle-button {
    margin: 0;
}

.mantle-button-group .mantle-button:not(:last-child) {
    border-inline-end: 0 none;
}

.mantle-button-group .mantle-button:not(:first-of-type):not(:last-of-type) {
    border-radius: 0;
}

.mantle-button-group .mantle-button:first-of-type {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
}

.mantle-button-group .mantle-button:last-of-type {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
}

.mantle-button-group .mantle-button:focus {
    position: relative;
    z-index: 1;
}

.mantle-button-group-single .mantle-button:first-of-type {
    border-start-end-radius: var(--border-radius) !important;
    border-end-end-radius: var(--border-radius) !important;
}

.mantle-button-group-single .mantle-button:last-of-type {
    border-start-start-radius: var(--border-radius) !important;
    border-end-start-radius: var(--border-radius) !important;
}
`;
const inputTextStyles = `
.mantle-inputtext {
    margin: 0;
}

:is(.mantle-fluid,.p-fluid) .mantle-inputtext {
    width: 100%;
}

/* InputGroup */
.mantle-inputgroup {
    display: flex;
    align-items: stretch;
    width: 100%;
}

.mantle-inputgroup-addon {
    display: flex;
    align-items: center;
    justify-content: center;
}

.mantle-inputgroup :is(.mantle-float-label,.p-float-label) {
    display: flex;
    align-items: stretch;
    width: 100%;
}

.mantle-inputgroup .mantle-inputtext,
:is(.mantle-fluid,.p-fluid) .mantle-inputgroup .mantle-inputtext,
.mantle-inputgroup .mantle-inputwrapper,
:is(.mantle-fluid,.p-fluid) .mantle-inputgroup .mantle-input {
    flex: 1 1 auto;
    width: 1%;
}

/* Floating Label */
:is(.mantle-float-label,.p-float-label) {
    display: block;
    position: relative;
}

:is(.mantle-float-label,.p-float-label) label {
    position: absolute;
    pointer-events: none;
    top: 50%;
    margin-top: -0.5rem;
    transition-property: all;
    transition-timing-function: ease;
    line-height: 1;
}

:is(.mantle-float-label,.p-float-label) textarea ~ label,
:is(.mantle-float-label,.p-float-label) .mantle-mention ~ label {
    top: 1rem;
}

:is(.mantle-float-label,.p-float-label) input:focus ~ label,
:is(.mantle-float-label,.p-float-label) input:-webkit-autofill ~ label,
:is(.mantle-float-label,.p-float-label) input.mantle-filled ~ label,
:is(.mantle-float-label,.p-float-label) textarea:focus ~ label,
:is(.mantle-float-label,.p-float-label) textarea.mantle-filled ~ label,
:is(.mantle-float-label,.p-float-label) .mantle-inputwrapper-focus ~ label,
:is(.mantle-float-label,.p-float-label) .mantle-inputwrapper-filled ~ label,
:is(.mantle-float-label,.p-float-label) .mantle-tooltip-target-wrapper ~ label {
    top: -0.75rem;
    font-size: 12px;
}

:is(.mantle-float-label,.p-float-label) .mantle-placeholder,
:is(.mantle-float-label,.p-float-label) input::placeholder,
:is(.mantle-float-label,.p-float-label) .mantle-inputtext::placeholder {
    opacity: 0;
    transition-property: all;
    transition-timing-function: ease;
}

:is(.mantle-float-label,.p-float-label) .mantle-focus .mantle-placeholder,
:is(.mantle-float-label,.p-float-label) input:focus::placeholder,
:is(.mantle-float-label,.p-float-label) .mantle-inputtext:focus::placeholder {
    opacity: 1;
    transition-property: all;
    transition-timing-function: ease;
}

.mantle-input-icon-left,
.mantle-input-icon-right {
    position: relative;
    display: inline-block;
}

.mantle-input-icon-left > i,
.mantle-input-icon-right > i,
.mantle-input-icon-left > svg,
.mantle-input-icon-right > svg,
.mantle-input-icon-left > .mantle-input-prefix,
.mantle-input-icon-right > .mantle-input-suffix {
    position: absolute;
    top: 50%;
    margin-top: -0.5rem;
}

:is(.mantle-fluid,.p-fluid) .mantle-input-icon-left,
:is(.mantle-fluid,.p-fluid) .mantle-input-icon-right {
    display: block;
    width: 100%;
}
`;
const iconStyles = `
.mantle-icon {
    display: inline-block;
}

.mantle-icon-spin {
    -webkit-animation: mantle-icon-spin 2s infinite linear;
    animation: mantle-icon-spin 2s infinite linear;
}

svg.mantle-icon {
    pointer-events: auto;
}

svg.mantle-icon g,
.mantle-disabled svg.mantle-icon {
    pointer-events: none;
}

@-webkit-keyframes mantle-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}

@keyframes mantle-icon-spin {
    0% {
        -webkit-transform: rotate(0deg);
        transform: rotate(0deg);
    }
    100% {
        -webkit-transform: rotate(359deg);
        transform: rotate(359deg);
    }
}
`;
const commonStyle = `
@layer primereact {
    .mantle-component, .mantle-component * {
        box-sizing: border-box;
    }

    .mantle-hidden {
        display: none;
    }

    .mantle-hidden-space {
        visibility: hidden;
    }

    .mantle-reset {
        margin: 0;
        padding: 0;
        border: 0;
        outline: 0;
        text-decoration: none;
        font-size: 100%;
        list-style: none;
    }

    .mantle-disabled, .mantle-disabled * {
        cursor: default;
        pointer-events: none;
        user-select: none;
    }

    .mantle-component-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }

    .mantle-unselectable-text {
        user-select: none;
    }

    .mantle-scrollbar-measure {
        width: 100px;
        height: 100px;
        overflow: scroll;
        position: absolute;
        top: -9999px;
    }

    @-webkit-keyframes mantle-fadein {
      0%   { opacity: 0; }
      100% { opacity: 1; }
    }
    @keyframes mantle-fadein {
      0%   { opacity: 0; }
      100% { opacity: 1; }
    }

    .mantle-link {
        text-align: left;
        background-color: transparent;
        margin: 0;
        padding: 0;
        border: none;
        cursor: pointer;
        user-select: none;
    }

    .mantle-link:disabled {
        cursor: default;
    }

    /* Non react overlay animations */
    .mantle-connected-overlay {
        opacity: 0;
        transform: scaleY(0.8);
        transition: transform .12s cubic-bezier(0, 0, 0.2, 1), opacity .12s cubic-bezier(0, 0, 0.2, 1);
    }

    .mantle-connected-overlay-visible {
        opacity: 1;
        transform: scaleY(1);
    }

    .mantle-connected-overlay-hidden {
        opacity: 0;
        transform: scaleY(1);
        transition: opacity .1s linear;
    }

    /* React based overlay animations */
    .mantle-connected-overlay-enter {
        opacity: 0;
        transform: scaleY(0.8);
    }

    .mantle-connected-overlay-enter-active {
        opacity: 1;
        transform: scaleY(1);
        transition: transform .12s cubic-bezier(0, 0, 0.2, 1), opacity .12s cubic-bezier(0, 0, 0.2, 1);
    }

    .mantle-connected-overlay-enter-done {
        transform: none;
    }

    .mantle-connected-overlay-exit {
        opacity: 1;
    }

    .mantle-connected-overlay-exit-active {
        opacity: 0;
        transition: opacity .1s linear;
    }

    /* Toggleable Content */
    .mantle-toggleable-content-enter {
        max-height: 0;
    }

    .mantle-toggleable-content-enter-active {
        overflow: hidden;
        max-height: 1000px;
        transition: max-height 1s ease-in-out;
    }

    .mantle-toggleable-content-enter-done {
        transform: none;
    }

    .mantle-toggleable-content-exit {
        max-height: 1000px;
    }

    .mantle-toggleable-content-exit-active {
        overflow: hidden;
        max-height: 0;
        transition: max-height 0.45s cubic-bezier(0, 1, 0, 1);
    }

    /* @todo Refactor */
    .mantle-menu .mantle-menuitem-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
        position: relative;
    }

    ${buttonStyles}
    ${inputTextStyles}
    ${iconStyles}
}
`;

export const ComponentBase = {
    cProps: undefined,
    cParams: undefined,
    cName: undefined,
    defaultProps: {
        dt: undefined,
        __mantleThemeInstance: undefined,
        pt: undefined,
        ptOptions: undefined,
        unstyled: false
    },
    context: {},
    globalCSS: undefined,
    classes: {},
    styles: '',
    extend: (props = {}) => {
        const css = props.css;
        const defaultProps = { ...props.defaultProps, ...ComponentBase.defaultProps };
        const inlineStyles = {};

        const getProps = (props, context = {}) => {
            ComponentBase.context = context;
            ComponentBase.cProps = props;
            const mergedProps = ObjectUtils.getMergedProps(props, defaultProps);

            ComponentBase.currentRender = { props: mergedProps, context };

            return mergedProps;
        };

        const getOtherProps = (props) => ObjectUtils.getDiffProps(props, defaultProps);

        const getPTValue = (obj = {}, key = '', params = {}, searchInDefaultPT = true) => {
            // obj either is the passthrough options or has a .pt property.
            if (obj.hasOwnProperty('pt') && obj.pt !== undefined) {
                obj = obj.pt;
            }

            const originalkey = key;
            const isNestedParam = /./g.test(originalkey) && !!params[originalkey.split('.')[0]];
            const fkey = isNestedParam ? ObjectUtils.toFlatCase(originalkey.split('.')[1]) : ObjectUtils.toFlatCase(originalkey);
            const hostName = params.hostName && ObjectUtils.toFlatCase(params.hostName);
            const componentName = hostName || (params.props && params.props.__TYPE && ObjectUtils.toFlatCase(params.props.__TYPE)) || '';
            const isTransition = fkey === 'transition';
            const datasetPrefix = 'data-pc-';

            const getHostInstance = (params) => {
                return params?.props ? (params.hostName ? (params.props.__TYPE === params.hostName ? params.props : getHostInstance(params.parent)) : params.parent) : undefined;
            };

            const getPropValue = (name) => {
                return params.props?.[name] || getHostInstance(params)?.[name];
            };

            ComponentBase.cParams = params;
            ComponentBase.cName = componentName;
            const { mergeSections = true, mergeProps: useMergeProps = false } = getPropValue('ptOptions') || ComponentBase.context.ptOptions || {};

            const getPTClassValue = (...args) => {
                const value = getOptionValue(...args);

                if (Array.isArray(value)) {
                    return { className: classNames(...value) };
                }

                if (ObjectUtils.isString(value)) {
                    return { className: value };
                }

                if (value?.hasOwnProperty('className') && Array.isArray(value.className)) {
                    return { className: classNames(...value.className) };
                }

                return value;
            };

            const globalPT = searchInDefaultPT ? (isNestedParam ? _useGlobalPT(getPTClassValue, originalkey, params) : _useDefaultPT(getPTClassValue, originalkey, params)) : undefined;
            const self = isNestedParam ? undefined : _usePT(_getPT(obj, componentName), getPTClassValue, originalkey, params, componentName);

            const datasetName = params.props && params.props.__parentMetadata ? ObjectUtils.toFlatCase(params.props.__TYPE) : componentName;
            const styledSection = (componentName === 'datascroller' && ['item', 'emptymessage'].includes(fkey)) || (componentName === 'terminal' && fkey === 'welcomemessage');
            const datasetProps = !isTransition && {
                ...(fkey === 'root' && { [datasetPrefix + 'name']: datasetName }),
                [datasetPrefix + 'section']: fkey,
                ...(fkey === 'root' && stylingMetadataNames.has(datasetName) && { 'data-mantle-name': datasetName }),
                ...(styledSection && { 'data-mantle-section': fkey })
            };

            return mergeSections || (!mergeSections && self)
                ? useMergeProps
                    ? mergeProps([globalPT, self, Object.keys(datasetProps).length ? datasetProps : {}], { classNameMergeFunction: ComponentBase.context.ptOptions?.classNameMergeFunction })
                    : { ...globalPT, ...self, ...(Object.keys(datasetProps).length ? datasetProps : {}) }
                : { ...self, ...(Object.keys(datasetProps).length ? datasetProps : {}) };
        };

        const setMetaData = (metadata = {}) => {
            const { props, state } = metadata;
            const render = ComponentBase.currentRender;
            const context = render?.context || ComponentBase.context;

            Object.defineProperty(metadata, 'themeInstance', { value: () => render?.themeInstance, configurable: true });
            // Capture this component's provider before another component changes
            // ComponentBase.context. Portal panels also retain this ptm closure.
            const themeScope = !props?.unstyled && context.themeScope;
            const ptm = (key = '', params = {}) => ({
                ...getPTValue((props || {}).pt, key, { ...metadata, ...params }),
                ...(key === 'root' && themeScope ? { 'data-mantle-theme-scope': themeScope } : {}),
                ...(key === 'root' && render?.themeRoot ? { 'data-mantle-theme-root': render.themeRoot } : {}),
                ...(key === 'root' && render?.themeInstance ? { 'data-mantle-theme-instance': render.themeInstance } : {})
            });
            const ptmo = (obj = {}, key = '', params = {}) => getPTValue(obj, key, params, false);

            const isUnstyled = () => {
                return context.unstyled || MantleUI.unstyled || props.unstyled;
            };

            const cx = (key = '', params = {}) => {
                return !isUnstyled() ? withMantleClassNames(getOptionValue(css && css.classes, key, { props, state, ...params })) : undefined;
            };

            const sx = (key = '', params = {}, when = true) => {
                if (when) {
                    const self = getOptionValue(css && css.inlineStyles, key, { props, state, ...params });
                    const base = getOptionValue(inlineStyles, key, { props, state, ...params });

                    return mergeProps([base, self], { classNameMergeFunction: ComponentBase.context.ptOptions?.classNameMergeFunction });
                }

                return undefined;
            };

            return { ptm, ptmo, sx, cx, isUnstyled };
        };

        return {
            getProps,
            getOtherProps,
            setMetaData,
            ...props,
            defaultProps
        };
    }
};

const getOptionValue = (obj, key = '', params = {}) => {
    const fKeys = String(ObjectUtils.toFlatCase(key)).split('.');
    const fKey = fKeys.shift();
    const matchedPTOption = ObjectUtils.isNotEmpty(obj) ? Object.keys(obj).find((k) => ObjectUtils.toFlatCase(k) === fKey) : '';

    return fKey ? (ObjectUtils.isObject(obj) ? getOptionValue(ObjectUtils.getItemValue(obj[matchedPTOption], params), fKeys.join('.'), params) : undefined) : ObjectUtils.getItemValue(obj, params);
};

const _getPT = (pt, key = '', callback) => {
    const _usept = pt?._usept;

    const getValue = (value, checkSameKey = false) => {
        const _value = callback ? callback(value) : value;
        const _key = ObjectUtils.toFlatCase(key);

        return (checkSameKey ? (_key !== ComponentBase.cName ? _value?.[_key] : undefined) : _value?.[_key]) ?? _value;
    };

    return ObjectUtils.isNotEmpty(_usept)
        ? {
              _usept,
              originalValue: getValue(pt.originalValue),
              value: getValue(pt.value)
          }
        : getValue(pt, true);
};

const _usePT = (pt, callback, key, params) => {
    const fn = (value) => callback(value, key, params);

    if (pt?.hasOwnProperty('_usept')) {
        const { mergeSections = true, mergeProps: useMergeProps = false, classNameMergeFunction } = pt._usept || ComponentBase.context.ptOptions || {};
        const originalValue = fn(pt.originalValue);
        const value = fn(pt.value);

        if (originalValue === undefined && value === undefined) {
            return undefined;
        } else if (ObjectUtils.isString(value)) {
            return value;
        } else if (ObjectUtils.isString(originalValue)) {
            return originalValue;
        }

        return mergeSections || (!mergeSections && value) ? (useMergeProps ? mergeProps([originalValue, value], { classNameMergeFunction }) : { ...originalValue, ...value }) : value;
    }

    return fn(pt);
};

const getGlobalPT = () => {
    return _getPT(ComponentBase.context.pt || MantleUI.pt, undefined, (value) => ObjectUtils.getItemValue(value, ComponentBase.cParams));
};

const getDefaultPT = () => {
    return _getPT(ComponentBase.context.pt || MantleUI.pt, undefined, (value) => getOptionValue(value, ComponentBase.cName, ComponentBase.cParams) || ObjectUtils.getItemValue(value, ComponentBase.cParams));
};

const _useGlobalPT = (callback, key, params) => {
    return _usePT(getGlobalPT(), callback, key, params);
};

const _useDefaultPT = (callback, key, params) => {
    return _usePT(getDefaultPT(), callback, key, params);
};

export const useHandleStyle = (styles, _isUnstyled = () => {}, config) => {
    const { name, styled = false, hostName = '' } = config;
    const render = ComponentBase.currentRender;

    // Cache only during render; the passive effect below writes owned sheets.
    render?.context.registerThemeComponent?.(name);

    useComponentTheme(render, name, _isUnstyled());

    React.useEffect(() => {
        render?.context.flushThemeComponents?.();
    });

    const globalCSS = _useGlobalPT(getOptionValue, 'global.css', ComponentBase.cParams);
    const componentName = ObjectUtils.toFlatCase(name);

    const { load: loadBaseStyle } = useStyle(baseStyle, { name: 'base', manual: true });
    const { load: loadCommonStyle } = useStyle(commonStyle, { name: 'common', manual: true });
    const { load: loadGlobalStyle } = useStyle(globalCSS, { name: 'global', manual: true });
    const { load: loadComponentStyle } = useStyle(styles, { name: name, manual: true });

    const hook = (hookName) => {
        if (!hostName) {
            const selfHook = _usePT(_getPT((ComponentBase.cProps || {}).pt, componentName), getOptionValue, `hooks.${hookName}`);
            const defaultHook = _useDefaultPT(getOptionValue, `hooks.${hookName}`);

            selfHook?.();
            defaultHook?.();
        }
    };

    hook('useMountEffect');
    useMountEffect(() => {
        // Load base and global styles first as they are always needed
        loadBaseStyle();
        loadGlobalStyle();

        // Only load additional styles if component is styled
        if (!_isUnstyled()) {
            // Load common styles shared across components
            loadCommonStyle();

            // Load component-specific styles if not explicitly styled
            if (!styled) {
                loadComponentStyle();
            }
        }
    });

    useUpdateEffect(() => {
        hook('useUpdateEffect');
    });

    useUnmountEffect(() => {
        hook('useUnmountEffect');
    });
};

const useComponentTheme = (render, name, unstyled) => {
    const id = useThemeId();
    const [, update] = React.useReducer((value) => value + 1, 0);
    const localId = id && `mantle-instance-${encodeThemeId(id)}`;
    const context = render?.context;
    const tokens = render?.props.dt;
    const preset = context?.theme?.preset || Theme.preset;
    const options = context?.theme?.preset ? context.theme.options || {} : Theme.options;
    const compiler = getThemeCompiler();
    const enabled = !unstyled && !!tokens && !!preset && !!localId && !!compiler;

    if (render) {
        // PT may label internal parts as `root` too. Only styled component
        // boundaries reset globally inherited instance tokens.
        render.themeRoot = !unstyled && !!preset && !context?.themeScope ? name.toLowerCase() : undefined;
        render.themeInstance = enabled ? localId : !unstyled ? render.props.__mantleThemeInstance || render.props.__parentMetadata?.parent?.themeInstance?.() : undefined;
    }

    React.useEffect(() => {
        if (!unstyled && !context?.theme?.preset) {
            return Theme.subscribe(update);
        }
    }, [unstyled, context?.theme?.preset]);

    useLocalThemeStyleEffect(() => {
        if (!enabled || typeof document === 'undefined') {
            return;
        }

        const ownerSelector = context?.themeScope ? `[data-mantle-theme-scope=${context.themeScope}]` : ':root';
        const selector = `${ownerSelector === ':root' ? '' : ownerSelector}[data-mantle-theme-instance=${localId}]`;
        const container = context?.styleContainer || options.styleContainer || document.head;
        const ownerDocument = container.ownerDocument || document;
        const containers = container.getRootNode()?.host ? [container, ownerDocument.head] : [container];
        const sheets = containers.map((target) => {
            const sheet = ownerDocument.createElement('style');

            sheet.setAttribute('data-mantle-theme-local', localId);

            if (context?.nonce || options.nonce) {
                sheet.setAttribute('nonce', context?.nonce || options.nonce);
            }

            target.appendChild(sheet);

            return sheet;
        });
        const css = compiler.createComponentCss(preset, name, tokens, { ...options, selector, ownerSelector });

        sheets.forEach((sheet) => (sheet.textContent = css));

        return () => {
            sheets.forEach((sheet) => sheet.remove());
        };
    });
};
