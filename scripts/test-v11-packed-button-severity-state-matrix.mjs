// Button acceptance reconstructed from the local component audit; the old evidence is not reused as a result.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const severity = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast'];
const variants = ['solid', 'outlined', 'text', 'link'];
const ids = severity.flatMap((s) => variants.map((v) => s + '-' + v));
const out = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
assert.ok(out, 'Set MANTLE_TEST_SCREENSHOTS to an audit directory.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable), 'Set MANTLE_TEST_BROWSER explicitly to a non-Edge Chromium executable.');
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i, 'Pass the SHA-256 of the exact consumer archive.');
const namedPresets = JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
const shippedPresets = ['aura', ...namedPresets.sort()];
const materialTheme = /^mdc?-(?:light|dark)-(?:deeppurple|indigo)$/;
const materialLightTheme = /^mdc?-light-(?:deeppurple|indigo)$/;
assert.equal(namedPresets.length, 58, 'Review coverage when the number of named shipped themes changes.');
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? shippedPresets;
assert.ok(presetNames.length && presetNames.every((name) => shippedPresets.includes(name)), 'Unknown preset in this matrix.');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(out, { recursive: true });
const fixture = [
    "import {createElement as h,useState,version as reactVersion} from 'react';",
    "import {version as domVersion} from 'react-dom';",
    "import {createRoot} from 'react-dom/client';",
    "import {Button} from '@mantle-ui/react/button';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    'const ids=' + JSON.stringify(ids) + ';',
    'const clickCounts={},submitCounts={}; globalThis.counts=clickCounts; globalThis.submitCounts=submitCounts; globalThis.versions=[reactVersion,domVersion];',
    "function Demo(){const [status,setStatus]=useState('enabled');globalThis.auditStatus=setStatus;",
    "return h('form',{id:'demo','data-status':status,onSubmit:event=>{event.preventDefault(); const id=event.nativeEvent.submitter?.id; submitCounts[id]=(submitCounts[id]||0)+1;},style:{padding:'16px',width:760,background:'var(--mantle-content-background)',color:'var(--mantle-text-color)',fontFamily:'var(--mantle-font-family, sans-serif)'}},",
    " h('button',{id:'start',type:'button',style:{position:'absolute',top:0,left:0,width:4,height:4,opacity:0},'aria-label':'Test anchor'}),",
    " h('div',{id:'grid',style:{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',alignItems:'center'}},ids.map(id=>{const [s,v]=id.split('-'); return h(Button,{key:id,id,type:'submit',label:s+' '+v,severity:s==='primary'?undefined:s,outlined:v==='outlined',text:v==='text',link:v==='link',disabled:status==='disabled',loading:status==='loading',onClick:()=>{clickCounts[id]=(clickCounts[id]||0)+1;}})})),",
    " h('button',{id:'end',type:'button',style:{position:'absolute',top:0,right:0,width:4,height:4,opacity:0},'aria-label':'Test end'}))}",
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Demo)));"
].join('\n');

const capturePaint = (page, id = null) =>
    page.evaluate((id) => {
        const keys = [
            'backgroundColor',
            'color',
            'borderTopColor',
            'borderTopWidth',
            'borderRadius',
            'opacity',
            'boxShadow',
            'outlineColor',
            'outlineStyle',
            'outlineWidth',
            'outlineOffset',
            'textDecorationLine',
            'fontFamily',
            'fontSize',
            'fontWeight',
            'lineHeight',
            'padding',
            'height',
            'width',
            'cursor'
        ];
        const paint = (el, pseudo) => {
            const cs = getComputedStyle(el, pseudo);
            return keys.map((k) => cs[k]);
        };
        const buttons = id ? [document.getElementById(id)] : document.querySelectorAll('#grid button');
        return Array.from(buttons, (e) => ({ id: e.id, computed: paint(e), displayChildren: [...e.children].map((c) => [c.tagName, paint(c)]), disabled: e.disabled }));
    }, id);
