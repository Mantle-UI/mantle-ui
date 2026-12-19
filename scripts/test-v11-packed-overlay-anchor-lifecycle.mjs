// Packed OverlayPanel change of anchor, reset, and lifecycle, with and without animations.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
import {MantleProvider} from '@mantle-ui/react/api';
IMPORT_PRESET
const animate=location.hash==='#animated';
function App() {
    const overlay=useRef(null);
    const triggers=['a','b','c'].map((id,i)=>h('button',{key:id,id,type:'button',
        style:{position:'absolute',top:i===2?'650px':'90px',left:[60,390,640][i]},
        onClick:event=>overlay.current.toggle(event)},'Anchor '+id.toUpperCase()));
    window.events=[];
    window.keyLog=[];
    document.addEventListener('keydown',event=>window.keyLog.push({key:event.key,code:event.code,target:event.target.tagName}),true);
    window.command=(name,id)=>overlay.current[name](undefined,document.getElementById(id));
    return h('section',null,triggers,h('button',{id:'outside'},'Outside'),
        h(OverlayPanel,{ref:overlay,showCloseIcon:true,closeOnEscape:true,
            onShow:()=>window.events.push('show'),onHide:()=>window.events.push('hide')},
            h('div',{style:{width:160,height:80}},h('input',{'aria-label':'Inner editor'}))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:animate}},h(App)));
`;

async function caseFor(page, url, animate) {
    await page.goto('about:blank');
    await page.goto(url + (animate ? '#animated' : '#instant'));
    const panel = page.locator('.p-overlaypanel');
    const trigger = (id) => page.locator('#' + id);
    const history = async (count) => {
        await page
            .waitForFunction((count) => window.events?.length >= count, count)
            .catch(async (error) => {
                const detail = await page.evaluate(() => ({ events: window.events, keyLog: window.keyLog, active: document.activeElement?.outerHTML.slice(0, 180) }));
                throw new Error(JSON.stringify({ animate, count, ...detail }), { cause: error });
            });
        const expected = Array.from({ length: count }, (_, i) => (i % 2 ? 'hide' : 'show'));
        assert.deepEqual(await page.evaluate(() => window.events), expected);
    };
    const position = async (id) => {
        await page.waitForFunction((id) => {
            const button = document.getElementById(id)?.getBoundingClientRect();
            const surface = document.querySelector('.p-overlaypanel')?.getBoundingClientRect();
            return !!button && !!surface && Math.abs(button.left - surface.left) < 2;
        }, id);
        return (await panel.boundingBox()).x;
    };

    await trigger('a').click();
    const a = await position('a');
    await history(1);
    await trigger('b').click();
    const b = await position('b');
    await history(3);
    assert.ok(b > a + 300);

    await panel.getByRole('textbox').fill('edit');
    await trigger('outside').click();
    await panel.waitFor({ state: 'hidden' });
    await history(4);

    await trigger('b').click();
    await history(5);
    await trigger('b').click();
    await history(6);

    await trigger('a').click();
    await history(7);
    await page.evaluate(() => {
        window.command('toggle', 'b');
        window.command('toggle', 'c');
    });
    const c = await position('c');
    await history(9);
    assert.equal(await panel.getAttribute('data-p-overlaypanel-flipped'), 'true');
    await panel.getByRole('textbox').focus();
    await page.keyboard.press('Escape');
    await history(10);

    await trigger('a').click();
    await history(11);
    await page.evaluate(() => {
        window.command('toggle', 'b');
        window.command('hide');
    });
    await history(12);
    await panel.waitFor({ state: 'hidden' });
    // Verify that the canceled switch does not leave a reopen behind.
    await page.waitForTimeout(140);
    await history(12);
    return { animate, a, b, c, events: 12 };
}

async function verify(page, url, mode, scheme) {
    const checks = [];
    for (const animate of [false, true]) checks.push(await caseFor(page, url, animate));
    return { mode, scheme, checks };
}

await runPackedAuraBrowser({ fixture, verify, name: 'overlay-anchor-lifecycle' });
