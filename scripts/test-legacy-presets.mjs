import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import postcss from 'postcss';
import { generateLegacyPresets, getFixedAuraPresetOverrides, readLegacyFontFaceRules } from './generate-legacy-presets.mjs';
import { loadModule } from './load-theme-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'public/themes');
const modules = path.join(root, 'components/lib');
const load = (reference) => loadModule(path.join(modules, reference));
const { createLegacyPreset, getLegacyPresetOverrides, legacyThemeNames } = load('themes/LegacyPresets.js');
const { definePreset, createPresetCssWithStyles, resolvePreset } = load('themeinternals/themeinternals.js');
const { createComponentStyles } = load('componentbase/appearance/ComponentStyles.js');
const { createRuntimeAppearance } = load('themes/RuntimeAppearance.js');
const { legacyFlexAliases } = load('componentbase/appearance/LegacyFlexAliasesCss.js');
const { Aura } = load('themes/Aura.js');
const { createLegacyPresetFromOverrides } = load('themes/LegacyPresetsCore.js');
const assertFlexPalette = async (name, tokens) => {
    const expected = new Map();

    postcss.parse(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8')).walkRules(':root', (rule) => {
        rule.walkDecls(/^--/, ({ prop, value }) => expected.set(prop, value.trim()));
    });

    if (name === 'viva-dark') {
        assert.equal(expected.get('--surface-hover'), 'rgba($primaryColor, 0.08)');
        assert.equal(expected.get('--primary-color'), '#9eade6');
        expected.set('--surface-hover', 'rgba(158, 173, 230, 0.08)');
    }

    for (const [alias, keys] of legacyFlexAliases) {
        const name = '--' + alias;

        assert.ok(expected.has(name), name + ' missing from original fixture');
        assert.equal(tokens['legacyFlex.' + keys.join('.')], expected.get(name), name);
    }
};

assert.equal(await generateLegacyPresets({ check: true }), legacyThemeNames.length);
assert.throws(() => getLegacyPresetOverrides('toString'), RangeError);
assert.throws(() => getLegacyPresetOverrides('nonexistent'), RangeError);

