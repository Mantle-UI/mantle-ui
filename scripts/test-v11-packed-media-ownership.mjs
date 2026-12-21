/* Real mixed media portals: Escape ownership and per-overlay body locks. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dialog} from '@mantle-ui/react/dialog';
import {Galleria} from '@mantle-ui/react/galleria';
import {Image} from '@mantle-ui/react/image';
IMPORT_PRESET
const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="70"><rect width="100" height="70" fill="purple"/></svg>');
function App(){
 const gallery=useRef();
 const [display,setDisplay]=useState(false),[mounted,setMounted]=useState(true),[fullscreen,setFullscreen]=useState(false),[imageOpen,setImageOpen]=useState(false);
 const makeButton=(id,onClick,label)=>h('button',{id,onClick},label);
 return h('main',{style:{minHeight:'215vh'}},
  makeButton('dialog-launch',()=>setDisplay(true),'Open dialog'),
  makeButton('gallery-launch',()=>gallery.current.show(),'Open gallery'),
  h(Dialog,{id:'video-modal',header:'Media settings',visible:display,modal:true,blockScroll:true,onHide:()=>setDisplay(false)},
    makeButton('gallery-child-launch',()=>gallery.current.show(),'Open gallery in dialog')),
  mounted&&h(Galleria,{ref:gallery,value:['preview'],fullScreen:true,closeOnEscape:true,showThumbnails:false,
    onShow:()=>setFullscreen(true),onHide:()=>setFullscreen(false),
    item:()=>h('div',{id:'inside-gallery'},h(Image,{alt:'Gallery preview',src:image,preview:true,onShow:()=>setImageOpen(true),onHide:()=>setImageOpen(false)})),
    footer:makeButton('remove-gallery',()=>setMounted(false),'Remove gallery while open')}),
  h('output',{'data-gallery-open':fullscreen,'data-image-open':imageOpen}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const visible = (locator, state = 'visible', timeout = 2000) =>
    locator.waitFor({ state, timeout }).then(
        () => true,
        () => false
    );
const lock = (page, wanted) =>
    page
        .waitForFunction((expected) => document.body.classList.contains('p-overflow-hidden') === expected, wanted, { timeout: 2000 })
        .then(
            () => true,
            () => false
        );
const galleryShown = (page, wanted) =>
    page
        .waitForFunction((expected) => document.querySelector('output').dataset.galleryOpen === String(expected), wanted, { timeout: 2000 })
        .then(
            () => true,
            () => false
        );
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const refresh = async () => {
        await page.goto('about:blank');
        await page.goto(url);
    };
    const dialog = page.locator('#video-modal');
    const gallery = page.locator('.p-galleria-mask');
    const preview = page.locator('.p-image-preview');
    const imageMask = page.locator('.p-image-mask');
    await refresh();
    await page.locator('#gallery-launch').click();
    assert.ok(await galleryShown(page, true));
    assert.ok(await lock(page, true));
    await gallery.locator('#remove-gallery').click();
    assert.ok(await visible(gallery, 'detached'));
    const unmountedWithoutLockLeak = await lock(page, false);

    await refresh();
    await page.locator('#dialog-launch').click();
    await dialog.waitFor();
    assert.ok(await lock(page, true));
    await page.keyboard.press('Escape');
    const hiddenGalleryLeavesEscapeToDialog = await visible(dialog, 'hidden');
    if (!hiddenGalleryLeavesEscapeToDialog) {
        await dialog.locator('.p-dialog-header-close').click();
        await dialog.waitFor({ state: 'hidden' });
    }
    await page.locator('#dialog-launch').click();
    await dialog.waitFor();
    await dialog.locator('#gallery-child-launch').click();
    assert.ok(await galleryShown(page, true));
    await page.keyboard.press('Escape');
    const visibleGalleryEscapesFirst = await galleryShown(page, false);
    const parentKeepsLock = (await dialog.isVisible()) && (await lock(page, true));
    if (!visibleGalleryEscapesFirst) {
        await gallery.locator('.p-galleria-close').click();
    }
    await dialog.locator('.p-dialog-header-close').click();
    await dialog.waitFor({ state: 'hidden' });
    const finalLockReleased = await lock(page, false);

    await refresh();
    await page.locator('#gallery-launch').click();
    assert.ok(await galleryShown(page, true));
    await gallery.locator('#inside-gallery button').click();
    const imageOpened = await visible(preview);
    // Preview DOM mounts before Image's enter transition and its lifecycle completes.
    // Wait for the settled preview, not merely the first rendered node.
    if (imageOpened && mode !== 'v10-static') {
        await page.waitForFunction(() => document.querySelector('output').dataset.imageOpen === 'true');
    }
    let stackedEscapeInOrder = false;
    if (imageOpened) {
        await page.keyboard.press('Escape');
        const imageClosed = await visible(preview, 'hidden');
        // The Image owns Escape until its modal mask actually leaves the portal.
        const imageMaskRemoved = await visible(imageMask, 'detached');
        const galleryStillOpen = await galleryShown(page, true);
        const stillLocked = await lock(page, true);
        await page.keyboard.press('Escape');
        const galleryClosed = await galleryShown(page, false);
        const unlocked = await lock(page, false);
        stackedEscapeInOrder = imageClosed && imageMaskRemoved && galleryStillOpen && stillLocked && galleryClosed && unlocked;
        if (!stackedEscapeInOrder && mode !== 'v10-static' && process.env.MANTLE_TEST_MEDIA_OWNERSHIP_OBSERVE !== '1') {
            assert.fail(JSON.stringify({ imageClosed, imageMaskRemoved, galleryStillOpen, stillLocked, galleryClosed, unlocked }));
        }
    }
    const observed = { unmountedWithoutLockLeak, hiddenGalleryLeavesEscapeToDialog, visibleGalleryEscapesFirst, parentKeepsLock, finalLockReleased, stackedEscapeInOrder };
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_MEDIA_OWNERSHIP_OBSERVE !== '1') {
        assert.deepEqual(errors, []);
        assert.ok(Object.values(observed).every(Boolean), JSON.stringify(observed));
    }
    return { mode, scheme, checks: [], observed, errors };
}
await runPackedAuraBrowser({ fixture, verify, name: 'media-ownership' });
