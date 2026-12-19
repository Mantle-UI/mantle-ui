import * as React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TiptapEditor } from './TiptapEditor';

describe('TiptapEditor', () => {
    beforeAll(() => {
        Object.defineProperty(Range.prototype, 'getClientRects', { value: () => [], configurable: true });
        Object.defineProperty(Range.prototype, 'getBoundingClientRect', { value: () => new DOMRect(), configurable: true });
    });

    afterAll(() => {
        delete Range.prototype.getClientRects;
        delete Range.prototype.getBoundingClientRect;
    });
    it('parses structured HTML and applies external updates without emitting changes', async () => {
        const onChange = jest.fn();
        const { rerender } = render(<TiptapEditor value="<h2>Title</h2><ul><li><p><strong>Alpha</strong></p></li></ul>" onChange={onChange} />);
        const textbox = await screen.findByRole('textbox', { name: 'Rich text' });

        expect(textbox.querySelector('h2')).toHaveTextContent('Title');
        expect(textbox.querySelector('ul li strong')).toHaveTextContent('Alpha');
        expect(onChange).not.toHaveBeenCalled();

        rerender(<TiptapEditor value={'<p><em>New</em> <a href="https://example.com/">link</a></p>'} onChange={onChange} />);

        expect(textbox.querySelector('em')).toHaveTextContent('New');
        expect(textbox.querySelector('a')).toHaveAttribute('href', 'https://example.com/');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('edits HTML and formats it with the keyboard', async () => {
        const updates = jest.fn();
        const user = userEvent.setup();

        function Controlled() {
            const [html, setHtml] = React.useState('<p>Start</p>');

            return (
                <TiptapEditor
                    value={html}
                    onChange={(html) => {
                        updates(html);
                        setHtml(html);
                    }}
                />
            );
        }

        render(<Controlled />);

        const textbox = await screen.findByRole('textbox');
        const bold = screen.getByRole('button', { name: 'Bold' });

        expect(bold).toHaveAttribute('aria-pressed', 'false');
        bold.focus();
        expect(bold).toHaveFocus();
        await user.keyboard(' ');
        await waitFor(() => expect(bold).toHaveAttribute('aria-pressed', 'true'));

        const editorParagraph = textbox.querySelector('p');

        // jsdom does not implement native contenteditable typing; update the DOM
        // and let ProseMirror process the input as in a browser.
        editorParagraph.innerHTML = 'Start<strong> More</strong>';
        fireEvent.input(textbox);
        await waitFor(() => expect(updates).toHaveBeenLastCalledWith('<p>Start<strong> More</strong></p>'));
    });

    it('restores a controlled value when an edit is not accepted', async () => {
        const onChange = jest.fn();

        render(<TiptapEditor value="<p>Keep this</p>" onChange={onChange} />);

        const textbox = await screen.findByRole('textbox');
        const paragraph = textbox.querySelector('p');

        paragraph.textContent = 'Attempted edit';
        fireEvent.input(textbox);

        await waitFor(() => expect(onChange).toHaveBeenLastCalledWith('<p>Attempted edit</p>'));
        expect(textbox).toHaveTextContent('Keep this');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('supports read-only, disabled, custom accessible names and placeholder', async () => {
        const { rerender } = render(<TiptapEditor value="" placeholder="Write here" aria-label="Comment" readOnly />);
        const textbox = await screen.findByRole('textbox', { name: 'Comment' });

        expect(textbox).toHaveAttribute('contenteditable', 'false');
        expect(textbox).toHaveAttribute('aria-readonly', 'true');
        expect(textbox).toHaveAttribute('tabindex', '0');
        expect(screen.getByText('Write here')).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();

        rerender(<TiptapEditor value="<p>A note</p>" disabled aria-label="Comment" toolbarLabels={{ bold: 'Fett' }} />);

        expect(textbox).toHaveAttribute('aria-disabled', 'true');
        expect(textbox).toHaveAttribute('tabindex', '-1');
        expect(screen.getByRole('button', { name: 'Fett' })).toBeDisabled();

        rerender(<TiptapEditor value="<p>A note</p>" aria-label="Comment" hideToolbar />);

        expect(textbox).toHaveAttribute('contenteditable', 'true');
        expect(screen.queryByRole('group')).not.toBeInTheDocument();
    });
});
