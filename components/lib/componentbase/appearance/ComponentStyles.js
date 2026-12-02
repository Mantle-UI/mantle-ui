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

/** Mantle component styles consume tokens; they do not depend on a particular preset. */
export const createComponentStyles = ({ prefix = 'mantle', selector = ':root' } = {}) =>
    [
        SharedAliasesCss({ prefix, selector }) + ButtonAppearanceCss({ prefix, selector }) + InputTextAppearanceCss({ prefix, selector }) + DropdownAppearanceCss({ prefix, selector }) + CompositeAppearanceCss({ prefix, selector }),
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
        SpecialFormsCss({ prefix })
    ]
        .join('\n')
        .replace(/[ \t]+$/gm, '');
