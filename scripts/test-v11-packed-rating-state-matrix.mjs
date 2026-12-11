import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const root = resolve(process.argv[2] ?? '');
const output = process.env.MANTLE_TEST_OUTPUT;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const archive = process.env.MANTLE_TEST_ARCHIVE_SHA256;
const browser = process.env.MANTLE_TEST_BROWSER;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output && screenshots && consumer && browser && existsSync(browser));
assert.match(browser, /Google[\\/]Chrome[\\/]Application[\\/]chrome\.exe$/i);
assert.match(archive, /^[a-f0-9]{64}$/i);
assert.equal(createRequire(join(consumer, 'package.json'))('react/package.json').version, '19.3.1');

function Fixture() {
    const [main, setMain] = useState(2);
    const [rtl, setRtl] = useState(null);
    const [templates, setTemplates] = useState(1);
    const [held, setHeld] = useState(2);
    const [image, setImage] = useState(2);
    const ref = useRef(null);
    window.logs ??= [];
    window.ratingRef = ref;
    function record(id, set) {
        return (event) => {
            window.logs.push({ id, value: event.value, target: event.target, source: event.originalEvent.type });
            set?.(event.value);
        };
    }
    const customIcon = (name, d) => h('svg', { viewBox: '0 0 24 24', width: 20, height: 20, 'data-glyph': name, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor' }, h('path', { d }));
    const svgImage = (color) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="25" height="25"><circle cx="12" cy="12" r="8" fill="' + color + '"/></svg>');
    const small = (name, color) => h('img', { src: svgImage(color), alt: 'custom ' + name, width: 25, height: 25, 'data-image-glyph': name });
    const scoped = { root: { gap: '10px' }, icon: { size: '25px', activeColor: '#334455', color: '#9a2361' }, cancelIcon: { color: '#753000' } };
    function row(id, label, value, onChange, options = {}) {
        return h(
            'section',
            { key: id, id: id + '-row' },
            h('strong', { id: id + '-label' }, label),
            h(Rating, { id, name: 'evaluation-' + id, value, 'aria-labelledby': id + '-label', onChange: record(id, onChange), ...options }),
            h('output', { id: id + '-value' }, JSON.stringify(value))
        );
    }
    return h(
        'main',
        { id: 'board' },
        h('button', { id: 'before', type: 'button' }, 'Before'),
        h(
            'div',
            { id: 'stages' },
            row('main', 'Review stars', main, setMain, {
                ref,
                'aria-describedby': 'rating-help',
                tooltip: 'Score explanation',
                tooltipOptions: { showDelay: 0, hideDelay: 0 },
                pt: {
                    root: { 'data-root': 'rating' },
                    group: { 'data-group': 'rating' },
                    item: ({ context }) => ({ 'data-active': String(context.active) }),
                    onIcon: { 'data-state-icon': 'on' },
                    offIcon: { 'data-state-icon': 'off' },
                    cancelIcon: { 'data-state-icon': 'clear' },
                    cancelItem: { 'data-cancel': 'pt' }
                }
            }),
            h('span', { id: 'rating-help' }, 'Choose a score or clear it.'),
            row('rtl', 'RTL four stars', rtl, setRtl, { dir: 'rtl', stars: 4, cancel: false }),
            row('single', 'One star', 1, null, { stars: 1, cancel: false }),
            row('max', 'Seven stars', 7, null, { stars: 7, cancel: false }),
            row('disabled', 'Disabled', 2, null, { disabled: true }),
            row('readonly', 'Read-only', 3, null, { readOnly: true }),
            row('held', 'Parent owns the value', held, null, { cancel: false }),
            row('custom', 'SVG and CSS icon templates', templates, setTemplates, {
                stars: 3,
                cancelIcon: customIcon('clear', 'M6 6l12 12M18 6L6 18'),
                onIcon: customIcon('on', 'M12 2l9 10-9 10-9-10z'),
                offIcon: 'rating-fixture-off',
                offIconProps: { 'data-glyph': 'off' }
            }),
            row('images', 'Image templates', image, setImage, { stars: 3, cancelIcon: small('cancel', '#a63f23'), onIcon: small('on', '#276b89'), offIcon: small('off', '#a78fb1') }),
            row('unstyled', 'Unstyled', 1, null, { unstyled: true, stars: 3, cancel: false, pt: { item: { 'data-unstyled-star': 'true' } } }),
            row('scope', 'Scoped tokens', 1, null, { stars: 3, dt: scoped }),
            row('normal', 'Unchanged comparison', 1, null, { stars: 3 })
        ),
        h('button', { id: 'change', type: 'button', onClick: () => setHeld(4) }, 'Parent sets four'),
        h('button', { id: 'after', type: 'button' }, 'After')
    );
}

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Rating } from '@mantle-ui/react/rating';",
    'IMPORT_PRESET',
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));"
].join('\n');

