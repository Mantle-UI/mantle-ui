import { createComponentStyles } from '../componentbase/appearance/ComponentStyles';
import { createRuntimeAppearance } from './RuntimeAppearance';

test.each([{}, { prefix: 'brand' }, { selector: '[data-brand-theme]' }, { prefix: 'brand', selector: '.custom-theme' }])('generates the same appearance CSS as the stylesheet source for %j', (options) => {
    expect(createRuntimeAppearance(options)).toBe(createComponentStyles(options));
});
