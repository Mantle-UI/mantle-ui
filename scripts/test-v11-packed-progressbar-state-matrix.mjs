import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
const oldPackage = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS to an audit directory.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable), 'Use explicit non-Edge Chromium.');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(output, { recursive: true });

const css = [
    'html,body{margin:0;background:var(--audit-surface,#fff);}',
    '#audit{display:grid;grid-template-columns:repeat(2,340px);gap:14px;padding:24px;width:max-content;font:14px Arial,sans-serif;}',
    '.audit-column{display:grid;justify-items:stretch;align-content:start;gap:8px;}',
    '.audit-column > [role=progressbar]{width:320px;}',
    '.audit-column > [data-case=overlap]{width:123px;}',
    '.audit-column > [data-case=indeterminate]{width:320px;}',
    '.app-unstyled{display:block;height:18px;background:#d6e7ea;overflow:hidden;}',
    '.app-unstyled [data-part=fill]{display:block;height:100%;background:#19536a;color:white;}',
    '#progress-name,#probe-anchor,#probe-done,#to-zero,#to-last,#to-rtl{position:fixed;top:2px;left:2px;opacity:0;width:2px;height:2px;}'
].join('\n');

const fixture = [
    "import { createElement as h, useState, createRef, version } from 'react';",
    "import { version as domVersion } from 'react-dom';",
    "import { createRoot } from 'react-dom/client';",
    "import { ProgressBar } from '@mantle-ui/react/progressbar';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    'const config=[PRESET,null][0];',
    "const sheet=document.createElement('style'); sheet.textContent=" + JSON.stringify(css) + '; document.head.append(sheet);',
    'const dynamicRef=createRef(); window.progressAudit={runtime:[version,domVersion],getElement:()=>dynamicRef.current?.getElement(),getValue:()=>dynamicRef.current?.props.value};',
    "const data=[['zero',0],['one',1],['quarter',25],['half',50],['last',99],['complete',100],['numeric-string','37'],['no-label',39],['missing',null],['template',40],['overlap',42],['indeterminate',51]];",
    "const props=(id,name,rest={})=>({...rest,'data-case':id,'aria-label':name,pt:{root:{'data-pt':'root'},value:{'data-part':'fill'},label:({props})=>({'data-part':'label','data-pt-value':String(props.value)}),container:{'data-part':'indeterminate'}}});",
    "function body(column){return data.map(([id,value])=>{const step=id==='template'||id==='overlap'; const body=step?(number)=>h('b',{'data-template':'true'},number+(id==='overlap'?'/100 saved':'/100')):undefined;",
    "const options={key:id,value,showValue:id!=='no-label',unit:id==='numeric-string'?' points':'%',mode:id==='indeterminate'?'indeterminate':'determinate',displayValueTemplate:body};",
    "return h(ProgressBar,props(id,column+' '+id,options));});}",
    "function Demo(){const [value,setValue]=useState(47);const [direction,setDirection]=useState('ltr');",
    "const tokens={root:{background:'#d9eff6',height:'24px'},value:{background:'#153c60'},label:{color:'#ffffff'}};",
    "const scoped=config?{dt:tokens}:{style:{'--mantle-progressbar-root-background':'#d9eff6','--mantle-progressbar-root-height':'24px','--mantle-progressbar-value-background':'#153c60','--mantle-progressbar-label-color':'#ffffff'}};",
    "return h('main',{id:'audit'},h('div',{className:'audit-column',dir:'ltr','data-column':'ltr'},...body('ltr')),",
    "h('div',{className:'audit-column',dir:'rtl','data-column':'rtl'},...body('rtl')),",
    "h('div',{className:'audit-column','data-column':'custom'},",
    "h(ProgressBar,props('scope','Scoped tokens',{...scoped,value:65})),",
    "h(ProgressBar,props('color','Explicit fill',{...scoped,value:65,color:'#15374c'})),",
    "h(ProgressBar,props('outside','Unchanged sibling',{value:65})),",
    "h(ProgressBar,props('bare','App controls',{value:33,unstyled:true,className:'app-unstyled'}))),",
    "h('div',{className:'audit-column',dir:direction,'data-column':'live'},",
    "h('span',{id:'progress-name'},'Import progress'),",
    "h('button',{id:'probe-anchor',type:'button'},'Before status'),",
    "h(ProgressBar,props('live',undefined,{ref:dynamicRef,value,'aria-labelledby':'progress-name','aria-valuetext':value+' of 100 files'})),",
    "h('button',{id:'probe-done',type:'button'},'After status'),",
    "h('button',{id:'to-zero',type:'button',onClick:()=>setValue(0)},'Reset import'),",
    "h('button',{id:'to-last',type:'button',onClick:()=>setValue(100)},'Complete import'),",
    "h('button',{id:'to-rtl',type:'button',onClick:()=>setDirection('rtl')},'Read right to left')));}",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:config,cssTransition:true,ripple:false}},h(Demo)));"
].join('\n');

