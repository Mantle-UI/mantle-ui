/* Installed package inline Message severity/content visual and functional matrix. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const severityList = ['info', 'success', 'warn', 'error', 'secondary', 'contrast'];

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Message } from '@mantle-ui/react/message';",
    'IMPORT_PRESET',
    'const severityList=' + JSON.stringify(severityList) + ';',
    'window.messageHooks=[]; window.messageRef=[];',
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,pt:{message:{root:{'data-global':'inline'}}}}},h(Fixture)));"
].join('\n');

function Fixture() {
    const [stage, setStage] = useState(0);
    const [show, setShow] = useState(true);
    const ref = useRef(null);
    const lifecycle = (name) => ({
        useMountEffect() { window.messageHooks.push(name + ':mount'); },
        useUpdateEffect() { window.messageHooks.push(name + ':update'); },
        useUnmountEffect() { window.messageHooks.push(name + ':unmount'); }
    });
    const symbol = ({ iconProps }) => h(
        'svg',
        { ...iconProps, viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true' },
        h('path', { d: 'M8 1 15 8 8 15 1 8Z', fill: 'currentColor' })
    );
    const message = (id, props) => h(Message, { id, key: id, ...props });
    return h(
        'div',
        null,
        h('style', null, 'body{margin:0} #message-matrix{width:1030px;height:628px;box-sizing:border-box;padding:14px;background:var(--audit-surface);color:var(--audit-text);font:14px/1.3 Arial} .matrix-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;grid-auto-rows:58px;align-items:center} .matrix-grid h2{font-size:13px;font-weight:600;margin:0} .message-icon-test::before{content:"◆"} .message-content-symbol{margin-inline-end:6px;vertical-align:-2px} .message-accessories{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px;grid-auto-rows:58px;align-items:center} .message-consumer{border:2px solid #096ca4;background:#dceffc;color:#164763;padding:6px 12px;border-radius:4px} button{box-sizing:border-box;height:28px;padding:4px 8px;color:#222;background:#fafafa;border:1px solid #777;color-scheme:light;font:14px Arial} #message-matrix input{box-sizing:border-box;width:84px;height:21px;margin-right:4px;padding:2px;background:#fff;color:#222;border:1px solid #777;color-scheme:light;font:14px Arial} #message-matrix [data-extra=rtl]{direction:rtl}'),
        h('button', { id: 'begin', type: 'button' }, 'Before messages'),
        h('button', {
            id: 'update',
            type: 'button',
            onClick: () => {
                window.messageRef.push(ref.current?.getElement()?.id ?? null);
                setStage(1);
            }
        }, 'Update status'),
        h('button', { id: 'unmount', type: 'button', onClick: () => setShow(false) }, 'Remove lifecycle sample'),
        h(
            'section',
            { id: 'message-matrix' },
            h(
                'div',
                { className: 'matrix-grid' },
                ['Default text', 'Text node', 'Text callback & custom icon', 'Content node', 'Content callback'].map((title) => h('h2', { key: title }, title)),
                severityList.flatMap((severity) => [
                    message(severity + '-default', { severity, text: severity + ' status', 'data-measure': 'default' }),
                    message(severity + '-node', { severity, text: h('strong', null, severity + ' status'), 'data-measure': 'node' }),
                    message(severity + '-icon', {
                        severity,
                        text: (props) => props.severity + ' status',
                        icon: severity === 'success' ? 'message-icon-test' : symbol,
                        pt: { icon: { 'data-part': 'symbol' }, text: { 'data-part': 'copy' } },
                        'data-measure': 'icon'
                    }),
                    message(severity + '-template-node', {
                        severity,
                        text: 'Not rendered',
                        content: h('span', { 'data-part': 'own-content' }, h('strong', null, severity), ' status'),
                        'data-measure': 'template-node'
                    }),
                    message(severity + '-template-fn', {
                        severity,
                        text: 'Not rendered',
                        icon: 'icon-not-rendered',
                        content: (props) => h('span', { 'data-part': 'own-content' }, h(symbol, { iconProps: { className: 'message-content-symbol' } }), props.severity + ' ' + (stage ? 'updated' : 'custom')),
                        'data-measure': 'template-fn'
                    })
                ])
            ),
            h(
                'div',
                { className: 'message-accessories' },
                message('implicit-info', { text: 'Default severity', 'data-measure': 'implicit-info' }),
                h('label', { htmlFor: 'invalid-field' },
                    h('input', { id: 'invalid-field', 'aria-invalid': 'true', 'aria-describedby': 'validation' }),
                    message('validation', { severity: 'error', text: 'Required', 'data-measure': 'validation' })
                ),
                message('icon-only', { severity: 'warn', className: 'p-inline-message-icon-only', 'aria-label': 'Needs attention', 'data-measure': 'icon-only' }),
                h('div', { className: 'p-fluid' }, message('fluid', { severity: 'success', text: 'Full width', 'data-measure': 'fluid' })),
                message('consumer', { severity: 'error', text: 'Consumer CSS', unstyled: true, className: 'message-consumer', style: { letterSpacing: '1px' }, pt: { root: { 'data-consumer': 'yes' } }, 'data-measure': 'consumer' }),
                message('status', {
                    severity: stage ? 'success' : 'warn',
                    ref,
                    text: stage ? 'Uploaded' : 'Waiting',
                    role: 'status',
                    'aria-live': 'assertive',
                    'aria-labelledby': 'message-title',
                    'aria-label': 'Optional status title',
                    ptOptions: { mergeSections: true, mergeProps: true },
                    pt: { root: ({ props }) => ({ 'data-local': props.severity }), hooks: lifecycle('ref') },
                    'data-measure': 'status'
                }),
                message('rtl', {
                    severity: 'info',
                    text: 'حالة التنبيه',
                    'data-extra': 'rtl',
                    'data-measure': 'rtl'
                }),
                show ? message('lifecycle', { severity: 'info', text: 'Lifecycle proof', pt: { hooks: lifecycle('child') }, 'data-measure': 'lifecycle' }) : null,
                h('span', { id: 'message-title' }, 'Transfer status')
            )
        ),
        h('button', { id: 'end', type: 'button' }, 'After messages')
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

const all = legacy
    ? [process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura']
    : ['aura', ...JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8')).map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const frames = ['normal', 'updated'];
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
        const luminance = (rgb) => rgb.reduce((sum, value, i) => {
            const x = value / 255;
            return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
        }, 0);
        const ratio = (ink, background) => {
            const tones = [luminance(background), luminance(composite(ink, background))].sort((a, b) => b - a);
            return Number(((tones[0] + 0.05) / (tones[1] + 0.05)).toFixed(3));
        };
        const ground = read(getComputedStyle(area).backgroundColor);
        const props = ['height', 'width', 'backgroundColor', 'color', 'borderTopWidth', 'borderTopColor', 'borderRadius', 'fontFamily', 'fontSize', 'direction'];
        return Array.from(area.querySelectorAll('[data-measure]'), (node) => {
            const root = getComputedStyle(node);
            const text = node.querySelector('.p-inline-message-text, [data-part=own-content], [data-consumer-text]') ?? node;
            const glyph = node.querySelector('.p-inline-message-icon, .message-content-symbol');
            const ink = getComputedStyle(text).color;
            const background = composite(read(root.backgroundColor), ground);
            const icon = glyph ? getComputedStyle(glyph).color : null;
            return {
                id: node.id,
                root: Object.fromEntries(props.map((p) => [p, root[p]])),
                ink,
                ratio: ratio(read(ink), background),
                icon,
                iconRatio: icon ? ratio(read(icon), background) : null,
                hasIcon: Boolean(glyph)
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

    const board = page.locator('#message-matrix');
    const which = (id) => page.locator('#' + id);
    await which('implicit-info').waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (!legacy) {
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#info-default')).getPropertyValue('--mantle-message-info-background').trim() !== '');
    }

    const canvas = await board.evaluate((area) => {
        const sample = getComputedStyle(document.querySelector('#info-default'));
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

    for (const severity of severityList) {
        const sample = which(severity + '-default');
        assert.equal(await sample.textContent(), severity + ' status');
        assert.equal(await sample.getAttribute('role'), 'alert');
        assert.equal(await sample.getAttribute('aria-atomic'), 'true');
        assert.equal(await sample.locator('svg').count(), ['secondary', 'contrast'].includes(severity) ? 0 : 1);
        assert.equal(await sample.locator('.p-inline-message-' + severity).count(), 0);
        assert.ok((await sample.getAttribute('class')).includes('p-inline-message-' + severity));
        assert.equal(await which(severity + '-node').locator('strong').textContent(), severity + ' status');
        const custom = which(severity + '-icon');
        assert.equal(await custom.locator('[data-part=symbol]').count(), 1);
        assert.equal(await custom.locator('[data-part=copy]').textContent(), severity + ' status');
        for (const kind of ['template-node', 'template-fn']) {
            const template = which(severity + '-' + kind);
            assert.equal(await template.locator('[data-part=own-content]').count(), 1);
            assert.equal(await template.locator('.p-inline-message-text, .icon-not-rendered').count(), 0);
            assert.ok(!(await template.textContent()).includes('Not rendered'));
        }
    }

    assert.match(await which('implicit-info').getAttribute('class'), /p-inline-message-info/);
    assert.equal(await which('implicit-info').locator('svg').count(), 1);
    assert.equal(await which('status').getAttribute('aria-live'), 'assertive');
    assert.equal(await page.getByRole('status', { name: 'Transfer status' }).count(), 1);
    assert.equal(await which('status').getAttribute('data-global'), 'inline');
    assert.equal(await which('status').getAttribute('data-local'), 'warn');
    assert.equal(await which('validation').textContent(), 'Required');
    assert.equal(await which('invalid-field').getAttribute('aria-describedby'), 'validation');
    assert.equal(await which('icon-only').locator('svg').count(), 1);
    assert.equal(await which('icon-only').locator('.p-inline-message-text').evaluate((node) => getComputedStyle(node).visibility), 'hidden');
    assert.equal(await which('icon-only').getAttribute('aria-label'), 'Needs attention');
    assert.equal(await which('fluid').evaluate((node) => Math.abs(node.getBoundingClientRect().width - node.parentElement.getBoundingClientRect().width) <= 1), true);
    assert.equal(await which('consumer').getAttribute('data-consumer'), 'yes');
    assert.equal(await which('consumer').evaluate((node) => node.classList.contains('p-inline-message')), false);
    assert.equal(await which('consumer').evaluate((node) => getComputedStyle(node).letterSpacing), '1px');
    assert.equal(await which('rtl').evaluate((node) => node.firstElementChild.getBoundingClientRect().right > node.lastElementChild.getBoundingClientRect().right), true);

    if (await which('info-default').getAttribute('aria-live') === 'polite') {
        findings.push({ kind: 'documented-assertive-but-explicitly-polite' });
    }
    if ((await board.getByRole('button').count()) === 0) {
        findings.push({ kind: 'accessibility-doc-describes-nonexistent-close-button' });
    }
    findings.push({ kind: 'default-icon-absent-on-secondary-and-contrast' });

    await capture('normal');
    await which('update').click();
    assert.equal(await page.evaluate(() => window.messageRef.at(-1)), 'status');
    assert.equal(await which('status').textContent(), 'Uploaded');
    assert.equal(await which('status').getAttribute('data-local'), 'success');
    for (const severity of severityList) {
        assert.match(await which(severity + '-template-fn').textContent(), /updated$/);
    }
    await which('unmount').click();
    await which('lifecycle').waitFor({ state: 'detached' });
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'invalid-field');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'end');
    await capture('updated');
    assert.notEqual(captures.normal.sha256, captures.updated.sha256);

    const hooks = await page.evaluate(() => window.messageHooks);
    assert.ok(hooks.includes('ref:mount') && hooks.includes('child:mount'));
    for (const [hook, word] of [['ref:update', 'update'], ['child:unmount', 'unmount']]) {
        if (!hooks.includes(hook)) {
            findings.push({ kind: 'documented-pt-lifecycle-hook-not-called', hook: word });
        }
    }
    for (const paint of metrics.normal) {
        if (paint.id !== 'icon-only' && paint.ratio < 4.5) {
            findings.push({ kind: 'text-contrast-below-4.5', id: paint.id, ratio: paint.ratio });
        }
    }
    assert.deepEqual(errors, []);
    return { captures, metrics, findings, canvas, hooks };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'message-state-matrix',
    presetNames: themes,
    useInstalledPackage: !legacy,
    v10CssPath: 'resources/themes/' + (process.env.MANTLE_TEST_LEGACY_THEME ?? 'aura-light-emerald') + '/theme.css',
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 1050, height: 740 } }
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
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ ...finding, theme, mode, scheme })));
const summary = { archive, contexts: report.length, screenshots: report.length * frames.length, comparisons, findings };
await writeFile(output + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, different: comparisons.filter(({ differentFrames }) => differentFrames.length).length, findings: findings.length }));
