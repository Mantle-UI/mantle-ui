/* Actual Chromium ContextMenu ownership, resize, nested focus and touch capability. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import {MantleProvider} from '@mantle-ui/react/api';
import {ContextMenu} from '@mantle-ui/react/contextmenu';
IMPORT_PRESET
const config={theme:PRESET,cssTransition:false};
const events=[];
window.fixtureEvents=events;
const localStyle='.scene{padding:24px 32px}.anchor{display:inline-block;margin:12px;padding:12px;border:1px solid currentColor}.spacer{height:28px}.fixture-button{appearance:none;background:transparent;color:inherit;border:1px solid currentColor;padding:6px 12px;border-radius:4px}body{font:16px system-ui}iframe{display:block;border:1px solid currentColor;margin:16px 0}';
const style=document.createElement('style');style.textContent=localStyle;document.head.append(style);
const track=(doc,label)=>doc.addEventListener('contextmenu',event=>{const target=event.target.id;setTimeout(()=>events.push({
 type:'native',label,target,prevented:event.defaultPrevented,trusted:event.isTrusted,pointerType:event.pointerType||'unknown'
}),0);},true);
track(document,'top');
const model=(name)=>[{label:name+' files',items:[{label:name+' export',items:[{label:name+' final',command:()=>events.push({type:'command',name})}]},{label:name+' rename'}]},{label:name+' details'}];
const makeOptions=(name)=>({id:name+'-menu',ariaLabel:name+' commands',onShow:()=>events.push({type:'show',name}),onHide:event=>events.push({type:'hide',name,source:event?.type})});
const models=Object.fromEntries(['local','global','frame'].map(name=>[name,model(name)]));
function Scene(){
 const local=useRef(null);
 const [globalEnabled,setGlobal]=useState(true);
 const [frame,setFrame]=useState(null);
 const [showFrame,setShowFrame]=useState(false);
 const onFrame=event=>{
  const doc=event.currentTarget.contentDocument;
  if(doc===frame)return;
  Array.from(document.querySelectorAll('head link[rel="stylesheet"]')).forEach(link=>{
   const copy=doc.createElement('link');copy.rel='stylesheet';copy.href=link.href;doc.head.append(copy);
  });
  const css=doc.createElement('style');
  css.textContent=localStyle+'body{margin:0}#inside-iframe{position:absolute;right:4px;bottom:4px;padding:8px;cursor:context-menu}';
  doc.head.append(css);track(doc,'frame');setFrame(doc);
 };
 return h(MantleProvider,{themeMode:'controlled',value:config},h('div',{className:'scene'},
   h('h1',null,'Command menus'),
   h('button',{id:'toggle-global',type:'button',className:'fixture-button',onClick:()=>setGlobal(flag=>!flag)},globalEnabled?'Disable global menu':'Enable global menu'),
   h('button',{id:'add-frame',type:'button',className:'fixture-button',onClick:()=>setShowFrame(true)},'Open frame example'),
   h('div',{className:'spacer'}),
   h('button',{id:'scoped-trigger',type:'button',className:'anchor fixture-button',onContextMenu:event=>local.current.show(event)},'Scoped commands'),
   h('button',{id:'bare-trigger',type:'button',className:'anchor fixture-button'},'Document commands'),
   h(ContextMenu,{...makeOptions('local'),model:models.local,ref:local}),
   h(ContextMenu,{...makeOptions('global'),model:models.global,global:globalEnabled}),
   showFrame&&h('iframe',{id:'owner-frame',title:'Framed menu owner',width:320,height:230,srcDoc:'<!doctype html><html><head></head><body></body></html>',onLoad:onFrame}),
   frame&&createPortal(h(MantleProvider,{themeMode:'controlled',value:{...config,appendTo:frame.body,styleContainer:frame.head}},
     h('div',null,h('button',{id:'inside-iframe',type:'button',className:'fixture-button'},'Frame commands'),
     h(ContextMenu,{...makeOptions('frame'),model:models.frame,global:true,appendTo:frame.body}))),frame.body)));
}
createRoot(document.getElementById('app')).render(h(Scene));
`;

const paintProperties = ['color', 'backgroundColor', 'borderTopColor', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const skipped = [];
    const failures = [];
    const observed = {};
    let frames = 0;

    page.on('pageerror', (error) => errors.push(error.message));
    const viewport = { width: 1060, height: 720 };
    const menu = (name) => page.locator('#' + name + '-menu');
    const events = () => page.evaluate(() => window.fixtureEvents);
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    const reset = async () => {
        if (page.viewportSize().width !== viewport.width) await page.setViewportSize(viewport);
        await page.goto(url);
        await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
        await page.locator('#scoped-trigger').waitFor();
        await settle();
    };

    const check = async (name, test) => {
        try {
            await reset();
            const skipReason = await test();

            if (skipReason) {
                skipped.push({ name, reason: skipReason });
            } else {
                checks.push(name);
            }
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };

    const snapshot = async (name, surface) => {
        await settle();
        images[name] = await surface.evaluate((element, properties) => {
            const style = element.ownerDocument.defaultView.getComputedStyle(element);

            return Object.fromEntries(properties.map((property) => [property, style[property]]));
        }, paintProperties);
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;

        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
            frames++;
        }
    };

    const verifyActive = async (locator, label) => {
        await page.waitForFunction(
            ({ label, id }) => {
                const doc = id === 'frame' ? document.querySelector('#owner-frame').contentDocument : document;
                const current = doc.activeElement;
                const item = doc.getElementById(current?.getAttribute('aria-activedescendant'));

                return current?.closest('#' + id + '-menu') && item?.getAttribute('aria-label') === label;
            },
            { label, id: locator }
        );
    };

    const keyboardOpenChild = async (id) => {
        await page.keyboard.press('ArrowDown');
        await verifyActive(id, id + ' files');
        await page.keyboard.press('ArrowRight');
        await verifyActive(id, id + ' export');
        await page.keyboard.press('ArrowRight');
        await verifyActive(id, id + ' final');
    };

    const right = (selector) => page.locator(selector).click({ button: 'right' });

    await check('global-and-scoped-trusted-context-events', async () => {
        await right('#scoped-trigger');
        await menu('local').waitFor();
        assert.equal(await menu('global').isVisible(), false);
        await snapshot('scoped-pointer', menu('local'));
        await page.keyboard.press('Escape');
        await menu('local').waitFor({ state: 'hidden' });
        await right('#bare-trigger');
        await menu('global').waitFor();
        assert.equal(await menu('local').isVisible(), false);
        await snapshot('document-pointer', menu('global'));
        await page.keyboard.press('Escape');
        await menu('global').waitFor({ state: 'hidden' });
        await page.locator('#toggle-global').click();
        await settle();
        await right('#bare-trigger');
        await settle();
        const all = await events();

        observed.globalRouting = all;
        assert.equal(await menu('global').isVisible(), false);
        assert.deepEqual(
            all.filter(({ type }) => type === 'show'),
            [
                { type: 'show', name: 'local' },
                { type: 'show', name: 'global' }
            ]
        );
        const bare = all.filter(({ type, target }) => type === 'native' && target === 'bare-trigger');

        assert.equal(bare.length, 2);
        assert.deepEqual(
            bare.map(({ prevented, trusted }) => [prevented, trusted]),
            [
                [true, true],
                [false, true]
            ]
        );
    });

    await check('desktop-resize-clears-nested-focus', async () => {
        await page.locator('#scoped-trigger').focus();
        await right('#scoped-trigger');
        await menu('local').waitFor();
        await keyboardOpenChild('local');
        await snapshot('desktop-nested-before-resize', menu('local'));
        await page.setViewportSize({ width: 840, height: 650 });
        await menu('local').waitFor({ state: 'hidden' });
        await settle();
        const afterResize = await events();

        observed.resize = { hides: afterResize.filter(({ type }) => type === 'hide'), focus: await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName) };
        assert.deepEqual(observed.resize.hides, [{ type: 'hide', name: 'local', source: 'resize' }]);
        await right('#scoped-trigger');
        await menu('local').waitFor();
        await page.keyboard.press('ArrowDown');
        await verifyActive('local', 'local files');
        assert.equal(await menu('local').getByText('local final', { exact: true }).isVisible(), false);
        await snapshot('desktop-reopened-after-resize', menu('local'));
    });

    await check('owner-document-global-geometry-and-resize', async () => {
        await page.locator('#add-frame').click();
        const frame = page.frameLocator('#owner-frame');
        const trigger = frame.locator('#inside-iframe');
        const framed = frame.locator('#frame-menu');

        await trigger.click({ button: 'right' });
        await framed.waitFor();
        assert.equal(await menu('global').isVisible(), false);
        const readGeometry = () =>
            framed.evaluate((element) => {
                const rect = element.getBoundingClientRect();
                const view = element.ownerDocument.defaultView;

                return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, viewWidth: view.innerWidth, viewHeight: view.innerHeight, scrollY: view.scrollY };
            });
        const geometry = await readGeometry();
        const fits = ({ left, top, right, bottom, viewWidth, viewHeight }) => left >= -1 && top >= -1 && right <= viewWidth + 1 && bottom <= viewHeight + 1;

        observed.frameGeometry = geometry;
        await snapshot('owner-document-before-resize', framed);
        const bar = framed.getByRole('menubar');

        observed.frameFocus = await bar.evaluate((element) => {
            const active = element.ownerDocument.activeElement;

            return { focused: element === active, tag: active?.tagName, id: active?.id };
        });
        observed.frameKeys = [];

        for (const [key, expected] of [
            ['ArrowDown', 'frame files'],
            ['ArrowRight', 'frame export'],
            ['ArrowRight', 'frame final']
        ]) {
            await bar.press(key);
            await settle();
            observed.frameKeys.push({
                key,
                ...(await bar.evaluate((element) => {
                    const doc = element.ownerDocument;
                    const id = element.getAttribute('aria-activedescendant');

                    return { id, label: doc.getElementById(id)?.getAttribute('aria-label'), focused: doc.activeElement === element };
                }))
            });
            await verifyActive('frame', expected);
        }

        await page.locator('#owner-frame').evaluate((element) => {
            element.width = '280';
        });
        await framed.waitFor({ state: 'hidden' });
        await settle();
        observed.frameEvents = await events();
        assert.equal(observed.frameEvents.filter(({ type, name, source }) => type === 'hide' && name === 'frame' && source === 'resize').length, 1);
        assert.ok(fits(geometry), JSON.stringify(geometry));

        await page.locator('#owner-frame').evaluate((element) => {
            const doc = element.contentDocument;

            doc.body.style.minHeight = '680px';
            doc.querySelector('#inside-iframe').style.position = 'fixed';
            doc.defaultView.scrollTo(0, 360);
        });
        await trigger.click({ button: 'right' });
        await framed.waitFor();
        const scrolled = await readGeometry();

        observed.frameScrolledGeometry = scrolled;
        assert.ok(scrolled.scrollY > 0 && fits(scrolled), JSON.stringify(scrolled));
        await snapshot('owner-document-scrolled', framed);
    });

    await check('chromium-native-touch-context-capability', async () => {
        const cdp = await page.context().newCDPSession(page);

        const longPress = async (selector) => {
            const box = await page.locator(selector).boundingBox();

            await cdp.send('Input.synthesizeTapGesture', { x: box.x + box.width / 2, y: box.y + box.height / 2, duration: 850, tapCount: 1, gestureSourceType: 'touch' });
            await settle();
        };

        try {
            await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
            await page.locator('#toggle-global').click();
            await longPress('#bare-trigger');
            const control = (await events()).find(({ type, target, trusted }) => type === 'native' && target === 'bare-trigger' && trusted);

            if (!control) {
                observed.touch = 'Chromium did not emit a trusted contextmenu on the bare same-document control.';

                return observed.touch;
            }

            await longPress('#scoped-trigger');
            await menu('local').waitFor();
            const owned = (await events()).find(({ type, target, trusted }) => type === 'native' && target === 'scoped-trigger' && trusted);

            observed.touch = { control, owned };
            assert.equal(owned?.prevented, true);
            await snapshot('scoped-touch', menu('local'));

            return null;
        } finally {
            await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
            await cdp.detach();
        }
    });

    return { mode, scheme, checks, skipped, failures, errors, images, frames, observed };
}

assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium', 'Touch capability uses Chromium CDP.');

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-contextmenu-owner-viewport', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 1060, height: 720 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);

        return { theme: base.theme, scheme: base.scheme, match: JSON.stringify(base.images) === JSON.stringify(runtime?.images) };
    });
const summary = {
    contexts: report.length,
    attempted: report.length * 4,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    skipped: report.reduce((total, row) => total + row.skipped.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ match }) => match).length,
    pairs,
    failures: report.filter(({ failures, errors }) => failures.length || errors.length).map(({ theme, mode, scheme, failures, errors, observed }) => ({ theme, mode, scheme, failures, errors, observed }))
};

if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }) + '\n');
assert.equal(summary.passed + summary.skipped, summary.attempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