const surfaces = new Map();
const measure = (locator) =>
    locator.evaluate((element) => {
        const root = element.getBoundingClientRect();
        const value = element.querySelector('[data-part="fill"]');
        const fill = value.getBoundingClientRect();
        const label = element.querySelector('[data-part="label"]');
        const font = label && getComputedStyle(label);
        const box = label?.getBoundingClientRect();
        const cs = getComputedStyle(element);
        const css = getComputedStyle(value);
        return {
            width: root.width,
            height: root.height,
            fillWidth: fill.width,
            left: fill.left - root.left,
            right: root.right - fill.right,
            rootPaint: cs.backgroundColor,
            fillPaint: css.backgroundColor,
            transition: css.transitionDuration,
            direction: cs.direction,
            aria: [element.getAttribute('aria-valuemin'), element.getAttribute('aria-valuenow'), element.getAttribute('aria-valuemax')],
            ...(label && {
                caption: {
                    text: label.textContent,
                    ink: font.color,
                    background: font.backgroundColor,
                    width: box.width,
                    location: label.parentElement.className.split(' ').find((name) => name.startsWith('p-progressbar-label-overlay-')) ?? 'inside-fill',
                    left: box.left - root.left,
                    right: root.right - box.right,
                    fontWeight: font.fontWeight,
                    fontSize: font.fontSize,
                    clipped: label.scrollWidth > label.clientWidth + 1
                }
            })
        };
    });
const get = (page, column, id) => page.locator('[data-column="' + column + '"] [data-case="' + id + '"]');
const rangeValues = { zero: 0, one: 1, quarter: 25, half: 50, last: 99, complete: 100, 'numeric-string': 37, 'no-label': 39, template: 40, overlap: 42 };
const labelOf = { 'numeric-string': '37 points', template: '40/100', overlap: '42/100 saved' };

const readColor = (value) => {
    const matches = /^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\s*\)$/.exec(value);
    const srgb = /^color\(srgb\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)(?:\s*\/\s*([-\d.]+))?\s*\)$/.exec(value);
    const result = matches ?? srgb;
    assert.ok(result, 'Unsupported browser color: ' + value);
    return result
        .slice(1, 4)
        .map((channel) => Number(channel) * (matches ? 1 : 255))
        .concat(Number(result[4] ?? 1));
};
const over = (color, surface) => color.slice(0, 3).map((channel, i) => channel * color[3] + surface[i] * (1 - color[3]));
const luminance = (rgb) =>
    rgb.slice(0, 3).reduce((sum, channel, i) => {
        const value = channel / 255;
        return sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    }, 0);

function contrast(paint, host) {
    const track = over(readColor(paint.rootPaint), readColor(host));
    const fill = over(readColor(paint.fillPaint), track);
    let bases = [fill];
    if (paint.caption.location.endsWith('overlap')) {
        bases = [track, fill];
    } else if (paint.caption.location.endsWith('track')) {
        bases = [track];
    }
    return Math.min(
        ...bases.map((base) => {
            const background = over(readColor(paint.caption.background), base);
            const text = over(readColor(paint.caption.ink), background);
            const a = luminance(text) + 0.05;
            const b = luminance(background) + 0.05;
            return Math.max(a, b) / Math.min(a, b);
        })
    );
}

function captionMinimum(paint) {
    const size = Number.parseFloat(paint.caption.fontSize);
    const weight = Number.parseInt(paint.caption.fontWeight, 10);
    return size >= 24 || (size >= 18.666 && weight >= 700) ? 3 : 4.5;
}

const freeze = (page, time) =>
    page.locator('#audit').evaluate(async (element, time) => {
        const animations = element.getAnimations({ subtree: true }).filter((animation) => animation.animationName?.includes('progressbar-indeterminate'));
        await Promise.all(
            animations.map(async (animation) => {
                animation.pause();
                await animation.ready;
                animation.currentTime = time;
            })
        );
        return animations.length;
    }, time);