const all = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald'] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const states = legacy
    ? ['normal', 'pointer-hover', 'selected-hover', 'cancel-hover', 'keyboard-focus', 'forced-colors']
    : ['normal', 'pointer-hover', 'selected-hover', 'cancel-hover', 'active-press', 'keyboard-focus', 'selected', 'cleared', 'forced-colors'];

assert.equal(all.length, legacy ? 1 : 59);
assert.ok(themes.every((name) => all.includes(name)));
await mkdir(screenshots, { recursive: true });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const board = page.locator('#board');
    await board.waitFor();
    await board.evaluate((node) => {
        node.style.cssText = 'padding:14px;font:14px Arial;max-width:925px';
        const paint = getComputedStyle(node.querySelector('.p-rating'));
        node.style.backgroundColor = paint.getPropertyValue('--mantle-surface-ground').trim() || paint.getPropertyValue('--surface-ground').trim() || '#ffffff';
        node.style.color = paint.getPropertyValue('--mantle-text-color').trim() || paint.getPropertyValue('--text-color').trim() || '#111111';
        const color = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        color.fillStyle = node.style.backgroundColor;
        color.fillRect(0, 0, 1, 1);
        const pixel = color.getImageData(0, 0, 1, 1).data;
        node.style.colorScheme = pixel[0] * 0.2126 + pixel[1] * 0.7152 + pixel[2] * 0.0722 < 128 ? 'dark' : 'light';
        const css = document.createElement('style');
        css.textContent =
            '#board button{font:14px Arial;background:#fff;color:#111;border:1px solid #888;padding:4px} #stages{display:grid;grid-template-columns:repeat(3,minmax(210px,1fr));gap:10px;margin:12px 0} #stages section{padding:9px;border:1px solid #80808056;display:grid;gap:7px;justify-items:start} #stages output,#rating-help{font-size:12px} .rating-fixture-off::before{content:"\\25a1"}';
        document.head.append(css);
    });
    if (!legacy && mode === 'static') {
        await page.locator('#scope').evaluate((node) => {
            node.style.setProperty('--mantle-rating-root-gap', '10px');
            node.style.setProperty('--mantle-rating-icon-size', '25px');
            node.style.setProperty('--mantle-rating-icon-active-color', '#334455');
            node.style.setProperty('--mantle-rating-icon-color', '#9a2361');
            node.style.setProperty('--mantle-rating-cancel-icon-color', '#753000');
        });
    }
    const root = (id) => page.locator('#' + id);
    const starRow = (id) => root(id).locator('.p-rating-item:not(.p-rating-cancel-item)');
    const group = (id) => root(id).or(root(id).getByRole('radiogroup')).and(page.getByRole('radiogroup'));
    const stars = (id) => root(id).getByRole('radio');
    const cancel = (id) => root(id).getByRole('button', { name: /clear/i });
    const data = (id) => root(id + '-value').evaluate((node) => JSON.parse(node.textContent));
    const logs = () => page.evaluate(() => window.logs);

    function paint(part) {
        return part.evaluate((node) => {
            const item = getComputedStyle(node);
            const svg = node.querySelector('svg, img, .p-rating-icon');
            const icon = svg ? getComputedStyle(svg) : null;
            const glyph = svg?.querySelector('path');
            const path = glyph ? getComputedStyle(glyph) : null;
            const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const tone = (css) => {
                swatch.clearRect(0, 0, 1, 1);
                swatch.fillStyle = css;
                swatch.fillRect(0, 0, 1, 1);
                const pix = swatch.getImageData(0, 0, 1, 1).data;
                return Array.from(pix);
            };
            const lum = (rgb) =>
                rgb.slice(0, 3).reduce((sum, v, n) => {
                    const x = v / 255;
                    return sum + [0.2126, 0.7152, 0.0722][n] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
                }, 0);
            let contrast = null;
            if (icon) {
                const back = tone(getComputedStyle(node.closest('#board')).backgroundColor);
                const front = tone(icon.color);
                const merged = front.slice(0, 3).map((value, n) => (value * front[3] + back[n] * (255 - front[3])) / 255);
                const shades = [lum(back), lum(merged)].sort((a, b) => b - a);
                contrast = Number(((shades[0] + 0.05) / (shades[1] + 0.05)).toFixed(3));
            }
            return {
                icon: icon ? [icon.color, icon.width, icon.height, icon.fill, icon.stroke] : null,
                path: path ? [path.fill, path.stroke] : null,
                marker: glyph?.getAttribute('d') ?? null,
                item: [item.outlineStyle, item.outlineStyle === 'none' ? null : item.outlineWidth, item.outlineColor, item.boxShadow, item.borderRadius, item.cursor, item.direction],
                active: node.classList.contains('p-rating-item-active'),
                keyboard: node.matches(':focus-visible'),
                contrast
            };
        });
    }
    const focused = (locator) => locator.evaluate((node) => node === document.activeElement);
    const captures = {};
    const metrics = {};
    const findings = [];
    async function capture(state, details) {
        metrics[state] = details;
        const path = join(screenshots, [theme, scheme, mode, state].join('-') + '.png');
        const png = await board.screenshot({ path, animations: 'disabled' });
        captures[state] = { path, sha256: createHash('sha256').update(png).digest('hex') };
    }
    async function specimen(id) {
        const list = starRow(id);
        const len = await list.count();
        return Array.from({ length: len }, (_, i) => paint(list.nth(i)));
    }

    await page.mouse.move(2, 2);
    const before = {
        main: await Promise.all(await specimen('main')),
        disabled: await Promise.all(await specimen('disabled')),
        readonly: await Promise.all(await specimen('readonly')),
        rtl: await Promise.all(await specimen('rtl')),
        clear: await paint(root('main').locator('.p-rating-cancel-item'))
    };
    assert.deepEqual(
        before.main.map((item) => item.active),
        [true, true, false, false, false]
    );
    assert.ok(before.main.every((item) => parseFloat(item.icon[1]) > 0));
    assert.notEqual(before.main[1].marker, before.main[2].marker);
    assert.deepEqual(
        before.disabled.map((item) => item.active),
        [true, true, false, false, false]
    );
    assert.deepEqual(
        before.readonly.map((item) => item.active),
        [true, true, true, false, false]
    );
    for (const [label, state] of [
        ['active', before.main[1]],
        ['inactive', before.main[2]],
        ['clear', before.clear]
    ]) {
        if (state.contrast !== null && state.contrast < 3) {
            findings.push(label + '-glyph-contrast-below-3');
        }
    }
    await capture('normal', before);
    await starRow('main').nth(3).hover();
    const hovering = await paint(starRow('main').nth(3));
    await capture('pointer-hover', hovering);
    await starRow('main').nth(1).hover();
    await capture('selected-hover', await paint(starRow('main').nth(1)));
    const hoveredCancel = root('main').locator('.p-rating-cancel-item');
    await hoveredCancel.hover();
    await capture('cancel-hover', await paint(hoveredCancel));
    await starRow('main').nth(3).hover();
    await page.mouse.down();
    if (!legacy) {
        await capture('active-press', await paint(starRow('main').nth(3)));
    }
    await page.mouse.move(2, 2);
    await page.mouse.up();
    if (legacy) {
        await starRow('main').nth(1).focus();
        await capture('keyboard-focus', await paint(starRow('main').nth(1)));
        await page.emulateMedia({ forcedColors: 'active' });
        await capture('forced-colors', { selected: await paint(starRow('main').nth(1)), unselected: await paint(starRow('main').nth(2)) });
        return { captures, metrics, findings };
    }

    assert.equal(await group('main').getAttribute('aria-describedby'), 'rating-help');
    assert.equal(await page.getByRole('radiogroup', { name: 'Review stars' }).count(), 1);
    assert.deepEqual(await stars('main').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-checked'))), ['false', 'true', 'false', 'false', 'false']);
    assert.equal(await root('main').getAttribute('data-root'), 'rating');
    assert.equal(await group('main').getAttribute('data-group'), 'rating');
    assert.equal(await cancel('main').getAttribute('data-cancel'), 'pt');
    assert.equal(await stars('main').nth(1).getAttribute('data-active'), 'true');
    assert.equal(await stars('main').nth(2).getAttribute('data-active'), 'false');
    assert.equal(await root('main').locator('[data-state-icon="on"]').count(), 2);
    assert.equal(await root('main').locator('[data-state-icon="off"]').count(), 3);
    assert.equal(await page.evaluate(() => window.ratingRef.current.getElement().id), 'main');
    assert.equal(await group('disabled').getAttribute('aria-disabled'), 'true');
    assert.equal(await group('readonly').getAttribute('aria-readonly'), 'true');
    for (const id of ['disabled', 'readonly']) {
        assert.equal(await root(id).locator('[tabindex="0"]').count(), 0);
        const n = (await logs()).length;
        await stars(id).nth(3).click({ force: true });
        await cancel(id).click({ force: true });
        assert.equal((await logs()).length, n);
    }
    assert.equal(await stars('single').count(), 1);
    assert.equal(await stars('max').count(), 7);
    assert.equal(await root('rtl').getByRole('button').count(), 0);
    assert.equal(await root('unstyled').locator('.p-rating-icon').count(), 0);
    assert.equal(await root('unstyled').locator('[data-unstyled-star]').count(), 3);
    const fixed = await paint(stars('scope').nth(0));
    assert.deepEqual(fixed.icon.slice(0, 3), ['rgb(51, 68, 85)', '25px', '25px']);
    assert.equal((await paint(stars('scope').nth(1))).icon[0], 'rgb(154, 35, 97)');
    assert.equal((await paint(cancel('scope'))).icon[0], 'rgb(117, 48, 0)');
    assert.equal(await root('scope').evaluate((node) => getComputedStyle(node).gap), '10px');
    assert.notEqual((await paint(stars('normal').nth(0))).icon[0], fixed.icon[0]);

    await root('main').hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor({ state: 'visible' });
    assert.match(await tooltip.textContent(), /Score explanation/);
    await page.mouse.move(2, 2);
    await tooltip.waitFor({ state: 'hidden' });
    await root('before').focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(cancel('main')), true);
    await page.keyboard.press('Tab');
    assert.equal(await focused(stars('main').nth(1)), true);
    const keyboardPaint = await paint(stars('main').nth(1));
    if (keyboardPaint.item[0] === 'none' && keyboardPaint.item[3] === 'none') {
        findings.push('ordinary-rating-no-separate-focus-ring');
    }
    await capture('keyboard-focus', keyboardPaint);
    await page.keyboard.press('ArrowRight');
    assert.equal(await data('main'), 3);
    assert.equal(await focused(stars('main').nth(2)), true);
    await page.keyboard.press('ArrowUp');
    assert.equal(await data('main'), 2);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await data('main'), 5);
    assert.equal(await focused(stars('main').nth(4)), true);
    await page.keyboard.press('Space');
    assert.deepEqual((await logs()).at(-1), { id: 'main', value: 5, target: { id: 'main', name: 'evaluation-main', value: 5 }, source: 'keydown' });
    await stars('main').nth(3).click();
    assert.equal(await data('main'), 4);
    assert.equal(await focused(stars('main').nth(3)), true);
    await capture('selected', await paint(stars('main').nth(3)));
    await cancel('main').press('Enter');
    assert.equal(await data('main'), null);
    assert.equal(await focused(stars('main').nth(0)), true);
    assert.equal(await root('main').locator('[aria-checked="true"]').count(), 0);
    assert.deepEqual((await logs()).at(-1), { id: 'main', value: null, target: { id: 'main', name: 'evaluation-main', value: null }, source: 'keydown' });
    await capture('cleared', await paint(stars('main').nth(0)));

    await page.keyboard.press('Tab');
    assert.equal(await focused(stars('rtl').nth(0)), true);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await data('rtl'), 2);
    assert.equal(await focused(stars('rtl').nth(1)), true);
    await page.keyboard.press('ArrowRight');
    assert.equal(await data('rtl'), 1);
    await page.keyboard.press('ArrowRight');
    assert.equal(await data('rtl'), 4);
    const boxes = await stars('rtl').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().left));
    assert.ok(boxes[0] > boxes[3]);
    await stars('held').nth(3).click();
    assert.equal(await data('held'), 2);
    assert.equal(await stars('held').nth(3).getAttribute('aria-checked'), 'false');
    await root('change').click();
    assert.equal(await data('held'), 4);
    assert.equal(await stars('held').nth(3).getAttribute('aria-checked'), 'true');

    assert.equal(await root('custom').locator('[data-glyph="on"]').count(), 1);
    assert.equal(await root('custom').locator('[data-glyph="off"].rating-fixture-off').count(), 2);
    assert.equal(await root('custom').locator('[data-glyph="clear"]').count(), 1);
    await stars('custom').nth(1).click();
    assert.equal(await root('custom').locator('[data-glyph="on"]').count(), 2);
    await cancel('custom').click();
    assert.equal(await data('custom'), null);
    assert.equal(await root('images').locator('img[data-image-glyph]').count(), 4);
    await stars('images').nth(2).click();
    assert.equal(await root('images').locator('img[data-image-glyph="on"]').count(), 3);
    await cancel('images').click();
    assert.equal(await data('images'), null);

    await page.emulateMedia({ forcedColors: 'active' });
    await stars('normal').nth(0).press('Tab');
    await stars('normal').nth(0).focus();
    const forced = { selected: await paint(stars('normal').nth(0)), unselected: await paint(stars('normal').nth(1)) };
    assert.notEqual(forced.selected.marker, forced.unselected.marker);
    if (forced.selected.item[0] === 'none' && forced.selected.item[3] === 'none') {
        findings.push('forced-colors-rating-no-separate-focus-ring');
    }
    await capture('forced-colors', forced);
    assert.deepEqual(errors, []);
    return { captures, metrics, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'rating-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 970, height: 750 } }
});
assertPackedFrames(report, states, ({ captures }) => captures);

const comparisons = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const paired = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        assert.ok(paired);
        const differentFrames = states.filter((state) => base.captures[state].sha256 !== paired.captures[state].sha256);
        return { theme: base.theme, scheme: base.scheme, differentFrames, computedMatches: JSON.stringify(base.metrics) === JSON.stringify(paired.metrics) };
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((kind) => ({ kind, theme, mode, scheme })));
await writeFile(output + '.summary.json', JSON.stringify({ archive, contexts: report.length, screenshots: report.length * states.length, comparisons, findings }, null, 2));
