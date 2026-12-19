import * as React from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import MantleUI, { MantleContext } from '../api/Api';
import { useHandleStyle } from '../componentbase/ComponentBase';
import { useMergeProps, useStyle } from '../hooks/Hooks';
import { Theme } from '../themebridge/themebridge';
import { classNames } from '../utils/Utils';
import { TiptapEditorBase, styles } from './TiptapEditorBase';

const extensions = [StarterKit.configure({ link: { openOnClick: false, autolink: false } })];

const tokenNames = [
    'root-border-color',
    'root-border-radius',
    'root-disabled-opacity',
    'root-focus-border-color',
    'content-background',
    'content-color',
    'content-font-family',
    'content-font-size',
    'content-placeholder-color',
    'toolbar-background',
    'toolbar-border-color',
    'toolbar-color',
    'toolbar-padding',
    'tool-color',
    'tool-active-color',
    'tool-hover-background',
    'tool-hover-color'
];

const toolbarItems = [
    { name: 'bold', label: 'Bold', text: 'B', command: 'toggleBold', toggle: true },
    { name: 'italic', label: 'Italic', text: 'I', command: 'toggleItalic', toggle: true },
    { name: 'underline', label: 'Underline', text: 'U', command: 'toggleUnderline', toggle: true },
    { name: 'strike', label: 'Strikethrough', text: 'S', command: 'toggleStrike', toggle: true },
    { name: 'heading', label: 'Heading 2', text: 'H2', command: 'toggleHeading', options: { level: 2 }, toggle: true },
    { name: 'bulletList', label: 'Bullet list', text: '• List', command: 'toggleBulletList', toggle: true },
    { name: 'orderedList', label: 'Numbered list', text: '1. List', command: 'toggleOrderedList', toggle: true },
    { name: 'blockquote', label: 'Quote', text: '❝', command: 'toggleBlockquote', toggle: true },
    { name: 'undo', label: 'Undo', text: '↶', command: 'undo' },
    { name: 'redo', label: 'Redo', text: '↷', command: 'redo' }
];

export const TiptapEditor = React.forwardRef(function TiptapEditor(inProps, ref) {
    const context = React.useContext(MantleContext);
    const mergeProps = useMergeProps();
    const props = TiptapEditorBase.getProps(inProps, context);
    const { isUnstyled, ptm, cx } = TiptapEditorBase.setMetaData({ props });
    const editable = !props.readOnly && !props.disabled;
    const { load } = useStyle(styles, { name: 'tiptapeditor', manual: true });

    useHandleStyle('', isUnstyled, { name: 'editor', styled: true });

    React.useEffect(() => {
        if (!isUnstyled()) {
            load();
        }
    }, [isUnstyled, load]);

    const ariaLabel = props['aria-label'];
    const ariaLabelledBy = props['aria-labelledby'];
    const ariaDescribedBy = props['aria-describedby'];
    const { disabled, readOnly, placeholder, value, onChange } = props;
    const editorProps = React.useMemo(
        () => ({
            attributes: {
                role: 'textbox',
                'aria-multiline': 'true',
                ...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : { 'aria-label': ariaLabel }),
                ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
                'aria-readonly': String(readOnly),
                'aria-disabled': String(disabled),
                ...(placeholder ? { 'aria-placeholder': placeholder } : {}),
                tabindex: disabled ? '-1' : '0'
            }
        }),
        [ariaLabel, ariaLabelledBy, ariaDescribedBy, disabled, placeholder, readOnly]
    );

    const [revision, recordEdit] = React.useReducer((revision) => revision + 1, 0);
    const editor = useEditor({
        extensions,
        content: value ?? '',
        editable,
        immediatelyRender: false,
        injectNonce: context?.nonce ?? MantleUI.nonce,
        shouldRerenderOnTransaction: false,
        editorProps,
        onUpdate: ({ editor }) => {
            if (editor.isEditable && editable) {
                recordEdit();
                onChange?.(editor.isEmpty ? '' : editor.getHTML());
            }
        }
    });

    React.useEffect(() => {
        if (editor && editor.isEditable !== editable) {
            editor.setEditable(editable, false);
        }
    }, [editor, editable]);

    React.useEffect(() => {
        if (editor && value != null && value !== (editor.isEmpty ? '' : editor.getHTML())) {
            editor.commands.setContent(value, { emitUpdate: false });
        }
    }, [editor, value, revision]);

    const readToolbarState = ({ editor }) => {
        if (!editor) {
            return null;
        }

        const can = editor.can();

        return {
            empty: editor.isEmpty,
            buttons: toolbarItems.map(({ name, options, toggle, command }) => ({
                active: toggle && editor.isActive(name, options),
                enabled: can[command](options)
            }))
        };
    };

    const state = useEditorState({ editor, selector: readToolbarState }) ?? readToolbarState({ editor });

    const prefix = (context?.theme?.preset ? context.theme.options?.prefix : Theme.options?.prefix) ?? 'mantle';
    const customTokenVariables =
        !isUnstyled() && prefix !== 'mantle' && /^[a-zA-Z0-9_-]+$/.test(prefix) ? Object.fromEntries(tokenNames.map((name) => [`--tiptap-editor-${name}`, `var(--${prefix}-editor-${name}, var(--mantle-editor-${name}))`])) : undefined;
    const rootProps = mergeProps(ptm('root'), TiptapEditorBase.getOtherProps(props), {
        className: classNames(cx('root'), props.className),
        id: props.id,
        style: { ...customTokenVariables, ...props.style }
    });

    return (
        <div {...rootProps} ref={ref}>
            {!props.hideToolbar && (
                <div {...ptm('toolbar')} role="group" aria-label={props.toolbarLabel} className={cx('toolbar')}>
                    {toolbarItems.map(({ name, label, text, command, options, toggle }, index) => {
                        const buttonLabel = props.toolbarLabels?.[name] ?? label;

                        return (
                            <button
                                key={name}
                                type="button"
                                aria-label={buttonLabel}
                                aria-pressed={toggle ? (state?.buttons[index].active ?? false) : undefined}
                                title={buttonLabel}
                                className={cx('toolbarButton')}
                                disabled={!editable || !state?.buttons[index].enabled}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => editor?.chain().focus()[command](options).run()}
                            >
                                <span aria-hidden="true">{text}</span>
                            </button>
                        );
                    })}
                </div>
            )}
            <div {...ptm('content')} className={cx('content')}>
                {!isUnstyled() && state?.empty !== false && props.placeholder && (
                    <span className={cx('placeholder')} aria-hidden="true">
                        {props.placeholder}
                    </span>
                )}
                <EditorContent editor={editor} />
            </div>
        </div>
    );
});
