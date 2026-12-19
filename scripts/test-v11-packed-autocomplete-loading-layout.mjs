import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { AutoComplete } from '@mantle-ui/react/autocomplete';
IMPORT_PRESET
const cases = {
    single: {},
    filled: { variant: 'filled' },
    dropdown: { dropdown: true },
    multiple: { multiple: true },
    'multiple-dropdown-rtl': { multiple: true, dropdown: true },
    'single-rtl-custom': { loadingIcon: ({ iconProps }) => h('svg', { ...iconProps, viewBox: '0 0 16 16' }, h('circle', { cx: 8, cy: 8, r: 5 })) }
};
const releases = new Map();
window.resolveSearch = (id) => releases.get(id)?.();
function Field({ id, options }) {
    const [value, setValue] = useState(options.multiple ? ['Germany', 'United Kingdom'] : '');
    const [suggestions, setSuggestions] = useState([]);
    return h('section', { id, dir: id.endsWith('rtl') || id.includes('-rtl-') ? 'rtl' : 'ltr', style: { width: 'fit-content', padding: '4px' } },
        h(AutoComplete, {
            ...options,
            inputId: id + '-input',
            style: options.multiple ? { width: '210px' } : undefined,
            value,
            suggestions,
            delay: 0,
            appendTo: 'self',
            completeMethod: ({ query }) => releases.set(id, () => {
                releases.delete(id);
                setSuggestions([query + '-matched']);
            }),
            onChange: ({ value }) => setValue(value)
        })
    );
}
const theme = PRESET, configuration = { theme, cssTransition: false, ripple: false };
createRoot(document.getElementById('app')).render(h(MantleProvider, { themeMode: 'controlled', value: configuration },
    h('main', null, Object.entries(cases).map(([id, options]) => h(Field, { key: id, id, options })))));
`;

const ids = ['single', 'filled', 'dropdown', 'multiple', 'multiple-dropdown-rtl', 'single-rtl-custom'];
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;

if (screenshots) {
    await mkdir(screenshots, { recursive: true });
}

const geometryOf = async (target) =>
    target.evaluate((root) => {
        const input = root.querySelector('input');
        const field = root.querySelector('.p-autocomplete-multiple-container') ?? input;
        const dropdown = root.querySelector('.p-autocomplete-dropdown');
        const chips = [...root.querySelectorAll('.p-autocomplete-token')];
        const nodeRect = (node) => {
            const { x, y, width, height } = node.getBoundingClientRect();

            return { x, y, width, height };
        };
        const frame = {
            root: nodeRect(root),
            field: nodeRect(field),
            input: nodeRect(input),
            dropdown: dropdown ? nodeRect(dropdown) : null,
            chips: chips.map(nodeRect)
        };
        const loader = root.querySelector('.p-autocomplete-loader');

        return { frame, loader: loader ? nodeRect(loader) : null };
    });

export const verify = async (page, url, mode, scheme, theme) => {
    const rows = [];
    const findings = [];
    const errors = [];

    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    await page.locator('#single-input').waitFor();
    await page.evaluate(() => document.fonts.ready);

    for (const id of ids) {
        const root = page.locator('#' + id + ' > .p-autocomplete');
        const input = root.locator('input');
        const loader = root.locator('.p-autocomplete-loader');
        const name = [theme, mode, scheme, id].join('-');
        const take = async (state) => {
            if (screenshots) {
                await root.screenshot({ path: join(screenshots, name + '-' + state + '.png'), animations: 'disabled' });
            }
        };

        await input.focus();
        const before = await geometryOf(root);

        await take('before');
        await input.fill('a');
        await loader.waitFor();
        const during = await geometryOf(root);

        await take('loading');
        await page.evaluate((id) => window.resolveSearch(id), id);
        await root.getByRole('option', { name: 'a-matched' }).waitFor();
        await loader.waitFor({ state: 'detached' });
        const after = await geometryOf(root);

        await take('after');
        await input.press('Escape');
        await root.getByRole('listbox').waitFor({ state: 'hidden' });

        const spinner = during.loader;
        const field = during.frame.field;

        if (JSON.stringify(before.frame) !== JSON.stringify(during.frame) || JSON.stringify(before.frame) !== JSON.stringify(after.frame)) {
            findings.push(id + ': field/input/chip or trigger geometry changes while loading');
        }

        if (before.loader || !spinner || after.loader || !spinner.width || !spinner.height) {
            findings.push(id + ': spinner did not appear and clear around the asynchronous response');
        } else if (spinner.x < field.x - 1 || spinner.x + spinner.width > field.x + field.width + 1) {
            findings.push(id + ': spinner overlaps the field boundary or dropdown trigger');
        }

        rows.push({ id, before, during, after });
    }

    assert.deepEqual(errors, [], 'Browser errors while typing or opening an asynchronously loaded suggestion list');

    return { rows, findings };
};

export { fixture };

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const report = await runPackedAuraBrowser({ fixture, verify, name: 'autocomplete-loading-layout' });

    assert.deepEqual(
        report.flatMap((context) => context.findings.map((finding) => [context.theme, context.mode, context.scheme, finding])),
        []
    );
}