const motion = (locator) =>
    locator.locator('[data-part="fill"]').evaluate((fill) => {
        const part = (pseudo) => {
            const style = getComputedStyle(fill, pseudo);
            return { left: style.left, right: style.right, animation: style.animationName, duration: style.animationDuration, content: style.content, ink: style.backgroundColor };
        };
        return { before: part('::before'), after: part('::after'), transition: getComputedStyle(fill).transitionDuration };
    });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    const paints = {};
    const captions = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#audit').waitFor();
    assert.ok((await page.evaluate(() => window.progressAudit.runtime)).every((version) => /^19\./.test(version)));
    await page.evaluate(() => document.fonts.ready);

    const mark = [theme, scheme, mode].join('-');
    const key = [theme, scheme].join('/');
    if (mode !== 'runtime') {
        const surface = await page.evaluate((oldPackage) => {
            const probe = document.createElement('span');
            probe.style.color = oldPackage ? 'var(--surface-ground, Canvas)' : 'var(--mantle-surface-ground, Canvas)';
            document.body.append(probe);
            const color = getComputedStyle(probe).color;
            probe.remove();
            return color;
        }, oldPackage);
        surfaces.set(key, surface);
    }
    const surface = surfaces.get(key);
    assert.ok(surface, 'The static appearance produces the reference host.');
    await page.evaluate((surface) => document.documentElement.style.setProperty('--audit-surface', surface), surface);

    const snapshot = async (label) => {
        const file = mark + '-' + label + '.png';
        const bytes = await page.locator('#audit').screenshot({ path: path.join(output, file), caret: 'hide' });
        snapshots[label] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    };
    const normalTransition = (await measure(get(page, 'ltr', 'half'))).transition;
    const count = await freeze(page, 400);
    assert.equal(count, 4, 'Both pseudo bars animate in both directions.');
    const motions = { early: await motion(get(page, 'ltr', 'indeterminate')) };
    await snapshot('early');
    await freeze(page, 1200);
    motions.late = await motion(get(page, 'ltr', 'indeterminate'));
    assert.notEqual(motions.early.before.left, motions.late.before.left, 'Deterministic time moves the indeterminate fill.');
    await snapshot('late');

    for (const column of ['ltr', 'rtl']) {
        for (const [id, value] of Object.entries(rangeValues)) {
            const root = get(page, column, id);
            const paint = await measure(root);
            assert.equal(paint.direction, column);
            assert.deepEqual(paint.aria, ['0', String(value), '100']);
            if (!oldPackage) {
                assert.ok(Math.abs((paint.fillWidth / paint.width) * 100 - value) < 0.6, column + '/' + id + ' uses exact 0..100 visual width.');
                assert.ok(Math.abs(column === 'rtl' ? paint.right : paint.left) < 1, column + '/' + id + ' fill starts at the logical leading edge.');
            }
            if (id === 'no-label') {
                assert.equal(paint.caption, undefined);
            } else {
                assert.equal(paint.caption?.text, labelOf[id] ?? value + '%');
                if (!oldPackage) {
                    assert.ok(paint.caption.left >= -1 && paint.caption.right >= -1 && !paint.caption.clipped, column + '/' + id + ' complete caption remains in view: ' + JSON.stringify(paint.caption));
                }
                captions.push({ column, id, threshold: captionMinimum(paint), actual: contrast(paint, surface) });
            }
            paints[column + '/' + id] = paint;
        }
        assert.equal(await get(page, column, 'missing').getAttribute('aria-valuenow'), null);
        assert.equal(await get(page, column, 'missing').locator('[data-part="label"]').count(), 0);
        const spinner = get(page, column, 'indeterminate');
        assert.equal(await spinner.getAttribute('aria-valuenow'), null, 'Indeterminate has no invented value.');
        assert.equal(await spinner.locator('[data-part="label"]').count(), 0);
        assert.equal(await spinner.locator('[data-part="indeterminate"]').count(), 1);
    }
    if (!oldPackage) {
        for (const column of ['ltr', 'rtl']) {
            assert.ok(paints[column + '/zero'].caption.location.endsWith('-track'));
            assert.ok(paints[column + '/one'].caption.location.endsWith('-track'));
            assert.ok(paints[column + '/complete'].caption.location.endsWith('-fill'));
            assert.ok(paints[column + '/overlap'].caption.location.endsWith('-track-overlap'));
        }
    }
    assert.equal(await get(page, 'ltr', 'template').locator('b[data-template="true"]').textContent(), '40/100');
    assert.equal(await get(page, 'ltr', 'template').locator('[data-part="label"]').getAttribute('data-pt-value'), '40');
    assert.match(await get(page, 'ltr', 'half').ariaSnapshot(), /progressbar "ltr half"/);
    assert.match(await get(page, 'rtl', 'indeterminate').ariaSnapshot(), /progressbar "rtl indeterminate"/);

    const live = get(page, 'live', 'live');
    assert.ok(await live.evaluate((element) => element === window.progressAudit.getElement() && window.progressAudit.getValue() === 47));
    assert.match(await live.ariaSnapshot(), /progressbar "Import progress"/);
    await page.locator('#probe-anchor').evaluate((element) => element.focus({ preventScroll: true }));
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'probe-done', 'A readonly progress indicator does not create a tab stop.');
    await page.locator('#to-zero').evaluate((element) => element.focus());
    await page.keyboard.press('Enter');
    assert.equal(await live.getAttribute('aria-valuenow'), '0');
    assert.equal(await live.getAttribute('aria-valuetext'), '0 of 100 files');
    await page.locator('#to-last').evaluate((element) => element.focus());
    await page.keyboard.press('Space');
    assert.equal(await live.getAttribute('aria-valuenow'), '100');
    assert.equal(await live.getAttribute('aria-valuetext'), '100 of 100 files');
    await page.locator('#to-rtl').evaluate((element) => element.focus());
    await page.keyboard.press('Enter');
    assert.equal(await live.evaluate((element) => getComputedStyle(element).direction), 'rtl');
    await live.evaluate(() => new Promise((resolve) => setTimeout(resolve, 1100)));
    paints.live = await measure(live);
    if (!oldPackage) {
        assert.ok(Math.abs(paints.live.fillWidth - paints.live.width) <= 1, 'Real document update paints the full range endpoint.');
    }

    for (const id of ['scope', 'color', 'outside', 'bare']) {
        paints['custom/' + id] = await measure(get(page, 'custom', id));
    }
    if (!oldPackage) {
        assert.equal(paints['custom/scope'].fillPaint, 'rgb(21, 60, 96)');
        assert.equal(paints['custom/scope'].rootPaint, 'rgb(217, 239, 246)');
        assert.equal(paints['custom/scope'].height, 24);
        assert.notEqual(paints['custom/outside'].rootPaint, paints['custom/scope'].rootPaint, 'Override does not affect a default sibling.');
        if (mode === 'runtime') {
            assert.ok(await get(page, 'custom', 'scope').getAttribute('data-mantle-theme-instance'), 'Actual dt instance scope.');
        }
    }
    assert.equal(paints['custom/color'].fillPaint, 'rgb(21, 55, 76)', 'Explicit color prop wins.');
    assert.equal(paints['custom/bare'].fillPaint, 'rgb(25, 83, 106)', 'Unstyled supports app-owned paint.');
    assert.equal(await get(page, 'custom', 'bare').evaluate((element) => element.classList.contains('app-unstyled') && !element.classList.contains('p-progressbar')), true);
    await freeze(page, 600);
    await snapshot('value-complete');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const afterMedia = await freeze(page, 600);
    motions.reduced = await motion(get(page, 'ltr', 'indeterminate'));
    motions.reducedDeterminateTransition = (await measure(get(page, 'ltr', 'half'))).transition;
    motions.normalDeterminateTransition = normalTransition;
    await snapshot('reduced-motion');
    assert.deepEqual(errors, []);
    return { surface, snapshots, paints, captions, motions, animationsStillRunningUnderReducedPreference: afterMedia };
}

