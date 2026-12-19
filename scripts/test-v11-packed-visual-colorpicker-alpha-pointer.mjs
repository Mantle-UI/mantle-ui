/* Exact packaged ColorPicker alpha on Chromium: trusted mouse and CDP touch; not physical touch. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ColorPicker} from '@mantle-ui/react/colorpicker';
IMPORT_PRESET
const css=document.createElement('style');
css.textContent='.scenario{padding:18px 26px;font:16px system-ui}.scenario h1{margin-top:0}.choices{display:grid;grid-template-columns:repeat(3,minmax(210px,280px));gap:16px 18px}.fixture-box{min-height:255px}.fixture-box h2{margin-bottom:8px;font-size:16px}.fixture-box output{display:block;font:13px monospace;min-height:30px;margin-top:8px;overflow-wrap:anywhere}.fixture-button{appearance:none;background:transparent;color:inherit;border:1px solid currentColor;border-radius:4px;padding:4px 8px;font:inherit;font-size:12px}';
document.head.append(css);
window.pointerAlpha=[];
document.addEventListener('pointerdown',event=>{
 if(event.target.matches('input[type="range"]'))window.pointerAlpha.push({type:event.pointerType,trusted:event.isTrusted});
},true);
function Field({id,caption,initial,reset,...options}){
 const [value,setValue]=useState(initial);
 const [changes,setChanges]=useState([]);
 return h('section',{id:id+'-case',className:'fixture-box'},h('h2',null,caption),
   h(ColorPicker,{id,inputId:id+'-trigger',value,onChange:event=>{setValue(event.value);setChanges(values=>[...values,event.value]);},...options}),
   h('output',{'data-state':JSON.stringify({value,changes})},JSON.stringify(value)),
   reset && h('button',{id:id+'-reset',type:'button',className:'fixture-button',onClick:()=>setValue({...reset})},'Replace with transparent value'));
}
function Scene(){
 return h('main',{className:'scenario'},h('h1',null,'Color transparency'),h('div',{className:'choices'},
  h(Field,{id:'hex',caption:'HEX opacity',initial:'40000004',inline:true,alpha:true}),
  h(Field,{id:'rgb',caption:'Controlled RGB opacity',initial:{r:64,g:7,b:120,a:4/255},reset:{r:121,g:94,b:11,a:0},format:'rgb',inline:true,alpha:true}),
  h(Field,{id:'hsb',caption:'Controlled HSB opacity',initial:{h:215,s:43,b:60,a:4/255},reset:{h:15,s:44,b:77,a:0},format:'hsb',inline:true,alpha:true}),
  h(Field,{id:'touch',caption:'Popup touch opacity',initial:'2f4d8c00',alpha:true,alphaLabel:'Touch opacity'}),
  h(Field,{id:'readonly',caption:'Read-only opacity',initial:'40000004',inline:true,alpha:true,readOnly:true}),
  h(Field,{id:'disabled',caption:'Disabled opacity',initial:'40000004',inline:true,alpha:true,disabled:true}),
  h(Field,{id:'legacy',caption:'Opaque default',initial:'400000',inline:true})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;

const paintProperties = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'opacity', 'width', 'height'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    let frames = 0;

    page.on('pageerror', (error) => errors.push(error.message));
    const section = (id) => page.locator('#' + id + '-case');
    const slider = (id) => section(id).getByRole('slider', { name: 'Opacity' });
    const output = async (id) => JSON.parse(await section(id).locator('output').getAttribute('data-state'));
    const hue = (id) => section(id).locator('.p-colorpicker-hue');
    const panel = (id) => section(id).locator('.p-colorpicker-panel');
    const pickSurface = (id) => section(id).locator('.p-colorpicker-color').first();
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });

    const check = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };

    const snapshot = async (name, surface, range) => {
        await settle();
        const sample = async (target) =>
            target.evaluate((element, properties) => {
                const style = getComputedStyle(element);

                return Object.fromEntries(properties.map((property) => [property, style[property]]));
            }, paintProperties);

        images[name] = {
            panel: await sample(surface),
            slider: await sample(range),
            preview: await sample(surface.locator('.p-colorpicker-alpha-preview'))
        };
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;

        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
            frames++;
        }
    };

    const bounds = async (target) => {
        await target.scrollIntoViewIfNeeded();
        const rect = await target.boundingBox();

        assert.ok(rect && rect.width > 0 && rect.height > 0, 'The native control must have a nonempty hit area.');

        return rect;
    };

    const pick = async (target, x, y) => {
        const rect = await bounds(target);

        await page.mouse.click(rect.x + rect.width * x, rect.y + rect.height * y);
        await settle();
    };

    const alphaText = (target) => target.getAttribute('aria-valuetext');

    const verifyPercent = async (target, expected) => {
        assert.equal(await target.inputValue(), String(expected));
        assert.equal(await alphaText(target), expected + '%');
    };

    const mouseDrag = async (target, initialPercent, destinations) => {
        const rect = await bounds(target);
        const y = rect.y + rect.height / 2;
        const x = rect.x + (initialPercent * (rect.width - 14)) / 100 + 7;

        await page.mouse.move(x, y);
        await page.mouse.down();

        try {
            for (const [offset, dy] of destinations) {
                await page.mouse.move(rect.x + rect.width * offset, y + dy, { steps: 7 });
                await settle();
            }
        } finally {
            await page.mouse.up();
        }
    };

    const touchDrag = async (target, initialPercent, destinations) => {
        const cdp = await page.context().newCDPSession(page);
        const rect = await bounds(target);
        const y = Math.round(rect.y + rect.height / 2);
        const at = (x) => [{ x: Math.round(x), y, radiusX: 3, radiusY: 3, id: 1 }];

        try {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(rect.x + (initialPercent * (rect.width - 14)) / 100 + 7) });

            for (const offset of destinations) {
                await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(rect.x + rect.width * offset) });
                await settle();
            }

            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } finally {
            await cdp.detach();
        }
    };

    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    await page.goto(url);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await slider('hex').waitFor();
    await check('hex-exact-alpha-and-outside-mouse-drag', async () => {
        const id = 'hex';
        const opacity = slider(id);

        await verifyPercent(opacity, 2);
        await pick(hue(id), 0.5, 0.72);
        const before = await output(id);

        assert.match(before.value, /^[a-f0-9]{6}04$/);
        assert.notEqual(before.value, '40000004');
        await snapshot('hex-exact-alpha-after-hue', panel(id), opacity);
        await mouseDrag(opacity, 2, [
            [0.35, 0],
            [1.25, 16]
        ]);
        await verifyPercent(opacity, 100);
        const opaque = await output(id);

        assert.equal(opaque.value, before.value.slice(0, 6) + 'ff');
        assert.ok(opaque.changes.length > before.changes.length + 3);
        await snapshot('hex-opaque-after-native-drag', panel(id), opacity);
        await mouseDrag(opacity, 100, [
            [0.65, 0],
            [-0.2, 9]
        ]);
        await verifyPercent(opacity, 0);
        const transparent = await output(id);

        assert.equal(transparent.value, before.value.slice(0, 6) + '00');
        assert.ok(transparent.changes.slice(before.changes.length).every((value) => value.slice(0, 6) === before.value.slice(0, 6)));
        assert.ok(await page.evaluate(() => window.pointerAlpha.some(({ type, trusted }) => type === 'mouse' && trusted)));
    });

    for (const modeName of ['rgb', 'hsb']) {
        await check('controlled-' + modeName, async () => {
            const id = modeName;
            const opacity = slider(id);
            const first = await output(id);

            await pick(hue(id), 0.4, 0.3);
            const hueChanged = await output(id);

            assert.equal(hueChanged.value.a, 4 / 255);
            assert.notDeepEqual(hueChanged.value, first.value);
            assert.ok(hueChanged.changes.every((event) => event.a === 4 / 255));
            await page.locator('#' + id + '-reset').click();
            const external = await output(id);

            assert.equal(external.value.a, 0);
            assert.equal(external.changes.length, hueChanged.changes.length, 'External controlled value must not emit a change.');
            await verifyPercent(opacity, 0);
            await pick(pickSurface(id), 0.42, 0.31);
            const surfaceChanged = await output(id);

            assert.equal(surfaceChanged.value.a, 0);
            assert.notDeepEqual(surfaceChanged.value, external.value);
            const channels = { ...surfaceChanged.value };

            delete channels.a;
            const beforeAlpha = surfaceChanged.changes.length;

            await snapshot(id + '-controlled-zero-after-color-edit', panel(id), opacity);
            await mouseDrag(opacity, 0, [
                [0.56, 0],
                [1.22, 16]
            ]);
            await verifyPercent(opacity, 100);
            const after = await output(id);
            const changes = after.changes.slice(beforeAlpha);

            assert.ok(changes.length > 3);

            for (const { a: opacityOnly, ...updatedChannels } of changes) {
                assert.ok(Math.abs(opacityOnly * 100 - Math.round(opacityOnly * 100)) < 1e-8 && opacityOnly >= 0 && opacityOnly <= 1);
                assert.deepEqual(updatedChannels, channels);
            }

            assert.deepEqual(after.value, { ...channels, a: 1 });
            await snapshot(id + '-controlled-opacity-only', panel(id), opacity);
        });
    }

    await check('native-popup-touch-range', async () => {
        await page.touchscreen.tap(
            ...(await (async () => {
                const rect = await bounds(page.locator('#touch-trigger'));

                return [rect.x + rect.width / 2, rect.y + rect.height / 2];
            })())
        );
        const opacity = page.getByRole('slider', { name: 'Touch opacity' });
        const surface = page.locator('.p-colorpicker-panel').filter({ has: opacity });

        await opacity.waitFor();
        await verifyPercent(opacity, 0);
        assert.equal(await opacity.evaluate((element) => element.closest('#touch-case') === null), true);
        await touchDrag(opacity, 0, [0.26, 0.65, 1.18]);
        await verifyPercent(opacity, 100);
        assert.equal((await output('touch')).value, '2f4d8cff');
        await snapshot('popup-touch-to-opaque', surface, opacity);
        await touchDrag(opacity, 100, [0.72, 0.32, -0.15]);
        await verifyPercent(opacity, 0);
        const after = await output('touch');

        assert.equal(after.value, '2f4d8c00');
        assert.ok(after.changes.length >= 5);
        assert.ok(after.changes.every((value) => value.startsWith('2f4d8c')));
        assert.ok(await page.evaluate(() => window.pointerAlpha.filter(({ type, trusted }) => type === 'touch' && trusted).length >= 2));
        await snapshot('popup-touch-to-transparent', surface, opacity);
        await opacity.press('Escape');
        await opacity.waitFor({ state: 'hidden' });
    });

    await check('disabled-readonly-and-opaque-default', async () => {
        for (const id of ['readonly', 'disabled']) {
            const opacity = slider(id);

            assert.equal(await opacity.isDisabled(), true);
            await mouseDrag(opacity, 2, [
                [0.6, 0],
                [1.2, 14]
            ]);
            assert.deepEqual(await output(id), { value: '40000004', changes: [] });
            await verifyPercent(opacity, 2);
            await snapshot(id + '-alpha-state', panel(id), opacity);
        }

        assert.equal(await section('legacy').getByRole('slider').count(), 0, 'No alpha is rendered without opt-in.');
    });

    return { mode, scheme, checks, failures, errors, images, frames };
}

assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium', 'This fixture uses Chromium CDP for trusted touch input.');

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'visual-colorpicker-alpha-pointer',
    v10CssPath: 'resources/themes/lara-light-indigo/theme.css',
    pageOptions: { viewport: { width: 940, height: 920 }, hasTouch: true }
});
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const differences = [];

        for (const state of new Set([...Object.keys(base.images), ...Object.keys(runtime?.images || {})])) {
            const a = base.images[state];
            const b = runtime?.images[state];

            if (!a || !b) {
                differences.push({ state, missingIn: a ? 'runtime' : 'static' });
                continue;
            }

            for (const [target, sample] of Object.entries(a)) {
                for (const [property, staticValue] of Object.entries(sample)) {
                    if (b[target][property] !== staticValue) differences.push({ state, target, property, staticValue, runtimeValue: b[target][property] });
                }
            }
        }

        return { theme: base.theme, scheme: base.scheme, differences };
    });
const summary = {
    contexts: report.length,
    attempted: report.length * 5,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ differences }) => !differences.length).length,
    pairs,
    failures: report.filter(({ failures, errors }) => failures.length || errors.length).map(({ theme, mode, scheme, failures, errors }) => ({ theme, mode, scheme, failures, errors }))
};

if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }) + '\n');
assert.equal(summary.passed, summary.attempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
