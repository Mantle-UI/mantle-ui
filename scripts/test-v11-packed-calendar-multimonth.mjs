import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Calendar } from '@mantle-ui/react/calendar';
IMPORT_PRESET
function Range({id, viewDate}) {
    const [value,setValue] = useState(null);
    const payload = (value ?? []).map(date => date ? [date.getFullYear(),date.getMonth()+1,date.getDate(),date.getHours(),date.getTimezoneOffset()] : null);
    return h('section',{id},
        h(Calendar,{inputId:id+'-input',selectionMode:'range',numberOfMonths:2,showIcon:true,readOnlyInput:true,hideOnRangeSelection:true,dateFormat:'yy-mm-dd',viewDate,value,onChange:event=>setValue(event.value)}),
        h('output',null,JSON.stringify(payload))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
    h(Range,{id:'dst',viewDate:new Date(2026,2,1)}),
    h(Range,{id:'year',viewDate:new Date(2026,11,1)})
));
`;

async function verify(page, url, mode, scheme) {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Berlin' });
    await page.goto(url);

    const dates = [
        {
            id: 'dst',
            from: '2026-03-28',
            to: '2026-04-02',
            expected: [
                [2026, 3, 28, 0, -60],
                [2026, 4, 2, 0, -120]
            ]
        },
        {
            id: 'year',
            from: '2026-12-30',
            to: '2027-01-03',
            expected: [
                [2026, 12, 30, 0, -60],
                [2027, 1, 3, 0, -60]
            ]
        }
    ];
    const popup = page.locator('.p-datepicker');
    for (const { id, from, to, expected } of dates) {
        const section = page.locator('#' + id);
        await section.locator('.p-datepicker-trigger').click();
        await popup.waitFor();
        assert.equal(await popup.locator('table').count(), 2);
        const date = (value) => popup.locator('td[aria-label="' + value + '"]:not(.p-datepicker-other-month) > span');
        await date(from).click();
        assert.deepEqual(JSON.parse(await section.locator('output').textContent()), [expected[0], null]);
        assert.equal(await popup.isVisible(), true);
        await date(to).click();
        await popup.waitFor({ state: 'hidden' });
        assert.deepEqual(JSON.parse(await section.locator('output').textContent()), expected);
        assert.equal(await section.locator('input').inputValue(), from + ' - ' + to);
    }
    await session.detach();

    return { mode, scheme, checks: dates.map(({ id }) => id) };
}

await runPackedAuraBrowser({ fixture, verify, name: 'calendar-multimonth' });
