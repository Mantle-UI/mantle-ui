import { useState } from 'react';
import { DocSectionCode } from '@/components/doc/common/docsectioncode';
import { DocSectionText } from '@/components/doc/common/docsectiontext';
import { TiptapEditor } from '@/components/lib/tiptapeditor/TiptapEditor';

const code = {
    javascript: `
import { useState } from 'react';
import { TiptapEditor } from '@mantle-ui/react/tiptapeditor';

export default function TiptapDemo() {
    const [html, setHtml] = useState('<p>Hello <strong>Mantle</strong>.</p>');

    return <TiptapEditor value={html} onChange={setHtml} aria-label="Message" placeholder="Write a message" />;
}
    `
};

export function TiptapDoc(props) {
    const [html, setHtml] = useState('<p>Hello <strong>Mantle</strong>.</p>');

    return (
        <>
            <DocSectionText {...props}>
                <p>
                    <code>TiptapEditor</code> is a separate, HTML-based editor built on the open-source Tiptap StarterKit. If you use it, install matching Tiptap 3 versions:
                </p>
                <pre>
                    <code>npm install @tiptap/react@^3.35.2 @tiptap/core@^3.35.2 @tiptap/pm@^3.35.2 @tiptap/starter-kit@^3.35.2</code>
                </pre>
                <p>
                    Set <code>value</code> to HTML and pass a function to <code>onChange</code> to save the edited HTML. Use <code>readOnly</code> to let users read and copy without editing, or <code>disabled</code> to remove the editor from the tab
                    order. Give each editor a distinct <code>aria-label</code> or <code>aria-labelledby</code>. Tab reaches the formatting buttons, which accept Enter and Space.
                </p>
                <p>
                    It works with imported Mantle theme CSS or a runtime preset on <code>MantleProvider</code>. The editable document mounts in the browser after hydration. Input is parsed and normalized to the StarterKit schema; sanitize untrusted
                    HTML at your application boundary before rendering it elsewhere.
                </p>
                <p>
                    The Quill <code>Editor</code> is deprecated for new development but still works as before. If you have Quill 2 documents, use <code>getQuill().getSemanticHTML()</code> to export standard HTML where possible. Quill's internal list
                    markup is not portable. If you only store HTML, test a copy of your existing documents before switching: common formatting, headings, lists and links are supported, but Quill-specific formats, custom embeds and Delta data are not
                    interchangeable. <code>modules</code>, <code>formats</code>, <code>headerTemplate</code> and <code>getQuill()</code> belong to the Quill editor.
                </p>
            </DocSectionText>
            <div className="card">
                <TiptapEditor value={html} onChange={setHtml} aria-label="Message" placeholder="Write a message" />
            </div>
            <DocSectionCode code={code} />
        </>
    );
}
