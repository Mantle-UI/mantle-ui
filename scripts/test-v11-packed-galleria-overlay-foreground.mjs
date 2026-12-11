/* Render caption, modal controls and local paint overrides on bright and dark slides. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER, /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Galleria } from '@mantle-ui/react/galleria';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
document.head.append(Object.assign(document.createElement('style'),{textContent:'html,body{margin:0;background:#283740;color:#fafafa;font:16px/1.35 system-ui}.audit-layout{margin:16px;width:430px}.audit-photo{display:block;width:100%;height:auto}.audit-caption{font:16px/24px system-ui}.audit-rtl{direction:rtl}.audit-portal{max-width:440px}'}));
const photos=[['Dark', '#242e36'],['Bright','#fafbfd'],['Muted','#a56a45']];
const localCaption={background:'rgb(39,70,94)',color:'rgb(250,238,172)'};
const localClose={color:'rgb(169,239,254)',hoverColor:'rgb(239,252,131)',activeColor:'rgb(255,215,164)'};
const vars={'--mantle-galleria-caption-background':localCaption.background,'--mantle-galleria-caption-color':localCaption.color,'--mantle-galleria-close-button-color':localClose.color,'--mantle-galleria-close-button-hover-color':localClose.hoverColor,'--mantle-galleria-close-button-active-color':localClose.activeColor};
function photo([name,color]){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="420" height="180"><rect width="420" height="180" fill="'+color+'"/></svg>';
 return h('img',{alt:name,src:'data:image/svg+xml,'+encodeURIComponent(svg),className:'audit-photo'});
}
const caption=([name])=>h('span',{className:'audit-caption'},'Caption '+name);
function App(){
 const stock=useRef(null), css=useRef(null), dt=useRef(null);
 return h('main',{className:'audit-layout'},
 h('button',{id:'show-stock',onClick:()=>stock.current.show()},'Show stock'),
 h('button',{id:'show-css',onClick:()=>css.current.show()},'Show CSS'),
 h('button',{id:'show-dt',onClick:()=>dt.current.show()},'Show DT'),
 h(Galleria,{id:'inline',value:photos,item:photo,caption,showThumbnails:false,showIndicators:true,showItemNavigators:true,indicatorsPosition:'bottom',showIndicatorsOnItem:true,pt:{root:{'aria-label':'Inline gallery'}}}),
 ...[['stock',stock],['css',css],['dt',dt]].map(([id,ref])=>h(Galleria,{id,ref,key:id,fullScreen:true,value:photos,caption,item:photo,showThumbnails:false,showItemNavigators:true,showIndicators:true,closeOnEscape:true,pt:{mask:{id:id+'-mask',dir:'rtl'},root:{className:'audit-portal',style:id==='css'?vars:undefined},closeButton:{'data-test-close':id}},dt:id==='dt'?{caption:localCaption,closeButton:localClose}:undefined})));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`
].join('\n');

const luminance = (rgb) =>
    rgb
        .map((value) => value / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
        .reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
const foreground = (value) => {
    const numbers = value.match(/[\d.]+/g).map(Number);
    return value.startsWith('color(srgb ') ? [...numbers.slice(0, 3).map((item) => item * 255), numbers[3] ?? 1] : [...numbers.slice(0, 3), numbers[3] ?? 1];
};

async function verify(page, url, mode, scheme, theme) {
    const images = [];
    const metrics = {};
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    await page.goto(url);

    const photo = (loc, name) => loc.getByRole('img', { name, exact: true }).evaluate((image) => image.decode());
    const inline = page.locator('#inline');
    await photo(inline, 'Dark');
    await page.mouse.move(730, 480);

    const capture = async (label, parts) => {
        const path = join(directory, [theme, mode, scheme, label].join('-') + '.png');
        const image = await page.screenshot({ path, caret: 'hide', animations: 'disabled', scale: 'css' });
        images.push(path);
        metrics[label] = {};
        for (const [part, locator] of parts) {
            const facts = await locator.evaluate((element, part) => {
                const child = part === 'caption' ? element.querySelector('.audit-caption') : element.querySelector('svg');
                const style = getComputedStyle(element);
                const bounds = element.getBoundingClientRect();
                return { background: style.backgroundColor, color: getComputedStyle(child).color, focus: element.matches(':focus-visible'), x: bounds.x, y: bounds.y, w: bounds.width, h: bounds.height };
            }, part);
            const canvasColor = await page.evaluate(
                async ({ source, probes }) => {
                    const image = new Image();
                    image.src = 'data:image/png;base64,' + source;
                    await image.decode();
                    const canvas = new OffscreenCanvas(image.width, image.height);
                    const context = canvas.getContext('2d');
                    context.drawImage(image, 0, 0);
                    return probes.map(([x, y]) => Array.from(context.getImageData(Math.floor(x), Math.floor(y), 1, 1).data).slice(0, 3));
                },
                {
                    source: image.toString('base64'),
                    probes:
                        part === 'caption'
                            ? [
                                  [facts.x + facts.w * 0.29, facts.y + facts.h * 0.52],
                                  [facts.x + facts.w * 0.69, facts.y + facts.h * 0.52]
                              ]
                            : [
                                  [facts.x + 7, facts.y + facts.h * 0.5],
                                  [facts.x + facts.w - 8, facts.y + facts.h * 0.5]
                              ]
                }
            );
            const fg = foreground(facts.color);
            const ratios = canvasColor.map((bg) => {
                const overlay = fg.slice(0, 3).map((value, index) => value * fg[3] + bg[index] * (1 - fg[3]));
                const [low, high] = [luminance(overlay), luminance(bg)].sort((a, b) => a - b);
                return (high + 0.05) / (low + 0.05);
            });
            metrics[label][part] = { ...facts, canvasColor, contrast: Math.round(Math.min(...ratios) * 100) / 100 };
        }
    };
    const close = (loc) => loc.locator('.p-galleria-close');
    const caption = (loc) => loc.locator('.p-galleria-caption');
    const next = (loc) => loc.locator('.p-galleria-item-next');
    const galleries = mode === 'v10-static' ? ['stock'] : ['stock', 'css', 'dt'];
    await capture('inline-dark', [['caption', caption(inline)]]);
    await next(inline).press('Enter');
    await photo(inline, 'Bright');
    await capture('inline-bright', [['caption', caption(inline)]]);
    for (const id of galleries) {
        const button = page.locator('#show-' + id);
        await button.focus();
        await page.keyboard.press('Enter');
        const open = page.locator('#' + id + '-mask');
        await open.waitFor();
        await photo(open, 'Dark');
        assert.equal(await open.getAttribute('role'), 'dialog');
        assert.equal(await open.getAttribute('aria-modal'), 'true');
        assert.equal(await close(open).getAttribute('aria-label'), 'Close');
        await close(open).focus();
        await page.mouse.move(730, 480);
        await capture(id + '-overlay-dark', [
            ['caption', caption(open)],
            ['close', close(open)],
            ['next', next(open)]
        ]);
        await next(open).press('Enter');
        await photo(open, 'Bright');
        await capture(id + '-overlay-bright', [['caption', caption(open)]]);
        await close(open).hover();
        await capture(id + '-close-hover', [['close', close(open)]]);
        await page.mouse.down();
        await capture(id + '-close-active', [['close', close(open)]]);
        await page.mouse.up();
        await open.getByRole('img', { name: 'Bright', exact: true }).waitFor({ state: 'detached' });
        if (mode !== 'v10-static') await page.waitForFunction(() => !document.body.classList.contains('p-overflow-hidden'));
    }
    const compare = (id) => {
        assert.equal(metrics[id + '-overlay-dark'].caption.background, 'rgb(39, 70, 94)');
        assert.equal(metrics[id + '-overlay-dark'].caption.color, 'rgb(250, 238, 172)');
        assert.equal(metrics[id + '-overlay-dark'].close.color, 'rgb(169, 239, 254)');
        assert.equal(metrics[id + '-close-hover'].close.color, 'rgb(239, 252, 131)');
        assert.equal(metrics[id + '-close-active'].close.color, 'rgb(255, 215, 164)');
    };
    if (mode !== 'v10-static') compare('css');
    if (mode === 'runtime') compare('dt');
    assert.deepEqual(pageErrors, []);
    return { metrics, images };
}
const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'galleria-overlay-foreground',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_GALLERIA_OVERLAY_CSS,
    pageOptions: { viewport: { width: 750, height: 500 }, reducedMotion: 'reduce' }
});
const issues = report.flatMap(({ theme, mode, scheme, metrics }) =>
    Object.entries(metrics)
        .filter(([state]) => !/^(?:css|dt)-/.test(state))
        .flatMap(([state, values]) =>
            Object.entries(values)
                .filter(([part, value]) => value.contrast < (part === 'caption' ? 4.5 : 3))
                .map(([part, value]) => ({ theme, mode, scheme, state, part, ...value }))
        )
);
console.log(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.images.length, 0), issues: issues.length, examples: issues.slice(0, 10) }));
if (process.env.MANTLE_TEST_GALLERIA_OVERLAY_OBSERVE !== '1') assert.equal(issues.length, 0);
