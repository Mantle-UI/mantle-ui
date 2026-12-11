/* Real Calendar contrast after migrating fixed legacy theme presets. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
IMPORT_PRESET
const date = new Date(2026, 3, 15);
const calendar = h(Calendar, {
    value: date,
    viewDate: date,
    showIcon: true,
    showButtonBar: true,
    dateFormat: 'yy-mm-dd',
    readOnlyInput: true
});
createRoot(document.querySelector('#app')).render(
    h(MantleProvider, {themeMode: 'controlled', value: {theme: PRESET, cssTransition: false, ripple: false}}, calendar)
);
`;

const legacyAccent = new Map([
    ['arya-blue', [100, 181, 246]],
    ['arya-green', [129, 199, 132]],
    ['arya-orange', [255, 213, 79]],
    ['arya-purple', [186, 104, 200]],
    ['bootstrap4-dark-blue', [141, 208, 255]],
    ['bootstrap4-dark-purple', [194, 152, 216]],
    ['lara-dark-amber', [251, 191, 36]],
    ['lara-dark-blue', [96, 165, 250]],
    ['lara-dark-cyan', [34, 211, 238]],
    ['lara-dark-green', [52, 211, 153]],
    ['lara-dark-indigo', [129, 140, 248]],
    ['lara-dark-pink', [244, 114, 182]],
    ['lara-dark-purple', [167, 139, 250]],
    ['lara-dark-teal', [45, 212, 191]],
    ['soho-dark', [177, 157, 247]],
    ['viva-dark', [158, 173, 230]],
    ['vela-blue', [100, 181, 246]],
    ['vela-green', [129, 199, 132]],
    ['vela-orange', [255, 213, 79]],
    ['vela-purple', [186, 104, 200]]
]);
const lunaBackgrounds = new Map([
    ['luna-amber', [255, 202, 40]],
    ['luna-blue', [41, 182, 246]],
    ['luna-green', [156, 204, 101]],
    ['luna-pink', [236, 64, 122]]
]);

function channels(color) {
    const values = color.match(/[\d.]+/g).map(Number);
    return values.length === 4 ? values : [...values, 1];
}

function blend(foreground, background) {
    return foreground.slice(0, 3).map((value, index) => value * foreground[3] + background[index] * (1 - foreground[3]));
}

function luminance(color) {
    return color
        .slice(0, 3)
        .map((value) => value / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
        .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
    const a = luminance(blend(foreground, background));
    const b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function verify(page, url, mode, scheme, theme) {
    await page.clock.setFixedTime(new Date(2026, 3, 7, 12));
    await page.goto(url);
    await page.locator('.p-datepicker-trigger').click();

    const popup = page.locator('.p-datepicker:visible');

    await popup.waitFor();

    const paint = await popup.evaluate((panel) => {
        const getPaint = (element) => {
            const css = getComputedStyle(element);

            return { color: css.color, background: css.backgroundColor, image: css.backgroundImage, shadow: css.boxShadow };
        };

        return {
            panel: getPaint(panel),
            normal: getPaint(panel.querySelector('[aria-label="2026-04-14"] span')),
            today: getPaint(panel.querySelector('.p-datepicker-today span')),
            footer: [...panel.querySelectorAll('.p-datepicker-buttonbar button')].map(getPaint)
        };
    });
    const findings = [];
    const check = (name, condition) => {
        if (!condition) {
            findings.push(name);
        }
    };
    const panelBackground = channels(paint.panel.background);
    const todayForeground = channels(paint.today.color);
    const todayBackground = channels(paint.today.background);
    const todayContrast = contrast(todayForeground, blend(todayBackground, panelBackground));
    const isLegacyMaterialDark = /^mdc?-dark-/.test(theme);

    if (legacyAccent.has(theme)) {
        const expected = legacyAccent.get(theme);

        check(
            'historical accent marks today',
            expected.every((value, i) => value === todayForeground[i])
        );
        check('today uses transparent background', todayBackground[3] === 0);
        // Vela Purple's historical accent is below 4.5:1; retain that accent without allowing further loss.
        const minimumContrast = theme === 'vela-purple' ? contrast([...expected, 1], panelBackground) - 0.01 : 4.5;

        check('today text readability does not regress', todayContrast >= minimumContrast);
    }

    if (lunaBackgrounds.has(theme)) {
        const expected = lunaBackgrounds.get(theme);

        check(
            'historic Luna today tint',
            expected.every((value, i) => value === todayBackground[i])
        );
        check(
            'historic dark Luna date text',
            [33, 37, 41].every((value, i) => value === todayForeground[i])
        );
        // Luna Pink historically sits below 4.5; restoration must not make it less readable than v10.
        check('Luna date readability does not regress', todayContrast >= contrast([33, 37, 41, 1], expected) - 0.01);
    }

    if (isLegacyMaterialDark) {
        check('Material today text remains readable', todayContrast >= 4.5);
        check('Material today has no light fill', todayBackground[3] === 0);
        check('Material today keeps the legacy marker ring', paint.today.shadow === 'rgba(255, 255, 255, 0.38) 0px 0px 0px 1px');
    }

    if (theme === 'soho-light') {
        check('historical Soho purple gradient remains', paint.panel.image.includes('rgb(114, 84, 243)') && paint.panel.image.includes('rgb(149, 84, 243)'));
        check('ordinary date inherits white from the panel', paint.normal.color === 'rgb(255, 255, 255)');
        check('today date retains white text', paint.today.color === 'rgb(255, 255, 255)');
        check('today date retains historical translucent white', paint.today.background === 'rgba(255, 255, 255, 0.1)');
        check('Today and Clear buttons use the legacy white foreground', paint.footer.length === 2 && paint.footer.every(({ color }) => color === 'rgb(255, 255, 255)'));
    }

    return { paint, todayContrast, findings };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'calendar-legacy-paint' });
const failures = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, finding })));

console.log(JSON.stringify({ contexts: report.length, failures: failures.length, firstFailures: failures.slice(0, 12) }));
assert.equal(failures.length, 0, 'Legacy Calendar text must retain the intended palette and readability.');
