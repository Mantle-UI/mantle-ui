/* Authored feedback templates and independently timed/placed notifications from a packed Mantle consumer. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Message} from '@mantle-ui/react/message';
import {Messages} from '@mantle-ui/react/messages';
import {Toast} from '@mantle-ui/react/toast';
import {Button} from '@mantle-ui/react/button';
import { applyPreset } from '@mantle-ui/react/themes';
IMPORT_PRESET
const value={theme:PRESET,cssTransition:false};
// A scoped provider does not theme raw application siblings. The documented document API supplies ground color.
if (value.theme) { applyPreset(value.theme.preset); }
const shim=document.createElement('style');
shim.textContent='body{margin:0} .fixture{max-width:620px;margin:195px auto 0;padding:16px;background:var(--mantle-surface-ground);color:var(--mantle-text-color)} #feedback-inline{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap} #feedback-inline [role=alert]{padding:12px 22px} .control-line{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0} .author-content{display:inline-flex;gap:8px;align-items:center} .private-scope{padding:10px;border:1px dashed currentColor}';
document.head.append(shim);
function Icon({kind,...props}) {
    return h('svg',{width:22,height:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','aria-hidden':true,'data-authored-icon':kind,...props},h('path',{strokeWidth:2,d:'M5 12l5 5L19 7'}));
}
function App() {
    const notices=useRef(null);
    const top=useRef(null);
    const bottom=useRef(null);
    const [events,setEvents]=useState([]);
    const [selected,setSelected]=useState('first');
    const signal=(event)=>setEvents((v)=>[...v,event]);
    const button=(id,label,onClick)=>h(Button,{id,label,onClick});
    const repeated={sticky:true,severity:'warn',summary:'Repeated notice',detail:'Same input',closable:true};
    const showNotices=()=>notices.current.show([
        {sticky:true,severity:'info',detail:'Custom icon notice',icon:h(Icon,{kind:'message-stack'}),closable:false},
        {sticky:true,severity:'success',content:h('span',{className:'author-content'},h(Icon,{kind:'message-content'}),h('strong',null,'Custom welcome notice')),closable:false},
        repeated,repeated
    ]);
    const updateNotices=()=>notices.current.replace([
        {sticky:true,severity:'warn',summary:'Updated notice',detail:'Replacement',closable:false},
        {sticky:true,severity:'info',content:h('span',{className:'author-content'},h(Icon,{kind:'replacement'}),'Customized replacement'),closable:false}
    ]);
    const showToasts=()=>{
        top.current.show([
            {severity:'success',summary:'Pause on hover',detail:'First timer',life:1250,icon:h(Icon,{kind:'toast-top'})},
            {severity:'warn',summary:'Unrelated timeout',detail:'Second timer',life:700}
        ]);
        bottom.current.show({severity:'info',summary:'Bottom center notice',sticky:true,
            content:({message})=>h('section',{className:'author-content'},h(Icon,{kind:'toast-content'}),h('strong',null,message.summary),
                h(Button,{label:'Acknowledge',text:true,onClick:()=>signal('lower-template-action')}))});
    };
    return h('div',{className:'fixture'},
        h('section',{id:'feedback-inline'},
            h(Message,{id:'inline-icon',severity:'info',icon:h(Icon,{kind:'inline'}),text:p=>h('span',{'data-ink':'inline-icon'},p.severity==='info'?'Custom info icon':'Unexpected')}),
            h('div',{className:'private-scope'},
                h(Message,{id:'inline-template',severity:'success',content:p=>h('span',{className:'author-content'},h(Icon,{kind:'inline-template'}),h('strong',{'data-ink':'inline-template'},(p.severity==='success'?'Custom content: ':'')+selected))}))),
        h('div',{className:'control-line'},
            button('change-inline','Update template',()=>setSelected('updated')),
            button('show-notices','Show notices',showNotices),
            button('replace-notices','Replace notices',updateNotices),
            button('clear-notices','Clear notices',()=>notices.current.clear()),
            button('show-toasts','Show positioned toasts',showToasts)),
        h(Messages,{id:'combined-notices',ref:notices,onRemove:item=>signal('notice:'+item.summary)}),
        h('output',{id:'events'},JSON.stringify(events)),
        h(Toast,{id:'upper-toast',ref:top,appendTo:document.body,position:'top-left',onRemove:item=>signal('upper:'+item.summary),
            onMouseEnter:()=>signal('upper-enter'),onMouseLeave:()=>signal('upper-leave')}),
        h(Toast,{id:'lower-toast',ref:bottom,appendTo:document.body,position:'bottom-center',onRemove:item=>signal('lower:'+item.summary)}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value},h(App)));
`;

async function paintContrast(root, text) {
    const { x, y } = await root.boundingBox();
    const boundary = await root.evaluate((el) => {
        const css = getComputedStyle(el);
        return { topWidth: css.borderTopWidth, style: css.borderTopStyle, color: css.borderTopColor, token: css.getPropertyValue('--mantle-message-root-border-width').trim() };
    });
    const ink = await text.evaluate((element) => {
        const { x, y, height } = element.getBoundingClientRect();
        return { x, y, height, color: getComputedStyle(element).color };
    });
    const data = await root.screenshot({ animations: 'disabled' });
    return root.evaluate(
        async (_, { x, y, ink, encoded, boundary }) => {
            const image = new Image();
            image.src = 'data:image/png;base64,' + encoded;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(image, 0, 0);
            const xCenter = Math.floor(image.width / 2);
            const edge = [...ctx.getImageData(xCenter, 0, 1, 1).data];
            const insideEdge = [...ctx.getImageData(xCenter, 2, 1, 1).data];
            const sample = [...ctx.getImageData(Math.round(ink.x - x) - 3, Math.round(ink.y - y + ink.height / 2), 1, 1).data];
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = ink.color;
            ctx.fillRect(0, 0, 1, 1);
            const rgb = [...ctx.getImageData(0, 0, 1, 1).data];
            const alpha = rgb[3] / 255;
            const foreground = rgb.slice(0, 3).map((channel, i) => channel * alpha + sample[i] * (1 - alpha));
            const luminance = (components) =>
                components
                    .slice(0, 3)
                    .map((channel) => channel / 255)
                    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
                    .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
            const a = luminance(foreground);
            const b = luminance(sample);
            return { foreground, background: sample, boundary, edge, insideEdge, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
        },
        { x, y, ink, encoded: data.toString('base64'), boundary }
    );
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const frames = [];
    const findings = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const inlineIcon = page.locator('#inline-icon');
    const template = page.locator('#inline-template');
    await inlineIcon.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
    if (screenshots) {
        await mkdir(screenshots, { recursive: true });
    }
    const portrait = async (label, area) => {
        if (screenshots) {
            const path = join(screenshots, [theme, mode, scheme, label].join('-') + '.png');
            await area.screenshot({ path, animations: 'disabled' });
            frames.push(path);
        }
    };
    assert.equal(await inlineIcon.getAttribute('aria-live'), 'polite');
    assert.equal(await inlineIcon.locator('svg[data-authored-icon=inline]').count(), 1);
    assert.equal(await inlineIcon.getByText('Custom info icon', { exact: true }).count(), 1);
    assert.equal(await template.locator('svg[data-authored-icon=inline-template]').count(), 1);
    assert.equal(await template.locator('.p-inline-message-icon').count(), 0);
    const ground = await page.locator('.fixture').evaluate((element) => ({
        background: getComputedStyle(element).backgroundColor,
        themeToken: getComputedStyle(element).getPropertyValue('--mantle-surface-ground').trim()
    }));
    const palette = {
        customIcon: await paintContrast(inlineIcon, inlineIcon.locator('[data-ink=inline-icon]')),
        template: await paintContrast(template, template.locator('[data-ink=inline-template]'))
    };
    if (process.env.MANTLE_TEST_EXPECT_LEGACY_INLINE_BORDERS === '1') {
        const expected = {
            'lara-light-indigo': { width: '0px', customIcon: [59, 130, 246], template: [30, 169, 124] },
            'lara-dark-cyan': { width: '1px', customIcon: [59, 130, 246], template: [16, 185, 129] },
            'viva-light': { width: '2px', customIcon: [225, 242, 247], template: [242, 248, 225] },
            'viva-dark': { width: '2px', customIcon: [163, 215, 230], template: [191, 212, 127] }
        }[theme];
        if (expected) {
            for (const [label, pair] of Object.entries(palette)) {
                if (
                    pair.boundary.topWidth !== expected.width ||
                    pair.boundary.color !== 'rgb(' + expected[label].join(', ') + ')' ||
                    (expected.width === '0px' ? pair.edge.join(',') !== pair.insideEdge.join(',') : pair.edge.slice(0, 3).join(',') !== expected[label].join(','))
                ) {
                    findings.push({ label: 'Legacy inline Message border mismatch', component: label, expectedWidth: expected.width, expectedColor: expected[label], evidence: pair });
                }
            }
        }
        if (theme === 'aura') {
            assert.equal(palette.customIcon.boundary.topWidth, '1px', 'Adaptive Aura still uses its authored width');
            assert.equal(palette.template.boundary.topWidth, '1px', 'Adaptive Aura still uses its authored width');
        }
    }
    for (const [label, pair] of Object.entries(palette)) {
        if (pair.ratio < 4.5) {
            findings.push({ label: 'Custom inline Message ' + label + ' text contrast falls below 4.5:1', evidence: pair });
        }
    }
    await portrait('inline-custom-icon-and-template', page.locator('#feedback-inline'));
    await page.locator('#change-inline').click();
    await template.getByText('Custom content: updated', { exact: true }).waitFor();
    await portrait('inline-template-updated', page.locator('#feedback-inline'));

    const notices = page.locator('#combined-notices');
    await page.locator('#show-notices').click();
    const alerts = notices.getByRole('alert');
    assert.equal(await alerts.count(), 4);
    assert.equal(await notices.locator('svg[data-authored-icon=message-stack]').count(), 1);
    assert.equal(await notices.locator('svg[data-authored-icon=message-content]').count(), 1);
    assert.equal(await notices.getByText('Custom welcome notice', { exact: true }).count(), 1);
    await portrait('messages-combined-icon-content-duplicates', notices);
    const duplicates = alerts.filter({ hasText: 'Repeated notice' });
    await duplicates.first().getByRole('button', { name: 'Close', exact: true }).click();
    assert.equal(await duplicates.count(), 1);
    await portrait('messages-one-duplicate-removed', notices);
    await duplicates.first().getByRole('button', { name: 'Close', exact: true }).press('Enter');
    assert.equal(await duplicates.count(), 0);
    assert.deepEqual(JSON.parse(await page.locator('#events').textContent()), ['notice:Repeated notice', 'notice:Repeated notice']);
    await page.locator('#replace-notices').click();
    assert.equal(await alerts.count(), 2);
    assert.equal(await notices.getByText('Custom welcome notice', { exact: true }).count(), 0);
    assert.equal(await notices.locator('svg[data-authored-icon=replacement]').count(), 1);
    await portrait('messages-replaced-template', notices);
    await page.locator('#clear-notices').click();
    assert.equal(await alerts.count(), 0);

    // Advance the actual browser timers deterministically after real pointer input.
    await page.clock.install();
    await page.locator('#show-toasts').click();
    const top = page.locator('#upper-toast');
    const bottom = page.locator('#lower-toast');
    const pause = top.getByRole('alert').filter({ hasText: 'Pause on hover' });
    const other = top.getByRole('alert').filter({ hasText: 'Unrelated timeout' });
    const lower = bottom.getByRole('alert').filter({ hasText: 'Bottom center notice' });
    await lower.waitFor();
    await pause.waitFor();
    await other.waitFor();
    assert.equal(await pause.locator('[data-authored-icon=toast-top]').count(), 1);
    assert.equal(await lower.locator('[data-authored-icon=toast-content]').count(), 1);
    const topBounds = await top.boundingBox();
    const bottomBounds = await bottom.boundingBox();
    const size = page.viewportSize();
    const geometry = { topLeft: [topBounds.x, topBounds.y], bottomCenter: [bottomBounds.x + bottomBounds.width / 2, size.height - (bottomBounds.y + bottomBounds.height)] };
    assert.ok(
        geometry.topLeft.every((offset) => Math.abs(offset - 20) <= 1),
        'Top-left portal position: ' + JSON.stringify(geometry)
    );
    assert.ok(Math.abs(geometry.bottomCenter[0] - size.width / 2) <= 1 && Math.abs(geometry.bottomCenter[1] - 20) <= 1, 'Bottom-center portal position: ' + JSON.stringify(geometry));
    assert.equal(await top.evaluate((element) => !element.closest('#app')), true);
    assert.equal(await bottom.evaluate((element) => !element.closest('#app')), true);
    await pause.hover();
    await portrait('toast-top-left-and-bottom-center', page);

    await page.clock.runFor(1900);
    await other.waitFor({ state: 'hidden' });
    assert.ok(await pause.isVisible(), 'Hovered toast must outlive its unpaused deadline');
    assert.ok(await lower.isVisible(), 'Independent sticky toast must remain');
    await portrait('toast-paused-after-other-expired', page);
    await page.mouse.move(size.width - 5, size.height / 2);
    await page.clock.runFor(1600);
    await pause.waitFor({ state: 'hidden' });
    assert.ok(await lower.isVisible());
    await portrait('toast-only-bottom-center-persists', page);
    await lower.getByRole('button', { name: 'Acknowledge', exact: true }).press('Enter');
    assert.ok(await lower.isVisible());
    await lower.getByRole('button', { name: 'Close', exact: true }).press('Enter');
    await lower.waitFor({ state: 'hidden' });
    const callbacks = JSON.parse(await page.locator('#events').textContent());
    assert.deepEqual(
        callbacks.filter((event) => event.startsWith('upper:')),
        ['upper:Unrelated timeout', 'upper:Pause on hover']
    );
    assert.equal(callbacks.filter((event) => event === 'lower:Bottom center notice').length, 1);
    assert.equal(callbacks.filter((event) => event === 'lower-template-action').length, 1);
    assert.ok(callbacks.includes('upper-enter') && callbacks.includes('upper-leave'));
    assert.deepEqual(errors, []);
    if (process.env.MANTLE_TEST_FAIL_LEGACY_INLINE_BORDERS === '1') {
        assert.deepEqual(
            findings.filter((entry) => entry.label === 'Legacy inline Message border mismatch'),
            []
        );
    }
    return { frames, findings, palette, callbacks, geometry, ground };
}
await runPackedAuraBrowser({ fixture, verify, name: 'feedback-template-timing', useInstalledPackage: true, pageOptions: { viewport: { width: 1100, height: 850 } } });
