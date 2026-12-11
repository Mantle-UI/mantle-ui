import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dialog} from '@mantle-ui/react/dialog';
import {Button} from '@mantle-ui/react/button';
IMPORT_PRESET
function App(){
 const [kind,setKind]=useState(null), [events,log]=useState([]);
 const event=name=>()=>log(s=>[...s,name]);
 const close=()=>setKind(null);
 const allow=kind==='interactive';
 return h('main',{style:{background:'var(--mantle-surface-ground,var(--surface-ground))',minHeight:'100vh'}},
  h('button',{id:'interactive',onClick:()=>setKind('interactive')},'Interactive'),
  h('button',{id:'fixed',onClick:()=>setKind('fixed')},'Fixed'),
  h('button',{id:'long',onClick:()=>setKind('long')},'Long'),
  h('output',{id:'events'},JSON.stringify(events)),
  h(Dialog,{id:'work',visible:kind!==null,onHide:close,header:'Document dialog',modal:true,draggable:allow,resizable:allow,
   keepInViewport:true, onShow:event('shown'), minX:0,minY:0,style:{width:360,height:320},onDragStart:event('drag-start'),onDragEnd:event('drag-end'),
   onResizeStart:event('resize-start'),onResize:event('resize'),onResizeEnd:event('resize-end'),
   footer:h(Button,{id:'done',label:'Done',onClick:close}),pt:{content:{id:'content'}}},
   kind==='long'?h('section',null,...Array.from({length:42},(_,i)=>h('p',{key:i,id:'row-'+i},'Content row '+(i+1)))):h('p',null,'Drag and resize me')
  ));
}
document.body.style.margin=0;
createRoot(document.querySelector('#app')).render(h(MantleProvider,{value:{theme:PRESET,}},h(App)));
`;
const out = path.resolve(process.env.MANTLE_TEST_DIALOG_PHYSICAL_CAPTURES);
await mkdir(out, { recursive: true });
async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        frames = [],
        failures = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const d = page.locator('#work'),
        head = d.locator('.p-dialog-header'),
        handle = d.locator('.p-resizable-handle'),
        footer = d.locator('#done');
    const open = async (id) => {
        const old = await page.locator('#events').textContent();
        await page.locator('#' + id).click();
        await d.waitFor({ state: 'visible' });
        await page.waitForFunction((count) => JSON.parse(document.querySelector('#events').textContent).filter((x) => x === 'shown').length > count, JSON.parse(old).filter((x) => x === 'shown').length);
        await settle();
    };
    const close = async () => {
        await footer.click();
        await d.waitFor({ state: 'hidden' });
    };
    const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const capture = async (name) => {
        await settle();
        const image = path.join(out, [theme, scheme, mode, name].join('-') + '.png');
        const g = await d.boundingBox();
        await d.screenshot({ path: image, animations: 'disabled' });
        frames.push({ name, image, g });
        return g;
    };
    const drag = async (locator, deltaX, deltaY) => {
        const bounds = await locator.boundingBox();
        assert.ok(bounds);
        const x = bounds.x + (locator === head ? 18 : bounds.width / 2);
        const y = bounds.y + bounds.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + deltaX, y + deltaY, { steps: 4 });
        await page.mouse.up();
    };
    const events = async () => JSON.parse(await page.locator('#events').textContent()).filter((x) => x !== 'shown');
    await open('interactive');
    const initial = await capture('interactive-rest');
    await drag(head, 72, 48);
    const moved = await capture('physically-dragged');
    assert.ok(Math.abs(moved.x - initial.x - 72) < 3 && Math.abs(moved.y - initial.y - 48) < 3, JSON.stringify({ initial, moved }));
    await drag(handle, 47, 38);
    const resized = await capture('physically-resized');
    assert.ok(resized.width - moved.width >= 44 && resized.height - moved.height >= 34, JSON.stringify({ moved, resized }));
    const log = await events();
    assert.deepEqual(log.slice(0, 2), ['drag-start', 'drag-end']);
    assert.equal(log[2], 'resize-start');
    assert.equal(log.at(-1), 'resize-end');
    assert.ok(log.includes('resize'));
    await close();
    await open('fixed');
    const fixed = await d.boundingBox();
    await drag(head, 70, 44);
    await settle();
    assert.deepEqual(await d.boundingBox(), fixed);
    assert.equal(await handle.count(), 0);
    assert.deepEqual(await events(), log);
    await close();
    await open('long');
    const before = await capture('long-top');
    const f = await footer.boundingBox();
    assert.ok(f.y + f.height <= before.y + before.height);
    const content = page.locator('#content');
    const box = await content.boundingBox();
    await page.mouse.move(box.x + 20, box.y + Math.min(50, box.height / 2));
    await page.mouse.wheel(0, 5500);
    await page.waitForFunction(() => {
        const e = document.querySelector('#content');
        return e.scrollTop > 0;
    });
    await capture('long-bottom');
    assert.deepEqual(await footer.boundingBox(), f);
    await close();
    assert.deepEqual(errors, []);
    return { frames, failures };
}
await runPackedAuraBrowser({ fixture, verify, name: 'dialog-physical', useInstalledPackage: true, pageOptions: { viewport: { width: 990, height: 735 } } });
