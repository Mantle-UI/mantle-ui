/* Packed media/display screenshots; requires MANTLE_TEST_SCREENSHOTS. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Carousel} from '@mantle-ui/react/carousel';
import {Galleria} from '@mantle-ui/react/galleria';
import {Image} from '@mantle-ui/react/image';
import {Skeleton} from '@mantle-ui/react/skeleton';
IMPORT_PRESET
const items=['Coral','Leaf','Ocean'];
const colors=['#d34d55','#42965f','#365fc6'];
const src=(item)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="270" height="120"><rect width="270" height="120" fill="'+colors[items.indexOf(item)]+'"/></svg>');
const photo=(item)=>h('img',{src:src(item),alt:item,width:270,height:120});
const card=(item)=>h('div',{className:'sample-slide'},h('strong',null,item+' slide'),h('div',{className:'sample-swatch',style:{background:colors[items.indexOf(item)]}}));
const css=document.createElement('style');
css.textContent='body{margin:0;background:var(--mantle-surface-ground,#eee);color:var(--mantle-text-color,#202020);font-family:system-ui}.fixture{padding:24px;max-width:890px;margin:auto}.fixture h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.tile{min-width:0;padding:16px;border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px}.tile h2{margin-top:0;font-size:17px}.sample-slide{text-align:center}.sample-swatch{height:80px;margin:6px auto;width:90%;border-radius:6px}.placeholder{display:flex;gap:12px;align-items:center}.lines{display:grid;gap:8px}#open-gallery{margin-top:10px}';
document.head.append(css);
function App(){
 const gallery=useRef();
 const [loading,setLoading]=useState(true);
 const [galleryOpen,setGalleryOpen]=useState(false);
 const [imageOpen,setImageOpen]=useState(false);
 const tile=(id,title,...children)=>h('section',{id,className:'tile'},h('h2',null,title),...children);
 return h('div',{className:'fixture'},h('h1',null,'Media and loading states'),
  h('div',{className:'grid'},
   tile('carousel','Carousel',h(Carousel,{value:items,numVisible:1,numScroll:1,itemTemplate:card})),
   tile('gallery','Galleria',
    h(Galleria,{value:items,item:photo,showThumbnails:false,showIndicators:true,showItemNavigators:true,circular:true}),
    h('button',{id:'open-gallery',onClick:()=>gallery.current.show()},'Open full-screen gallery'),
    h(Galleria,{ref:gallery,value:items,item:photo,showThumbnails:false,showItemNavigators:true,fullScreen:true,closeOnEscape:true,
     onShow:()=>setGalleryOpen(true),onHide:()=>setGalleryOpen(false)}),
    ...[1,2].map(key=>h(Galleria,{key,value:items,item:photo,fullScreen:true}))),
   tile('image','Image',h(Image,{alt:'Image Coral',src:src('Coral'),width:'190',preview:true,onShow:()=>setImageOpen(true),onHide:()=>setImageOpen(false)})),
   tile('loading','Skeleton',loading
    ? h('div',{className:'placeholder','aria-busy':'true'},
       h(Skeleton,{id:'skeleton-circle',shape:'circle',size:'48px'}),
       h('div',{className:'lines'},h(Skeleton,{id:'skeleton-line',width:'150px',height:'12px'}),
        h(Skeleton,{id:'skeleton-still',width:'108px',height:'12px',animation:'none'})))
    : h('p',{id:'loaded'},'Loaded content'),
    h('button',{id:'load',onClick:()=>setLoading(false)},'Finish loading'))),
  h('output',{'data-gallery':galleryOpen,'data-image':imageOpen}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const folder = process.env.MANTLE_TEST_SCREENSHOTS;
const contrastOnly = process.env.MANTLE_TEST_GALLERIA_CONTRAST_ONLY === '1';
assert.ok(folder || contrastOnly, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
if (folder) {
    await mkdir(folder, { recursive: true });
}

const colorChannels = (color) => color.match(/\d*\.?\d+/g).map(Number);

async function pixelAt(page, screenshot, x, y) {
    return page.evaluate(
        async ({ image, x, y }) => {
            const picture = new Image();
            picture.src = 'data:image/png;base64,' + image;
            await picture.decode();
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(picture, x, y, 1, 1, 0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
        },
        { image: screenshot.toString('base64'), x: Math.floor(x), y: Math.floor(y) }
    );
}

async function pixel(page, element, screenshot, expected, label, tolerance = 0) {
    const bounds = await element.boundingBox();
    assert.ok(bounds && bounds.width >= 4 && bounds.height >= 4, label + ' has a visible paint box');
    const rgb = await pixelAt(page, screenshot, bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    assert.ok(
        rgb.every((value, i) => Math.abs(value - expected[i]) <= tolerance),
        label + ' paints the expected RGB: ' + rgb + ' vs ' + expected
    );
}

async function navigatorPaint(page, button, screenshot) {
    const icon = button.locator('svg');
    const color = await icon.evaluate((el) => getComputedStyle(el).color);
    const bounds = await button.boundingBox();
    assert.ok(bounds);
    // Sample left of the centered icon, inside this button's actual visible backdrop.
    const backdrop = await pixelAt(page, screenshot, bounds.x + 3, bounds.y + bounds.height / 2);
    const luminance = (channels) =>
        channels
            .slice(0, 3)
            .map((value) => {
                const unit = value / 255;
                return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
            })
            .reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0);
    const [red, green, blue, alpha = 1] = colorChannels(color);
    const painted = [red, green, blue].map((channel, i) => channel * alpha + backdrop[i] * (1 - alpha));
    const values = [luminance(painted), luminance(backdrop)].sort((a, b) => a - b);
    const contrast = Math.round(((values[1] + 0.05) / (values[0] + 0.05)) * 100) / 100;
    return { color, backdrop, contrast };
}

async function inspectFullscreen(page, portrait, check, leaf) {
    await page.locator('#open-gallery').click();
    await page.waitForFunction(() => document.querySelector('output').dataset.gallery === 'true');
    const mask = page.locator('.p-galleria-mask').first();
    const fullPhoto = mask.getByRole('img', { name: 'Coral', exact: true });
    await fullPhoto.waitFor();
    assert.equal(await mask.evaluate((el) => !document.getElementById('app').contains(el)), true);
    const fullScene = await portrait('galleria-fullscreen');
    await check(fullPhoto, fullScene, 'Coral');
    const fullNext = mask.locator('.p-galleria-item-next');
    assert.ok(await fullNext.isEnabled());
    const sample = async (control, suffix) => navigatorPaint(page, control, await portrait('galleria-' + suffix));
    const activated = async (control, name) => {
        await control.hover();
        const hover = await sample(control, name + '-hover');
        await page.mouse.down();
        const pressed = await sample(control, name + '-pressed');
        await page.mouse.up();
        return { hover, pressed };
    };
    const enabledGalleriaNavigator = { rest: await navigatorPaint(page, fullNext, fullScene), ...(await activated(fullNext, 'next')) };
    await mask.getByRole('img', { name: 'Leaf', exact: true }).waitFor();
    await page.mouse.move(470, 560);
    const close = mask.locator('.p-galleria-close');
    const galleriaClose = { rest: await sample(close, 'close-rest'), ...(await activated(close, 'close')) };
    await page.waitForFunction(() => document.querySelector('output').dataset.gallery === 'false');
    await page.locator('#open-gallery').click();
    await page.waitForFunction(() => document.querySelector('output').dataset.gallery === 'true');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('output').dataset.gallery === 'false');
    assert.equal(await mask.evaluate((el) => getComputedStyle(el).pointerEvents), 'none');
    if (leaf) {
        await check(leaf, await portrait('galleria-closed'), 'Leaf');
    }

    return { enabledGalleriaNavigator, galleriaClose };
}

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const portrait = async (label) => {
        const file = [theme, scheme, mode, label].join('-') + '.png';
        const path = folder ? join(folder, file) : undefined;
        if (path) {
            screenshots.push(file);
        }
        return page.screenshot({ path, animations: 'disabled', scale: 'css' });
    };
    const rgba = { Coral: [211, 77, 85], Leaf: [66, 150, 95], Ocean: [54, 95, 198] };
    const check = (node, screenshot, name) => pixel(page, node, screenshot, rgba[name], name);
    const carousel = page.locator('#carousel');
    const previous = carousel.locator('.p-carousel-prev');
    const next = carousel.locator('.p-carousel-next');
    const indicator = carousel.locator('[aria-current=page]');
    const gallery = page.locator('#gallery');
    const coral = gallery.getByRole('img', { name: 'Coral', exact: true });
    const output = page.locator('output');
    const skeleton = page.locator('#skeleton-line');
    const skeletonStill = page.locator('#skeleton-still');
    const imageHost = page.locator('#image');
    const imageButton = imageHost.getByRole('button');
    const imageMask = page.locator('.p-image-mask');
    const imagePreview = imageMask.locator('.p-image-preview');
    await coral.waitFor();
    await page.waitForFunction(() => document.querySelectorAll('.p-galleria-mask').length === 3);
    if (mode === 'runtime') await page.waitForSelector('style[data-mantle-theme]', { state: 'attached' });
    // Runtime sets theme variables on Mantle scopes, not necessarily on body. The sample
    // app borrows the active component's semantic palette so both modes depict the same backdrop.
    await skeleton.evaluate((el) => {
        const style = getComputedStyle(el);
        for (const token of ['--mantle-surface-ground', '--mantle-surface-border', '--mantle-text-color']) {
            const value = style.getPropertyValue(token).trim();
            if (!value) throw new Error('Missing fixture palette token ' + token);
            document.body.style.setProperty(token, value);
        }
    });
    if (contrastOnly) {
        const fullscreen = await inspectFullscreen(page, portrait, check);
        assert.deepEqual(errors, []);
        return { mode, scheme, screenshots, ...fullscreen, checks: ['Fullscreen Galleria Next and Close contrast at rest, hover and pressed'] };
    }
    await page.waitForTimeout(2200);

    const opacityPaint = await skeleton.evaluate((el) => {
        const style = getComputedStyle(el);
        return { background: style.backgroundColor, body: getComputedStyle(document.body).backgroundColor, size: [el.offsetWidth, el.offsetHeight], animation: getComputedStyle(el, '::after').animationName };
    });
    const stillAnimation = await skeletonStill.evaluate((el) => getComputedStyle(el, '::after').animationName);
    assert.deepEqual(opacityPaint.size, [150, 12]);
    assert.notEqual(opacityPaint.background, opacityPaint.body);
    assert.notEqual(opacityPaint.background, 'rgba(0, 0, 0, 0)');
    assert.notEqual(opacityPaint.animation, 'none');
    assert.equal(stillAnimation, 'none');
    const circle = page.locator('#skeleton-circle');
    const circlePaint = await circle.evaluate((el) => ({ radius: getComputedStyle(el).borderTopLeftRadius, size: [el.offsetWidth, el.offsetHeight] }));
    assert.deepEqual(circlePaint.size, [48, 48]);
    assert.ok(circlePaint.radius === '50%' || parseFloat(circlePaint.radius) >= 24);
    assert.equal(await skeleton.getAttribute('aria-hidden'), 'true');
    assert.ok(await previous.isDisabled());
    assert.ok(await next.isEnabled());
    assert.equal(await carousel.getByRole('group').filter({ hasText: 'Coral slide' }).count(), 1);
    const indicators = [];
    indicators.push(await indicator.getAttribute('aria-label'));
    const first = await portrait('initial-settled');
    await check(coral, first, 'Coral');
    await check(carousel.getByRole('group').filter({ hasText: 'Coral slide' }).locator('.sample-swatch'), first, 'Coral');
    const stillColor = await skeletonStill.evaluate((el) => getComputedStyle(el).backgroundColor);
    const [red, green, blue, alpha = 1] = colorChannels(stillColor);
    const stillRgb = colorChannels(opacityPaint.body)
        .slice(0, 3)
        .map((backdrop, i) => Math.round([red, green, blue][i] * alpha + backdrop * (1 - alpha)));
    await pixel(page, skeletonStill, first, stillRgb, 'Still skeleton', 1);
    await check(imageHost.getByRole('img', { name: 'Image Coral' }), first, 'Coral');

    await next.click();
    assert.ok(await previous.isEnabled());
    assert.ok(await next.isEnabled());
    assert.equal(await carousel.getByRole('group').filter({ hasText: 'Leaf slide' }).count(), 1);
    indicators.push(await indicator.getAttribute('aria-label'));
    await check(carousel.getByRole('group').filter({ hasText: 'Leaf slide' }).locator('.sample-swatch'), await portrait('carousel-middle'), 'Leaf');
    await next.click();
    assert.ok(await next.isDisabled());
    assert.equal(await carousel.getByRole('group').filter({ hasText: 'Ocean slide' }).count(), 1);
    indicators.push(await indicator.getAttribute('aria-label'));
    assert.equal(new Set(indicators).size, 3);
    await check(carousel.getByRole('group').filter({ hasText: 'Ocean slide' }).locator('.sample-swatch'), await portrait('carousel-last'), 'Ocean');

    await gallery.locator('.p-galleria-item-next').click();
    const leaf = gallery.getByRole('img', { name: 'Leaf', exact: true });
    await leaf.waitFor();
    const { enabledGalleriaNavigator, galleriaClose } = await inspectFullscreen(page, portrait, check, leaf);

    await imageButton.hover();
    await portrait('image-hover');
    await imageButton.click();
    await page.waitForFunction(() => document.querySelector('output').dataset.image === 'true');
    await imagePreview.waitFor();
    const zoomOut = imageMask.getByRole('button', { name: /zoom out/i });
    const zoomIn = imageMask.getByRole('button', { name: /zoom in/i });
    assert.ok(await zoomOut.isEnabled());
    assert.ok(await zoomIn.isEnabled());
    const before = await imagePreview.evaluate((el) => getComputedStyle(el).transform);
    await check(imagePreview, await portrait('image-preview'), 'Coral');
    await zoomIn.click();
    const zoomed = await imagePreview.evaluate((el) => getComputedStyle(el).transform);
    assert.notEqual(zoomed, before);
    await imageMask.getByRole('button', { name: /rotate right/i }).click();
    const rotated = await imagePreview.evaluate((el) => getComputedStyle(el).transform);
    assert.notEqual(rotated, zoomed);
    await check(imagePreview, await portrait('image-zoom-rotated'), 'Coral');
    for (let step = 0; step < 8 && (await zoomIn.isEnabled()); step++) {
        await zoomIn.click();
    }
    assert.ok(await zoomIn.isDisabled());
    await portrait('image-max-zoom');
    await page.keyboard.press('Escape');
    await imageMask.waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.querySelector('output').dataset.image === 'false');
    assert.equal(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY === 'hidden'), false);

    await page.locator('#load').click();
    await page.locator('#loaded').waitFor();
    await skeleton.waitFor({ state: 'detached' });
    await check(leaf, await portrait('closed-and-loaded'), 'Leaf');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        screenshots,
        enabledGalleriaNavigator,
        galleriaClose,
        skeleton: { ...opacityPaint, circle: circlePaint, stillAnimation },
        checks: [
            'Carousel first, middle and last; disabled endpoint buttons and active indicator',
            'Galleria paint after 2.2 seconds with three concurrent masks, fullscreen body portal and Escape restoring visible inline photo',
            'Image thumbnail/hover, preview paint, initial zoom controls, disabled at maximum, zoom and rotate transforms, Escape and scroll unlock',
            'Skeleton circle, shimmer and no-animation variants; placeholders removed when loaded'
        ]
    };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-media', pageOptions: { viewport: { width: 940, height: 720 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        return {
            theme: base.theme,
            scheme: base.scheme,
            skeletonSurfaceEqual: base.skeleton?.background === runtime.skeleton?.background,
            fullNavigatorStatic: base.enabledGalleriaNavigator,
            fullNavigatorRuntime: runtime.enabledGalleriaNavigator,
            skeletonCircleEqual: JSON.stringify(base.skeleton?.circle) === JSON.stringify(runtime.skeleton?.circle)
        };
    });
const contrastFailures = report.flatMap(({ theme, mode, scheme, enabledGalleriaNavigator, galleriaClose }) =>
    Object.entries({ next: enabledGalleriaNavigator, close: galleriaClose }).flatMap(([control, states]) =>
        Object.entries(states)
            .filter(([, paint]) => paint.contrast < 3)
            .map(([state, paint]) => ({ theme, mode, scheme, control, state, ...paint }))
    )
);
console.log(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, result) => total + result.screenshots.length, 0), pairs, contrastFailures }));
if (process.env.MANTLE_TEST_GALLERIA_CONTRAST_OBSERVE !== '1') {
    assert.equal(contrastFailures.length, 0, 'Enabled fullscreen Galleria controls must remain visible against the painted mask');
}
