import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const origin = process.env.MANTLE_DOCS_URL ?? 'http://127.0.0.1:4217';
const target = path.resolve(process.argv[2] ?? 'tmp/docs-appearance');
const fixture = process.env.MANTLE_TEST_PLAYWRIGHT_FROM ?? process.cwd();
const load = createRequire(path.join(fixture, 'package.json'));
const { chromium } = load('playwright-core');
const response = await fetch(new URL('/v11-themes/themes/presets.json', origin));

assert.ok(response.ok, 'Expected generated documentation presets');
const selected = new Set((process.env.MANTLE_TEST_THEMES ?? '').split(',').filter(Boolean));
const presets = (await response.json()).filter(({ name }) => !selected.size || selected.has(name));
const routes = (process.env.MANTLE_DOCS_ROUTES ?? '/theming/tokenized-styling/,/button/,/datatable/').split(',');

assert.ok(presets.length > 0, 'No requested preset matched the manifest');
await mkdir(target, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.MANTLE_TEST_CHROME || undefined });
const report = [];
const jobs = presets.flatMap((preset) => routes.map((route) => ({ preset, route }))).map((job, index) => ({ ...job, index }));

async function examine({ preset, route, index }) {
    const context = await browser.newContext({ colorScheme: preset.colorScheme, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const failingThemeAssets = [];
    const screenshot = 'case-' + (index + 1) + '.png';

    try {
        await page.addInitScript((name) => localStorage.setItem('mantle-ui-docs-theme', name), preset.name);
        page.on('response', (asset) => {
            if (asset.status() >= 400 && /\/(v11-themes|themes)\//.test(new URL(asset.url()).pathname)) {
                failingThemeAssets.push({ status: asset.status(), url: asset.url() });
            }
        });
        const document = await page.goto(new URL(route, origin).href);

        assert.equal(document?.status(), 200);
        await page.waitForFunction((name) => document.querySelector('#theme-link')?.href.endsWith('/' + name + '.css') && getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim(), preset.name);
        await page.locator('.layout-content-slot h1').first().waitFor();
        await page.locator('.layout-wrapper.layout-' + preset.colorScheme + '[data-p-theme="' + preset.name + '"]').waitFor();
        const result = await page.evaluate(async () => {
            await document.fonts.ready;

            const root = getComputedStyle(document.documentElement);
            const body = getComputedStyle(document.body);
            const font = root.getPropertyValue('--font-family').trim();
            const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

            function rgba(value) {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = value;
                ctx.fillRect(0, 0, 1, 1);
                return [...ctx.getImageData(0, 0, 1, 1).data];
            }

            function composite(front, back) {
                return front
                    .slice(0, 3)
                    .map((value, i) => value * (front[3] / 255) + back[i] * (1 - front[3] / 255))
                    .concat(255);
            }

            function luminance(color) {
                return color
                    .slice(0, 3)
                    .map((value) => value / 255)
                    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
                    .reduce((total, value, i) => total + value * [0.2126, 0.7152, 0.0722][i], 0);
            }

            function sample(element) {
                const style = getComputedStyle(element);
                const layers = [];

                for (let node = element; node; node = node.parentElement) {
                    const paint = rgba(getComputedStyle(node).backgroundColor);
                    layers.push(paint);
                    if (paint[3] === 255) break;
                }

                const background = layers.reverse().reduce((back, front) => composite(front, back), [255, 255, 255, 255]);
                const foreground = composite(rgba(style.color), background);
                const l1 = luminance(background);
                const l2 = luminance(foreground);

                return {
                    text: element.textContent.trim().slice(0, 60),
                    font: style.fontFamily,
                    contrast: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05),
                    minimum: parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5
                };
            }

            return {
                font,
                bodyFont: body.fontFamily,
                loadedFonts: [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '')),
                samples: [
                    ...document.querySelectorAll(
                        '.layout-content-slot h1, .layout-content-slot h2, .layout-content-slot .doc-section-description > p, .layout-sidebar .layout-menu > li > :is(a, button):not(.router-link-active), .layout-topbar span.text-color'
                    )
                ]
                    .filter((element) => element.getClientRects().length && element.textContent.trim())
                    .map(sample)
            };
        });

        await page.screenshot({ path: path.join(target, screenshot), animations: 'disabled' });
        const normalize = (value) => value.replace(/["']/g, '').replace(/\s+/g, ' ').trim();

        assert.ok(result.font);
        assert.equal(normalize(result.bodyFont), normalize(result.font), 'Docs body must inherit the configured preset font');
        const firstFamily = normalize(result.font.split(',')[0]);

        if (preset.fonts && !['system-ui', 'sans-serif', 'Arial', 'Helvetica Neue', '-apple-system'].includes(firstFamily)) {
            assert.ok(result.loadedFonts.includes(firstFamily), 'Expected the preset’s first webfont to load where it is declared: ' + firstFamily);
        }

        assert.ok(result.samples.length >= 1);
        assert.ok(
            result.samples.every(({ contrast, minimum }) => contrast >= minimum),
            JSON.stringify(result.samples.filter(({ contrast, minimum }) => contrast < minimum))
        );
        assert.deepEqual(failingThemeAssets, []);
        if (preset.name === 'aura-dark-emerald' && route === '/theming/tokenized-styling/') {
            await page.getByRole('button', { name: 'Switch to light mode' }).click();
            await page.locator('.layout-wrapper.layout-light[data-p-theme="aura-light-emerald"]').waitFor();
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--mantle-color-scheme-value').trim()), 'light');
            await page.screenshot({ path: path.join(target, 'aura-after-light-toggle.png'), animations: 'disabled' });
            await page.getByRole('button', { name: 'Switch to dark mode' }).click();
            await page.locator('.layout-wrapper.layout-dark[data-p-theme="aura-dark-emerald"]').waitFor();
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--mantle-color-scheme-value').trim()), 'dark');
            await page.screenshot({ path: path.join(target, 'aura-after-dark-toggle.png'), animations: 'disabled' });
        }

        report.push({ route, preset: preset.name, screenshot, ...result, passed: true });
    } catch (error) {
        report.push({ route, preset: preset.name, screenshot, passed: false, error: error.message, failingThemeAssets });
    } finally {
        await context.close();
    }
}

try {
    await Promise.all(
        Array.from({ length: 3 }, async () => {
            while (jobs.length) await examine(jobs.shift());
        })
    );
} finally {
    await browser.close();
    await writeFile(path.join(target, 'report.json'), JSON.stringify(report, null, 2));
}
const failures = report.filter(({ passed }) => !passed);
console.log(JSON.stringify({ cases: report.length, passed: report.length - failures.length, failures }));
assert.equal(failures.length, 0);
