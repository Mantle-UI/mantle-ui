import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Calendar } from '@mantle-ui/react/calendar';
IMPORT_PRESET
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
    h(Calendar,{inputId:'date',defaultValue:new Date(2026,3,15),viewDate:new Date(2026,3,15),showIcon:true})
));
`;

const compactRoomierThemes = ['nova', 'nova-accent', 'nova-alt', 'rhea'];

async function verifySpacing(page, url, mode, scheme, theme) {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(url);
    await page.locator('.p-datepicker-trigger').click();
    const panel = page.locator('.p-datepicker');
    await panel.waitFor();
    assert.equal(await panel.evaluate((element) => !document.getElementById('app').contains(element)), true);
    const measurements = [];

    for (const width of [1280, 770, 769, 390]) {
        await page.setViewportSize({ width, height: 720 });
        const compact = width <= 769;
        const expected = compact ? Array(2).fill(compactRoomierThemes.includes(theme) ? 4 : 0) : [8, theme === 'fluent-light' ? 1 : 8];
        const actual = await panel.evaluate((element) =>
            ['th', 'td'].map((cell) => {
                const style = getComputedStyle(element.querySelector('table ' + cell));

                return [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map(parseFloat);
            })
        );
        assert.deepEqual(
            actual,
            expected.map((padding) => Array(4).fill(padding)),
            theme + ' ' + mode + ' ' + scheme + ' @' + width
        );
        measurements.push({ width, header: expected[0], body: expected[1] });
    }

    return { mode, scheme, measurements };
}

await runPackedAuraBrowser({ fixture, verify: verifySpacing, name: 'calendar-spacing' });
