/* Public packed editable-component journeys in static and tokenized modes. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Chips } from '@mantle-ui/react/chips';
import { ColorPicker } from '@mantle-ui/react/colorpicker';
import { Editor } from '@mantle-ui/react/editor';
import { FloatLabel } from '@mantle-ui/react/floatlabel';
import { IconField } from '@mantle-ui/react/iconfield';
import { Inplace, InplaceContent, InplaceDisplay } from '@mantle-ui/react/inplace';
import { InputIcon } from '@mantle-ui/react/inputicon';
import { InputText } from '@mantle-ui/react/inputtext';
import { Mention } from '@mantle-ui/react/mention';
IMPORT_PRESET

function ColorCase() {
    const [value, setValue] = useState('33669904');
    const [inline, setInline] = useState({ r: 12, g: 34, b: 56, a: 0.015 });
    return h('section', {id: 'color-case'},
        h(ColorPicker, {inputId: 'alpha-preview', alpha: true, format: 'hex', value, onChange: event => setValue(event.value)}),
        h(ColorPicker, {inputId: 'disabled-color', disabled: true, alpha: true, value: '336699ff'}),
        h(ColorPicker, {inline: true, readOnly: true, alpha: true, format: 'rgb', value: inline, onChange: event => setInline(event.value), alphaLabel: 'Locked opacity'}),
        h('output', {id: 'alpha-result'}, value),
        h('output', {id: 'inline-result'}, JSON.stringify(inline)));
}

function ObjectColorCase({format, channels}) {
    const [value, setValue] = useState({...channels, a: 4 / 255});
    const [changes, setChanges] = useState(0);
    return h('section', {id: format + '-color-case'},
        h(ColorPicker, {inline: true, alpha: true, format, value, alphaLabel: format + ' opacity',
            onChange: event => {
                setValue(event.value);
                setChanges(count => count + 1);
            }}),
        h('button', {type: 'button', id: format + '-set-zero', onClick: () => setValue({...channels, a: 0})}, 'Set zero opacity'),
        h('button', {type: 'button', id: format + '-set-49', onClick: () => setValue({...channels, a: 0.49})}, 'Set 49% opacity'),
        h('output', {id: format + '-color-result'}, JSON.stringify({value, changes})));
}

function ChipsCase() {
    const [value, setValue] = useState(['Alpha']);
    const [removed, setRemoved] = useState([]);
    const [blurCount, setBlurCount] = useState(0);
    return h('section', {id: 'chips-case'},
        h(Chips, {inputId: 'chips-input', value, max: 3, separator: ',', allowDuplicate: false, onChange: event => setValue(event.value), onRemove: event => setRemoved(values => [...values, event.value]), onBlur: () => setBlurCount(count => count + 1)}),
        h(Chips, {inputId: 'disabled-chips', disabled: true, value: ['Locked']}),
        h(Chips, {inputId: 'read-only-chips', readOnly: true, value: ['Read only']}),
        h('output', {id: 'chips-result'}, JSON.stringify({value, removed, blurCount})));
}

const datasets = {
    '@': [{ name: 'alex', value: 'alex' }, { name: 'alina', value: 'alina' }, { name: 'brian', value: 'brian' }],
    '#': [{ tag: 'budget', value: 'budget' }, { tag: 'build', value: 'build' }, { tag: 'design', value: 'design' }]
};

function MentionCase() {
    const [value, setValue] = useState('');
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState([]);
    return h('section', {id: 'mention-case'},
        h(Mention, { id: 'mention-control', value, trigger: ['@', '#'], field: location.hash === '#array-fields' ? ['name', 'tag'] : 'value', suggestions, delay: 80,
            onChange: event => setValue(event.target.value),
            onSearch: event => {
                setQuery(event.trigger + event.query);
                setSuggestions(datasets[event.trigger].filter(item => Object.values(item)[0].startsWith(event.query)));
            },
            onSelect: event => setSelected(items => [...items, Object.values(event.suggestion)[0]]) }),
        h(Mention, {id: 'disabled-mention', disabled: true}),
        h('output', {id: 'mention-query'}, query),
        h('output', {id: 'mention-selection'}, JSON.stringify(selected)));
}

function EditorCase() {
    const [value, setValue] = useState('<p>Initial</p>');
    const [events, setEvents] = useState([]);
    const [loaded, setLoaded] = useState(false);
    return h('section', {id: 'editor-case'},
        h(Editor, {id: 'rich-editor', value, style: {height: '95px'}, formats: ['bold'],
            headerTemplate: h('span', {className: 'ql-formats'}, h('button', {type: 'button', className: 'ql-bold', 'aria-label': 'Bold'})),
            onLoad: () => setLoaded(true),
            onTextChange: event => {
                setValue(event.htmlValue);
                setEvents(previous => [...previous, [event.source, event.textValue]]);
            } }),
        h(Editor, {id: 'locked-editor', readOnly: true, value: '<p>Locked editor</p>', style: {height: '55px'}}),
        h('output', {id: 'editor-ready'}, String(loaded)),
        h('output', {id: 'editor-result'}, value),
        h('output', {id: 'editor-events'}, JSON.stringify(events)));
}

function InplaceCase() {
    const [active, setActive] = useState(false);
    const [value, setValue] = useState('Original label');
    const [events, setEvents] = useState([]);
    const record = event => setEvents(items => [...items, event]);
    return h('section', {id: 'inplace-case'},
        h(Inplace, {id: 'editable-inplace', active, closable: true, onToggle: event => setActive(event.value), onOpen: () => record('open'), onClose: () => record('close')},
            h(InplaceDisplay, null, value),
            h(InplaceContent, null, h(InputText, {id: 'inplace-input', value, onChange: event => setValue(event.target.value)}))),
        h(Inplace, {id: 'locked-inplace', disabled: true}, h(InplaceDisplay, null, 'Locked label'), h(InplaceContent, null, 'This content is inaccessible')),
        h('output', {id: 'inplace-events'}, JSON.stringify(events)));
}

function FloatingCase() {
    return h('section', {id: 'float-case', style: {display: 'flex', gap: '16px', marginTop: '26px'}},
        ...['left', 'right'].map(side => h(FloatLabel, {key: side, id: 'float-' + side},
            h(IconField, {iconPosition: side},
                h(InputIcon, {'aria-hidden': true}, h('svg', {width: 16, height: 16, viewBox: '0 0 16 16'}, h('circle', {cx: 8, cy: 8, r: 5, fill: 'currentColor'}))),
                h(InputText, {id: 'value-' + side, placeholder: side + ' placeholder'})),
            h('label', {htmlFor: 'value-' + side}, side + ' field'))),
        h(InputText, {id: 'outside-placeholder', 'aria-label': 'Outside floating fields', placeholder: 'Visible standalone placeholder'}),
        h('button', {id: 'float-blur'}, 'Outside fields'));
}

createRoot(document.getElementById('app')).render(h(MantleProvider, {themeMode: 'controlled', value: {theme: PRESET, cssTransition: false}},
    h(ColorCase), h(ObjectColorCase, {format: 'rgb', channels: {r: 12, g: 34, b: 56}}),
    h(ObjectColorCase, {format: 'hsb', channels: {h: 217, s: 31, b: 62}}), h(ChipsCase), h(MentionCase), h(EditorCase), h(InplaceCase), h(FloatingCase)));
`;

async function colorPicker(page) {
    const result = page.locator('#alpha-result');
    const preview = page.locator('#alpha-preview');
    await preview.press('Space');
    const alpha = page.getByRole('slider', { name: 'Opacity', exact: true });
    await alpha.waitFor();
    assert.equal(await alpha.getAttribute('aria-valuetext'), '2%');
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Opacity');
    const panel = page.locator('.p-colorpicker-panel').filter({ has: alpha });
    assert.equal(await panel.evaluate((node) => node.closest('#app') === null), true);
    await panel.locator('.p-colorpicker-hue').click({ position: { x: 6, y: 75 } });
    const hueChanged = (await result.textContent()).toLowerCase();
    assert.notEqual(hueChanged, '33669904');
    assert.match(hueChanged, /^[a-f0-9]{6}04$/);
    await alpha.press('ArrowRight');
    assert.equal(await alpha.getAttribute('aria-valuetext'), '3%');
    assert.match((await result.textContent()).toLowerCase(), /^[a-f0-9]{6}08$/);
    await alpha.press('Home');
    assert.match((await result.textContent()).toLowerCase(), /^[a-f0-9]{6}00$/);
    await alpha.press('End');
    assert.match((await result.textContent()).toLowerCase(), /^[a-f0-9]{6}ff$/);
    await alpha.press('Escape');
    await alpha.waitFor({ state: 'detached' });
    assert.equal(await preview.evaluate((el) => el === document.activeElement), true);
    assert.equal(await page.locator('#disabled-color').isDisabled(), true);
    const inline = page.getByRole('slider', { name: 'Locked opacity' });
    assert.equal(await inline.getAttribute('aria-readonly'), 'true');
    const inlineBefore = await page.locator('#inline-result').textContent();
    await inline.press('Home');
    assert.equal(await page.locator('#inline-result').textContent(), inlineBefore);
    return 'ColorPicker keyboard opens body portal and focuses opacity; real hue click preserves 04; arrow/Home/End change alpha; Escape returns focus; disabled and inline read-only are enforced';
}

async function colorPickerObjectFormats(page) {
    for (const [format, channels] of [
        ['rgb', { r: 12, g: 34, b: 56 }],
        ['hsb', { h: 217, s: 31, b: 62 }]
    ]) {
        const scope = page.locator('#' + format + '-color-case');
        const output = scope.locator('output');
        const read = async () => JSON.parse(await output.textContent());
        const opacity = scope.getByRole('slider', { name: format + ' opacity', exact: true });
        const plane = scope.locator('.p-colorpicker-color-selector');
        await opacity.waitFor();
        assert.deepEqual(await read(), { value: { ...channels, a: 4 / 255 }, changes: 0 });
        assert.equal(await opacity.getAttribute('aria-valuetext'), '2%');

        await plane.click({ position: { x: 65, y: 30 } });
        const edited = await read();
        assert.ok(edited.changes > 0);
        const { a, ...editedChannels } = edited.value;
        assert.equal(a, 4 / 255, format + ' color edit preserves sub-percent precision');
        assert.notDeepEqual(editedChannels, channels);

        await scope.locator('#' + format + '-set-zero').click();
        assert.deepEqual(await read(), { value: { ...channels, a: 0 }, changes: edited.changes });
        assert.equal(await opacity.inputValue(), '0');
        await plane.click({ position: { x: 47, y: 58 } });
        const zeroEdited = await read();
        assert.ok(zeroEdited.changes > edited.changes);
        assert.equal(zeroEdited.value.a, 0, format + ' color edit preserves zero alpha');

        await scope.locator('#' + format + '-set-49').click();
        assert.deepEqual(await read(), { value: { ...channels, a: 0.49 }, changes: zeroEdited.changes });
        await opacity.press('ArrowRight');
        const stepped = await read();
        assert.deepEqual(stepped, { value: { ...channels, a: 0.5 }, changes: zeroEdited.changes + 1 });

        await opacity.scrollIntoViewIfNeeded();
        const bounds = await opacity.boundingBox();
        assert.ok(bounds && bounds.x > 5, 'Native opacity slider has room for a leftward drag');
        const { x, y, width, height } = bounds;
        const centerY = y + height / 2;
        await page.mouse.move(x + width / 2, centerY);
        await page.mouse.down();
        try {
            await page.mouse.move(x - 5, centerY, { steps: 4 });
            const minimum = await read();
            assert.deepEqual(minimum.value, { ...channels, a: 0 });
            assert.ok(minimum.changes > stepped.changes);
            await page.mouse.move(x + width + 5, centerY, { steps: 8 });
            const maximum = await read();
            assert.deepEqual(maximum.value, { ...channels, a: 1 });
            assert.ok(maximum.changes > minimum.changes);
        } finally {
            await page.mouse.up();
        }
    }

    return 'ColorPicker controlled RGB and HSB preserve precise/zero alpha on color edits, keep channels on opacity-only edits, and clamp real slider drags at both ends';
}

async function chips(page) {
    const editor = page.locator('#chips-input');
    const tokens = page.locator('#chips-case').getByRole('option');
    const output = page.locator('#chips-result');
    await editor.pressSequentially('Beta,');
    await tokens.getByText('Beta', { exact: true }).waitFor();
    assert.deepEqual(JSON.parse(await output.textContent()).value, ['Alpha', 'Beta']);
    await editor.pressSequentially('Alpha,');
    assert.deepEqual(JSON.parse(await output.textContent()).value, ['Alpha', 'Beta']);
    await editor.pressSequentially('Gamma');
    await editor.press('Enter');
    await tokens.getByText('Gamma', { exact: true }).waitFor();
    assert.equal(await editor.isDisabled(), true, 'Reached max; adding another chip is disabled');
    assert.deepEqual(JSON.parse(await output.textContent()).value, ['Alpha', 'Beta', 'Gamma']);
    const remove = tokens.filter({ hasText: 'Gamma' }).locator('.p-chips-token-icon');
    await remove.click();
    await tokens.getByText('Gamma', { exact: true }).waitFor({ state: 'detached' });
    assert.equal(await editor.isEnabled(), true, 'Removing a chip reopens the input');
    assert.equal(await editor.inputValue(), '');
    await editor.press('Backspace');
    await tokens.getByText('Beta', { exact: true }).waitFor({ state: 'detached' });
    assert.deepEqual(JSON.parse(await output.textContent()).value, ['Alpha']);
    assert.deepEqual(JSON.parse(await output.textContent()).removed, ['Gamma', 'Beta']);
    assert.equal(await page.locator('#disabled-chips').isDisabled(), true);
    const readOnly = page.locator('#read-only-chips');
    assert.equal(await readOnly.evaluate((el) => el.readOnly), true);
    await readOnly.focus();
    assert.ok(await readOnly.evaluate((el) => el === document.activeElement), 'Read-only Chips stays keyboard-focusable');
    const beforeBackspace = page.url();
    await readOnly.press('Backspace');
    assert.equal(page.url(), beforeBackspace, 'Backspace on read-only Chips must not navigate away');
    assert.equal(await tokens.getByText('Read only', { exact: true }).count(), 1);
    return 'Chips separator and Enter, duplicate/max limits, keyboard/pointer removals and callbacks, disabled and read-only';
}

async function mention(page) {
    const input = page.locator('#mention-case textarea:not(:disabled)');
    const panel = page.locator('.p-mention-panel');
    await input.pressSequentially('Ping @al');
    const second = panel.getByText('alina', { exact: true });
    await second.waitFor();
    assert.equal(await page.locator('#mention-query').textContent(), '@al');
    assert.equal(await panel.getByText('brian', { exact: true }).count(), 0);
    await input.press('ArrowDown');
    await input.press('ArrowDown');
    await input.press('Enter');
    await panel.waitFor({ state: 'detached' });
    assert.equal(await input.inputValue(), 'Ping @alina ');
    await input.pressSequentially('#bu');
    const issue = panel.getByText('build', { exact: true });
    await issue.waitFor();
    assert.equal(await page.locator('#mention-query').textContent(), '#bu');
    await issue.click();
    await panel.waitFor({ state: 'detached' });
    assert.equal(await input.inputValue(), 'Ping @alina #build ');
    assert.deepEqual(JSON.parse(await page.locator('#mention-selection').textContent()), ['alina', 'build']);
    await input.pressSequentially('@al');
    await second.waitFor();
    await input.press('Escape');
    await panel.waitFor({ state: 'detached' });
    assert.equal(await input.inputValue(), 'Ping @alina #build @al');
    assert.equal(await page.locator('#mention-case textarea:disabled').count(), 1);
    return 'Mention @ and # query/field routing, delayed suggestions, arrow-and-Enter and pointer selection, Escape cancellation and disabled textarea';
}

async function editor(page) {
    const content = page.locator('#rich-editor .ql-editor');
    await page.waitForFunction(() => document.querySelector('#editor-ready')?.textContent === 'true');
    assert.equal(await content.getAttribute('contenteditable'), 'true');
    assert.equal(await content.textContent(), 'Initial');
    await content.press('End');
    await page.locator('#rich-editor').getByRole('button', { name: 'Bold', exact: true }).click();
    await page.keyboard.type(' added');
    await content.locator('strong').filter({ hasText: 'added' }).waitFor();
    assert.match(await page.locator('#editor-result').textContent(), /<strong> added<\/strong>/);
    const events = JSON.parse(await page.locator('#editor-events').textContent());
    assert.equal(events.at(-1)[0], 'user');
    assert.equal(events.at(-1)[1].trim(), 'Initial added');
    const locked = page.locator('#locked-editor .ql-editor');
    await locked.waitFor();
    assert.equal(await locked.getAttribute('contenteditable'), 'false');
    await locked.click();
    await page.keyboard.type(' rejected');
    assert.equal(await locked.textContent(), 'Locked editor');
    return 'Editor uses real Quill: packed onLoad, bold toolbar formatting, controlled HTML and user callback, read-only keyboard rejection';
}

async function inplace(page) {
    const open = page.getByRole('button', { name: 'Original label' });
    await open.press('Space');
    const input = page.locator('#inplace-input');
    await input.waitFor();
    await input.fill('Updated label');
    await page.locator('#editable-inplace').getByRole('button', { name: 'Close' }).press('Enter');
    await page.getByRole('button', { name: 'Updated label' }).waitFor();
    assert.equal(await input.count(), 0);
    const locked = page.getByRole('button', { name: 'Locked label' });
    assert.equal(await locked.getAttribute('aria-disabled'), 'true');
    await locked.press('Space');
    assert.equal(await page.getByText('This content is inaccessible').count(), 0);
    return 'Inplace controlled keyboard open/edit/close, updated display and disabled disclosure';
}

async function geometry(wrapper) {
    return wrapper.evaluate((root) => {
        const label = root.querySelector('label');
        const input = root.querySelector('input');
        const icon = root.querySelector('.p-input-icon svg');
        const field = input.getBoundingClientRect();
        const glyph = icon.getBoundingClientRect();
        const css = getComputedStyle(input);
        const placeholder = getComputedStyle(input, '::placeholder');
        return {
            labelY: label.getBoundingClientRect().y - field.y,
            labelColor: getComputedStyle(label).color,
            placeholderOpacity: Number(placeholder.opacity),
            inputHeight: field.height,
            iconWidth: glyph.width,
            iconLeft: glyph.left - field.left,
            iconRight: field.right - glyph.right,
            iconCenterOffset: (glyph.top + glyph.bottom - field.top - field.bottom) / 2,
            paddingLeft: parseFloat(css.paddingLeft),
            paddingRight: parseFloat(css.paddingRight)
        };
    });
}

async function floating(page) {
    for (const side of ['left', 'right']) {
        const wrapper = page.locator('#float-' + side);
        const input = page.getByRole('textbox', { name: side + ' field' });
        const idle = await geometry(wrapper);
        assert.ok(idle.labelY > 3 && idle.labelY < idle.inputHeight, JSON.stringify(idle));
        assert.equal(idle.iconWidth, 16);
        assert.ok(Math.abs(idle.iconCenterOffset) <= 2, JSON.stringify(idle));
        if (side === 'left') {
            assert.ok(idle.iconLeft >= 0 && idle.iconLeft + idle.iconWidth <= idle.paddingLeft + 1, JSON.stringify(idle));
        } else {
            assert.ok(idle.iconRight >= 0 && idle.iconRight + idle.iconWidth <= idle.paddingRight + 1, JSON.stringify(idle));
        }
        await input.focus();
        const focused = await geometry(wrapper);
        assert.ok(focused.labelY <= -4, JSON.stringify(focused));
        await input.fill('Retained');
        await page.locator('#float-blur').click();
        assert.ok(Math.abs((await geometry(wrapper)).labelY - focused.labelY) <= 2);
        await input.fill('');
        await page.locator('#float-blur').click();
        assert.ok(Math.abs((await geometry(wrapper)).labelY - idle.labelY) <= 2);
    }
    return 'FloatLabel with both IconField/InputIcon positions: real label focus/filled/empty placement, measured icon centering and reserved text padding';
}

async function mentionArrayFields(page) {
    const input = page.locator('#mention-case textarea:not(:disabled)');
    await input.pressSequentially('Ping @al');
    await page.locator('.p-mention-panel').getByText('alina', { exact: true }).click();
    assert.equal(await input.inputValue({ timeout: 1200 }), 'Ping @alina ');
    await input.pressSequentially('#bu');
    await page.locator('.p-mention-panel').getByText('build', { exact: true }).click();
    assert.equal(await input.inputValue({ timeout: 1200 }), 'Ping @alina #build ');
    return 'Mention configured with a separate field per trigger commits both selections without crashing';
}

async function inplaceCallbacks(page) {
    const output = '#inplace-events';
    await page.getByRole('button', { name: 'Original label' }).press('Space');
    await page.locator('#inplace-input').waitFor();
    await page.locator('#editable-inplace').getByRole('button', { name: 'Close' }).press('Enter');
    await page.getByRole('button', { name: 'Original label' }).waitFor();
    await page.waitForFunction(() => JSON.parse(document.querySelector('#inplace-events').textContent).includes('close'));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.deepEqual(JSON.parse(await page.locator(output).textContent()), ['open', 'close']);
    return 'Inplace controlled onOpen and onClose each fire once per interaction';
}

async function readPlaceholderCascade(input) {
    return input.evaluate((el) => {
        const matches = [];
        function visit(rules, path) {
            for (const rule of rules) {
                if (rule.cssRules?.length) {
                    visit(rule.cssRules, [...path, rule.name || rule.conditionText || rule.constructor.name]);
                }
                if (rule.styleSheet?.cssRules?.length) {
                    visit(rule.styleSheet.cssRules, [...path, 'import:' + (rule.layerName || rule.href)]);
                }
                if (rule.selectorText?.includes('::placeholder') && rule.style?.opacity) {
                    let relevant = false;
                    try {
                        relevant = el.matches(rule.selectorText.replaceAll('::placeholder', ''));
                    } catch {
                        // Ignore selector rules with pseudo-elements not supported by Element.matches.
                    }
                    if (relevant) {
                        matches.push({ selector: rule.selectorText, opacity: rule.style.opacity, layers: path });
                    }
                }
            }
        }
        for (const sheet of document.styleSheets) {
            visit(sheet.cssRules, []);
        }
        return matches;
    });
}

async function floatingPlaceholder(page, observed) {
    const wrapper = page.locator('#float-left');
    const input = page.getByRole('textbox', { name: 'left field' });
    const idle = await geometry(wrapper);
    const idleRules = await readPlaceholderCascade(input);
    await input.focus();
    const focused = await geometry(wrapper);
    const focusedRules = await readPlaceholderCascade(input);
    const standaloneOpacity = await page.locator('#outside-placeholder').evaluate((el) => Number(getComputedStyle(el, '::placeholder').opacity));
    observed.floatLabelPlaceholder = { idle: idle.placeholderOpacity, focused: focused.placeholderOpacity, standalone: standaloneOpacity, idleRules, focusedRules };
    assert.deepEqual(
        { idle: idle.placeholderOpacity, focused: focused.placeholderOpacity, standalone: standaloneOpacity },
        { idle: 0, focused: 1, standalone: 1 },
        'An empty field should hide the placeholder until its label floats without affecting plain inputs'
    );
    return 'FloatLabel hides idle placeholder, then reveals placeholder on focus';
}

async function verify(page, url, mode, scheme) {
    const checks = [];
    const failed = [];
    const observed = {};
    const journeys = [colorPicker, colorPickerObjectFormats, chips, mention, editor, inplace, floating, mentionArrayFields, inplaceCallbacks, floatingPlaceholder];
    const only = process.env.MANTLE_TEST_EDITABLE_ONLY;
    assert.ok(!only || journeys.some((test) => test.name === only), 'Unknown editable journey: ' + only);
    for (const test of journeys.filter((test) => !only || test.name === only)) {
        const errors = [];
        const onError = (error) => errors.push(error.message);
        page.on('pageerror', onError);
        try {
            await page.goto(test === mentionArrayFields ? url + '/#array-fields' : url);
            const check = await test(page, observed);
            assert.deepEqual(errors, [], 'No script errors for this browser journey');
            checks.push(check);
        } catch (error) {
            failed.push({ case: test.name, error: error.message, ...(errors.length ? { pageErrors: errors } : {}) });
        } finally {
            page.off('pageerror', onError);
        }
    }
    return { mode, scheme, checks, failed, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'editable-combinations' });
// Opt-in classification only: these findings stay in failed[], never in the passing checks.
const documented = {
    mentionedArrayError: 'Cannot read properties of null',
    inplaceCallbackError: "'open'",
    floatingPlaceholderError: 'An empty field should hide the placeholder'
};
function isDocumented(failure) {
    if (failure.case === 'mentionArrayFields') {
        return failure.pageErrors?.length === 1 && failure.pageErrors[0].includes(documented.mentionedArrayError);
    }
    if (failure.case === 'inplaceCallbacks') {
        return !failure.pageErrors && failure.error.includes(documented.inplaceCallbackError) && failure.error.includes("'close'");
    }
    return failure.case === 'floatingPlaceholder' && !failure.pageErrors && failure.error.includes(documented.floatingPlaceholderError);
}

const reportKnownFindings = process.env.MANTLE_TEST_EDITABLE_FINDINGS === 'report';
const blocking = report.flatMap((row) => row.failed.filter((failure) => !reportKnownFindings || !isDocumented(failure)));
assert.equal(blocking.length, 0, blocking.length + ' editable component journeys failed; see the detailed session output');
