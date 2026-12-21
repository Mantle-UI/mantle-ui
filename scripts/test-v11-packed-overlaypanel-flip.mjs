/* Real packed OverlayPanel flip marker, pointer paint, and anchor clearing. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}

const fixture = `
import {createElement as h,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
IMPORT_PRESET
const sheet=document.createElement('style'); sheet.textContent='body{margin:0;font:15px system-ui}.anchor{position:fixed;left:45vw}.top{top:48px}.bottom{bottom:22px}.ltr{margin-left:-72px}.rtl{margin-left:22px}.note{box-sizing:border-box;width:145px;height:80px;padding:8px}'; document.head.append(sheet);
function Case({dir}) {
    const ref=useRef(null);
    const trigger = (edge) => h('button',{id:dir+'-'+edge,className:'anchor '+edge+' '+dir,onClick:e=>ref.current.toggle(e)},dir+' '+edge);
    return h('section',{dir},trigger('top'),trigger('bottom'),
        h(OverlayPanel,{id:dir+'-panel',ref,dir,ariaLabel:'Anchor '+dir},
            h('div',{className:'note'},'Responsive anchored content')));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Case,{dir:'ltr'}),h(Case,{dir:'rtl'})));
`;

const transparent = (color) => color === 'transparent' || /^rgba\([^)]+, 0\)$/.test(color);

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);

    const cards = [];
    const images = [];

    for (const viewport of [
        { width: 360, height: 430 },
        { width: 1020, height: 780 }
    ]) {
        await page.setViewportSize(viewport);

        for (const dir of ['ltr', 'rtl']) {
            const panel = page.locator('#' + dir + '-panel');

            for (const edge of ['top', 'bottom']) {
                const triggerId = dir + '-' + edge;
                const trigger = page.locator('#' + triggerId);
                const wantsFlip = edge === 'bottom';

                await trigger.click();
                await panel.waitFor();
                await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

                const seen = await panel.evaluate((node, id) => {
                    const panelBox = node.getBoundingClientRect();
                    const triggerBox = document.getElementById(id).getBoundingClientRect();
                    const arrow = getComputedStyle(node, '::after');
                    const css = getComputedStyle(node);

                    return {
                        dir: css.direction,
                        origin: node.style.transformOrigin,
                        marker: node.getAttribute('data-p-overlaypanel-flipped'),
                        flippedClass: node.classList.contains('p-overlaypanel-flipped'),
                        gapAbove: triggerBox.top - panelBox.bottom,
                        gapBelow: panelBox.top - triggerBox.bottom,
                        bounds: { left: panelBox.left, right: panelBox.right, top: panelBox.top, bottom: panelBox.bottom },
                        arrowTopColor: arrow.borderTopColor,
                        arrowBottomColor: arrow.borderBottomColor
                    };
                }, triggerId);
                const errors = [];
                if (seen.dir !== dir) {
                    errors.push('Popup must keep its declared direction');
                }
                if (seen.marker !== String(wantsFlip) || seen.flippedClass !== wantsFlip) {
                    errors.push('Flip marker and class must match the placement');
                }
                if (wantsFlip ? seen.gapAbove < -1 : seen.gapBelow < -1) {
                    errors.push('Panel must clear, not cover, the anchor');
                }
                if (wantsFlip ? transparent(seen.arrowTopColor) || !transparent(seen.arrowBottomColor) : transparent(seen.arrowBottomColor) || !transparent(seen.arrowTopColor)) {
                    errors.push('Painted arrow must point towards the anchor');
                }
                const { left, right, top, bottom } = seen.bounds;

                if (left < -1 || top < -1 || right > viewport.width + 1 || bottom > viewport.height + 1) {
                    errors.push('Panel must fit in the viewport');
                }

                if (directory) {
                    const name = [theme, mode, scheme, viewport.width, dir, edge].join('-') + '.png';
                    const clip = {
                        x: Math.max(0, Math.floor(left - 8)),
                        y: Math.max(0, Math.floor(top - 20)),
                        width: Math.min(viewport.width, Math.ceil(right + 8)) - Math.max(0, Math.floor(left - 8)),
                        height: Math.min(viewport.height, Math.ceil(bottom + 20)) - Math.max(0, Math.floor(top - 20))
                    };

                    await page.screenshot({ path: join(directory, name), clip });
                    images.push(name);
                }

                cards.push({ viewport, dir, edge, ...seen, errors });
                await page.keyboard.press('Escape');
                await panel.waitFor({ state: 'hidden' });
            }
        }
    }

    return { cards, images };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'overlaypanel-flip',
    v10CssPath: process.env.MANTLE_TEST_OVERLAYPANEL_BASELINE_CSS,
    pageOptions: { viewport: { width: 1020, height: 780 } }
});
const failures = report.flatMap(({ theme, mode, scheme, cards }) => cards.filter(({ errors }) => errors.length).map((card) => ({ theme, mode, scheme, ...card })));

console.log(JSON.stringify({ contexts: report.length, cases: report.reduce((sum, row) => sum + row.cards.length, 0), failingCases: failures.length, examples: failures.slice(0, 4) }));
assert.equal(failures.length, 0, 'OverlayPanel must flip its pointer and leave the anchor unobscured in both directions.');
