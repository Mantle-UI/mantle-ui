import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Card } from '@mantle-ui/react/card';
import { Skeleton } from '@mantle-ui/react/skeleton';
IMPORT_PRESET

createRoot(document.getElementById('app')).render(
    React.createElement(MantleProvider, {value: { theme: PRESET, }},
        React.createElement(Card, {},
            React.createElement(Skeleton, {id:'wave', width:'10rem', height:'2rem'}),
            React.createElement(Skeleton, {id:'still', shape:'circle', size:'2rem', animation:'none'})
        )
    )
);
`;

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    const wave = page.locator('#wave');
    await wave.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('wave')).getPropertyValue('--mantle-skeleton-root-background').trim() !== '');
    const state = await wave.evaluate((node) => {
        const base = getComputedStyle(node);
        const shimmer = getComputedStyle(node, '::after');
        const still = document.getElementById('still');
        return {
            fill: base.backgroundColor,
            card: getComputedStyle(node.closest('.p-card')).backgroundColor,
            wave: shimmer.backgroundImage,
            animation: shimmer.animationName,
            stillFill: getComputedStyle(still).backgroundColor,
            stillRadius: getComputedStyle(still).borderRadius,
            stillAnimation: getComputedStyle(still, '::after').animationName
        };
    });
    assert.equal(state.animation, 'mantle-skeleton-animation');
    assert.equal(state.stillAnimation, 'none');
    assert.equal(state.stillRadius, '50%');
    assert.equal(state.stillFill, state.fill);
    if (theme === 'aura') {
        assert.equal(state.fill, scheme === 'dark' ? 'rgb(39, 39, 42)' : 'rgb(226, 232, 240)', theme + ' ' + mode + ' ' + scheme);
        assert.equal(state.card, scheme === 'dark' ? 'rgb(24, 24, 27)' : 'rgb(255, 255, 255)');
        assert.ok(state.wave.includes(scheme === 'dark' ? '/ 0.04)' : '/ 0.4)'));
    } else {
        const dark = theme === 'lara-dark-cyan';
        assert.equal(state.fill, dark ? 'rgba(255, 255, 255, 0.06)' : 'rgb(229, 231, 235)', theme + ' ' + mode + ' ' + scheme);
        assert.ok(state.wave.includes(dark ? ', 0.04)' : ', 0.4)'));
    }
    return { mode, scheme, state };
}

await runPackedAuraBrowser({ fixture, verify, name: 'skeleton-theme', presetNames: ['aura', 'lara-light-cyan', 'lara-dark-cyan'] });
