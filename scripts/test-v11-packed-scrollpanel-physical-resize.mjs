/* Physical ScrollPanel keyboard, overflow endpoints and changing content. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {ScrollPanel} from '@mantle-ui/react/scrollpanel';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.scene{margin:12px;max-width:900px}.pair{display:flex;flex-wrap:wrap;gap:14px}.panel{outline:1px solid grey}.panel h3{margin:6px}.tools{margin:16px 0;display:flex;gap:8px}.swatch{box-sizing:border-box;border:1px solid gray;background:repeating-linear-gradient(45deg,transparent 0 14px,#8884 14px 15px);padding:8px}.swatch strong{position:sticky;left:8px;top:8px}.swatch.dynamic{height:34px;width:70px}.swatch.dynamic.wide{height:2300px;width:4500px}';document.head.append(styles);
function ResizingContent(){
 const [large,setLarge]=useState(false);
 window.resizeChild=setLarge;
 return h('div',{className:large?'swatch dynamic wide':'swatch dynamic'},'Dynamic child');
}
const pt={barX:{'aria-label':'Horizontal'},barY:{'aria-label':'Vertical'}};
const large=h('div',{className:'swatch',style:{width:4500,height:2300}},h('strong',null,'Scrollable bounds'));
function Scene(){
 const ref=useRef(null),[direction,setDirection]=useState('ltr');
 return h(Card,{id:'canvas',title:'ScrollPanel: physical direction, endpoints and resize',className:'scene'},
 h('div',{className:'pair'},
   h('section',{dir:'ltr'},h('h3',null,'LTR'),h(ScrollPanel,{id:'left',style:{width:260,height:142},className:'panel',step:32,pt},large)),
   h('section',{dir:'rtl'},h('h3',null,'RTL'),h(ScrollPanel,{id:'right',style:{width:260,height:142},className:'panel',step:32,pt:{barX:{...pt.barX,style:{minWidth:'44px'}},barY:{...pt.barY,style:{minHeight:'22px'}}}},large)),
   h('section',{dir:'ltr'},h('h3',null,'Dynamic child'),h(ScrollPanel,{ref,id:'dynamic',dir:direction,style:{width:260,height:142},className:'panel',step:32,pt},h(ResizingContent)))),
 h('div',{className:'tools'},h('button',{id:'grow',onClick:()=>window.resizeChild(true)},'Grow child'),h('button',{id:'shrink',onClick:()=>window.resizeChild(false)},'Shrink child'),h('button',{id:'flip',onClick:()=>setDirection(value=>value==='ltr'?'rtl':'ltr')},'Flip child-panel direction'),h('button',{id:'refresh',onClick:()=>ref.current.refresh()},'Refresh explicitly')));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const read = (panel) =>
    panel.evaluate((root) => {
        const content = root.querySelector('.p-scrollpanel-content');
        const horizontal = root.querySelector('.p-scrollpanel-bar-x');
        const vertical = root.querySelector('.p-scrollpanel-bar-y');
        const bounds = root.getBoundingClientRect();
        const x = horizontal.getBoundingClientRect();
        const y = vertical.getBoundingClientRect();

        return {
            scrollLeft: content.scrollLeft,
            scrollTop: content.scrollTop,
            maxX: content.scrollWidth - content.clientWidth,
            maxY: content.scrollHeight - content.clientHeight,
            xOffset: x.left - bounds.left,
            xEnd: x.right - bounds.right,
            xSize: x.width,
            ySize: y.height,
            yOffset: y.top - bounds.top,
            yLeft: y.left - bounds.left,
            yRight: y.right - bounds.right,
            yEnd: y.bottom - bounds.bottom,
            hidden: [horizontal, vertical].map((bar) => getComputedStyle(bar).visibility === 'hidden'),
            xOpacity: Number(getComputedStyle(horizontal).opacity),
            xAria: Number(horizontal.getAttribute('aria-valuenow')),
            yAria: Number(vertical.getAttribute('aria-valuenow')),
            controlsValid: [horizontal, vertical].every((bar) => document.getElementById(bar.getAttribute('aria-controls')) === content)
        };
    });

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const observations = {};
    const errors = [];

    const inspect = (key, actual, test) => {
        observations[key] = actual;

        if (!test(actual)) {
            findings.push({ key, actual });
        }
    };

    const close = (x, y) => Math.abs(x - y) <= 2;
    const panel = (id) => page.locator('#' + id);
    const horizontal = (id) => panel(id).getByRole('scrollbar', { name: 'Horizontal' });
    const where = (id) => read(panel(id));

    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        images.push(name);
    };

    const settle = () => page.waitForTimeout(100);

    const hold = async (target, key) => {
        await target.focus();
        await page.keyboard.down(key);
        await page.waitForTimeout(65);
        await page.keyboard.up(key);
        await frames(page);
    };

    const click = async (id) => {
        await page.locator('#' + id).click();
        await frames(page);
        await settle();
    };

    const drag = async (target, dx, dy) => {
        const bounds = await target.boundingBox();

        assert.ok(bounds);
        const point = [bounds.x + bounds.width / 2, bounds.y + bounds.height / 2];

        await page.mouse.move(...point);
        await page.mouse.down();
        await page.mouse.move(point[0] + dx, point[1] + dy);
        await settle();
        await page.mouse.up();
        await frames(page);
    };

    const wheel = async (id, x, y) => {
        await panel(id).locator('.p-scrollpanel-wrapper').hover();
        await page.mouse.wheel(x, y);
        await settle();
        await frames(page);
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await panel('left').waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await frames(page);

    const ltr = await where('left');
    const rtl = await where('right');

    assert.ok(ltr.maxX > 4000 && ltr.maxY > 2000);
    inspect('ltr-initial-thumb-start', ltr, (value) => close(value.scrollLeft, 0) && close(value.xOffset, 0) && close(value.yOffset, 0));
    inspect('rtl-initial-thumb-at-physical-right', rtl, (value) => close(value.scrollLeft, 0) && close(value.xEnd, 0));
    inspect('fitting-child-has-no-scrollbars', await where('dynamic'), (value) => value.hidden.every(Boolean));

    await horizontal('left').press('ArrowRight');
    await settle();
    inspect('ltr-quick-right-keypress-moves-once', await where('left'), (value) => close(value.scrollLeft, 32));
    await hold(horizontal('left'), 'ArrowRight');
    const ltrAfter = await where('left');

    inspect('ltr-held-right-scrolls-physically-right', ltrAfter, (value) => value.scrollLeft >= 32);
    await hold(horizontal('left'), 'ArrowLeft');
    inspect('ltr-held-left-scrolls-back', await where('left'), (value) => value.scrollLeft < ltrAfter.scrollLeft);

    const beforeRepeat = await where('left');

    await horizontal('left').focus();
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(70);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(70);
    await page.keyboard.up('ArrowRight');
    await frames(page);
    inspect('native-key-repeat-moves-once-per-keydown', await where('left'), (value) => close(value.scrollLeft - beforeRepeat.scrollLeft, 64));

    await horizontal('right').press('ArrowLeft');
    await settle();
    inspect('rtl-quick-left-keypress-moves-once', await where('right'), (value) => close(value.scrollLeft, -32));
    await hold(horizontal('right'), 'ArrowLeft');
    const rtlAfter = await where('right');

    inspect('rtl-held-left-scrolls-physically-left', rtlAfter, (value) => value.scrollLeft <= -32);
    await hold(horizontal('right'), 'ArrowRight');
    inspect('rtl-held-right-scrolls-back', await where('right'), (value) => value.scrollLeft > rtlAfter.scrollLeft);
    await page.waitForTimeout(300);
    inspect('focused-horizontal-scrollbar-is-painted', await where('right'), (value) => value.xOpacity >= 0.9);
    await capture('keyboard-horizontally-focused');

    await wheel('left', 8000, 8000);
    const ltrEnd = await where('left');

    inspect('ltr-wheel-reaches-native-maximums', ltrEnd, (value) => close(value.scrollLeft, value.maxX) && close(value.scrollTop, value.maxY));
    inspect('ltr-maximum-thumb-ends-stay-inside-bounds', ltrEnd, (value) => close(value.xEnd, 0) && close(value.yEnd, 0));
    inspect('ltr-vertical-scrollbar-on-physical-right', ltrEnd, (value) => close(value.yRight, 0));
    await capture('ltr-maximum-wheel');
    await drag(horizontal('left'), -90, 0);
    const draggedLTR = await where('left');

    inspect('ltr-horizontal-thumb-follows-drag-with-minimum', draggedLTR, (value) => close(value.xOffset - ltrEnd.xOffset, -90) && value.scrollLeft < ltrEnd.scrollLeft);
    await drag(panel('left').getByRole('scrollbar', { name: 'Vertical' }), 0, -55);
    inspect('vertical-thumb-follows-drag-with-minimum', await where('left'), (value) => close(value.yOffset - ltrEnd.yOffset, -55) && value.scrollTop < ltrEnd.scrollTop);

    await wheel('right', -8000, 8000);
    const rtlEnd = await where('right');

    inspect('rtl-wheel-reaches-physical-left', rtlEnd, (value) => close(value.scrollLeft, -value.maxX) && close(value.scrollTop, value.maxY));
    inspect('rtl-maximum-thumb-ends-stay-inside-bounds', rtlEnd, (value) => close(value.xOffset, 0) && close(value.yEnd, 0));
    inspect('rtl-authored-larger-thumb-minimums-preserved', rtlEnd, (value) => close(value.xSize, 44) && close(value.ySize, 22));
    await capture('rtl-maximum-wheel');
    await drag(horizontal('right'), 90, 0);
    inspect('rtl-horizontal-thumb-follows-physical-drag-with-authored-min', await where('right'), (value) => close(value.xOffset - rtlEnd.xOffset, 90) && value.scrollLeft > rtlEnd.scrollLeft);
    inspect('rtl-vertical-scrollbar-on-physical-left', rtlEnd, (value) => close(value.yLeft, 0));
    const rtlY = panel('right').getByRole('scrollbar', { name: 'Vertical' });
    const rtlYBox = await rtlY.boundingBox();
    const rtlPanelBox = await panel('right').boundingBox();
    let rtlVerticalDrag = await where('right');

    if (rtlYBox && rtlPanelBox && rtlYBox.x >= rtlPanelBox.x - 2 && rtlYBox.x + rtlYBox.width <= rtlPanelBox.x + rtlPanelBox.width + 2) {
        await drag(rtlY, 0, -55);
        rtlVerticalDrag = await where('right');
    }

    inspect('rtl-vertical-drag-remains-on-left-track', rtlVerticalDrag, (value) => close(value.yLeft, 0) && close(value.yOffset - rtlEnd.yOffset, -55) && value.scrollTop < rtlEnd.scrollTop);
    await capture('rtl-physical-drag');

    await click('grow');
    const grown = await where('dynamic');

    assert.ok(grown.maxX > 4000 && grown.maxY > 2000);
    inspect('grown-child-shows-overflow-without-hover-or-refresh', grown, (value) => value.hidden.every((hidden) => !hidden));
    await capture('dynamic-grow-before-explicit-refresh');

    await click('refresh');
    inspect('explicit-refresh-retains-visible-overflow', await where('dynamic'), (value) => value.hidden.every((hidden) => !hidden));
    await click('flip');
    inspect('live-direction-switch-moves-vertical-bar-to-left-without-scroll', await where('dynamic'), (value) => close(value.yLeft, 0) && close(value.xEnd, 0));
    await click('flip');
    inspect('live-direction-switch-back-moves-vertical-bar-to-right', await where('dynamic'), (value) => close(value.yRight, 0) && close(value.xOffset, 0));
    await click('shrink');
    const shrunk = await where('dynamic');

    inspect('shrunken-child-hides-both-bars-without-hover', shrunk, (value) => value.hidden.every(Boolean) && close(value.maxX, 0) && close(value.maxY, 0));
    await capture('dynamic-shrink-before-explicit-refresh');

    await click('refresh');
    inspect('explicit-refresh-retains-hidden-overflow', await where('dynamic'), (value) => value.hidden.every(Boolean));
    inspect('no-uncaught-page-errors', errors, (value) => value.length === 0);

    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'scrollpanel-physical-resize', pageOptions: { viewport: { width: 975, height: 470 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

if (findings.length && process.env.MANTLE_TEST_SCROLLPANEL_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
