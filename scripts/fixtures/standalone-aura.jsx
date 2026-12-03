import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Checkbox } from '../../components/lib/checkbox/Checkbox';
import { RadioButton } from '../../components/lib/radiobutton/RadioButton';
import { Button } from '../../components/lib/button/Button';
import { Dropdown } from '../../components/lib/dropdown/Dropdown';
import { InputSwitch } from '../../components/lib/inputswitch/InputSwitch';
import { InputText } from '../../components/lib/inputtext/InputText';
import { Column } from '../../components/lib/column/Column';
import { DataTable } from '../../components/lib/datatable/DataTable';
import { TabPanel, TabView } from '../../components/lib/tabview/TabView';
import { ToggleButton } from '../../components/lib/togglebutton/ToggleButton';
import { Tree } from '../../components/lib/tree/Tree';
import { TreeTable } from '../../components/lib/treetable/TreeTable';
import { Galleria } from '../../components/lib/galleria/Galleria';
import { SpeedDial } from '../../components/lib/speeddial/SpeedDial';
import { SplitButton } from '../../components/lib/splitbutton/SplitButton';
import { Panel } from '../../components/lib/panel/Panel';
import { Aura, applyPreset, definePreset, removePreset } from '../../components/lib/themes/themes';

const assertions = [];
const documentRoot = document.documentElement;
const isGlobal = documentRoot.dataset.globalTheme === 'true';
const isStatic = documentRoot.dataset.staticTheme === 'true';
const dark = documentRoot.dataset.testGroup === 'dark';
const root = createRoot(document.getElementById('app'));
const select = React.createRef();
const gallery = React.createRef();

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

    if (isGlobal) {
        applyPreset(theme.preset, theme.options);
    }

    const contents = (
        <>
            <Button id="button" label="Action" />
            <Button id="outlined" label="Outlined" outlined />
            <Button id="small" label="Small" size="small" />
            <Button id="round" label="Rounded" rounded raised />
            <Button id="disabled" label="Disabled" disabled />
            <Button id="custom" label="Custom" dt={{ root: { paddingX: '36px', focusWidth: '4px' } }} />
            <Checkbox inputId="theme-checkbox" checked />
            <RadioButton inputId="theme-radio" checked />
            <InputSwitch id="switch-off" inputId="switch-off-input" />
            <InputSwitch id="switch-on" inputId="switch-on-input" checked />
            <ToggleButton id="theme-toggle-button" checked aria-label="Toggle" />
            <Tree id="theme-tree" value={[{ key: 'parent', label: 'Parent', children: [{ key: 'child', label: 'Child' }] }]} />
            <TabView id="theme-tabs" scrollable>
                <TabPanel header="First">First panel</TabPanel>
                <TabPanel header="Second">Second panel</TabPanel>
            </TabView>
            <InputText id="field" placeholder="Field" />
            <Panel>
                <div className="p-inputgroup">
                    <span className="p-inputgroup-addon" id="field-addon">
                        @
                    </span>
                    <InputText id="group-field" />
                </div>
            </Panel>
            <div id="speed">
                <SpeedDial model={[{ label: 'Action' }]} visible />
            </div>
            <div id="split">
                <SplitButton label="Save" model={[{ label: 'Delete' }]} />
            </div>
            <div id="split-outlined">
                <SplitButton label="Save" severity="success" outlined model={[{ label: 'Delete' }]} />
            </div>
            <DataTable id="striped-data" stripedRows value={[{ name: 'Even' }, { name: 'Odd' }]}>
                <Column field="name" />
            </DataTable>
            <TreeTable
                id="striped-tree"
                stripedRows
                value={[
                    { key: 'even', data: { name: 'Even' } },
                    { key: 'odd', data: { name: 'Odd' } }
                ]}
            >
                <Column field="name" expander />
            </TreeTable>
            <InputText id="invalid" invalid />
            <Dropdown id="dropdown" options={['One', 'Two']} placeholder="Choose" ref={select} />
            <Galleria ref={gallery} fullScreen value={['One']} item={(item) => <span>{item}</span>} showThumbnails={false} />
        </>
    );
    flushSync(() => root.render(isGlobal ? contents : <MantleProvider value={{ theme, cssTransition: false }}>{contents}</MantleProvider>));

    assert('only static mode loads an external stylesheet', document.querySelectorAll('link[rel="stylesheet"]').length, isStatic ? 1 : 0);
    for (const id of ['theme-checkbox', 'theme-radio']) {
        assert(id + ' has no visible native glyph', css('#' + id).opacity, '0');
        assert(id + ' retains its input hit area', css('#' + id).position, 'absolute');
    }

    for (const id of ['switch-off', 'switch-on']) {
        const input = document.getElementById(id + '-input');
        const track = document.querySelector('#' + id + ' .p-inputswitch-slider');
        const handle = getComputedStyle(track, '::before');
        const { x, y, width, height } = input.getBoundingClientRect();

        assert(id + ' has no visible native glyph', getComputedStyle(input).opacity, '0');
        assert(id + ' has a positioned track', getComputedStyle(track).position, 'absolute');
        assert(id + ' has a visible knob', handle.content, '""');
        assert(id + ' has a sized knob', parseFloat(handle.width) > 0, true);
        assert(id + ' retains a clickable input over the track', width > 0 && height > 0 && document.elementFromPoint(x + width / 2, y + height / 2) === input, true);
        assert(id + ' knob translation follows checked state', handle.transform !== 'none', id === 'switch-on');
    }

    const toggleInput = document.querySelector('#theme-toggle-button input');
    const toggleRect = toggleInput.getBoundingClientRect();

    assert('ToggleButton hides the native checkbox', getComputedStyle(toggleInput).opacity, '0');
    assert('ToggleButton input covers its visible button', document.elementFromPoint(toggleRect.x + toggleRect.width / 2, toggleRect.y + toggleRect.height / 2) === toggleInput, true);
    assert('Tree aligns its label and toggler on one row', css('#theme-tree .p-treenode-content').display, 'flex');
    assert('Tree centers its row contents', css('#theme-tree .p-treenode-content').alignItems, 'center');
    assert('TabView contains the header ripple', css('#theme-tabs .p-tabview-nav-link').position, 'relative');
    assert('TabView clips the header ripple', css('#theme-tabs .p-tabview-nav-link').overflow, 'hidden');
    assert('Scrollable TabView has a horizontal scroll container', css('#theme-tabs .p-tabview-nav-content').overflowX, 'auto');

    if (isStatic) {
        assert('static theme retains its document font', css('html').fontFamily.includes('Inter var'), true);
        assert('static theme retains a foreground surface for headings', css('html').getPropertyValue('--surface-900').trim(), dark ? '#ffffff' : '#111827');
    }

    assert('input group add-on uses the correct neutral background', css('#field-addon').backgroundColor, dark ? 'rgb(39, 39, 42)' : 'rgb(244, 244, 245)');
    const trigger = css('#speed .p-speeddial-button');
    const action = css('#speed .p-speeddial-action');
    assert('speed dial trigger is square before rounding', trigger.width, trigger.height);
    assert('speed dial trigger is circular', trigger.borderRadius, '50%');
    assert('speed dial action is square before rounding', action.width, action.height);
    assert('speed dial action is circular', action.borderRadius, '50%');
    for (const id of ['split', 'split-outlined']) {
        const a = document.querySelector('#' + id + ' .p-splitbutton-defaultbutton');
        const b = document.querySelector('#' + id + ' .p-splitbutton-menubutton');
        assert(id + ' buttons meet without overlapping', a.getBoundingClientRect().right, b.getBoundingClientRect().left);
        assert(id + ' has no duplicated seam border', getComputedStyle(a).borderRightWidth, '0px');
        assert(id + ' has square inside corners', getComputedStyle(b).borderTopLeftRadius, '0px');
    }

    for (const id of ['striped-data', 'striped-tree']) {
        const first = css('#' + id + ' tbody > tr:first-child');
        const second = css('#' + id + ' tbody > tr:nth-child(2)');
        assert(id + ' has a visible alternating row', first.backgroundColor !== second.backgroundColor, true);
        assert(id + ' has a scheme-appropriate stripe', second.backgroundColor, dark ? 'rgb(39, 39, 42)' : 'rgb(250, 250, 250)');
    }

    assert('light/dark choice flows to button', css('#button').colorScheme, dark ? 'dark' : 'light');
    assert('button layout remains structural', css('#button').display, 'inline-flex');
    assert('button uses default Aura vertical padding', css('#button').paddingTop, '12px');
    assert('button horizontal padding follows the preset', css('#button').paddingLeft, isStatic ? '20px' : '28px');
    assert('outlined variant has a visible border', css('#outlined').borderLeftWidth, '1px');
    assert('small button has its own sizing', css('#small').fontSize, '14px');
    assert('rounded button has its own radius', css('#round').borderTopLeftRadius, '32px');
    assert('raised button has a shadow', css('#round').boxShadow !== 'none', true);
    assert('disabled button has reduced opacity', css('#disabled').opacity, '0.6');
    assert('per-instance token overrides the runtime preset', css('#custom').paddingLeft, isStatic ? '20px' : '36px');

    document.getElementById('custom').focus();
    assert('keyboard-focus outline follows the token', css('#custom').outlineWidth, isStatic ? '1px' : '4px');
    assert('text field uses Aura font sizing instead of the browser default', css('#field').fontSize, '16px');
    assert('text field uses default Aura vertical padding', css('#field').paddingTop, '12px');
    assert('field is rounded on both sides', css('#field').borderTopRightRadius, css('#field').borderTopLeftRadius);
    assert('invalid field has a different border color', css('#field').borderLeftColor !== css('#invalid').borderLeftColor, true);
    assert('dropdown owns the border, not the label', css('#dropdown .p-dropdown-label').borderLeftWidth, '0px');

    const galleryMask = '.p-galleria-mask';
    const settle = () => new Promise((resolve) => setTimeout(resolve, 350));

    await settle();
    assert('closed fullscreen Galleria never dims the document', css(galleryMask).backgroundColor, 'rgba(0, 0, 0, 0)');
    flushSync(() => gallery.current.show());
    await settle();
    assert('open fullscreen Galleria dims the document', css(galleryMask).backgroundColor, 'rgba(0, 0, 0, 0.9)');
    flushSync(() => gallery.current.hide());
    await settle();
    assert('closing fullscreen Galleria clears the backdrop', css(galleryMask).backgroundColor, 'rgba(0, 0, 0, 0)');

    flushSync(() => select.current.show());
    await new Promise((resolve) => setTimeout(resolve, 120));
    assert('dropdown panel lives under body', document.querySelector('.p-dropdown-panel').parentElement === document.body, true);
    assert('portaled panel follows the originating scheme', css('.p-dropdown-panel').colorScheme, dark ? 'dark' : 'light');
    assert('portaled panel has appearance', css('.p-dropdown-panel').boxShadow !== 'none', true);
    flushSync(() => root.unmount());

    if (isGlobal) {
        removePreset();
    }
};

run()
    .then(() => ({ passed: true, assertions }))
    .catch((error) => ({ passed: false, error: error.message, assertions }))
    .then((report) => (document.getElementById('portal-theme-test-results').textContent = JSON.stringify(report)));
