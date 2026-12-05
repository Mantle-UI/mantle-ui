/* Exercise media lifecycle, timers, buttons and full-screen portal behavior against the packed public entries. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Galleria } from '@mantle-ui/react/galleria';
import { Carousel } from '@mantle-ui/react/carousel';
IMPORT_PRESET
const items = ['Red','Green','Blue'];
const pictures = ['#d33','#3b3','#36d'];
const photo = (name) => {
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140"><rect width="320" height="140" fill="'+pictures[items.indexOf(name)]+'"/></svg>';
 return h('img',{alt:name,src:'data:image/svg+xml,'+encodeURIComponent(svg),width:320,height:140});
};
const thumb = (name) => h('span', null, 'Preview ' + name);
function GalleriaFixtures() {
 const ref = useRef();
 const [events,setEvents]=useState('closed');
 return h('main',null,
  h('section',{id:'gallery-inline'},h(Galleria,{value:items,item:photo,thumbnail:thumb,showItemNavigators:true,showThumbnails:false,showIndicators:true,circular:true})),
  h('section',{id:'gallery-auto'},h(Galleria,{value:items,item:photo,showThumbnails:false,autoPlay:true,transitionInterval:450})),
  h('section',{id:'gallery-full'},
   h('button',{onClick:()=>ref.current.show()},'Open full screen'),
   h('output',null,events),
   h(Galleria,{ref,value:items,item:photo,showItemNavigators:true,showThumbnails:false,fullScreen:true,closeOnEscape:true,onShow:()=>setEvents('opened'),onHide:()=>setEvents('closed')})),
  ...[0,1].map(key=>h(Galleria,{key,value:items,item:photo,fullScreen:true})));
}
function Carousels() {
 const template=(item)=>h('div',null,item+' card');
 return h('section',{id:'carousels'},
  h('div',{id:'carousel-manual',style:{width:'640px'}},h(Carousel,{value:items,numVisible:1,numScroll:1,itemTemplate:template})),
  h('div',{id:'carousel-auto',style:{width:'640px'}},h(Carousel,{value:items,numVisible:1,numScroll:1,autoplayInterval:550,itemTemplate:template})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(GalleriaFixtures),h(Carousels)));
`;

async function expectInlinePhotoPaint(page, photo, phase) {
    const box = await photo.boundingBox();
    assert.ok(box, 'The inline photo must have a layout box');
    const capture = await page.screenshot({
        clip: { x: Math.floor(box.x + box.width / 2) - 2, y: Math.floor(box.y + box.height / 2) - 2, width: 4, height: 4 }
    });
    const rgb = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 4;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, 4, 4);
        return Array.from(context.getImageData(2, 2, 1, 1).data).slice(0, 3);
    }, capture.toString('base64'));

    assert.deepEqual(rgb, [221, 51, 51], 'Inline photo pixels must not be obscured ' + phase);
}

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const inline = page.locator('#gallery-inline');
    const red = inline.getByRole('img', { name: 'Red' });
    await red.waitFor();
    await page.waitForFunction(() => document.querySelectorAll('.p-galleria-mask').length === 3);
    await page.waitForTimeout(2200);
    assert.ok(await red.isVisible(), 'Inline Galleria image must remain visible after settling');
    assert.equal(await red.evaluate((img) => img.complete && img.naturalWidth > 0), true);
    await expectInlinePhotoPaint(page, red, 'with three closed masks');
    await inline.locator('.p-galleria-item-prev').click();
    await inline.getByRole('img', { name: 'Blue' }).waitFor();
    await inline.locator('.p-galleria-item-next').click();
    await red.waitFor();
    const auto = page.locator('#gallery-auto');
    await auto.getByRole('img', { name: 'Blue' }).waitFor();
    await page.waitForTimeout(1000);
    assert.ok(await auto.getByRole('img', { name: 'Blue' }).isVisible(), 'Non-circular autoplay stops on final item');
    const open = page.getByRole('button', { name: 'Open full screen' });
    const mask = page.locator('.p-galleria-mask').first();
    const event = page.locator('#gallery-full output');
    await open.click();
    await mask.waitFor();
    assert.equal(await mask.evaluate((el) => !document.getElementById('app').contains(el)), true);
    await event.filter({ hasText: 'opened' }).waitFor();
    await mask.locator('.p-galleria-item-next').click();
    await mask.getByRole('img', { name: 'Green' }).waitFor();
    await page.keyboard.press('Escape');
    await mask.locator('.p-galleria-fullscreen').waitFor({ state: 'hidden' });
    assert.equal(await mask.evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    await event.filter({ hasText: 'closed' }).waitFor();
    assert.equal(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY === 'hidden'), false, 'Fullscreen close releases page scroll lock');
    await open.click();
    await mask.locator('.p-galleria-close').click();
    await mask.locator('.p-galleria-fullscreen').waitFor({ state: 'hidden' });
    assert.equal(await mask.evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    await red.scrollIntoViewIfNeeded();
    await expectInlinePhotoPaint(page, red, 'after fullscreen closes');
    const manualCarousel = page.locator('#carousel-manual');
    assert.ok(await manualCarousel.locator('.p-carousel-prev').isDisabled());
    const firstPage = await manualCarousel.locator('[aria-current=page]').getAttribute('aria-label');
    await manualCarousel.locator('.p-carousel-next').click();
    await page.waitForFunction((first) => document.querySelector('#carousel-manual [aria-current=page]')?.getAttribute('aria-label') !== first, firstPage);
    await manualCarousel.getByRole('group').filter({ hasText: 'Green card' }).waitFor();
    await manualCarousel.locator('.p-carousel-next').click();
    assert.ok(await manualCarousel.locator('.p-carousel-next').isDisabled());
    const autoCarousel = page.locator('#carousel-auto [aria-current=page]');
    await autoCarousel.waitFor();
    const active = await autoCarousel.getAttribute('aria-label');
    await page.waitForFunction((first) => document.querySelector('#carousel-auto [aria-current=page]')?.getAttribute('aria-label') !== first, active);
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'inline red pixels stay painted after 2.2 seconds under three closed masks and again after fullscreen closes; circular navigation wraps',
            'non-circular slideshow advances and stops on last image',
            'full-screen body portal, onShow/onHide, Escape and native close, page scroll unlocked',
            'Carousel previous/next and terminal disabled states',
            'Carousel autoplay advances current-page indicator'
        ]
    };
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'media' });
