import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Card } from '@mantle-ui/react/card';
import { InputText } from '@mantle-ui/react/inputtext';
SETUP
function group(id) {
    return h('div', { id, className: 'p-inputgroup', style: { width: '300px' } },
        h('span', { className: 'p-inputgroup-addon' }, 'EUR'),
        h(InputText, { defaultValue: '100', 'aria-label': id }),
        h('span', { className: 'p-inputgroup-addon' }, 'per item')
    );
}
const content = ['ltr', 'rtl'].map(dir => h('section', { key: dir, dir },
    group('raw-' + dir),
    theme ? h(MantleProvider, { themeMode: 'controlled', value: { theme, cssTransition: false } },
        h(Card, null, group('scoped-' + dir))) : null
));
createRoot(document.getElementById('app')).render(h('main', null, content));
`;

const full = `
import { Aura, applyPreset, definePreset } from '@mantle-ui/react/themes';
const preset = Aura;
`;

const selective = `
import { applyPreset, createSelectivePreset, definePreset } from '@mantle-ui/react/themes/selective';
import common from '@mantle-ui/react/themes/selective/aura';
import card from '@mantle-ui/react/themes/selective/aura/card';
import inputtext from '@mantle-ui/react/themes/selective/aura/inputtext';
const preset = createSelectivePreset(common, card, inputtext);
if (!preset.components.inputgroup || preset.components.datatable) throw Error('Unexpected selective component coverage');
`;

const apply = `
applyPreset(preset);
const theme = { preset: definePreset(preset, { components: { inputgroup: {
    addon: { background: '#0c2840', color: '#b8e4f0', borderColor: '#205a78' }
} } }) };
`;

async function readGroup(page, id, scoped) {
    const group = page.locator('#' + id);
    if (scoped) {
        assert.ok(await group.evaluate((el) => !!el.closest('.p-card[data-mantle-theme-scope]')));
    } else {
        assert.ok(await group.evaluate((el) => !el.closest('[data-mantle-theme-scope]')));
    }
    const parts = await group.locator('span.p-inputgroup-addon,input').evaluateAll((elements) =>
        elements.map((el) => {
            const style = getComputedStyle(el);
            return {
                radius: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius].map(parseFloat),
                left: el.getBoundingClientRect().left,
                width: el.getBoundingClientRect().width,
                background: style.backgroundColor,
                foreground: style.color,
                border: style.borderTopColor
            };
        })
    );
    assert.equal(parts.length, 3);
    const ordered = id.endsWith('rtl') ? [...parts].reverse() : parts;
    for (let i = 0; i < ordered.length; i++) {
        assert.ok(ordered[i].width > 0);
        if (i) assert.ok(Math.abs(ordered[i].left - ordered[i - 1].left - ordered[i - 1].width) <= 1, id + ' is joined');
        ordered[i].radius.forEach((value, corner) => {
            if ((i === 0 && corner % 2 === 0) || (i === 2 && corner % 2 === 1)) assert.ok(value > 0, id + ' has rounded exterior corners');
            else assert.equal(value, 0, id + ' has square interior corners');
        });
    }
    assert.notEqual(parts[0].background, 'rgba(0, 0, 0, 0)', id + ' has painted addons');
    const paint = ({ background, foreground, border }) => ({ background, foreground, border });
    assert.deepEqual(paint(parts[0]), paint(parts[2]));
    return paint(parts[0]);
}

const baseline = {};
for (const [name, setup, mode] of [
    ['static', 'const theme = null;', 'static'],
    ['full', full + apply, 'runtime'],
    ['selective', selective + apply, 'runtime']
]) {
    await runPackedAuraBrowser({
        fixture: fixture.replace('SETUP', setup),
        name: 'inputgroup-document-' + name,
        presetNames: ['aura'],
        modes: [mode],
        useInstalledPackage: true,
        verify: async (page, url, _, scheme) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await page.goto(url);
            await page.locator('#raw-rtl input').waitFor();
            const groups = {};
            for (const dir of ['ltr', 'rtl']) {
                const raw = await readGroup(page, 'raw-' + dir, false);
                const key = scheme + '-' + dir;
                if (name === 'static') baseline[key] = raw;
                else {
                    assert.deepEqual(raw, baseline[key], key + ' matches static Aura');
                    const scoped = await readGroup(page, 'scoped-' + dir, true);
                    assert.deepEqual(scoped, { background: 'rgb(12, 40, 64)', foreground: 'rgb(184, 228, 240)', border: 'rgb(32, 90, 120)' });
                }
                groups[dir] = raw;
            }
            assert.deepEqual(errors, []);
            return { name, scheme, groups };
        }
    });
}
assert.notEqual(baseline['light-ltr'].background, baseline['dark-ltr'].background);
