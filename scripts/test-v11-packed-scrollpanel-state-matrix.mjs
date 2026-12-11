import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const legacyPreset = process.env.MANTLE_TEST_LEGACY_THEME;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { ScrollPanel } from '@mantle-ui/react/scrollpanel';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const options={theme:PRESET,cssTransition:false,ripple:false};
const css=document.createElement('style');
css.textContent=':root,body{color-scheme:only light}body{margin:0;padding:16px;font:15px/1.35 system-ui;color:var(--audit-fg);background:var(--audit-bg)}button{padding:3px 7px;font:inherit;color:#132741;background:#deebfa;border:1px solid #718ca3;border-radius:4px} #audit{max-width:760px}.capture{padding:10px}.pair{display:flex;gap:12px;flex-wrap:wrap}.side{outline:1px solid #788998;margin-block:6px}.cards{display:grid;grid-template-columns:repeat(4,120px);grid-template-rows:repeat(9,44px);gap:8px;padding:8px;align-content:start;justify-content:start;box-sizing:border-box}.cell{min-inline-size:0;background:#43608a1a;border:1px solid #8294aa;padding:5px;box-sizing:border-box;white-space:nowrap}.simple{padding:8px;box-sizing:border-box}.scrollpanel-demo .p-scrollpanel.custombar .p-scrollpanel-wrapper{border-right:6px solid #aeb8c2;border-bottom:6px solid #aeb8c2}.scrollpanel-demo .p-scrollpanel.custombar .p-scrollpanel-bar{background:#356996;border-radius:0;opacity:1}.scrollpanel-demo .p-scrollpanel.custombar .p-scrollpanel-bar:hover{background:#234e78}.responsive{width:min(420px,65vw);height:140px}.unstyled{border:1px dashed #8294aa;margin-block:8px}@media (forced-colors:active){.cell{border-color:CanvasText}.side{outline-color:CanvasText}}';
document.head.append(css);
const pt={root:{'data-pt':'root'},wrapper:{'data-pt':'wrapper'},content:{'data-pt':'content'},barX:{'data-pt':'x','aria-label':'Horizontal'},barY:{'data-pt':'y','aria-label':'Vertical'}};
const standard={width:245,height:140};
const opts=(id,config={})=>({id,step:27,pt,style:standard,className:'side',...config});
const cells=h('article',{className:'cards',style:{width:520,height:475}},Array.from({length:36},(_,index)=>h('div',{className:'cell',key:index},'Cell '+(index+1))));
const content=(txt,w,height)=>h('article',{className:'simple',style:{width:w,height}},txt);

function App(){
 const ref=useRef(null);
 const [mode,setMode]=useState('fit');
 const [generation,setGeneration]=useState(0);
 const override={root:{background:'#d9e8fc'},bar:{background:'#852a57',hoverBackground:'#64183b',activeBackground:'#963d1b',opacity:'1',focusShadow:'0 0 0 2px #8e1342'}};
 return h('main',{id:'audit','data-react-version':version},
   h('section',{id:'main-shot',className:'capture'},
    h('button',{id:'before'},'Before scroll panel'),
    h(ScrollPanel,opts('both'),cells),
    h('button',{id:'after'},'After scroll panel')),
   h('section',{id:'orientation-shot',className:'capture pair'},
    h(ScrollPanel,opts('horizontal'),content('Horizontal sample',580,55)),
    h(ScrollPanel,opts('vertical'),content('Vertical sample',95,410)),
    h(ScrollPanel,opts('fit',{style:{width:145,height:92}}),content('Fits',58,38))),
   h('section',{id:'rtl-shot',className:'capture',dir:'rtl'},
    h(ScrollPanel,opts('rtl'),cells)),
   h('section',{id:'dynamic-shot',className:'capture'},
    h(ScrollPanel,opts('dynamic',{ref,className:'side responsive',style:null}),mode==='fit'?content('Replaceable short content',66,32):h('article',{className:'simple',key:generation,style:{width:570,height:420}},'Replaceable large content')),
    h('button',{id:'grow',onClick:()=>{setGeneration(x=>x+1);setMode('grow');}},'Grow content'),
    h('button',{id:'shrink',onClick:()=>setMode('fit')},'Shrink content'),
    h('button',{id:'api',onClick:()=>{const p=ref.current;p.refresh?.();document.querySelector('#ref-data').textContent=JSON.stringify([p.getElement().id,p.getContent().dataset.pt,p.getXBar().getAttribute('aria-orientation'),p.getYBar().getAttribute('aria-orientation')]);}},'Inspect scroll panel refs'),
    h('output',{id:'ref-data',hidden:true})),
   h('section',{id:'custom-shot',className:'capture scrollpanel-demo pair'},
    h(ScrollPanel,opts('stylecss',{className:'side custombar'}),cells),
    h(ScrollPanel,opts('styled',{style:options.theme?standard:{...standard,'--mantle-scrollpanel-root-background':'#d9e8fc','--mantle-scrollpanel-bar-background':'#852a57','--mantle-scrollpanel-bar-hover-background':'#64183b','--mantle-scrollpanel-bar-active-background':'#963d1b','--mantle-scrollpanel-bar-opacity':'1','--mantle-scrollpanel-bar-focus-shadow':'0 0 0 2px #8e1342'},dt:options.theme?override:undefined}),cells),
    h(ScrollPanel,opts('plain',{unstyled:true,className:'unstyled',style:{width:140,height:85}}),content('Unstyled content',100,24))));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:options},h(App)));
