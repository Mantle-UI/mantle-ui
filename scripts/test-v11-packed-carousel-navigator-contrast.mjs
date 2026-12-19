import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
const lara = ['rgb(55, 65, 81)', 'rgb(243, 244, 246)'];
const saga = ['rgb(73, 80, 87)', 'rgb(233, 236, 239)'];
const targets = {
    'bootstrap4-light-blue': ['rgb(73, 80, 87)', 'rgba(0, 0, 0, 0)'],
    'lara-light-amber': lara,
    'lara-light-blue': lara,
    'lara-light-cyan': lara,
    'lara-light-green': lara,
    'lara-light-pink': lara,
    'lara-light-teal': lara,
    mira: ['rgb(76, 86, 106)', 'rgb(255, 255, 255)'],
    rhea: ['rgb(102, 102, 102)', 'rgba(0, 0, 0, 0)'],
    'saga-blue': saga,
    'saga-green': saga,
    'saga-orange': saga
};
const fixture = [
    "import { createElement as h, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Carousel } from '@mantle-ui/react/carousel';",
    'IMPORT_PRESET',
    String.raw`
const opts={theme:PRESET, cssTransition:false,ripple:false};
const navigator={hoverColor:'#ffff9c',hoverBackground:'#351656',activeColor:'#a6ffd3',activeBackground:'#231229'};
const cssOverride=Object.fromEntries(Object.entries(navigator).map(([key,value])=>['--mantle-carousel-navigator-'+key.replace(/[A-Z]/g,x=>'-'+x.toLowerCase()),value]));
const fixture=document.createElement('style');fixture.textContent='body{margin:0}main{box-sizing:border-box;padding:16px;max-width:680px}section{margin-bottom:20px}.sample{height:66px;margin:0}';document.head.append(fixture);
const carousel=(id,adjusted)=>h('section',{id,key:id},h(Carousel,{value:['A','B','C'],itemTemplate:value=>h('p',{className:'sample'},value),style:adjusted&&!opts.theme?cssOverride:undefined,dt:adjusted&&opts.theme?{navigator}:undefined}));
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:opts},h('main',{'data-react-version':version},carousel('native',false),carousel('override',true))));
`
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    const sample = (control) =>
        control.evaluate((el) => {
            const style = getComputedStyle(el);
            const surface = style.getPropertyValue('--mantle-surface-ground').trim();
            const fg = getComputedStyle(el.querySelector('svg')).color,
                bg = style.backgroundColor;
            const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const rgb = (color) => {
                canvas.clearRect(0, 0, 1, 1);
                canvas.fillStyle = color;
                canvas.fillRect(0, 0, 1, 1);
                return [...canvas.getImageData(0, 0, 1, 1).data];
            };
            const stack = (front, back) => front.slice(0, 3).map((ch, i) => (ch * front[3] + back[i] * (255 - front[3])) / 255);
            const L = (channels) =>
                channels.reduce((sum, c, i) => {
                    const a = c / 255;
                    return sum + [0.2126, 0.7152, 0.0722][i] * (a <= 0.04045 ? a / 12.92 : ((a + 0.055) / 1.055) ** 2.4);
                }, 0);
            const back = stack(rgb(bg), rgb(surface));
            const [hi, lo] = [L(back), L(stack(rgb(fg), back))].sort((a, b) => b - a);
            return { fg, bg, surface, ratio: (hi + 0.05) / (lo + 0.05) };
        });
    const observations = {};
    for (const id of ['native', 'override']) {
        const control = page.locator('#' + id + ' .p-carousel-next');
        await control.hover();
        const hover = await sample(control);
        await page.mouse.down();
        const active = await sample(control);
        await page.mouse.move(900, 600);
        await page.mouse.up();
        observations[id] = { hover, active };
    }
    const rgba = ({ fg, bg }) => [fg, bg];
    assert.deepEqual(rgba(observations.override.hover), ['rgb(255, 255, 156)', 'rgb(53, 22, 86)']);
    assert.deepEqual(rgba(observations.override.active), ['rgb(166, 255, 211)', 'rgb(35, 18, 41)']);
    if (targets[theme]) {
        for (const [state, p] of Object.entries(observations.native)) {
            if (process.env.MANTLE_TEST_CAROUSEL_CONTRAST_OBSERVE !== '1') {
                assert.deepEqual(rgba(p), targets[theme], theme + '/' + mode + '/' + state);
                assert.ok(p.ratio >= 3, theme + '/' + mode + '/' + state + ': ' + p.ratio);
            }
        }
    }
    return { observations, expectedLegacy: targets[theme] || null };
}
await runPackedAuraBrowser({ fixture, verify, name: 'carousel-legacy-navigator-strict', useInstalledPackage: true, pageOptions: { viewport: { width: 960, height: 720 } } });
