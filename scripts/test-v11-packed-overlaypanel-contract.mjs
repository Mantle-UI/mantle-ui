/* Windows packed OverlayPanel contract, iframe and focus observations. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
IMPORT_PRESET
const styles = document.createElement('style');
styles.textContent = 'body{font:15px system-ui;margin:0}.canvas{margin:8px}.trigger{margin:8px}.note{width:156px}.responsive{width:280px}#narrow{position:fixed;right:5px;bottom:15px}#frame{width:340px;height:230px;border:0}';
document.head.append(styles);
window.events = [];
function Framestage({doc}) {
    const ref=useRef(null);
    return createPortal(h('div',null,
        h('button',{id:'iframe-trigger',onClick:event=>ref.current.toggle(event)},'Open child-document overlay'),
        h('button',{id:'iframe-outside'},'Outside in iframe'),
        h(OverlayPanel,{id:'iframe-panel',ref,appendTo:()=>doc.body},h('input',{id:'iframe-input',autoFocus:true}))), doc.body);
}
function Surface() {
    const main=useRef(null), sticky=useRef(null), responsive=useRef(null);
    const [frame,setFrame]=useState(null), [mounted,setMounted]=useState(true);
    window.handle = action => main.current?.[action]();
    window.unmountPanel = () => setMounted(false);
    const button = (id,callback) => h('button',{type:'button',id,className:'trigger',onClick:callback},id);
    return h(Card,{className:'canvas'},
        button('before'),
        button('main-trigger',event=>main.current.toggle(event)),
        button('outside'),
        button('sticky-trigger',event=>sticky.current.show(undefined,event.currentTarget)),
        button('narrow',event=>responsive.current.toggle(event)),
        h('div',{id:'local-destination'}),
        h('iframe',{id:'frame',title:'Owned iframe',srcDoc:'<!doctype html><html><body></body></html>',onLoad:event=>setFrame(event.currentTarget.contentDocument)}),
        frame && h(Framestage,{doc:frame}),
        mounted && h(OverlayPanel,{id:'main-panel',ref:main,'aria-label':'Edit notes',showCloseIcon:true,ariaCloseLabel:'Dismiss notes',breakpoints:{'660px':'260px'},
            onShow:()=>window.events.push('show'),onHide:()=>window.events.push('hide')},
            h('div',{className:'note'},h('label',{htmlFor:'notes-input'},'Notes'),h('input',{id:'notes-input'}),h('button',{id:'inside'},'Inside action'))),
        h(OverlayPanel,{id:'sticky-panel',ref:sticky,appendTo:()=>document.getElementById('local-destination'),dismissable:false,closeOnEscape:false},
            h('input',{id:'sticky-editor',autoFocus:true,'aria-label':'Autofocus editor'}),button('sticky-hide',()=>sticky.current.hide())),
        h(OverlayPanel,{id:'narrow-panel',ref:responsive,showCloseIcon:true,ariaCloseLabel:'Dismiss RTL',breakpoints:{'600px':'240px'},pt:{root:{dir:'rtl'}},className:'responsive'},
            h('p',{className:'note'},'RTL anchored panel'))
    );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Surface)));
`;

async function verify(page, url, mode, scheme, theme) {
    const failures = [];
    const contract = {};
    const checks = [];
    const images = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const main = page.locator('#main-panel');
    const trigger = page.locator('#main-trigger');
    const outside = page.locator('#outside');
    const closeButton = main.getByRole('button', { name: 'Dismiss notes' });
    const field = main.locator('#notes-input');
    const active = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName || null);
    const frames = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const capture = async (target, label) => {
        if (directory) {
            const file = [theme, mode, scheme, label].join('-') + '.png';

            await target.screenshot({ path: join(directory, file) });
            images.push(file);
        }
    };
    const run = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: String(error.message).split('\n').slice(0, 6).join('\n') });
        }
    };
    const read = (target) =>
        target.evaluate((node) => {
            const css = getComputedStyle(node);
            const box = node.getBoundingClientRect();
            const arrow = getComputedStyle(node, '::after');
            const icon = node.querySelector('svg');

            return {
                foreground: css.color,
                background: css.backgroundColor,
                backgroundImage: css.backgroundImage,
                borderColor: css.borderTopColor,
                width: box.width,
                height: box.height,
                outline: css.outline,
                shadow: css.boxShadow,
                arrowTop: arrow.top,
                arrowBottom: arrow.bottom,
                arrowBorderTop: arrow.borderTopColor,
                arrowBorderBottom: arrow.borderBottomColor,
                glyph: icon ? getComputedStyle(icon).color : null
            };
        });
    let paint = {};

    await run('keyboard open and documented accessibility', async () => {
        await trigger.focus();
        await trigger.press('Enter');
        await main.waitFor();
        await frames();
        assert.equal(await main.evaluate((node) => node.parentElement === document.body), true);
        assert.equal(await main.getAttribute('aria-label'), 'Edit notes');
        assert.equal(await page.evaluate(() => window.handle('isVisible')), true);
        assert.equal(await page.evaluate(() => window.handle('getElement')?.id), 'main-panel');

        contract.role = await main.getAttribute('role');
        contract.modal = await main.getAttribute('aria-modal');
        contract.expanded = await trigger.getAttribute('aria-expanded');
        contract.controls = await trigger.getAttribute('aria-controls');
        contract.initialFocus = await active();
        await field.focus();
        await page.keyboard.press('Shift+Tab');
        contract.previousTabStayedInside = await main.evaluate((node) => node.contains(node.ownerDocument.activeElement));
        await closeButton.focus();
        await page.keyboard.press('Tab');
        contract.nextTabStayedInside = await main.evaluate((node) => node.contains(node.ownerDocument.activeElement));
        await field.focus();
        await capture(main, 'keyboard-open');
        paint.panel = await read(main);
        await closeButton.focus();
        paint.focusClose = await read(closeButton);
        await capture(main, 'keyboard-close-focus');
        await closeButton.hover();
        paint.hoverClose = await read(closeButton);
        await capture(main, 'close-hover');
        await field.focus();
        await page.keyboard.press('Escape');
        await main.waitFor({ state: 'hidden' });
        contract.afterEscape = await active();
        contract.expandedAfterEscape = await trigger.getAttribute('aria-expanded');
        assert.equal(await page.evaluate(() => window.handle('isVisible')), false);
    });

    await run('button keyboard dismissal, outside click, and close/toggle callbacks', async () => {
        for (const key of ['Enter', 'Space']) {
            await trigger.click();
            await main.waitFor();
            await closeButton.focus();
            await closeButton.press(key);
            await main.waitFor({ state: 'hidden' });
            contract['afterClose' + key] = await active();
        }

        await trigger.click();
        await main.waitFor();
        await field.click();
        assert.ok(await main.isVisible());
        await frames();
        await outside.click();
        await main.waitFor({ state: 'hidden' });
        assert.equal(await active(), 'outside');
        await trigger.click();
        await main.waitFor();
        await trigger.click();
        await main.waitFor({ state: 'hidden' });
        assert.deepEqual(await page.evaluate(() => window.events), ['show', 'hide', 'show', 'hide', 'show', 'hide', 'show', 'hide', 'show', 'hide']);
    });

    await run('function appendTo, opt-out exceptions, explicit autofocus and ref hide', async () => {
        await page.locator('#sticky-trigger').click();
        const panel = page.locator('#sticky-panel');

        await panel.waitFor();
        assert.equal(await panel.evaluate((node) => node.parentElement.id), 'local-destination');
        assert.equal(await active(), 'sticky-editor');
        assert.equal(await panel.locator('.p-overlaypanel-close').count(), 0);
        await outside.click();
        assert.ok(await panel.isVisible());
        await panel.getByRole('textbox').focus();
        await page.keyboard.press('Escape');
        assert.ok(await panel.isVisible());
        await panel.locator('#sticky-hide').click();
        await panel.waitFor({ state: 'hidden' });
    });

    await run('narrow RTL placement, flip, arrow, and breakpoint width', async () => {
        await page.setViewportSize({ width: 360, height: 430 });
        await page.locator('#narrow').click();
        const panel = page.locator('#narrow-panel');
        const close = panel.getByRole('button', { name: 'Dismiss RTL' });

        await panel.waitFor();
        await frames();
        const bounds = await panel.boundingBox();
        const closeBounds = await close.boundingBox();

        assert.ok(bounds && bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= 361 && bounds.y + bounds.height <= 431);
        assert.ok(Math.abs(bounds.width - 240) < 2);
        assert.ok(closeBounds);
        contract.rtlCloseCorner = {
            direction: await panel.evaluate((node) => getComputedStyle(node).direction),
            inlineDeviation: Math.abs(closeBounds.x + closeBounds.width / 2 - bounds.x),
            blockDeviation: Math.abs(closeBounds.y + closeBounds.height / 2 - bounds.y)
        };
        paint.rtl = await read(panel);
        await capture(panel, 'narrow-rtl-flipped');
        assert.equal(contract.rtlCloseCorner.direction, 'rtl');
        assert.ok(contract.rtlCloseCorner.inlineDeviation <= 2 && contract.rtlCloseCorner.blockDeviation <= 2);
        assert.ok(closeBounds.x >= -1 && closeBounds.x + closeBounds.width <= 361, 'Close control is not clipped by the viewport.');
        assert.ok(await panel.evaluate((node) => node.classList.contains('p-overlaypanel-flipped')));
        paint.rtl = await read(panel);
        await capture(panel, 'narrow-rtl-flipped');
        await close.click();
        await panel.waitFor({ state: 'hidden' });
        await page.setViewportSize({ width: 1020, height: 850 });
    });

    await page.setViewportSize({ width: 1020, height: 850 });

    await run('iframe ownership and Escape', async () => {
        const iframe = page.frameLocator('#frame');
        const panel = iframe.locator('#iframe-panel');
        const launch = iframe.locator('#iframe-trigger');

        await launch.click();
        await panel.waitFor();
        assert.equal(await panel.evaluate((node) => node.ownerDocument === node.parentElement.ownerDocument && node.parentElement === node.ownerDocument.body), true);
        await outside.focus();
        await page.keyboard.press('Escape');
        contract.parentEscapeKeepsIframe = await panel.isVisible();
        if (contract.parentEscapeKeepsIframe) {
            await panel.locator('#iframe-input').focus();
            await page.keyboard.press('Escape');
            await frames();
            contract.childEscapeClosesIframe = !(await panel.isVisible());
        }
        if (await panel.isVisible()) {
            await launch.click();
            await panel.waitFor({ state: 'hidden' });
        }
    });

    await run('unmount while visible removes popup, style, callbacks, and Escape ownership', async () => {
        await trigger.click();
        await main.waitFor();
        const hasStyle = () => page.evaluate(() => [...document.querySelectorAll('style')].some((style) => style.textContent.includes('(max-width: 660px)') && style.textContent.includes('.p-overlaypanel[')));
        assert.ok(await hasStyle());
        await page.evaluate(() => window.unmountPanel());
        await main.waitFor({ state: 'hidden' });
        assert.equal(await hasStyle(), false);
        await page.locator('#sticky-trigger').click();
        const remaining = page.locator('#sticky-panel');

        await remaining.waitFor();
        await page.keyboard.press('Escape');
        assert.ok(await remaining.isVisible());
        await remaining.locator('#sticky-hide').click();
        await remaining.waitFor({ state: 'hidden' });
    });

    assert.deepEqual(errors, []);
    return { checks, failures, contract, paint, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'overlaypanel-contract', pageOptions: { viewport: { width: 1020, height: 850 } } });
const failures = report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure })));

console.log(JSON.stringify({ contexts: report.length, failures: failures.length, firstFailures: failures.slice(0, 10) }));
if (process.env.MANTLE_TEST_OVERLAYPANEL_OBSERVE !== '1') {
    assert.equal(failures.length, 0);
}
