/* Compare inline Galleria arrow paint on the surrounding surface and on arbitrary images. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Galleria} from '@mantle-ui/react/galleria';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='body{margin:0;background:var(--mantle-surface-ground,#eee);color:var(--mantle-text-color,#202020);font-family:system-ui}.fixture{padding:24px;max-width:680px;margin:auto}.fixture h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.tile{min-width:0}.tile h2{margin-bottom:8px;font-size:16px}.photo{display:block;max-width:100%}';
document.head.append(shim);
const slides=['A','B','C'];
const colors={adjacent:'#d34d55',bright:'#fff',dark:'#000',custom:'#fff'};
const custom={
 '--mantle-galleria-item-navigator-color':'#fff',
 '--mantle-galleria-item-navigator-background':'#422080',
 '--mantle-galleria-item-navigator-hover-color':'#ffff9c',
 '--mantle-galleria-item-navigator-hover-background':'#351656',
 '--mantle-galleria-item-navigator-active-color':'#a6ffd3',
 '--mantle-galleria-item-navigator-active-background':'#231229'
};
const items=(kind)=>slides.map((slide)=>kind+' '+slide);
const options={theme:PRESET,cssTransition:false};
const localNavigator={ color:'#fff',background:'#422080',hoverColor:'#ffff9c',hoverBackground:'#351656',activeColor:'#a6ffd3',activeBackground:'#231229' };
function App(){
 return h('div',{className:'fixture'},h('h1',null,'Inline gallery controls'),
  h('div',{className:'grid'},...Object.entries(colors).map(([kind,color])=>{
   const width=kind==='adjacent'?180:330;
   const source='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="120"><rect width="'+width+'" height="120" fill="'+color+'"/></svg>');
   const item=(name)=>h('img',{src:source,alt:name,className:'photo',width,height:120});
   return h('section',{id:kind,key:kind,className:'tile'},h('h2',null,kind),
    h(Galleria,{value:items(kind),item,showThumbnails:false,showIndicators:false,showItemNavigators:true,circular:true,style:kind==='custom'&&!options.theme?custom:undefined,dt:kind==='custom'&&options.theme?{itemNavigator:localNavigator}:undefined}));
  })));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:options},h(App)));
`;

const folder = process.env.MANTLE_TEST_SCREENSHOTS;
if (folder) {
    await mkdir(folder, { recursive: true });
}

const channels = (color) => color.match(/\d*\.?\d+/g).map(Number);
const luminance = (channels) =>
    channels
        .map((value) => {
            const unit = value / 255;
            return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
        })
        .reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0);

async function measure(page, button, png) {
    const bounds = await button.boundingBox();
    assert.ok(bounds && bounds.width >= 24 && bounds.height >= 24, 'Expected a placed inline navigator');
    const paint = await button.evaluate((el) => ({ foreground: getComputedStyle(el.querySelector('svg')).color, buttonBackground: getComputedStyle(el).backgroundColor }));
    const backdrop = await page.evaluate(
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
        { image: png.toString('base64'), x: Math.floor(bounds.x + bounds.width / 4), y: Math.floor(bounds.y + bounds.height / 2) }
    );
    const [red, green, blue, alpha = 1] = channels(paint.foreground);
    const foreground = [red, green, blue].map((value, i) => value * alpha + backdrop[i] * (1 - alpha));
    const [low, high] = [luminance(foreground), luminance(backdrop)].sort((a, b) => a - b);
    return { ...paint, backdrop, contrast: Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100 };
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    let screenshots = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const sample = async (label) => {
        const path = folder ? join(folder, [theme, mode, scheme, label].join('-') + '.png') : undefined;
        if (path) screenshots++;
        return page.screenshot({ path, animations: 'disabled', scale: 'css' });
    };
    const customExpected = {
        rest: ['rgb(255, 255, 255)', 'rgb(66, 32, 128)'],
        hover: ['rgb(255, 255, 156)', 'rgb(53, 22, 86)'],
        pressed: ['rgb(166, 255, 211)', 'rgb(35, 18, 41)']
    };
    const observed = {};
    for (const kind of ['adjacent', 'bright', 'dark', 'custom']) {
        const gallery = page.locator('#' + kind);
        const first = gallery.getByRole('img', { name: kind + ' A' });
        await first.waitFor();
        await first.evaluate((img) => img.decode());
        if (mode === 'runtime') await page.waitForSelector('style[data-mantle-theme]', { state: 'attached' });
        const next = gallery.locator('.p-galleria-item-next');
        await next.waitFor();
        assert.ok(await next.isEnabled());
        const expectedOverlap = kind === 'adjacent' ? false : true;
        const [control, image] = await Promise.all([next.boundingBox(), first.boundingBox()]);
        assert.ok(control && image);
        const sampleX = control.x + control.width / 4;
        assert.equal(sampleX >= image.x && sampleX <= image.x + image.width, expectedOverlap, kind + ' samples the intended surface');
        await page.mouse.move(930, 700);
        const rest = await measure(page, next, await sample(kind + '-rest'));
        await next.hover();
        const hover = await measure(page, next, await sample(kind + '-hover'));
        await page.mouse.down();
        const pressed = await measure(page, next, await sample(kind + '-pressed'));
        await page.mouse.up();
        await gallery.getByRole('img', { name: kind + ' B' }).waitFor();
        observed[kind] = { rest, hover, pressed };
        if (kind === 'custom' && mode !== 'v10-static') {
            for (const [state, { foreground, buttonBackground }] of Object.entries(observed[kind])) {
                assert.deepEqual([foreground, buttonBackground], customExpected[state], 'User-authored inline navigation tokens win in ' + state);
            }
        }
    }
    assert.deepEqual(errors, []);
    return { mode, scheme, screenshots, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'galleria-inline-contrast', pageOptions: { viewport: { width: 940, height: 720 } } });
const issues = report.flatMap(({ theme, mode, scheme, observed }) =>
    Object.entries(observed).flatMap(([kind, states]) =>
        Object.entries(states)
            .filter(([, paint]) => paint.contrast < 3)
            .map(([state, paint]) => ({ theme, mode, scheme, kind, state, ...paint }))
    )
);
console.log(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots, 0), issues }));
if (process.env.MANTLE_TEST_GALLERIA_CONTRAST_OBSERVE !== '1') {
    assert.equal(issues.length, 0, 'Enabled inline controls should be visible both beside and above the sampled image');
}
