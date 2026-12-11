/* Installed Image preview: native attributes, keyboard/pointer, modal lifecycle, and appearance. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}

const legacyDark = /^(?:arya-|bootstrap4-dark-|lara-dark-|luna-|mdc?-dark-|soho-dark$|vela-|viva-dark$)/;
const legacyImageForeground = 'rgb(248, 249, 250)';

const fixture = `
import {createElement as h,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {Image} from '@mantle-ui/react/image';
IMPORT_PRESET
const css=document.createElement('style');css.textContent='body{margin:0;font:15px system-ui}.canvas{margin:12px}.matrix{display:grid;grid-template-columns:repeat(4,minmax(110px,1fr));gap:18px}.case{min-width:0;padding:5px}.case h2{margin:0 0 5px;font:14px system-ui}.normal-responsive{max-width:100%;height:auto}.audit-map{display:none}.audit-icon{font:14px system-ui}';document.head.append(css);
function art(width,height,bg){
 const w=width,h=height;
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="'+w+'" height="'+h+'" fill="'+bg+'"/><rect x="10" y="12" width="'+Math.round(w*0.42)+'" height="'+Math.round(h*0.67)+'" fill="#e2ecec"/><circle cx="'+Math.round(w*.73)+'" cy="'+Math.round(h*.42)+'" r="'+Math.round(Math.min(w,h)*.18)+'" fill="#e78248"/><path d="M12 '+(h-10)+' L'+Math.round(w*.77)+' '+(h-10)+'" stroke="#18181b" stroke-width="4"/></svg>');
}
const thumbnail=art(160,105,'#438aa6');
const zoom=art(320,210,'#6b628d');
const panorama=art(1050,250,'#4e8d64');
const malformed='data:image/png;base64,eA==';
const palette={root:{borderRadius:'17px'},indicator:{background:'rgb(11,104,75)',color:'rgb(255,250,134)'},mask:{background:'rgba(30,40,70,0.82)',color:'rgb(160,239,254)'},action:{color:'rgb(244,178,192)',hoverColor:'rgb(255,222,140)',activeColor:'rgb(195,242,250)'},preview:{borderRadius:'19px'},toolbar:{gap:'11px'}};
const localThumb={'--mantle-image-root-border-radius':'15px','--mantle-image-indicator-background':'rgb(22,111,74)','--mantle-image-indicator-color':'rgb(255,244,36)'};
const localMask={'--mantle-image-mask-background':'rgba(34,45,75,0.82)','--p-image-mask-background':'rgba(34,45,75,0.82)','--mantle-image-mask-color':'rgb(251,240,135)','--mantle-image-action-color':'rgb(250,14,132)','--mantle-image-action-hover-color':'rgb(244,230,145)','--mantle-image-action-active-color':'rgb(211,250,176)','--mantle-image-preview-border-radius':'21px','--mantle-image-toolbar-gap':'12px'};
const shape=(id)=>(opts)=>h('svg',{...opts.iconProps,viewBox:'0 0 16 16',width:16,height:16,'data-image-glyph':id},h('path',{d:'M2 8l4 4 8-8',stroke:'currentColor',fill:'none'}));
window.imageEvents={}; window.imageApi={};
function Fixture({id,title=id,options={},wrapper={},rootExtra={},maskExtra={},buttonExtra={}}){
 const ref=useRef();
 useEffect(()=>{window.imageApi[id]=ref.current;},[id]);
 const stamp=(part,extra={})=>({...extra,['data-image-'+part]:id});
 const mark=(kind)=>{(window.imageEvents[id]||=[]).push(kind);};
 const pt={root:stamp('root',rootExtra),image:stamp('thumb'),button:stamp('trigger',buttonExtra),icon:stamp('indicator'),mask:stamp('mask',maskExtra),
 toolbar:stamp('toolbar'),preview:stamp('preview'),previewContainer:stamp('preview-wrapper'),downloadButton:stamp('download'),
 rotateRightButton:stamp('right'),rotateLeftButton:stamp('left'),zoomOutButton:stamp('out'),zoomInButton:stamp('in'),closeButton:stamp('close'),
 closeIcon:stamp('close-icon'),rotateRightIcon:stamp('right-icon')};
 return h('div',{...wrapper,className:'case '+(wrapper.className||''),id:'case-'+id},h('h2',null,title),
  h(Image,{id,ref,src:thumbnail,alt:title,width:'140',height:'92',pt,onShow:()=>mark('show'),onHide:()=>mark('hide'),onError:()=>mark('error'),...options}));
}
function Scene(){
 const [active,mount]=useState(true);
 return h(Card,{className:'canvas'},h('div',{id:'markers'},h('button',{id:'before',type:'button'},'Before'),h('button',{id:'outside',type:'button'},'Outside preview'),h('button',{id:'unmount',type:'button',onClick:()=>mount(false)},'Unmount sample')),
  h('map',{name:'sample-map',className:'audit-map'},h('area',{shape:'rect',coords:'0,0,20,20',href:'#marker',alt:'Local example'})),
  h('div',{className:'matrix'},
  h(Fixture,{id:'ordinary',title:'Plain image',options:{loading:'eager',crossOrigin:'anonymous',referrerPolicy:'no-referrer',useMap:'#sample-map',imageClassName:'normal-responsive'}}),
  h(Fixture,{id:'missing',title:'Absent URI',options:{src:null}}),
  h(Fixture,{id:'failed',title:'Native alternate text',options:{src:malformed}}),
  h(Fixture,{id:'demo',title:'Preview artwork',options:{preview:true,zoomSrc:zoom,downloadable:true,loading:'lazy',crossOrigin:'anonymous',referrerPolicy:'no-referrer'}}),
  h(Fixture,{id:'template',title:'Indicator template',options:{preview:true,indicatorIcon:shape('ignored'),template:(props)=>h('span',{'data-template':props.alt,className:'audit-icon'},'Preview this'),closeIcon:shape('close'),rotateRightIcon:shape('right')},buttonExtra:{'aria-label':'Open custom image'},maskExtra:{'aria-label':'Custom image viewer'}}),
  h(Fixture,{id:'icon',title:'Indicator icon',options:{preview:true,indicatorIcon:shape('trigger')},wrapper:{dir:'rtl'},maskExtra:{dir:'rtl'}}),
  h(Fixture,{id:'panorama',title:'Wide preview',options:{preview:true,zoomSrc:panorama,imageClassName:'normal-responsive'},rootExtra:{style:{maxWidth:'100%'}},wrapper:{style:{maxWidth:86}}}),
  h(Fixture,{id:'bad-preview',title:'Broken zoom alternate text',options:{preview:true,zoomSrc:malformed}}),
  h(Fixture,{id:'scoped-css',title:'Scoped CSS',options:{preview:true},rootExtra:{style:localThumb},maskExtra:{style:localMask}}),
  h(Fixture,{id:'scoped-dt',title:'Scoped DT',options:{preview:true,dt:palette}}),
  h(Fixture,{id:'optout',title:'Escape opt-out',options:{preview:true,closeOnEscape:false}}),
  h(Fixture,{id:'unstyled',title:'Unstyled image',options:{unstyled:true}}),
  active&&h(Fixture,{id:'temporary',title:'Unmount open',options:{preview:true}})
 ));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const observations = {};
    const images = [];
    const checks = [];
    const paint = {};
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(url);
    const get = (part, id) => page.locator('[data-image-' + part + '="' + id + '"]');
    const trigger = (id) => get('trigger', id);
    const mask = (id) => get('mask', id);
    const preview = (id) => get('preview', id);
    const closeControl = (id) => get('close', id);
    const events = (id) => page.evaluate((id) => window.imageEvents[id] ?? [], id);
    await get('thumb', 'ordinary').waitFor();
    await page.evaluate(() => document.fonts.ready);

    const check = async (label, action) => {
        try {
            await action();
            checks.push(label);
        } catch (error) {
            findings.push({
                label,
                error: String(error.message).split('\n').slice(0, 7).join('\n'),
                location: error.stack
                    ?.split('\n')
                    .find((line) => line.includes('image-state-matrix.mjs'))
                    ?.trim()
            });
            for (const button of await page.locator('[data-image-close]').all()) {
                if (await button.isVisible()) {
                    await button.click({ timeout: 500 }).catch(() => {});
                }
            }
            await page
                .locator('[data-image-mask]')
                .waitFor({ state: 'detached', timeout: 850 })
                .catch(() => {});
        }
    };
    const locked = () => page.locator('body').evaluate((el) => getComputedStyle(el).overflowY === 'hidden');
    const unlocked = async () =>
        page
            .waitForFunction(() => getComputedStyle(document.body).overflowY !== 'hidden', null, { timeout: 1400 })
            .then(() => true)
            .catch(() => false);
    const open = async (id, mode) => {
        if (mode === 'keyboard') {
            await page.locator('#before').focus();
            await page.keyboard.press('Tab');
            await trigger(id).focus();
            await page.keyboard.press('Enter');
        } else if (mode === 'api') {
            await page.evaluate((id) => window.imageApi[id].show(), id);
        } else {
            await trigger(id).click();
        }
        await preview(id).waitFor();
        await preview(id).evaluate((img) => img.decode());
    };
    const closed = async (id) => {
        await mask(id).waitFor({ state: 'detached' });
    };
    const closable = async (id) => {
        await closeControl(id).click();
        await closed(id);
    };
    const meta = async (id) => {
        const transform = await preview(id).evaluate((img) => img.style.transform);
        const match = /rotate\(([-\d.]+)deg\) scale\(([-\d.]+)\)/.exec(transform);
        return match ? [Number(match[1]), Math.round(Number(match[2]) * 100) / 100] : null;
    };
    const capture = async (id, name, modal = false) => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const root = modal ? mask(id) : page.locator('#case-' + id);
        await root.evaluate((el) =>
            Promise.all(
                el
                    .getAnimations({ subtree: true })
                    .filter((animation) => Number.isFinite(animation.effect?.getTiming().iterations))
                    .map((animation) => animation.finished.catch(() => {}))
            )
        );
        const metrics = await root.evaluate(
            (el, { id, modal }) => {
                const get = (part) => el.querySelector('[data-image-' + part + '="' + id + '"]');
                const inspect = (node) => {
                    if (!node) return null;
                    const c = getComputedStyle(node),
                        b = node.getBoundingClientRect();
                    return {
                        width: b.width,
                        height: b.height,
                        x: b.x,
                        y: b.y,
                        background: c.backgroundColor,
                        color: c.color,
                        radius: c.borderRadius,
                        outline: c.outline,
                        shadow: c.boxShadow,
                        opacity: c.opacity,
                        gap: c.gap,
                        display: c.display,
                        direction: c.direction,
                        transform: c.transform,
                        focus: node.matches(':focus-visible'),
                        nativeDisabled: node.disabled ?? null,
                        natural: node instanceof HTMLImageElement ? [node.naturalWidth, node.naturalHeight] : null
                    };
                };
                const tools = Object.fromEntries(
                    ['right', 'left', 'out', 'in', 'close', 'download'].map((key) => {
                        const button = get(key);
                        return [key, { shape: inspect(button), icon: inspect(button?.querySelector('svg,.p-icon')) }];
                    })
                );
                return {
                    root: inspect(modal ? el : get('root')),
                    thumb: inspect(get('thumb')),
                    trigger: inspect(get('trigger')),
                    indicator: inspect(get('indicator')),
                    artwork: inspect(get('preview')),
                    toolbar: inspect(get('toolbar')),
                    tools,
                    viewport: [innerWidth, innerHeight],
                    canvas: getComputedStyle(el.closest('.p-card') ?? document.body).backgroundColor
                };
            },
            { id, modal }
        );
        paint[name] = metrics;
        if (directory) {
            const file = [theme, mode, scheme, name].join('-') + '.png';
            await root.screenshot({ path: join(directory, file), caret: 'hide' });
            images.push(file);
        }
        return metrics;
    };

    await check('native ordinary/default and missing or failed src, alt/attrs/ref, responsive thumbnail, and unstyled', async () => {
        const plain = get('thumb', 'ordinary');
        await plain.evaluate((img) => img.decode());
        assert.deepEqual(await plain.evaluate((img) => [img.alt, img.loading, img.crossOrigin, img.referrerPolicy, img.useMap, img.naturalWidth, img.naturalHeight]), ['Plain image', 'eager', 'anonymous', 'no-referrer', '#sample-map', 160, 105]);
        assert.equal(await plain.getAttribute('width'), '140');
        assert.equal(await plain.getAttribute('height'), '92');
        assert.equal(await plain.getAttribute('class'), 'normal-responsive');
        assert.equal(await trigger('ordinary').count(), 0);
        await page.waitForFunction(() => window.imageApi.ordinary);
        assert.equal(await page.evaluate(() => window.imageApi.ordinary.getElement().id === 'ordinary' && window.imageApi.ordinary.getImage().alt === 'Plain image'), true);
        await plain.click();
        assert.equal(await page.getByRole('dialog').count(), 0);
        await capture('ordinary', 'ordinary');
        assert.equal(await get('thumb', 'missing').count(), 0);
        await capture('missing', 'absent-src');
        await page.waitForFunction(() => window.imageEvents.failed?.includes('error'));
        assert.deepEqual(await get('thumb', 'failed').evaluate((img) => [img.alt, img.complete, img.naturalWidth]), ['Native alternate text', true, 0]);
        assert.deepEqual(await events('failed'), ['error']);
        await capture('failed', 'failed-native');
        assert.equal(await get('root', 'unstyled').evaluate((el) => el.classList.contains('p-image')), false);
        await capture('unstyled', 'unstyled');
    });

    await check('pointer/keyboard indicator, accessible toolbar, initial focus, callbacks, real mask click and Escape cleanup', async () => {
        const button = trigger('demo');
        assert.equal(await button.getAttribute('aria-label'), 'Zoom Image');
        assert.equal(await button.getAttribute('type'), 'button');
        const off = await capture('demo', 'indicator-rest');
        await button.hover();
        await page.waitForFunction((el) => Number(getComputedStyle(el).opacity) > 0.98, await button.elementHandle());
        const hover = await capture('demo', 'indicator-hover');
        assert.ok(Number(off.trigger.opacity) < Number(hover.trigger.opacity));
        await page.mouse.move(820, 500);
        await page.locator('#before').focus();
        await page.keyboard.press('Tab');
        await button.focus();
        const keyboard = await capture('demo', 'indicator-keyboard-focus');
        observations.indicatorKeyboard = { opacity: keyboard.trigger.opacity, outline: keyboard.trigger.outline, focus: keyboard.trigger.focus };
        await open('demo', 'keyboard');
        assert.equal(await mask('demo').getAttribute('role'), 'dialog');
        assert.equal(await mask('demo').getAttribute('aria-modal'), 'true');
        assert.equal(await mask('demo').evaluate((el) => el.parentElement === document.body), true);
        assert.equal(await preview('demo').evaluate((img) => img.naturalWidth), 320);
        assert.equal(await preview('demo').getAttribute('alt'), 'Preview artwork');
        assert.equal(await closeControl('demo').evaluate((el) => el === document.activeElement), true);
        const names = [];
        for (const [part, want] of [
            ['right', 'Rotate Right'],
            ['left', 'Rotate Left'],
            ['out', 'Zoom Out'],
            ['in', 'Zoom In'],
            ['close', 'Close']
        ]) {
            names.push(await get(part, 'demo').getAttribute('aria-label'));
            assert.equal(names.at(-1), want);
        }
        assert.equal(await locked(), true);
        await page.waitForFunction(() => window.imageEvents.demo?.includes('show'));
        await capture('demo', 'preview-open', true);
        await page.keyboard.press('Tab');
        observations.tabStaysInsideModal = await mask('demo').evaluate((el) => el.contains(document.activeElement));
        await closeControl('demo').focus();
        await page.keyboard.press('Shift+Tab');
        assert.equal(await get('in', 'demo').evaluate((el) => el === document.activeElement), true);
        await page.keyboard.press('Space');
        assert.deepEqual(await meta('demo'), [0, 1.1]);
        await page.keyboard.press('Escape');
        await closed('demo');
        assert.equal(await unlocked(), true);
        observations.escapeFocusReturned = await page
            .waitForFunction(() => document.activeElement?.dataset.imageTrigger === 'demo', null, { timeout: 500 })
            .then(() => true)
            .catch(() => false);
        assert.deepEqual(await events('demo'), ['show', 'hide']);
        await open('demo', 'click');
        await page.mouse.click(4, 4);
        await closed('demo');
        assert.equal(await unlocked(), true);
        await capture('demo', 'closed-rest');
    });

    await check('pointer toolbar rotation, zoom upper and lower bounds, disabled buttons, sizing and reopen reset', async () => {
        await open('demo', 'api');
        assert.deepEqual(await meta('demo'), [0, 1]);
        const toRight = get('right', 'demo'),
            toLeft = get('left', 'demo'),
            up = get('in', 'demo'),
            down = get('out', 'demo');
        await toRight.hover();
        await capture('demo', 'action-hover', true);
        await page.mouse.down();
        await capture('demo', 'action-pressed', true);
        await page.mouse.up();
        assert.deepEqual(await meta('demo'), [90, 1]);
        await capture('demo', 'rotated-right', true);
        await toLeft.click();
        await toLeft.click();
        assert.deepEqual(await meta('demo'), [-90, 1]);
        await capture('demo', 'rotated-left', true);
        await toRight.click();
        assert.deepEqual(await meta('demo'), [0, 1]);
        for (let i = 0; i < 8 && (await up.isEnabled()); i++) {
            await up.click();
        }
        assert.equal(await up.isDisabled(), true);
        const max = await meta('demo');
        assert.equal(max[1], 1.5);
        await up.click({ force: true });
        assert.deepEqual(await meta('demo'), max);
        await capture('demo', 'maximum-zoom-disabled', true);
        for (let i = 0; i < 15 && (await down.isEnabled()); i++) {
            await down.click();
        }
        assert.equal(await down.isDisabled(), true);
        const min = await meta('demo');
        observations.minimumZoom = min[1];
        await down.click({ force: true });
        assert.deepEqual(await meta('demo'), min);
        await capture('demo', 'minimum-zoom-disabled', true);
        await closable('demo');
        await open('demo', 'api');
        assert.deepEqual(await meta('demo'), [0, 1]);
        observations.downloadLabel = await get('download', 'demo').getAttribute('aria-label');
        const download = await Promise.all([page.waitForEvent('download', { timeout: 1400 }), get('download', 'demo').click()])
            .then(([d]) => d.suggestedFilename())
            .catch(() => null);
        observations.fileDownload = download;
        assert.equal(download, 'Preview artwork.svg');
        await get('download', 'demo').focus();
        observations.keyboardDownload = await Promise.all([
            page
                .waitForEvent('download', { timeout: 350 })
                .then((d) => d.suggestedFilename())
                .catch(() => null),
            page.keyboard.press('Enter')
        ]).then(([name]) => name);
        await page.evaluate(() => window.imageApi.demo.hide());
        await closed('demo');
    });

    await check('custom indicator and deprecated template, named modal/button PT, accessible RTL order and responsive wide preview', async () => {
        assert.equal(await trigger('template').locator('[data-template]').textContent(), 'Preview this');
        assert.equal(await trigger('template').locator('[data-image-glyph="ignored"]').count(), 0);
        await trigger('template').hover();
        await capture('template', 'custom-template');
        await open('template', 'keyboard');
        assert.equal(await trigger('template').getAttribute('aria-label'), 'Open custom image');
        assert.equal(await mask('template').getAttribute('aria-label'), 'Custom image viewer');
        assert.equal(await closeControl('template').locator('svg[data-image-close-icon="template"]').count(), 1);
        assert.equal(await get('right', 'template').locator('svg[data-image-glyph="right"]').count(), 1);
        assert.equal(await get('download', 'template').count(), 0);
        await capture('template', 'custom-toolbar', true);
        await closable('template');
        assert.equal(await trigger('icon').locator('svg[data-image-glyph="trigger"]').count(), 1);
        await open('icon', 'click');
        const rtl = await capture('icon', 'rtl-toolbar', true);
        assert.equal(rtl.root.direction, 'rtl');
        assert.ok(rtl.tools.right.shape.x > rtl.tools.close.shape.x);
        await closable('icon');
        const small = await capture('panorama', 'responsive-thumbnail');
        assert.ok(small.thumb.width <= 86);
        await page.setViewportSize({ width: 460, height: 440 });
        await open('panorama', 'click');
        const wide = await capture('panorama', 'viewport-fit', true);
        assert.ok(wide.artwork.width <= wide.viewport[0] + 1);
        assert.ok(wide.artwork.height <= wide.viewport[1] + 1);
        observations.wideAspect = { intrinsic: wide.artwork.natural[0] / wide.artwork.natural[1], visual: wide.artwork.width / wide.artwork.height };
        await closable('panorama');
        await page.setViewportSize({ width: 840, height: 600 });
        await trigger('bad-preview').click();
        await preview('bad-preview').waitFor();
        await page.waitForFunction(() => document.querySelector('[data-image-preview="bad-preview"]')?.complete);
        assert.deepEqual(await preview('bad-preview').evaluate((img) => [img.alt, img.naturalWidth]), ['Broken zoom alternate text', 0]);
        observations.previewErrorCallback = await events('bad-preview');
        await capture('bad-preview', 'failed-preview', true);
        await closable('bad-preview');
    });

    await check('local CSS variables and runtime DT for thumbnail, indicator, portaled mask/actions and preview', async () => {
        await trigger('scoped-css').hover();
        const cssThumb = await capture('scoped-css', 'css-indicator');
        await open('scoped-css', 'click');
        const css = await capture('scoped-css', 'css-portal', true);
        const cssRight = get('right', 'scoped-css');
        await cssRight.hover();
        const cssHover = await capture('scoped-css', 'css-hover', true);
        await page.mouse.down();
        const cssActive = await capture('scoped-css', 'css-active', true);
        await page.mouse.up();
        await closable('scoped-css');
        await trigger('scoped-dt').hover();
        const dtThumb = await capture('scoped-dt', 'dt-indicator');
        await open('scoped-dt', 'click');
        const dt = await capture('scoped-dt', 'dt-portal', true);
        const dtRight = get('right', 'scoped-dt');
        await dtRight.hover();
        const dtHover = await capture('scoped-dt', 'dt-hover', true);
        await page.mouse.down();
        const dtActive = await capture('scoped-dt', 'dt-active', true);
        await page.mouse.up();
        await closable('scoped-dt');
        if (mode !== 'v10-static' && process.env.MANTLE_TEST_IMAGE_OBSERVE !== '1') {
            assert.deepEqual(
                [cssThumb.root.radius, cssThumb.trigger.background, cssThumb.trigger.color, css.root.background, css.tools.right.shape.color, css.artwork.radius, css.toolbar.gap],
                ['15px', 'rgb(22, 111, 74)', 'rgb(255, 244, 36)', 'rgba(34, 45, 75, 0.82)', 'rgb(250, 14, 132)', '21px', '12px']
            );
            assert.equal(css.artwork.color, 'rgb(251, 240, 135)');
            assert.deepEqual([cssHover.tools.right.icon.color, cssActive.tools.right.icon.color], ['rgb(244, 230, 145)', 'rgb(211, 250, 176)']);
            if (mode === 'runtime') {
                assert.deepEqual(
                    [dtThumb.root.radius, dtThumb.trigger.background, dtThumb.trigger.color, dt.root.background, dt.tools.right.shape.color, dt.artwork.radius, dt.toolbar.gap],
                    ['17px', 'rgb(11, 104, 75)', 'rgb(255, 250, 134)', 'rgba(30, 40, 70, 0.82)', 'rgb(244, 178, 192)', '19px', '11px']
                );
                assert.equal(dt.artwork.color, 'rgb(160, 239, 254)');
                assert.deepEqual([dtHover.tools.right.icon.color, dtActive.tools.right.icon.color], ['rgb(255, 222, 140)', 'rgb(195, 242, 250)']);
            } else {
                assert.equal(dtThumb.root.radius, paint['indicator-hover'].root.radius);
                assert.equal(dt.root.background, paint['preview-open'].root.background);
            }
        }
        await open('optout', 'click');
        await page.keyboard.press('Escape');
        observations.escapeOptOutHolding = await preview('optout')
            .waitFor({ state: 'detached', timeout: 325 })
            .then(() => false)
            .catch(() => true);
        if (observations.escapeOptOutHolding) {
            await closable('optout');
        } else {
            await closed('optout');
        }
        await open('temporary', 'click');
        await page.evaluate(() => document.querySelector('#unmount').click());
        await closed('temporary');
        observations.unmountUnlock = await unlocked();
        if (mode !== 'v10-static') {
            assert.equal(observations.unmountUnlock, true);
        }
    });
    if (mode !== 'v10-static' && legacyDark.test(theme) && process.env.MANTLE_TEST_IMAGE_OBSERVE !== '1') {
        await check('legacy dark thumbnail and enabled/disabled preview glyphs retain the published foreground across interaction states', async () => {
            for (const state of ['indicator-hover', 'indicator-keyboard-focus']) {
                assert.equal(paint[state].trigger.color, legacyImageForeground);
                assert.equal(paint[state].indicator.color, legacyImageForeground);
                assert.equal(paint[state].trigger.opacity, '1');
            }

            for (const state of ['preview-open', 'action-hover', 'action-pressed', 'maximum-zoom-disabled', 'minimum-zoom-disabled', 'rtl-toolbar']) {
                for (const { shape, icon } of Object.values(paint[state].tools)) {
                    if (shape && icon) {
                        assert.equal(shape.color, legacyImageForeground);
                        assert.equal(icon.color, legacyImageForeground);
                    }
                }
            }

            if (!theme.startsWith('vela-')) {
                assert.equal(paint['failed-preview'].artwork.color, 'rgb(255, 255, 255)');
            }
            assert.equal(paint['preview-open'].tools.close.shape.focus, true);
            assert.equal(paint['maximum-zoom-disabled'].tools.in.shape.nativeDisabled, true);
            assert.equal(paint['minimum-zoom-disabled'].tools.out.shape.nativeDisabled, true);
        });
    }
    assert.deepEqual(pageErrors, []);
    return { checks, findings, observations, images, paint };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'image-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_IMAGE_BASELINE_CSS,
    pageOptions: { viewport: { width: 840, height: 600 }, reducedMotion: 'reduce' }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), images: report.reduce((n, r) => n + r.images.length, 0), findings: findings.length, examples: findings.slice(0, 8) }));
if (process.env.MANTLE_TEST_IMAGE_OBSERVE !== '1') {
    assert.equal(findings.length, 0);
}
