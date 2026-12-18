const fieldCss = ({ prefix, token, invalidToken = token, selector, hoverSelector, focusSelector, invalidSelector, disabledSelector, filledSelector, placeholderSelector }) => {
    const fieldValue = (property, defaultProperty = property, styleToken = token) => {
        const value = `var(--${prefix}-${styleToken}-${defaultProperty})`;

        if (token === 'inputmask-root' && defaultProperty === 'filled-background') {
            return `var(--${prefix}-inputmask-state-filled-background, ${value})`;
        }

        if (token === 'inputnumber-input' && defaultProperty === 'filled-background') {
            return `var(--${prefix}-inputnumber-state-filled-background, ${value})`;
        }

        return token === 'inputtext-root' ? `var(--${prefix}-inputtext-state-${property}, ${value})` : value;
    };

    const paddingValue = (axis) => {
        const value = `var(--${prefix}-${token}-padding-${axis})`;

        return token === 'inputtext-root' ? `var(--${prefix}-inputtext-size-padding-${axis}, ${value})` : value;
    };

    const invalidRing = `0 0 0 var(--${prefix}-focus-ring-width) var(--${prefix}-${invalidToken}-invalid-border-color)`;
    const invalidFocusShadow = `var(--${prefix}-${token}-invalid-focus-shadow, ${invalidRing})`;

    return `
${selector} {
    background: ${fieldValue('background')};
    border: var(--${prefix}-${token}-border-width) var(--${prefix}-${token}-border-style) ${fieldValue('border-color')};
    border-radius: var(--${prefix}-${token}-border-radius);
    color: ${fieldValue('color')};
    padding: ${paddingValue('y')} ${paddingValue('x')};
    transition: background var(--${prefix}-${token}-transition-duration), border-color var(--${prefix}-${token}-transition-duration), box-shadow var(--${prefix}-${token}-transition-duration);
}

${filledSelector} {
    background: ${fieldValue('background', 'filled-background')};
}

${hoverSelector} {
    border-color: var(--${prefix}-${token}-hover-border-color);
}

${focusSelector} {
    border-color: var(--${prefix}-${token}-focus-border-color);
    box-shadow: var(--${prefix}-${token}-focus-shadow);
    outline: 0;
}

${placeholderSelector} {
    color: var(--${prefix}-${token}-placeholder-color);
    opacity: var(--${prefix}-${token}-placeholder-opacity);
}

${invalidSelector.replaceAll('.mantle-invalid', '.mantle-invalid.mantle-invalid.mantle-invalid').replaceAll('[aria-invalid="true"]', '[aria-invalid="true"][aria-invalid="true"][aria-invalid="true"]')} {
    border-color: ${fieldValue('border-color', 'invalid-border-color', invalidToken)};
    --${prefix}-${token}-focus-border-color: var(--${prefix}-${invalidToken}-invalid-border-color);
    --${prefix}-${token}-focus-shadow: ${invalidFocusShadow};
}

${disabledSelector} {
    opacity: var(--${prefix}-${token}-disabled-opacity);
}
`;
};

const nativeFieldCss = ({ prefix, token, invalidToken, selector, root }) => {
    const wrapperFocus = root ? `,\n${root}:focus-within ${selector.split(' ').pop()}:enabled` : '';
    const wrapperInvalid = root ? `,\n${root}.mantle-invalid ${selector.split(' ').pop()},\n${root}.mantle-invalid ${selector.split(' ').pop()}:hover,\n${root}.mantle-invalid ${selector.split(' ').pop()}:focus` : '';

    return fieldCss({
        prefix,
        token,
        invalidToken,
        selector,
        hoverSelector: `${selector}:enabled:hover`,
        focusSelector: `${selector}:enabled:focus${wrapperFocus}`,
        invalidSelector: `${selector}.mantle-invalid,\n${selector}.mantle-invalid:hover,\n${selector}.mantle-invalid:focus,\n${selector}[aria-invalid="true"],\n${selector}[aria-invalid="true"]:hover,\n${selector}[aria-invalid="true"]:focus${wrapperInvalid}`,
        disabledSelector: `${selector}:disabled,\n${selector}.mantle-disabled`,
        filledSelector: `${selector}.mantle-variant-filled,\n:is(.mantle-input-filled,.p-input-filled) ${selector}`,
        placeholderSelector: `${selector}::placeholder`
    });
};

const panelCss = ({ prefix, component, selector }) => `
${selector} {
    background: var(--${prefix}-${component}-panel-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-${component}-panel-border-color);
    border-radius: var(--${prefix}-${component}-panel-border-radius);
    box-shadow: var(--${prefix}-${component}-panel-shadow);
    color: var(--${prefix}-${component}-panel-color);
    padding: var(--${prefix}-${component}-panel-padding);
}
`;

