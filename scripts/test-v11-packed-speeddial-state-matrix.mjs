/* All documented SpeedDial layouts and accessible journeys against an immutable installed package. */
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

const layouts = [
    ...['up', 'down', 'left', 'right'].flatMap((direction) => [
        ['linear', direction],
        ['semi-circle', direction]
    ]),
    ...['up-left', 'up-right', 'down-left', 'down-right'].map((direction) => ['quarter-circle', direction]),
    ['circle', 'up']
];

function App() {
    const [layoutsOpen, setLayoutsOpen] = useState(false);
    const [open, setOpen] = useState(false);
    const recordRef = useRef(null);
    window.dialRef = recordRef;
    window.dialLog ??= [];
    const record = (event) => window.dialLog.push(event);
    const glyph = (name, d) => h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'data-glyph': name }, h('path', { d, fill: 'currentColor' }));
    const itemIcon = glyph('action', 'M2 7h12v2H2z');
    const showIcon = glyph('show', 'M2 7h12v2H2z M7 2h2v12H7z');
    const hideIcon = glyph('hide', 'M2 2l12 12 1-1L3 1z M14 2L2 14l-1-1L13 1z');
    const shapeItems = ['One', 'Two', 'Three', 'Four'].map((label) => ({ label, icon: itemIcon }));
    const menu = [
        { label: 'First', icon: itemIcon, command: () => record('first') },
        { label: 'Disabled action', icon: itemIcon, disabled: true, command: () => record('blocked') },
        { label: 'Last', icon: itemIcon, command: () => record('last'), template: (_item, options) => cloneElement(options.element, { 'data-authored-action': 'yes' }) }
    ];
    const styles = h(
        'style',
        null,
        'body{margin:0} #board{padding:10px;font:14px Arial;} #grid{display:grid;grid-template-columns:repeat(4,240px);gap:8px;margin-top:8px;}' +
            '#grid section,.samples>section{position:relative;width:240px;height:228px;box-sizing:border-box;border:1px solid currentColor;border-radius:4px;}' +
            '#board h2{margin:6px;font-size:13px;} .samples{display:flex;gap:8px;margin:6px 0;}' +
            '#journey-specimen [data-authored-action]{border-radius:8px;} #board button[data-command]{font:14px Arial;}'
    );
    const place = (type, direction) => {
        if (type === 'circle' || type === 'semi-circle') {
            return { left: 87, top: 84 };
        }
        if (type === 'quarter-circle') {
            return { ...(direction.endsWith('left') ? { right: 33 } : { left: 33 }), ...(direction.startsWith('up') ? { bottom: 38 } : { top: 36 }) };
        }
        if (direction === 'up') {
            return { left: 88, bottom: 13 };
        }
        if (direction === 'down') {
            return { left: 88, top: 30 };
        }
        if (direction === 'left') {
            return { right: 20, top: 86 };
        }
        return { left: 20, top: 86 };
    };
    const profile = (id, title, content) => h('section', { id: id + '-specimen', key: id }, h('h2', { id: id + '-label' }, title), content);
    return h(
        'div',
        null,
        styles,
        h(Card, { id: 'surface', style: { position: 'absolute', width: '0px', height: '0px', visibility: 'hidden', overflow: 'hidden' } }),
        h(
            'div',
            { id: 'board' },
            h('button', { id: 'outside', type: 'button', 'data-command': 'yes' }, 'Outside'),
            h('button', { id: 'layout-toggle', type: 'button', 'data-command': 'yes', onClick: () => setLayoutsOpen((current) => !current) }, 'Toggle thirteen layouts'),
            h(
                'div',
                { className: 'samples' },
                profile(
                    'journey',
                    'Controlled, mask, tooltip and keyboard',
                    h(SpeedDial, {
                        id: 'journey',
                        ref: recordRef,
                        'aria-label': 'Actions',
                        model: menu,
                        direction: 'right',
                        visible: open,
                        onVisibleChange: (next) => {
                            record('visible:' + next);
                            setOpen(next);
                        },
                        onShow: () => record('onShow'),
                        onHide: () => record('onHide'),
                        mask: true,
                        maskClassName: 'custom-mask',
                        maskStyle: { backgroundColor: 'rgba(33,50,80,0.42)' },
                        style: { left: 11, top: 99 },
                        buttonClassName: 'p-button-danger',
                        showIcon,
                        hideIcon,
                        transitionDelay: 30,
                        pt: { root: { 'data-part-root': 'yes' }, mask: { 'data-part-mask': 'yes' }, menu: { 'data-part-menu': 'yes' }, menuitem: { 'data-part-menuitem': 'yes' }, action: { 'data-part-action': 'yes' } }
                    })
                ),
                profile('disabled', 'Disabled trigger', h(SpeedDial, { id: 'disabled', 'aria-label': 'Disabled dial', model: menu, disabled: true, onShow: () => record('disabled-show'), style: { left: 85, top: 100 } })),
                profile(
                    'held',
                    'Outside click opt out',
                    h(SpeedDial, {
                        id: 'held',
                        'aria-label': 'Persistent dial',
                        model: menu,
                        hideOnClickOutside: false,
                        direction: 'down',
                        style: { left: 85, top: 38 },
                        buttonTemplate: (options) => cloneElement(options.element, { 'data-authored-trigger': 'yes' })
                    })
                )
            ),
            h(
                'div',
                { id: 'grid' },
                layouts.map(([type, direction]) => {
                    const id = type + '-' + direction;
                    return profile(
                        id,
                        type + ' / ' + direction,
                        h(SpeedDial, {
                            id,
                            'aria-label': id,
                            model: type === 'linear' ? shapeItems.slice(0, 3) : shapeItems,
                            type,
                            direction,
                            radius: 66,
                            visible: layoutsOpen,
                            onVisibleChange: () => {},
                            hideOnClickOutside: false,
                            style: place(type, direction),
                            transitionDelay: 30
                        })
                    );
                })
            ),
            h(Tooltip, { target: '#journey [data-pr-tooltip]', position: 'left', showDelay: 0, hideDelay: 0 }),
            h(Tooltip, { target: '#held [data-pr-tooltip]', showDelay: 0, hideDelay: 0 })
        )
    );
}

