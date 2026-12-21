/* SplitButton appearance, native action, accessibility and menu matrix on the packed React 19 package. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const severities = ['primary', 'secondary', 'success', 'info', 'warning', 'help', 'danger', 'contrast'];
const variants = [
    ['solid', {}], ['outlined', { outlined: true }], ['text', { text: true }], ['raised', { raised: true }],
    ['raised-text', { raised: true, text: true }], ['rounded', { rounded: true }], ['small', { size: 'small' }], ['large', { size: 'large' }]
];
const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { SplitButton } from '@mantle-ui/react/splitbutton';
import { Button } from '@mantle-ui/react/button';
IMPORT_PRESET
const severities = SEVERITIES;
const variants = VARIANTS;
window.splitEvents = [];
const log = (id, kind, event) => window.splitEvents.push({id, kind, trusted: event?.isTrusted ?? event?.originalEvent?.isTrusted ?? null});
const style=document.createElement('style');
style.textContent='body{margin:0;background:#e8ebee;color:#182230;font-family:system-ui}#split-matrix{background:#e8ebee;color:#182230;padding:16px;box-sizing:border-box;width:1630px}.split-grid{display:grid;grid-template-columns:repeat(8,minmax(180px,1fr));gap:7px}.split-cell{display:grid;justify-items:start;gap:3px;white-space:nowrap;min-width:0}.split-cell small{font:12px system-ui}.split-title{font:700 18px system-ui;margin:12px 0}.split-boxes{display:flex;align-items:center;justify-content:space-between;margin:9px 0}#before,#outside{appearance:none;border:1px solid #6b7280;background:#f8fafc;color:#172033;border-radius:3px}.split-boxes button:focus-visible{outline-offset:3px}#split-matrix .p-button-loading-icon{animation:none!important}';
document.head.append(style);
const actions=(id)=>[
  {label:'First',command:event=>log(id,'first',event)},
  {label:'Unavailable',disabled:true,command:event=>log(id,'disabled-item',event)},
  {label:'Second',command:event=>log(id,'second',event)},
  {separator:true},
  {label:'More',items:[{label:'Child',command:event=>log(id,'child',event)}]}
];
const split=(id, options={})=>h(SplitButton,{id,label:'Save',
 buttonProps:{'aria-label':'Save '+id,'data-half':'main'},
 menuButtonProps:{'aria-label':'More '+id,'data-half':'menu'},
 onShow:()=>log(id,'show'),onHide:()=>log(id,'hide'),onClick:event=>log(id,'main',event),
 model:actions(id), ...options});
function Fixture() {
 const plate=(state)=>h('section',{key:state,id:state+'-gallery'},
   h('h2',{className:'split-title'},state),
   h('div',{className:'split-grid'},...variants.flatMap(([variant,props])=>severities.map(severity=>{
        const id=state+'-'+variant+'-'+severity;
        return h('div',{className:'split-cell',key:id,'data-case':id,'data-section':state},
           h('small',null,variant+' '+severity),
           split(id,{...props,severity:severity==='primary'?undefined:severity,disabled:state==='disabled',loading:state==='loading'}));
   }))));
 return h('main',{id:'split-matrix'},
    h('div',{className:'split-boxes'},h('button',{id:'before',type:'button'},'Before'),split('keyboard'),
       h('div',{dir:'rtl'},split('rtl-outlined',{outlined:true,rounded:true})),
       split('self-menu',{appendTo:'self'}),h('button',{id:'outside',type:'button'},'Outside')),
    h('div',{style:{position:'absolute',top:0,left:'-4000px',width:1,height:1,overflow:'hidden',pointerEvents:'none'},'aria-hidden':true},
       ...variants.flatMap(([variant,props])=>severities.map(severity=>
          h(Button,{...props,key:variant+'-'+severity,label:'Save',tabIndex:-1,
             severity:severity==='primary'?undefined:severity,id:'reference-'+variant+'-'+severity,
             'data-half':'main','data-reference':variant+'-'+severity})))),
    ...['enabled','disabled','loading'].map(plate));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Fixture)));
`.replace('SEVERITIES', JSON.stringify(severities)).replace('VARIANTS', JSON.stringify(variants));
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const packageRoot = process.argv[2];
const smoke = process.env.MANTLE_TEST_SPLITBUTTON_SMOKE === '1';
const baseline = process.env.MANTLE_TEST_V10_STATIC === '1';
const themeCanvases = new Map();

assert.ok(screenshots && packageRoot);
assert.ok(/(?:chrome|chrome-headless-shell)\.exe$/i.test(process.env.MANTLE_TEST_BROWSER ?? ''), 'Set the explicit Chrome executable, never Edge');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
assert.ok(process.env.MANTLE_TEST_VITE_FROM && (smoke || process.env.MANTLE_TEST_FIXED_SCHEME_ONCE === '1'));
const load = createRequire(join(process.env.MANTLE_TEST_VITE_FROM, 'package.json'));

for (const name of ['react', 'react-dom']) {
    assert.match(load(name + '/package.json').version, /^19\./);
}

await mkdir(screenshots, { recursive: true });

const manifest = baseline ? [] : JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const names = baseline ? ['lara-light-indigo'] : ['aura', ...manifest.map(({ name }) => name).filter((name) => name !== 'aura')];

assert.equal(names.length, baseline ? 1 : 59);

const frames = ['rest', 'main-hover', 'menu-hover', 'main-focus', 'menu-focus', 'main-pressed', 'menu-pressed', 'menu-open'];

function inspectPaint(elements) {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    const rgb = (color) => {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);

        return Array.from(canvas.getImageData(0, 0, 1, 1).data);
    };

    const blend = ([r, g, b, alpha], back) => [r, g, b].map((value, i) => value * (alpha / 255) + back[i] * (1 - alpha / 255));
    const luminance = (channels) => channels.reduce((sum, channel, i) => {
        const value = channel / 255;

        return sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    }, 0);

    return elements.map((el) => {
        const css = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        const outer = blend(rgb(getComputedStyle(el.closest('#split-matrix')).backgroundColor), [255, 255, 255]);
        const background = blend(rgb(css.backgroundColor), outer);
        const foreground = blend(rgb(css.color), background);
        const fg = luminance(foreground);
        const bg = luminance(background);
        const radius = [css.borderStartStartRadius, css.borderStartEndRadius, css.borderEndEndRadius, css.borderEndStartRadius];
        const glyph = el.querySelector('svg')?.getBoundingClientRect();

        return {
            id: el.closest('.p-splitbutton')?.id ?? el.id, half: el.dataset.half, disabled: el.disabled,
            color: css.color, background: css.backgroundColor, contrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05),
            radius, border: css.borderInlineEndWidth, shadow: css.boxShadow, outline: css.outlineWidth + ':' + css.outlineColor + ':' + css.outlineStyle,
            width: box.width, height: box.height, image: css.backgroundImage, glyph: glyph ? [glyph.width, glyph.height] : null
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = {};
    const paints = {};
    const errors = [];
    const matrix = page.locator('#split-matrix');

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await matrix.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const canvasKey = theme + '/' + scheme;
    const referenceCanvas = themeCanvases.get(canvasKey);
    const canvas = await matrix.evaluate((el, reference) => {
        el.style.backgroundColor = reference?.background ?? 'var(--mantle-surface-ground, var(--surface-ground, #f5f6f7))';
        el.style.color = reference?.color ?? 'var(--mantle-text-color, var(--text-color, #182230))';
        const style = getComputedStyle(el);

        document.body.style.backgroundColor = style.backgroundColor;
        document.body.style.color = style.color;

        return { background: style.backgroundColor, color: style.color };
    }, referenceCanvas);

    themeCanvases.set(canvasKey, canvas);
    const allCases = severities.length * variants.length;
    const cdp = await page.context().newCDPSession(page);

    const image = async (label, target = matrix) => {
        const file = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');

        if (label === 'menu-open') {
            await page.screenshot({ path: file, animations: 'disabled', clip: { x: 0, y: 0, width: 1640, height: 330 } });
        } else {
            await target.screenshot({ path: file, animations: 'disabled' });
        }

        images[label] = file;
    };

    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const doc = await cdp.send('DOM.getDocument');
    const activeNodes = {};

    for (const half of ['main', 'menu']) {
        const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
            nodeId: doc.root.nodeId, selector: '[data-section="enabled"] [data-half="' + half + '"], [data-reference]'
        });

        assert.equal(nodeIds.length, allCases * 2);
        activeNodes[half] = nodeIds;
    }

    const read = async (name, selector, threshold) => {
        const measured = await page.locator(selector).evaluateAll(inspectPaint);
        const references = await page.locator('[data-reference]').evaluateAll(inspectPaint);
        const statesWithReference = new Set(['rest', 'main-hover', 'menu-hover', 'main-pressed', 'menu-pressed']);

        if (!baseline && statesWithReference.has(name)) {
            for (const [variant] of variants) {
                for (const half of name === 'rest' ? ['main', 'menu'] : [name.split('-')[0]]) {
                    for (const severity of ['contrast', ...(name.endsWith('pressed') ? ['primary'] : [])]) {
                        const split = measured.find((row) => row.id === 'enabled-' + variant + '-' + severity && row.half === half);
                        const button = references.find((row) => row.id === 'reference-' + variant + '-' + severity);

                        assert.ok(split && button, 'Missing calibrated SplitButton paint pair');

                        if (split.color !== button.color || (severity === 'contrast' && split.background !== button.background)) {
                            findings.push({ kind: 'child-button-paint', frame: name, id: split.id, half,
                                actual: [split.color, split.background], expected: [button.color, button.background] });
                        }
                    }
                }
            }
        }

        paints[name] = { count: measured.length, digest: createHash('sha256').update(JSON.stringify(measured)).digest('hex') };

        for (const sample of measured) {
            const minimum = threshold ?? (sample.half === 'main' ? 4.5 : 3);

            if (!sample.disabled && !sample.id.startsWith('loading-') && (sample.image !== 'none' || sample.contrast < minimum)) {
                const reference = references.find(({ id }) => id === sample.id.replace(/^enabled-/, 'reference-'));

                findings.push({ kind: 'paint-contrast', frame: name, id: sample.id, half: sample.half, ratio: sample.contrast,
                    minimum, image: sample.image, referenceRatio: reference?.contrast ?? null,
                    sharedChildPaint: Boolean(reference && reference.color === sample.color && reference.background === sample.background && reference.image === sample.image) });
            }
        }
    };

    await read('rest', '[data-case] [data-half]');
    const glyphs = await page.locator('[data-section="enabled"] [data-half="menu"]').evaluateAll(inspectPaint);
    const iconSizes = Object.fromEntries(variants.map(([variant]) => [variant, glyphs.find(({ id }) => id === 'enabled-' + variant + '-primary')?.glyph]));

    if (!baseline) {
        for (const glyph of glyphs) {
            if (!glyph.glyph || Math.abs(glyph.glyph[0] - glyph.glyph[1]) > 0.1) {
                findings.push({ kind: 'menu-glyph-aspect', id: glyph.id, size: glyph.glyph });
            }
        }
    }

    await image('rest');

    for (const [state, flags] of [['hover', ['hover']], ['focus', ['focus', 'focus-visible']], ['pressed', ['hover', 'active']]]) {
        for (const half of ['main', 'menu']) {
            const nodes = activeNodes[half];
            const name = half + '-' + state;

            await Promise.all(nodes.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: flags })));
            await read(name, '[data-section="enabled"] [data-half="' + half + '"]');
            await image(name, page.locator('#enabled-gallery'));
            await Promise.all(nodes.map((nodeId) => cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
        }
    }

    if (!baseline) {
        const owner = page.locator('#enabled-solid-primary');
        const custom = owner.locator('[data-half="main"]');

        await owner.evaluate((node) => {
            node.style.setProperty('--mantle-splitbutton-button-color', 'rgb(81, 31, 76)');
            node.style.setProperty('--mantle-splitbutton-button-active-color', 'rgb(7, 15, 33)');
        });
        assert.equal(await custom.evaluate((node) => getComputedStyle(node).color), 'rgb(81, 31, 76)');
        const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
            nodeId: doc.root.nodeId, selector: '#enabled-solid-primary [data-half="main"]'
        });

        assert.equal(nodeIds.length, 1);
        await cdp.send('CSS.forcePseudoState', { nodeId: nodeIds[0], forcedPseudoClasses: ['hover', 'active'] });
        const activeColor = await custom.evaluate((node) => getComputedStyle(node).color);

        if (activeColor !== 'rgb(7, 15, 33)') {
            findings.push({ kind: 'custom-active-foreground', color: activeColor });
        }

        await cdp.send('CSS.forcePseudoState', { nodeId: nodeIds[0], forcedPseudoClasses: [] });
        await owner.evaluate((node) => {
            node.style.removeProperty('--mantle-splitbutton-button-color');
            node.style.removeProperty('--mantle-splitbutton-button-active-color');
        });
    }

    await cdp.detach();

    const geometry = await page.locator('[data-case], #rtl-outlined').evaluateAll((nodes) => nodes.map((node) => {
        const main = node.querySelector('[data-half="main"]');
        const menu = node.querySelector('[data-half="menu"]');
        const a = main.getBoundingClientRect();
        const b = menu.getBoundingClientRect();
        const dir = getComputedStyle(main).direction;
        const aStyle = getComputedStyle(main);
        const bStyle = getComputedStyle(menu);

        return {
            id: main.closest('.p-splitbutton').id,
            blocked: [main.disabled, menu.disabled],
            spinner: Boolean(main.querySelector('.p-button-loading-icon')),
            delta: dir === 'rtl' ? a.left - b.right : b.left - a.right,
            heights: [a.height,b.height],
            seam: [aStyle.borderStartEndRadius, aStyle.borderEndEndRadius, bStyle.borderStartStartRadius, bStyle.borderEndStartRadius],
            outer: [aStyle.borderStartStartRadius, bStyle.borderStartEndRadius]
        };
    }));

    assert.equal(geometry.length, allCases * 3 + 1);

    for (const item of geometry) {
        const isDisabled = item.id.startsWith('disabled-');
        const isLoading = item.id.startsWith('loading-');

        assert.deepEqual(item.blocked, [isDisabled || isLoading, isDisabled], item.id);
        assert.equal(item.spinner, isLoading, item.id);

        if (Math.abs(item.delta) > 1 || Math.abs(item.heights[0] - item.heights[1]) > 1 || item.seam.some((radius) => parseFloat(radius) !== 0)) {
            findings.push({ kind: 'split-seam-geometry', ...item });
        }
    }

    const referenceRound = await page.locator('#reference-rounded-primary').evaluate((node) => getComputedStyle(node).borderStartStartRadius);

    for (const severity of severities) {
        const solid = geometry.find(({ id }) => id === 'enabled-solid-' + severity);
        const round = geometry.find(({ id }) => id === 'enabled-rounded-' + severity);
        const small = geometry.find(({ id }) => id === 'enabled-small-' + severity);
        const large = geometry.find(({ id }) => id === 'enabled-large-' + severity);

        if (round.outer.some((radius, index) => parseFloat(radius) <= parseFloat(solid.outer[index]) || (!baseline && radius !== referenceRound))) {
            findings.push({ kind: 'rounded-outer-radius', severity, solid: solid.outer, rounded: round.outer });
        }

        if (!(small.heights[0] < solid.heights[0] && solid.heights[0] < large.heights[0])) {
            findings.push({ kind: 'split-size-order', severity, small: small.heights, solid: solid.heights, large: large.heights });
        }
    }

    const bulk = await page.locator('[data-case] [data-half="main"]').evaluateAll((buttons) => {
        const checkpoint = window.splitEvents.length;

        buttons.forEach((button) => button.click());

        return window.splitEvents.slice(checkpoint);
    });

    assert.equal(bulk.length, allCases);
    assert.ok(bulk.every((event) => event.id.startsWith('enabled-') && event.kind === 'main'));
    assert.equal(new Set(bulk.map(({ id }) => id)).size, allCases);

    const primary = page.locator('#keyboard [data-half="main"]');
    const trigger = page.locator('#keyboard [data-half="menu"]');
    const panel = page.locator('#keyboard_overlay');
    const events = () => page.evaluate(() => window.splitEvents.filter((row) => row.id === 'keyboard'));
    const snapshotFocus = () => page.evaluate(() => ({
        id: document.activeElement?.id, half: document.activeElement?.getAttribute('data-half'), owner: document.activeElement?.closest('.p-splitbutton')?.id
    }));

    const waitOpen = async () => {
        await panel.waitFor({ state: 'visible', timeout: 1500 });
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        assert.equal(await trigger.getAttribute('aria-controls'), 'keyboard_overlay');
    };

    const waitClosed = async () => {
        await panel.waitFor({ state: 'hidden', timeout: 1500 });
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    };

    const tryVehicle = async (name, action) => {
        try {
            await action();
        } catch (error) {
            findings.push({ kind: 'split-menu-journey', name, error: String(error.message).split('\n').slice(0, 5).join(' ') });
            await page.locator('#outside').click();
            await panel.waitFor({ state: 'hidden', timeout: 1500 }).catch(() => undefined);
        }
    };

    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await primary.evaluate((el) => el === document.activeElement && el.matches(':focus-visible')));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await primary.click();
    assert.equal((await events()).filter(({ kind, trusted }) => kind === 'main' && trusted).length, 3);

    await primary.focus();
    await page.keyboard.press('Tab');
    assert.ok(await trigger.evaluate((el) => el === document.activeElement && el.matches(':focus-visible')));
    const activeMenuItem = () => panel.evaluate((node) => {
        const active = document.activeElement;
        const id = active?.getAttribute('aria-activedescendant') ?? node.querySelector('[aria-activedescendant]')?.getAttribute('aria-activedescendant');
        const item = id ? document.getElementById(id) : active?.closest('[role="menuitem"]');

        return item?.querySelector('.p-menuitem-text')?.textContent?.trim() ?? item?.textContent?.trim() ?? null;
    });
    let overlayPixelsVerified = false;

    for (const key of ['Enter', 'Space', 'ArrowDown', 'ArrowUp']) {
        await tryVehicle(key + ' open / Escape close', async () => {
            await trigger.focus();
            await page.keyboard.press(key);
            await waitOpen();

            if (!overlayPixelsVerified) {
                await image('menu-open');
                overlayPixelsVerified = true;
            }

            if (key === 'ArrowDown' || key === 'ArrowUp') {
                const expected = key === 'ArrowDown' ? 'First' : 'More';
                const actual = await activeMenuItem();

                if (expected !== actual) {
                    findings.push({ kind: 'split-trigger-initial-item', key, expected, actual });
                }
            }

            await page.keyboard.press('Escape');
            await waitClosed();
            const focus = await snapshotFocus();

            assert.deepEqual([focus.owner, focus.half], ['keyboard', 'menu'], 'Escape did not return focus to menu button');
        });
    }

    if (!overlayPixelsVerified) {
        findings.push({ kind: 'split-menu-image-missing' });
        await image('menu-open');
    }

    await tryVehicle('menu keyboard navigation and selection', async () => {
        const checkpoint = (await events()).length;

        await trigger.focus();
        await page.keyboard.press('ArrowDown');
        await waitOpen();

        for (const [key, expected] of [['Home','First'], ['ArrowUp','More'], ['ArrowDown','First'], ['ArrowDown','Second'], ['End','More'], ['Home','First']]) {
            await page.keyboard.press(key);
            const actual = await activeMenuItem();

            if (expected !== actual) findings.push({ kind: 'split-item-keyboard-focus', key, expected, actual });
        }

        await page.keyboard.press('Enter');
        await waitClosed();
        const actual = (await events()).slice(checkpoint).map(({ kind }) => kind);
        const focus = await snapshotFocus();

        assert.deepEqual(actual, ['show', 'first', 'hide']);
        assert.deepEqual([focus.owner, focus.half], ['keyboard', 'menu'], 'Keyboard selection did not restore trigger focus');
    });
    await tryVehicle('select item / callbacks', async () => {
        const before = (await events()).length;

        await trigger.click();
        await waitOpen();
        await panel.getByRole('menuitem', { name: 'Unavailable' }).click({ force: true });
        assert.equal(await panel.isVisible(), true);
        await panel.getByRole('menuitem', { name: 'Second' }).click();
        await waitClosed();
        const actual = (await events()).slice(before).map(({ kind }) => kind);

        assert.deepEqual(actual, ['show', 'second', 'hide']);
    });
    await tryVehicle('outside dismissal', async () => {
        await trigger.click();
        await waitOpen();
        assert.equal(await panel.evaluate((element) => element.parentElement === document.body), true);
        await page.locator('#outside').click();
        await waitClosed();
    });

    const localTrigger = page.locator('#self-menu [data-half="menu"]');
    const localPanel = page.locator('#self-menu_overlay');

    await localTrigger.click();
    await localPanel.waitFor({ state: 'visible' });
    assert.equal(await localPanel.evaluate((node) => Boolean(node.closest('#self-menu'))), true);
    await page.keyboard.press('Escape');
    await localPanel.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);

    return { images, paints, geometry, findings, canvas, iconSizes, overlayPixelsVerified, bulkClicks: bulk.length };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'splitbutton-matrix', presetNames: smoke ? ['aura'] : names, v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 1640, height: 900 }, deviceScaleFactor: 1 } });

assert.equal(report.length, baseline ? 1 : smoke ? 4 : 120);
assertPackedFrames(report, frames, ({ images }) => images);

const pairs = report.filter(({ mode }) => mode === 'static').map((classic) => {
    const runtime = report.find((row) => row.mode === 'runtime' && row.theme === classic.theme && row.scheme === classic.scheme);

    assert.ok(runtime);
    const unequal = Object.keys(classic.paints).filter((name) => JSON.stringify(classic.paints[name]) !== JSON.stringify(runtime.paints[name]));

    return { theme: classic.theme, scheme: classic.scheme, unequal, geometry: JSON.stringify(classic.geometry) === JSON.stringify(runtime.geometry) };
});

const digest = async (file) => createHash('sha256').update(await readFile(file)).digest('hex');
const imageDiffs = [];

for (const classic of report.filter(({ mode }) => mode === 'static')) {
    const runtime = report.find((row) => row.mode === 'runtime' && row.theme === classic.theme && row.scheme === classic.scheme);

    for (const frame of frames) {
        if ((await digest(classic.images[frame])) !== (await digest(runtime.images[frame]))) {
            imageDiffs.push({ theme: classic.theme, scheme: classic.scheme, frame, classic: classic.images[frame], runtime: runtime.images[frame] });
        }
    }
}

const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const summary = { contexts: report.length, screenshots: report.length * frames.length, nativePrimaryActions: report.reduce((total, row) => total + row.bulkClicks + 3, 0), pairs, imageDiffs, findings };

await writeFile(join(screenshots, 'splitbutton-summary.json'), JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, consoleFindings: findings.length, appearancePairs: pairs.length }) + '\n');

if (process.env.MANTLE_TEST_SPLITBUTTON_REGRESSION === '1') {
    const required = new Set(['rounded-outer-radius', 'menu-glyph-aspect', 'child-button-paint',
        'custom-active-foreground', 'split-seam-geometry', 'split-size-order', 'split-menu-journey', 'split-menu-image-missing']);
    const regressions = findings.filter(({ kind }) => required.has(kind));

    assert.deepEqual(regressions.slice(0, 3), [], 'See splitbutton-summary.json for the scoped regression checks');
}

if (process.env.MANTLE_TEST_SPLITBUTTON_OBSERVE !== '1') {
    assert.equal(findings.length, 0, 'See splitbutton-summary.json for findings');
    assert.ok(pairs.every(({ unequal, geometry }) => !unequal.length && geometry === true), 'See splitbutton-summary.json for CSS/token differences');
}