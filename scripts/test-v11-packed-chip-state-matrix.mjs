/* Installed package Chip scenarios, with published v10 replay support. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Chip } from '@mantle-ui/react/chip';",
    'IMPORT_PRESET',
    "const photo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\"><rect width=\"40\" height=\"40\" fill=\"#1471a5\"/><circle cx=\"20\" cy=\"15\" r=\"7\" fill=\"white\"/><path d=\"M8 40a12 12 0 0 1 24 0\" fill=\"white\"/></svg>');",
    "window.chipEvents = []; window.chipHooks = []; window.chipImages = [];",
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,pt:{chip:{root:{'data-global':'chip'}}}}},h(Fixture)));"
].join('\n');

function Fixture() {
    const [expanded, setExpanded] = useState(false);
    const [hookVisible, setHookVisible] = useState(true);
    const ref = useRef(null);
    const add = (name, allow = true) => (event) => {
        window.chipEvents.push([name, event.value, event.originalEvent.type, event.originalEvent.code ?? null]);
        return allow;
    };
    const customIcon = (key) => ({ iconProps }) => h(
        'svg',
        { ...iconProps, key, width: 15, height: 15, viewBox: '0 0 15 15' },
        h('circle', { cx: 7.5, cy: 7.5, r: 5.5, fill: 'currentColor' })
    );
    const lifecycle = (name) => ({
        useMountEffect() { window.chipHooks.push(name + ':mount'); },
        useUpdateEffect() { window.chipHooks.push(name + ':update'); },
        useUnmountEffect() { window.chipHooks.push(name + ':unmount'); }
    });
    const chip = (id, props) => h(Chip, { key: id, id, ...props });
    const probe = (id, label, props = {}) => chip(id, {
        label,
        removable: true,
        onRemove: add(id),
        pt: { removeIcon: { 'aria-label': 'Remove ' + label } },
        ...props
    });
    return h(
        'div',
        null,
        h('style', null, 'body{margin:0} #chip-board{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:51px;gap:6px;align-content:start;width:820px;height:345px;padding:12px;box-sizing:border-box;font:14px/1.3 Arial;background:var(--audit-surface);color:var(--audit-text)} .chip-cell{display:flex;align-items:center;justify-content:flex-start;min-width:0} .sample-icon::before{content:"◆"} .sample-remove::before{content:"×"} .sample-remove{font-size:19px} .local-chip{padding:5px 11px;background:#d9ebf6;color:#0b3145;border:1px dashed #1471a5;border-radius:4px} #chip-controls{width:820px;padding:8px;box-sizing:border-box} .template-photo{width:24px;height:24px;border-radius:50%;margin-right:5px} #chip-board [data-static-icon]{color:inherit}'),
        h(
            'nav',
            { id: 'chip-controls' },
            h('button', { id: 'before', type: 'button' }, 'Before chips'),
            h('button', { id: 'hide', type: 'button', onClick: () => { window.chipRef = ref.current?.getElement()?.id; ref.current?.setVisible(false); } }, 'Hide chip'),
            h('button', { id: 'restore', type: 'button', onClick: () => { window.chipWasHidden = !ref.current?.getVisible(); ref.current?.setVisible(true); } }, 'Show chip'),
            h('button', { id: 'update', type: 'button', onClick: () => setExpanded(true) }, 'Update chip'),
            h('button', { id: 'unmount', type: 'button', onClick: () => setHookVisible(false) }, 'Unmount chip')
        ),
        h(
            'section',
            { id: 'chip-board' },
            [
                chip('label-only', { label: 'Action' }),
                chip('decorated', { label: 'Music', icon: 'sample-icon', pt: { icon: { 'data-part': 'symbol' }, label: { 'data-part': 'caption' } } }),
                chip('photo', { label: 'Mari', image: photo, imageAlt: 'Photo of Mari', icon: 'hidden-if-image', pt: { image: { 'data-part': 'photo' } } }),
                chip('broken', { label: 'Missing portrait', image: 'data:image/png;base64,NotAnImage=', imageAlt: 'Missing portrait alt', onImageError: (event) => window.chipImages.push(event.type) }),
                probe('dismiss-click', 'Click to remove'),
                probe('dismiss-tab', 'Enter to remove'),
                probe('dismiss-backspace', 'Backspace removes'),
                probe('dismiss-numpad', 'Numpad removes'),
                probe('dismiss-blocked', 'Keep me', {
                    onRemove: add('dismiss-blocked', false),
                    pt: { root: { 'data-local': 'merged' }, removeIcon: { 'aria-label': 'Keep chip', 'data-part': 'close' } },
                    ptOptions: { mergeSections: true, mergeProps: true }
                }),
                probe('dismiss-string', 'String close', { removeIcon: 'sample-remove' }),
                probe('dismiss-render', 'Function close', { removeIcon: customIcon('remove-render') }),
                probe('dismiss-element', 'JSX close', { removeIcon: h('span', { className: 'sample-remove', key: 'remove-element', 'data-static-icon': '' }) }),
                chip('default-remove', { label: 'Default', removable: true }),
                chip('photo-only', { image: photo, removable: true, onRemove: add('photo-only'), pt: { removeIcon: { 'aria-label': 'Remove photo' } } }),
                chip('icon-only', { icon: 'sample-icon', removable: true, onRemove: add('icon-only'), pt: { removeIcon: { 'aria-label': 'Remove symbol' } } }),
                chip('render-symbol', { label: 'Function icon', icon: customIcon('leading-render') }),
                chip('template-element', { template: h('strong', null, 'JSX template') }),
                chip('template-render', { label: 'From template', template: ({ label }) => h('span', null, h('img', { src: photo, alt: '', className: 'template-photo' }), label) }),
                chip('consumer', { label: 'Consumer style', unstyled: true, className: 'local-chip', style: { letterSpacing: '1px' }, pt: { root: { 'data-consumer': 'yes' } } }),
                chip('imperative', { ref, label: expanded ? 'Updated label' : 'Visible via ref', role: 'group', 'aria-label': 'Consumer-label', 'aria-labelledby': 'chip-aria-title', pt: { root: ({ state }) => ({ 'data-visible-state': String(state?.visible) }), hooks: lifecycle('ref') } }),
                h('span', { key: 'chip-aria-title', id: 'chip-aria-title' }, 'Consumer title'),
                hookVisible ? chip('lifecycle', { label: 'Mount/unmount', pt: { hooks: lifecycle('child') } }) : null
            ].map((item, index) => h('div', { className: 'chip-cell', key: index }, item))
        ),
        h('button', { id: 'after', type: 'button' }, 'After chips')
    );
}

const root = resolve(process.argv[2] ?? '');
const output = process.env.MANTLE_TEST_OUTPUT;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const archive = process.env.MANTLE_TEST_ARCHIVE_SHA256;
const browser = process.env.MANTLE_TEST_BROWSER;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output && screenshots && consumer && browser && existsSync(browser));
assert.match(basename(browser), /^chrome\.exe$/i);
assert.match(archive ?? '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_FIXED_SCHEME_ONCE, '1');
assert.ok(!process.env.MANTLE_TEST_BROWSER_ENGINE || process.env.MANTLE_TEST_BROWSER_ENGINE === 'chromium');

const load = createRequire(join(consumer, 'package.json'));
assert.match(load('react/package.json').version, /^19\./);

const all = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura'] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const frames = ['normal', 'hover', 'keyboard-focus', 'removed-and-updated'];
assert.equal(all.length, legacy ? 1 : 59);
assert.ok(themes.every((name) => all.includes(name)));
await mkdir(screenshots, { recursive: true });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const captures = {};
    const metrics = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const board = page.locator('#chip-board');
    const which = (id) => page.locator('#' + id);
    const close = (id) => which(id).locator('.p-chip-remove-icon');

    await which('label-only').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => window.chipImages.includes('error') && document.querySelector('#photo img').naturalWidth > 0);
    if (!legacy) {
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#label-only')).getPropertyValue('--mantle-chip-root-background').trim() !== '');
    }

    const canvas = await board.evaluate((area) => {
        const sample = getComputedStyle(document.querySelector('#label-only'));
        const token = (name) => sample.getPropertyValue(name).trim();
        const ground = token('--mantle-surface-ground') || token('--surface-ground') || 'white';
        const foreground = token('--mantle-text-color') || token('--text-color') || 'black';
        document.body.style.backgroundColor = ground;
        document.body.style.color = foreground;
        area.style.setProperty('--audit-surface', ground);
        area.style.setProperty('--audit-text', foreground);
        return { ground, foreground };
    });
    const capture = async (label) => {
        metrics[label] = await board.evaluate((area) => {
            const props = ['height', 'width', 'backgroundColor', 'color', 'borderRadius', 'outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'fontFamily', 'fontSize', 'cursor'];
            return Array.from(area.querySelectorAll('.chip-cell > div, .p-chip-remove-icon, .p-chip img, .p-chip-text'), (element) => {
                const paint = getComputedStyle(element);
                return [element.id, ...props.map((property) => paint[property])];
            });
        });
        const path = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');
        const png = await board.screenshot({ path, caret: 'hide' });
        captures[label] = { path, sha256: createHash('sha256').update(png).digest('hex') };
    };

    assert.equal(await which('label-only').getAttribute('aria-label'), 'Action');
    assert.equal(await close('label-only').count(), 0);
    assert.deepEqual(await which('decorated').locator('[data-part]').evaluateAll((nodes) => nodes.map((node) => [node.dataset.part, node.textContent])), [['symbol', ''], ['caption', 'Music']]);
    assert.equal(await which('photo').locator('img[data-part="photo"]').getAttribute('alt'), 'Photo of Mari');
    assert.equal(await which('photo').locator('.hidden-if-image').count(), 0);
    assert.equal(await which('photo-only').locator('img').getAttribute('alt'), 'chip');
    assert.equal(await which('broken').locator('img').getAttribute('alt'), 'Missing portrait alt');
    assert.equal(await which('render-symbol').locator('.p-chip-icon svg, svg.p-chip-icon').count(), 1);
    assert.equal(await which('template-element').getByText('JSX template').count(), 1);
    assert.equal(await which('template-render').getByText('From template').count(), 1);
    assert.equal(await which('template-render').locator('.p-chip-text').count(), 0);
    assert.equal(await which('consumer').getAttribute('data-consumer'), 'yes');
    assert.equal(await which('consumer').evaluate((node) => node.classList.contains('p-chip')), false);
    assert.equal(await which('consumer').evaluate((node) => getComputedStyle(node).letterSpacing), '1px');
    assert.equal(await page.getByRole('group', { name: 'Consumer title', exact: true }).count(), 1);
    assert.equal(await which('imperative').getAttribute('aria-label'), 'Consumer-label');
    assert.equal(await which('dismiss-blocked').getAttribute('data-global'), 'chip');
    assert.equal(await which('dismiss-blocked').getAttribute('data-local'), 'merged');
    assert.equal(await close('dismiss-blocked').getAttribute('data-part'), 'close');
    assert.equal(await which('dismiss-blocked').getByRole('button', { name: 'Keep chip' }).count(), 1);
    if (!(await which('default-remove').getByRole('button').count())) {
        findings.push('Default remove glyph is not exposed as a button');
    } else if (!(await which('default-remove').getByRole('button', { name: /.+/ }).count())) {
        findings.push('Default remove button has no accessible name');
    }
    if ((await which('imperative').getAttribute('data-visible-state')) !== 'true') {
        findings.push('Declared pass-through state.visible is absent');
    }
    await capture('normal');

    await close('dismiss-blocked').hover();
    assert.equal(await close('dismiss-blocked').evaluate((node) => node.matches(':hover') && getComputedStyle(node).cursor === 'pointer'), true);
    await capture('hover');

    await which('unmount').focus();
    await page.keyboard.press('Tab');
    assert.equal(await close('dismiss-click').evaluate((node) => document.activeElement === node && node.matches(':focus-visible')), true);
    await page.keyboard.press('Tab');
    assert.equal(await close('dismiss-tab').evaluate((node) => document.activeElement === node), true);
    await capture('keyboard-focus');
    if (captures.hover.sha256 === captures['keyboard-focus'].sha256) {
        findings.push('Keyboard focus on remove button adds no visual indicator');
    }

    await page.keyboard.press('Enter');
    await which('dismiss-tab').waitFor({ state: 'detached' });
    await close('dismiss-backspace').focus();
    await page.keyboard.press('Backspace');
    await which('dismiss-backspace').waitFor({ state: 'detached' });
    await close('dismiss-numpad').focus();
    await page.keyboard.press('NumpadEnter');
    await which('dismiss-numpad').waitFor({ state: 'detached' });
    await close('dismiss-click').click();
    await which('dismiss-click').waitFor({ state: 'detached' });

    await close('default-remove').click();
    await which('default-remove').waitFor({ state: 'detached' });

    await close('dismiss-blocked').click();
    await close('dismiss-blocked').focus();
    await page.keyboard.press('Enter');
    assert.equal(await which('dismiss-blocked').count(), 1);
    await close('dismiss-string').click();
    await which('dismiss-string').waitFor({ state: 'detached' });
    await close('dismiss-render').focus();
    await page.keyboard.press('Enter');
    await which('dismiss-render').waitFor({ state: 'detached' });

    await which('dismiss-element').locator('[data-static-icon]').click();
    if (await which('dismiss-element').count()) {
        findings.push('JSX removeIcon drops library click, keyboard and ARIA props');
    }
    await close('photo-only').click();
    await which('photo-only').waitFor({ state: 'detached' });
    await close('icon-only').click();
    await which('icon-only').waitFor({ state: 'detached' });

    const events = await page.evaluate(() => window.chipEvents);
    assert.deepEqual(events.filter(([name]) => name !== 'dismiss-element').map(([name]) => name), ['dismiss-tab', 'dismiss-backspace', 'dismiss-numpad', 'dismiss-click', 'dismiss-blocked', 'dismiss-blocked', 'dismiss-string', 'dismiss-render', 'photo-only', 'icon-only']);
    assert.deepEqual(events.slice(0, 4), [['dismiss-tab', 'Enter to remove', 'keydown', 'Enter'], ['dismiss-backspace', 'Backspace removes', 'keydown', 'Backspace'], ['dismiss-numpad', 'Numpad removes', 'keydown', 'NumpadEnter'], ['dismiss-click', 'Click to remove', 'click', null]]);
    assert.ok(events.find(([name]) => name === 'photo-only')[1].startsWith('data:image/svg+xml,'));
    assert.equal(events.at(-1)[1], 'sample-icon');

    await which('hide').click();
    await which('imperative').waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => window.chipRef), 'imperative');
    await which('restore').click();
    assert.equal(await page.evaluate(() => window.chipWasHidden), true);
    await which('imperative').waitFor();
    await which('update').click();
    assert.equal(await which('imperative').getByText('Updated label').count(), 1);
    await which('unmount').click();
    await which('lifecycle').waitFor({ state: 'detached' });
    await capture('removed-and-updated');
    const hooks = await page.evaluate(() => window.chipHooks);
    assert.ok(hooks.includes('ref:mount') && hooks.includes('child:mount'));
    for (const [hook, word] of [['ref:update', 'update'], ['child:unmount', 'unmount']]) {
        if (!hooks.includes(hook)) {
            findings.push('Declared per-instance lifecycle hook not called: ' + word);
        }
    }
    assert.deepEqual(errors, []);
    return { captures, metrics, findings, canvas, events };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'chip-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 860, height: 600 } }
});
assertPackedFrames(report, frames, ({ captures }) => captures);

const comparisons = report.filter(({ mode }) => mode === 'static').map((base) => {
    const paired = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
    assert.ok(paired);
    const differentFrames = frames.filter((frame) => base.captures[frame].sha256 !== paired.captures[frame].sha256);
    return {
        theme: base.theme,
        scheme: base.scheme,
        differentFrames,
        computedMatches: JSON.stringify(base.canvas) === JSON.stringify(paired.canvas) && JSON.stringify(base.metrics) === JSON.stringify(paired.metrics)
    };
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ finding, theme, mode, scheme })));
const summary = { archive, contexts: report.length, screenshots: report.length * frames.length, comparisons, findings };
await writeFile(output + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, different: comparisons.filter(({ differentFrames }) => differentFrames.length).length, findings: findings.length }));
