/* Packed ProgressBar mode transitions, RTL paint, and ProgressSpinner timeline. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const stage = { value: 36, unit: ' points', color: '#0e4e7b' };

function ProgressFixture() {
    const [mode, setMode] = useState('determinate');
    const [value, setValue] = useState(stage.value);
    const [direction, setDirection] = useState('ltr');

    return h(
        'section',
        { className: 'progress-fixture' },
        h(
            'nav',
            null,
            h('button', { type: 'button', onClick: () => setMode('indeterminate') }, 'Start calculating'),
            h(
                'button',
                {
                    type: 'button',
                    onClick: () => {
                        setMode('determinate');
                        setValue(72);
                    }
                },
                'Report progress'
            ),
            h('button', { type: 'button', onClick: () => setDirection('rtl') }, 'Switch to RTL')
        ),
        h(
            'div',
            { id: 'samples', dir: direction },
            h(ProgressBar, {
                mode,
                value,
                unit: stage.unit,
                color: stage.color,
                'aria-label': 'Project upload'
            }),
            h(ProgressSpinner, { 'aria-label': 'Default activity' }),
            h(ProgressSpinner, {
                animationDuration: '1.3s',
                fill: '#f5ae45',
                strokeWidth: '5',
                'aria-label': 'Custom activity'
            })
        ),
        h(ProgressApiFixture)
    );
}

function ProgressApiFixture() {
    const [active, setActive] = useState(true);
    const [value, setValue] = useState(33);
    const barRef = useRef(null);
    const spinnerRef = useRef(null);

    const effects = (component) => ({
        useMountEffect() {
            window.progressApiHooks.push(component + ':mount');
        },
        useUpdateEffect() {
            window.progressApiHooks.push(component + ':update');
        },
        useUnmountEffect() {
            window.progressApiHooks.push(component + ':unmount');
        }
    });

    const recordRefs = () => {
        window.progressApiRefs = {
            bar: barRef.current?.getElement() === document.querySelector('#api-bar') && barRef.current?.props.value === value,
            spinner: spinnerRef.current?.getElement() === document.querySelector('#api-spinner') && spinnerRef.current?.props.strokeWidth === '4'
        };
    };

    return h(
        'section',
        { id: 'api-samples' },
        [55, 100].map((percent) =>
            h(ProgressBar, {
                key: percent,
                value: percent,
                'aria-label': 'Default fill ' + percent
            })
        ),
        h(ProgressBar, { value: '37', 'aria-label': 'Numeric string value' }),
        h(ProgressBar, { value: null, 'aria-label': 'Null value' }),
        h(ProgressBar, { 'aria-label': 'Omitted value' }),
        h('button', { type: 'button', onClick: recordRefs }, 'Read progress refs'),
        h('button', { type: 'button', onClick: () => setValue(41) }, 'Update probe progress'),
        h('button', { type: 'button', onClick: () => setActive(false) }, 'Unmount progress probes'),
        active &&
            h(ProgressBar, {
                id: 'api-bar',
                ref: barRef,
                unstyled: true,
                value,
                'aria-label': 'Unstyled progress with markup',
                displayValueTemplate: (current) => h('strong', { 'data-part': 'template-markup' }, current + ' steps'),
                ptOptions: { mergeSections: true, mergeProps: true },
                pt: {
                    root: { className: 'api-unstyled-bar', 'data-local': 'bar' },
                    value: { 'data-part': 'unstyled-fill' },
                    label: ({ props }) => ({ 'data-template-value': String(props.value) }),
                    hooks: effects('bar')
                }
            }),
        active &&
            h(ProgressSpinner, {
                id: 'api-spinner',
                ref: spinnerRef,
                unstyled: true,
                strokeWidth: '4',
                'aria-label': 'Unstyled spinner',
                ptOptions: { mergeSections: false },
                pt: {
                    root: { className: 'api-unstyled-spinner', 'data-local': 'spinner' },
                    spinner: { 'data-part': 'unstyled-svg' },
                    hooks: effects('spinner')
                }
            })
    );
}

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { ProgressBar } from '@mantle-ui/react/progressbar';",
    "import { ProgressSpinner } from '@mantle-ui/react/progressspinner';",
    'IMPORT_PRESET',
    'const stage = ' + JSON.stringify(stage) + ';',
    'window.progressApiHooks = [];',
    ProgressApiFixture.toString(),
    ProgressFixture.toString(),
    "const stylesheet = document.createElement('style');",
    "stylesheet.textContent = '#samples{background:#a6aeb8;padding:22px;width:280px}.progress-fixture button{margin:4px;font:12px sans-serif;color:#111;background:#f6f7f8;border:1px solid #444;border-radius:2px;color-scheme:light} .progress-fixture button:focus{outline:2px solid #19536a} #samples [role=progressbar]:first-child{width:280px;margin-bottom:12px} #api-samples{background:#a6aeb8;margin-top:8px;padding:12px;width:280px} #api-samples [role=progressbar]{margin-bottom:6px} .api-unstyled-bar{height:20px;background:#d6e7ea} .api-unstyled-bar [data-part=unstyled-fill]{height:100%;background:#19536a;color:white} .api-unstyled-spinner [data-part=unstyled-svg]{width:40px;height:40px;stroke:#19536a}';",
    'document.head.append(stylesheet);',
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,pt:{progressbar:{root:{className:'provider-progress-bar'}},progressspinner:{circle:{'data-provider-circle':'true'}}}}},h(ProgressFixture)));"
].join('\n');

const packageRoot = resolve(process.argv[2] ?? '');
const output = process.env.MANTLE_TEST_OUTPUT;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const archive = process.env.MANTLE_TEST_ARCHIVE_SHA256;
const executable = process.env.MANTLE_TEST_BROWSER;
const consumer = process.env.MANTLE_TEST_VITE_FROM;

assert.ok(output && screenshots && consumer, 'Set MANTLE_TEST_OUTPUT, MANTLE_TEST_SCREENSHOTS and MANTLE_TEST_VITE_FROM');
assert.match(archive ?? '', /^[a-f0-9]{64}$/i, 'Set the exact packed archive SHA-256');
assert.ok(executable && existsSync(executable), 'Set the explicit Chrome executable');
assert.match(basename(executable), /^(?:chrome|chromium|chrome-headless-shell)(?:\.exe)?$/i);
assert.notEqual(process.env.MANTLE_TEST_V10_STATIC, '1');
assert.ok(!process.env.MANTLE_TEST_BROWSER_ENGINE || process.env.MANTLE_TEST_BROWSER_ENGINE === 'chromium');

const load = createRequire(join(consumer, 'package.json'));
assert.match(load('react/package.json').version, /^19\./);
assert.match(load('react-dom/package.json').version, /^19\./);

const presets = JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const all = ['aura', ...presets.map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;

assert.equal(all.length, 59, 'Expected 58 named appearances and adaptive Aura');
assert.ok(themes.every((name) => all.includes(name)));
assert.equal(process.env.MANTLE_TEST_FIXED_SCHEME_ONCE, '1', 'Run every named appearance once, adaptive Aura in light and dark');

await mkdir(screenshots, { recursive: true });

const phaseNames = ['determinate', 'indeterminate-early', 'indeterminate-late', 'restored', 'rtl', 'documented-props'];
const spinnerNames = ['Default activity', 'Custom activity'];

async function assertNamedRole(locator, name) {
    await locator.waitFor();
    assert.match(await locator.ariaSnapshot(), new RegExp('progressbar "' + name + '"'));
}

async function assertDeterminate(bar, value, direction) {
    assert.equal(await bar.getAttribute('aria-valuenow'), String(value));
    assert.equal(await bar.locator('.p-progressbar-label').textContent(), value + stage.unit);
    await bar.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const geometry = await bar.evaluate((el) => {
        const fill = el.querySelector('.p-progressbar-value');
        const label = el.querySelector('.p-progressbar-label');
        const root = el.getBoundingClientRect();
        const painted = fill.getBoundingClientRect();
        const caption = label.getBoundingClientRect();
        const slot = label.parentElement;

        return {
            width: painted.width / root.width,
            left: painted.left - root.left,
            right: root.right - painted.right,
            captionOffset: Math.abs((caption.left + caption.right - painted.left - painted.right) / 2),
            inFill: slot.classList.contains('p-progressbar-label-overlay-fill'),
            inTrack: slot.classList.contains('p-progressbar-label-overlay-track'),
            inOverlap: slot.classList.contains('p-progressbar-label-overlay-track-overlap'),
            captionOnTrack: caption.left >= painted.right - 1 || caption.right <= painted.left + 1,
            captionInside: caption.left >= root.left - 1 && caption.right <= root.right + 1,
            direction: getComputedStyle(el).direction,
            fillColor: getComputedStyle(fill).backgroundColor
        };
    });
    assert.equal(geometry.direction, direction);
    assert.ok(Math.abs(geometry.width - value / 100) < 0.01, 'Fill width must match value');
    assert.ok(Math.abs(geometry[direction === 'rtl' ? 'right' : 'left']) < 1, 'Fill must begin on the logical leading edge');
    assert.ok(geometry.captionInside, 'Label must stay in the bar: ' + JSON.stringify(geometry));
    if (geometry.inFill) {
        assert.ok(geometry.captionOffset < 1, 'In-fill label must center over the fill: ' + JSON.stringify(geometry));
    } else if (geometry.inTrack) {
        assert.ok(geometry.captionOnTrack, 'Track label must not overlap the fill: ' + JSON.stringify(geometry));
    } else {
        assert.ok(geometry.inOverlap, 'Excess label must use the overlap slot: ' + JSON.stringify(geometry));
    }
    assert.equal(geometry.fillColor, 'rgb(14, 78, 123)');

    return geometry;
}

async function freezeAt(samples, milliseconds) {
    return samples.evaluate(async (panel, time) => {
        const tracks = panel.getAnimations({ subtree: true });

        await Promise.all(
            tracks.map(async (animation) => {
                animation.pause();
                await animation.ready;
                animation.currentTime = time;
            })
        );

        return tracks.length;
    }, milliseconds);
}

async function spinnerPaint(page) {
    const paints = [];

    for (const name of spinnerNames) {
        const spinner = page.getByRole('progressbar', { name, exact: true });

        await assertNamedRole(spinner, name);
        assert.equal(await spinner.getAttribute('aria-busy'), 'true');
        assert.equal(await spinner.getAttribute('aria-valuenow'), null);
        const paint = await spinner.locator('circle').evaluate((circle) => {
            const css = getComputedStyle(circle);
            const svg = getComputedStyle(circle.closest('svg'));

            return {
                commandedFill: circle.getAttribute('fill'),
                fill: css.fill,
                stroke: css.stroke,
                strokeWidth: parseFloat(css.strokeWidth),
                dash: css.strokeDasharray,
                offset: css.strokeDashoffset,
                animation: css.animationName,
                rotationDuration: svg.animationDuration
            };
        });

        assert.ok(!['none', 'transparent', 'rgba(0, 0, 0, 0)'].includes(paint.stroke), name + ' needs a painted stroke');
        assert.match(paint.animation, /mantle-progress-spinner-dash/);
        paints.push(paint);
    }

    assert.equal(paints[0].commandedFill, 'none');
    assert.equal(paints[0].fill, 'none');
    assert.equal(paints[0].strokeWidth, 2);
    assert.equal(paints[0].rotationDuration, '2s');
    assert.equal(paints[1].commandedFill, '#f5ae45');
    assert.equal(paints[1].fill, 'rgb(245, 174, 69)');
    assert.equal(paints[1].strokeWidth, 5);
    assert.equal(paints[1].rotationDuration, '1.3s');

    return paints;
}

async function leadingPixel(page, samples, bar, png, direction) {
    const [sampleBounds, barBounds] = await Promise.all([samples.boundingBox(), bar.boundingBox()]);
    assert.ok(sampleBounds && barBounds);

    return page.evaluate(
        async ({ image, x, y }) => {
            const preview = new Image();
            preview.src = 'data:image/png;base64,' + image;
            await preview.decode();
            const probe = document.createElement('canvas');
            probe.width = probe.height = 1;
            const context = probe.getContext('2d');
            context.drawImage(preview, x, y, 1, 1, 0, 0, 1, 1);

            return Array.from(context.getImageData(0, 0, 1, 1).data);
        },
        {
            image: png.toString('base64'),
            x: Math.floor(barBounds.x - sampleBounds.x + (direction === 'rtl' ? barBounds.width * 0.955 : barBounds.width * 0.045)),
            y: Math.floor(barBounds.y - sampleBounds.y + barBounds.height / 2)
        }
    );
}

function luminance(bytes) {
    return bytes.reduce((sum, byte, index) => {
        const channel = byte / 255;

        return sum + (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][index];
    }, 0);
}

async function defaultInk(page, panel, image, percent) {
    const bar = page.getByRole('progressbar', { name: 'Default fill ' + percent, exact: true });
    const label = bar.locator('.p-progressbar-label');
    const ink = await label.evaluate((element) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d');
        const foreground = getComputedStyle(element).color;
        context.fillStyle = foreground;
        context.fillRect(0, 0, 1, 1);

        return {
            foreground,
            inFill: element.parentElement.classList.contains('p-progressbar-label-overlay-fill'),
            rgba: Array.from(context.getImageData(0, 0, 1, 1).data)
        };
    });

    assert.equal(ink.inFill, true, 'Expected default caption over the fill at ' + percent + '%');
    const surface = (await leadingPixel(page, panel, bar, image, 'ltr')).slice(0, 3);
    const foreground = ink.rgba.slice(0, 3).map((channel, index) => (channel * ink.rgba[3] + surface[index] * (255 - ink.rgba[3])) / 255);
    const [low, high] = [luminance(foreground), luminance(surface)].sort((left, right) => left - right);

    return { percent, foreground: ink.foreground, surface, contrast: Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100 };
}

async function verifyProgressApi(page, theme, mode, scheme) {
    const panel = page.locator('#api-samples');
    const numeric = page.getByRole('progressbar', { name: 'Numeric string value', exact: true });
    await assertNamedRole(numeric, 'Numeric string value');
    assert.equal(await numeric.getAttribute('aria-valuenow'), '37');
    assert.equal(await numeric.locator('.p-progressbar-label').textContent(), '37%');
    const numericWidth = await numeric.evaluate((element) => element.querySelector('.p-progressbar-value').getBoundingClientRect().width / element.getBoundingClientRect().width);
    assert.ok(Math.abs(numericWidth - 0.37) < 0.01);

    for (const name of ['Null value', 'Omitted value']) {
        const unset = page.getByRole('progressbar', { name, exact: true });
        await assertNamedRole(unset, name);
        assert.equal(await unset.getAttribute('aria-valuenow'), null);
        assert.equal(await unset.locator('.p-progressbar-label').count(), 0);
        const fill = await unset.locator('.p-progressbar-value').boundingBox();
        assert.equal(fill?.width ?? 0, 0);
    }

    const bar = page.getByRole('progressbar', { name: 'Unstyled progress with markup', exact: true });
    const spinner = page.getByRole('progressbar', { name: 'Unstyled spinner', exact: true });
    await assertNamedRole(bar, 'Unstyled progress with markup');
    await assertNamedRole(spinner, 'Unstyled spinner');
    assert.equal(await bar.getAttribute('data-local'), 'bar');
    assert.equal(await spinner.getAttribute('data-local'), 'spinner');
    assert.equal(await spinner.getAttribute('aria-busy'), 'true');
    assert.equal(await panel.locator('#api-bar.p-progressbar,#api-bar .p-progressbar-value,#api-spinner.p-progress-spinner,#api-spinner .p-progress-spinner-circle').count(), 0);
    const classes = (await bar.getAttribute('class')).split(/\s+/);
    assert.ok(classes.includes('provider-progress-bar') && classes.includes('api-unstyled-bar'), 'mergeProps preserves local and provider classes');
    assert.equal(await spinner.locator('circle').getAttribute('data-provider-circle'), null, 'mergeSections:false does not add the provider-only circle section');
    assert.equal(await spinner.locator('[data-part=unstyled-svg]').count(), 1);
    assert.equal(await spinner.locator('circle').getAttribute('stroke-width'), '4');
    assert.equal(await bar.locator('[data-template-value="33"] strong[data-part=template-markup]').textContent(), '33 steps');
    assert.equal(await bar.locator('[data-part=unstyled-fill]').evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(25, 83, 106)');

    await page.getByRole('button', { name: 'Read progress refs' }).click();
    assert.deepEqual(await page.evaluate(() => window.progressApiRefs), { bar: true, spinner: true });
    await page.getByRole('button', { name: 'Update probe progress' }).click();
    assert.equal(await bar.getAttribute('aria-valuenow'), '41');
    assert.equal(await bar.locator('[data-template-value="41"] strong[data-part=template-markup]').textContent(), '41 steps');
    await page.getByRole('button', { name: 'Read progress refs' }).click();
    assert.deepEqual(await page.evaluate(() => window.progressApiRefs), { bar: true, spinner: true });

    const path = join(screenshots, [theme, scheme, mode, 'documented-props'].join('-') + '.png');
    const png = await panel.screenshot({ path, caret: 'hide' });
    const contrast = [];
    for (const percent of [55, 100]) {
        contrast.push(await defaultInk(page, panel, png, percent));
    }

    await page.getByRole('button', { name: 'Unmount progress probes' }).click();
    await bar.waitFor({ state: 'detached' });
    await spinner.waitFor({ state: 'detached' });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const hookEvents = await page.evaluate(() => [...new Set(window.progressApiHooks)].sort());
    const missingHooks = ['bar:mount', 'bar:update', 'bar:unmount', 'spinner:mount', 'spinner:update', 'spinner:unmount'].filter((event) => !hookEvents.includes(event));

    return {
        contrast,
        hookEvents,
        missingHooks,
        capture: { path, sha256: createHash('sha256').update(png).digest('hex') }
    };
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const bar = page.getByRole('progressbar', { name: 'Project upload', exact: true });
    const samples = page.locator('#samples');

    await assertNamedRole(bar, 'Project upload');
    await bar.evaluate((element) => {
        window.initialProgressBar = element;
    });
    await page.waitForFunction(() => document.fonts.status === 'loaded');

    const visual = {};
    const captures = {};
    const capture = async (label, milliseconds) => {
        const activeAnimations = await freezeAt(samples, milliseconds);
        assert.ok(activeAnimations >= 4, 'Spinner timelines must remain active');

        const path = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');
        const png = await samples.screenshot({ path, caret: 'hide' });
        visual[label] = await spinnerPaint(page);
        captures[label] = { path, sha256: createHash('sha256').update(png).digest('hex') };

        return png;
    };

    const determinate = await assertDeterminate(bar, 36, 'ltr');
    const ltr = await capture('determinate', 250);
    assert.deepEqual(await leadingPixel(page, samples, bar, ltr, 'ltr'), [14, 78, 123, 255]);

    await page.getByRole('button', { name: 'Start calculating' }).click();
    assert.equal(await bar.evaluate((element) => element === window.initialProgressBar), true);
    assert.equal(await bar.getAttribute('aria-valuenow'), null);
    assert.equal(await bar.locator('.p-progressbar-label').count(), 0);
    assert.equal(await bar.getAttribute('aria-valuemin'), '0');
    assert.equal(await bar.getAttribute('aria-valuemax'), '100');
    const readIndeterminate = () =>
        bar.locator('.p-progressbar-value').evaluate((value) => {
            const paint = getComputedStyle(value, '::before');

            return { color: paint.backgroundColor, left: paint.left, right: paint.right };
        });

    await capture('indeterminate-early', 250);
    const early = await readIndeterminate();
    await capture('indeterminate-late', 900);
    const late = await readIndeterminate();
    assert.equal(early.color, 'rgb(14, 78, 123)');
    assert.equal(late.color, early.color);
    assert.notEqual(early.left + early.right, late.left + late.right, 'Indeterminate paint must move');
    assert.notEqual(captures['indeterminate-early'].sha256, captures['indeterminate-late'].sha256);

    for (let index = 0; index < spinnerNames.length; index += 1) {
        const initial = visual['indeterminate-early'][index];
        const advanced = visual['indeterminate-late'][index];
        assert.notEqual(initial.dash + initial.offset, advanced.dash + advanced.offset);
        if (!initial.animation.includes('mantle-progress-spinner-color')) {
            assert.equal(advanced.stroke, initial.stroke, 'Tokenized single-color stroke stays visible through the dash cycle');
        }
    }

    await page.getByRole('button', { name: 'Report progress' }).click();
    assert.equal(await bar.evaluate((element) => element === window.initialProgressBar), true);
    const restored = await assertDeterminate(bar, 72, 'ltr');
    await capture('restored', 250);
    await page.getByRole('button', { name: 'Switch to RTL' }).click();
    const rtl = await assertDeterminate(bar, 72, 'rtl');
    const rtlPng = await capture('rtl', 250);
    assert.deepEqual(await leadingPixel(page, samples, bar, rtlPng, 'rtl'), [14, 78, 123, 255]);
    const api = await verifyProgressApi(page, theme, mode, scheme);
    captures['documented-props'] = api.capture;
    assert.deepEqual(errors, []);

    return { visual, captures, api, geometry: { determinate, restored, rtl }, timeline: { early, late } };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'progress-mode-states',
    presetNames: themes,
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 650, height: 420 } }
});

assertPackedFrames(report, phaseNames, ({ captures }) => captures);

const comparisons = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const paired = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);

        assert.ok(paired, 'Missing tokenized context for ' + base.theme + '/' + base.scheme);
        const computedPaint = JSON.stringify([base.visual, base.geometry, base.timeline]) === JSON.stringify([paired.visual, paired.geometry, paired.timeline]);
        const differentFrames = phaseNames.filter((phase) => base.captures[phase].sha256 !== paired.captures[phase].sha256);

        return { theme: base.theme, scheme: base.scheme, computedPaint, differentFrames };
    });
const findings = report.flatMap(({ theme, mode, scheme, api }) => [
    ...api.contrast.filter(({ contrast }) => contrast < 4.5).map((result) => ({ kind: 'default-label-contrast', theme, mode, scheme, ...result })),
    ...api.missingHooks.map((hook) => ({ kind: 'missing-lifecycle-hook', theme, mode, scheme, hook }))
]);
const summary = {
    findings,
    contexts: report.length,
    screenshots: report.length * phaseNames.length,
    comparisons,
    identicalPairs: comparisons.filter(({ computedPaint, differentFrames }) => computedPaint && !differentFrames.length).length
};
await writeFile(output + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, identicalPairs: summary.identicalPairs, findings: findings.length }));
if (process.env.MANTLE_TEST_PROGRESS_OBSERVE !== '1') {
    assert.equal(findings.length, 0, 'Review failed default contrast or documented lifecycle cases in the summary');
}
assert.equal(summary.identicalPairs, comparisons.length, 'Review differing CSS/tokenized frames and computed paint in the summary');
