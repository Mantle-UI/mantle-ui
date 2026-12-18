import postcss from 'postcss';
import { skinCases } from '../../../scripts/fixtures/skin-cases';
import { createComponentStyles } from '../componentbase/appearance/ComponentStyles';
import { createPresetCssWithStyles } from '../themeinternals/themeinternals';
import { auraAdvancedComponents } from './AuraAdvanced';
import { auraChartComponents } from './AuraChart';
import { auraContainerComponents } from './AuraContainers';
import { auraDataComponents } from './AuraData';
import { auraFeedbackComponents } from './AuraFeedback';
import { auraFormComponents } from './AuraForms';
import { auraMediaComponents } from './AuraMedia';
import { auraNavigationComponents } from './AuraNavigation';
import { auraOverlayComponents } from './AuraOverlays';
import { auraSelectionComponents } from './AuraSelections';
import { auraSpecialFormComponents } from './AuraSpecialForms';
import { createLegacyPresetFromOverrides } from './LegacyPresetsCore';
import { Aura, createPresetCss, definePreset, resolvePreset } from './themes';

const kebab = (path) =>
    path
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replaceAll('.', '-')
        .toLowerCase();
const leaves = (object, path = []) =>
    Object.entries(object).flatMap(([key, value]) => {
        const next = [...path, key];

        return value && typeof value === 'object' ? leaves(value, next) : [next.join('.')];
    });
const completedTokens = {
    ...auraFormComponents,
    ...auraOverlayComponents,
    ...auraSelectionComponents,
    ...auraSpecialFormComponents,
    ...auraContainerComponents,
    ...auraDataComponents,
    ...auraFeedbackComponents,
    ...auraMediaComponents,
    ...auraNavigationComponents,
    ...auraAdvancedComponents,
    ...auraChartComponents
};
const canonical = (path) => path.replace(/\.colorScheme\.(?:light|dark)/g, '');

const flatValues = (object, path = [], output = {}) => {
    Object.entries(object).forEach(([key, value]) => {
        const next = [...path, key];

        if (value && typeof value === 'object') {
            flatValues(value, next, output);
        } else {
            output[next.join('.')] = value;
        }
    });

    return output;
};