const referenceCanvases = new Map();
const activeId = (page) => page.evaluate(() => document.activeElement?.id);
const activationCounts = (page, id) => page.evaluate((id) => [globalThis.counts[id] || 0, globalThis.submitCounts[id] || 0], id);
async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.locator('#grid button').first().waitFor();
    const versions = await page.evaluate(() => globalThis.versions);
    assert.ok(
        versions.every((version) => /^19\./.test(version)),
        'Verify the exact consumer under React and React DOM 19.'
    );
    await page.addStyleTag({ content: '*, *::before, *::after { animation-play-state:paused!important; transition:none!important; }' });
    await page.evaluate(() => document.fonts.ready);
    const frameDut = page.locator('#demo');
    // Compare components on the same host surface. Record the original host paint
    // independently because runtime provider scope and classic document CSS differ.
    const canvasKey = theme + '/' + scheme;
    const originalCanvas = await frameDut.evaluate((element) => {
        for (let node = element; node; node = node.parentElement) {
            const paint = getComputedStyle(node).backgroundColor;
            if (paint !== 'transparent' && paint !== 'rgba(0, 0, 0, 0)') {
                return paint;
            }
        }
        const probe = document.createElement('span');
        probe.style.color = 'Canvas';
        document.documentElement.append(probe);
        const canvas = getComputedStyle(probe).color;
        probe.remove();
        return canvas;
    });
    if (mode === 'static') {
        const authored = theme.startsWith('aura')
            ? {}
            : await frameDut.evaluate((element) => {
                  const probe = document.createElement('span');
                  element.append(probe);
                  try {
                      return Object.fromEntries(
                          ['ground', 'card'].flatMap((surface) => {
                              const name = '--mantle-surface-' + surface;
                              if (!getComputedStyle(element).getPropertyValue(name).trim()) {
                                  return [];
                              }
                              probe.style.color = 'var(' + name + ')';
                              return [[surface, getComputedStyle(probe).color]];
                          })
                      );
                  } finally {
                      probe.remove();
                  }
              });
        // Runtime delivers Button tokens on the component rather than its outer form.
        // Compare both modes against the semantic ink authored by the classic preset.
        const materialTextInk = materialTheme.test(theme)
            ? await frameDut.evaluate((element) => {
                  if (!getComputedStyle(element).getPropertyValue('--mantle-text-color').trim()) {
                      throw new Error('Missing Material theme text color in classic CSS.');
                  }
                  const probe = document.createElement('span');
                  probe.style.color = 'var(--mantle-text-color)';
                  element.append(probe);
                  try {
                      return getComputedStyle(probe).color;
                  } finally {
                      probe.remove();
                  }
              })
            : undefined;
        referenceCanvases.set(canvasKey, { ground: authored.ground ?? originalCanvas, card: authored.card ?? authored.ground ?? originalCanvas, materialTextInk });
    }
    const reference = referenceCanvases.get(canvasKey);
    assert.ok(reference, 'Capture the classic host canvas before its runtime counterpart.');
    const { ground: comparisonCanvas, card: comparisonCardCanvas, materialTextInk } = reference;
    await frameDut.evaluate((element, color) => {
        element.style.backgroundColor = color;
    }, comparisonCanvas);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#grid button' });
    assert.equal(nodeIds.length, ids.length);
    const modeName = mode === 'static' ? 'css' : 'tokens';
    const frames = {},
        paint = {},
        real = {},
        findings = [];
    const compareActual = async (id, index, state) => {
        const [actual] = await capturePaint(page, id);
        if (JSON.stringify(actual) !== JSON.stringify(paint[state][index])) {
            findings.push({ id, state, actual, contactSheet: paint[state][index] });
        }
    };
    const mark = theme + '-' + scheme + '-button';
    const shots = async (state, forcedPseudoClasses) => {
        await Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses })));
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const file = mark + '-' + modeName + '-' + state + '.png';
        const image = await frameDut.screenshot({ path: path.join(out, file), caret: 'hide' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
        paint[state] = await capturePaint(page);
    };
    await page.mouse.move(0, 0);
    await shots('rest', []);
    await shots('hover', ['hover']);
    await shots('focus', ['focus', 'focus-visible']);
    await shots('pressed', ['hover', 'focus', 'active']);
    await shots('space-pressed', ['focus', 'focus-visible', 'active']);
    await Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
    const bounds = await page.locator('#grid button').evaluateAll((nodes) =>
        nodes.map((e) => {
            const r = e.getBoundingClientRect();
            return [r.x + r.width / 2, r.y + r.height / 2];
        })
    );
    for (const [i, id] of ids.entries()) {
        const [x, y] = bounds[i];
        await page.mouse.move(0, 0);
        await page.locator('#start').focus();
        await compareActual(id, i, 'rest');
        await page.mouse.move(x, y);
        await compareActual(id, i, 'hover');
        await page.mouse.down();
        const realState = await page.evaluate((id) => {
            const e = document.getElementById(id);
            return [e.matches(':hover'), e.matches(':active')];
        }, id);
        try {
            assert.deepEqual(realState, [true, true], id + ' actual hover and press');
            await compareActual(id, i, 'pressed');
            assert.deepEqual(await activationCounts(page, id), [0, 0], id + ' does not activate before pointer release');
        } finally {
            await page.mouse.up();
        }
        assert.deepEqual(await activationCounts(page, id), [1, 1], id + ' mouse activation and form submission');
        real[id] = { pointer: true };
    }
    await page.mouse.move(0, 0);
    await page.locator('#start').focus();
    for (const [i, id] of ids.entries()) {
        await page.keyboard.press('Tab');
        assert.equal(await activeId(page), id, id + ' is in real keyboard order');
        assert.equal(await page.locator('#' + id).evaluate((e) => e.matches(':focus-visible')), true, id + ' keyboard focus-visible');
        await compareActual(id, i, 'focus');
        await page.keyboard.down('Space');
        try {
            assert.equal(await page.locator('#' + id).evaluate((element) => element.matches(':active')), true, id + ' native Space hold');
            await compareActual(id, i, 'space-pressed');
            assert.deepEqual(await activationCounts(page, id), [1, 1], id + ' does not activate before Space release');
        } finally {
            await page.keyboard.up('Space');
        }
        assert.deepEqual(await activationCounts(page, id), [2, 2], id + ' Space activates exactly once');
        await page.keyboard.press('Enter');
        assert.deepEqual(await activationCounts(page, id), [3, 3], id + ' Enter activates exactly once');
        real[id].keyboard = true;
    }
    for (const status of ['disabled', 'loading']) {
        await page.evaluate((status) => globalThis.auditStatus(status), status);
        await page.waitForFunction((status) => document.querySelector('#demo').dataset.status === status, status);
        const inertBounds = await page.locator('#grid button').evaluateAll((nodes) =>
            nodes.map((e) => {
                const r = e.getBoundingClientRect();
                return [r.x + r.width / 2, r.y + r.height / 2];
            })
        );
        await frameDut.locator('#grid button:disabled').last().waitFor();
        assert.equal(await frameDut.locator('#grid button:disabled').count(), ids.length);
        if (status === 'loading') {
            assert.equal(await frameDut.locator('#grid .p-button-loading-icon:visible').count(), ids.length);
        }
        await page.mouse.move(0, 0);
        await shots(status, []);
        await shots(status + '-hover', ['hover']);
        await Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
        for (const [i, id] of ids.entries()) {
            const [x, y] = inertBounds[i];
            await page.mouse.move(0, 0);
            await compareActual(id, i, status);
            await page.mouse.move(x, y);
            await compareActual(id, i, status + '-hover');
            await page.mouse.click(x, y);
            await page.locator('#end').focus();
            await page.locator('#' + id).evaluate((element) => element.focus());
            assert.equal(await activeId(page), 'end', id + ' ' + status + ' rejects programmatic focus');
            await page.keyboard.press('Enter');
            await page.keyboard.press('Space');
            assert.deepEqual(await activationCounts(page, id), [3, 3], id + ' ' + status + ' blocks activation and form submission');
            real[id][status] = true;
        }
        await page.mouse.move(0, 0);
        await page.locator('#start').focus();
        await page.keyboard.press('Tab');
        assert.equal(await activeId(page), 'end', status + ' skips all variants in Tab order');
    }
    // A consumer can override Link without recoloring Warning Solid, Text or Outlined.
    await page.evaluate(() => globalThis.auditStatus('enabled'));
    await page.waitForFunction(() => document.querySelector('#demo').dataset.status === 'enabled');
    await page.mouse.move(0, 0);
    await page.locator('#start').focus();
    const peers = ['warning-solid', 'warning-outlined', 'warning-text'];
    const beforeLinkOverride = await Promise.all(peers.map((id) => capturePaint(page, id)));
    const linkOverride = {
        rest: ['rgb(18, 52, 86)', 'rgb(231, 236, 241)'],
        hover: ['rgb(35, 69, 103)', 'rgb(218, 227, 236)'],
        pressed: ['rgb(52, 86, 120)', 'rgb(204, 218, 232)']
    };
    // Provider scope can declare component tokens on the button, so test inline
    // consumer overrides beneath that scope on Link and the non-Link controls.
    await page.locator('#grid button[id^="warning-"]').evaluateAll((buttons, values) => {
        for (const button of buttons) {
            for (const [phase, [color, background]] of Object.entries(values)) {
                const suffix = phase === 'rest' ? '' : phase === 'hover' ? 'hover-' : 'active-';
                button.style.setProperty('--mantle-button-link-' + suffix + 'color', color);
                button.style.setProperty('--mantle-button-link-' + suffix + 'background', background);
            }
        }
    }, linkOverride);
    const checkLinkOverride = async (state) => {
        const [cell] = await capturePaint(page, 'warning-link');
        const actual = [cell.computed[1], cell.computed[0]];
        if (JSON.stringify(actual) !== JSON.stringify(linkOverride[state])) {
            findings.push({ id: 'warning-link', state: 'explicit-link-override-' + state, actual, expected: linkOverride[state] });
        }
    };
    await checkLinkOverride('rest');
    await page.locator('#warning-link').hover();
    await checkLinkOverride('hover');
    await page.mouse.down();
    try {
        await checkLinkOverride('pressed');
    } finally {
        await page.mouse.move(0, 0);
        await page.mouse.up();
    }
    await page.locator('#start').focus();
    const afterLinkOverride = await Promise.all(peers.map((id) => capturePaint(page, id)));
    assert.deepEqual(afterLinkOverride, beforeLinkOverride, 'Link overrides must leave the other Warning variants intact.');
    const materialForcedColors = [];
    if (materialTheme.test(theme)) {
        await page.emulateMedia({ forcedColors: 'active' });
        const highlight = await page.evaluate(() => {
            const probe = document.createElement('span');
            probe.style.color = 'Highlight';
            probe.style.forcedColorAdjust = 'none';
            document.body.append(probe);
            try {
                return getComputedStyle(probe).color;
            } finally {
                probe.remove();
            }
        });
        await page.locator('#start').focus();
        for (const id of ids) {
            await page.keyboard.press('Tab');
            assert.equal(await activeId(page), id);
            if (['warning-solid', 'warning-outlined', 'warning-text', 'warning-link'].includes(id)) {
                const [{ computed }] = await capturePaint(page, id);
                const [, , , , , , , ringColor, ringStyle, ringWidth, ringOffset] = computed;
                const passed = ringColor === highlight && ringStyle === 'solid' && ringWidth === '2px' && ringOffset === '2px';
                materialForcedColors.push({ id, ringColor, ringStyle, ringWidth, ringOffset, passed });
            }
        }
        await page.emulateMedia({ forcedColors: 'none' });
    }
    assert.deepEqual(errors, []);
    await cdp.detach();
    return {
        frames,
        paint,
        real,
        findings,
        versions,
        originalCanvas,
        comparisonCanvas,
        comparisonCardCanvas,
        materialTextInk,
        materialForcedColors,
        checks: [
            '8 severities x 4 variants each with rest, hover, keyboard focus, pointer and Space presses, disabled and loading, plus blocked hover',
            'trusted pointer click, Enter and Space activate and submit each variant exactly once',
            'disabled and loading are native non-activating and excluded from keyboard tab order across the grid',
            'explicit Link foreground and background overrides do not affect Solid, Text or Outlined'
        ]
    };
}
const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'button-severity-state-matrix',
    presetNames,
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    pageOptions: { viewport: { width: 830, height: 790 }, deviceScaleFactor: 1 }
});
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((css) => {
        const tokens = report.find((row) => row.mode === 'runtime' && row.theme === css.theme && row.scheme === css.scheme);
        assert.ok(tokens, 'Missing paired runtime context');
        const states = Object.keys(css.frames);
        return {
            theme: css.theme,
            scheme: css.scheme,
            hostCanvas: { static: css.originalCanvas, runtime: tokens.originalCanvas, comparison: css.comparisonCanvas, card: css.comparisonCardCanvas },
            computedPaintDifferences: states.filter((state) => JSON.stringify(css.paint[state]) !== JSON.stringify(tokens.paint[state])),
            imagesForReview: states.filter((state) => css.frames[state].sha256 !== tokens.frames[state].sha256)
        };
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
// Compare the actual label and composited surface rather than treating two
// identical-but-unreadable renderings as visual parity success.
function readColor(value) {
    const match = /^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\s*\)$/.exec(value);
    const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)$/.exec(value);
    if (!match && !srgb) {
        throw new Error('Unsupported computed Button color: ' + value);
    }
    const [, red, green, blue, alpha = '1'] = match ?? srgb;
    const scale = match ? 1 : 255;
    return [Number(red) * scale, Number(green) * scale, Number(blue) * scale, Number(alpha)];
}
function composite(foreground, background) {
    return foreground.slice(0, 3).map((channel, index) => channel * foreground[3] + background[index] * (1 - foreground[3]));
}
function luminance(rgb) {
    const weights = [0.2126, 0.7152, 0.0722];
    return rgb.reduce((result, channel, index) => {
        const normalized = channel / 255;
        const linear = normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        return result + linear * weights[index];
    }, 0);
}
const quietContrast = report.flatMap((row) =>
    ['rest', 'hover', 'focus', 'pressed', 'space-pressed'].flatMap((state) =>
        row.paint[state]
            .filter(({ id }) => id.startsWith('contrast-') && id !== 'contrast-solid')
            .map((cell) => {
                const foreground = cell.displayChildren[0]?.[1][1] ?? cell.computed[1];
                const ratioOn = (surface) => {
                    const background = composite(readColor(cell.computed[0]), readColor(surface));
                    const text = composite(readColor(foreground), background);
                    const [low, high] = [luminance(background), luminance(text)].sort((first, second) => first - second);
                    return (high + 0.05) / (low + 0.05);
                };
                const groundRatio = ratioOn(row.comparisonCanvas);
                const cardRatio = ratioOn(row.comparisonCardCanvas);
                return { theme: row.theme, mode: row.mode, scheme: row.scheme, state, id: cell.id, groundRatio, cardRatio, ratio: Math.min(groundRatio, cardRatio) };
            })
    )
);
const materialLinkKeyboardFocus = report
    .filter(({ theme }) => materialLightTheme.test(theme))
    .flatMap((row) =>
        ['focus', 'space-pressed'].flatMap((state) =>
            row.paint[state]
                .filter(({ id }) => id.endsWith('-link'))
                .map(({ id, computed }) => {
                    const [background, foreground, , , , , , ringColor, ringStyle, ringWidth] = computed;
                    const transparent = readColor(background)[3] === 0;
                    const ratioOn = (surface) => {
                        const canvas = readColor(surface).slice(0, 3);
                        const ring = composite(readColor(ringColor), canvas);
                        const [low, high] = [luminance(canvas), luminance(ring)].sort((first, second) => first - second);
                        return (high + 0.05) / (low + 0.05);
                    };
                    const ratio = Math.min(ratioOn(row.comparisonCanvas), ratioOn(row.comparisonCardCanvas));
                    return {
                        theme: row.theme,
                        mode: row.mode,
                        scheme: row.scheme,
                        id,
                        state,
                        ringColor,
                        ringStyle,
                        ringWidth,
                        ratio,
                        passed: transparent && foreground === ringColor && ringStyle === 'solid' && Number.parseFloat(ringWidth) >= 2 && ratio >= 3
                    };
                })
        )
    );
