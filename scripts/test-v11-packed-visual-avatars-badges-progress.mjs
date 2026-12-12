/* Screenshot-backed state coverage for the packed Avatar, AvatarGroup, Badge and progress controls. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Avatar} from '@mantle-ui/react/avatar';
import {AvatarGroup} from '@mantle-ui/react/avatargroup';
import {Badge} from '@mantle-ui/react/badge';
import {ProgressBar} from '@mantle-ui/react/progressbar';
import {ProgressSpinner} from '@mantle-ui/react/progressspinner';
IMPORT_PRESET
const image=(fill)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="'+fill+'"/></svg>');
const coral=image('#d34d55'), blue=image('#356ac5'), broken='data:image/png;base64,NotARealImage';
const icon=h('svg',{viewBox:'0 0 16 16',width:16,height:16,'aria-label':'Profile icon'},h('path',{fill:'currentColor',d:'M8 1a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 7c4 0 6 2 6 5H2c0-3 2-5 6-5Z'}));
const css=document.createElement('style');
css.textContent='body{margin:0;background:var(--mantle-surface-ground,#eee);color:var(--mantle-text-color,#202020);font-family:system-ui}.fixture{padding:24px;max-width:900px;margin:auto}.fixture h1{margin-top:0}.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.tile{min-width:0;padding:16px;border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px;margin:12px 0}.tile h2{margin-top:0;font-size:17px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.stack{display:grid;gap:8px}.bars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.group{width:125px}.position-anchor{display:inline-grid;place-items:center;width:34px;height:34px;border:1px solid var(--mantle-surface-border,#aaa);border-radius:6px}button{margin:2px}.results{min-width:81px}';
document.head.append(css);
function App(){
 const [src,setSrc]=useState(broken);
 const [clicked,setClicked]=useState(0);
 const [count,setCount]=useState(0);
 const [loading,setLoading]=useState(false);
 const [value,setValue]=useState(37);
 const [wide,setWide]=useState(false);
 const group=(dir)=>h('section',{dir,id:'group-'+dir,className:'group'},h(AvatarGroup,null,
    h(Avatar,{label:'AB',shape:'circle'}),h(Avatar,{image:blue,imageAlt:'Team member',shape:'circle'}),h(Avatar,{label:'+2',shape:'circle'})));
 const tile=(title,...children)=>h('section',{className:'tile'},h('h2',null,title),...children);
 const button=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 return h('main',{className:'fixture'},h('h1',null,'Portraits, indicators and progress'),
  tile('Avatar and AvatarGroup',h('div',{className:'row'},
   h(Avatar,{id:'avatar-square',label:'AB'}),
   h(Avatar,{id:'avatar-icon',icon,shape:'circle',size:'large'}),
   h(Avatar,{id:'avatar-photo',image:coral,imageAlt:'Coral portrait',shape:'circle',size:'xlarge'}),
   h(Avatar,{id:'avatar-fallback',image:src,label:'RF',shape:'circle'}),
   h(Avatar,{id:'avatar-replacement-image',image:broken,imageFallback:blue,imageAlt:'Rescue portrait'}),
   h(Avatar,{id:'avatar-click',label:'Tap',onClick:()=>setClicked(clicks=>clicks+1)}),
   group('ltr'),group('rtl')),
   h('div',{className:'row'},button('avatar-recover','Use a valid portrait',()=>setSrc(coral)),h('output',{id:'avatar-count',className:'results'},clicked+' clicks'))),
  tile('Badge',h('div',{className:'row'},
   h(Badge,{id:'badge-dot','aria-label':'Unread notification'}),
   h(Badge,{id:'badge-zero',value:0}),
   h(Badge,{id:'badge-count',value:42,size:'large'}),
   h(Badge,{id:'badge-large',value:'99+',size:'xlarge'}),
   ...['success','info','warning','danger','secondary','contrast'].map(severity=>h(Badge,{id:'badge-'+severity,key:severity,severity,value:'12'})),
   h('span',{id:'badge-anchor',className:'p-overlay-badge position-anchor'},'•',h(Badge,{id:'badge-overlay',value:8,severity:'danger'})),
   h('output',{'aria-live':'polite','aria-busy':loading},h(Badge,{id:'badge-controlled',value:loading?'…':count}))),
   h('div',{className:'row'},button('badge-loading','Begin loading count',()=>setLoading(true)),button('badge-finish','Finish loading count',()=>{setLoading(false);setCount(23)}))),
  tile('Progress',h('div',{className:'grid'},
   h('div',{className:'bars'},
    ...[0,1,2,55,100].map(progress=>h(ProgressBar,{id:'progress-'+progress,key:progress,value:progress,style:progress===2?{width:'64px'}:undefined,'aria-label':progress+' percent'})),
    h(ProgressBar,{id:'progress-custom',value,displayValueTemplate:(current)=>'Uploaded '+current+' of 100','aria-label':'Upload'}),
    h(ProgressBar,{id:'progress-responsive',value:65,style:{width:wide?'207px':'102px'},displayValueTemplate:()=> '65% complete','aria-label':'Step progress'}),
    button('progress-resize','Widen status bar',()=>setWide(true)),
    h(ProgressBar,{id:'progress-hidden',value:50,showValue:false,'aria-label':'No visible value'}),
    button('progress-complete','Complete upload',()=>setValue(100))),
   h('div',{className:'stack'},
    h(ProgressBar,{id:'progress-indeterminate',mode:'indeterminate','aria-label':'Finding files'}),
    h('div',{className:'row'},h(ProgressSpinner,{id:'spinner-default','aria-label':'Starting'}),
      h(ProgressSpinner,{id:'spinner-custom','aria-label':'Checking files',strokeWidth:'5',fill:'none',animationDuration:'1.3s',style:{width:'52px',height:'52px'}})))))
 );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const folder = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(folder, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(folder, { recursive: true });

async function rgbAt(page, screenshot, x, y) {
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

async function sample(page, screenshot, locator, rx = 0.5, ry = 0.5) {
    const bounds = await locator.boundingBox();
    assert.ok(bounds && bounds.width && bounds.height);
    return rgbAt(page, screenshot, bounds.x + bounds.width * rx, bounds.y + bounds.height * ry);
}

async function captionPaint(page, png, bar) {
    const label = bar.locator('.p-progressbar-label');
    const ink = await label.evaluate((el) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d');
        context.fillStyle = getComputedStyle(el).color;
        context.fillRect(0, 0, 1, 1);
        return Array.from(context.getImageData(0, 0, 1, 1).data);
    });
    const onFill = await label.locator('..').evaluate((el) => el.classList.contains('p-progressbar-label-overlay-fill') || el.classList.contains('p-progressbar-value'));
    let surface;

    if (onFill) {
        surface = await sample(page, png, bar.locator('.p-progressbar-value'), 0.07, 0.5);
    } else {
        const bounds = await label.boundingBox();
        assert.ok(bounds && bounds.width > 4);
        // Use the caption's fixed 4px padding, not a percent that can land on the glyph in longer templates.
        surface = await sample(page, png, label, 1.5 / bounds.width, 0.5);
    }
    const paintedInk = ink.slice(0, 3).map((channel, i) => (channel * ink[3] + surface[i] * (255 - ink[3])) / 255);
    const luminance = (channels) =>
        channels.reduce((total, byte, i) => {
            const channel = byte / 255;
            return total + (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
        }, 0);
    const [low, high] = [luminance(paintedInk), luminance(surface)].sort((a, b) => a - b);
    return { onFill, ink, surface, contrast: Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100 };
}

async function animationPhase(page, time) {
    return page.evaluate((time) => {
        const targets = Array.from(document.querySelectorAll('#progress-indeterminate,#spinner-default,#spinner-custom'));
        return targets.map((el) => {
            const animations = el.getAnimations({ subtree: true });
            for (const animation of animations) {
                animation.pause();
                animation.currentTime = time;
            }
            const child = el.querySelector('.p-progressbar-value, circle');
            const css = getComputedStyle(child, child.matches('circle') ? null : '::before');
            return { count: animations.length, left: css.left, right: css.right, dash: css.strokeDasharray, stroke: css.stroke };
        });
    }, time);
}

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const errors = [];
    const findings = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const portrait = async (label, animations = 'disabled') => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        screenshots.push(file);
        return page.screenshot({ path: join(folder, file), animations, scale: 'css' });
    };
    const photo = page.getByRole('img', { name: 'Coral portrait' });
    const replacement = page.getByRole('img', { name: 'Rescue portrait' });
    const failed = page.locator('#avatar-fallback');
    const click = page.locator('#avatar-click');
    await photo.waitFor();
    await failed.getByText('RF', { exact: true }).waitFor();
    await Promise.all([photo.evaluate((img) => img.decode()), replacement.evaluate((img) => img.decode())]);
    assert.equal(await failed.locator('img').count(), 0);
    assert.ok(await page.locator('#avatar-icon svg').isVisible());
    await click.evaluate((el) => {
        const style = getComputedStyle(el);
        for (const token of ['--mantle-surface-ground', '--mantle-surface-border', '--mantle-text-color']) {
            const value = style.getPropertyValue(token).trim();
            if (value) document.body.style.setProperty(token, value);
        }
    });
    const dimensions = await Promise.all(['square', 'icon', 'photo'].map((name) => page.locator('#avatar-' + name).boundingBox()));
    assert.ok(dimensions[0].width < dimensions[1].width && dimensions[1].width < dimensions[2].width);
    assert.equal(await page.locator('#avatar-photo').evaluate((el) => getComputedStyle(el).borderRadius), '50%');
    const overlap = {};
    for (const dir of ['ltr', 'rtl']) {
        const group = page.locator('#group-' + dir + ' .p-avatar');
        const rects = await group.evaluateAll((els) => els.map((el) => ({ x: el.getBoundingClientRect().x, width: el.getBoundingClientRect().width })));
        assert.equal(rects.length, 3);
        overlap[dir] = dir === 'ltr' ? rects[0].x + rects[0].width - rects[1].x : rects[1].x + rects[1].width - rects[0].x;
        assert.ok(overlap[dir] > 0 && overlap[dir] < rects[0].width);
    }
    await click.hover();
    assert.equal(await click.evaluate((el) => getComputedStyle(el).cursor), 'pointer');
    await click.click();
    await page.locator('#avatar-count', { hasText: '1 clicks' }).waitFor();
    const base = await portrait('portrait-fallback-and-initial-states');
    assert.deepEqual(await sample(page, base, photo), [211, 77, 85]);
    assert.deepEqual(await sample(page, base, replacement), [53, 106, 197]);
    const progressPaint = {};
    if (await page.locator('#progress-0 .p-progressbar-label-overlay').count()) {
        for (const name of ['0', '1', '2', '55', '100', 'custom', 'responsive']) {
            const paint = await captionPaint(page, base, page.locator('#progress-' + name));
            progressPaint[name] = paint;
            if (['0', '1', '2', 'custom', 'responsive'].includes(name)) {
                assert.equal(paint.onFill, false);
                assert.ok(paint.contrast >= 4.5, 'The track caption keeps readable contrast: ' + JSON.stringify(paint));
            } else {
                assert.equal(paint.onFill, true);
            }
        }
    }

    const dot = page.locator('#badge-dot');
    const zero = page.locator('#badge-zero');
    assert.equal(await dot.textContent(), '');
    assert.equal(await zero.textContent(), '0');
    assert.equal(await zero.evaluate((el) => el.classList.contains('p-badge-dot')), false);
    const badgeGeometry = await Promise.all(['dot', 'zero', 'count', 'large'].map((name) => page.locator('#badge-' + name).boundingBox()));
    assert.ok(badgeGeometry[0].height < badgeGeometry[1].height && badgeGeometry[1].height < badgeGeometry[2].height && badgeGeometry[2].height < badgeGeometry[3].height);
    const badgePaint = await page.locator('#badge-success,#badge-info,#badge-warning,#badge-danger,#badge-secondary,#badge-contrast').evaluateAll((els) =>
        els.map((el) => {
            const style = getComputedStyle(el);
            return { id: el.id, foreground: style.color, background: style.backgroundColor };
        })
    );
    assert.equal(badgePaint.length, 6);
    assert.ok(new Set(badgePaint.map((paint) => paint.background)).size >= 4);
    assert.ok(badgePaint.every(({ foreground, background }) => foreground !== background && background !== 'rgba(0, 0, 0, 0)'));
    const overlay = await page.locator('#badge-overlay').boundingBox();
    const anchor = await page.locator('#badge-anchor').boundingBox();
    assert.ok(overlay.x > anchor.x + anchor.width / 2 && overlay.y < anchor.y && overlay.x + overlay.width > anchor.x + anchor.width);
    await page.locator('#badge-loading').click();
    assert.equal(await page.locator('#badge-controlled').textContent(), '…');
    assert.equal(await page.locator('#badge-controlled').locator('..').getAttribute('aria-busy'), 'true');
    await portrait('count-loading');
    await page.locator('#badge-finish').click();
    await page.locator('#badge-controlled', { hasText: '23' }).waitFor();
    assert.equal(await page.locator('#badge-controlled').locator('..').getAttribute('aria-busy'), 'false');

    const progress = {};
    for (const percent of [0, 1, 2, 55, 100]) {
        const bar = page.locator('#progress-' + percent);
        const metrics = await bar.evaluate((el) => {
            const fill = el.querySelector('.p-progressbar-value');
            const label = el.querySelector('.p-progressbar-label');
            const fillRect = fill.getBoundingClientRect();
            const style = getComputedStyle(fill);
            const overlay = label.closest('.p-progressbar-label-overlay');
            const textRange = document.createRange();
            textRange.selectNodeContents(label);
            const inkBox = textRange.getBoundingClientRect();
            const barBox = el.getBoundingClientRect();
            return {
                value: el.getAttribute('aria-valuenow'),
                min: el.getAttribute('aria-valuemin'),
                max: el.getAttribute('aria-valuemax'),
                fill: fillRect.width,
                total: el.getBoundingClientRect().width,
                label: label.textContent,
                labelWidth: label.getBoundingClientRect().width,
                overflow: style.overflow,
                overlay: overlay?.className ?? null,
                labelInsideTrack: inkBox.left >= barBox.left && inkBox.right <= barBox.right
            };
        });
        assert.deepEqual([metrics.min, metrics.value, metrics.max], ['0', String(percent), '100']);
        assert.ok(Math.abs(metrics.fill / metrics.total - percent / 100) < 0.015);
        assert.equal(metrics.label, percent + '%');
        if (percent <= 2 && ((!metrics.overlay && metrics.overflow === 'hidden' && metrics.labelWidth > metrics.fill + 2) || !metrics.labelInsideTrack)) {
            findings.push({ kind: 'progress-label-clipped', percent, metrics });
        }
        progress[percent] = metrics;
    }
    assert.equal(await page.locator('#progress-hidden .p-progressbar-label').count(), 0);
    assert.equal(await page.locator('#progress-custom .p-progressbar-label').textContent(), 'Uploaded 37 of 100');
    const customLabel = page.locator('#progress-custom .p-progressbar-label');
    const responsiveLabel = page.locator('#progress-responsive .p-progressbar-label');
    if (await customLabel.locator('..').evaluate((el) => el.classList.contains('p-progressbar-label-overlay'))) {
        await page.locator('#progress-custom .p-progressbar-label-overlay-track, #progress-custom .p-progressbar-label-overlay-track-overlap').waitFor();
        await page.locator('#progress-responsive .p-progressbar-label-overlay-track, #progress-responsive .p-progressbar-label-overlay-track-overlap').waitFor();
        await responsiveLabel.evaluate((el) => {
            window.mantleProgressLabel = el;
        });
        await page.locator('#progress-resize').click();
        await page.locator('#progress-responsive .p-progressbar-label-overlay-fill').waitFor();
        assert.ok(await responsiveLabel.evaluate((el) => el === window.mantleProgressLabel), 'Resizing preserves the custom template node');
    }
    await page.locator('#progress-complete').click();
    assert.equal(await page.locator('#progress-custom .p-progressbar-label').textContent(), 'Uploaded 100 of 100');
    if (await customLabel.locator('..').evaluate((el) => el.classList.contains('p-progressbar-label-overlay'))) {
        await page.locator('#progress-custom .p-progressbar-label-overlay-fill').waitFor();
    }
    assert.equal(await page.locator('#progress-custom').getAttribute('aria-valuenow'), '100');
    const indeterminate = page.locator('#progress-indeterminate');
    assert.equal(await indeterminate.getAttribute('aria-valuenow'), null);
    const spinner = page.locator('#spinner-custom');
    assert.equal(await spinner.getAttribute('aria-busy'), 'true');
    assert.equal(await spinner.locator('circle').getAttribute('stroke-width'), '5');
    assert.equal(await spinner.locator('svg').evaluate((el) => getComputedStyle(el).animationDuration), '1.3s');
    const stable = await portrait('count-and-progress-completed');
    const [barTrack, barFill] = await Promise.all([sample(page, stable, page.locator('#progress-0'), 0.75, 0.5), sample(page, stable, page.locator('#progress-100'), 0.1, 0.5)]);
    assert.notDeepEqual(barTrack, barFill, 'Actual track and completed fill must paint differently');

    const frames = [];
    for (const time of [155, 640]) {
        frames.push(await animationPhase(page, time));
        await portrait('progress-motion-' + time, 'allow');
    }
    assert.ok(frames.every((phase) => phase.every(({ count }) => count > 0)));
    assert.notEqual(frames[0][0].left, frames[1][0].left);
    assert.notEqual(frames[0][1].dash, frames[1][1].dash);
    assert.notEqual(frames[0][2].dash, frames[1][2].dash);

    await page.locator('#avatar-recover').click();
    const restored = (await failed.locator('img').count()) > 0;
    if (restored) {
        await failed.locator('img').evaluate((img) => img.decode());
    } else {
        assert.equal(await failed.textContent(), 'RF');
        findings.push({ kind: 'avatar-stuck-on-fallback-after-valid-image-prop' });
    }
    const updated = await portrait('avatar-updated-image');
    if (restored) {
        assert.deepEqual(await sample(page, updated, failed.locator('img')), [211, 77, 85]);
    }
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        screenshots,
        overlap,
        badgePaint,
        progress,
        progressPaint,
        frames,
        findings,
        checks: [
            'Avatar image and replacement image paint, automatic label fallback, icon/circle/sizes/click and changing an initially failed source',
            'AvatarGroup mixed image/text/overflow with actual left-to-right and right-to-left overlap',
            'Badge dot vs numeric zero/count/large, six severity colors, overlaid geometry and application loading-to-count update',
            'ProgressBar 0/1/2/55/100 geometry and ARIA, hidden/custom labels, responsive label placement and separate indeterminate animation frames',
            'ProgressSpinner actual timed dash changes, custom SVG duration/stroke and busy semantics'
        ]
    };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'avatars-badges-progress-visual', pageOptions: { viewport: { width: 980, height: 790 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
console.log(JSON.stringify({ contexts: report.length, screenshots: report.reduce((sum, row) => sum + row.screenshots.length, 0), findings }));
if (process.env.MANTLE_TEST_INDICATOR_FINDINGS_OBSERVE !== '1') {
    assert.equal(findings.length, 0, 'Avatar should recover with a valid source, and low progress labels should fit the track');
}
