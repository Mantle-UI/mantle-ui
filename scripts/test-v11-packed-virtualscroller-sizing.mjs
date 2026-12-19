import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { VirtualScroller } from '@mantle-ui/react/virtualscroller';
IMPORT_PRESET
const orientations = ['vertical', 'horizontal', 'both'];
const values = Array.from({ length: 60 }, (_, row) => row);
const grid = values.map(row => values.map(col => row + ':' + col));
const mode = location.hash.slice(1);
const sizing = { width: '385px', height: '136px', border: '1px solid currentColor' };

function Scroller({ id, orientation, ...props }) {
    const horizontal = orientation === 'horizontal';
    const both = orientation === 'both';
    return h(VirtualScroller, {
        id,
        orientation,
        items: both ? grid : values,
        itemSize: both ? [42, 110] : horizontal ? 110 : 42,
        style: sizing,
        itemTemplate: item => h('div', {
            style: {
                width: horizontal || both ? '110px' : '100%',
                height: '42px',
                flexShrink: 0
            }
        }, typeof item === 'object' ? item.join(' ') : String(item)),
        ...props
    });
}
function Scene() {
    const [index, setIndex] = useState(0);
    const orientation = orientations[index];
    const unstyledOnly = mode === 'unstyled' || mode === 'provider-unstyled';
    return h('section', { 'data-orientation': orientation },
        h('style', null, '.author-box-model{box-sizing:content-box}'),
        h('button', { id: 'cycle', onClick: () => setIndex(value => (value + 1) % 3) }, 'Next orientation'),
        unstyledOnly ? h(Scroller, { id: 'only', orientation, unstyled: mode === 'unstyled' }) : [
            h(Scroller, { key: 'main', id: 'main', orientation }),
            h(Scroller, { key: 'css', id: 'css-override', orientation, className: 'author-box-model' }),
            h(Scroller, {
                key: 'inline', id: 'inline-override', orientation,
                style: { ...sizing, boxSizing: 'content-box' }
            }),
            h(Scroller, { key: 'plain', id: 'unstyled-mixed', orientation, unstyled: true })
        ]
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider, {
    themeMode: 'controlled',
    value: { theme: PRESET, unstyled: mode === 'provider-unstyled', cssTransition: false }
}, h(Scene)));
`;

const measure = (locator) =>
    locator.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return {
            width: rect.width,
            height: rect.height,
            boxSizing: getComputedStyle(el).boxSizing,
            sizingClass: el.classList.contains('p-virtualscroller-sizing')
        };
    });

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const sheet = page.locator('style[data-primereact-style-id="virtualscroller-sizing"]');
    for (const hash of ['unstyled', 'provider-unstyled']) {
        await page.goto('about:blank');
        await page.goto(url + '#' + hash);
        await page.locator('#only').waitFor();
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await sheet.count(), 0, hash + ': must not install a styled sizing sheet');
        const result = await measure(page.locator('#only'));
        assert.equal(result.sizingClass, false, hash + ': no styled sizing class');
        assert.equal(result.boxSizing, 'content-box', hash + ': preserve existing box model');
    }

    await page.goto('about:blank');
    await page.goto(url);
    const primary = page.locator('#main');
    await primary.waitFor();
    await sheet.waitFor({ state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const switchResults = [];
    for (const [index, orientation] of ['vertical', 'horizontal', 'both', 'vertical', 'horizontal', 'both', 'vertical'].entries()) {
        if (index) {
            await page.locator('#cycle').click();
        }
        await page.locator('[data-orientation="' + orientation + '"]').waitFor();
        const result = await measure(primary);
        assert.deepEqual(result, { width: 385, height: 136, boxSizing: 'border-box', sizingClass: true });
        for (const id of ['css-override', 'inline-override', 'unstyled-mixed']) {
            const peer = await measure(page.locator('#' + id));
            assert.equal(peer.boxSizing, 'content-box', id + ': honor author CSS or unstyled');
            assert.equal(peer.sizingClass, !id.startsWith('unstyled'), id + ': class parity');
        }
        const { scrollHeight, scrollWidth, clientHeight, clientWidth } = await primary.evaluate((el) => ({
            scrollHeight: el.scrollHeight,
            scrollWidth: el.scrollWidth,
            clientHeight: el.clientHeight,
            clientWidth: el.clientWidth
        }));
        if (orientation !== 'horizontal') {
            assert.ok(scrollHeight > clientHeight, orientation + ': vertical content remains scrollable');
        }
        if (orientation !== 'vertical') {
            assert.ok(scrollWidth > clientWidth, orientation + ': horizontal content remains scrollable');
        }
        if (process.env.MANTLE_AUDIT_SHOTS && index < 3) {
            const file = [theme, mode, scheme, orientation].join('-') + '.png';
            await primary.screenshot({
                path: path.join(process.env.MANTLE_AUDIT_SHOTS, file),
                animations: 'disabled'
            });
        }
        switchResults.push({ orientation, ...result });
    }
    assert.deepEqual(errors, []);
    return { switchResults };
}

if (process.env.MANTLE_AUDIT_SHOTS) {
    await mkdir(process.env.MANTLE_AUDIT_SHOTS, { recursive: true });
}
await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'virtualscroller-sizing',
    useInstalledPackage: true
});