const buttonCss = ({ prefix, token, selector }) => `
${selector} {
    background: var(--${prefix}-${token}-background);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-${token}-border-color);
    border-radius: var(--${prefix}-${token}-border-radius);
    color: var(--${prefix}-${token}-color);
    padding: var(--${prefix}-${token}-padding);
    width: var(--${prefix}-${token}-width);
    transition: background var(--${prefix}-${token}-transition-duration), border-color var(--${prefix}-${token}-transition-duration), box-shadow var(--${prefix}-${token}-transition-duration);
}

${selector}:enabled:hover {
    background: var(--${prefix}-${token}-hover-background);
    border-color: var(--${prefix}-${token}-hover-border-color);
}

${selector}:enabled:active {
    background: var(--${prefix}-${token}-active-background);
    border-color: var(--${prefix}-${token}-active-border-color);
}

${selector}:enabled:focus-visible {
    box-shadow: var(--${prefix}-${token}-focus-shadow);
    outline: 0;
}

${selector}:disabled {
    opacity: var(--${prefix}-${token}-disabled-opacity);
}
`;

const inputNumberButtonSeverityCss = ({ prefix, selector }) =>
    ['secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast']
        .map((severity) => {
            const solid = selector + ':where(.mantle-button-' + severity + ':not(.mantle-button-text, .mantle-button-link, .mantle-button-outlined))';
            const token = '--' + prefix + '-button-' + severity + '-';
            const fallback = '--' + prefix + '-inputnumber-button-';
            const value = (name, fallbackName = name) => 'var(' + token + name + ', var(' + fallback + fallbackName + '))';
            const foreground = value('color');

            return [
                solid + ' { background: ' + value('background') + '; color: ' + foreground + '; border-color: ' + value('background', 'border-color') + '; }',
                solid + ':enabled:hover { background: ' + value('hover-background') + '; color: var(' + token + 'hover-color, ' + foreground + '); border-color: ' + value('hover-background', 'hover-border-color') + '; }',
                solid + ':enabled:active { background: ' + value('active-background') + '; color: var(' + token + 'active-color, ' + foreground + '); border-color: ' + value('active-background', 'active-border-color') + '; }'
            ].join('\n');
        })
        .join('\n\n');

const optionCss = ({ prefix, component, selector, selectedSelector }) => `
${selector} {
    background: var(--${prefix}-${component}-option-background);
    border-radius: var(--${prefix}-${component}-option-border-radius);
    color: var(--${prefix}-${component}-option-color);
    padding: var(--${prefix}-${component}-option-padding-y) var(--${prefix}-${component}-option-padding-x);
}

${selector}:not(.mantle-disabled):not([data-mantle-disabled="true"]):hover {
    background: var(--${prefix}-${component}-option-hover-background);
}

${selector}:not(.mantle-disabled):not([data-mantle-disabled="true"]).mantle-focus,
${selector}:not(.mantle-disabled):not([data-mantle-disabled="true"]):focus-visible {
    background: var(--${prefix}-${component}-option-focus-background);
}

${selectedSelector} {
    background: var(--${prefix}-${component}-option-selected-background);
    color: var(--${prefix}-${component}-option-selected-color);
}

${selectedSelector
    .split(',')
    .flatMap((selected) => [`${selected.trim()}:not(.mantle-disabled):not([data-mantle-disabled="true"]):hover`, `${selected.trim()}:not(.mantle-disabled):not([data-mantle-disabled="true"]).mantle-focus`])
    .join(',\n')} {
    background: var(--${prefix}-${component}-option-selected-focus-background);
    color: var(--${prefix}-${component}-option-selected-color);
}

${selector}.mantle-disabled,
${selector}[data-mantle-disabled="true"] {
    opacity: var(--${prefix}-${component}-option-disabled-opacity);
}
`;

const tokenCss = ({ prefix, component, selector, enabledRoot }) => `
${selector} {
    background: var(--${prefix}-${component}-token-background);
    border-radius: var(--${prefix}-${component}-token-border-radius);
    color: var(--${prefix}-${component}-token-color);
    gap: var(--${prefix}-${component}-token-gap);
    padding: var(--${prefix}-${component}-token-padding-y) var(--${prefix}-${component}-token-padding-x);
}

${enabledRoot} .p-${component}-token:hover {
    background: var(--${prefix}-${component}-token-hover-background);
}

${enabledRoot} .p-${component}-token:focus-within,
${enabledRoot} .p-${component}-token.mantle-focus,
${enabledRoot} .p-${component}-token[data-mantle-focused="true"] {
    background: var(--${prefix}-${component}-token-focus-background);
    box-shadow: var(--${prefix}-${component}-token-focus-shadow);
}

${selector} .p-${component}-token-icon {
    color: var(--${prefix}-${component}-token-icon-color);
}

${enabledRoot} .p-${component}-token-icon:hover {
    color: var(--${prefix}-${component}-token-icon-hover-color);
}

${enabledRoot} .p-${component}-token-icon:focus-visible {
    box-shadow: var(--${prefix}-${component}-token-icon-focus-shadow);
    outline: 0;
}
`;

