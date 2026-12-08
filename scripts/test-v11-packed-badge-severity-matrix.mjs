/* Real-browser Badge contrast and layout checks for the exact packed consumer build. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const severities = ['default', 'success', 'info', 'warning', 'danger', 'secondary', 'contrast'];
const sizes = ['normal', 'large', 'xlarge'];
const states = ['rest', 'hover', 'pressed', 'disabled'];
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Badge } from '@mantle-ui/react/badge';
import { Button } from '@mantle-ui/react/button';
IMPORT_PRESET
const severities = SEVERITIES;
const sizes = SIZES;
const style = document.createElement('style');
style.textContent = '.badge-matrix{background:var(--mantle-surface-ground,#fff);padding:24px;font-family:system-ui;min-width:880px}.badge-grid{display:grid;grid-template-columns:repeat(7,minmax(110px,1fr));gap:12px}.badge-cell{display:grid;justify-items:center;gap:8px}.badge-anchors,.badge-buttons{display:flex;align-items:center;gap:40px;padding:24px 12px}.badge-anchor{display:inline-grid;width:40px;height:40px;place-items:center}.badge-matrix h1{margin-top:0}.badge-matrix button{white-space:nowrap}';
document.head.append(style);
function Fixture() {
    const [clicks, setClicks] = useState(0);
    return h('section', { className: 'badge-matrix', id: 'matrix' },
        h('h1', null, 'Badge severity and composition'),
        h('div', { className: 'badge-grid' }, ...severities.map(severity => h('div', { className: 'badge-cell', key: severity },
            h('span', null, severity),
            ...sizes.map(size => h(Badge, { key: size, id: severity + '-' + size, severity: severity === 'default' ? undefined : severity,
                size: size === 'normal' ? undefined : size, value: '12' }))
        ))),
        h('div', { className: 'badge-anchors' }, ...['ltr', 'rtl'].map(dir => h('span', {
            dir, key: dir, id: 'anchor-' + dir, className: 'p-overlay-badge badge-anchor'
        }, dir.toUpperCase(), h(Badge, { id: 'overlay-' + dir, value: '8', severity: 'danger' })))),
        h('div', { className: 'badge-buttons' },
            h(Button, { id: 'solid-primary', label: 'Inbox', badge: '12', onClick: () => setClicks(value => value + 1) }),
            h(Button, { id: 'disabled-primary', label: 'No access', badge: '12', disabled: true, onClick: () => setClicks(value => value + 1) }),
            h('output', { id: 'clicks' }, clicks)
        )
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme: PRESET, cssTransition: false } }, h(Fixture)));
`.replace('SEVERITIES', JSON.stringify(severities)).replace('SIZES', JSON.stringify(sizes));
const folder = process.env.MANTLE_TEST_SCREENSHOTS;
const packageRoot = process.argv[2];

assert.ok(packageRoot, 'Provide the exact extracted or installed Mantle package');
assert.ok(folder, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
assert.ok(/(?:chrome|chrome-headless-shell)\.exe$/i.test(process.env.MANTLE_TEST_BROWSER ?? ''), 'Set an explicit Chrome/Chromium executable (not Edge)');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
await mkdir(folder, { recursive: true });
const consumer = process.env.MANTLE_TEST_VITE_FROM;

assert.ok(consumer, 'Point MANTLE_TEST_VITE_FROM at the React 19 package consumer');
const load = createRequire(join(consumer, 'package.json'));

for (const name of ['react', 'react-dom']) {
    assert.match(load(name + '/package.json').version, /^19\./, name + ' must use React 19');
}

const manifest = JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const allPresets = ['aura', ...manifest.map(({ name }) => name).filter((name) => name !== 'aura')];

assert.equal(allPresets.length, 59, 'Expected 58 named variants plus adaptive Aura');
const smoke = process.env.MANTLE_TEST_BADGE_SMOKE === '1';

assert.ok(smoke || process.env.MANTLE_TEST_FIXED_SCHEME_ONCE === '1', 'Set MANTLE_TEST_FIXED_SCHEME_ONCE=1 for the 120-context matrix');

function paintInBrowser(elements) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const transparent = [0, 0, 0, 0];
    const white = [255, 255, 255, 1];
    const readColor = (value) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;

        return [red, green, blue, alpha / 255];
    };
    const over = (front, back) => {
        const alpha = front[3] + back[3] * (1 - front[3]);

        return alpha ? [0, 1, 2].map((channel) => (front[channel] * front[3] + back[channel] * back[3] * (1 - front[3])) / alpha).concat(alpha) : transparent;
    };
    const luminance = (value) => [0.2126, 0.7152, 0.0722].reduce((result, coefficient, channel) => {
        const srgb = value[channel] / 255;
        const linear = srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;

        return result + linear * coefficient;
    }, 0);
    const contrast = (front, back) => {
        const values = [luminance(front), luminance(back)].sort((a, b) => b - a);

        return (values[0] + 0.05) / (values[1] + 0.05);
    };
    const finish = (layers, front) => {
        const result = layers.reduce((child, { background, opacity }) => {
            const composed = over(child, background);

            return [...composed.slice(0, 3), composed[3] * opacity];
        }, front);

        return over(result, white);
    };

    return elements.map((element) => {
        const layers = [];

        for (let node = element; node; node = node.parentElement) {
            const styles = getComputedStyle(node);

            layers.push({ background: readColor(styles.backgroundColor), opacity: Number(styles.opacity), image: styles.backgroundImage });
        }

        const style = getComputedStyle(element);
        const glyphInk = readColor(style.color);
        const foreground = finish(layers, glyphInk);
        const background = finish(layers, transparent);
        const outside = finish(layers.slice(1), transparent);

        return {
            id: element.id, label: element.textContent, foreground, background, outside,
            textContrast: contrast(foreground, background), boundaryContrast: contrast(background, outside),
            unsupportedImage: layers.some(({ image }) => image !== 'none'),
            font: style.fontSize, weight: style.fontWeight, width: element.offsetWidth, height: element.offsetHeight
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const screenshots = {};

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const matrix = page.locator('#matrix');
    const enabled = page.locator('#solid-primary');
    const disabled = page.locator('#disabled-primary');
    const badge = (button) => button.locator('.p-badge');
    const count = page.locator('#clicks');
    const capture = async (state) => {
        const file = join(folder, [theme, scheme, mode, state].join('-') + '.png');

        await matrix.screenshot({ path: file, animations: 'disabled' });
        screenshots[state] = file;
    };

    await matrix.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const naturalCanvas = await matrix.evaluate((element) => {
        const style = getComputedStyle(element);

        return { background: style.backgroundColor, color: style.color };
    });
    // MantleProvider scopes tokens to components; a classic stylesheet can also theme the host. Compare control paint on the same host canvas.
    if (process.env.MANTLE_TEST_BADGE_NATURAL_CANVAS !== '1') {
        await matrix.evaluate((element) => {
            element.style.backgroundColor = '#e8ebee';
            element.style.color = '#182230';
        });
    }
    const individual = await page.locator('.badge-cell .p-badge').evaluateAll(paintInBrowser);

    assert.equal(individual.length, severities.length * sizes.length);
    for (const severity of severities) {
        const samples = sizes.map((size) => individual.find(({ id }) => id === severity + '-' + size));

        assert.ok(samples.every(({ label, width, height }) => label === '12' && width > 0 && height > 0));
        assert.ok(samples[0].height < samples[1].height && samples[1].height < samples[2].height, severity + ': size variants must increase height');
        for (const sample of samples) {
            if (sample.unsupportedImage || sample.textContrast < 4.5) {
                findings.push({ kind: sample.unsupportedImage ? 'unmeasured-contrast' : 'standalone-text-contrast', state: sample.id, ratio: sample.textContrast });
            }
        }
    }

    const overlay = {};
    for (const dir of ['ltr', 'rtl']) {
        const anchor = await page.locator('#anchor-' + dir).boundingBox();
        const marker = await page.locator('#overlay-' + dir).boundingBox();

        assert.ok(anchor && marker);
        const inlineEnd = dir === 'ltr' ? anchor.x + anchor.width : anchor.x;
        const actualX = marker.x + marker.width / 2;
        const actualY = marker.y + marker.height / 2;
        const deltaX = actualX - inlineEnd;
        const deltaY = actualY - anchor.y;

        overlay[dir] = { deltaX, deltaY };
        if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
            findings.push({ kind: 'overlay-inline-end', state: dir, deltaX, deltaY });
        }
    }

    assert.equal(await badge(enabled).textContent(), '12');
    assert.equal(await badge(disabled).textContent(), '12');
    assert.equal(await page.getByRole('button', { name: 'Inbox 12' }).count(), 1);
    assert.ok(await disabled.isDisabled());
    const embedded = {};
    const saveEmbedded = async (button, state) => {
        const [sample] = await badge(button).evaluateAll(paintInBrowser);
        assert.equal(sample.label, '12');
        assert.ok(sample.width > 0 && sample.height > 0);
        embedded[state] = sample;
        // Disabled controls have no WCAG text contrast minimum. Boundary contrast is a design diagnostic, not a WCAG requirement for a badge.
        if (sample.unsupportedImage || (state !== 'disabled' && sample.textContrast < 4.5)) {
            findings.push({ kind: sample.unsupportedImage ? 'unmeasured-contrast' : 'embedded-text-contrast', state, ratio: sample.textContrast });
        }
        await capture(state);
    };

    await page.mouse.move(1, 1);
    await saveEmbedded(enabled, 'rest');
    await enabled.hover();
    assert.ok(await enabled.evaluate((element) => element.matches(':hover')));
    await saveEmbedded(enabled, 'hover');
    await page.mouse.down();
    try {
        assert.ok(await enabled.evaluate((element) => element.matches(':active')));
        await saveEmbedded(enabled, 'pressed');
    } finally {
        await page.mouse.up();
    }
    await page.waitForFunction(() => document.getElementById('clicks').textContent === '1');
    const disabledBounds = await disabled.boundingBox();

    assert.ok(disabledBounds);
    await page.mouse.move(disabledBounds.x + disabledBounds.width / 2, disabledBounds.y + disabledBounds.height / 2);
    await saveEmbedded(disabled, 'disabled');
    await disabled.click({ force: true });
    assert.equal(await count.textContent(), '1', 'disabled Button must not call its handler');
    assert.deepEqual(errors, []);

    return { screenshots, individual, overlay, embedded, findings, naturalCanvas };
}

const report = await runPackedAuraBrowser({
    fixture, verify, name: 'badge-severity-matrix', presetNames: smoke ? ['aura'] : allPresets,
    pageOptions: { viewport: { width: 1020, height: 600 }, deviceScaleFactor: 1 }
});
assert.equal(report.length, smoke ? 4 : 120, 'Use each fixed theme once per mode and adaptive Aura in light and dark');
assertPackedFrames(report, states, ({ screenshots }) => screenshots);

const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
const staticReports = report.filter(({ mode }) => mode === 'static');
const parity = staticReports.map(({ theme, scheme, individual, overlay, embedded }) => {
    const runtime = report.find((row) => row.theme === theme && row.scheme === scheme && row.mode === 'runtime');

    assert.ok(runtime, 'Missing CSS/token comparison for ' + theme + '/' + scheme);
    const paint = (sample) => [sample.foreground, sample.background, sample.outside, sample.font, sample.weight, sample.width, sample.height];
    const differing = [
        ...individual.filter((sample, index) => JSON.stringify(paint(sample)) !== JSON.stringify(paint(runtime.individual[index]))).map(({ id }) => id),
        ...states.filter((state) => JSON.stringify(paint(embedded[state])) !== JSON.stringify(paint(runtime.embedded[state]))),
        ...['ltr', 'rtl'].filter((dir) => Math.abs(overlay[dir].deltaX - runtime.overlay[dir].deltaX) > 0.1 || Math.abs(overlay[dir].deltaY - runtime.overlay[dir].deltaY) > 0.1).map((dir) => 'overlay-' + dir)
    ];

    return { theme, scheme, differing };
});
const digest = async (file) => createHash('sha256').update(await readFile(file)).digest('hex');
const screenshotDifferences = [];
for (const { theme, scheme } of staticReports) {
    const classic = report.find((row) => row.theme === theme && row.scheme === scheme && row.mode === 'static');
    const runtime = report.find((row) => row.theme === theme && row.scheme === scheme && row.mode === 'runtime');

    for (const state of states) {
        if ((await digest(classic.screenshots[state])) !== (await digest(runtime.screenshots[state]))) {
            screenshotDifferences.push({ theme, scheme, state, classic: classic.screenshots[state], runtime: runtime.screenshots[state] });
        }
    }
}

const summarize = { contexts: report.length, screenshots: report.length * states.length, findings, parity, screenshotDifferences };
await writeFile(join(folder, 'badge-summary.json'), JSON.stringify(summarize, null, 2));
console.log(JSON.stringify({ contexts: report.length, screenshots: summarize.screenshots, findingCount: findings.length }));
if (process.env.MANTLE_TEST_BADGE_OBSERVE !== '1') {
    assert.ok(parity.every(({ differing }) => differing.length === 0), 'See badge-summary.json for CSS/token paint differences');
    assert.equal(findings.length, 0, 'See badge-summary.json for measured failures');
}