/**
 * TiptapEditor is a rich text editor powered by Tiptap.
 *
 * @module tiptapeditor
 */
import * as React from 'react';
import type { ComponentThemeProps } from '../themes/themes';

export type TiptapEditorToolbarItem = 'bold' | 'italic' | 'underline' | 'strike' | 'heading' | 'bulletList' | 'orderedList' | 'blockquote' | 'undo' | 'redo';

/**
 * Defines valid properties in TiptapEditor.
 *
 * @group Properties
 */
export interface TiptapEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'children' | 'contentEditable' | 'defaultValue'>, ComponentThemeProps<'editor'> {
    /**
     * HTML document content. Unsupported structures are normalized by the editor schema.
     */
    value?: string;
    /**
     * Reports changed HTML produced by the editor; an empty document is an empty string.
     */
    onChange?(html: string): void;
    /**
     * Hint displayed when the document is empty.
     */
    placeholder?: string;
    /**
     * The editor cannot be modified, but text can be selected and copied.
     * @defaultValue false
     */
    readOnly?: boolean;
    /**
     * Disables editing and removes the editor from the tab order.
     * @defaultValue false
     */
    disabled?: boolean;
    /**
     * Hides the formatting controls without disabling editing.
     * @defaultValue false
     */
    hideToolbar?: boolean;
    /**
     * Accessible name of the formatting controls.
     * @defaultValue Text formatting
     */
    toolbarLabel?: string;
    /**
     * Accessible names and tooltips for individual formatting controls.
     */
    toolbarLabels?: Partial<Record<TiptapEditorToolbarItem, string>>;
    /**
     * Whether to omit Mantle's styling.
     * @defaultValue false
     */
    unstyled?: boolean;
}

/**
 * Standalone editor with optional Tiptap peer dependencies.
 *
 * @group Component
 */
export declare const TiptapEditor: React.ForwardRefExoticComponent<TiptapEditorProps & React.RefAttributes<HTMLDivElement>>;
