import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { ColorPicker } from '../../components/lib/colorpicker/ColorPicker';
import { Column } from '../../components/lib/column/Column';
import { DataTable } from '../../components/lib/datatable/DataTable';
import { InputText } from '../../components/lib/inputtext/InputText';
import { OverlayPanel } from '../../components/lib/overlaypanel/OverlayPanel';
import { RadioButton } from '../../components/lib/radiobutton/RadioButton';
import { Aura, definePreset } from '../../components/lib/themes/themes';

const root = createRoot(document.getElementById('app'));
const staticTheme = document.documentElement.dataset.staticTheme === 'true';
const results = document.getElementById('portal-theme-test-results');
const assertions = [];
const overlay = React.createRef();
const anchor = React.createRef();
const theme = staticTheme
    ? undefined
    : {
          preset: definePreset(Aura, { semantic: { border: { width: '3px', strongWidth: '4px' }, formField: { placeholderOpacity: '0.55' } } }),
          options: { prefix: 'appearance-probe', darkModeSelector: '.app-dark' }
      };
const values = [{ name: 'Aura' }];

const read = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo);

const assert = (name, actual, expected) => {
    assertions.push({ name, actual, expected, passed: actual === expected });

    if (actual !== expected) {
        throw new Error(name + ': expected ' + expected + ', got ' + actual);
    }
};

const run = async () => {
    flushSync(() =>
        root.render(
            <MantleProvider value={{ theme, cssTransition: false }}>
                <div className="app-dark">
                    <InputText id="standard-field" placeholder="Standard" />
                    <InputText
                        id="scoped-field"
                        placeholder="Scoped"
                        dt={{
                            root: { borderWidth: '5px', borderStyle: 'dashed', placeholderOpacity: '0.35' },
                            extend: { custom: { minimumWidth: '243px' } },
                            css: ({ dt }) => `#scoped-field { min-width: ${dt('inputtext.custom.minimumWidth')}; }`
                        }}
                    />
                    <RadioButton id="radio" checked dt={{ icon: { borderRadius: '24%' } }} />
                    <ColorPicker id="picker" inline alpha value="0f506080" dt={{ alpha: { gap: '11px', swatchSize: '30px', sliderHeight: '21px' } }} />
                    <DataTable id="table" value={values} showGridlines>
                        <Column field="name" header="Name" />
                    </DataTable>
                    <button ref={anchor} type="button" onClick={(event) => overlay.current.show(event)}>
                        Open overlay
                    </button>
                    <OverlayPanel ref={overlay} dt={{ arrow: { size: '13px', outerSize: '15px', gap: '17px' } }}>
                        Token-sized arrow
                    </OverlayPanel>
                </div>
            </MantleProvider>
        )
    );

    assert('shared field border width', read('#standard-field').borderTopWidth, staticTheme ? '1px' : '3px');
    assert('instance field border does not leak', read('#scoped-field').borderTopWidth, staticTheme ? '1px' : '5px');
    assert('instance field border style', read('#scoped-field').borderTopStyle, staticTheme ? 'solid' : 'dashed');

    if (!staticTheme) {
        assert('custom local token styles a property outside the built-in set', read('#scoped-field').minWidth, '243px');
        assert('custom local token does not affect a sibling', read('#standard-field').minWidth, '0px');
    }

    assert('shared placeholder opacity', read('#standard-field', '::placeholder').opacity, staticTheme ? '1' : '0.55');
    assert('instance placeholder opacity', read('#scoped-field', '::placeholder').opacity, staticTheme ? '1' : '0.35');
    assert('strong radio border width', read('#radio .p-radiobutton-box').borderTopWidth, staticTheme ? '2px' : '4px');
    assert('radio dot radius', read('#radio .p-radiobutton-icon').borderTopLeftRadius, staticTheme ? '50%' : '24%');
    assert('ColorPicker alpha spacing', read('#picker .p-colorpicker-alpha').columnGap, staticTheme ? '8px' : '11px');
    assert('ColorPicker alpha swatch', read('#picker .p-colorpicker-alpha-preview').width, staticTheme ? '24px' : '30px');
    assert('ColorPicker alpha slider', read('#picker .p-colorpicker-alpha-slider').height, staticTheme ? '16px' : '21px');
    assert('DataTable gridline width', read('#table td').borderTopWidth, staticTheme ? '1px' : '3px');

    flushSync(() => anchor.current.click());
    await new Promise((resolve) => setTimeout(resolve, 120));
    assert('overlay remains body-portaled', overlay.current.getElement().parentElement === document.body, true);
    assert('portaled popup arrow inner size', read('.p-overlaypanel', '::after').borderLeftWidth, staticTheme ? '8px' : '13px');
    assert('portaled popup arrow outer size', read('.p-overlaypanel', '::before').borderLeftWidth, staticTheme ? '10px' : '15px');

    flushSync(() => root.unmount());
    assert('owned styles cleaned up', document.querySelectorAll('style[data-mantle-theme]').length, 0);
};

run()
    .then(() => {
        results.textContent = JSON.stringify({ passed: true, assertions });
    })
    .catch((error) => {
        results.textContent = JSON.stringify({ passed: false, error: error.message, assertions });
    });
