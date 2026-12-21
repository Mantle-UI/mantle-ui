export const InputTextAppearanceCss = ({ prefix }) => `.mantle-inputtext {
    --${prefix}-inputtext-state-background: initial;
    --${prefix}-inputtext-state-border-color: initial;
    --${prefix}-inputtext-state-color: initial;
    background: var(--${prefix}-inputtext-state-background, var(--${prefix}-inputtext-root-background));
    border: var(--${prefix}-border-width) var(--${prefix}-border-style) var(--${prefix}-inputtext-state-border-color, var(--${prefix}-inputtext-root-border-color));
    border-radius: var(--${prefix}-inputtext-root-border-radius);
    color: var(--${prefix}-inputtext-state-color, var(--${prefix}-inputtext-root-color));
    padding: var(--${prefix}-inputtext-size-padding-y, var(--${prefix}-inputtext-root-padding-y))
        var(--${prefix}-inputtext-size-padding-x, var(--${prefix}-inputtext-root-padding-x));
    transition: border-color var(--${prefix}-transition-duration);
}

.mantle-inputtext:enabled:hover {
    border-color: var(--${prefix}-inputtext-root-hover-border-color);
}

.mantle-inputtext.mantle-inputtext-sm[data-mantle-name="inputtext"] {
    --${prefix}-inputtext-size-font: var(--${prefix}-inputtext-small-font-size);
    --${prefix}-inputtext-size-padding-y: var(--${prefix}-inputtext-small-padding-y);
    --${prefix}-inputtext-size-padding-x: var(--${prefix}-inputtext-small-padding-x);
}

.mantle-inputtext.mantle-inputtext-lg[data-mantle-name="inputtext"] {
    --${prefix}-inputtext-size-font: var(--${prefix}-inputtext-large-font-size);
    --${prefix}-inputtext-size-padding-y: var(--${prefix}-inputtext-large-padding-y);
    --${prefix}-inputtext-size-padding-x: var(--${prefix}-inputtext-large-padding-x);
}

.mantle-inputtext:enabled:focus {
    border-color: var(--${prefix}-inputtext-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-inputtext-root-focus-border-color);
    outline: 0;
}

.mantle-inputtext::placeholder {
    color: var(--${prefix}-inputtext-root-placeholder-color);
}

.mantle-inputtext.mantle-invalid,
.mantle-inputtext.mantle-invalid:enabled:hover,
.mantle-inputtext.mantle-invalid:enabled:focus {
    border-color: var(--${prefix}-inputtext-state-border-color, var(--${prefix}-inputtext-root-invalid-border-color));
}

.mantle-inputtext.mantle-variant-filled,
:is(.mantle-input-filled,.p-input-filled) .mantle-inputtext {
    background: var(--${prefix}-inputtext-state-background, var(--${prefix}-inputtext-root-filled-background));
}

.mantle-inputtext[data-mantle-standalone-inputtext]:where(:not(.mantle-inputotp-input)).mantle-variant-filled:enabled:focus,
:is(.mantle-input-filled,.p-input-filled) .mantle-inputtext[data-mantle-standalone-inputtext]:where(:not(.mantle-inputotp-input)):enabled:focus {
    --${prefix}-inputtext-state-background: var(--${prefix}-inputtext-root-filled-focus-background);
}

.mantle-inputtext:disabled,
.mantle-inputtext.mantle-disabled {
    --${prefix}-inputtext-state-background: var(--${prefix}-inputtext-root-disabled-background);
    --${prefix}-inputtext-state-border-color: var(--${prefix}-inputtext-root-disabled-border-color);
    --${prefix}-inputtext-state-color: var(--${prefix}-inputtext-root-disabled-color);
    opacity: var(--${prefix}-inputtext-root-disabled-opacity);
}

`;