const fixture = [
    "import { createElement as h, cloneElement, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { SpeedDial } from '@mantle-ui/react/speeddial';",
    "import { Tooltip } from '@mantle-ui/react/tooltip';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    'const layouts=' + JSON.stringify(layouts) + ';',
    App.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));"
].join('\n');

const phases = ['all-closed', 'all-layouts-open', 'closed-again', 'mask-open', 'tooltip', 'tooltip-default', 'keyboard-active', 'command-closed', 'disabled-and-persistent'];
await mkdir(screenshots, { recursive: true });
const manifest = legacy ? [process.env.MANTLE_TEST_LEGACY_THEME] : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map((row) => row.name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? manifest;

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const frames = {};
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const board = page.locator('#board');
    await board.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('surface')).backgroundColor !== 'rgba(0, 0, 0, 0)');
    await board.evaluate((node) => {
        const palette = getComputedStyle(document.getElementById('surface'));
        node.style.backgroundColor = palette.backgroundColor;
        node.style.color = palette.color;
        document.body.style.backgroundColor = palette.backgroundColor;
    });
    const button = (id) => page.locator('#' + id + ' button').first();
    const list = (id) => page.locator('#' + id + ' ul[role="menu"]');
    const action = (id, label) => page.locator('#' + id + ' a[aria-label=' + JSON.stringify(label) + ']');
    const events = () => page.evaluate(() => window.dialLog);
    const expansion = async (id) => (await button(id).getAttribute('aria-expanded')) === 'true';
    const raf = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const capture = async (phase) => {
        const file = join(screenshots, [theme, scheme, mode, phase].join('-') + '.png');
        const image = await (phase.startsWith('tooltip') ? page : board).screenshot({ path: file, animations: 'disabled' });
        frames[phase] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const paint = (id) =>
        page.locator('#' + id).evaluate((node) => {
            const trigger = node.querySelector('button');
            const menu = node.querySelector('ul');
            const center = (el) => {
                const box = el.getBoundingClientRect();
                return [box.x + box.width / 2, box.y + box.height / 2];
            };
            const round = (value) => Number(value.toFixed(2));
            const a = center(trigger);
            const appearance = (el) => {
                const style = getComputedStyle(el);
                const rect = el.getBoundingClientRect();
                return {
                    shape: [round(rect.width), round(rect.height), style.borderRadius],
                    paint: [style.backgroundColor, style.color, style.borderColor, style.opacity],
                    ring: [style.outlineStyle, style.outlineStyle === 'none' ? null : style.outlineColor, style.boxShadow]
                };
            };
            return {
                trigger: appearance(trigger),
                menuHidden: getComputedStyle(menu).visibility,
                action: [...menu.querySelectorAll('li')].map((item) => {
                    const link = item.querySelector('a');
                    const t = center(link);
                    return { point: [round(t[0] - a[0]), round(t[1] - a[1])], delay: item.style.transitionDelay, ...appearance(link) };
                })
            };
        });
    const setLayouts = () => page.locator('#layout-toggle').click();
    assert.equal(await expansion('journey'), false);
    assert.equal(await action('journey', 'First').evaluate((node) => getComputedStyle(node.closest('li')).pointerEvents), 'none');
    assert.equal(await button('journey').getAttribute('aria-haspopup'), 'true');
    assert.equal(await page.locator('#journey-specimen [data-part-mask=yes]').count(), 1);
    assert.equal(await list('journey').getAttribute('data-part-menu'), 'yes');
    assert.equal(await button('journey').locator('[data-glyph=show]').count(), 1);
    assert.equal(await page.evaluate(() => window.dialRef.current.getElement() === document.querySelector('#journey')), true);
    observations.closed = await paint('journey');
    await capture('all-closed');
    await setLayouts();
    await raf();
    const byLayout = [];
    for (const [type, direction] of layouts) {
        const id = type + '-' + direction;
        assert.equal(await expansion(id), true);
        const value = await paint(id);
        assert.equal(value.action.length, type === 'linear' ? 3 : 4);
        const departures = [];
        for (const [index, entry] of value.action.entries()) {
            assert.ok(Math.abs((entry.delay.endsWith('ms') ? Number.parseFloat(entry.delay) : Number.parseFloat(entry.delay) * 1000) - index * 30) < 0.2);
            let pass = true;
            if (type === 'linear') {
                const [x, y] = entry.point;
                const vertical = direction === 'up' || direction === 'down';
                const signed = (vertical ? y : x) * (direction === 'up' || direction === 'left' ? -1 : 1);
                pass = signed >= 27 && Math.abs(vertical ? x : y) < 2;
            } else {
                const [x, y] = entry.point;
                pass = Math.abs(Math.hypot(x, y) - 66) < 1.5;
                if (type !== 'circle') {
                    if (direction.includes('left')) {
                        pass &&= x < 2;
                    }
                    if (direction.includes('right')) {
                        pass &&= x > -2;
                    }
                    if (direction.startsWith('up')) {
                        pass &&= y < 2;
                    }
                    if (direction.startsWith('down')) {
                        pass &&= y > -2;
                    }
                }
            }
            if (!pass) {
                departures.push(entry.point);
            }
        }
        if (departures.length) {
            findings.push({ kind: 'layout-geometry', id, departures });
        }
        byLayout.push({ id, ...value });
    }
    observations.byLayout = byLayout;
    await capture('all-layouts-open');
    await setLayouts();
    assert.equal(await expansion('circle-up'), false);
    await capture('closed-again');

    const journey = button('journey');
    const mask = page.locator('#journey-specimen [data-part-mask=yes]');
    assert.equal(await journey.isEnabled(), true);
    await journey.press('Enter');
    assert.equal(await expansion('journey'), true);
    assert.equal(await journey.locator('[data-glyph=hide]').count(), 1);
    const control = await journey.getAttribute('aria-controls');
    const listId = await list('journey').getAttribute('id');
    if (!control || listId !== control) {
        findings.push({ kind: 'menu-aria-controls-target', control, listId });
    }
    await mask.waitFor({ state: 'visible' });
    assert.equal(await mask.evaluate((node) => getComputedStyle(node).backgroundColor), 'rgba(33, 50, 80, 0.42)');
    await capture('mask-open');
    await action('journey', 'First').hover();
    const tooltip = page.getByRole('tooltip').filter({ hasText: 'First' });
    await tooltip.waitFor({ state: 'visible' });
    const leftTooltipPlacement = await tooltip.evaluate((node) => {
        const a = node.getBoundingClientRect();
        const b = document.querySelector('#journey a[aria-label="First"]').getBoundingClientRect();
        return { distance: b.left - a.right, tooltipLeft: a.left, tooltipRight: a.right, anchorLeft: b.left, anchorRight: b.right, classes: node.className };
    });
    if (leftTooltipPlacement.distance < -2) {
        findings.push({ kind: 'tooltip-left-geometry', ...leftTooltipPlacement });
    }
    await capture('tooltip');
    await page.mouse.move(2, 2);
    await tooltip.waitFor({ state: 'hidden' });
    await page.locator('#outside').click();
    assert.equal(await expansion('journey'), false);

    const active = async () => {
        const id = await list('journey').getAttribute('aria-activedescendant');
        if (!id) {
            return null;
        }
        return page.evaluate((id) => document.getElementById(id)?.querySelector('a')?.getAttribute('aria-label') ?? null, id);
    };
    await journey.press('ArrowDown');
    assert.equal(await expansion('journey'), true);
    assert.equal(await active(), 'First');
    await page.keyboard.press('End');
    assert.equal(await active(), 'Last');
    await page.keyboard.press('Home');
    assert.equal(await active(), 'First');
    await page.keyboard.press('ArrowRight');
    assert.equal(await active(), 'Last');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await active(), 'First');
    observations.focusedAction = await paint('journey');
    observations.open = await action('journey', 'First').evaluate((node) => {
        const css = getComputedStyle(node);
        return { foreground: css.color, background: css.backgroundColor, radius: css.borderRadius };
    });
    await capture('keyboard-active');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    assert.equal(await expansion('journey'), false);
    assert.equal(await journey.evaluate((node) => node === document.activeElement), true);
    assert.equal((await events()).filter((x) => x === 'last').length, 1);
    await capture('command-closed');
    await journey.press('ArrowUp');
    assert.equal(await expansion('journey'), true);
    assert.equal(await active(), 'Last');
    await page.keyboard.press('Escape');
    assert.equal(await expansion('journey'), false);
    assert.equal(await journey.evaluate((node) => node === document.activeElement), true);
    await journey.press('Space');
    assert.equal(await expansion('journey'), true);
    await journey.press('Space');
    assert.equal(await expansion('journey'), false);

    assert.equal(await button('disabled').isDisabled(), true);
    const disabledBox = await button('disabled').boundingBox();
    assert.ok(disabledBox);
    await page.mouse.click(disabledBox.x + disabledBox.width / 2, disabledBox.y + disabledBox.height / 2);
    assert.equal(await expansion('disabled'), false);
    assert.ok(!(await events()).includes('disabled-show'));
    assert.equal(await button('held').getAttribute('data-authored-trigger'), 'yes');
    await button('held').click();
    await page.locator('#outside').click();
    assert.equal(await expansion('held'), true);
    await capture('disabled-and-persistent');
    await action('held', 'First').hover();
    const defaultTooltip = page.getByRole('tooltip').filter({ hasText: 'First' });
    await defaultTooltip.waitFor({ state: 'visible' });
    const rightTooltipPlacement = await defaultTooltip.evaluate((node) => {
        const a = node.getBoundingClientRect();
        const b = document.querySelector('#held a[aria-label="First"]').getBoundingClientRect();
        return { distance: a.left - b.right, tooltipLeft: a.left, tooltipRight: a.right, anchorLeft: b.left, anchorRight: b.right, classes: node.className };
    });
    if (rightTooltipPlacement.distance < -2) {
        findings.push({ kind: 'tooltip-right-geometry', ...rightTooltipPlacement });
    }
    await capture('tooltip-default');
    await page.mouse.move(2, 2);
    await defaultTooltip.waitFor({ state: 'hidden' });
    const blocked = await action('held', 'Disabled action').boundingBox();
    assert.ok(blocked);
    await page.mouse.click(blocked.x + blocked.width / 2, blocked.y + blocked.height / 2);
    assert.ok(!(await events()).includes('blocked'));
    await button('held').press('Escape');
    assert.equal(await expansion('held'), false);
    assert.deepEqual(errors, []);
    return { observations, frames, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'speeddial-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { viewport: { width: 1030, height: 1250 }, deviceScaleFactor: 1 }
});
assertPackedFrames(report, phases, ({ frames }) => frames);
const paired = report
    .filter((row) => row.mode === 'static')
    .map(({ theme, scheme, frames, observations }) => {
        const runtime = report.find((row) => row.mode === 'runtime' && row.theme === theme && row.scheme === scheme);
        assert.ok(runtime);
        return { theme, scheme, computedMatches: JSON.stringify(observations) === JSON.stringify(runtime.observations), differentFrames: phases.filter((phase) => frames[phase].sha256 !== runtime.frames[phase].sha256) };
    });
await writeFile(
    output + '.summary.json',
    JSON.stringify({ archive, contexts: report.length, screenshots: report.length * phases.length, comparisons: paired, findings: report.flatMap((row) => row.findings.map((finding) => [row.theme, row.scheme, row.mode, finding])) }, null, 2)
);
