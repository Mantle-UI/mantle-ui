import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Editor } from '../../components/lib/editor/Editor';
import { Aura, definePreset } from '../../components/lib/themes/themes';
import { TiptapEditor } from '../../components/lib/tiptapeditor/TiptapEditor';

const mount = document.getElementById('app');
const root = createRoot(mount);
const quillHost = document.createElement('div');

document.body.append(quillHost);

const quillRoot = createRoot(quillHost);
const result = document.getElementById('portal-theme-test-results');
const staticTheme = document.documentElement.dataset.staticTheme === 'true';
const waitForPaint = () => new Promise((resolve) => setTimeout(resolve, 100));
const assertions = [];
let lastValue;

const assert = (message, result) => {
    assertions.push({ message, passed: !!result });

    if (!result) {
        throw new Error(message);
    }
};

function Fixture({ disabled, readOnly, theme, style, label = 'Message', value: initialValue = '<p>Hello <strong>Mantle</strong>.</p>' }) {
    const [value, setValue] = React.useState(initialValue);

    return (
        <React.StrictMode>
            <MantleProvider value={{ theme }}>
                <TiptapEditor
                    value={value}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={label}
                    style={style}
                    onChange={(html) => {
                        lastValue = html;
                        setValue(html);
                    }}
                />
            </MantleProvider>
        </React.StrictMode>
    );
}

async function render(props) {
    flushSync(() => root.render(<Fixture {...props} />));
    await waitForPaint();
}

async function run() {
    const defaultRuntimeTheme = { preset: Aura, options: { darkModeSelector: '.tiptap-dark' } };
    const mode = document.documentElement.dataset.testGroup || 'runtime';

    await render({ theme: staticTheme ? undefined : defaultRuntimeTheme });

    const textbox = mount.querySelector('[role=textbox]');
    const editorRoot = mount.querySelector('.p-tiptapeditor');
    const toolbar = mount.querySelector('.p-tiptapeditor-toolbar');
    const background = () => getComputedStyle(editorRoot).backgroundColor;
    const toolbarBackground = () => getComputedStyle(toolbar).backgroundColor;
    const bold = mount.querySelector('button[aria-label=Bold]');
    const selection = document.getSelection();
    const paragraph = textbox.querySelector('p');

    assert('Initial selected peer-backed editor and native bold control', !bold.disabled && paragraph.querySelector('strong').textContent === 'Mantle');

    const palette = { light: [background(), toolbarBackground()] };

    if (!staticTheme) {
        mount.classList.add('tiptap-dark');
        await waitForPaint();
        palette.dark = [background(), toolbarBackground()];

        assert(
            'Runtime dark mode changes editor and toolbar surfaces',
            palette.light.every((color, index) => color !== palette.dark[index])
        );
        mount.classList.remove('tiptap-dark');
        await waitForPaint();
    }

    textbox.focus();
    await waitForPaint();
    const firstText = paragraph.firstChild;

    selection.setBaseAndExtent(firstText, 0, firstText, firstText.textContent.length);
    await waitForPaint();
    const before = [selection.toString(), textbox.editor?.state.selection.from, textbox.editor?.state.selection.to, bold.disabled];

    bold.click();
    await waitForPaint();
    assert(`Applying bold to a browser selection reports controlled HTML; got ${lastValue}; before ${JSON.stringify(before)}; after ${textbox.innerHTML}`, lastValue === '<p><strong>Hello Mantle</strong>.</p>');
    assert('Active tool is exposed for assistive technology', bold.getAttribute('aria-pressed') === 'true');

    // insertText uses Chromium's contenteditable input pipeline.
    textbox.focus();
    await waitForPaint();
    selection.collapse(textbox.querySelector('p'), 2);
    document.execCommand('insertText', false, ' More');
    await waitForPaint();
    assert('Chromium text input reaches the controlled HTML callback', lastValue.includes(' More'));

    await render({ theme: staticTheme ? undefined : defaultRuntimeTheme, readOnly: true });
    assert('Readonly remains focusable and selectable without editing', textbox.contentEditable === 'false' && textbox.tabIndex === 0 && bold.disabled);
    await render({ theme: staticTheme ? undefined : defaultRuntimeTheme, disabled: true });
    assert('Disabled is not editable or in sequential focus order', textbox.contentEditable === 'false' && textbox.tabIndex === -1 && bold.disabled);

    const preset = definePreset(Aura, { components: { editor: { content: { background: '#123456' } } } });

    await render(staticTheme ? { style: { '--mantle-editor-content-background': '#123456' } } : { theme: { preset, options: { prefix: 'tiptap-probe', darkModeSelector: '.tiptap-dark' } } });
    assert('Editor honors a scoped theme override', background() === 'rgb(18, 52, 86)');

    const quillRef = React.createRef();
    let quillEvent;
    const html = '<h2>A heading</h2><p><strong>A phrase</strong> with <em>emphasis</em></p><ul><li>Bullet</li></ul>';
    const modules = { history: { delay: 500 } };

    flushSync(() => quillRoot.render(<Editor ref={quillRef} value={html} modules={modules} formats={['bold', 'italic', 'header', 'list']} onTextChange={(event) => (quillEvent = event)} />));
    await waitForPaint();

    const quill = quillRef.current.getQuill();

    assert('Unchanged legacy Editor still exposes its active Quill instance and configured module', !!quill && quill.getModule('history').options.delay === 500);

    const legacyHtml = quill.getSemanticHTML();

    quill.insertText(0, 'Legacy ', 'user');
    await waitForPaint();
    assert('Unchanged Quill Editor still emits a Delta and HTML', Array.isArray(quillEvent?.delta?.ops) && quillEvent.htmlValue.includes('Legacy'));

    flushSync(() => root.render(<Fixture key="quill-migration" theme={staticTheme ? undefined : defaultRuntimeTheme} value={legacyHtml} />));
    await waitForPaint();

    const migratedDocument = mount.querySelector('[role=textbox]');

    assert(
        'Semantic Quill HTML migrates heading, emphasis, bold and bullets to Tiptap',
        migratedDocument.querySelector('h2')?.textContent === 'A heading' &&
            migratedDocument.querySelector('strong')?.textContent === 'A phrase' &&
            migratedDocument.querySelector('em')?.textContent === 'emphasis' &&
            migratedDocument.querySelector('ul li')?.textContent === 'Bullet'
    );
    flushSync(() => quillRoot.unmount());

    if (!staticTheme && mode === 'dark') {
        mount.classList.add('tiptap-dark');
    }

    flushSync(() =>
        root.render(
            <div style={{ display: 'grid', maxWidth: '680px', gap: '8px', padding: '12px' }}>
                <Fixture theme={staticTheme ? undefined : defaultRuntimeTheme} value={legacyHtml} label="Editable message" />
                <Fixture theme={staticTheme ? undefined : defaultRuntimeTheme} value="<p>Read-only example</p>" label="Read-only message" readOnly />
                <Fixture theme={staticTheme ? undefined : defaultRuntimeTheme} value="<p>Disabled example</p>" label="Disabled message" disabled />
            </div>
        )
    );
    await waitForPaint();
    mount.querySelector('[role=textbox]').focus();
    await waitForPaint();
    result.textContent = JSON.stringify({ passed: true, mode, palette, assertions });
}

run().catch((error) => {
    result.textContent = JSON.stringify({ passed: false, error: error.message, assertions });
});
