/* Packed Button states: tokens, actual pointer states, focus, loading, and disabled activation. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const variants = ['solid', 'outlined', 'text', 'link'];
const severities = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'help', 'contrast'];
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@mantle-ui/react/button';
import { MantleProvider } from '@mantle-ui/react/api';
IMPORT_PRESET
function Fixture() {
    const [calls, setCalls] = useState(0);
    const command = () => setCalls(n => n + 1);
    const variants = ${JSON.stringify(variants)};
    const severities = ${JSON.stringify(severities)};
    return h('section', null,
        h('span',{id:'neutral',style:{display:'inline-block',width:10,height:10}},'·'),
        h('div',{style:{display:'grid',gridTemplateColumns:'repeat(4, 180px)'}},
            severities.flatMap(severity=>variants.map(variant=>h(Button,{
                key:severity+'-'+variant,id:severity+'-'+variant,label:severity+' '+variant,onClick:command,
                severity:severity==='primary'?undefined:severity,outlined:variant==='outlined',text:variant==='text',link:variant==='link'
            })))
        ),
        h(Button,{id:'focused',label:'Focusable',onClick:command}),
        h(Button,{id:'blocked',label:'Disabled',disabled:true,onClick:command}),
        h(Button,{id:'busy',label:'Loading',loading:true,onClick:command}),
        h(Button,{id:'small',label:'Small',size:'small'}),
        h(Button,{id:'large',label:'Large',size:'large'}),
        h(Button,{id:'rounded',label:'Rounded',rounded:true,raised:true}),
        h(Button,{id:'icon-only',icon:h('span',{'aria-hidden':true},'✦'),'aria-label':'Icon action',onClick:command}),
        h('output',{id:'clicks'},String(calls))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;
const colors = (locator, paths) =>
    locator.evaluate((element, paths) => {
        const styles = getComputedStyle(element);
        const probe = document.createElement('i');
        element.appendChild(probe);
        const wanted = Object.fromEntries(
            Object.entries(paths).map(([key, names]) => {
                const token = names.map((name) => styles.getPropertyValue('--mantle-button-' + name).trim()).find(Boolean);
                if (!token) return [key, null];
                probe.style.color = token;
                return [key, getComputedStyle(probe).color];
            })
        );
        probe.remove();
        return { background: styles.backgroundColor, color: styles.color, border: styles.borderTopColor, wanted };
    }, paths);
const transparent = (value) => value === 'rgba(0, 0, 0, 0)' || value === 'transparent';
async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const center = page.locator('#neutral');
    await center.waitFor();
    const n = await center.boundingBox();
    const neutral = () => page.mouse.move(n.x + n.width / 2, n.y + n.height / 2);
    await neutral();
    const details = [];
    for (const severity of severities) {
        const prefix = severity === 'primary' ? 'root' : severity;
        const filled = page.locator('#' + severity + '-solid');
        const base = await colors(filled, { background: [prefix + '-background', 'root-background'], color: [prefix + '-color', 'root-color'] });
        assert.ok(base.wanted.background, severity + ' must expose its painted token');
        assert.equal(base.background, base.wanted.background, severity + ' solid background');
        assert.equal(base.color, base.wanted.color, severity + ' solid foreground token');
        await filled.hover();
        const hover = await colors(filled, { background: [prefix + '-hover-background', 'root-hover-background'] });
        assert.equal(hover.background, hover.wanted.background, severity + ' hover');
        await page.mouse.down();
        const active = await colors(filled, { background: [prefix + '-active-background', 'root-active-background'] });
        assert.equal(active.background, active.wanted.background, severity + ' active');
        await neutral();
        await page.mouse.up();
        for (const variant of variants.slice(1)) {
            const quiet = page.locator('#' + severity + '-' + variant);
            const token = severity === 'primary' ? ['quiet-color', 'root-color'] : [prefix + '-quiet-color', prefix + '-background', 'quiet-color'];
            const isLink = variant === 'link';
            const result = await colors(quiet, { color: isLink ? ['link-color', ...token] : token, ...(isLink ? { background: ['link-background'] } : {}) });
            if (isLink && result.wanted.background) {
                assert.equal(result.background, result.wanted.background, severity + ' authored Link background');
            } else {
                assert.ok(transparent(result.background), severity + ' ' + variant + ' resting background remains transparent');
            }
            assert.equal(result.color, result.wanted.color, severity + ' ' + variant + ' foreground');
            if (variant === 'outlined') assert.equal(result.border, result.wanted.color, severity + ' outlined border');
        }
        details.push({ severity, rest: base.background, hover: hover.background, active: active.background, foreground: base.color });
    }
    const callCount = async () => Number(await page.locator('#clicks').textContent());
    assert.equal(await callCount(), 0, 'pointer down without releasing over a button does not activate it');
    const focus = page.locator('#focused');
    const beforeFocus = await colors(focus, {});
    await page.keyboard.press('Tab');
    await focus.focus();
    const ring = await focus.evaluate((el) => ({ focus: el.matches(':focus-visible'), shadow: getComputedStyle(el).boxShadow, outline: getComputedStyle(el).outlineStyle }));
    const afterFocus = await colors(focus, {});
    const paints = ring.shadow !== 'none' || ring.outline !== 'none' || ['background', 'color', 'border'].some((key) => beforeFocus[key] !== afterFocus[key]);
    assert.ok(ring.focus && paints, 'Keyboard focus must paint an outline, shadow or changed surface.');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    assert.equal(await callCount(), 2);
    for (const id of ['blocked', 'busy']) {
        const button = page.locator('#' + id);
        assert.ok(await button.isDisabled(), id + ' must use native activation blocking');
        await button.click({ force: true });
        assert.equal(await callCount(), 2);
    }
    assert.ok(await page.locator('#busy .p-button-loading-icon').isVisible());
    assert.equal(await page.getByRole('button', { name: 'Icon action' }).count(), 1);
    const sized = await Promise.all(
        ['small', 'large', 'rounded'].map((id) =>
            page.locator('#' + id).evaluate((el) => {
                const s = getComputedStyle(el);
                return { font: parseFloat(s.fontSize), radius: s.borderTopLeftRadius, shadow: s.boxShadow };
            })
        )
    );
    assert.ok(sized[0].font < sized[1].font);
    assert.notEqual(sized[2].radius, '0px');
    assert.notEqual(sized[2].shadow, 'none');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            '8 severity backgrounds, foregrounds, actual hover and pressed paint; 24 text/link/outlined styles',
            'keyboard activation and visible focus',
            'disabled/loading are non-interactive; loading indicator renders',
            'icon-only accessible name; small/large and raised/rounded styles'
        ],
        details
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'buttons' });
