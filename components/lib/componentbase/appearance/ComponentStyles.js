import { SharedAliasesCss } from './SharedAliasesCss';
import { ButtonAppearanceCss } from '../../button/ButtonAppearanceCss';
import { InputTextAppearanceCss } from '../../inputtext/InputTextAppearanceCss';
import { DropdownAppearanceCss } from '../../dropdown/DropdownAppearanceCss';
import { CompositeAppearanceCss } from './CompositeAppearanceCss';
import { AdvancedCss } from './AdvancedCss';
import { ChartCss } from './ChartCss';
import { ContainersCss } from './ContainersCss';
import { DataCss } from './DataCss';
import { FeedbackCss } from './FeedbackCss';
import { FormsCss } from './FormsCss';
import { MediaCss } from './MediaCss';
import { NavigationCss } from './NavigationCss';
import { OverlaysCss } from './OverlaysCss';
import { SelectionsCss } from './SelectionsCss';
import { SpecialFormsCss } from './SpecialFormsCss';

const NativeSelectionCss = ({ prefix }) => `
/* Native inputs retain pointer and keyboard behavior; the tokenized box is the visible control. */
.p-checkbox,
.p-radiobutton {
    position: relative;
    display: inline-flex;
    user-select: none;
    vertical-align: bottom;
}

.p-checkbox > .p-checkbox-input,
.p-radiobutton > .p-radiobutton-input {
    appearance: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    opacity: 0;
    z-index: 1;
    cursor: inherit;
}

.p-radiobutton .p-radiobutton-icon {
    backface-visibility: hidden;
    visibility: hidden;
    transform: translateZ(0) scale(0.1);
    transition: visibility var(--${prefix}-transition-duration, 0.2s), transform var(--${prefix}-transition-duration, 0.2s);
}

.p-radiobutton.p-highlight .p-radiobutton-icon {
    visibility: visible;
    transform: translateZ(0) scale(1);
}

.p-checkbox-box,
.p-radiobutton-box {
    display: flex;
    align-items: center;
    justify-content: center;
}

.p-checkbox:not(.p-disabled),
.p-radiobutton:not(.p-disabled) {
    cursor: pointer;
}
`;

// Scan line endings directly so whitespace cleanup remains linear.
const trimTrailingCssWhitespace = (css) => {
    const chunks = [];
    let start = 0;

    for (let index = 0; index <= css.length; index++) {
        const character = css[index];

        if (index < css.length && character !== '\n' && character !== '\r' && character !== '\u2028' && character !== '\u2029') {
            continue;
        }

        let end = index;

        while (end > start && (css[end - 1] === ' ' || css[end - 1] === '\t')) {
            end--;
        }

        if (end !== index) {
            chunks.push(css.slice(start, end));
            start = index;
        }
    }

    return chunks.length ? chunks.join('') + css.slice(start) : css;
};

/** Mantle component styles consume tokens; they do not depend on a particular preset. */
export const createComponentStyles = ({ prefix = 'mantle', selector = ':root', legacyStatic = false } = {}) => {
    const css = [
        SharedAliasesCss({ prefix, selector, legacyStatic }) +
            ButtonAppearanceCss({ prefix, legacyStatic }) +
            InputTextAppearanceCss({ prefix, selector }) +
            DropdownAppearanceCss({ prefix, legacyStatic }) +
            CompositeAppearanceCss({ prefix, selector }),
        FormsCss({ prefix }),
        SelectionsCss({ prefix }),
        OverlaysCss({ prefix }),
        ContainersCss({ prefix }),
        DataCss({ prefix }),
        NavigationCss({ prefix }),
        FeedbackCss({ prefix }),
        MediaCss({ prefix }),
        AdvancedCss({ prefix }),
        ChartCss({ prefix }),
        SpecialFormsCss({ prefix }),
        legacyStatic ? '' : NativeSelectionCss({ prefix })
    ]
        .filter(Boolean)
        .join('\n');

    return trimTrailingCssWhitespace(css);
};
