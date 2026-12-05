/* Exercise Calendar range, invalid input, bounds, time-only and portal behavior against the packed public entries. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Calendar } from '@mantle-ui/react/calendar';
IMPORT_PRESET
const april = (day) => new Date(2026,3,day);
const dateText = (value) => {
    if (Array.isArray(value)) return value.map(dateText).join('|');
    if (!(value instanceof Date)) return value??'';
    return [value.getFullYear(),value.getMonth()+1,value.getDate(),value.getHours(),value.getMinutes()].join('-');
};
function TestCalendar({ id,...props }) {
 const [value,setValue]=useState(props.initialValue ?? null);
 return h('section',{id},h(Calendar,{
    inputId:id+'-input',value,onChange:event=>setValue(event.value),showIcon:true,dateFormat:'mm/dd/yy',
    ...props
 }),h('output',null,dateText(value)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
 h(TestCalendar,{id:'range',viewDate:april(15),minDate:april(10),maxDate:april(20),disabledDates:[april(12)],selectionMode:'range',hideOnRangeSelection:true,readOnlyInput:true}),
 h(TestCalendar,{id:'strict',viewDate:april(15),keepInvalid:false}),
 h(TestCalendar,{id:'keep',viewDate:april(15),keepInvalid:true}),
 h(TestCalendar,{id:'time',initialValue:new Date(2026,3,15,13,30),hourFormat:'24',timeOnly:true,appendTo:'self'}),
 h('button',{id:'calendar-outside',style:{position:'fixed',right:'10px',top:'10px'}},'Outside')
));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const input = (id) => page.locator('#' + id + '-input');
    const out = (id) => page.locator('#' + id + ' output');
    const button = (id) => page.locator('#' + id + ' button.p-datepicker-trigger');
    const expected = (date, time = '0-0') => '2026-4-' + date + '-' + time;
    const panel = page.locator('.p-datepicker');
    const cell = (date) => panel.locator('[aria-label="04/' + date + '/2026"]');
    const settleValue = async (id, expectedValue) => {
        await page.waitForFunction(({ id, expectedValue }) => document.querySelector('#' + id + ' output')?.textContent === expectedValue, { id, expectedValue });
    };
    await button('range').click();
    await panel.waitFor();
    assert.equal(await panel.evaluate((el) => !document.getElementById('app').contains(el)), true);
    for (const day of [9, 12, 21]) {
        const target = cell(String(day).padStart(2, '0')).locator('span');
        assert.equal(await target.getAttribute('aria-disabled'), 'true');
        await target.click({ force: true });
        assert.equal(await out('range').textContent(), '');
    }
    await cell('11').locator('span').click();
    await settleValue('range', expected(11) + '|');
    assert.ok(await panel.isVisible());
    await cell('16').locator('span').click();
    await settleValue('range', expected(11) + '|' + expected(16));
    await panel.waitFor({ state: 'hidden' });
    assert.equal(await input('range').inputValue(), '04/11/2026 - 04/16/2026');

    const outside = page.getByRole('button', { name: 'Outside' });
    for (const [id, keep] of [
        ['strict', false],
        ['keep', true]
    ]) {
        await input(id).focus();
        await input(id).selectText();
        await page.keyboard.press('Backspace');
        assert.equal(await input(id).inputValue(), '');
        await page.keyboard.type('invalid text');
        await outside.click();
        await settleValue(id, keep ? 'invalid text' : '');
        assert.equal(await input(id).inputValue(), keep ? 'invalid text' : '');
        await input(id).focus();
        await input(id).selectText();
        await page.keyboard.press('Backspace');
        assert.equal(await input(id).inputValue(), '');
        await page.keyboard.type('04/15/2026');
        await outside.click();
        await settleValue(id, expected(15));
    }
    await button('time').click();
    await panel.waitFor();
    assert.equal(await panel.evaluate((el) => document.getElementById('time').contains(el)), true);
    assert.equal(await panel.locator('[role=grid]').count(), 0);
    const increment = panel.getByRole('button', { name: /next hour/i });
    await increment.press('Enter');
    await settleValue('time', expected(15, '14-30'));
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert.ok(await input('time').evaluate((el) => document.activeElement === el));
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'portaled bounded/disabled dates blocked, range emits start then end, auto-close',
            'invalid typed values independently clear or persist according to keepInvalid; valid typed date emits',
            'time-only inline-to-root panel, keyboard increment, Escape and return focus'
        ]
    };
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'calendar' });
