export const InputTextAppearanceCss = ({ prefix }) => `.p-inputtext {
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

.p-inputtext:enabled:hover {
    border-color: var(--${prefix}-inputtext-root-hover-border-color);
}

.p-inputtext.p-inputtext-sm[data-pc-name="inputtext"] {
    --${prefix}-inputtext-size-font: var(--${prefix}-inputtext-small-font-size);
    --${prefix}-inputtext-size-padding-y: var(--${prefix}-inputtext-small-padding-y);
    --${prefix}-inputtext-size-padding-x: var(--${prefix}-inputtext-small-padding-x);
}

.p-inputtext.p-inputtext-lg[data-pc-name="inputtext"] {
    --${prefix}-inputtext-size-font: var(--${prefix}-inputtext-large-font-size);
    --${prefix}-inputtext-size-padding-y: var(--${prefix}-inputtext-large-padding-y);
    --${prefix}-inputtext-size-padding-x: var(--${prefix}-inputtext-large-padding-x);
}

.p-inputtext:enabled:focus {
    border-color: var(--${prefix}-inputtext-root-focus-border-color);
    box-shadow: 0 0 0 1px var(--${prefix}-inputtext-root-focus-border-color);
    outline: 0;
}

.p-inputtext::placeholder {
    color: var(--${prefix}-inputtext-root-placeholder-color);
}

.p-inputtext.p-invalid,
.p-inputtext.p-invalid:enabled:hover,
.p-inputtext.p-invalid:enabled:focus {
    border-color: var(--${prefix}-inputtext-state-border-color, var(--${prefix}-inputtext-root-invalid-border-color));
}

.p-inputtext.p-variant-filled,
.p-input-filled .p-inputtext {
    background: var(--${prefix}-inputtext-state-background, var(--${prefix}-inputtext-root-filled-background));
}

.p-inputtext[data-mantle-standalone-inputtext]:where(:not(.p-inputotp-input)).p-variant-filled:enabled:focus,
.p-input-filled .p-inputtext[data-mantle-standalone-inputtext]:where(:not(.p-inputotp-input)):enabled:focus {
    --${prefix}-inputtext-state-background: var(--${prefix}-inputtext-root-filled-focus-background);
}

.p-inputtext:disabled,
.p-inputtext.p-disabled {
    --${prefix}-inputtext-state-background: var(--${prefix}-inputtext-root-disabled-background);
    --${prefix}-inputtext-state-border-color: var(--${prefix}-inputtext-root-disabled-border-color);
    --${prefix}-inputtext-state-color: var(--${prefix}-inputtext-root-disabled-color);
    opacity: var(--${prefix}-inputtext-root-disabled-opacity);
}

`;