for (const name of legacyThemeNames) {
    const { colorScheme, tokens: legacyTokens } = getLegacyPresetOverrides(name);
    const preset = createLegacyPreset(name);
    const light = resolvePreset(preset, 'light');
    const dark = resolvePreset(preset, 'dark');
    const report = (token) => name + ': ' + token;

    assert.deepEqual(light, dark, report('legacy variant must not switch when the system scheme changes'));
    assert.equal(light['tree.root.emptySectionScale'], '0', report('empty Tree wrappers do not add classic decoration'));
    assert.equal(light['tooltip.root.borderWidth'], '0px', report('classic Tooltip does not get the Aura text border'));
    assert.equal(light['progressspinner.circle.animationName'], 'mantle-progress-spinner-legacy-palette', report('classic spinner palette animation'));
    const legacyInputFocusShadow = legacyTokens.components?.inputtext?.root?.focusShadow;

    const historicalFocusShadow = legacyInputFocusShadow === undefined ? 'none' : light['inputtext.root.focusShadow'];

    assert.equal(light['inputnumber.input.focusShadow'], historicalFocusShadow, report('historical InputNumber focus shadow'));
    assert.ok(colorScheme === 'light' || colorScheme === 'dark', report('fixed visual scheme'));
    const declared = postcss.parse(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8'));
    const historicalValue = (selector, property) => {
        const values = [];

        declared.walkRules(selector, (rule) => {
            rule.walkDecls(property, ({ value }) => values.push(value.trim()));
        });

        return values.at(-1);
    };
    const historicalPickerValue = (selector, property) => {
        let picked;

        declared.walkRules((rule) => {
            if (rule.selectors.includes(selector)) {
                rule.walkDecls(property, ({ value }) => (picked = value.trim()));
            }
        });

        return picked;
    };
    for (const component of ['cascadeselect', 'dropdown', 'multiselect', 'treeselect']) {
        const path = component + '.root';
        const selector = '.p-' + component;
        const normalFocus = selector + ':not(.p-disabled).p-focus';
        const invalidFocus = selector + '.p-invalid:not(.p-disabled).p-focus';
        const invalidBorder = historicalPickerValue(selector + '.p-invalid.p-component', 'border-color');
        const normalShadow = historicalPickerValue(normalFocus, 'box-shadow');
        const invalidShadow = historicalPickerValue(invalidFocus, 'box-shadow');
        const filledShadow = historicalPickerValue('.p-input-filled ' + invalidFocus, 'box-shadow');

        assert.ok(invalidBorder && normalShadow, report(component + ' original focus and invalid styles exist'));
        assert.equal(light[path + '.invalidBorderColor'], invalidBorder, report(component + ' historical invalid border'));
        assert.equal(light[path + '.invalidFocusShadow'], component === 'dropdown' ? (invalidShadow ?? normalShadow) : (invalidShadow ?? 'initial'), report(component + ' historical invalid halo'));
        assert.equal(light[path + '.filledInvalidFocusShadow'], filledShadow ?? 'initial', report(component + ' historical filled invalid halo'));
        const keyboardOutline = '2px solid ' + light['formField.focusBorderColor'];

        assert.notEqual(keyboardOutline, '2px solid none', report(component + ' visible keyboard outline color'));
        assert.equal(light[path + '.invalidKeyboardOutline'], (invalidShadow ?? normalShadow) === 'none' ? keyboardOutline : 'initial', report(component + ' keyboard cue if invalid halo is absent'));
        assert.equal(light[path + '.filledInvalidKeyboardOutline'], filledShadow === 'none' ? keyboardOutline : 'initial', report(component + ' keyboard cue if filled invalid halo is absent'));
        if (component === 'multiselect' || component === 'treeselect') {
            assert.equal(light[path + '.focusShadow'], normalShadow, report(component + ' historical focus halo'));
            assert.equal(light[path + '.focusRing.width'], '0px', report(component + ' no duplicate outline'));
        }
    }
    const legacySwitchDuration = historicalValue('.p-inputswitch .p-inputswitch-slider:before', 'transition-duration');
    const legacySwitchInvalid = historicalValue('.p-inputswitch.p-invalid > .p-inputswitch-slider', 'border-color');
    const legacyNumberInvalid = historicalValue('.p-inputnumber.p-invalid.p-component > .p-inputtext', 'border-color');
    const legacyTextInvalid = historicalValue('.p-inputtext.p-invalid.p-component', 'border-color');
    const legacyTextInvalidShadow = historicalValue('.p-inputtext:enabled:focus.p-invalid', 'box-shadow') ?? historicalValue('.p-inputtext.p-invalid.p-component:enabled:focus', 'box-shadow') ?? historicalFocusShadow;

    assert.ok(legacyTextInvalid, report('original legacy InputText invalid border exists'));
    assert.equal(light['inputtext.root.invalidBorderColor'], legacyTextInvalid, report('historical InputText invalid border'));
    assert.equal(light['inputtext.root.invalidFocusShadow'], legacyTextInvalidShadow, report('historical InputText invalid focus shadow'));
    assert.equal(light['inputtextarea.root.focusShadow'], historicalFocusShadow, report('historical InputTextarea focus shadow'));
    assert.equal(light['inputtextarea.root.invalidBorderColor'], legacyTextInvalid, report('historical InputTextarea invalid border'));
    assert.equal(light['inputtextarea.root.invalidFocusShadow'], legacyTextInvalidShadow, report('historical InputTextarea invalid focus shadow'));

    const legacyPasswordInvalidSelector = '.p-password.p-invalid.p-component > .p-inputtext';
    const legacyPasswordInvalid = historicalValue(legacyPasswordInvalidSelector, 'border-color') ?? legacyTextInvalid;
    const legacyPasswordInvalidShadow = historicalValue(legacyPasswordInvalidSelector + ':enabled:focus', 'box-shadow') ?? legacyTextInvalidShadow;
    const legacyChipsInvalid = historicalValue('.p-chips.p-invalid.p-component > .p-inputtext', 'border-color') ?? legacyTextInvalid;
    const legacyChipsInvalidShadow = historicalValue('.p-chips:not(.p-disabled).p-focus .p-chips-multiple-container', 'box-shadow') ?? 'none';

    for (const component of ['inputmask.root', 'password.input', 'inputotp.input', 'mention.input']) {
        assert.equal(light[component + '.focusShadow'], historicalFocusShadow, report(component + ' historical focus shadow'));
        assert.equal(light[component + '.invalidBorderColor'], component === 'password.input' ? legacyPasswordInvalid : legacyTextInvalid, report(component + ' historical invalid border'));
        assert.equal(light[component + '.invalidFocusShadow'], component === 'password.input' ? legacyPasswordInvalidShadow : legacyTextInvalidShadow, report(component + ' historical invalid focus shadow'));
    }

    assert.equal(light['chips.root.invalidBorderColor'], legacyChipsInvalid, report('historical Chips invalid border'));
    assert.equal(light['chips.multipleContainer.invalidFocusShadow'], legacyChipsInvalidShadow, report('historical Chips invalid focus shadow'));

    assert.ok(legacySwitchDuration && legacySwitchInvalid && legacyNumberInvalid, report('original legacy switch and number state values exist'));
    assert.equal(light['inputswitch.handle.transitionDuration'], legacySwitchDuration, report('historical InputSwitch knob duration'));
    assert.equal(light['inputswitch.root.invalidBorderColor'], legacySwitchInvalid, report('historical InputSwitch invalid border'));
    assert.equal(light['inputnumber.root.invalidBorderColor'], legacyNumberInvalid, report('historical InputNumber invalid border'));
    const radioSizes = [];

    declared.walkRules('.p-radiobutton .p-radiobutton-box .p-radiobutton-icon', (rule) => {
        rule.walkDecls('width', ({ value }) => radioSizes.push(value.trim()));
    });
    assert.equal(radioSizes.length, 1, report('original RadioButton checked icon size exists'));
    assert.equal(light['radiobutton.icon.size'], radioSizes[0], report('historical RadioButton checked icon size'));

    const legacyChoiceInvalidSelectors = {
        checkbox: '.p-checkbox.p-invalid > .p-checkbox-box',
        multistatecheckbox: '.p-checkbox.p-invalid > .p-checkbox-box',
        tristatecheckbox: '.p-checkbox.p-invalid > .p-checkbox-box',
        radiobutton: '.p-radiobutton.p-invalid > .p-radiobutton-box',
        listbox: '.p-listbox.p-invalid'
    };

    for (const [component, selector] of Object.entries(legacyChoiceInvalidSelectors)) {
        const original = historicalValue(selector, 'border-color');

        assert.ok(original, report(component + ' original invalid border exists'));
        assert.equal(light[component + '.root.invalidBorderColor'], original, report(component + ' historical invalid border'));
    }

    const shades = [];
    declared.walkDecls('color-scheme', (declaration) => {
        if (declaration.parent.selector === ':root') {
            shades.push(declaration.value);
        }
    });
    assert.equal(light.colorSchemeValue, shades.at(-1) ?? colorScheme, report('original browser color-scheme hint'));
    const unresolved = Object.entries(light).filter(([, value]) => typeof value === 'string' && /\{[\w.-]+\}/.test(value));

    assert.deepEqual(unresolved, [], report('all token aliases resolve'));
    assert.deepEqual(
        Object.entries(light).filter(([, value]) => typeof value === 'string' && /\$[a-z]/i.test(value)),
        [],
        report('no literal Sass variables')
    );
    for (const token of ['typography.fontFamily', 'primary.color', 'primary.contrastColor', 'text.color', 'surface.ground', 'button.root.paddingX', 'dialog.root.borderRadius', 'formField.background']) {
        assert.match(light[token], /^[^{}]+$/, report(token));
    }

    assert.equal(light['floatlabel.label.activeFontSize'], '12px', report('raised FloatLabel size'));
    await assertFlexPalette(name, light);

    const fontRules = readLegacyFontFaceRules(name);
    for (const { css, family, sourceTheme } of fontRules) {
        assert.equal(sourceTheme, name);
        assert.ok(family);
        for (const [, localPath] of css.matchAll(/url\(['"]?(\.\/[^'")]+)['"]?\)/g)) {
            assert.ok(existsSync(path.resolve(source, sourceTheme, localPath)), name + ': ' + localPath);
        }
    }
}

for (const scheme of ['light', 'dark']) {
    const fixedAura = createLegacyPresetFromOverrides(getFixedAuraPresetOverrides(scheme));
    const adaptive = resolvePreset(Aura, scheme);

    assert.equal(adaptive['tooltip.root.borderWidth'], 'initial', 'Aura Tooltip inherits the live semantic border width');

    for (const os of ['light', 'dark']) {
        const fixed = resolvePreset(fixedAura, os);

        assert.equal(fixed['tree.root.emptySectionScale'], '1', 'Keep fixed Aura empty Tree wrapper decoration');
        assert.equal(fixed['tooltip.root.borderWidth'], adaptive['tooltip.root.borderWidth'], 'Keep the published Aura tooltip border');
        assert.equal(fixed['progressspinner.circle.animationName'], 'none', 'Keep fixed Aura spinner solid');
        assert.equal(fixed['progressspinner.circle.color'], adaptive['progressspinner.circle.color'], 'Keep the fixed Aura stroke for its named scheme');
    }
}

await assertFlexPalette('aura-light-emerald', resolvePreset(Aura, 'light'));
await assertFlexPalette('aura-dark-emerald', resolvePreset(Aura, 'dark'));

const lara = resolvePreset(createLegacyPreset('lara-light-blue'));
const bootstrap = resolvePreset(createLegacyPreset('bootstrap4-light-blue'));
const fluent = resolvePreset(createLegacyPreset('fluent-light'));
const laraDark = resolvePreset(createLegacyPreset('lara-dark-blue'));
assert.equal(lara['button.root.borderRadius'], '6px');
assert.equal(bootstrap['button.root.borderRadius'], '4px');
assert.equal(fluent['button.root.borderRadius'], '2px');
assert.equal(lara['button.root.paddingX'], '1.25rem');
assert.equal(lara['button.label.fontWeight'], '700');
assert.equal(laraDark['button.label.fontWeight'], '700');
assert.equal(fluent['button.label.fontWeight'], '600');
assert.equal(laraDark['chips.multipleContainer.minHeight'], 'calc(38rem / 14 + 2px)');
assert.equal(bootstrap['chips.multipleContainer.minHeight'], 'calc(33rem / 14 + 2px)');
assert.equal(resolvePreset(createLegacyPreset('mira'), 'light')['chips.multipleContainer.minHeight'], 'calc(31rem / 14 + 2px)');
assert.equal(resolvePreset(createLegacyPreset('viva-dark'), 'dark')['chips.multipleContainer.minHeight'], 'calc(35rem / 14 + 4px)');
assert.equal(resolvePreset(Aura, 'dark')['chips.multipleContainer.minHeight'], 'calc(37rem / 14 + 2px)');
assert.equal(bootstrap['button.root.paddingX'], '0.75rem');
assert.equal(laraDark['button.root.gap'], '0px');
assert.equal(laraDark['button.root.iconGap'], '0.5rem');
assert.equal(bootstrap['button.root.gap'], '0px');
assert.equal(resolvePreset(Aura, 'dark')['button.root.gap'], '0.5rem');
assert.match(lara['button.root.focusShadow'], /0 0 0 2px.*0 0 0 4px/);
assert.match(lara['dropdown.root.focusShadow'], /^0 0 0 0\.2rem /);
assert.match(laraDark['dropdown.root.focusShadow'], /^0 0 0 0\.2rem rgba\(/);
const laraDarkCyanCascade = resolvePreset(createLegacyPreset('lara-dark-cyan'), 'dark');
const materialLightCascade = resolvePreset(createLegacyPreset('md-light-indigo'), 'light');

assert.equal(laraDarkCyanCascade['cascadeselect.root.focusShadow'], '0 0 0 0.2rem rgba(34, 211, 238, 0.2)');
assert.equal(laraDarkCyanCascade['cascadeselect.root.focusRing.width'], '0px');
assert.equal(laraDarkCyanCascade['cascadeselect.panel.borderWidth'], '1px');
assert.equal(laraDarkCyanCascade['cascadeselect.panel.borderColor'], '#424b57');
assert.equal(laraDarkCyanCascade['checkbox.root.invalidBorderColor'], '#fca5a5');
assert.equal(laraDarkCyanCascade['checkbox.root.invalidCheckedBackground'], '#fca5a5');
assert.equal(bootstrap['checkbox.root.invalidBorderColor'], '#dc3545');
const legacyCard = (name, scheme = 'light') => resolvePreset(createLegacyPreset(name), scheme);
const aryaCard = legacyCard('arya-blue', 'dark');
const mdcCard = legacyCard('mdc-light-indigo');

assert.equal(bootstrap['card.root.borderWidth'], '0px');
assert.equal(bootstrap['card.body.padding'], '1.5rem');
assert.equal(bootstrap['card.content.paddingY'], '1rem');
assert.equal(bootstrap['card.footer.paddingTop'], '1rem');
assert.equal(aryaCard['card.title.fontWeight'], '700');
assert.equal(aryaCard['card.subtitle.fontWeight'], '700');
assert.equal(aryaCard['card.subtitle.fontSize'], '1em');
assert.equal(mdcCard['card.body.padding'], '0.75rem');
assert.equal(mdcCard['card.content.paddingY'], '0.75rem');
assert.equal(mdcCard['card.footer.paddingTop'], '0.75rem');
assert.equal(legacyCard('viva-light')['card.title.fontWeight'], '600');
assert.equal(resolvePreset(Aura, 'light')['card.root.borderWidth'], '1px');
assert.equal(resolvePreset(Aura, 'light')['card.body.padding'], '1.25rem');
assert.equal(resolvePreset(Aura, 'light')['card.title.fontWeight'], '600');
const tailwindLight = resolvePreset(createLegacyPreset('tailwind-light'), 'light');

assert.equal(tailwindLight['checkbox.root.invalidCheckedColor'], '#18181b');
for (const path of ['checkbox.root', 'inputswitch.root', 'toggleButton.root', 'selectButton.button']) {
    assert.equal(tailwindLight[path + '.invalidBorderColor'], '#f0a9a7');
    assert.equal(tailwindLight[path + '.invalidKeyboardFocusColor'], '#6366f1');
    assert.equal(laraDarkCyanCascade[path + '.invalidKeyboardFocusColor'], undefined);
    assert.equal(resolvePreset(Aura, 'light')[path + '.invalidKeyboardFocusColor'], undefined);
}
assert.equal(resolvePreset(Aura, 'dark')['checkbox.root.invalidBorderColor'], '#ef4444');
assert.equal(laraDarkCyanCascade['floatlabel.label.color'], 'rgba(255, 255, 255, 0.6)');
assert.equal(laraDarkCyanCascade['floatlabel.label.activeColor'], laraDarkCyanCascade['floatlabel.label.color']);
assert.equal(materialLightCascade['floatlabel.label.color'], 'rgba(0, 0, 0, 0.6)');
assert.equal(materialLightCascade['floatlabel.label.activeColor'].toLowerCase(), '#3f51b5');
assert.equal(materialLightCascade['floatlabel.label.activeTextareaColor'], materialLightCascade['floatlabel.label.color']);
assert.equal(resolvePreset(Aura, 'dark')['floatlabel.label.activeTextareaColor'], 'initial');
assert.equal(resolvePreset(Aura, 'dark')['floatlabel.label.activeColor'], resolvePreset(Aura, 'dark')['primary.color']);
assert.equal(resolvePreset(Aura, 'dark')['floatlabel.label.invalidColor'], '#ef4444');
assert.equal(resolvePreset(Aura, 'dark')['floatlabel.label.invalidFocusColor'], 'initial');
assert.equal(laraDarkCyanCascade['floatlabel.label.invalidColor'], '#fca5a5');
assert.equal(laraDarkCyanCascade['floatlabel.label.invalidFocusColor'], 'initial');
assert.equal(materialLightCascade['floatlabel.label.invalidColor'].toLowerCase(), '#b00020');
assert.equal(materialLightCascade['floatlabel.label.invalidFocusColor'], materialLightCascade['floatlabel.label.activeColor']);
assert.equal(tailwindLight['floatlabel.label.invalidColor'], '#f0a9a7');
assert.match(materialLightCascade['cascadeselect.root.focusShadow'], /^inset /);
assert.equal(materialLightCascade['cascadeselect.panel.borderWidth'], '0px');
assert.equal(resolvePreset(createLegacyPreset('viva-dark'), 'dark')['cascadeselect.root.borderWidth'], '2px');
assert.equal(resolvePreset(Aura, 'dark')['cascadeselect.root.focusShadow'], 'initial');
assert.equal(bootstrap['dropdown.root.focusShadow'], '0 0 0 0.2rem rgba(38, 143, 255, 0.5)');
assert.equal(bootstrap['dropdown.panel.borderColor'], 'rgba(0, 0, 0, 0.15)');
assert.equal(bootstrap['dropdown.header.borderColor'], '#dee2e6');
assert.equal(laraDark['dropdown.panel.borderWidth'], '1px');
assert.equal(lara['dropdown.panel.borderWidth'], '0');
const vivaDropdownTokens = resolvePreset(createLegacyPreset('viva-dark'), 'dark');

assert.equal(bootstrap['autocomplete.input.focusShadow'], '0 0 0 0.2rem rgba(38, 143, 255, 0.5)');
assert.equal(bootstrap['autocomplete.input.joinedFocusShadow'], bootstrap['autocomplete.input.focusShadow']);
assert.equal(bootstrap['autocomplete.root.joinedFocusShadow'], 'none');
assert.equal(resolvePreset(Aura, 'light')['autocomplete.input.joinedFocusShadow'], 'none');
const miraTokens = resolvePreset(createLegacyPreset('mira'), 'light');

assert.equal(miraTokens['autocomplete.dropdown.hoverBorderColor'], '#51749e');
assert.equal(miraTokens['calendar.navigationButton.overlayBorderWidth'], '2px');
assert.equal(miraTokens['calendar.navigationButton.overlayHoverBorderColor'], '#5e81ac');
assert.equal(miraTokens['calendar.day.selectedHoverBackground'], '#81a1c1');
assert.equal(miraTokens['calendar.day.selectedHoverBorder'], '2px solid #5e81ac');
assert.equal(miraTokens['calendar.day.todaySelectedHoverBackground'], '#5e81ac');
assert.equal(laraDark['calendar.day.hoverBackground'], 'rgba(255, 255, 255, 0.03)');
assert.equal(laraDark['calendar.day.todayHoverColor'], '#60a5fa');
assert.equal(resolvePreset(createLegacyPreset('rhea'), 'light')['calendar.day.hoverColor'], '#666666');
assert.equal(laraDark['calendar.navigationButton.overlayActiveBackground'], laraDark['calendar.navigationButton.hoverBackground']);
assert.equal(laraDark['calendar.navigationButton.overlayActiveColor'], laraDark['calendar.navigationButton.hoverColor']);
assert.equal(resolvePreset(Aura, 'dark')['calendar.navigationButton.overlayActiveBackground'], 'initial');

assert.equal(vivaDropdownTokens['dropdown.root.focusShadow'], 'none');
assert.equal(vivaDropdownTokens['dropdown.root.borderWidth'], '2px');
assert.equal(vivaDropdownTokens['calendar.input.borderWidth'], '2px');
assert.equal(bootstrap['calendar.input.joinedFrameFocusShadow'], 'none');
assert.equal(bootstrap['calendar.input.focusShadow'], '0 0 0 0.2rem rgba(38, 143, 255, 0.5)');
assert.match(laraDark['calendar.input.focusShadow'], /^0 0 0 0\.2rem rgba\(/);
const nanoFieldTokens = resolvePreset(createLegacyPreset('nano'), 'light');
const materialFieldTokens = resolvePreset(createLegacyPreset('mdc-light-indigo'), 'light');
const auraFieldTokens = resolvePreset(Aura, 'light');

assert.equal(nanoFieldTokens['autocomplete.multipleContainer.invalidBorderColor'], '#d8222f');
assert.equal(nanoFieldTokens['autocomplete.multipleContainer.invalidFocusShadow'], '0 0 0 0.2rem #90c9f5');
assert.equal(laraDark['autocomplete.multipleContainer.invalidBorderColor'], '#fca5a5');
assert.equal(resolvePreset(createLegacyPreset('lara-dark-cyan'), 'dark')['autocomplete.multipleContainer.invalidFocusShadow'], '0 0 0 0.2rem rgba(34, 211, 238, 0.2)');
assert.match(materialFieldTokens['autocomplete.multipleContainer.invalidFocusShadow'], /inset 0 0 0 1px #b00020/);
assert.match(fluent['autocomplete.multipleContainer.focusShadow'], /inset 0 0 0 1px #0078d4/);
assert.equal(nanoFieldTokens['calendar.input.joinedInvalidFocusBorderColor'], '#1174c0');
assert.equal(nanoFieldTokens['calendar.input.joinedInvalidFocusShadow'], '0 0 0 0.2rem #90c9f5');
assert.equal(nanoFieldTokens['calendar.input.joinedInvalidOpenFocusShadow'], nanoFieldTokens['calendar.input.joinedInvalidFocusShadow']);
assert.equal(materialFieldTokens['calendar.input.joinedFrameInvalidOpenFocusShadow'], 'none');
assert.equal(materialFieldTokens['calendar.input.joinedFrameInvalidFocusShadow'], materialFieldTokens['calendar.input.invalidFocusShadow']);
assert.match(materialFieldTokens['calendar.input.invalidFocusShadow'], /inset 0 0 0 1px #b00020/);
assert.equal(auraFieldTokens['autocomplete.multipleContainer.invalidFocusShadow'], 'initial');
assert.equal(auraFieldTokens['autocomplete.multipleContainer.joinedInvalidFocusShadow'], 'none');
assert.equal(nanoFieldTokens['autocomplete.multipleContainer.joinedInvalidFocusShadow'], nanoFieldTokens['autocomplete.multipleContainer.invalidFocusShadow']);
assert.equal(materialFieldTokens['autocomplete.multipleContainer.joinedInvalidFocusShadow'], materialFieldTokens['autocomplete.multipleContainer.invalidFocusShadow']);
assert.equal(auraFieldTokens['calendar.input.joinedInvalidFocusShadow'], 'initial');
assert.equal(auraFieldTokens['calendar.input.joinedFrameInvalidOpenFocusShadow'], 'initial');
assert.match(fluent['button.root.focusShadow'], /^inset/);
assert.equal(fluent['inputtext.root.disabledBackground'], '#f3f2f1');
assert.equal(fluent['inputtext.root.disabledBorderColor'], '#f3f2f1');
assert.equal(fluent['inputtext.root.disabledColor'], '#a19f9d');
assert.equal(fluent['inputtext.root.disabledOpacity'], '1');
assert.notEqual(lara['dialog.content.background'], laraDark['dialog.content.background']);
assert.equal(lara['dialog.root.borderStyle'], 'none');
assert.equal(laraDark['dialog.root.borderStyle'], 'solid');

const brand = definePreset(createLegacyPreset('lara-dark-blue'), { semantic: { primary: { color: '#123456' } }, components: { button: { root: { paddingX: '0.5rem' } } } });

assert.equal(resolvePreset(brand, 'dark')['button.root.background'], '#123456');
assert.equal(resolvePreset(brand, 'light')['button.root.paddingX'], '0.5rem');
process.stdout.write('All ' + legacyThemeNames.length + ' fixed variants, generated assets, draft customization and representative token values passed.\n');

if (process.argv.includes('--browser')) {
    const loadFrom = path.resolve(process.env.MANTLE_TEST_PLAYWRIGHT_FROM || process.cwd());
    const requireFromTest = createRequire(path.join(loadFrom, 'package.json'));
    const { chromium } = requireFromTest('playwright-core');
    const executablePath = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((name) => name && existsSync(name));
    const browser = await chromium.launch({ executablePath });
    const markup =
        '<button id="sample-button" class="p-button p-component"><span id="sample-button-label" class="p-button-label">Save</span></button>' +
        '<input id="sample-input" type="text" class="p-inputtext p-component" value="Docs">' +
        '<div id="sample-dropdown-rest" class="p-dropdown p-component"><span class="p-dropdown-label p-inputtext">Docs</span></div>' +
        '<div id="sample-dropdown-focus" class="p-dropdown p-component p-focus"><span class="p-dropdown-label p-inputtext">Docs</span></div>' +
        '<div class="p-dropdown p-dropdown-clearable p-component"><span id="sample-dropdown-clear-label" class="p-dropdown-label p-inputtext">Docs</span><svg id="sample-dropdown-clear-icon" class="p-dropdown-clear-icon"></svg></div>' +
        '<div id="sample-dropdown-panel" class="p-dropdown-panel p-component">' +
        '<div id="sample-dropdown-header" class="p-dropdown-header"><input id="sample-dropdown-filter" class="p-dropdown-filter p-inputtext p-component"><svg id="sample-dropdown-search-icon" class="p-dropdown-filter-icon"></svg></div>' +
        '<ul class="p-dropdown-items"><li id="sample-dropdown-group" class="p-dropdown-item-group">Heading</li>' +
        '<li class="p-dropdown-item"><svg id="sample-dropdown-check" class="p-dropdown-check-icon"></svg><span class="p-dropdown-item-label">Option</span></li></ul></div>' +
        '<span class="p-autocomplete p-component"><input id="sample-autocomplete-single" class="p-autocomplete-input p-inputtext p-component"></span>' +
        '<span class="p-autocomplete p-component"><input id="sample-autocomplete-filled" class="p-autocomplete-input p-inputtext p-component p-variant-filled"></span>' +
        '<span class="p-autocomplete p-component p-invalid"><input id="sample-autocomplete-invalid" aria-invalid="true" class="p-autocomplete-input p-inputtext p-component"></span>' +
        '<span id="sample-autocomplete-joined" class="p-autocomplete p-component p-autocomplete-dd"><input id="sample-autocomplete-joined-input" class="p-autocomplete-input p-inputtext p-component"><button class="p-autocomplete-dropdown p-button p-component">Open</button></span>' +
        '<div class="p-dialog-mask p-component-overlay"><div id="sample-dialog" class="p-dialog p-component"><div id="sample-header" class="p-dialog-header"><span class="p-dialog-title">Dialog</span><div class="p-dialog-header-icons"><button class="p-dialog-header-icon">Close</button></div></div><div id="sample-content" class="p-dialog-content">Preview</div><div id="sample-footer" class="p-dialog-footer">Save</div></div></div>';
    const properties = {
        'sample-button': ['backgroundColor', 'color', 'fontFamily', 'fontSize', 'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'borderRadius', 'paddingLeft', 'paddingTop', 'boxShadow'],
        'sample-button-label': ['fontWeight'],
        'sample-input': ['backgroundColor', 'color', 'fontFamily', 'borderRadius', 'paddingLeft', 'paddingTop'],
        'sample-dropdown-rest': ['borderTopWidth', 'boxShadow'],
        'sample-dropdown-focus': ['borderTopColor', 'borderTopWidth', 'boxShadow'],
        'sample-dropdown-panel': ['borderTopColor', 'borderTopWidth', 'borderTopStyle'],
        'sample-dropdown-clear-label': ['paddingRight'],
        'sample-dropdown-clear-icon': ['right', 'color'],
        'sample-dropdown-group': ['paddingTop', 'paddingLeft', 'backgroundColor', 'color', 'fontWeight', 'cursor'],
        'sample-dropdown-check': ['marginLeft', 'marginRight'],
        'sample-dropdown-filter': ['paddingRight', 'marginRight'],
        'sample-dropdown-header': ['borderBottomWidth'],
        'sample-dropdown-search-icon': ['right'],
        'sample-autocomplete-single': ['borderTopColor', 'borderTopWidth', 'boxShadow'],
        'sample-autocomplete-filled': ['borderTopColor', 'borderTopWidth', 'boxShadow'],
        'sample-autocomplete-invalid': ['borderTopColor', 'borderTopWidth', 'boxShadow'],
        'sample-autocomplete-joined': ['borderTopWidth', 'boxShadow'],
        'sample-autocomplete-joined-input': ['borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'boxShadow'],
        'sample-dialog': ['borderTopWidth', 'borderTopStyle', 'borderRadius', 'boxShadow'],
        'sample-header': ['backgroundColor', 'color', 'paddingLeft', 'paddingTop'],
        'sample-content': ['backgroundColor', 'color', 'paddingBottom'],
        'sample-footer': ['backgroundColor', 'color', 'paddingBottom']
    };
    const fixtures = legacyThemeNames;
    const regressions = [];
    let compared = 0;

    try {
        const page = await browser.newPage({ colorScheme: 'dark' });

        const read = async (css) => {
            await page.setContent('<style>' + css + '\n*{transition:none!important;animation:none!important}</style>' + markup);
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'sample-button');
            return page.evaluate(
                (properties) =>
                    Object.fromEntries(
                        Object.entries(properties).map(([id, names]) => {
                            const element = document.getElementById(id);

                            if (id.startsWith('sample-autocomplete-')) {
                                (element.querySelector('input') ?? element).focus();
                            }
                            const style = window.getComputedStyle(element);

                            return [id, Object.fromEntries(names.map((name) => [name, style[name]]))];
                        })
                    ),
                properties
            );
        };

        for (const name of fixtures) {
            const baseline = await read(await fs.readFile(path.join(source, name, 'theme.css'), 'utf8'));
            const preset = createLegacyPreset(name);
            const next = await read(createPresetCssWithStyles(preset, { darkModeSelector: false }, createComponentStyles));
            const runtime = await read(createPresetCssWithStyles(preset, { darkModeSelector: false }, createRuntimeAppearance));

            for (const [part, styles] of Object.entries(baseline)) {
                if (part.startsWith('sample-dropdown-') || part.startsWith('sample-autocomplete-')) {
                    assert.deepEqual(runtime[part], next[part], name + ' CSS/runtime ' + part);
                }

                for (const [property, value] of Object.entries(styles)) {
                    if (part === 'sample-dropdown-panel' && styles.borderTopWidth === '0px' && property !== 'borderTopWidth') {
                        continue;
                    }
                    compared++;

                    if (next[part][property] !== value) {
                        regressions.push({ name, part, property, expected: value, actual: next[part][property] });
                    }
                }
            }
        }
        process.stdout.write('Browser checked ' + compared + ' legacy Button/InputText/Dropdown/AutoComplete/Dialog properties across ' + fixtures.length + ' variants.\n');

        if (regressions.length) {
            console.table(regressions);

            if (!process.argv.includes('--report-only')) {
                assert.fail(regressions.length + ' legacy properties differ');
            }
        }
    } finally {
        await browser.close();
    }
}
