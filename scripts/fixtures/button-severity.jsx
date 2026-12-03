import * as React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '../../components/lib/api/Api';
import { Button } from '../../components/lib/button/Button';
import { Aura, applyPreset, removePreset } from '../../components/lib/themes/themes';

const severityNames = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast'];
const variants = [
    ['filled', {}],
    ['text', { text: true }],
    ['link', { link: true }],
    ['outlined', { outlined: true }]
];

const cases = severityNames.flatMap((severity) => variants.map(([variant, props]) => ({ severity, variant, props, id: 'severity-' + severity + '-' + variant })));

const ButtonSeverityMatrix = () => (
    <div>
        {cases.map(({ id, severity, props }) => (
            <Button {...props} key={id} id={id} severity={severity === 'primary' ? undefined : severity} label={id} />
        ))}
    </div>
);

const canvas = document.createElement('canvas');
canvas.width = 1;
canvas.height = 1;
const context = canvas.getContext('2d', { willReadFrequently: true });

const luminance = ([r, g, b]) =>
    [r, g, b].reduce((sum, channel, index) => {
        const s = channel / 255;
        const linear = s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;

        return sum + linear * [0.2126, 0.7152, 0.0722][index];
    }, 0);

const contrastRatio = (surface, background, foreground) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = surface;
    context.fillRect(0, 0, 1, 1);
    context.fillStyle = background;
    context.fillRect(0, 0, 1, 1);
    const backgroundLuminance = luminance(context.getImageData(0, 0, 1, 1).data);

    context.fillStyle = foreground;
    context.fillRect(0, 0, 1, 1);
    const foregroundLuminance = luminance(context.getImageData(0, 0, 1, 1).data);

    return (Math.max(backgroundLuminance, foregroundLuminance) + 0.05) / (Math.min(backgroundLuminance, foregroundLuminance) + 0.05);
};

const pseudo = async (id, classes) => {
    const response = await fetch('/pseudo', { method: 'POST', body: JSON.stringify({ selector: '#' + id, classes }) });

    if (!response.ok) {
        throw new Error('Unable to force button state for ' + id);
    }
};

const checkButtonSeverity = async (assert, prefix) => {
    const first = getComputedStyle(document.getElementById('severity-primary-filled'));
    const surfaces = ['card', 'ground'].map((name) => {
        const color = first.getPropertyValue('--' + prefix + '-surface-' + name).trim();
        assert('Aura ' + name + ' surface exists for severity testing', color !== '', true);

        return [name, color];
    });
    const failures = [];
    let minimum = Infinity;
    const evaluate = (state, { id }) => {
        const button = document.getElementById(id);
        const background = getComputedStyle(button).backgroundColor;
        const foreground = getComputedStyle(button.querySelector('.p-button-label')).color;

        for (const [name, surface] of surfaces) {
            const ratio = contrastRatio(surface, background, foreground);
            minimum = Math.min(minimum, ratio);

            if (ratio < 4.5) {
                failures.push(id + ' / ' + state + ' / ' + name + ' ' + ratio.toFixed(2) + ':1 (' + foreground + ' over ' + background + ')');
            }
        }
    };

    for (const entry of cases) {
        evaluate('rest', entry);
        await pseudo(entry.id, ['hover']);
        evaluate('hover', entry);
        await pseudo(entry.id, ['hover', 'active']);
        evaluate('active', entry);
        await pseudo(entry.id, []);
    }

    assert('32 Button severity and variant pairs across rest, hover and active on card and ground (' + minimum.toFixed(2) + ':1 minimum)', failures.join('\n'), '');
    assert('contrast-filled is not the same color as primary', getComputedStyle(document.getElementById('severity-contrast-filled')).backgroundColor !== first.backgroundColor, true);
};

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
const run = async () => {
    documentRoot.classList.toggle('test-dark', dark);
    const theme = isStatic ? undefined : { preset: Aura, options: { prefix: 'severity-test', darkModeSelector: '.test-dark' } };

    if (isGlobal) {
        applyPreset(theme.preset, theme.options);
    }

    const contents = <ButtonSeverityMatrix />;
    flushSync(() => root.render(isGlobal ? contents : <MantleProvider value={{ theme }}>{contents}</MantleProvider>));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await checkButtonSeverity(assert, isStatic ? 'mantle' : 'severity-test');
    flushSync(() => root.unmount());

    if (isGlobal) {
        removePreset();
    }
};

run()
    .then(() => ({ passed: true, assertions }))
    .catch((error) => ({ passed: false, error: error.message, assertions }))
    .then((report) => (document.getElementById('portal-theme-test-results').textContent = JSON.stringify(report)));
