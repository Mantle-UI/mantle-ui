import { $dt, applyPreset, Aura, createPresetCss, createThemeCss, definePreset, removePreset, resolvePreset, updatePrimaryPalette } from './themes';

describe('Aura token foundation', () => {
    it('resolves primitive references for a color scheme', () => {
        const tokens = resolvePreset(Aura);

        expect(tokens['primary.color']).toBe('#10b981');
        expect(tokens['formField.borderRadius']).toBe('6px');
        expect(tokens['formField.paddingY']).toBe('0.75rem');
        expect(tokens['formField.focusBorderColor']).toBe('#10b981');
        expect(tokens['selectButton.button.selectedBackground']).toBe('#10b981');
        expect(tokens['toggleButton.root.selectedHoverBackground']).toBe('#059669');
        expect(tokens['checkbox.root.checkedBackground']).toBe('#10b981');
        expect(tokens['inputswitch.root.handleBackground']).toBe('#ffffff');
        expect(tokens['inputtext.root.filledBackground']).toBe('#f1f5f9');
        expect(tokens['button.root.iconOnlyWidth']).toBe('3rem');
        expect(tokens['dropdown.panel.background']).toBe('#ffffff');
        expect(tokens['autocomplete.panel.background']).toBe('#ffffff');
        expect(tokens['autocomplete.multipleContainer.focusBorderColor']).toBe('#10b981');
        expect(resolvePreset(Aura, 'dark')['formField.borderColor']).toBe('#52525b');
        expect(resolvePreset(Aura, 'dark')['inputtext.root.filledBackground']).toBe('#27272a');
        expect(resolvePreset(Aura, 'dark')['dropdown.panel.background']).toBe('#18181b');
        expect(resolvePreset(Aura, 'dark')['autocomplete.panel.background']).toBe('#18181b');
    });

    it('creates scoped CSS custom properties', () => {
        expect(createThemeCss(Aura, { selector: '.aura' })).toContain('--mantle-primary-color: #10b981;');
    });

    it('resolves Calendar state colors and updates selected text from the primary palette', () => {
        const light = resolvePreset(Aura);
        const dark = resolvePreset(Aura, 'dark');
        const custom = resolvePreset(definePreset(Aura, { semantic: { primary: { 950: '#112233' } } }));

        expect(light['calendar.day.hoverBackground']).toBe('#f4f4f5');
        expect(dark['calendar.day.hoverBackground']).toBe('#27272a');
        expect(dark['calendar.day.todayBackground']).toBe('#3f3f46');
        expect(dark['calendar.navigationButton.activeBackground']).toBe('#3f3f46');
        expect(dark['calendar.buttonbar.button.color']).toBe('#ffffff');
        ['day', 'month', 'year'].forEach((period) => {
            expect(light[`calendar.${period}.selectedColor`]).toBe('#022c22');
            expect(dark[`calendar.${period}.selectedColor`]).toBe('#022c22');
            expect(custom[`calendar.${period}.selectedColor`]).toBe('#112233');
        });
    });

    it('does not mutate the base preset when applying overrides', () => {
        const preset = definePreset(Aura, { semantic: { primary: { 500: '#000000' } } });

        expect(resolvePreset(preset)['primary.color']).toBe('#000000');
        expect(resolvePreset(Aura)['primary.color']).toBe('#10b981');
    });

    it('allows color-scheme tokens at component level', () => {
        const preset = definePreset(Aura, {
            components: {
                button: {
                    root: { background: 'orange' },
                    colorScheme: {
                        dark: { root: { background: 'black' } }
                    }
                }
            }
        });

        expect(resolvePreset(preset)['button.root.background']).toBe('orange');
        expect(resolvePreset(preset, 'dark')['button.root.background']).toBe('black');
    });

    it('creates a light and class-selected dark theme', () => {
        const css = createPresetCss(Aura, { darkModeSelector: '.app-dark', prefix: 'p' });

        expect(css).toContain(':root {');
        expect(css).toContain('.app-dark {');
        expect(css).toContain('var(--p-button-root-background)');
        expect(css).toContain('.mantle-selectbutton.mantle-button-group.mantle-component > .mantle-button.mantle-highlight');
        expect(css).toContain('var(--p-select-button-button-selected-background)');
        expect(css).toContain('var(--p-toggle-button-root-selected-background)');
        expect(css).toContain('.mantle-button.mantle-button-link');
        expect(css).toContain('--p-button-danger-background');
        expect(css).toContain('.mantle-checkbox .mantle-checkbox-box');
        expect(css).toContain('.mantle-inputswitch .mantle-inputswitch-slider');
        expect(css).toContain('var(--p-checkbox-root-checked-background)');
        expect(css).toContain('var(--p-inputswitch-root-checked-background)');
        expect(css).toContain('var(--p-inputtext-root-filled-background)');
        expect(css).toContain('var(--p-dropdown-panel-background)');
        expect(css).toContain('var(--p-dropdown-option-selected-background)');
        expect(css).toContain('var(--p-autocomplete-panel-background)');
        expect(css).toContain('var(--p-autocomplete-multiple-container-focus-border-color)');
        expect(css).toContain('var(--p-button-root-icon-only-padding)');
        expect(css).toContain('.mantle-autocomplete.mantle-autocomplete-dd .mantle-autocomplete-dropdown.mantle-button');
        expect(css).toContain('.mantle-splitbutton > .mantle-splitbutton-defaultbutton.mantle-button.mantle-button');
        expect(css).toContain('--surface-card: var(--p-surface-card);');
    });

    it('omits unusable token values from CSS output', () => {
        const css = createThemeCss({ semantic: { valid: 'red', missing: undefined, empty: null, values: ['red'] } });

        expect(css).toContain('--mantle-valid: red;');
        expect(css).not.toContain('missing');
        expect(css).not.toContain('empty');
        expect(css).not.toContain('values');
    });

    it('applies and updates a preset at runtime', () => {
        applyPreset(Aura, { darkModeSelector: false });
        updatePrimaryPalette({ 500: '#000000' });

        expect(document.getElementById('mantle-theme')?.textContent).toContain('--mantle-primary-500: #000000;');
        expect($dt('primary.color').value).toBe('#000000');
    });

    it('keeps provider style instances isolated and removes an instance by container', () => {
        const first = document.createElement('div');
        const second = document.createElement('div');

        document.body.append(first, second);
        applyPreset(Aura, { styleContainer: first, styleId: 'first-theme', nonce: 'first-nonce' });
        applyPreset(definePreset(Aura, { semantic: { primary: { 500: '#000000' } } }), { styleContainer: second, styleId: 'second-theme' });

        expect(first.querySelector('style')?.getAttribute('nonce')).toBe('first-nonce');
        expect(first.querySelector('style')?.textContent).toContain('--mantle-primary-500: #10b981;');
        expect(second.querySelector('style')?.textContent).toContain('--mantle-primary-500: #000000;');

        removePreset({ styleContainer: first, styleId: 'first-theme' });
        expect(first.querySelector('style')).toBeNull();
        expect(second.querySelector('style')).not.toBeNull();

        first.remove();
        second.remove();
    });
});