describe('Aura component skins', () => {
    it('does not store component selectors in Aura or require preset CSS to style components', () => {
        expect(Aura.css).toBeUndefined();
        expect(Object.values(Aura.components).every((component) => component.css === undefined)).toBe(true);
        const independent = JSON.parse(JSON.stringify(Aura));

        expect(createPresetCss(independent)).toBe(createPresetCss(Aura));
    });

    it.each(['light', 'dark'])('uses the same rules and fixed Aura %s tokens for static CSS and runtime', (colorScheme) => {
        const preset = createLegacyPresetFromOverrides({ colorScheme, tokens: {} });
        const values = createPresetCssWithStyles(preset, { darkModeSelector: false });
        const runtime = createPresetCss(preset, { darkModeSelector: false });

        expect(values).not.toContain('.mantle-button');
        expect(values).toContain('--mantle-button-root-background: ' + resolvePreset(Aura, colorScheme)['button.root.background']);
        expect(runtime).toBe(values + '\n\n' + createComponentStyles());
    });

    it.each(['light', 'dark'])('maps neutral and interactive surfaces to the %s scheme', (scheme) => {
        const tokens = resolvePreset(Aura, scheme);
        const dark = scheme === 'dark';
        const panel = dark ? '#27272a' : '#fafafa';
        const hover = dark ? '#3f3f46' : '#f4f4f5';

        for (const path of [
            'listbox.header.background',
            'multiselect.header.background',
            'treeselect.header.background',
            'datatable.row.stripedBackground',
            'treetable.row.stripedBackground',
            'orderlist.header.background',
            'picklist.source.headerBackground',
            'picklist.target.headerBackground'
        ]) {
            expect(tokens[path]).toBe(panel);
        }

        for (const path of [
            'selectButton.button.hoverBackground',
            'toggleButton.root.hoverBackground',
            'paginator.pageButton.hoverBackground',
            'paginator.navigationButton.hoverBackground',
            'datatable.row.hoverBackground',
            'treetable.row.hoverBackground',
            'orderlist.item.hoverBackground',
            'picklist.item.hoverBackground',
            'tree.node.hoverBackground'
        ]) {
            expect(tokens[path]).toBe(hover);
        }

        expect(tokens['inputgroup.addon.borderColor']).toBe(tokens['inputtext.root.borderColor']);
    });

    it.each(['light', 'dark'])('preserves rectangular Carousel indicators and round Galleria indicators in %s mode', (scheme) => {
        const tokens = resolvePreset(Aura, scheme);

        expect(tokens['carousel.indicator.width']).toBe('2rem');
        expect(tokens['carousel.indicator.height']).toBe('0.5rem');
        expect(tokens['carousel.indicator.borderRadius']).toBe('0');
        expect(tokens['galleria.indicator.borderRadius']).toBe('50%');
    });

    it('uses existing token paths in the real component browser fixture', () => {
        const tokens = resolvePreset(Aura);

        expect(skinCases.map((testCase) => testCase.path).filter((path) => !Object.prototype.hasOwnProperty.call(tokens, path))).toEqual([]);
    });
    it.each(['light', 'dark'])('resolves every declared token without missing or cyclic references in %s mode', (scheme) => {
        const tokens = resolvePreset(Aura, scheme);
        const unresolved = Object.entries(tokens).filter(([, value]) => typeof value === 'string' && /\{[^}]+\}/.test(value));

        expect(unresolved).toEqual([]);
    });

    it('provides preset or component-local declarations for every variable used with a custom prefix', () => {
        const declared = new Set(Object.keys(resolvePreset(Aura)).map((path) => `--probe-${kebab(path)}`));
        const css = createComponentStyles({ prefix: 'probe' });
        const parsed = postcss.parse(css);

        parsed.walkDecls(/^--probe-/, (declaration) => {
            declared.add(declaration.prop);
        });

        // These preset-specific overrides are optional only at their explicit, resolvable fallback sites.
        const optionalKeyboardColors = new Map([
            ['--probe-checkbox-root-invalid-keyboard-focus-color', '--probe-checkbox-root-invalid-focus-color'],
            ['--probe-inputswitch-root-invalid-keyboard-focus-color', '--probe-inputswitch-root-focus-ring-color'],
            ['--probe-toggle-button-root-invalid-keyboard-focus-color', '--probe-toggle-button-root-focus-ring-color'],
            ['--probe-select-button-button-invalid-keyboard-focus-color', '--probe-select-button-button-focus-ring-color']
        ]);
        const guardedKeyboardColors = new Set();

        parsed.walkDecls('outline-color', (declaration) => {
            for (const [optional, fallback] of optionalKeyboardColors) {
                const fallbackValue = `var(${fallback})`;

                if (declaration.value === `var(${optional}, ${fallbackValue})`) {
                    expect(declared.has(fallback)).toBe(true);
                    guardedKeyboardColors.add(optional);
                    declaration.value = fallbackValue;
                }
            }
        });

        expect([...guardedKeyboardColors].sort()).toEqual([...optionalKeyboardColors.keys()].sort());
        const consumed = [...parsed.toString().matchAll(/var\(\s*(--probe-[\w-]+)/g)].map((match) => match[1]);

        expect([...new Set(consumed)].filter((token) => !declared.has(token))).toEqual([]);
    });

    it('keeps input text state variables local while resolving the disabled paint from preset tokens', () => {
        const css = postcss.parse(createComponentStyles({ components: ['inputtext'], prefix: 'probe' }));
        const defaults = new Map();
        const disabled = new Map();

        css.walkRules((rule) => {
            const variables = rule.selector === '.mantle-inputtext' ? defaults : rule.selectors.includes('.mantle-inputtext:disabled') ? disabled : null;

            if (variables) {
                rule.walkDecls(/^--probe-inputtext-state-/, (declaration) => {
                    variables.set(declaration.prop, declaration.value);
                });
            }
        });

        for (const property of ['background', 'border-color', 'color']) {
            expect(defaults.get(`--probe-inputtext-state-${property}`)).toBe('initial');
            expect(disabled.get(`--probe-inputtext-state-${property}`)).toBe(`var(--probe-inputtext-root-disabled-${property})`);
        }
    });

    it('consumes every new component token instead of adding unused declarations', () => {
        const css = createComponentStyles({ prefix: 'probe' });
        const values = flatValues(Aura.components);
        const consumingVariables = new Set([...css.matchAll(/var\(\s*(--probe-[\w-]+)/g)].map((match) => match[1]));

        const consumed = (path, seen = []) => {
            if (seen.includes(path)) {
                return false;
            }

            return consumingVariables.has(`--probe-${kebab(path)}`) || Object.entries(values).some(([alias, value]) => typeof value === 'string' && value.includes(`{${path}}`) && consumed(alias, [...seen, path]));
        };

        expect(leaves(completedTokens).filter((path) => !consumed(canonical(path)))).toEqual([]);
    });

    it('keeps generated static and provider CSS syntactically valid', () => {
        [':root', '[data-mantle-theme-scope="test"]'].forEach((selector) => {
            const css = createPresetCss(Aura, { selector, prefix: 'probe', darkModeSelector: '.app-dark', colorSchemeAttribute: true });
            const parsed = postcss.parse(css);

            expect(parsed.nodes.length).toBeGreaterThan(100);
            // These names carry component-local state shared with injected native styles, not preset tokens.
            const localProperties = ['--mantle-colorpicker-alpha-background-image', '--mantle-colorpicker-alpha-background-size'];
            const fixedLookups = [...css.matchAll(/var\((--mantle-[\w-]+)/g)].map((match) => match[1]);

            expect([...new Set(fixedLookups.filter((property) => !property.startsWith('--mantle-chart-theme-')))].sort()).toEqual(localProperties);
        });
    });

    it('resolves low-level visual overrides without changing default light and dark skins', () => {
        const custom = definePreset(Aura, {
            semantic: { border: { width: '3px', style: 'dashed' }, formField: { placeholderOpacity: '0.5' } },
            components: {
                inputtext: { root: { borderWidth: '5px' } },
                overlaypanel: { arrow: { size: '13px' } },
                colorpicker: { alpha: { swatchSize: '30px' } }
            }
        });

        for (const scheme of ['light', 'dark']) {
            const defaults = resolvePreset(Aura, scheme);
            const overrides = resolvePreset(custom, scheme);

            expect(defaults['inputtext.root.borderWidth']).toBe('1px');
            expect(defaults['overlaypanel.arrow.size']).toBe('8px');
            expect(defaults['colorpicker.alpha.swatchSize']).toBe('24px');
            expect(overrides['inputtext.root.borderWidth']).toBe('5px');
            expect(overrides['inputtext.root.borderStyle']).toBe('dashed');
            expect(overrides['inputtext.root.placeholderOpacity']).toBe('0.5');
            expect(overrides['inputtextarea.root.borderWidth']).toBe('3px');
            expect(overrides['overlaypanel.arrow.size']).toBe('13px');
            expect(overrides['colorpicker.alpha.swatchSize']).toBe('30px');
        }

        const scoped = postcss.parse(createPresetCss(custom, { selector: '.appearance-probe', prefix: 'probe' }));
        const arrowSelectors = [];

        scoped.walkRules((rule) => {
            if (rule.selector.startsWith('.mantle-overlaypanel') && rule.selector.includes(':before')) {
                arrowSelectors.push(rule.selector);
            }
        });

        expect(arrowSelectors.length).toBeGreaterThan(0);
        expect(arrowSelectors.every((selector) => selector.endsWith(':before') && selector.includes('.appearance-probe'))).toBe(true);
    });

    it('recomputes component aliases after primitive, semantic and component overrides', () => {
        const preset = definePreset(Aura, {
            primitive: { emerald: { 500: '#112233' } },
            semantic: { colorScheme: { dark: { formField: { background: '#223344' } } } },
            components: { slider: { range: { background: '#334455' } }, calendar: { day: { selectedBackground: '#445566' } } }
        });

        expect(resolvePreset(preset)['checkbox.root.checkedBackground']).toBe('#112233');
        expect(resolvePreset(preset, 'dark')['inputnumber.input.background']).toBe('#223344');
        expect(resolvePreset(preset)['slider.range.background']).toBe('#334455');
        expect(resolvePreset(preset)['calendar.day.selectedBackground']).toBe('#445566');
        expect(resolvePreset(Aura)['checkbox.root.checkedBackground']).toBe('#10b981');
    });
});
