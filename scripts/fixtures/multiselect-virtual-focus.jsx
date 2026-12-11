import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { MultiSelect } from '../../components/lib/multiselect/MultiSelect';
import { Aura } from '../../components/lib/themes/themes';

const isStatic = document.documentElement.dataset.staticTheme === 'true';
const options = Array.from({ length: 100000 }, (_, i) => ({ label: `Option ${i}`, value: i }));
const lazyOptions = options.slice(0, 100);
const requests = [];
const keyboardRef = React.createRef();
const lazyRef = React.createRef();
const report = document.getElementById('portal-theme-test-results');

const Scene = () => {
    const [value, setValue] = React.useState([]);

    return (
        <MantleProvider value={{ cssTransition: false, theme: isStatic ? undefined : { preset: Aura } }}>
            <MultiSelect inputId="keyboard" ref={keyboardRef} options={options} value={value} onChange={(event) => setValue(event.value)} scrollHeight="144px" virtualScrollerOptions={{ itemSize: 36 }} />
            <MultiSelect inputId="lazy" ref={lazyRef} filter options={lazyOptions} scrollHeight="144px" virtualScrollerOptions={{ itemSize: 36, lazy: true, onLazyLoad: (range) => requests.push(range) }} />
            <output id="selected">{value.join(',')}</output>
        </MantleProvider>
    );
};

const waitFor = async (label, condition) => {
    const deadline = performance.now() + 5000;

    while (performance.now() < deadline) {
        if (condition()) {
            return;
        }

        await new Promise((resolve) => setTimeout(resolve, 16));
    }

    throw new Error(label);
};

const key = (element, key) => element.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key, code: key }));
const assert = (message, result) => {
    if (!result) {
        throw new Error(message);
    }
};

const run = async () => {
    const root = createRoot(document.getElementById('app'));

    flushSync(() => root.render(<Scene />));
    const input = document.getElementById('keyboard');

    key(input, 'ArrowDown');
    await waitFor('Virtual range did not render', () => document.querySelector('#keyboard-multi-selectbox [data-p-index="0"]'));

    const list = document.getElementById('keyboard-multi-selectbox');
    const viewport = list.closest('.p-virtualscroller');
    const visiblyFocused = (index) => {
        const row = list.querySelector(`[data-p-index="${index}"].p-focus`);

        if (!row) {
            return false;
        }

        const viewportRect = viewport.getBoundingClientRect();
        const itemRect = row.getBoundingClientRect();

        return itemRect.bottom > viewportRect.top && itemRect.top < viewportRect.bottom;
    };

    key(input, 'End');
    await waitFor('End did not bring the last option into view', () => visiblyFocused(99999));
    assert('Virtual range grew beyond the viewport and overscan', list.querySelectorAll('[role="option"]').length < 65);
    key(input, 'Enter');
    await waitFor('Enter did not select the option reached by End', () => document.getElementById('selected').textContent === '99999');
    key(input, 'Home');
    await waitFor('Home did not bring the first option into view', () => visiblyFocused(0));

    key(input, 'Escape');
    key(document.getElementById('lazy'), 'ArrowDown');
    await waitFor('Initial lazy range did not load', () => requests.some(({ filter }) => filter === ''));
    const search = document.querySelector('#lazy-multi-selectbox').closest('.p-multiselect-panel').querySelector('[role="searchbox"]');
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    const type = (value) => {
        setValue.call(search, value);
        search.dispatchEvent(new Event('input', { bubbles: true }));
    };

    search.focus();
    type('Option 1');
    await waitFor('Same-size filter did not request the committed first query', () => requests.some(({ filter }) => filter === 'Option 1'));
    type('Option 2');
    await waitFor('Same-size filter did not request the committed second query', () => requests.some(({ filter }) => filter === 'Option 2'));
    assert('Changing the range removed focus from the live filter input', document.activeElement === search);
    report.textContent = JSON.stringify({ passed: true, style: isStatic ? 'static' : 'runtime', requests });
};

run().catch((error) => {
    report.textContent = JSON.stringify({ passed: false, error: error.message, requests });
});
