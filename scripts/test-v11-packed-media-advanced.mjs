/* Packed responsive, pointer, touch, and media lifecycle coverage. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useCallback, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Carousel} from '@mantle-ui/react/carousel';
import {Galleria} from '@mantle-ui/react/galleria';
IMPORT_PRESET
const cards = ['Crimson','Lime','Azure','Gold','Pink','Indigo'];
const autoCards = cards.slice(0,3);
const colors = ['#c33','#3b3','#36d','#db3','#d39','#639'];
const photo = name => {
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="228" height="105"><rect width="228" height="105" fill="'+colors[cards.indexOf(name)]+'"/></svg>';
    return h('img',{alt:name,src:'data:image/svg+xml,'+encodeURIComponent(svg),style:{display:'block',width:'228px',height:'105px'}});
};
const card = name => h('div',{'data-media-card':name},name+' card');
const thumb = name => h('span',{'data-thumb':name,style:{display:'block',whiteSpace:'nowrap'}},'Preview '+name);
const indicator = index => h('span',{'data-indicator':index,style:{display:'inline-block',padding:'4px'}},'Go '+cards[index]);
const carouselBreakpoints = [{breakpoint:'900px',numVisible:2,numScroll:2},{breakpoint:'600px',numVisible:1,numScroll:1}];
const galleryBreakpoints = [{breakpoint:'900px',numVisible:3},{breakpoint:'600px',numVisible:2}];

function ResponsiveMedia(){
    const [page,setPage]=useState(0);
    return h('main',null,
        h('section',{id:'responsive-carousel',style:{maxWidth:'900px'}},h(Carousel,{value:cards,numVisible:3,numScroll:3,responsiveOptions:carouselBreakpoints,page,onPageChange:event=>setPage(event.page),itemTemplate:card}),h('output', null, page)),
        h('section',{id:'thumbnail-gallery',style:{maxWidth:'700px'}},h(Galleria,{value:cards,item:photo,thumbnail:thumb,showThumbnailNavigators:true,showThumbnails:true,numVisible:4,responsiveOptions:galleryBreakpoints})),
        h('section',{id:'custom-gallery',style:{maxWidth:'440px'}},h(Galleria,{value:cards,item:photo,showThumbnails:false,showIndicators:true,changeItemOnIndicatorHover:true,showIndicatorsOnItem:true,indicatorsPosition:'left',indicator,showItemNavigators:true,showItemNavigatorsOnHover:true})),
        h('section',{id:'keyboard-gallery',style:{maxWidth:'440px'}},h(Galleria,{value:cards,item:photo,showThumbnails:false,showIndicators:true})));
}
function AutoplayMedia({circular=false}){
    const [carouselPage,setCarouselPage]=useState(0);
    const [galleryIndex,setGalleryIndex]=useState(0);
    const [carouselLog,setCarouselLog]=useState([]);
    const [galleryLog,setGalleryLog]=useState([]);
    const [mounted,setMounted]=useState(true);
    const onCarousel=useCallback(event=>{setCarouselPage(event.page);setCarouselLog(log=>[...log,event.page]);},[]);
    const onGallery=useCallback(event=>{setGalleryIndex(event.index);setGalleryLog(log=>[...log,event.index]);},[]);
    return h('main',null,
        h('button',{id:'unmount-autoplay',onClick:()=>setMounted(false)},'Remove autoplay media'),
        h('section',{id:'autoplay-carousel',style:{maxWidth:'640px'}},mounted&&h(Carousel,{
            value:autoCards,autoplayInterval:550,numVisible:1,numScroll:1,page:carouselPage,
            onPageChange:onCarousel,itemTemplate:card
        }),h('output',null,JSON.stringify(carouselLog))),
        h('section',{id:'autoplay-carousel-uncontrolled',style:{maxWidth:'640px'}},mounted&&h(Carousel,{value:autoCards,autoplayInterval:550,numVisible:1,numScroll:1,itemTemplate:card})),
        h('section',{id:'autoplay-gallery'},mounted&&h(Galleria,{
            value:autoCards,item:photo,showThumbnails:false,showIndicators:true,autoPlay:true,circular,transitionInterval:350,activeIndex:galleryIndex,
            onItemChange:onGallery
        }),h('output',null,JSON.stringify(galleryLog))));
}
function FullScreenMedia(){
    const ref=useRef();
    const [mounted,setMounted]=useState(true);
    const [last,setLast]=useState('closed');
    return h('section',{id:'full-media'},
        h('button',{onClick:()=>ref.current.show()},'Open packed full gallery'),
        h('output',null,last),
        mounted&&h(Galleria,{
            ref,value:cards,item:photo,thumbnail:thumb,showThumbnails:true,fullScreen:true,closeOnEscape:true,onShow:()=>setLast('opened'),onHide:()=>setLast('closed'),
            footer:h('button',{onClick:()=>setMounted(false)},'Unmount open gallery')
        }));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
    location.hash==='#play'||location.hash==='#running-cleanup'?h(AutoplayMedia,{circular:location.hash==='#running-cleanup'}):location.hash==='#full'?h(FullScreenMedia):h(ResponsiveMedia)));
`;

const id = (page, name) => page.locator('#' + name);
const selectedGalleryThumbnail = (gallery) => gallery.locator('[data-pc-section="thumbnailitem"][data-p-active="true"]');
async function activeCarousel(root) {
    return root.locator('[aria-current="page"]').evaluateAll((nodes) => nodes[0]?.getAttribute('aria-label') ?? null);
}
async function swipe(page, target, dx, dy) {
    await target.scrollIntoViewIfNeeded();
    const center = await target.boundingBox();
    assert.ok(center);
    const x = center.x + center.width / 2;
    const y = center.y + center.height / 2;
    const cdp = await page.context().newCDPSession(page);
    try {
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        const touch = (offset) => [{ x: x + dx * offset, y: y + dy * offset, id: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(0) });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(0.5) });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(1) });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
        await cdp.detach();
    }
}

async function responsive(page, url) {
    const carousel = id(page, 'responsive-carousel');
    const gallery = id(page, 'thumbnail-gallery');
    const thumbs = gallery.locator('[data-pc-section="thumbnailitem"]');
    const firstThumb = thumbs.first();
    const firstCarouselCell = carousel.locator('.p-carousel-item').first();
    async function verify(width, cardsVisible, thumbsVisible) {
        await page.setViewportSize({ width, height: 850 });
        await page
            .waitForFunction(
                ({ cardsVisible, thumbsVisible }) => {
                    const card = document.querySelector('#responsive-carousel .p-carousel-item');
                    const thumb = document.querySelector('#thumbnail-gallery [data-pc-section="thumbnailitem"]');
                    return (
                        Math.abs(parseFloat(getComputedStyle(card).flexBasis) - 100 / cardsVisible) < 0.02 &&
                        Math.abs(parseFloat(getComputedStyle(thumb).flexBasis) - 100 / thumbsVisible) < 0.02 &&
                        document.querySelectorAll('#responsive-carousel .p-carousel-item:not([aria-hidden="true"])').length === cardsVisible
                    );
                },
                { cardsVisible, thumbsVisible }
            )
            .catch(async (error) => {
                const cells = await carousel.locator('.p-carousel-item').evaluateAll((items) => items.map((el) => [el.getAttribute('aria-hidden'), getComputedStyle(el).flexBasis, el.getBoundingClientRect().width]));
                const previews = await thumbs.evaluateAll((items) => items.map((el) => [getComputedStyle(el).flexBasis, el.getBoundingClientRect().width]));
                throw Error(JSON.stringify({ width, cardsVisible, thumbsVisible, cells, previews }), { cause: error });
            });
        return { viewport: width, carouselFlex: await firstCarouselCell.evaluate((el) => getComputedStyle(el).flexBasis), thumbnailFlex: await firstThumb.evaluate((el) => getComputedStyle(el).flexBasis) };
    }
    await page.setViewportSize({ width: 1120, height: 850 });
    await page.goto(url);
    await firstCarouselCell.waitFor();
    const responsive = [await verify(1120, 3, 4), await verify(810, 2, 3), await verify(540, 1, 2)];
    const next = carousel.locator('.p-carousel-next');
    await next.click();
    assert.equal(await carousel.locator('output').textContent(), '1');
    const source = carousel.locator('.p-carousel-items-content');
    await swipe(page, source, -85, 0);
    await page.waitForFunction(() => document.querySelector('#responsive-carousel output').textContent === '2');
    await swipe(page, source, 85, 0);
    await page.waitForFunction(() => document.querySelector('#responsive-carousel output').textContent === '1');
    await carousel.locator('[data-pc-section="indicator"] > button').last().click();
    assert.equal(await carousel.locator('output').textContent(), '5');
    assert.ok(await next.isDisabled());
    await carousel.locator('[data-pc-section="indicator"] > button').first().click();
    assert.equal(await carousel.locator('output').textContent(), '0');
    assert.ok(await carousel.locator('.p-carousel-prev').isDisabled());

    await thumbs.locator('[data-thumb="Lime"]').click();
    await gallery.getByRole('img', { name: 'Lime', exact: true }).waitFor();
    assert.ok((await selectedGalleryThumbnail(gallery).textContent()).includes('Lime'));
    await swipe(page, gallery.locator('.p-galleria-thumbnail-items-container'), -55, 0);
    const galleryTouchWorked = await gallery
        .getByRole('img', { name: 'Azure', exact: true })
        .waitFor({ timeout: 1200 })
        .then(
            () => true,
            () => false
        );
    if (!galleryTouchWorked && process.env.MANTLE_TEST_V10_STATIC === '1') {
        await gallery.locator('.p-galleria-thumbnail-next').click();
    } else {
        assert.ok(galleryTouchWorked, 'touch on thumbnail strip must go to next photo');
    }
    await gallery.getByRole('img', { name: 'Azure', exact: true }).waitFor();
    assert.ok((await selectedGalleryThumbnail(gallery).textContent()).includes('Azure'));
    const currentThumb = selectedGalleryThumbnail(gallery).locator('[data-pc-section="thumbnailitemcontent"]');
    await currentThumb.press('ArrowRight');
    const goldThumb = thumbs.filter({ hasText: 'Preview Gold' }).locator('[data-pc-section="thumbnailitemcontent"]');
    assert.ok(await goldThumb.evaluate((el) => el === document.activeElement));
    await page.keyboard.press('Enter');
    await gallery.getByRole('img', { name: 'Gold', exact: true }).waitFor();
    assert.ok((await selectedGalleryThumbnail(gallery).textContent()).includes('Gold'));

    const custom = id(page, 'custom-gallery');
    const customNext = custom.locator('.p-galleria-item-next');
    await customNext.scrollIntoViewIfNeeded();
    await page.mouse.move(5, 5);
    assert.equal(await customNext.evaluate((el) => getComputedStyle(el).opacity), '0');
    await custom.locator('.p-galleria-item-wrapper').hover();
    assert.equal(await customNext.evaluate((el) => getComputedStyle(el).opacity), '1');
    await custom.locator('[data-indicator="2"]').hover();
    await custom.getByRole('img', { name: 'Azure', exact: true }).waitFor();
    const chosen = custom.locator('[data-pc-section="indicator"][data-p-highlight="true"] [data-indicator]');
    assert.equal(await chosen.getAttribute('data-indicator'), '2');
    await custom.locator('[data-indicator="4"]').click();
    assert.equal(await chosen.getAttribute('data-indicator'), '4');
    await custom.getByRole('img', { name: 'Pink', exact: true }).waitFor();
    const customSelectedAria = await custom.locator('[data-pc-section="indicator"][data-p-highlight="true"]').last().getAttribute('aria-selected');

    const keyGallery = id(page, 'keyboard-gallery');
    const keyboardErrors = [];
    const keyError = (error) => keyboardErrors.push(error.message);
    page.on('pageerror', keyError);
    const indicators = keyGallery.locator('[data-pc-section="indicator"]');
    const initialTabIndices = await indicators.locator('button').evaluateAll((elements) => elements.map((el) => el.tabIndex));
    const firstIndicator = indicators.first().locator('button');
    await firstIndicator.press('ArrowRight');
    const arrowFocusIndex = await indicators.evaluateAll((elements) => elements.findIndex((el) => el.contains(document.activeElement)));
    await indicators.nth(1).locator('button').press('Space');
    await keyGallery.getByRole('img', { name: 'Lime', exact: true }).waitFor();
    if (process.env.MANTLE_TEST_GALLERIA_OBSERVE !== '1') {
        const tabs = keyGallery.getByRole('tablist');
        const selected = tabs.getByRole('tab', { selected: true });
        assert.equal(await selected.getAttribute('aria-controls'), await keyGallery.getByRole('img', { name: 'Lime', exact: true }).evaluate((image) => image.parentElement.id));
        await page.keyboard.press('End');
        assert.ok(
            await tabs
                .getByRole('tab')
                .last()
                .evaluate((tab) => tab === document.activeElement)
        );
        await page.keyboard.press('Home');
        assert.ok(
            await tabs
                .getByRole('tab')
                .first()
                .evaluate((tab) => tab === document.activeElement)
        );
    }
    page.off('pageerror', keyError);
    return { responsive, galleryTouchWorked, customSelectedAria, keyboard: { initialTabIndices, arrowFocusIndex, errors: keyboardErrors } };
}

async function autoplay(page, url) {
    await page.goto('about:blank');
    await page.goto(url + '#play');
    const carousel = id(page, 'autoplay-carousel');
    const gallery = id(page, 'autoplay-gallery');
    const uncontrolled = id(page, 'autoplay-carousel-uncontrolled');
    const carouselLog = carousel.locator('output');
    const galleryLog = gallery.locator('output');
    await carousel.locator('[aria-current="page"]').waitFor();
    const initially = await activeCarousel(carousel);
    await carousel.locator('.p-carousel-items-content').hover();
    await page.waitForFunction(() => JSON.parse(document.querySelector('#autoplay-carousel output').textContent).includes(0));
    const wrappedWhileHovered = JSON.parse(await carouselLog.textContent());
    assert.ok(
        wrappedWhileHovered.some((index) => index === 2),
        'carousel visits terminal index'
    );
    assert.ok(
        wrappedWhileHovered.some((index) => index === 0),
        'carousel wraps with autoplay, which implies circular'
    );
    await carousel.locator('.p-carousel-next').click();
    const manual = await activeCarousel(carousel);
    await uncontrolled.locator('.p-carousel-next').click();
    const uncontrolledManual = await activeCarousel(uncontrolled);
    assert.ok(uncontrolledManual, 'uncontrolled Carousel must still expose a valid current indicator after manual navigation');
    await gallery.getByRole('img', { name: 'Azure', exact: true }).waitFor();
    assert.deepEqual(JSON.parse(await galleryLog.textContent()), [1, 2]);
    await page.waitForTimeout(1200);
    const settledManual = await activeCarousel(carousel);
    const stoppedCarousel = await carouselLog.textContent();
    assert.equal(await activeCarousel(uncontrolled), uncontrolledManual, 'Carousel uncontrolled manual navigation stops autoplay');
    await page.waitForTimeout(1200);
    assert.equal(await activeCarousel(carousel), settledManual, 'Carousel controlled mode remains stopped after settling');
    assert.equal(await carouselLog.textContent(), stoppedCarousel);
    assert.deepEqual(JSON.parse(await galleryLog.textContent()), [1, 2], 'non-circular Galleria stops at last item');
    return { initially, wrappedWhileHovered, manual, settledManual, uncontrolledManual };
}
async function unmountWhileAutoplayRuns(page, url) {
    await page.goto('about:blank');
    await page.goto(url + '#running-cleanup');
    const carousel = id(page, 'autoplay-carousel');
    const gallery = id(page, 'autoplay-gallery');
    await carousel.locator('.p-carousel-items-content').hover();
    await page
        .waitForFunction(() => ['#autoplay-carousel', '#autoplay-gallery'].every((selector) => JSON.parse(document.querySelector(selector + ' output').textContent).length >= 2))
        .catch(async (error) => {
            throw Error(JSON.stringify(await page.evaluate(() => ({ hash: location.hash, outputs: [...document.querySelectorAll('output')].map((el) => el.textContent) }))), { cause: error });
        });
    await page.locator('#unmount-autoplay').click();
    await carousel.locator('.p-carousel').waitFor({ state: 'detached' });
    await gallery.locator('.p-galleria').waitFor({ state: 'detached' });
    const counts = await Promise.all([carousel.locator('output').textContent(), gallery.locator('output').textContent()]);
    await page.waitForTimeout(1200);
    assert.deepEqual(await Promise.all([carousel.locator('output').textContent(), gallery.locator('output').textContent()]), counts);
    return { carouselBeforeUnmount: JSON.parse(counts[0]), galleriaBeforeUnmount: JSON.parse(counts[1]) };
}

async function fullscreen(page, url) {
    await page.goto('about:blank');
    await page.goto(url + '#full');
    const open = page.getByRole('button', { name: 'Open packed full gallery' });
    const event = id(page, 'full-media').locator('output');
    const mask = page.locator('.p-galleria-mask');
    const locked = () => page.locator('body').evaluate((el) => getComputedStyle(el).overflowY === 'hidden');
    await open.click();
    await event.filter({ hasText: 'opened' }).waitFor();
    assert.ok(await locked(), 'fullscreen locks body');
    await mask.locator('.p-galleria-close').click();
    await event.filter({ hasText: 'closed' }).waitFor();
    assert.equal(await locked(), false, 'standard close unlocks body');
    assert.equal(await mask.evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    const afterCloseDialog = (await mask.getAttribute('role')) === 'dialog' && (await mask.getAttribute('aria-modal')) === 'true';
    await open.click();
    await event.filter({ hasText: 'opened' }).waitFor();
    await mask.getByRole('button', { name: 'Unmount open gallery' }).click();
    await mask.waitFor({ state: 'detached' });
    const unlocksOnUnmount = !(await locked());
    return { afterCloseDialog, unlocksOnUnmount };
}

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const dimensions = await responsive(page, url);
    const timers = await autoplay(page, url);
    const intervalCleanup = await unmountWhileAutoplayRuns(page, url);
    const cleanup = await fullscreen(page, url);
    assert.deepEqual(errors, dimensions.keyboard.errors);
    if (process.env.MANTLE_TEST_GALLERIA_OBSERVE === '1') {
        assert.ok(errors.every((message) => message.includes('parentElement')));
    } else {
        assert.deepEqual(errors, []);
        assert.equal(dimensions.customSelectedAria, 'true');
        assert.equal(dimensions.keyboard.arrowFocusIndex, 1);
        assert.deepEqual(dimensions.keyboard.initialTabIndices, [0, -1, -1, -1, -1, -1]);
        assert.equal(cleanup.afterCloseDialog, false);
        assert.equal(cleanup.unlocksOnUnmount, true);
    }
    return {
        mode,
        scheme,
        observations: { dimensions, timers, intervalCleanup, cleanup },
        checks: [
            'Carousel responsive actual cards and CSS item basis for 3/2/1 items, manual navigator, real CDP swipe both ways and terminal indicators',
            dimensions.galleryTouchWorked
                ? 'Galleria responsive thumbnail sizing 4/3/2, physical mouse selection, CDP thumb swipe, keyboard focus and selection'
                : 'Galleria v10 comparison: responsive thumbnails, pointer controls and keyboard focus; touch outcome separately observed',
            'Galleria hover-only item controls and active custom indicator on pointer hover and click',
            'Galleria default indicator Space activation; ArrowRight roving and ARIA separately observed',
            'Carousel autoplay wraps while hovered; manual navigation stops it; controlled handoff separately observed',
            'Galleria non-circular autoplay reaches its terminal item; unmounting actively playing circular galleries and carousels stops callbacks',
            'Galleria standard fullscreen close removes pointer interception and scroll lock; removal while open separately observed'
        ]
    };
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'media-advanced' });