findings.push(...materialLinkKeyboardFocus.filter(({ passed }) => !passed));
const materialRootKeyboardFocus = report
    .filter(({ theme }) => materialTheme.test(theme))
    .flatMap((row) =>
        ['focus', 'space-pressed'].flatMap((state) =>
            row.paint[state]
                .filter(({ id }) => !materialLightTheme.test(row.theme) || !id.endsWith('-link'))
                .map(({ id, computed }) => {
                    const [, , , , , , , ringColor, ringStyle, ringWidth, ringOffset] = computed;
                    const ratioOn = (surface) => {
                        const canvas = readColor(surface).slice(0, 3);
                        const ring = composite(readColor(ringColor), canvas);
                        const [low, high] = [luminance(canvas), luminance(ring)].sort((first, second) => first - second);
                        return (high + 0.05) / (low + 0.05);
                    };
                    const ratio = Math.min(ratioOn(row.comparisonCanvas), ratioOn(row.comparisonCardCanvas));
                    return {
                        theme: row.theme,
                        mode: row.mode,
                        scheme: row.scheme,
                        id,
                        state,
                        ringColor,
                        ringStyle,
                        ringWidth,
                        ringOffset,
                        ratio,
                        passed: ringColor === row.materialTextInk && ringStyle === 'solid' && ringWidth === '2px' && Number.parseFloat(ringOffset) >= 2 && ratio >= 3
                    };
                })
        )
    );
