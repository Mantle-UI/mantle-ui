/** @jest-environment node */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { TiptapEditor } from './TiptapEditor';

it('renders a stable editor shell without accessing the DOM or rendering the input HTML before hydration', () => {
    const markup = renderToString(<TiptapEditor value="<p>Not rendered on the server</p>" aria-label="Message" />);

    expect(markup).toContain('Text formatting');
    expect(markup).toContain('disabled');
    expect(markup).not.toContain('Not rendered on the server');
});
