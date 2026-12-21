import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const phases = [2400, 3960, 5000];
const oldPalette = ['rgb(0, 87, 231)', 'rgb(0, 135, 68)', 'rgb(255, 167, 0)'];
const [output, screenshots] = [process.env.MANTLE_TEST_OUTPUT, process.env.MANTLE_TEST_SCREENSHOTS];
assert.ok(output && screenshots);
await mkdir(screenshots, { recursive: true });

const fixture = [
    "import { createElement as h } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { ProgressSpinner } from '@mantle-ui/react/progressspinner';",
    'IMPORT_PRESET',
    'const theme = PRESET, tokenMode = Boolean(theme);',
    "const css = document.createElement('style');",
    "css.textContent = '@media (prefers-reduced-motion: reduce) { .p-progress-spinner { animation-name: none !important; } }';",
    'document.head.append(css);',
    "const solid = tokenMode ? { dt: { circle: { color: '#850066' } } } : { style: { '--mantle-progressspinner-circle-color': '#850066' } };",
    "const stop = tokenMode ? { dt: { circle: { cycleBlue: '#ff00ee' } } } : { style: { '--mantle-progressspinner-circle-cycle-blue': '#ff00ee' } };",
    "const spinner = (id, props) => h(ProgressSpinner, { id, 'aria-label': id, strokeWidth: '4', ...props });",
    "const demos = h('section', { id: 'samples', style: { display: 'flex', boxSizing: 'content-box', width: 460, padding: 16, background: '#fff' } },",
    "  spinner('stock'), spinner('solid', solid), spinner('stop', stop), spinner('pt', { pt: { circle: { style: { stroke: '#008f77' } } } }));",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme, cssTransition: false } }, demos));"
].join('\n');

async function verify(page, url, mode, scheme, name) {
    await page.goto(url);
    const samples = page.locator('#samples');
    await samples.waitFor();
    const isAura = name.startsWith('aura');
    const auraStroke = name.includes('dark') || (name === 'aura' && scheme === 'dark') ? 'rgb(52, 211, 153)' : 'rgb(16, 185, 129)';
    const capture = async (label, timestamp) => {
        const measured = await samples.evaluate(async (root, time) => {
            const animations = root.getAnimations({ subtree: true });
            await Promise.all(animations.map((animation) => animation.ready));
            for (const animation of animations) {
                animation.pause();
                animation.currentTime = time;
            }
            return Array.from(root.querySelectorAll('.p-progress-spinner')).map((element) => {
                const { animationName } = getComputedStyle(element);
                const { stroke, strokeDasharray } = getComputedStyle(element.querySelector('circle'));
                return { animationName, stroke, strokeDasharray };
            });
        }, timestamp);
        const file = join(screenshots, [name, scheme, mode, label].join('-') + '.png');
        await samples.screenshot({ path: file });
        return { measured, file };
    };
    const checkSolid = ([, solid, , passThrough]) => {
        assert.equal(solid.stroke, 'rgb(133, 0, 102)');
        assert.equal(passThrough.stroke, 'rgb(0, 143, 119)');
    };
    const captured = [];
    for (const [index, time] of phases.entries()) {
        const result = await capture(time, time);
        const [stock, , stop] = result.measured;
        checkSolid(result.measured);
        assert.equal(stock.stroke, isAura ? auraStroke : oldPalette[index]);
        assert.equal(stock.animationName, isAura ? 'none' : 'mantle-progress-spinner-legacy-palette');
        if (time === 2400 && !isAura) {
            assert.equal(stop.stroke, 'rgb(255, 0, 238)');
        }
        captured.push(result);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const still = await capture('reduced', phases[0]);
    assert.equal(still.measured[0].animationName, 'none');
    assert.equal(still.measured[0].stroke, isAura ? auraStroke : 'rgb(214, 45, 32)');
    checkSolid(still.measured);
    return { captured, still };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'progressspinner-palette',
    useInstalledPackage: true,
    presetNames: process.env.MANTLE_TEST_THEMES ? undefined : ['aura', 'aura-light-emerald', 'aura-dark-emerald', 'lara-light-indigo', 'lara-dark-cyan', 'soho-light'],
    pageOptions: { viewport: { width: 520, height: 175 } }
});
await writeFile(output, JSON.stringify(report, null, 2));