const materialRestHoverPress = report
    .filter(({ theme }) => materialTheme.test(theme))
    .flatMap(({ theme, mode, scheme, paint }) =>
        ['rest', 'hover', 'pressed'].flatMap((state) => paint[state].filter(({ computed }) => computed[8] !== 'none' && Number.parseFloat(computed[9]) > 0).map(({ id }) => ({ theme, mode, scheme, state, id })))
    );
const materialForcedColors = report.flatMap(({ theme, mode, scheme, materialForcedColors }) => materialForcedColors.map((check) => ({ theme, mode, scheme, state: 'forced-colors-keyboard-focus', ...check })));
findings.push(...materialRootKeyboardFocus.filter(({ passed }) => !passed), ...materialRestHoverPress, ...materialForcedColors.filter(({ passed }) => !passed));
const nearInvisibleQuietContrast = quietContrast.filter(({ ratio }) => ratio < 2);
const quietContrastWarnings = quietContrast.filter(({ ratio }) => ratio < 4.5);
const summary = {
    contexts: report.length,
    presetCount: presetNames.length,
    archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256,
    quietContrastMinimum: Math.min(...quietContrast.map(({ ratio }) => ratio)),
    nearInvisibleQuietContrast,
    quietContrastWarnings,
    materialLinkKeyboardFocus,
    materialRootKeyboardFocus,
    materialRestHoverPress,
    materialForcedColors,
    severityVariantScenarios: report.reduce((total, row) => total + ids.length * Object.keys(row.frames).length, 0),
    screenshots: report.reduce((total, row) => total + Object.keys(row.frames).length, 0),
    pairs,
    findings,
    limitation: 'This verifies the severity/variant state grid on equivalent host canvases. Inspect unnormalized host differences separately, and review the contact sheets for intended appearance; parity alone is not visual sign-off.'
};
await writeFile(path.join(out, 'button-severity-state-matrix.summary.json'), JSON.stringify(summary, null, 2));
assert.equal(findings.length, 0, 'Contact sheets must reproduce real interaction paint.');
assert.equal(nearInvisibleQuietContrast.length, 0, 'Enabled quiet Contrast labels are effectively invisible. Inspect the reported ratios.');
assert.ok(
    pairs.every((pair) => !pair.computedPaintDifferences.length),
    'CSS and tokenized Button paint differ.'
);
