/* Documented Tooltip lifecycle and paint, against an immutable locally installed package. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
assert.ok(output && screenshots && consumer);
assert.match(process.env.MANTLE_TEST_BROWSER, /Google[\\/]Chrome[\\/]Application[\\/]chrome\.exe$/i);
assert.match(archive, /^[a-f0-9]{64}$/i);
assert.equal(createRequire(join(consumer, 'package.json'))('react/package.json').version, '19.3.1');

function App() {
    const [dynamic, setDynamic] = useState('Dynamic start');
    const [live, setLive] = useState(true);
    const [late, setLate] = useState(false);
    const primary = useRef(null);
    const pointer = useRef(null);
    const manual = useRef(null);
    const lateControl = useRef(null);
    const log = useRef([]);
    window.tooltipLog = log.current;
    window.testManual = (intent) => manual.current[intent]({ type: 'click', currentTarget: document.getElementById('manual-target'), pageX: 390, pageY: 120 });
    window.tooltipHandles = () => ({ target: primary.current.getTarget()?.id ?? null, id: primary.current.getElement()?.id ?? null });
    window.bindLate = () => lateControl.current.updateTargetEvents();
    const events = (event) => log.current.push([event.target?.id, event.originalEvent?.type]);
    const button = (id, label, left, top, attrs = {}) => h('button', { id, type: 'button', style: { position: 'absolute', left, top }, ...attrs }, label);
    const target = (id, label, left, top, attrs = {}) => button(id, label, left, top, { 'data-pr-tooltip': label, ...attrs });
    const markerPt = { root: { 'data-test-tooltip': 'primary' }, text: { 'data-test-tip-content': '1' }, arrow: { 'data-test-tip-arrow': '1' } };
    return h(
        'div',
        null,
        h(Card, { id: 'canvas-probe', style: { position: 'absolute', height: 0, width: 0, visibility: 'hidden', overflow: 'hidden' } }),
        h(
            'div',
            { id: 'board', style: { position: 'relative', width: '100vw', height: '100vh', background: 'Canvas', color: 'CanvasText', font: '14px Arial' } },
            h(
                'style',
                null,
                'html,body{margin:0;} #board button{font:14px Arial;padding:4px 8px;white-space:nowrap} #portal-owner{position:static} .test-disabled-wrapper{display:inline-block} #board button:focus-visible{outline:2px solid currentColor}'
            ),
            button('park', 'Park cursor / focus', 15, 345),
            button('top-left-edge', 'Left edge', 2, 45, { 'data-pr-tooltip': 'Left edge fallback', 'data-pr-position': 'left', className: 'tip-target' }),
            button('top-edge', 'Top edge', 280, 4, { 'data-pr-tooltip': 'Top edge fallback', 'data-pr-position': 'top', className: 'tip-target' }),
            button('right-edge', 'R', 795, 55, { 'data-pr-tooltip': 'Right edge fallback', 'data-pr-position': 'right', className: 'tip-target' }),
            button('bottom-edge', 'Bottom edge', 525, 423, { 'data-pr-tooltip': 'Bottom edge fallback', 'data-pr-position': 'bottom', className: 'tip-target' }),
            target('left-target', 'Left', 155, 100, { 'data-pr-position': 'left', className: 'tip-target' }),
            target('right-target', 'Default right', 155, 143, { className: 'tip-target' }),
            target('top-target', 'Top', 165, 195, { 'data-pr-position': 'top', className: 'tip-target' }),
            target('bottom-target', 'Bottom', 165, 252, { 'data-pr-position': 'bottom', className: 'tip-target' }),
            target('focus-target', 'Keyboard focus', 330, 66, { 'data-pr-event': 'focus', 'data-pr-position': 'top', className: 'tip-target' }),
            target('both-target', 'Both events', 330, 112, { 'data-pr-event': 'both', className: 'tip-target', 'data-pr-classname': 'both-authored' }),
            target('click-target', 'Click show', 330, 158, { 'data-pr-showevent': 'click', 'data-pr-hideevent': 'dblclick', className: 'tip-target' }),
            target('pointer-target', 'Track mouse', 324, 209),
            target('manual-target', 'Manual ref', 327, 262),
            h('span', { id: 'disabled-wrap', style: { position: 'absolute', left: 325, top: 312 } }, h('button', { disabled: true, type: 'button' }, 'Disabled wrapper')),
            target('blocked-native', 'Blocked native', 529, 57, { disabled: true }),
            target('blocked-option', 'Blocked option', 527, 102, { 'data-pr-disabled': 'true', className: 'tip-target' }),
            target('delay-target', 'Show and hide delay', 526, 150),
            button('dynamic-target', 'Reactive content', 525, 195),
            button('dynamic-changer', 'Change content', 525, 241, { onMouseDown: (event) => event.preventDefault(), onClick: () => setDynamic('Changed dynamic content') }),
            button('late-toggle', 'Mount late owner', 526, 285, { onClick: () => setLate(true) }),
            late && target('late-target', 'Late registered', 526, 325),
            button('unmount-toggle', 'Remove tooltip', 525, 367, { onClick: () => setLive(false) }),
            h(
                'div',
                { id: 'scroll-owner', style: { position: 'absolute', left: 704, top: 220, width: 109, height: 118, overflow: 'auto', border: '1px solid CanvasText' } },
                h('div', { style: { position: 'relative', height: 330 } }, target('scroll-target', 'Scroll me', 8, 20))
            ),
            button('sticky-target', 'Hoverable popup', 65, 295),
            h('div', { style: { position: 'absolute', left: 664, top: 85 } }, h(Button, { id: 'doc-disabled', label: 'Built-in disabled', disabled: true, tooltip: 'Built-in wrapped', tooltipOptions: { showOnDisabled: true } })),
            target('tuned-target', 'Author tokens', 80, 355),
            target('plain-target', 'Authored unstyled', 330, 355),
            h('div', { id: 'portal-owner' }),
            h(Tooltip, { target: '#sticky-target', id: 'sticky-tooltip', autoHide: false, hideDelay: 150, content: h('button', { id: 'inside-sticky', type: 'button', onClick: () => log.current.push(['sticky', 'click']) }, 'Hoverable action') }),
            h(Tooltip, {
                target: '#tuned-target',
                id: 'tuned-tooltip',
                position: 'top',
                dt: { root: { background: '#380c5b', color: '#fce7f3', borderRadius: '11px' }, arrow: { color: '#380c5b' }, text: { padding: '6px 12px' } },
                className: 'custom-theme-tip'
            }),
            h(Tooltip, { target: '#plain-target', id: 'plain-tooltip', unstyled: true, style: { position: 'absolute', background: '#214564', color: '#f4f9ff', padding: '8px', borderRadius: 7 }, pt: { text: { 'data-unstyled-tooltip': 'yes' } } }),
            h(Tooltip, { id: 'primary-tooltip', ref: primary, target: '.tip-target', closeOnEscape: true, pt: markerPt, onShow: events, onHide: events }),
            h(Tooltip, { target: '#pointer-target', id: 'mouse-tooltip', mouseTrack: true, mouseTrackLeft: 17, mouseTrackTop: 19, ref: pointer }),
            h(Tooltip, { target: '#manual-target', id: 'manual-tooltip', ref: manual, showEvent: 'qa-tooltip-show', hideEvent: 'qa-tooltip-hide', position: 'bottom' }),
            h(Tooltip, { target: '#disabled-wrap', id: 'disabled-tooltip', content: 'Wrapper remains hoverable' }),
            h(Tooltip, { target: '#blocked-native', id: 'blocked-tooltip' }),
            h(Tooltip, { target: '#delay-target', id: 'delayed-tooltip', showDelay: 160, hideDelay: 150 }),
            h(Tooltip, { target: '#dynamic-target', id: 'dynamic-tooltip', content: dynamic, position: 'top', event: 'focus', updateDelay: 110, closeOnEscape: true }),
            h(Tooltip, { target: '#late-target', id: 'late-tooltip', ref: lateControl }),
            live && h(Tooltip, { target: '#scroll-target', id: 'lifecycle-tooltip', appendTo: () => document.querySelector('#portal-owner'), hideDelay: 0 })
        )
    );
}
const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { Button } from '@mantle-ui/react/button';",
    "import { Tooltip } from '@mantle-ui/react/tooltip';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    App.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));"
].join('\n');
const phases = ['left', 'top', 'bottom', 'right', 'outside-fallback', 'focus', 'disabled-wrapper', 'mouse-track', 'manual', 'delay', 'reactive', 'owner', 'sticky', 'authoring', 'unstyled'];
await mkdir(screenshots, { recursive: true });
const manifest = ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map((row) => row.name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? manifest;
async function verify(page, url, mode, scheme, theme) {
    const frames = {},
        geom = {},
        findings = [],
        errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const board = page.locator('#board');
    await board.waitFor();
    await page.evaluate(async () => await document.fonts.ready);
    const primary = page.locator('#primary-tooltip');
    const anchor = (id) => page.locator('#' + id);
    const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const park = async () => {
        await page.mouse.move(70, 397);
        await page.locator('#park').focus();
    };
    const shot = async (label) => {
        const file = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');
        const image = await board.screenshot({ path: file, animations: 'disabled' });
        frames[label] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const inspect = async (tooltip, target, wanted, actual) => {
        await tooltip.waitFor({ state: 'visible' });
        await settle();
        const value = await tooltip.evaluate((element, id) => {
            const target = document.getElementById(id);
            const text = element.querySelector('.p-tooltip-text');
            const arrow = element.querySelector('.p-tooltip-arrow');
            const rect = (candidate) => {
                const b = candidate.getBoundingClientRect();
                return [b.left, b.top, b.right, b.bottom].map((n) => Number(n.toFixed(3)));
            };
            const d = rect(element),
                t = rect(target),
                arr = rect(arrow);
            const css = getComputedStyle(text);
            const direction = ['left', 'top', 'bottom', 'right', 'mouse'].find((item) => element.classList.contains('p-tooltip-' + item));
            const painted = [css.backgroundColor, css.color, css.fontFamily, css.fontSize, css.padding, css.borderRadius, css.boxShadow];
            return {
                d,
                t,
                arr,
                direction,
                painted,
                role: element.getAttribute('role'),
                description: target.getAttribute('aria-describedby'),
                targetId: id,
                viewport: [innerWidth, innerHeight],
                gap: { left: t[0] - arr[2], right: arr[0] - t[2], top: t[1] - arr[3], bottom: arr[1] - t[3] }[direction]
            };
        }, target);
        assert.equal(value.role, 'tooltip');
        if (value.direction !== actual) findings.push({ kind: 'direction', target, wanted, actual, observed: value.direction });
        if (value.d[0] < -1 || value.d[1] < -1 || value.d[2] > value.viewport[0] + 1 || value.d[3] > value.viewport[1] + 1) findings.push({ kind: 'viewport-overflow', target, record: value.d, viewport: value.viewport });
        if (value.description !== (await tooltip.getAttribute('id'))) findings.push({ kind: 'description-link', target, value: value.description });
        if (actual !== 'mouse' && Math.abs(value.gap) > 2.0) findings.push({ kind: 'arrow-gap', target, direction: value.direction, value: value.gap });
        geom[target] = value;
    };
    const hover = async (target, tooltip = primary) => {
        await anchor(target).hover();
        await tooltip.waitFor({ state: 'visible' });
        assert.ok((await tooltip.textContent()).trim().length > 0);
    };
    const leave = async (tip = primary) => {
        await park();
        await tip.waitFor({ state: 'hidden' });
    };
    for (const dir of ['left', 'top', 'bottom', 'right']) {
        const target = dir + '-target';
        await hover(target);
        await inspect(primary, target, dir, dir);
        assert.deepEqual(await page.evaluate(() => window.tooltipHandles()), { target, id: 'primary-tooltip' });
        assert.equal(await primary.locator('[data-test-tip-content]').count(), 1);
        assert.equal(await primary.locator('[data-test-tip-arrow]').count(), 1);
        assert.equal(await primary.getAttribute('data-test-tooltip'), 'primary');
        await shot(dir);
        await leave();
        assert.equal(await anchor(target).getAttribute('aria-describedby'), null);
    }
    for (const [target, requested, expected] of [
        ['top-left-edge', 'left', 'right'],
        ['top-edge', 'top', 'bottom'],
        ['right-edge', 'right', 'left'],
        ['bottom-edge', 'bottom', 'top']
    ]) {
        await hover(target);
        await inspect(primary, target, requested, expected);
        if (target === 'right-edge') await shot('outside-fallback');
        await leave();
    }
    await anchor('focus-target').hover();
    assert.equal(await primary.isVisible(), false);
    await anchor('focus-target').focus();
    await inspect(primary, 'focus-target', 'top', 'top');
    await shot('focus');
    await page.keyboard.press('Escape');
    await primary.waitFor({ state: 'hidden' });
    assert.equal(await anchor('focus-target').evaluate((node) => node === document.activeElement), true);
    await park();
    await anchor('both-target').focus();
    await primary.waitFor({ state: 'visible' });
    assert.match(await primary.getAttribute('class'), /both-authored/);
    await leave();
    await hover('both-target');
    await leave();
    await anchor('click-target').hover();
    assert.equal(await primary.isVisible(), false);
    await anchor('click-target').click();
    await primary.waitFor({ state: 'visible' });
    await anchor('click-target').dblclick();
    await primary.waitFor({ state: 'hidden' });
    await anchor('blocked-native').hover();
    assert.equal(await anchor('blocked-tooltip').count(), 0);
    await anchor('blocked-option').hover();
    assert.equal(await primary.count(), 0);
    const builtInTip = page.locator('.p-tooltip').filter({ hasText: 'Built-in wrapped' });
    const builtInTarget = anchor('doc-disabled').locator('..');
    assert.match(await builtInTarget.getAttribute('class'), /p-tooltip-target-wrapper/);
    const builtInBox = await anchor('doc-disabled').boundingBox();
    await page.mouse.move(builtInBox.x + builtInBox.width / 2, builtInBox.y + builtInBox.height / 2);
    await builtInTip.waitFor({ state: 'visible' });
    await leave(builtInTip);
    const wrapped = anchor('disabled-tooltip');
    await hover('disabled-wrap', wrapped);
    assert.equal(await wrapped.textContent(), 'Wrapper remains hoverable');
    await shot('disabled-wrapper');
    await leave(wrapped);
    const mouse = anchor('mouse-tooltip');
    const mouseBox = await anchor('pointer-target').boundingBox();
    const left = mouseBox.x + 8,
        top = mouseBox.y + 9;
    await page.mouse.move(left, top);
    await mouse.waitFor({ state: 'visible' });
    const firstMouse = await mouse.boundingBox();
    await page.mouse.move(left + 16, top + 7);
    await settle();
    const secondMouse = await mouse.boundingBox();
    assert.ok(secondMouse.x - firstMouse.x > 12 && secondMouse.y - firstMouse.y > 4);
    assert.ok(Math.abs(secondMouse.x - (left + 16) - 17) < 2 && Math.abs(secondMouse.y + secondMouse.height / 2 - (top + 7) - 19) < 2);
    await shot('mouse-track');
    await leave(mouse);
    assert.equal(await anchor('manual-tooltip').count(), 0);
    await page.evaluate(() => window.testManual('show'));
    const manualTooltip = anchor('manual-tooltip');
    await inspect(manualTooltip, 'manual-target', 'bottom', 'bottom');
    await shot('manual');
    await page.evaluate(() => window.testManual('hide'));
    await manualTooltip.waitFor({ state: 'hidden' });
    const delayed = anchor('delayed-tooltip');
    await anchor('delay-target').hover();
    assert.equal(await delayed.isVisible(), false);
    await park();
    await page.waitForTimeout(175);
    assert.equal(await delayed.isVisible(), false);
    await anchor('delay-target').hover();
    assert.equal(await delayed.isVisible(), false);
    await delayed.waitFor({ state: 'visible' });
    await park();
    assert.equal(await delayed.isVisible(), true);
    await shot('delay');
    await delayed.waitFor({ state: 'hidden' });
    await anchor('dynamic-target').focus();
    const dynamic = anchor('dynamic-tooltip');
    await dynamic.waitFor({ state: 'visible' });
    assert.equal(await dynamic.textContent(), 'Dynamic start');
    await anchor('dynamic-changer').click();
    await page.getByText('Changed dynamic content', { exact: true }).waitFor();
    await inspect(dynamic, 'dynamic-target', 'top', 'top');
    await shot('reactive');
    await page.keyboard.press('Escape');
    await dynamic.waitFor({ state: 'hidden' });
    await anchor('late-toggle').click();
    await page.evaluate(() => window.bindLate());
    const lateBubble = anchor('late-tooltip');
    await hover('late-target', lateBubble);
    await leave(lateBubble);
    const sticky = anchor('sticky-tooltip');
    await hover('sticky-target', sticky);
    await anchor('inside-sticky').hover();
    await page.waitForTimeout(170);
    assert.equal(await sticky.isVisible(), true);
    await anchor('inside-sticky').click();
    assert.ok((await page.evaluate(() => window.tooltipLog)).some(([id, event]) => id === 'sticky' && event === 'click'));
    await shot('sticky');
    await leave(sticky);
    const tuned = anchor('tuned-tooltip');
    if (mode === 'static') {
        // Match runtime dt timing: declare paint before positioning the portal.
        await page.addStyleTag({
            content: '#tuned-tooltip { --mantle-tooltip-root-background: #380c5b; --mantle-tooltip-root-color: #fce7f3; --mantle-tooltip-root-border-radius: 11px; --mantle-tooltip-arrow-color: #380c5b; --mantle-tooltip-text-padding: 6px 12px; }'
        });
    }
    await hover('tuned-target', tuned);
    await inspect(tuned, 'tuned-target', 'top', 'top');
    assert.deepEqual(geom['tuned-target'].painted.slice(0, 2), ['rgb(56, 12, 91)', 'rgb(252, 231, 243)']);
    assert.equal(geom['tuned-target'].painted[4], '6px 12px');
    assert.equal(geom['tuned-target'].painted[5], '11px');
    await shot('authoring');
    await leave(tuned);
    const plain = anchor('plain-tooltip');
    await hover('plain-target', plain);
    assert.equal(await plain.evaluate((node) => node.classList.contains('p-tooltip')), false);
    assert.equal(await plain.locator('[data-unstyled-tooltip=yes]').count(), 1);
    assert.equal(await plain.evaluate((node) => getComputedStyle(node).backgroundColor), 'rgb(33, 69, 100)');
    await shot('unstyled');
    await leave(plain);
    const lifecycle = anchor('lifecycle-tooltip');
    await hover('scroll-target', lifecycle);
    assert.equal(await page.locator('#portal-owner > #lifecycle-tooltip').count(), 1);
    await shot('owner');
    await anchor('scroll-owner').evaluate((node) => {
        node.scrollTop = 13;
    });
    await lifecycle.waitFor({ state: 'hidden' });
    await park();
    await hover('scroll-target', lifecycle);
    await page.setViewportSize({ width: 840, height: 460 });
    await lifecycle.waitFor({ state: 'hidden' });
    await park();
    await hover('scroll-target', lifecycle);
    await anchor('unmount-toggle').evaluate((node) => node.click());
    await lifecycle.waitFor({ state: 'hidden' });
    assert.equal(await anchor('scroll-target').getAttribute('aria-describedby'), null);
    assert.deepEqual(errors, []);
    const logs = await page.evaluate(() => window.tooltipLog);
    assert.ok(logs.some(([target, event]) => target === 'focus-target' && event === 'focus'));
    assert.ok(logs.some(([target, event]) => target === 'click-target' && event === 'dblclick'));
    return { geom, findings, frames };
}
const rows = await runPackedAuraBrowser({ fixture, verify, name: 'tooltip-state-matrix', presetNames: themes, useInstalledPackage: true, pageOptions: { viewport: { width: 820, height: 450 }, deviceScaleFactor: 1 } });
assertPackedFrames(rows, phases, ({ frames }) => frames);
const paired = rows
    .filter((row) => row.mode === 'static')
    .map((row) => {
        const alt = rows.find((candidate) => candidate.theme === row.theme && candidate.scheme === row.scheme && candidate.mode === 'runtime');
        return { theme: row.theme, scheme: row.scheme, computedMatches: JSON.stringify(row.geom) === JSON.stringify(alt.geom), differentFrames: phases.filter((phase) => row.frames[phase].sha256 !== alt.frames[phase].sha256) };
    });
await writeFile(
    output + '.summary.json',
    JSON.stringify({ archive, contexts: rows.length, screenshots: rows.length * phases.length, comparisons: paired, findings: rows.flatMap((row) => row.findings.map((finding) => [row.theme, row.scheme, row.mode, finding])) }, null, 2)
);