const named = oldPackage ? [] : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
if (!oldPackage) {
    assert.equal(named.length, 58);
}
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named.sort()];
const result = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'progressbar-component-state-matrix',
    presetNames,
    v10CssPath: process.env.MANTLE_TEST_V10_THEME_CSS,
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    pageOptions: { viewport: { width: 830, height: 900 }, deviceScaleFactor: 1 }
});

const pairs = result
    .filter(({ mode }) => mode === 'static')
    .map((css) => {
        const runtime = result.find((row) => row.theme === css.theme && row.scheme === css.scheme && row.mode === 'runtime');
        assert.ok(runtime);
        return {
            theme: css.theme,
            scheme: css.scheme,
            pixels: Object.keys(css.snapshots).filter((label) => css.snapshots[label].sha256 !== runtime.snapshots[label].sha256),
            paint: Object.keys(css.paints).filter((label) => JSON.stringify(css.paints[label]) !== JSON.stringify(runtime.paints[label])),
            motion: JSON.stringify(css.motions) !== JSON.stringify(runtime.motions)
        };
    });
const lowCaptions = result.flatMap(({ theme, mode, scheme, captions }) => captions.filter(({ actual, threshold }) => actual < threshold).map((entry) => ({ theme, mode, scheme, ...entry })));
const reducedAnimations = result
    .filter((row) => row.animationsStillRunningUnderReducedPreference > 0)
    .map(({ theme, mode, scheme, animationsStillRunningUnderReducedPreference }) => ({ theme, mode, scheme, animationsStillRunningUnderReducedPreference }));
const summary = { archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256, contexts: result.length, screenshots: result.reduce((sum, row) => sum + Object.keys(row.snapshots).length, 0), pairs, lowCaptions, reducedAnimations };
await writeFile(path.join(output, 'progressbar-state-matrix.summary.json'), JSON.stringify(summary, null, 2));
if (!oldPackage) {
    assert.equal(pairs.filter((pair) => pair.paint.length || pair.motion).length, 0, 'Classic/runtime ProgressBar computed paint or animations differ.');
}
