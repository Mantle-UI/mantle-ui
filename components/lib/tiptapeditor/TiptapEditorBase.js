import { ComponentBase } from '../componentbase/ComponentBase';

export const styles = `
@layer primereact {
    .p-tiptapeditor {
        border: 1px solid var(--tiptap-editor-root-border-color, var(--mantle-editor-root-border-color, #d1d5db));
        border-radius: var(--tiptap-editor-root-border-radius, var(--mantle-editor-root-border-radius, .375rem));
        background: var(--tiptap-editor-content-background, var(--mantle-editor-content-background, #fff));
        color: var(--tiptap-editor-content-color, var(--mantle-editor-content-color, #1f2937));
        font-family: var(--tiptap-editor-content-font-family, var(--mantle-editor-content-font-family, inherit));
        font-size: var(--tiptap-editor-content-font-size, var(--mantle-editor-content-font-size, inherit));
        overflow-wrap: anywhere;
    }

    .p-tiptapeditor-toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: .25rem;
        padding: var(--tiptap-editor-toolbar-padding, var(--mantle-editor-toolbar-padding, .5rem));
        border-block-end: 1px solid var(--tiptap-editor-toolbar-border-color, var(--mantle-editor-toolbar-border-color, #d1d5db));
        background: var(--tiptap-editor-toolbar-background, var(--mantle-editor-toolbar-background, #f3f4f6));
        color: var(--tiptap-editor-toolbar-color, var(--mantle-editor-toolbar-color, inherit));
        border-start-start-radius: inherit;
        border-start-end-radius: inherit;
    }

    .p-tiptapeditor-toolbar-button {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        min-width: 2rem;
        min-height: 2rem;
        padding: .25rem;
        color: var(--tiptap-editor-tool-color, var(--mantle-editor-tool-color, inherit));
        font: inherit;
        background: transparent;
        border: 1px solid transparent;
        border-radius: var(--tiptap-editor-root-border-radius, var(--mantle-editor-root-border-radius, .375rem));
        cursor: pointer;
    }

    .p-tiptapeditor-toolbar-button:not(:disabled):hover {
        color: var(--tiptap-editor-tool-hover-color, var(--mantle-editor-tool-hover-color, inherit));
        background: var(--tiptap-editor-tool-hover-background, var(--mantle-editor-tool-hover-background, transparent));
    }

    .p-tiptapeditor-toolbar-button[aria-pressed="true"] {
        color: var(--tiptap-editor-tool-active-color, var(--mantle-editor-tool-active-color, inherit));
        border-color: currentColor;
    }

    .p-tiptapeditor-toolbar-button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -2px;
    }

    .p-tiptapeditor-toolbar-button:disabled {
        opacity: var(--tiptap-editor-root-disabled-opacity, var(--mantle-editor-root-disabled-opacity, .6));
        cursor: default;
    }

    .p-tiptapeditor-content {
        position: relative;
    }

    .p-tiptapeditor-content > div > .tiptap {
        box-sizing: border-box;
        min-height: 8rem;
        padding: .75rem;
        white-space: pre-wrap;
        outline-offset: -2px;
    }

    .p-tiptapeditor-content .tiptap:focus {
        outline: 2px solid var(--tiptap-editor-root-focus-border-color, var(--mantle-editor-root-focus-border-color, currentColor));
    }

    .p-tiptapeditor-content .tiptap[aria-disabled="true"] {
        opacity: var(--tiptap-editor-root-disabled-opacity, var(--mantle-editor-root-disabled-opacity, .6));
    }

    .p-tiptapeditor-content .tiptap > :first-child {
        margin-block-start: 0;
    }

    .p-tiptapeditor-content .tiptap ol {
        list-style: decimal;
    }

    .p-tiptapeditor-content .tiptap ul {
        list-style: disc;
    }

    .p-tiptapeditor-content .tiptap :is(ul, ol) {
        padding-inline-start: 1.5rem;
    }

    .p-tiptapeditor-content .tiptap blockquote {
        border-inline-start: 2px solid currentColor;
        padding-inline-start: .75rem;
    }

    .p-tiptapeditor-placeholder {
        position: absolute;
        inset-block-start: .75rem;
        inset-inline-start: .75rem;
        color: var(--tiptap-editor-content-placeholder-color, var(--mantle-editor-content-placeholder-color, #4b5563));
        pointer-events: none;
    }
}
`;

export const TiptapEditorBase = ComponentBase.extend({
    defaultProps: {
        __TYPE: 'TiptapEditor',
        'aria-label': 'Rich text',
        'aria-labelledby': null,
        'aria-describedby': null,
        className: null,
        disabled: false,
        hideToolbar: false,
        id: null,
        onChange: null,
        placeholder: null,
        readOnly: false,
        style: null,
        toolbarLabel: 'Text formatting',
        toolbarLabels: null,
        value: null
    },
    css: {
        classes: {
            root: 'p-tiptapeditor p-component',
            toolbar: 'p-tiptapeditor-toolbar',
            toolbarButton: 'p-tiptapeditor-toolbar-button',
            content: 'p-tiptapeditor-content',
            placeholder: 'p-tiptapeditor-placeholder'
        }
    }
});
