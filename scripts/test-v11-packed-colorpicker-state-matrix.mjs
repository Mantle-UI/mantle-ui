/* Installed ColorPicker: named appearances, both delivery paths, real Chrome interactions. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const folder = process.env.MANTLE_TEST_SCREENSHOTS;
if (folder) await mkdir(folder, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ColorPicker} from '@mantle-ui/react/colorpicker';
IMPORT_PRESET
const theme=PRESET, css=document.createElement('style');
css.textContent='body{margin:0;font:14px/1.35 system-ui}.scene{display:grid;grid-template-columns:repeat(4,193px);gap:14px;padding:24px}.cell{position:relative;min-height:88px}.cell label{display:block;margin:0 0 7px}.cell button{margin-left:8px}.panel-unstyled{display:block;width:193px;height:165px;border:2px solid rgb(30,132,180)}';
document.head.append(css);
window.refs={};
window.events={};
function Field({id,value:initial='256bc604',...options}){
    const [value,setValue]=useState(initial);
    const notes=window.events[id]??={changes:[],show:0,hide:0};
    const pt={root:{'data-color-root':id}, input:{'data-color-input':id},panel:{'data-color-panel':id,className:id==='bare'?'panel-unstyled':undefined},alphaSlider:{'data-color-range':id}};
    return h('section',{id:id+'-case',className:'cell'},
        h('label',{htmlFor:id+'-input'},id+' color'),
        h(ColorPicker,{id,inputId:id+'-input',value,pt,...options,ref:(instance)=>{window.refs[id]=instance;},
            onChange:(event)=>{notes.changes.push(event.value);setValue(event.value);},
            onShow:()=>notes.show++,onHide:()=>notes.hide++}),
        !options.inline && h('button',{id:id+'-next',type:'button'},'Next '+id));
}
function Scene(){
    return h('main',{className:'scene'},
        h(Field,{id:'popup',alpha:true,alphaLabel:'Overlay opacity'}),
        h(Field,{id:'opaque',value:'256bc6',appendTo:'self'}),
        h(Field,{id:'locked',alpha:true,readOnly:true,alphaLabel:'Inspect opacity'}),
        h(Field,{id:'disabled',alpha:true,disabled:true}),
        h(Field,{id:'inline',inline:true,alpha:true,alphaLabel:'Inline opacity'}),
        h(Field,{id:'inline-locked',inline:true,alpha:true,readOnly:true}),
        h(Field,{id:'inline-disabled',inline:true,alpha:true,disabled:true}),
        h(Field,{id:'bare',inline:true,unstyled:true,alpha:true}),
        h(Field,{id:'css',inline:true,alpha:true,panelStyle:{'--mantle-colorpicker-local-alpha-color':'#31e671'}}),
        h(Field,{id:'dt',inline:true,alpha:true,dt:{panel:{background:'#172954'},alpha:{color:'#bbf5ff',swatchSize:'31px'}}}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false,ripple:false}},h(Scene)));
`;

const paint = async (target) =>
    target.evaluate((element) => {
        const c = getComputedStyle(element);
        const box = element.getBoundingClientRect();

        return {
            background: c.backgroundColor,
            image: c.backgroundImage,
            border: c.borderTopColor,
            radius: c.borderTopLeftRadius,
            color: c.color,
            width: box.width,
            height: box.height,
            outline: c.outlineColor,
            outlineStyle: c.outlineStyle,
            outlineWidth: c.outlineWidth,
            shadow: c.boxShadow,
            opacity: c.opacity,
            cursor: c.cursor
        };
    });

async function verify(page, url, mode, scheme, theme) {
    const metrics = {};
    const checks = [];
    const failures = [];
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    const input = (id) => page.locator('#' + id + '-input');
    const panel = (id) => page.locator('[data-color-panel="' + id + '"]');
    const range = (id) => page.locator('[data-color-range="' + id + '"]');
    const next = (id) => page.locator('#' + id + '-next');
    const events = (id) => page.evaluate((name) => window.events[name], id);
    const focus = (locator) => locator.evaluate((element) => element.ownerDocument.activeElement === element);
    const focused = async (locator) => {
        await locator.evaluate((e) => {
            if (e.ownerDocument.activeElement !== e) {
                return new Promise((resolve) => setTimeout(resolve, 50));
            }
        });
        assert.ok(await focus(locator), 'Expected the active element to be ' + locator);
    };
    const close = async (id) => panel(id).waitFor({ state: 'hidden' });
    const check = async (id, run) => {
        try {
            await run();
            checks.push(id);
        } catch (e) {
            failures.push({ id, message: String(e.message).split('\n').slice(0, 5).join('\n') });
        }
    };
    const capture = async (id, locator, targets) => {
        await page.evaluate(() => document.fonts.ready);
        metrics[id] = Object.fromEntries(await Promise.all(Object.entries(targets).map(async ([name, target]) => [name, await paint(target)])));
        if (folder) {
            await locator.screenshot({ path: join(folder, [theme, mode, scheme, id].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
        }
    };
    const gesture = async (target, x, y) => {
        const box = await target.boundingBox();
        assert.ok(box?.width > 0 && box?.height > 0);
        await page.mouse.click(box.x + x * box.width, box.y + y * box.height);
    };
    const canvas = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    await page.goto(url);
    await page.addStyleTag({ content: canvas ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await input('popup').waitFor();
    await check('popup-key-lifecycle', async () => {
        const source = input('popup');
        const slider = range('popup');

        await page.keyboard.press('Tab');
        await focused(source);
        assert.equal(await page.getByRole('textbox', { name: 'popup color' }).count(), 1);
        await page.keyboard.press('Enter');
        await slider.waitFor();
        await focused(slider);
        assert.equal(await page.getByRole('slider', { name: 'Overlay opacity' }).count(), 1);
        assert.equal(await slider.getAttribute('aria-valuetext'), '2%');
        assert.equal(await slider.evaluate((node) => !node.closest('#popup-case')), true);
        assert.equal(await page.evaluate(() => window.refs.popup.getOverlay().dataset.colorPanel), 'popup');

        await page.keyboard.press('ArrowRight');
        assert.equal(await slider.getAttribute('aria-valuetext'), '3%');
        await page.keyboard.press('ArrowUp');
        assert.equal(await slider.getAttribute('aria-valuetext'), '4%');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowLeft');
        assert.equal(await slider.getAttribute('aria-valuetext'), '2%');
        await page.keyboard.press('Home');
        assert.equal((await events('popup')).changes.at(-1), '256bc600');
        await capture('opacity-focus-zero', panel('popup'), { panel: panel('popup'), range: slider, text: panel('popup').locator('.p-colorpicker-alpha') });
        await page.keyboard.press('End');
        assert.equal((await events('popup')).changes.at(-1), '256bc6ff');
        await capture('opacity-focus-full', panel('popup'), { panel: panel('popup'), range: slider, text: panel('popup').locator('.p-colorpicker-alpha') });

        await page.keyboard.press('Escape');
        await close('popup');
        await focused(source);
        await capture('preview-focus', source, { preview: source });
        await page.keyboard.press('Space');
        await slider.waitFor();
        await focused(slider);
        await page.keyboard.press('Shift+Tab');
        await close('popup');
        await focused(source);
        await source.click();
        await slider.waitFor();
        await focused(source);
        await page.keyboard.press('Tab');
        await focused(slider);
        await page.keyboard.press('Tab');
        await close('popup');
        await focused(next('popup'));
    });
    await check('popup-outside-reopen-with-ref', async () => {
        await page.keyboard.press('Escape');
        await close('popup');
        const source = input('popup');

        await source.click();
        await panel('popup').waitFor();
        await capture('overlay-pointer', panel('popup'), {
            panel: panel('popup'),
            surface: panel('popup').locator('.p-colorpicker-color'),
            hue: panel('popup').locator('.p-colorpicker-hue'),
            swatch: panel('popup').locator('.p-colorpicker-alpha-preview')
        });
        await next('popup').click();
        await close('popup');
        await focused(next('popup'));
        await page.evaluate(() => window.refs.popup.focus());
        await focused(source);
        await page.evaluate(() => window.refs.popup.show());
        await panel('popup').waitFor();
        assert.equal((await events('popup')).changes.at(-1), '256bc6ff');
        await page.evaluate(() => window.refs.popup.hide());
        await close('popup');
        await page.waitForFunction(() => window.events.popup.hide === window.events.popup.show);
        assert.ok((await events('popup')).show >= 2);
    });
    await check('default-opaque-popup-self-and-no-alpha', async () => {
        const source = input('opaque');
        await source.focus();
        await page.keyboard.press('Space');
        await panel('opaque').waitFor();
        assert.equal(await range('opaque').count(), 0);
        assert.equal(await panel('opaque').evaluate((node) => node.closest('#opaque').id), 'opaque');
        await gesture(panel('opaque').locator('.p-colorpicker-hue'), 0.6, 0.25);
        await gesture(panel('opaque').locator('.p-colorpicker-color'), 0.95, 0.07);
        assert.match((await events('opaque')).changes.at(-1), /^[0-9a-f]{6}$/i);
        assert.notEqual((await events('opaque')).changes.at(-1), '256bc6');
        await capture('opaque-pointer', panel('opaque'), { panel: panel('opaque'), colorHandle: panel('opaque').locator('.p-colorpicker-color-handle'), hueHandle: panel('opaque').locator('.p-colorpicker-hue-handle') });
        await page.keyboard.press('Space');
        await close('opaque');
        await page.keyboard.press('Space');
        await panel('opaque').waitFor();
        await page.keyboard.press('Escape');
        await close('opaque');
    });
    await check('read-only-inspection-and-disabled-no-action', async () => {
        assert.equal(await input('disabled').isDisabled(), true);
        await input('disabled').evaluate((node) => node.focus());
        assert.equal(await focus(input('disabled')), false);
        await page.evaluate(() => window.refs.disabled.show());
        assert.equal(await panel('disabled').count(), 0);
        await capture('disabled-preview', input('disabled'), { preview: input('disabled') });
        await input('locked').focus();
        await focused(input('locked'));
        await page.keyboard.press('Enter');
        await panel('locked').waitFor();
        await focused(input('locked'));
        assert.equal(await range('locked').isDisabled(), true);
        await gesture(panel('locked').locator('.p-colorpicker-hue'), 0.8, 0.25);
        await gesture(panel('locked').locator('.p-colorpicker-color'), 0.9, 0.07);
        assert.deepEqual((await events('locked')).changes, []);
        await capture('readonly-popup', panel('locked'), { panel: panel('locked'), range: range('locked'), text: panel('locked').locator('.p-colorpicker-alpha') });
        await next('locked').click();
        await close('locked');
        for (const id of ['inline-locked', 'inline-disabled']) {
            assert.equal(await range(id).isDisabled(), true);
            await gesture(panel(id).locator('.p-colorpicker-hue'), 0.5, 0.65);
            await gesture(panel(id).locator('.p-colorpicker-color'), 0.17, 0.5);
            assert.deepEqual((await events(id)).changes, []);
            await capture(id, panel(id), { panel: panel(id), range: range(id), text: panel(id).locator('.p-colorpicker-alpha') });
        }
    });
    await check('inline-and-app-overrides', async () => {
        assert.equal(await input('inline').count(), 0);
        assert.equal(await page.getByRole('slider', { name: 'Inline opacity' }).count(), 1);
        assert.equal(await range('inline').getAttribute('aria-valuetext'), '2%');
        await gesture(panel('inline').locator('.p-colorpicker-color'), 0.8, 0.2);
        assert.match((await events('inline')).changes.at(-1), /^[a-f0-9]{6}04$/);
        await capture('inline', panel('inline'), { panel: panel('inline'), track: range('inline'), text: panel('inline').locator('.p-colorpicker-alpha') });
        await capture('css-override', panel('css'), { panel: panel('css'), text: panel('css').locator('.p-colorpicker-alpha') });
        assert.equal(metrics['css-override'].text.color, 'rgb(49, 230, 113)');
        assert.notEqual(metrics.inline.text.color, metrics['css-override'].text.color);
        assert.equal(await panel('bare').evaluate((node) => node.classList.contains('p-colorpicker-panel')), false);
        await capture('unstyled', panel('bare'), { panel: panel('bare') });
        assert.equal(metrics.unstyled.panel.border, 'rgb(30, 132, 180)');
        if (mode === 'runtime') {
            await capture('dt-override', panel('dt'), { panel: panel('dt'), swatch: panel('dt').locator('.p-colorpicker-alpha-preview'), text: panel('dt').locator('.p-colorpicker-alpha') });
            assert.equal(metrics['dt-override'].panel.background, 'rgb(23, 41, 84)');
            assert.equal(metrics['dt-override'].text.color, 'rgb(187, 245, 255)');
            assert.equal(metrics['dt-override'].swatch.width, 31);
            assert.notEqual(metrics.inline.panel.background, metrics['dt-override'].panel.background);
        }
    });

    return { metrics, checks, failures, errors };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'colorpicker-state-matrix',
    useInstalledPackage: !historical,
    v10CssPath: 'resources/themes/{theme}/theme.css',
    pageOptions: { viewport: { width: 876, height: 940 }, reducedMotion: 'reduce' }
});
const summary = {
    contexts: report.length,
    checks: report.reduce((total, row) => total + row.checks.length, 0),
    captures: report.reduce((total, row) => total + Object.keys(row.metrics).length, 0),
    findings: report.filter((row) => row.failures.length || row.errors.length).map(({ theme, mode, scheme, failures, errors }) => ({ theme, mode, scheme, failures, errors }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, findings: summary.findings.length }) + '\n');
assert.equal(summary.findings.length, 0);
