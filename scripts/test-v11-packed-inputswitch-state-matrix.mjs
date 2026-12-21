/* InputSwitch: installed-package interaction and paint across every shipped theme. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { InputSwitch } from '@mantle-ui/react/inputswitch';
import { definePreset } from '@mantle-ui/react/themes';
IMPORT_PRESET
const selected = PRESET, custom = {
    root: {width:'64px',height:'32px',background:'#26435e',hoverBackground:'#20384e',
        checkedBackground:'#71377a', checkedHoverBackground:'#582462',invalidBorderColor:'#c31946',
        handleBackground:'#f9edaa',checkedHandleBackground:'#ffdec1',disabledOpacity:'0.3'},
    handle:{size:'20px',offset:'6px',borderRadius:'3px'}
};
const alternate = selected ? {preset:definePreset(selected.preset,{components:{inputswitch:custom}})} : undefined;
const statics = selected ? {} : Object.fromEntries(Object.entries(custom).flatMap(([part,entries]) => Object.entries(entries).map(([key,value]) =>
    ['--mantle-inputswitch-'+part+'-'+key.replace(/[A-Z]/g,match=>'-'+match.toLowerCase()),value])));
const style=document.createElement('style');
style.textContent='body{margin:0}#capture{width:930px;padding:24px;box-sizing:border-box;font:14px/1.3 system-ui;background:var(--mantle-content-background,var(--surface-card,#fff));color:var(--mantle-text-color,var(--text-color,#202026))}'
    +'.shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-block:12px 23px}.cell{display:grid;justify-items:start;gap:8px;align-content:start;margin-bottom:6px}'
    +'h2{font-size:15px;margin-block:12px}.action{display:flex;align-items:center;gap:18px;margin:12px 0 0}.action button{font:14px system-ui}';
document.head.append(style);
window.switchProof={change:[],focus:[],blur:[],submissions:[],auto:null,ref:null,toggles:[]};
const combos=['ltr','rtl'].flatMap(dir => [false,true].flatMap(invalid => [false,true].flatMap(disabled =>
    [false,true].map(checked=>({dir,invalid,disabled,checked,id:[dir,invalid?'invalid':'valid',disabled?'disabled':'enabled',checked?'on':'off'].join('-')})))));
function SwitchCase({id,title,direction,options}) {
    const [checked,setChecked] = useState(Boolean(options.checked));

    return h('div',{dir:direction,className:'cell'}, h('label',{id:id+'-label',htmlFor:id+'-input'},title),
        h(InputSwitch,{...options,id,inputId:id+'-input','data-audit-switch':id,checked,onChange:event=>{
            window.switchProof.toggles.push({id,value:event.value,trusted:event.originalEvent.isTrusted});
            setChecked(event.value);
        }}));
}
const cell=(id,title,direction,options)=>h(SwitchCase,{key:id,id,title,direction,options});
const shelf=(dir)=>h('section',{dir},h('h2',null,dir.toUpperCase()),h('div',{className:'shelf'},
    ...combos.filter(row=>row.dir===dir).map(({id,invalid,disabled,checked})=>cell(id,
        [checked?'On':'Off',invalid?'invalid':'valid',disabled?'disabled':'enabled'].join(' '),dir,{invalid,disabled,checked}))));
let ref, inputRef;
function App() {
    const [value,setValue]=useState('no');
    return h(MantleProvider,{themeMode:'controlled',value:{theme:selected}},
        h('main',{id:'capture'},shelf('ltr'),shelf('rtl'),
            h('section',null,h('h2',null,'Consumer overrides'),
                h(MantleProvider,{themeMode:'controlled',value:{theme:alternate}},
                    h('div',{className:'shelf',style:statics},
                        cell('custom-off','Off','ltr',{checked:false}),cell('custom-on','On','ltr',{checked:true}),
                        cell('custom-invalid','Invalid','rtl',{invalid:true,'aria-invalid':true}),
                        cell('custom-disabled','Disabled','rtl',{disabled:true,checked:true})))),
            h('form',{id:'workflow',className:'action',onSubmit:event=>{
                event.preventDefault();
                window.switchProof.submissions.push(Object.fromEntries(new FormData(event.currentTarget).entries()));
            }},
                h('button',{id:'before',type:'button'},'Before'),
                h('label',{htmlFor:'workflow-input'},'Remember me'),
                h(InputSwitch,{
                    id:'workflow-switch',inputId:'workflow-input',name:'remember',checked:value,trueValue:'yes',falseValue:'no',
                    ref:node=>{ref=node},inputRef:node=>{inputRef=node},'aria-describedby':'hint',
                    pt:{root:{'data-pt':'root'},input:{'data-pt':'input',value:'remembered'},slider:{'data-pt':'slider'}},
                    onFocus:event=>window.switchProof.focus.push(event.target.id),
                    onBlur:event=>window.switchProof.blur.push(event.target.id),
                    onChange:event=>{
                        window.switchProof.change.push({value:event.value,target:event.target,trusted:event.originalEvent.isTrusted});
                        setValue(event.value);
                    }
                }),
                h('small',{id:'hint'},'Saves this choice'),
                h(InputSwitch,{id:'workflow-disabled',inputId:'workflow-disabled-input',name:'disabled',disabled:true,checked:true,'aria-label':'Disabled choice'}),
                h(InputSwitch,{id:'workflow-preselected',inputId:'workflow-preselected-input',name:'preset',checked:true,'aria-label':'Preselected choice'}),
                h('button',{id:'submit',type:'submit'},'Submit')),
            h('div',{className:'action'},h('button',{id:'focus-via-ref',type:'button',onClick:()=>{
                ref.focus();
                window.switchProof.ref={root:ref.getElement().id,input:ref.getInput().id,combined:inputRef===ref.getInput()};
            }},'Use ref'),
                h(InputSwitch,{id:'unstyled',inputId:'unstyled-input',unstyled:true,'aria-label':'Native unstyled',
                    pt:{input:{'data-pt':'unstyled',style:{accentColor:'rgb(130,20,110)'}}}}),
                h('span',{id:'labelledby'},'Labelled by'),
                h(InputSwitch,{id:'external-label',inputId:'external-label-input','aria-labelledby':'labelledby',tabIndex:-1}),
                h(InputSwitch,{id:'autofocus',inputId:'autofocus-input',autoFocus:true,'aria-label':'Initial focus',
                    onFocus:event=>{window.switchProof.auto=event.target.id}}))));
}
createRoot(document.getElementById('app')).render(h(App));
`;

const packageRoot = process.argv[2];
const browser = process.env.MANTLE_TEST_BROWSER;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const smoke = process.env.MANTLE_TEST_INPUTSWITCH_SMOKE === '1';
const historicalTheme = process.env.MANTLE_TEST_THEMES;
const historicCss = process.env.MANTLE_TEST_V10_CSS_PATH;
const canvases = new Map();
const frames = [
    { name: 'rest', pseudo: [] },
    { name: 'hover', pseudo: ['hover'] },
    { name: 'focus', pseudo: ['focus', 'focus-visible'] },
    { name: 'active', pseudo: ['hover', 'active'] }
];

assert.ok(packageRoot && screenshots && consumer && browser && existsSync(browser));
assert.match(browser, /(?:chrome|chrome-headless-shell)\.exe$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE ?? 'chromium', 'chromium');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
const load = createRequire(join(consumer, 'package.json'));

assert.match(load('react/package.json').version, /^19\./);
assert.match(load('react-dom/package.json').version, /^19\./);

if (historical) {
    assert.ok(historicalTheme && historicCss);
}

const manifest = historical ? [] : JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const names = historical ? [historicalTheme] : smoke ? ['aura', 'lara-light-indigo', 'bootstrap4-dark-blue'] : ['aura', ...manifest.map(({ name }) => name).filter((name) => name !== 'aura')];

assert.equal(names.length, historical ? 1 : smoke ? 3 : 59);
await mkdir(screenshots, { recursive: true });

function measureSwitches(roots) {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    const decode = (value) => {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = 'transparent';
        canvas.fillStyle = value;
        canvas.fillRect(0, 0, 1, 1);

        return Array.from(canvas.getImageData(0, 0, 1, 1).data);
    };

    const blend = ([r, g, b, a], back) => [r, g, b].map((c, i) => (c * a) / 255 + back[i] * (1 - a / 255));
    const luminance = (channels) =>
        channels.reduce((sum, c, i) => {
            const value = c / 255;

            return sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
        }, 0);

    const contrast = (a, b) => {
        const [left, right] = [luminance(a), luminance(b)];

        return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
    };

    const number = (value) => Number.parseFloat(value) || 0;

    const rect = (el) => {
        const r = el.getBoundingClientRect();

        return [r.x, r.y, r.width, r.height];
    };

    const background = decode(getComputedStyle(document.getElementById('capture')).backgroundColor).slice(0, 3);

    return roots.map((root) => {
        const input = root.querySelector('input');
        const slider = root.querySelector('span.p-inputswitch-slider');
        const a = getComputedStyle(root),
            b = getComputedStyle(slider),
            h = getComputedStyle(slider, '::before');
        const m = h.transform === 'none' ? new DOMMatrix() : new DOMMatrix(h.transform);
        const track = blend(decode(b.backgroundColor), background);
        const handle = blend(decode(h.backgroundColor), track);
        const [sx, sy, sw, sh] = rect(slider);
        const width = number(h.width),
            height = number(h.height),
            border = number(b.borderLeftWidth);
        const left = number(h.left) + m.m41 + border,
            top = number(h.top) + number(h.marginTop) + m.m42 + number(b.borderTopWidth);
        const tint = decode(b.borderColor);
        const ring = b.boxShadow.match(/rgba?\([^)]*\)/g)?.map(decode) ?? [];
        const trackEdge = Math.max(contrast(track, background), contrast(blend(tint, track), background));
        const decoration = Math.max(
            1,
            ...(tint[3] ? [contrast(blend(tint, track), track)] : []),
            ...ring.filter((c) => c[3]).map((c) => contrast(blend(c, background), background)),
            ...(b.outlineStyle !== 'none' ? [contrast(blend(decode(b.outlineColor), background), background)] : [])
        );

        return {
            id: root.dataset.auditSwitch,
            dir: a.direction,
            classes: root.className,
            checked: input.checked,
            ariaChecked: input.getAttribute('aria-checked'),
            disabled: input.disabled,
            invalid: root.classList.contains('p-invalid'),
            track: { width: sw, height: sh, color: b.backgroundColor, border: b.border, borderColor: b.borderColor, image: b.backgroundImage, shadow: b.boxShadow, outline: b.outlineStyle === 'none' ? 'none' : b.outline, radius: b.borderRadius },
            root: { opacity: a.opacity },
            pointer: getComputedStyle(input).cursor,
            handle: { width, height, left, top, right: sw - (left + width), bottom: sh - (top + height), travel: m.m41, color: h.backgroundColor, image: h.backgroundImage, radius: h.borderRadius },
            contrast: { thumb: contrast(handle, track), trackEdge, decoration },
            xy: [sx, sy]
        };
    });
}

const fixtureSource = historical ? fixture.replace("import { definePreset } from '@mantle-ui/react/themes';", '') : fixture;
const report = await runPackedAuraBrowser({
    name: 'inputswitch-state-matrix',
    fixture: fixtureSource,
    presetNames: names,
    useInstalledPackage: !historical,
    ...(historicCss ? { v10CssPath: historicCss } : {}),
    pageOptions: { viewport: { width: 1020, height: 840 } },
    async verify(page, url, mode, scheme, theme) {
        const screenshotsByFrame = {};
        const observations = {};
        const findings = [];
        const scene = [theme, scheme, mode].join('-');

        await page.goto(url);
        await page.getByRole('switch', { name: 'Remember me' }).waitFor();
        await page.evaluate(() => document.fonts.ready);
        const canvas = await page.locator('#capture').evaluate((el) => {
            const style = getComputedStyle(el);

            return { background: style.backgroundColor, color: style.color };
        });
        const appearance = theme + '/' + scheme;

        if (mode === 'static') {
            canvases.set(appearance, canvas);
        }

        if (mode === 'runtime') {
            const reference = canvases.get(appearance);

            assert.ok(reference, appearance + ' requires classic foreground/background for the consumer fixture');
            await page.locator('#capture').evaluate((element, owner) => {
                element.style.backgroundColor = owner.background;
                element.style.color = owner.color;
            }, reference);
        }

        assert.equal(await page.evaluate(() => window.switchProof.auto), 'autofocus-input');
        const session = await page.context().newCDPSession(page);

        await session.send('DOM.enable');
        await session.send('CSS.enable');
        const { root } = await session.send('DOM.getDocument');
        const { nodeIds } = await session.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-audit-switch] input' });

        assert.equal(nodeIds.length, 20);
        const audit = page.locator('[data-audit-switch]');

        await page.locator('#before').focus();
        await page.mouse.move(990, 800);
        const disabledById = await audit.evaluateAll((nodes) => nodes.map((node) => node.querySelector('input').disabled));

        for (const { name, pseudo } of frames) {
            await Promise.all(
                nodeIds.map((nodeId, index) =>
                    session.send('CSS.forcePseudoState', {
                        nodeId,
                        forcedPseudoClasses: disabledById[index] && name === 'focus' ? [] : pseudo
                    })
                )
            );
            const values = await audit.evaluateAll(measureSwitches);

            observations[name] = values;

            if (screenshots) {
                const file = join(screenshots, scene + '-' + name + '.png');

                await page.locator('#capture').screenshot({ path: file, animations: 'disabled' });
                screenshotsByFrame[name] = file;
            }
        }

        await Promise.all(nodeIds.map((nodeId) => session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
        await session.detach();

        const byId = (frame, id) => observations[frame].find((item) => item.id === id);

        for (const row of observations.rest.filter((item) => !item.id.startsWith('custom-'))) {
            const rest = byId('rest', row.id),
                hover = byId('hover', row.id),
                focus = byId('focus', row.id),
                active = byId('active', row.id);

            assert.equal(row.dir, row.id.split('-')[0]);
            assert.equal(row.checked, row.id.endsWith('-on'));
            assert.equal(row.ariaChecked, String(row.checked));
            assert.equal(row.disabled, row.id.includes('-disabled-'));
            assert.equal(row.invalid, row.id.includes('-invalid-'));
            assert.ok(row.track.width > 0 && row.track.height > 0 && row.handle.width > 0 && row.handle.height > 0, scene + '/' + row.id);

            if (Math.min(row.handle.left, row.handle.top, row.handle.right, row.handle.bottom) < -1) {
                findings.push({ kind: 'handle-overflow', id: row.id, handle: row.handle });
            }

            if (row.checked) {
                const unchecked = byId('rest', row.id.replace(/-on$/, '-off'));

                assert.ok(Math.abs(row.handle.left - unchecked.handle.left) > 3, scene + '/' + row.id + ' distinct handle position');

                if (row.dir === 'rtl' && row.handle.left > unchecked.handle.left) {
                    findings.push({ kind: 'rtl-not-mirrored', id: row.id, off: unchecked.handle.left, on: row.handle.left });
                }
            }

            if (row.disabled) {
                assert.deepEqual(rest.track, hover.track, scene + '/' + row.id + ' disabled hover');
                assert.deepEqual(rest.track, focus.track, scene + '/' + row.id + ' disabled focus');
                assert.deepEqual(rest.track, active.track, scene + '/' + row.id + ' disabled active');
                continue;
            }

            for (const [state, palette] of Object.entries({ rest, hover, focus, active })) {
                if (palette.contrast.thumb < 3) {
                    findings.push({ kind: 'thumb-track-contrast', id: row.id, state, actual: palette.contrast.thumb });
                }

                if (palette.contrast.trackEdge < 3) {
                    findings.push({ kind: 'track-canvas-contrast', id: row.id, state, actual: palette.contrast.trackEdge });
                }
            }

            const sameFocus = rest.track.shadow === focus.track.shadow && rest.track.outline === focus.track.outline && rest.track.border === focus.track.border;

            if (sameFocus) {
                findings.push({ kind: 'invisible-focus', id: row.id });
            } else if (focus.contrast.decoration < 3) {
                findings.push({ kind: 'weak-focus', id: row.id, actual: focus.contrast.decoration });
            }
        }

        if (!historical) {
            const off = byId('rest', 'custom-off'),
                on = byId('rest', 'custom-on'),
                invalid = byId('rest', 'custom-invalid'),
                disabled = byId('rest', 'custom-disabled');

            assert.deepEqual([off.track.width, off.track.height, off.handle.width, off.handle.radius], [64, 32, 20, '3px']);
            assert.deepEqual([off.track.color, on.track.color, off.handle.color, on.handle.color], ['rgb(38, 67, 94)', 'rgb(113, 55, 122)', 'rgb(249, 237, 170)', 'rgb(255, 222, 193)']);
            assert.deepEqual([byId('hover', 'custom-off').track.color, byId('hover', 'custom-on').track.color], ['rgb(32, 56, 78)', 'rgb(88, 36, 98)']);
            assert.equal(invalid.track.borderColor, 'rgb(195, 25, 70)');
            assert.equal(disabled.root.opacity, '0.3');
            assert.notEqual(byId('rest', 'ltr-valid-enabled-off').track.color, off.track.color);
        }

        const editable = page.getByRole('switch', { name: 'Remember me' });
        const disabled = page.getByRole('switch', { name: 'Disabled choice' });

        assert.equal(await editable.getAttribute('aria-describedby'), 'hint');
        assert.equal(await editable.getAttribute('data-pt'), 'input');
        assert.equal(await page.locator('#workflow-switch').getAttribute('data-pt'), 'root');
        assert.equal(await page.locator('#workflow-switch .p-inputswitch-slider').getAttribute('data-pt'), 'slider');
        assert.equal(await page.getByRole('switch', { name: 'Labelled by' }).getAttribute('tabindex'), '-1');
        assert.equal(await page.locator('#unstyled-input').getAttribute('data-pt'), 'unstyled');
        assert.equal(await page.locator('#unstyled').evaluate((el) => el.classList.contains('p-inputswitch')), false);
        assert.equal(await editable.isChecked(), false);
        await page.locator('#before').focus();
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'workflow-input');
        assert.equal(await editable.evaluate((el) => el.matches(':focus-visible')), true);
        const actualKeyboardFocus = await page.locator('#workflow-switch .p-inputswitch-slider').evaluate((el) => {
            const s = getComputedStyle(el);

            return { border: s.border, boxShadow: s.boxShadow, outline: s.outline };
        });

        await page.keyboard.press('Space');
        assert.equal(await editable.isChecked(), true);
        assert.equal(await editable.getAttribute('aria-checked'), 'true');
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'workflow-preselected-input');
        await page.locator('#submit').click();
        const resting = await editable.boundingBox();

        await page.mouse.move(resting.x + resting.width / 2, resting.y + resting.height / 2);
        assert.equal(await editable.evaluate((el) => el.matches(':hover')), true);
        await page.mouse.down();
        assert.equal(await editable.evaluate((el) => el.matches(':active')), true);
        assert.equal(await editable.isChecked(), true);
        await page.mouse.up();
        assert.equal(await editable.isChecked(), false);
        await page.locator('label[for="workflow-input"]').click();
        assert.equal(await editable.isChecked(), true);
        await page.locator('label[for="workflow-input"]').click();
        assert.equal(await editable.isChecked(), false);
        await disabled.click({ force: true });
        assert.equal(await disabled.isChecked(), true);
        await page.locator('#submit').click();
        await page.locator('#focus-via-ref').click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'workflow-input');

        const expectedToggles = [];

        for (const stock of observations.rest) {
            const input = page.locator('#' + stock.id + '-input');

            await input.click({ force: stock.disabled });
            assert.equal(await input.isChecked(), stock.disabled ? stock.checked : !stock.checked);

            if (!stock.disabled) {
                await input.press('Space');
                assert.equal(await input.isChecked(), stock.checked);
                expectedToggles.push({ id: stock.id, value: !stock.checked, trusted: true }, { id: stock.id, value: stock.checked, trusted: true });
            }
        }

        const proof = await page.evaluate(() => window.switchProof);

        assert.deepEqual(
            proof.change.map(({ value }) => value),
            ['yes', 'no', 'yes', 'no']
        );
        assert.deepEqual(
            proof.change.map(({ value, target }) => target),
            ['yes', 'no', 'yes', 'no'].map((value) => ({ name: 'remember', id: 'workflow-switch', value }))
        );
        assert.ok(proof.change.every(({ trusted }) => trusted));
        assert.deepEqual(proof.submissions, [{ remember: 'remembered', preset: 'on' }, { preset: 'on' }]);
        assert.deepEqual(proof.ref, { root: 'workflow-switch', input: 'workflow-input', combined: true });
        assert.ok(proof.focus.length >= 2 && proof.blur.length >= 2 && proof.focus.every((x) => x === 'workflow-input') && proof.blur.every((x) => x === 'workflow-input'));
        assert.deepEqual(proof.toggles, expectedToggles);

        return { canvas, observations, findings, actualKeyboardFocus, proof, screenshots: screenshotsByFrame };
    }
});
const key = (x) => [x.theme, x.scheme].join('/');
const normalized = (row) => Object.fromEntries(Object.entries(row.observations).map(([frame, values]) => [frame, values.map(({ xy, ...value }) => value)]));
const differing = report
    .filter((row) => row.mode === 'static')
    .flatMap((classic) => {
        const runtime = report.find((other) => other.mode === 'runtime' && key(other) === key(classic));

        assert.ok(runtime);
        const a = normalized(classic),
            b = normalized(runtime);

        return Object.entries(a).flatMap(([state, values]) =>
            values.flatMap((row, index) => {
                const fields = Object.keys(row).filter((name) => !isDeepStrictEqual(row[name], b[state][index][name]));

                return fields.length ? [{ case: key(classic), state, id: row.id, fields, css: row, runtime: b[state][index] }] : [];
            })
        );
    });
const findingCounts = Object.fromEntries([...new Set(report.flatMap((row) => row.findings.map((item) => item.kind)))].map((kind) => [kind, report.reduce((count, row) => count + row.findings.filter((item) => item.kind === kind).length, 0)]));
const summary = { contexts: report.length, workflows: report.length, switchStates: report.reduce((total, row) => total + Object.values(row.observations).flat().length, 0), screenshots: report.length * frames.length, findingCounts, differing };

await writeFile(join(screenshots, 'inputswitch-summary.json'), JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, differing: differing.length }) + '\n');
assert.equal(report.length, historical ? 1 : smoke ? 8 : 120);
assert.equal(differing.length, 0, 'Mounted InputSwitch paint must match across CSS and tokens.');
