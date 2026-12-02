import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Checkbox } from '../../components/lib/checkbox/Checkbox';
import { RadioButton } from '../../components/lib/radiobutton/RadioButton';
import { Button } from '../../components/lib/button/Button';
import { Dropdown } from '../../components/lib/dropdown/Dropdown';
import { InputText } from '../../components/lib/inputtext/InputText';
import { Aura, definePreset } from '../../components/lib/themes/themes';

const assertions = [];
const documentRoot = document.documentElement;
const isStatic = documentRoot.dataset.staticTheme === 'true';
const dark = documentRoot.dataset.testGroup === 'dark';
const root = createRoot(document.getElementById('app'));
const select = React.createRef();

const assert = (name, actual, expected) => {
    assertions.push({ name, actual, expected, passed: actual === expected });
    if (actual !== expected) {
        throw new Error(name + ': expected ' + expected + ', got ' + actual);
    }
};
const css = (selector) => getComputedStyle(document.querySelector(selector));

const run = async () => {
    documentRoot.classList.toggle('test-dark', dark);
    const theme = isStatic
        ? undefined
        : {
              preset: definePreset(Aura, {
                  components: { button: { root: { paddingX: '28px' } } }
              }),
              options: { prefix: 'no-lara', darkModeSelector: '.test-dark' }
          };

    flushSync(() =>
        root.render(
            <MantleProvider value={{ theme, cssTransition: false }}>
                <Button id="button" label="Action" />
                <Button id="outlined" label="Outlined" outlined />
                <Button id="small" label="Small" size="small" />
                <Button id="round" label="Rounded" rounded raised />
                <Button id="disabled" label="Disabled" disabled />
                <Button id="custom" label="Custom" dt={{ root: { paddingX: '36px', focusWidth: '4px' } }} />
                <Checkbox inputId="theme-checkbox" checked />
                <RadioButton inputId="theme-radio" checked />
                <InputText id="field" placeholder="Field" />
                <InputText id="invalid" invalid />
                <Dropdown id="dropdown" options={['One', 'Two']} placeholder="Choose" ref={select} />
            </MantleProvider>
        )
    );

    assert('no external styles in provider mode', document.querySelectorAll('link[rel="stylesheet"]').length, isStatic ? 1 : 0);
    for (const id of ['theme-checkbox', 'theme-radio']) {
        assert(id + ' has no visible native glyph', css('#' + id).opacity, '0');
        assert(id + ' retains its input hit area', css('#' + id).position, 'absolute');
    }

    if (isStatic) {
        assert('static theme retains its document font', css('html').fontFamily.includes('Inter var'), true);
        assert('static theme retains a foreground surface for headings', css('html').getPropertyValue('--surface-900').trim(), dark ? '#ffffff' : '#111827');
    }

    assert('light/dark choice flows to button', css('#button').colorScheme, dark ? 'dark' : 'light');
    assert('button layout remains structural', css('#button').display, 'inline-flex');
    assert('button has Aura spacing', css('#button').paddingLeft, isStatic ? '20px' : '28px');
    assert('outlined variant has a visible border', css('#outlined').borderLeftWidth, '1px');
    assert('small button has its own sizing', css('#small').fontSize, '14px');
    assert('rounded button has its own radius', css('#round').borderTopLeftRadius, '32px');
    assert('raised button has a shadow', css('#round').boxShadow !== 'none', true);
    assert('disabled button has reduced opacity', css('#disabled').opacity, '0.6');
    assert('per-instance token overrides the preset only in provider mode', css('#custom').paddingLeft, isStatic ? '20px' : '36px');

    document.getElementById('custom').focus();
    assert('keyboard-focus outline follows the token', css('#custom').outlineWidth, isStatic ? '1px' : '4px');
    assert('field is rounded on both sides', css('#field').borderTopRightRadius, css('#field').borderTopLeftRadius);
    assert('invalid field has a different border color', css('#field').borderLeftColor !== css('#invalid').borderLeftColor, true);
    assert('dropdown owns the border, not the label', css('#dropdown .p-dropdown-label').borderLeftWidth, '0px');

    flushSync(() => select.current.show());
    await new Promise((resolve) => setTimeout(resolve, 120));
    assert('dropdown panel lives under body', document.querySelector('.p-dropdown-panel').parentElement === document.body, true);
    assert('portaled panel follows the originating scheme', css('.p-dropdown-panel').colorScheme, dark ? 'dark' : 'light');
    assert('portaled panel has appearance', css('.p-dropdown-panel').boxShadow !== 'none', true);
    flushSync(() => root.unmount());
};

run()
    .then(() => ({ passed: true, assertions }))
    .catch((error) => ({ passed: false, error: error.message, assertions }))
    .then((report) => (document.getElementById('portal-theme-test-results').textContent = JSON.stringify(report)));
