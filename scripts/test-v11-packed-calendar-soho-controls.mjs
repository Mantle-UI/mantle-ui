import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}
const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
IMPORT_PRESET
const date=new Date(2026,3,15,12,30);
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Calendar,{value:date,viewDate:date,showIcon:true,showTime:true,showButtonBar:true,dateFormat:'yy-mm-dd',readOnlyInput:true})));
`;
async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        images = [],
        paint = {};
    await page.clock.setFixedTime(new Date(2026, 3, 7, 12));
    await page.goto(url);
    const trigger = page.locator('.p-datepicker-trigger');
    await trigger.focus();
    await page.keyboard.press('Enter');
    const panel = page.locator('.p-datepicker:visible');
    await panel.waitFor();
    const capture = async (name) => {
        if (!directory) {
            return;
        }
        const file = [theme, mode, scheme, name].join('-') + '.png';
        await panel.screenshot({ path: join(directory, file) });
        images.push(file);
    };
    const controls = {
        prev: panel.locator('.p-datepicker-prev'),
        next: panel.locator('.p-datepicker-next'),
        hourUp: panel.locator('.p-hour-picker button').first(),
        hourDown: panel.locator('.p-hour-picker button').nth(1),
        minuteUp: panel.locator('.p-minute-picker button').first(),
        minuteDown: panel.locator('.p-minute-picker button').nth(1),
        today: panel.locator('.p-datepicker-buttonbar button').first(),
        clear: panel.locator('.p-datepicker-buttonbar button').nth(1)
    };
    const read = (target) =>
        target.evaluate((el) => {
            const css = getComputedStyle(el),
                icon = el.querySelector('svg');
            return { color: css.color, background: css.backgroundColor, image: css.backgroundImage, outline: css.outline, shadow: css.boxShadow, keyboardFocus: el.matches(':focus-visible'), glyph: icon ? getComputedStyle(icon).color : null };
        });
    const idleMouse = () => page.mouse.move(900, 750);
    await idleMouse();
    await capture('initial');
    for (const [name, target] of Object.entries(controls)) {
        await idleMouse();
        const normal = await read(target);
        await page.keyboard.press('Tab');
        await target.focus();
        const focus = await read(target);
        if (!focus.keyboardFocus) {
            findings.push(name + ': focus-visible not observed');
        }
        if (name === 'prev' || name === 'hourUp' || name === 'today') await capture(name + '-focus');
        await target.hover();
        const hover = await read(target);
        if (name === 'prev' || name === 'hourUp' || name === 'today') await capture(name + '-hover');
        paint[name] = { normal, focus, hover };
        if (theme === 'soho-light') {
            if (focus.outline !== 'rgb(199, 187, 250) solid 1px') {
                findings.push(name + ': historical focus indicator changed');
            }
            if (normal.glyph && (normal.glyph !== normal.color || focus.glyph !== focus.color || hover.glyph !== hover.color)) {
                findings.push(name + ': SVG glyph no longer follows the intended color');
            }
            if (normal.color !== 'rgb(255, 255, 255)') {
                findings.push(name + ': default foreground is ' + normal.color + ' instead of historical white');
            }
            if (focus.color !== 'rgb(255, 255, 255)') {
                findings.push(name + ': focused foreground is ' + focus.color + ' instead of historical white');
            }
            if (hover.color !== 'rgb(255, 255, 255)' || hover.background !== 'rgba(255, 255, 255, 0.2)') {
                findings.push(name + ': hover paint differs from historical white with 20% white tint');
            }
        }
    }
    paint.panel = await read(panel);
    paint.header = await read(panel.locator('.p-datepicker-header'));
    return { paint, findings, images };
}
const rows = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'calendar-soho-control-paint',
    presetNames: process.env.MANTLE_TEST_THEMES ? undefined : ['soho-light', 'soho-dark', 'aura', 'lara-light-indigo', 'lara-dark-indigo'],
    pageOptions: { viewport: { width: 1020, height: 850 } }
});
const failures = rows.flatMap((r) => r.findings);
console.log(JSON.stringify({ contexts: rows.length, findings: failures.length, failures: failures.slice(0, 20) }));
assert.equal(failures.length, 0);
