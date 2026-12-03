import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Tag } from '../../components/lib/tag/Tag';
import { Aura, applyPreset, removePreset } from '../../components/lib/themes/themes';

const documentRoot = document.documentElement;
const dark = documentRoot.dataset.testGroup === 'dark';
const isGlobal = documentRoot.dataset.globalTheme === 'true';
const isStatic = documentRoot.dataset.staticTheme === 'true';
const root = createRoot(document.getElementById('app'));
const assertions = [];

const assert = (name, actual, expected) => {
    assertions.push({ name, actual, expected, passed: actual === expected });

    if (actual !== expected) {
        throw new Error(name + ': expected ' + expected + ', got ' + actual);
    }
};

const centerX = (element) => {
    const { left, width } = element.getBoundingClientRect();

    return left + width / 2;
};

const run = async () => {
    documentRoot.classList.toggle('test-dark', dark);
    const theme = isStatic ? undefined : { preset: Aura, options: { prefix: 'tag-test', darkModeSelector: '.test-dark' } };

    if (isGlobal) {
        applyPreset(theme.preset, theme.options);
    }

    const contents = (
        <>
            <Tag id="tag-label" value="Online" />
            <Tag id="tag-icon" value="Online" icon={<span aria-hidden="true">✓</span>} />
            <Tag id="tag-zero" value="Count" pt={{ value: { id: 'tag-pt-value' } }}>
                {0}
            </Tag>
        </>
    );

    flushSync(() => root.render(isGlobal ? contents : <MantleProvider value={{ theme }}>{contents}</MantleProvider>));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const labelTag = document.getElementById('tag-label');
    const iconTag = document.getElementById('tag-icon');
    const zeroTag = document.getElementById('tag-zero');
    const label = labelTag.querySelector('.p-tag-value');

    assert('iconless Tag has just the value flex item', labelTag.children.length, 1);
    assert('iconless Tag label is centered to within half a pixel', Math.abs(centerX(labelTag) - centerX(label)) < 0.5, true);
    assert('Tag with an icon has exactly two flex items', iconTag.children.length, 2);
    assert('icon still precedes the label', iconTag.lastElementChild.matches('.p-tag-value'), true);
    assert('numeric child remains in its own wrapper', zeroTag.lastElementChild.textContent, '0');
    assert('Tag value passthrough still addresses the value element', document.getElementById('tag-pt-value') === zeroTag.firstElementChild, true);

    flushSync(() => root.unmount());

    if (isGlobal) {
        removePreset();
    }
};

run()
    .then(() => ({ passed: true, assertions }))
    .catch((error) => ({ passed: false, error: error.message, assertions }))
    .then((report) => (document.getElementById('portal-theme-test-results').textContent = JSON.stringify(report)));
