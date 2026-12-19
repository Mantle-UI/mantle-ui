/* Installed package BreadCrumb documented states, exact released replay. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { cloneElement, createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { BreadCrumb } from '@mantle-ui/react/breadcrumb';",
    'IMPORT_PRESET',
    'window.crumbHooks=[]; window.crumbCalls=[]; window.crumbRef=[];',
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,pt:{breadcrumb:{root:{'data-global':'crumb'}}}}},h(Fixture)));"
].join('\n');

function Fixture() {
    const [expanded, setExpanded] = useState(false);
    const [shown, setShown] = useState(true);
    const ref = useRef(null);
    const call =
        (name) =>
        ({ originalEvent, item }) => {
            window.crumbCalls.push([name, originalEvent.type, item.label ?? null]);
        };
    const hooks = (name) => ({
        useMountEffect() {
            window.crumbHooks.push(name + ':mount');
        },
        useUpdateEffect() {
            window.crumbHooks.push(name + ':update');
        },
        useUnmountEffect() {
            window.crumbHooks.push(name + ':unmount');
        }
    });
    const reverse = ({ iconProps }) => h('svg', { ...iconProps, height: 14, width: 14, viewBox: '0 0 14 14' }, h('path', { d: 'M2 7h10 M8 3l4 4-4 4', fill: 'none', stroke: 'currentColor' }));
    const linkTemplate = (item, options) => cloneElement(options.element, { 'data-template': item.label }, h('strong', null, '★ ' + item.label));
    const brokenDocExample = (item, options) => h('a', { className: options.className, 'data-doc-template': '' }, h('span', { className: item.icon }));
    const breadcrumb = (name, props = {}) => h(BreadCrumb, { id: name, key: name, 'aria-label': name, ...props });
    const folder = ['Enterprise accounts', 'Shared workspaces', 'Current inventories', 'Historical audit snapshots', 'Detail overview'];
    return h(
        'div',
        null,
        h(
            'style',
            null,
            'body{margin:0} #crumb-board{box-sizing:border-box;width:1030px;height:610px;padding:12px;background:var(--audit-surface);color:var(--audit-text);font:14px/1.3 Arial} #crumb-board section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;} #crumb-board article{overflow:hidden;padding-bottom:7px;min-width:0} #crumb-board h2{margin:0 0 4px;font:600 13px/1.2 Arial} button{box-sizing:border-box;height:28px;padding:4px 8px;color:#222;background:#fafafa;border:1px solid #777;color-scheme:light;font:14px Arial} .sample-home::before{content:"⌂";font-weight:700} .sample-icon::before{content:"◇"} .sample-icon-only::before{content:"★"} .sample-slash::before{content:"/";font-weight:bold} .home-dark-edge{border-bottom:1px solid currentColor} #local-crumb{padding:5px;border:1px solid #1471a5;background:#d9ebf6;color:#0b3145} #local-crumb ol{display:flex;list-style:none;padding:0;gap:8px;margin:0} #local-crumb a{color:inherit} #crumb-board nav.narrow{width:242px;} #crumb-board nav.narrow a{white-space:nowrap}'
        ),
        h('button', { id: 'tab-start', type: 'button' }, 'Before breadcrumbs'),
        h(
            'button',
            {
                id: 'update',
                type: 'button',
                onClick: () => {
                    window.crumbRef.push(ref.current?.getElement()?.id ?? null);
                    setExpanded(true);
                }
            },
            'Update breadcrumbs'
        ),
        h('button', { id: 'unmount', type: 'button', onClick: () => setShown(false) }, 'Unmount Breadcrumb sample'),
        h(
            'div',
            { id: 'crumb-board' },
            h(
                'section',
                null,
                [
                    [
                        'Primary',
                        breadcrumb('primary', {
                            'aria-labelledby': 'primary-heading',
                            ref,
                            home: { label: 'Home', url: '#home', icon: 'sample-home', className: 'home-dark-edge', style: { paddingInline: '2px' }, command: call('home') },
                            model: [
                                { label: 'Hidden left', visible: false },
                                { id: 'catalog-crumb', label: expanded ? 'Catalog updated' : 'Catalog', command: call('catalog'), className: 'catalog-row', style: { paddingInline: '1px' } },
                                { label: 'Locked', disabled: true, url: '#locked', command: call('disabled') },
                                { label: 'Forward', url: '#forward', command: call('forward') },
                                { label: 'Current', url: '/' },
                                { label: 'Hidden tail', visible: false }
                            ],
                            ptOptions: { mergeSections: true, mergeProps: true },
                            pt: {
                                root: { 'data-local': 'yes' },
                                menu: { 'data-part': 'menu' },
                                home: { 'data-part': 'home' },
                                menuitem: { 'data-part': 'item' },
                                action: { 'data-action': 'link' },
                                icon: { 'data-part': 'icon', 'aria-hidden': 'true' },
                                label: { 'data-part': 'label' },
                                separator: { 'data-part': 'separator' },
                                separatorIcon: { 'data-part': 'separator-icon' },
                                hooks: hooks('primary')
                            }
                        })
                    ],
                    [
                        'Custom renderer',
                        breadcrumb('custom', {
                            home: { label: 'Portal', icon: 'sample-home', url: '#portal', template: linkTemplate, command: call('portal') },
                            model: [
                                { label: 'Section', url: '#section', template: linkTemplate, command: call('section') },
                                { label: 'New tab', url: '#new-tab', target: '_blank' }
                            ],
                            separatorIcon: reverse
                        })
                    ],
                    ['No home / string separator', breadcrumb('no-home', { separatorIcon: 'sample-slash', model: [{ label: 'Docs' }, { label: 'Setup' }] })],
                    ['Only visible home', breadcrumb('home-alone', { home: { label: 'Locked home', disabled: true, url: '#locked-home', command: call('disabled-home') }, model: [{ label: 'Hidden only', visible: false }] })],
                    ['RTL default', breadcrumb('rtl', { dir: 'rtl', home: { label: 'الرئيسية', icon: 'sample-home' }, model: [{ label: 'الأقسام' }, { label: 'التفاصيل' }] })],
                    ['RTL custom', breadcrumb('rtl-custom', { dir: 'rtl', separatorIcon: reverse, model: [{ label: 'الأقسام' }, { label: 'التفاصيل' }] })],
                    ['Overflow LTR', breadcrumb('overflow-ltr', { className: 'narrow', model: folder.map((label) => ({ label })) })],
                    ['Overflow RTL', breadcrumb('overflow-rtl', { dir: 'rtl', className: 'narrow', model: folder.map((label) => ({ label })) })],
                    [
                        'Documented icon template',
                        breadcrumb('icon-template', {
                            model: [
                                { icon: 'sample-icon-only', template: brokenDocExample },
                                { icon: 'sample-icon-only', template: brokenDocExample }
                            ]
                        })
                    ],
                    [
                        'Consumer unstyled with JSX separator',
                        breadcrumb('local-crumb', {
                            unstyled: true,
                            separatorIcon: h('span', { className: 'sample-slash', 'aria-hidden': 'true' }),
                            home: { label: 'Start', icon: 'sample-home', visible: false },
                            model: [{ label: 'One' }, { label: 'Two' }]
                        })
                    ],
                    ['No items', breadcrumb('empty')],
                    ['Lifecycle', shown ? breadcrumb('lifecycle', { model: [{ label: 'Lifecycle' }], pt: { hooks: hooks('child') } }) : null]
                ].map(([label, node], index) => h('article', { key: label }, h('h2', { id: index === 0 ? 'primary-heading' : undefined }, label), node))
            )
        )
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
assert.equal(load('react/package.json').version, '19.3.1');

const all = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura'] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const frames = legacy ? ['normal', 'hover', 'keyboard-focus'] : ['normal', 'hover', 'keyboard-focus', 'scrolled', 'updated', 'forced-colors'];
assert.equal(all.length, legacy ? 1 : 59);
assert.ok(themes.every((name) => all.includes(name)));
await mkdir(screenshots, { recursive: true });

async function readPaint(board) {
    return board.evaluate((area) => {
        const cc = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const read = (color) => {
            cc.clearRect(0, 0, 1, 1);
            cc.fillStyle = 'transparent';
            cc.fillStyle = color;
            cc.fillRect(0, 0, 1, 1);
            return Array.from(cc.getImageData(0, 0, 1, 1).data);
        };
        const composite = (fg, bg) => fg.slice(0, 3).map((value, i) => (value * fg[3] + bg[i] * (255 - fg[3])) / 255);
        const luminance = (rgb) =>
            rgb.reduce((sum, value, i) => {
                const x = value / 255;
                return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
            }, 0);
        const ground = read(getComputedStyle(area).backgroundColor);
        const props = [
            'height',
            'width',
            'backgroundColor',
            'color',
            'borderTopWidth',
            'borderTopColor',
            'borderRadius',
            'outlineStyle',
            'outlineWidth',
            'outlineColor',
            'outlineOffset',
            'boxShadow',
            'fontFamily',
            'fontSize',
            'direction',
            'transform',
            'overflowX'
        ];
        return Array.from(area.querySelectorAll('nav, #primary a, #rtl svg, #rtl-custom svg'), (node) => {
            const style = getComputedStyle(node);
            const nav = node.closest('nav');
            const navFill = composite(read(getComputedStyle(nav).backgroundColor), ground);
            const label = node.querySelector('[data-part=label]');
            const labelPaint = label ? getComputedStyle(label) : null;
            const actionFill = node === nav ? navFill : composite(read(style.backgroundColor), navFill);
            const background = labelPaint ? composite(read(labelPaint.backgroundColor), actionFill) : actionFill;
            const ink = (labelPaint ?? style).color;
            const ratio = [luminance(background), luminance(composite(read(ink), background))].sort((a, b) => b - a);
            return {
                name: node.id || node.textContent || node.getAttribute('class'),
                paint: Object.fromEntries(props.map((p) => [p, style[p]])),
                actualInk: ink,
                actualFill: background,
                contrast: Number(((ratio[0] + 0.05) / (ratio[1] + 0.05)).toFixed(3)),
                inner: node.scrollWidth,
                scroll: node.scrollLeft
            };
        });
    });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const captures = {};
    const metrics = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const board = page.locator('#crumb-board');
    const which = (id) => page.locator('#' + id);
    const primary = which('primary');
    const link = (name) => primary.getByRole('link', { name, exact: true });
    const separator = (p) => p.locator('.p-menuitem-separator');
    await primary.waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (!legacy) {
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#primary')).getPropertyValue('--mantle-breadcrumb-root-background').trim() !== '');
    }

    const canvas = await board.evaluate((area) => {
        const sample = getComputedStyle(document.querySelector('#primary'));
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
        metrics[label] = await readPaint(board);
        const path = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');
        const png = await board.screenshot({ path, caret: 'hide' });
        captures[label] = { path, sha256: createHash('sha256').update(png).digest('hex') };
    };

    assert.equal(await page.getByRole('navigation', { name: 'Primary', exact: true }).count(), 1);
    assert.equal(await primary.locator('ol[data-part=menu]').count(), 1);
    assert.deepEqual(await primary.getByRole('link').allTextContents(), ['Home', 'Catalog', 'Locked', 'Forward', 'Current']);
    assert.equal(await primary.locator('li[data-part=home] .sample-home[data-part=icon]').count(), 1);
    assert.equal(await primary.locator('li[data-part=item]#catalog-crumb.catalog-row').count(), 1);
    assert.equal(await primary.locator('a[data-action=link]').count(), 5);
    assert.equal(await primary.getAttribute('data-global'), 'crumb');
    assert.equal(await primary.getAttribute('data-local'), 'yes');
    if (!legacy) {
        assert.equal(await primary.locator('li[data-part=separator]').count(), 4);
        assert.equal(await primary.locator('li[data-part=separator] > svg[data-part=separator-icon][aria-hidden=true]').count(), 4);
        assert.equal(await separator(which('home-alone')).count(), 0);
        assert.equal(
            await which('home-alone')
                .locator('a')
                .evaluate((node) => node.tabIndex),
            -1
        );
        assert.equal(
            await which('rtl')
                .locator('.p-breadcrumb-chevron-default')
                .first()
                .evaluate((node) => getComputedStyle(node).transform),
            'matrix(-1, 0, 0, 1, 0, 0)'
        );
    }
    assert.equal(
        await which('rtl-custom')
            .locator('svg')
            .first()
            .evaluate((node) => getComputedStyle(node).transform),
        'none'
    );
    assert.equal(await separator(which('empty')).count(), 0);
    assert.equal(await which('empty').locator('li').count(), 0);
    assert.equal(await which('local-crumb').locator('a').count(), 2);
    assert.equal(await which('local-crumb').evaluate((node) => node.classList.contains('p-breadcrumb')), false);
    assert.equal(await which('no-home').locator('.sample-slash').count(), 1);
    assert.equal(await which('custom').locator('svg[aria-hidden=true]').count(), 2);
    assert.equal(await which('custom').getByRole('link', { name: 'New tab' }).getAttribute('target'), '_blank');
    assert.equal(await link('Current').getAttribute('aria-current'), 'page');
    assert.equal(await link('Current').getAttribute('href'), '/');
    assert.equal(await link('Locked').getAttribute('aria-disabled'), 'true');
    assert.equal(await link('Locked').evaluate((node) => node.tabIndex), -1);

    if (await primary.getByRole('separator').count()) {
        findings.push({ kind: 'separator-announced-despite-aria-hidden-documentation' });
    }
    if ((await which('icon-template').getByRole('link').count()) === 0) {
        findings.push({ kind: 'documented-icon-template-has-no-focusable-named-links' });
    }
    await capture('normal');

    await link('Home').hover();
    assert.equal(await link('Home').evaluate((node) => node.matches(':hover')), true);
    await capture('hover');

    await which('unmount').focus();
    await page.keyboard.press('Tab');
    assert.equal(await link('Home').evaluate((node) => document.activeElement === node && node.matches(':focus-visible')), true);
    await capture('keyboard-focus');
    if (captures.hover.sha256 === captures['keyboard-focus'].sha256) {
        findings.push({ kind: 'focused-link-has-no-visible-indicator' });
    }
    for (const read of metrics.normal) {
        if (['Home', 'Catalog', 'Forward', 'Current'].includes(read.name) && read.contrast < 4.5) {
            findings.push({ kind: 'text-contrast-below-4.5', name: read.name, ratio: read.contrast });
        }
    }
    if (legacy) {
        await which('update').click();
        await which('unmount').click();
        await which('lifecycle').waitFor({ state: 'detached' });
        const hooks = await page.evaluate(() => window.crumbHooks);
        for (const [hook, word] of [
            ['primary:update', 'update'],
            ['child:unmount', 'unmount']
        ]) {
            if (!hooks.includes(hook)) {
                findings.push({ kind: 'documented-pt-lifecycle-hook-not-called', hook: word });
            }
        }
        return { captures, metrics, findings, canvas };
    }

    await page.keyboard.press('Enter');
    await page.waitForURL(/#home$/);
    await page.keyboard.press('Tab');
    assert.equal(await link('Catalog').evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('Enter');
    await page.waitForURL(/#home$/);
    await page.keyboard.press('Tab');
    assert.equal(await link('Forward').evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('Enter');
    await page.waitForURL(/#forward$/);
    await page.keyboard.press('Tab');
    assert.equal(await link('Current').evaluate((node) => node === document.activeElement), true);
    await link('Locked').evaluate((node) => node.click());
    await which('home-alone')
        .locator('a')
        .evaluate((node) => node.click());
    await page.waitForURL(/#forward$/);
    await which('custom').getByRole('link', { name: '★ Portal' }).click();
    await page.waitForURL(/#portal$/);
    await which('custom').getByRole('link', { name: '★ Section' }).press('Enter');
    await page.waitForURL(/#section$/);
    assert.deepEqual(await page.evaluate(() => window.crumbCalls), [
        ['home', 'click', 'Home'],
        ['catalog', 'click', 'Catalog'],
        ['forward', 'click', 'Forward'],
        ['portal', 'click', 'Portal'],
        ['section', 'click', 'Section']
    ]);

    for (const dir of ['ltr', 'rtl']) {
        const scroll = which('overflow-' + dir);
        const start = () => scroll.evaluate((node) => node.scrollLeft);
        await scroll.locator('a').first().focus();
        assert.equal(await start(), 0);
        assert.ok(await scroll.evaluate((node) => node.scrollWidth > node.clientWidth));
        await scroll.locator('a').last().focus();
        const position = await start();
        assert.ok(dir === 'ltr' ? position > 0 : position < 0);
        assert.equal(
            await scroll
                .locator('a')
                .last()
                .evaluate((node) => {
                    const child = node.getBoundingClientRect();
                    const parent = node.closest('nav').getBoundingClientRect();
                    return child.left >= parent.left - 1 && child.right <= parent.right + 1;
                }),
            true
        );
    }
    await capture('scrolled');

    await which('update').click();
    assert.equal(await page.evaluate(() => window.crumbRef.at(-1)), 'primary');
    assert.equal(await primary.getByRole('link', { name: 'Catalog updated', exact: true }).count(), 1);
    await which('unmount').click();
    await which('lifecycle').waitFor({ state: 'detached' });
    await capture('updated');

    await page.emulateMedia({ forcedColors: 'active' });
    await which('unmount').focus();
    await page.keyboard.press('Tab');
    assert.equal(await link('Home').evaluate((node) => document.activeElement === node && node.matches(':focus-visible')), true);
    const forcedFocus = await link('Home').evaluate((node) => {
        const paint = getComputedStyle(node);
        return { style: paint.outlineStyle, width: paint.outlineWidth, offset: paint.outlineOffset, color: paint.outlineColor, shadow: paint.boxShadow };
    });
    if (forcedFocus.style !== 'solid' || forcedFocus.width !== '2px' || forcedFocus.offset !== '-2px') {
        findings.push({ kind: 'forced-colors-custom-focus-rule-does-not-win', ...forcedFocus });
    }
    await capture('forced-colors');

    const hooks = await page.evaluate(() => window.crumbHooks);
    assert.ok(hooks.includes('primary:mount') && hooks.includes('child:mount'));
    for (const [hook, word] of [
        ['primary:update', 'update'],
        ['child:unmount', 'unmount']
    ]) {
        if (!hooks.includes(hook)) {
            findings.push({ kind: 'documented-pt-lifecycle-hook-not-called', hook: word });
        }
    }
    assert.deepEqual(errors, []);
    return { captures, metrics, findings, canvas };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'breadcrumb-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 1050, height: 740 } }
});
assertPackedFrames(report, frames, ({ captures }) => captures);

const comparisons = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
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
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ ...finding, theme, mode, scheme })));
const summary = { archive, contexts: report.length, screenshots: report.length * frames.length, comparisons, findings };
await writeFile(output + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, different: comparisons.filter(({ differentFrames }) => differentFrames.length).length, findings: findings.length }));
