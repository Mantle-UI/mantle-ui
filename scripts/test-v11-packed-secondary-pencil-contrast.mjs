import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const globally = process.env.MANTLE_TEST_GLOBAL_AURA === '1';
const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@mantle-ui/react/button';
import { Card } from '@mantle-ui/react/card';
import { MantleProvider } from '@mantle-ui/react/api';
IMPORT_PRESET
${globally ? "import { applyPreset } from '@mantle-ui/react/themes';" : ''}
const action = (id, disabled = false) => h(Button, {id, size:'small', severity:'secondary', outlined:true, icon:'mi mi-pencil', disabled, 'aria-label':'Edit point'});
const surface = {display:'flex',gap:12,padding:12,background:'var(--mantle-content-background, var(--surface-card))'};
function Fixture() {
    return h(Card,{id:'point-card'},h('header',{style:surface,id:'point-toolbar'},action('enabled'),action('disabled', true)),h('div',{id:'neutral',style:{height:20}},'Neutral'));
}
const configured = [PRESET,][0];
const globalPreset = ${globally};
if (globalPreset) {
    document.documentElement.dataset.fixtureColorScheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyPreset(configured.preset, {darkModeSelector:'[data-fixture-color-scheme="dark"]'});
}
const provider = globalPreset ? {value:{cssTransition:false}} : {themeMode:'controlled',value:{theme:configured,cssTransition:false}};
createRoot(document.getElementById('app')).render(h(MantleProvider,provider,h(Fixture)));
`;

function contrast(foreground, background) {
    const luminance = (rgb) =>
        rgb
            .slice(0, 3)
            .map((value) => value / 255)
            .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
            .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
    const palette = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
    return (palette[1] + 0.05) / (palette[0] + 0.05);
}
const snapshot = (button) =>
    button.evaluate((element) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        const blend = (...colors) => {
            context.clearRect(0, 0, 1, 1);
            for (const color of colors) {
                context.fillStyle = color;
                context.fillRect(0, 0, 1, 1);
            }
            return [...context.getImageData(0, 0, 1, 1).data];
        };
        const styles = getComputedStyle(element);
        const glyph = getComputedStyle(element.querySelector('.mi-pencil'));
        const surface = getComputedStyle(document.getElementById('point-toolbar'));
        const card = getComputedStyle(document.getElementById('point-card'));
        const background = blend(card.backgroundColor, surface.backgroundColor, styles.backgroundColor);
        return {
            hover: element.matches(':hover'),
            active: element.matches(':active'),
            glyph: glyph.color,
            text: styles.color,
            surface: surface.backgroundColor,
            card: card.backgroundColor,
            buttonPaint: styles.backgroundColor,
            border: styles.borderColor,
            opacity: Number(styles.opacity),
            buttonQuiet: styles.getPropertyValue('--mantle-button-secondary-quiet-color').trim(),
            glyphRgb: blend(glyph.color),
            background
        };
    });
async function verify(page, url, mode, scheme, preset) {
    await page.goto(url);
    const enabled = page.locator('#enabled');
    const disabled = page.locator('#disabled');
    await enabled.waitFor();
    await page.locator('#neutral').hover();
    const read = async (target) => {
        const sample = await snapshot(target);
        return { ...sample, contrast: +contrast(sample.glyphRgb, sample.background).toFixed(2) };
    };
    const rest = await read(enabled);
    await enabled.hover();
    const hovered = await read(enabled);
    await page.mouse.down();
    const active = await read(enabled);
    await page.mouse.up();
    await page.locator('#neutral').hover();
    const blocked = await read(disabled);
    assert.ok(!rest.hover && hovered.hover && active.active);
    assert.ok(await disabled.isDisabled());
    assert.equal(rest.glyph, rest.text);
    assert.ok(rest.background[3] === 255, 'expected a painted toolbar under the transparent button');
    const samples = { rest, hovered, active, blocked };
    if (process.env.MANTLE_TEST_V10_STATIC !== '1' && process.env.MANTLE_TEST_LEGACY_RUNTIME !== '1') {
        for (const [state, sample] of Object.entries({ rest, hovered, active })) assert.ok(sample.contrast >= 3, `${state}: pencil glyph needs 3:1 contrast, got ${sample.contrast}`);
    }
    return { mode, scheme, preset, samples };
}
await runPackedAuraBrowser({ fixture, verify, name: 'secondary-pencil-contrast', modes: globally || process.env.MANTLE_TEST_LEGACY_RUNTIME === '1' ? ['runtime'] : undefined, v10CssPath: process.env.MANTLE_TEST_V10_AURA_CSS });