/** Flat component rules are scoped by the Mantle theme engine. */
export const FormsCss = ({ prefix = 'mantle' } = {}) => {
    const nativeFields = [
        { token: 'inputtext-root', selector: '.mantle-inputtext' },
        { token: 'inputmask-root', selector: '.mantle-inputmask.mantle-inputtext' },
        { token: 'inputtextarea-root', selector: '.mantle-inputtextarea.mantle-inputtext' },
        { token: 'inputnumber-input', invalidToken: 'inputnumber-root', selector: '.mantle-inputnumber .mantle-inputnumber-input', root: '.mantle-inputnumber' },
        { token: 'inputotp-input', selector: '.mantle-inputotp .mantle-inputotp-input' },
        { token: 'password-input', selector: '.mantle-password .mantle-password-input', root: '.mantle-password' },
        { token: 'autocomplete-input', selector: '.mantle-autocomplete .mantle-autocomplete-input', root: '.mantle-autocomplete' },
        { token: 'mention-input', selector: '.mantle-mention .mantle-mention-input', root: '.mantle-mention' }
    ];
    const autocompleteContainer = '.mantle-autocomplete .mantle-autocomplete-multiple-container';
    const chipsContainer = '.mantle-chips .mantle-chips-multiple-container';
    const autocompleteOption = '.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item';
    const mentionOption = '.mantle-mention-panel .mantle-mention-items .mantle-mention-item';

    return `
${nativeFields.map(({ selector }) => selector).join(',\n')} {
    font-family: var(--${prefix}-typography-font-family);
    font-size: var(--${prefix}-inputtext-size-font, var(--${prefix}-typography-font-size));
}
${nativeFields.map((field) => nativeFieldCss({ prefix, ...field })).join('\n')}
.mantle-inputmask.mantle-inputtext.mantle-variant-filled:enabled:focus,
:is(.mantle-input-filled,.p-input-filled) .mantle-inputmask.mantle-inputtext:enabled:focus {
    --${prefix}-inputmask-state-filled-background: var(--${prefix}-inputmask-root-filled-focus-background);
}

.mantle-inputnumber .mantle-inputnumber-input.mantle-variant-filled:where(:not(.mantle-inputnumber-explicit-outlined)):enabled:focus,
:is(.mantle-input-filled,.p-input-filled) .mantle-inputnumber .mantle-inputnumber-input:where(:not(.mantle-inputnumber-explicit-outlined)):enabled:focus {
    --${prefix}-inputnumber-state-filled-background: var(--${prefix}-inputnumber-input-filled-focus-background);
}

${fieldCss({
    prefix,
    token: 'autocomplete-multiple-container',
    selector: autocompleteContainer,
    hoverSelector: `${autocompleteContainer}:not(.mantle-disabled):hover`,
    focusSelector: `${autocompleteContainer}:not(.mantle-disabled).mantle-focus,\n${autocompleteContainer}:not(.mantle-disabled)[data-mantle-focus="true"],\n${autocompleteContainer}:not(.mantle-disabled):focus-within`,
    invalidSelector: `.mantle-autocomplete.mantle-invalid .mantle-autocomplete-multiple-container,\n.mantle-autocomplete.mantle-invalid .mantle-autocomplete-multiple-container:hover,\n.mantle-autocomplete.mantle-invalid .mantle-autocomplete-multiple-container.mantle-focus,\n.mantle-autocomplete.mantle-invalid .mantle-autocomplete-multiple-container[data-mantle-focus="true"],\n.mantle-autocomplete.mantle-invalid .mantle-autocomplete-multiple-container:focus-within`,
    disabledSelector: `${autocompleteContainer}.mantle-disabled`,
    filledSelector: `${autocompleteContainer}.mantle-variant-filled,\n:is(.mantle-input-filled,.p-input-filled) ${autocompleteContainer}`,
    placeholderSelector: `${autocompleteContainer} .mantle-autocomplete-input-token input::placeholder`
})}
${fieldCss({
    prefix,
    token: 'chips-multiple-container',
    invalidToken: 'chips-root',
    selector: chipsContainer,
    hoverSelector: `.mantle-chips:not(.mantle-disabled) .mantle-chips-multiple-container:hover`,
    focusSelector: `.mantle-chips:not(.mantle-disabled).mantle-focus .mantle-chips-multiple-container,\n.mantle-chips:not(.mantle-disabled) .mantle-chips-multiple-container[data-mantle-focus="true"],\n.mantle-chips:not(.mantle-disabled) .mantle-chips-multiple-container:focus-within`,
    invalidSelector: `.mantle-chips.mantle-invalid .mantle-chips-multiple-container,\n.mantle-chips.mantle-invalid .mantle-chips-multiple-container:hover,\n.mantle-chips.mantle-invalid.mantle-focus .mantle-chips-multiple-container,\n.mantle-chips.mantle-invalid .mantle-chips-multiple-container[data-mantle-focus="true"],\n.mantle-chips.mantle-invalid .mantle-chips-multiple-container:focus-within`,
    disabledSelector: `.mantle-chips.mantle-disabled .mantle-chips-multiple-container`,
    filledSelector: `${chipsContainer}.mantle-variant-filled,\n:is(.mantle-input-filled,.p-input-filled) ${chipsContainer}`,
    placeholderSelector: `${chipsContainer} .mantle-chips-input-token input::placeholder`
})}

.mantle-inputnumber:has(.mantle-inputnumber-input:disabled) {
    opacity: var(--${prefix}-inputnumber-root-disabled-opacity);
}

.mantle-inputotp:has(.mantle-inputotp-input:disabled) {
    opacity: var(--${prefix}-inputotp-root-disabled-opacity);
}

.mantle-password:has(.mantle-password-input:disabled) {
    opacity: var(--${prefix}-password-root-disabled-opacity);
}

.mantle-autocomplete:has(> .mantle-autocomplete-input:disabled),
.mantle-autocomplete:has(> .mantle-autocomplete-multiple-container .mantle-autocomplete-input-token input:disabled) {
    opacity: var(--${prefix}-autocomplete-root-disabled-opacity);
}

.mantle-chips.mantle-disabled {
    opacity: var(--${prefix}-chips-root-disabled-opacity);
}

.mantle-mention:has(.mantle-mention-input:disabled) {
    opacity: var(--${prefix}-mention-root-disabled-opacity);
}

.mantle-inputnumber.mantle-invalid .mantle-inputnumber-input,
.mantle-inputnumber.mantle-invalid .mantle-inputnumber-input:hover,
.mantle-inputnumber.mantle-invalid .mantle-inputnumber-input:focus {
    border-color: var(--${prefix}-inputnumber-root-invalid-border-color);
}

.mantle-chips.mantle-invalid .mantle-chips-multiple-container,
.mantle-chips.mantle-invalid .mantle-chips-multiple-container:hover,
.mantle-chips.mantle-invalid.mantle-focus .mantle-chips-multiple-container,
.mantle-chips.mantle-invalid .mantle-chips-multiple-container[data-mantle-focus="true"],
.mantle-chips.mantle-invalid .mantle-chips-multiple-container:focus-within {
    border-color: var(--${prefix}-chips-root-invalid-border-color);
}

.mantle-mention.mantle-invalid .mantle-mention-input,
.mantle-mention.mantle-invalid .mantle-mention-input:hover,
.mantle-mention.mantle-invalid .mantle-mention-input:focus {
    border-color: var(--${prefix}-mention-root-invalid-border-color);
}

.mantle-inputotp {
    display: inline-flex;
    align-items: center;
    gap: var(--${prefix}-inputotp-root-gap);
}

.mantle-inputotp .mantle-inputotp-input {
    width: var(--${prefix}-inputotp-input-width);
    text-align: center;
}

.mantle-password .mantle-icon-field-right .mantle-password-input {
    padding-right: var(--${prefix}-password-input-icon-padding);
}

.mantle-password .mantle-icon-field-left .mantle-password-input {
    padding-left: var(--${prefix}-password-input-icon-padding);
}

.mantle-password .mantle-password-show-icon,
.mantle-password .mantle-password-hide-icon {
    color: var(--${prefix}-password-icon-color);
}

.mantle-password:not(:has(.mantle-password-input:disabled)) .mantle-password-show-icon:hover,
.mantle-password:not(:has(.mantle-password-input:disabled)) .mantle-password-hide-icon:hover {
    color: var(--${prefix}-password-icon-hover-color);
}

.mantle-password:not(:has(.mantle-password-input:disabled)) .mantle-password-show-icon:focus-visible,
.mantle-password:not(:has(.mantle-password-input:disabled)) .mantle-password-hide-icon:focus-visible {
    box-shadow: var(--${prefix}-password-icon-focus-shadow);
    outline: 0;
}

.mantle-autocomplete .mantle-autocomplete-multiple-container {
    box-sizing: border-box;
    min-block-size: max(
        calc(1lh + (var(--${prefix}-autocomplete-input-padding-y) + var(--${prefix}-autocomplete-input-border-width)) * 2),
        calc(1lh + (var(--${prefix}-autocomplete-token-padding-y) + var(--${prefix}-autocomplete-multiple-container-padding-y) + var(--${prefix}-autocomplete-multiple-container-border-width)) * 2)
    );
    gap: var(--${prefix}-autocomplete-multiple-container-gap);
}

.mantle-chips .mantle-chips-multiple-container {
    box-sizing: border-box;
    min-block-size: var(--${prefix}-chips-multiple-container-min-height);
    gap: var(--${prefix}-chips-multiple-container-gap);
}

.mantle-autocomplete .mantle-autocomplete-multiple-container .mantle-autocomplete-input-token input {
    font: inherit;
    background: var(--${prefix}-autocomplete-multiple-input-background);
    border: 0;
    border-radius: 0;
    box-shadow: none;
    color: var(--${prefix}-autocomplete-multiple-input-color);
    outline: 0;
    padding: 0;
    opacity: 1;
}

.mantle-autocomplete .mantle-autocomplete-multiple-container .mantle-autocomplete-input-token input::placeholder {
    color: var(--${prefix}-autocomplete-multiple-input-placeholder-color);
}

.mantle-chips .mantle-chips-multiple-container .mantle-chips-input-token input {
    background: var(--${prefix}-chips-input-background);
    border: 0;
    border-radius: 0;
    box-shadow: none;
    color: var(--${prefix}-chips-input-color);
    outline: 0;
    padding: 0;
    opacity: 1;
}

.mantle-chips .mantle-chips-multiple-container .mantle-chips-input-token input::placeholder {
    color: var(--${prefix}-chips-input-placeholder-color);
}

.mantle-autocomplete .mantle-autocomplete-loader {
    color: var(--${prefix}-autocomplete-loader-color);
    inset-inline-end: var(--${prefix}-autocomplete-input-padding-x, .75rem);
}

.mantle-autocomplete.mantle-autocomplete-multiple .mantle-autocomplete-loader {
    inset-inline-end: var(--${prefix}-autocomplete-multiple-container-padding-x, .75rem);
}

${buttonCss({ prefix, token: 'inputnumber-button', selector: '.mantle-inputnumber .mantle-inputnumber-button.mantle-button.mantle-button.mantle-button' })}
${inputNumberButtonSeverityCss({ prefix, selector: '.mantle-inputnumber .mantle-inputnumber-button.mantle-button.mantle-button.mantle-button' })}
${buttonCss({ prefix, token: 'autocomplete-dropdown', selector: '.mantle-autocomplete .mantle-autocomplete-dropdown.mantle-button.mantle-button.mantle-button' })}

/* Keep the corner and padding structure of joined legacy controls. */
.mantle-inputnumber.mantle-inputnumber-buttons-stacked .mantle-inputnumber-input {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-stacked .mantle-inputnumber-button-up.mantle-button.mantle-button {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    padding: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-stacked .mantle-inputnumber-button-down.mantle-button.mantle-button {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
    border-bottom-left-radius: 0;
    padding: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-horizontal .mantle-inputnumber-input,
.mantle-inputnumber.mantle-inputnumber-buttons-vertical .mantle-inputnumber-input {
    border-radius: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-horizontal .mantle-inputnumber-button-up.mantle-button.mantle-button {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-horizontal .mantle-inputnumber-button-down.mantle-button.mantle-button {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
}

.mantle-inputnumber.mantle-inputnumber-buttons-vertical .mantle-inputnumber-button-up.mantle-button.mantle-button {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    width: 100%;
}

.mantle-inputnumber.mantle-inputnumber-buttons-vertical .mantle-inputnumber-button-down.mantle-button.mantle-button {
    border-top-left-radius: 0;
    border-top-right-radius: 0;
    width: 100%;
}

.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-input.mantle-inputtext,
.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-multiple-container.mantle-inputtext {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
}

.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-dropdown.mantle-button.mantle-button {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
}

/* The joined input and trigger have one field boundary and focus indicator. */
.mantle-autocomplete.mantle-autocomplete-dd {
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-autocomplete-input-border-color);
    border-radius: var(--${prefix}-autocomplete-input-border-radius);
    transition: border-color var(--${prefix}-autocomplete-input-transition-duration), box-shadow var(--${prefix}-autocomplete-input-transition-duration);
}

.mantle-autocomplete.mantle-autocomplete-dd:not(:has(:disabled)):not(.mantle-invalid):hover {
    border-color: var(--${prefix}-autocomplete-input-hover-border-color);
}

.mantle-autocomplete.mantle-autocomplete-dd:not(:has(:disabled)):not(.mantle-invalid):focus-within {
    border-color: var(--${prefix}-autocomplete-input-focus-border-color);
    box-shadow: var(--${prefix}-autocomplete-input-focus-shadow);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple {
    border-radius: var(--${prefix}-autocomplete-multiple-container-border-radius);
    transition: border-color var(--${prefix}-autocomplete-multiple-container-transition-duration), box-shadow var(--${prefix}-autocomplete-multiple-container-transition-duration);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple:not(.mantle-invalid) {
    border-color: var(--${prefix}-autocomplete-multiple-container-border-color);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple:not(:has(:disabled)):not(.mantle-invalid):hover {
    border-color: var(--${prefix}-autocomplete-multiple-container-hover-border-color);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple:not(:has(:disabled)):not(.mantle-invalid):focus-within {
    border-color: var(--${prefix}-autocomplete-multiple-container-focus-border-color);
    box-shadow: var(--${prefix}-autocomplete-multiple-container-focus-shadow);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-invalid {
    border-color: var(--${prefix}-autocomplete-root-invalid-border-color);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-invalid:focus-within {
    box-shadow: 0 0 0 1px var(--${prefix}-autocomplete-root-invalid-border-color);
}

.mantle-autocomplete.mantle-autocomplete-dd:not(.mantle-autocomplete-multiple) {
    border-width: var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-border-width));
}

.mantle-autocomplete.mantle-autocomplete-dd:not(.mantle-autocomplete-multiple):not(:has(:disabled)):not(.mantle-invalid):focus-within {
    box-shadow: var(--${prefix}-autocomplete-root-joined-focus-shadow, var(--${prefix}-autocomplete-input-focus-shadow));
}

.mantle-autocomplete.mantle-autocomplete-dd:not(.mantle-autocomplete-multiple).mantle-invalid:focus-within {
    box-shadow: var(--${prefix}-autocomplete-root-joined-focus-shadow, 0 0 0 1px var(--${prefix}-autocomplete-root-invalid-border-color));
}

.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-input.mantle-inputtext {
    border-width: var(--${prefix}-autocomplete-input-joined-border-width);
    box-shadow: none;
}

.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-input.mantle-inputtext:enabled:focus {
    box-shadow: var(--${prefix}-autocomplete-input-joined-focus-shadow);
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-invalid > .mantle-autocomplete-input.mantle-inputtext:enabled:focus,
.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-input.mantle-invalid.mantle-inputtext:enabled:focus,
.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-input.mantle-inputtext[aria-invalid="true"]:enabled:focus {
    box-shadow: var(--${prefix}-autocomplete-input-joined-invalid-focus-shadow);
}

.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-multiple-container.mantle-inputtext,
.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-multiple-container.mantle-inputtext:focus-within,
.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-multiple-container.mantle-inputtext.mantle-focus {
    border: 0;
    box-shadow: none;
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled)) {
    --${prefix}-autocomplete-joined-invalid-outer-width: var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-border-width));
    border-width: var(--${prefix}-autocomplete-joined-invalid-outer-width);
    border-color: var(--${prefix}-autocomplete-multiple-container-invalid-border-color);
}
.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled)):focus-within {
    box-shadow: var(--${prefix}-autocomplete-root-joined-focus-shadow, 0 0 0 1px var(--${prefix}-autocomplete-multiple-container-invalid-border-color));
}
.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled)) > .mantle-autocomplete-multiple-container.mantle-inputtext {
    border-width: max(0px, calc(var(--${prefix}-autocomplete-multiple-container-border-width) - var(--${prefix}-autocomplete-joined-invalid-outer-width)));
    border-style: var(--${prefix}-border-style);
    border-color: var(--${prefix}-autocomplete-multiple-container-invalid-border-color);
}
.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled)) > .mantle-autocomplete-multiple-container.mantle-inputtext:has(.mantle-autocomplete-input-token input:focus) {
    box-shadow: var(--${prefix}-autocomplete-multiple-container-joined-invalid-focus-shadow, none);
}
/* A chip or trigger must retain visible focus after its old shared wrapper halo moved inward. */
.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled))
    :is(.mantle-autocomplete-token-icon, .mantle-autocomplete-dropdown.mantle-button):focus-visible {
    outline-style: solid;
    outline-color: currentColor;
    outline-width: clamp(
        0px,
        calc((var(--${prefix}-border-width) - var(--${prefix}-autocomplete-joined-invalid-outer-width)) * 2),
        2px
    );
    outline-offset: -2px;
}
.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled))
    .mantle-autocomplete-token-icon:focus-visible {
    outline-offset: 2px;
}
@media (forced-colors: active) {
    .mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled))
        > .mantle-autocomplete-multiple-container.mantle-inputtext:has(.mantle-autocomplete-input-token input:focus-visible) {
        outline: 2px solid Highlight;
        outline-offset: 2px;
    }

    .mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple.mantle-invalid:not(:has(:disabled))
        :is(.mantle-autocomplete-token-icon, .mantle-autocomplete-dropdown.mantle-button):focus-visible {
        outline-width: 2px;
        outline-color: Highlight;
    }
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple > .mantle-autocomplete-dropdown.mantle-button.mantle-button.mantle-button {
    border: 0;
    box-shadow: none;
}

.mantle-autocomplete.mantle-autocomplete-dd:not(.mantle-autocomplete-multiple) > .mantle-autocomplete-dropdown.mantle-button.mantle-button.mantle-button {
    border-width: var(--${prefix}-autocomplete-dropdown-joined-border-width, 0px);
    box-shadow: none;
}

.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-input.mantle-inputtext {
    border-top-left-radius: max(0px, calc(var(--${prefix}-autocomplete-input-border-radius) - var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-autocomplete-input-border-width))));
    border-bottom-left-radius: max(0px, calc(var(--${prefix}-autocomplete-input-border-radius) - var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-border-width))));
}

.mantle-autocomplete.mantle-autocomplete-dd > .mantle-autocomplete-multiple-container.mantle-inputtext {
    border-top-left-radius: max(0px, calc(var(--${prefix}-autocomplete-multiple-container-border-radius) - var(--${prefix}-border-width)));
    border-bottom-left-radius: max(0px, calc(var(--${prefix}-autocomplete-multiple-container-border-radius) - var(--${prefix}-border-width)));
}

.mantle-autocomplete.mantle-autocomplete-dd:not(.mantle-autocomplete-multiple) > .mantle-autocomplete-dropdown.mantle-button.mantle-button.mantle-button {
    border-top-right-radius: max(0px, calc(var(--${prefix}-autocomplete-input-border-radius) - var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-border-width))));
    border-bottom-right-radius: max(0px, calc(var(--${prefix}-autocomplete-input-border-radius) - var(--${prefix}-autocomplete-root-joined-border-width, var(--${prefix}-border-width))));
}

.mantle-autocomplete.mantle-autocomplete-dd.mantle-autocomplete-multiple > .mantle-autocomplete-dropdown.mantle-button.mantle-button.mantle-button {
    border-top-right-radius: max(0px, calc(var(--${prefix}-autocomplete-multiple-container-border-radius) - var(--${prefix}-border-width)));
    border-bottom-right-radius: max(0px, calc(var(--${prefix}-autocomplete-multiple-container-border-radius) - var(--${prefix}-border-width)));
}

.mantle-autocomplete.mantle-autocomplete-dd:has(:disabled) {
    opacity: var(--${prefix}-autocomplete-root-disabled-opacity);
}

.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-input:disabled,
.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-multiple-container.mantle-disabled {
    opacity: 1;
}

/* A resting floating label occupies the native placeholder position. */
:is(.mantle-float-label,.p-float-label) :is(input, textarea):not(:focus)::placeholder {
    opacity: 0;
}

/* Keep the focused field's halo above adjacent add-ons. */
.mantle-inputgroup .mantle-inputtext:focus {
    z-index: 1;
}

.mantle-inputgroup > .mantle-inputgroup-addon {
    background: var(--${prefix}-inputgroup-addon-background);
    color: var(--${prefix}-inputgroup-addon-color);
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-inputgroup-addon-border-color);
    box-sizing: border-box;
    min-width: var(--${prefix}-inputgroup-addon-min-width);
    padding: var(--${prefix}-inputgroup-addon-padding-y) var(--${prefix}-inputgroup-addon-padding-x);
}

/* Adjacent add-ons share one divider; a preceding control already owns the seam. */
.mantle-inputgroup > :not(.mantle-inputgroup-addon) + .mantle-inputgroup-addon {
    border-inline-start: 0;
}

.mantle-inputgroup > .mantle-inputgroup-addon:not(:last-child) {
    border-inline-end: 0;
}

.mantle-inputgroup > .mantle-inputgroup-addon:first-child {
    border-start-start-radius: var(--${prefix}-form-field-border-radius);
    border-end-start-radius: var(--${prefix}-form-field-border-radius);
}

.mantle-inputgroup > .mantle-inputgroup-addon:last-child {
    border-start-end-radius: var(--${prefix}-form-field-border-radius);
    border-end-end-radius: var(--${prefix}-form-field-border-radius);
}

.mantle-inputgroup > .mantle-inputtext.mantle-inputtext,
.mantle-inputgroup > .mantle-inputwrapper > .mantle-inputtext.mantle-inputtext,
.mantle-inputgroup > :is(.mantle-float-label,.p-float-label) > .mantle-inputtext.mantle-inputtext {
    border-radius: 0;
}

.mantle-inputgroup > .mantle-inputtext.mantle-inputtext:first-child,
.mantle-inputgroup > .mantle-inputwrapper:first-child > .mantle-inputtext.mantle-inputtext,
.mantle-inputgroup > :is(.mantle-float-label,.p-float-label):first-child > .mantle-inputtext.mantle-inputtext {
    border-start-start-radius: var(--${prefix}-form-field-border-radius);
    border-end-start-radius: var(--${prefix}-form-field-border-radius);
}

.mantle-inputgroup > .mantle-inputtext.mantle-inputtext:last-child,
.mantle-inputgroup > .mantle-inputwrapper:last-child > .mantle-inputtext.mantle-inputtext,
.mantle-inputgroup > :is(.mantle-float-label,.p-float-label):last-child > .mantle-inputtext.mantle-inputtext {
    border-start-end-radius: var(--${prefix}-form-field-border-radius);
    border-end-end-radius: var(--${prefix}-form-field-border-radius);
}

${tokenCss({ prefix, component: 'autocomplete', selector: '.mantle-autocomplete .mantle-autocomplete-multiple-container .mantle-autocomplete-token', enabledRoot: '.mantle-autocomplete .mantle-autocomplete-multiple-container:not(.mantle-disabled)' })}
${tokenCss({ prefix, component: 'chips', selector: '.mantle-chips .mantle-chips-multiple-container .mantle-chips-token', enabledRoot: '.mantle-chips:not(.mantle-disabled)' })}
${panelCss({ prefix, component: 'password', selector: '.mantle-password-panel' })}
${panelCss({ prefix, component: 'autocomplete', selector: '.mantle-autocomplete-panel' })}
${panelCss({ prefix, component: 'mention', selector: '.mantle-mention-panel' })}
${optionCss({ prefix, component: 'autocomplete', selector: autocompleteOption, selectedSelector: `${autocompleteOption}.mantle-highlight,\n${autocompleteOption}.selected,\n${autocompleteOption}[aria-selected="true"]` })}
${optionCss({ prefix, component: 'mention', selector: mentionOption, selectedSelector: `${mentionOption}.mantle-highlight,\n${mentionOption}[aria-selected="true"]` })}

.mantle-autocomplete-panel .mantle-autocomplete-items .mantle-autocomplete-item-group {
    background: var(--${prefix}-autocomplete-option-group-background);
    border-radius: var(--${prefix}-autocomplete-option-border-radius);
    color: var(--${prefix}-autocomplete-option-group-color);
    padding: var(--${prefix}-autocomplete-option-padding-y) var(--${prefix}-autocomplete-option-padding-x);
}

.mantle-autocomplete-panel .mantle-autocomplete-footer {
    border-top: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-autocomplete-footer-border-color);
    color: var(--${prefix}-autocomplete-footer-color);
    padding: var(--${prefix}-autocomplete-footer-padding);
}

.mantle-password-panel .mantle-password-meter {
    background: var(--${prefix}-password-meter-background);
    border-radius: var(--${prefix}-password-meter-border-radius);
    height: var(--${prefix}-password-meter-height);
    margin-bottom: var(--${prefix}-password-meter-margin-bottom);
}

.mantle-password-panel .mantle-password-strength {
    border-radius: var(--${prefix}-password-meter-border-radius);
    transition: width var(--${prefix}-password-meter-transition-duration) ease-in-out, background var(--${prefix}-password-meter-transition-duration);
}

.mantle-password-panel .mantle-password-strength.weak {
    background: var(--${prefix}-password-meter-weak-background);
}

.mantle-password-panel .mantle-password-strength.medium {
    background: var(--${prefix}-password-meter-medium-background);
}

.mantle-password-panel .mantle-password-strength.strong {
    background: var(--${prefix}-password-meter-strong-background);
}

.mantle-password-panel .mantle-password-info {
    color: var(--${prefix}-password-info-color);
}

.mantle-password-panel .mantle-password-info.weak {
    color: var(--${prefix}-password-info-weak-color);
}

.mantle-password-panel .mantle-password-info.medium {
    color: var(--${prefix}-password-info-medium-color);
}

.mantle-password-panel .mantle-password-info.strong {
    color: var(--${prefix}-password-info-strong-color);
}
`;
};