`
].join('\n');

const framesReady = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
const close = (a, b, delta = 2) => Math.abs(a - b) <= delta;

async function read(p) {
    return await p.evaluate((root) => {
        const inner = root.querySelector('[data-pt=content]');
        const barX = root.querySelector('.p-scrollpanel-bar-x') || root.querySelector('[aria-orientation=horizontal]');
        const barY = root.querySelector('.p-scrollpanel-bar-y') || root.querySelector('[aria-orientation=vertical]');
        const bounds = root.getBoundingClientRect();
        const style = getComputedStyle(root);
        function bar(el) {
            const r = el.getBoundingClientRect(),
                s = getComputedStyle(el);
            return {
                left: r.left - bounds.left,
                right: r.right - bounds.right,
                top: r.top - bounds.top,
                bottom: r.bottom - bounds.bottom,
                width: r.width,
                height: r.height,
                color: s.backgroundColor,
                opacity: Number(s.opacity),
                visibility: s.visibility,
                shadow: s.boxShadow,
                outline: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor,
                focused: el === document.activeElement && el.matches(':focus-visible'),
                grabbed: el.classList.contains('p-scrollpanel-grabbed'),
                aria: Number(el.getAttribute('aria-valuenow')),
                controls: el.getAttribute('aria-controls'),
                axis: el.getAttribute('aria-orientation'),
                hasName: el.hasAttribute('aria-label')
            };
        }
        const dataX = bar(barX),
            dataY = bar(barY);
        return {
            x: inner.scrollLeft,
            y: inner.scrollTop,
            maxX: inner.scrollWidth - inner.clientWidth,
            maxY: inner.scrollHeight - inner.clientHeight,
            w: bounds.width,
            h: bounds.height,
            background: style.backgroundColor,
            dir: getComputedStyle(inner).direction,
            contentId: inner.id,
            xBar: dataX,
            yBar: dataY,
            validControls: [dataX, dataY].every((b) => document.getElementById(b.controls) === inner)
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        frames = {},
        details = {};
    const panel = (name) => page.locator('#' + name);
    const item = (name) => panel(name).locator('[data-pt=content]');
    const barX = (name) => panel(name).locator('[aria-orientation=horizontal]');
    const barY = (name) => panel(name).locator('[aria-orientation=vertical]');
    const where = (name) => read(panel(name));
    const observation = (kind, pass, data) => {
        if (!pass) {
            findings.push({ kind, ...data });
        }
    };
    const settle = () => framesReady(page);

    async function frame(selector, state) {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const bytes = await page.locator(selector).screenshot({ path: join(directory, file), animations: 'disabled', scale: 'css' });
        frames[state] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    async function place(name, left, top) {
        await item(name).evaluate((el, [x, y]) => el.scrollTo(x, y), [left, top]);
        await settle();
    }
    async function tabTo(name, axis) {
        const target = axis === 'x' ? barX(name) : barY(name);
        const trail = [];
        for (let attempt = 0; attempt < 4; attempt += 1) {
            await page.keyboard.press('Tab');
            await settle();
            trail.push(
                await page.evaluate(() => {
                    const el = document.activeElement;
                    return el.id || el.getAttribute('data-pt') || el.getAttribute('aria-orientation') || el.tagName;
                })
            );
            if (await target.evaluate((el) => el === document.activeElement)) {
                break;
            }
        }
        return trail;
    }
    const clicked = async (id) => {
        await page.locator('#' + id).click();
        await settle();
    };
    async function drag(name, axis, dx, dy) {
        const target = axis === 'horizontal' ? barX(name) : barY(name);
        await target.scrollIntoViewIfNeeded();
        await settle();
        const box = await target.boundingBox();
        assert.ok(box);
        const point = [box.x + box.width / 2, box.y + box.height / 2];
        await page.mouse.move(...point);
        await page.mouse.down();
        const grabbed = await where(name);
        if (name === 'both' && axis === 'vertical') {
            await frame('#main-shot', 'drag-active');
        }
        await page.mouse.move(point[0] + dx, point[1] + dy, { steps: 5 });
        await settle();
        await page.mouse.up();
        await settle();
        return { grabbed, after: await where(name) };
    }

    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    await item('both').evaluate((el) => {
        const s = getComputedStyle(el);
        document.documentElement.style.setProperty('--audit-bg', s.getPropertyValue('--mantle-surface-ground').trim() || s.getPropertyValue('--surface-ground').trim() || '#fff');
        document.documentElement.style.setProperty('--audit-fg', s.getPropertyValue('--mantle-text-color').trim() || s.getPropertyValue('--text-color').trim() || '#111');
    });
    await settle();
    let both = await where('both');
    details.initial = both;
    assert.ok(both.maxX > 0 && both.maxY > 0);
    assert.equal(both.xBar.axis, 'horizontal');
    assert.equal(both.yBar.axis, 'vertical');
    observation('scrollbar-aria-controls-unbound', both.validControls, { x: both.xBar.controls, y: both.yBar.controls, contentId: both.contentId });
    await frame('#main-shot', 'idle');
    if (!legacy) {
        assert.ok(both.xBar.hasName && both.yBar.hasName);
        assert.equal(await panel('both').getByRole('scrollbar', { name: 'Horizontal' }).count(), 1);
        assert.equal(await panel('both').getByRole('scrollbar', { name: 'Vertical' }).count(), 1);
    }

    const portrait = await where('vertical'),
        landscape = await where('horizontal'),
        fit = await where('fit');
    details.orientation = { portrait, landscape, fit };
    assert.ok(portrait.maxY > 0 && portrait.maxX === 0);
    assert.ok(landscape.maxX > 0 && landscape.maxY === 0);
    assert.ok(fit.maxX === 0 && fit.maxY === 0);
    if (!legacy) {
        assert.equal(portrait.xBar.visibility, 'hidden');
        assert.equal(landscape.yBar.visibility, 'hidden');
        assert.equal(fit.xBar.visibility, 'hidden');
        assert.equal(fit.yBar.visibility, 'hidden');
    }
    await page.mouse.move(2, 2);
    await page.locator('#before').focus();
    details.xTabPath = await tabTo('both', 'x');
    let xFocus = await where('both');
    if (!legacy) {
        assert.ok(xFocus.xBar.focused);
    }
    observation('horizontal-focus-thumb-invisible', xFocus.xBar.opacity > 0 && xFocus.xBar.visibility === 'visible', { opacity: xFocus.xBar.opacity, visibility: xFocus.xBar.visibility });
    await frame('#main-shot', 'horizontal-tab-focus');
    if (!legacy) {
        await page.keyboard.press('ArrowRight');
        await settle();
        assert.equal((await where('both')).x, 27);
        await page.keyboard.press('ArrowLeft');
        await settle();
        assert.equal((await where('both')).x, 0);
    }
    details.yTabPath = await tabTo('both', 'y');
    let yFocus = await where('both');
    if (!legacy) {
        assert.ok(yFocus.yBar.focused);
    }
    observation('vertical-focus-thumb-invisible', yFocus.yBar.opacity > 0 && yFocus.yBar.visibility === 'visible', { opacity: yFocus.yBar.opacity, visibility: yFocus.yBar.visibility });
    await frame('#main-shot', 'vertical-tab-focus');
    if (!legacy) {
        await page.keyboard.press('ArrowDown');
        await settle();
        assert.equal((await where('both')).y, 27);
        await page.keyboard.press('ArrowUp');
        await settle();
        assert.equal((await where('both')).y, 0);
        await page.keyboard.press('Tab');
        assert.ok(await page.locator('#after').evaluate((el) => el === document.activeElement));
    }
    await frame('#main-shot', 'vertical-tab-and-exit');
    await place('both', 55, 103);
    both = await where('both');
    details.distinctAxis = both;
    assert.equal(both.x, 55);
    assert.equal(both.y, 103);
    observation('scrollbar-aria-values-not-own-axis', both.xBar.aria === 55 && both.yBar.aria === 103, { native: [both.x, both.y], announced: [both.xBar.aria, both.yBar.aria] });
    const origin = await where('both');
    await item('both').hover({ position: { x: 60, y: 40 } });
    await page.mouse.wheel(48, 65);
    await page.waitForFunction(
        ([x, y]) => {
            const el = document.querySelector('#both [data-pt=content]');
            return el.scrollLeft > x && el.scrollTop > y;
        },
        [origin.x, origin.y]
    );
    await settle();
    const wheel = await where('both');
    details.wheel = wheel;
    assert.ok(wheel.xBar.opacity >= 0.9 && wheel.yBar.opacity >= 0.9);
    await frame('#main-shot', 'two-axis-wheel');

    if (!legacy) {
        await place('both', 4000, 4000);
        const end = await where('both');
        assert.ok(close(end.x, end.maxX) && close(end.y, end.maxY));
        assert.ok(close(end.xBar.right, 0) && close(end.yBar.bottom, 0));
        const xDrag = await drag('both', 'horizontal', -31, 0);
        assert.ok(xDrag.grabbed.xBar.grabbed && !xDrag.after.xBar.grabbed && xDrag.after.x < end.x);
        assert.ok(close(xDrag.after.xBar.left - end.xBar.left, -31));
        const yDrag = await drag('both', 'vertical', 0, -32);
        assert.ok(yDrag.grabbed.yBar.grabbed && !yDrag.after.yBar.grabbed && yDrag.after.y < end.y);
        assert.ok(close(yDrag.after.yBar.top - end.yBar.top, -32));
        details.drag = { xDrag, yDrag };
        assert.equal(await page.locator('body').evaluate((el) => el.classList.contains('p-scrollpanel-grabbed')), false);
    }
    await frame('#orientation-shot', 'orientation-and-fit');

    if (!legacy) {
        await place('rtl', -4000, 4000);
        const rtl = await where('rtl');
        assert.equal(rtl.dir, 'rtl');
        assert.ok(close(rtl.x, -rtl.maxX) && close(rtl.xBar.left, 0) && close(rtl.yBar.left, 0));
        const rtlDrag = await drag('rtl', 'horizontal', 37, 0);
        assert.ok(rtlDrag.grabbed.xBar.grabbed && rtlDrag.after.x > rtl.x);
        assert.ok(close(rtlDrag.after.xBar.left - rtl.xBar.left, 37));
        await place('rtl', 0, 0);
        await barX('rtl').focus();
        await page.keyboard.press('ArrowLeft');
        await settle();
        assert.equal((await where('rtl')).x, -27);
        await page.keyboard.press('ArrowRight');
        await settle();
        assert.equal((await where('rtl')).x, 0);
        details.rtl = await where('rtl');
    }
    await frame('#rtl-shot', 'rtl-scrollbar-side');

    const dynamic1 = await where('dynamic');
    assert.equal(dynamic1.xBar.visibility, 'hidden');
    await clicked('grow');
    const dynamic2 = await where('dynamic');
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 490, height: 800 });
    await settle();
    const resized = await where('dynamic');
    details.dynamic = { dynamic1, dynamic2, resized };
    assert.ok(dynamic2.maxX > 0 && dynamic2.maxY > 0 && resized.w < dynamic2.w && resized.maxX > dynamic2.maxX);
    if (!legacy) {
        assert.equal(dynamic2.xBar.visibility, 'visible');
        assert.equal(dynamic2.yBar.visibility, 'visible');
        assert.ok(resized.xBar.width < dynamic2.xBar.width);
    }
    await frame('#dynamic-shot', 'content-grow-and-viewport-narrow');
    await clicked('api');
    assert.deepEqual(JSON.parse(await page.locator('#ref-data').textContent()), ['dynamic', 'content', 'horizontal', 'vertical']);
    await clicked('shrink');
    const shrunk = await where('dynamic');
    assert.equal(shrunk.maxX, 0);
    assert.equal(shrunk.maxY, 0);
    if (!legacy) {
        assert.equal(shrunk.yBar.visibility, 'hidden');
    }
    await page.setViewportSize(viewport);
    await settle();

    const author = await where('stylecss');
    assert.equal(author.yBar.color, 'rgb(53, 105, 150)');
    assert.equal(author.yBar.opacity, 1);
    assert.equal(await panel('plain').evaluate((el) => el.classList.contains('p-scrollpanel')), false);
    assert.ok(await panel('plain').getByText('Unstyled content').isVisible());
    if (!legacy) {
        const style = await where('styled');
        assert.equal(style.background, 'rgb(217, 232, 252)');
        assert.equal(style.yBar.color, 'rgb(133, 42, 87)');
        assert.equal(style.yBar.opacity, 1);
        await barX('styled').focus();
        await page.keyboard.press('Tab');
        await settle();
        assert.match((await where('styled')).yBar.shadow, /rgb\(142, 19, 66\)/);
        assert.notEqual((await where('both')).background, style.background);
    }
    await frame('#custom-shot', 'author-css-and-token-overrides');

    await page.emulateMedia({ forcedColors: 'active' });
    await page.mouse.move(2, 2);
    await place('both', 0, 0);
    await page.locator('#before').focus();
    details.forcedTabPath = await tabTo('both', 'x');
    const forced = await where('both');
    details.forced = forced;
    if (!legacy) {
        assert.ok(forced.xBar.focused);
    }
    const hasVisibleOutline = !forced.xBar.outline.startsWith('none') && !forced.xBar.outline.includes(' 0px ');
    const canvasThumbVisible = await barX('both').evaluate((el) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        const style = getComputedStyle(el);

        context.fillStyle = getComputedStyle(document.body).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(el.closest('#both')).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        const before = [...context.getImageData(0, 0, 1, 1).data];

        context.globalAlpha = Number(style.opacity);
        context.fillStyle = style.backgroundColor;
        context.fillRect(0, 0, 1, 1);

        return [...context.getImageData(0, 0, 1, 1).data].some((byte, index) => byte !== before[index]);
    });

    observation('forced-colors-thumb-and-focus-disappear', forced.xBar.opacity > 0 && (canvasThumbVisible || hasVisibleOutline || forced.xBar.shadow !== 'none'), {
        background: forced.background,
        bar: forced.xBar.color,
        outline: forced.xBar.outline,
        shadow: forced.xBar.shadow,
        opacity: forced.xBar.opacity
    });
    await frame('#main-shot', 'forced-color-keyboard-focus');
    await page.emulateMedia({ forcedColors: 'none' });
    return { findings, frames, details };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'scrollpanel-state-matrix',
    useInstalledPackage: !legacy,
    presetNames: legacy ? [legacyPreset] : undefined,
    v10CssPath: legacy ? 'resources/themes/' + legacyPreset + '/theme.css' : undefined,
    pageOptions: { viewport: { width: 950, height: 700 } }
});
const pairs = report
    .filter((item) => item.mode === 'static')
    .flatMap((base) => {
        const peer = report.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        assert.ok(peer);
        return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state].file, identical: frame.sha256 === peer.frames[state].sha256 }));
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const summary = { contexts: report.length, pairs, findings };
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
console.log(JSON.stringify({ contexts: report.length, pairs: pairs.length, imageDiffs: pairs.filter((pair) => !pair.identical).length, findings: findings.length }));
