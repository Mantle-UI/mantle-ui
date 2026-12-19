/*
 * Browser journeys for Calendar and advanced input states in an exact Mantle archive.
 * Default is strict. Set MANTLE_TEST_ADVANCED_DATE_INPUT_FINDINGS=report to record
 * precisely reproduced v10 defects without masking new statuses in this command.
 */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
import {InputNumber} from '@mantle-ui/react/inputnumber';
import {InputMask} from '@mantle-ui/react/inputmask';
import {InputOtp} from '@mantle-ui/react/inputotp';
IMPORT_PRESET

function showDate(date){
 if(!date) return null;
 return {local:[date.getFullYear(),date.getMonth()+1,date.getDate(),date.getHours()],iso:date.toISOString()};
}
function DateField({id,...options}){
 const [value,setValue]=useState(null);
 const [selected,setSelected]=useState([]);
 return h('section',{id},
  h(Calendar,{...options,inputId:id+'-value',value,viewDate:new Date(2025,0,15),readOnlyInput:true,onChange:e=>setValue(e.value),onSelect:e=>setSelected(current=>[...current,showDate(e.value)])}),
  h('output',{id:id+'-output'},JSON.stringify({value:Array.isArray(value)?value.map(showDate):showDate(value),selected})));
}
function NumericField(){
 const [value,setValue]=useState(1234.5);
 const [changes,setChanges]=useState([]);
 const [commits,setCommits]=useState([]);
 return h('section',{id:'number'},
  h(InputNumber,{inputId:'number-value',value,mode:'currency',currency:'EUR',locale:'de-DE',step:0.25,min:0,max:2000,showButtons:true,
   onChange:e=>setChanges(items=>[...items,e.value]),onValueChange:e=>{setValue(e.value);setCommits(items=>[...items,{value:e.value,type:e.originalEvent?.type}]);}}),
  h('output',{id:'number-output'},JSON.stringify({value,changes,commits})));
}
function MaskField(){
 const [value,setValue]=useState('');
 const [commits,setCommits]=useState([]);
 return h('section',{id:'mask'},
  h(InputMask,{id:'mask-value',value,mask:'aa-99?9',slotChar:'*',unmask:true,onChange:e=>setValue(e.value),onComplete:e=>setCommits(items=>[...items,e.value])}),
  h('button',{id:'replace-mask',onClick:()=>setValue('XY789')},'Supply new unmasked value'),
  h('output',{id:'mask-output'},JSON.stringify({value,commits})));
}
function OtpField({locked}){
 const id=locked?'otp-locked':'otp';
 const [value,setValue]=useState(locked?'2468':'');
 const [events,setEvents]=useState([]);
 return h('section',{id},
  h(InputOtp,{length:4,value,integerOnly:true,readOnly:locked,onChange:e=>{setValue(e.value);setEvents(items=>[...items,e.value]);}}),
  h('output',{id:id+'-output'},JSON.stringify({value,events})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
 h(DateField,{id:'month',view:'month',dateFormat:'mm/yy'}),h(DateField,{id:'year',view:'year',dateFormat:'yy'}),
 h(DateField,{id:'multiple',showIcon:true,selectionMode:'multiple',dateFormat:'yy-mm-dd'}),h(DateField,{id:'touch',touchUI:true,dateFormat:'yy-mm-dd'}),
 h(NumericField),h(MaskField),h(OtpField,{locked:false}),h(OtpField,{locked:true}),h('button',{id:'outside'},'Leave control')));
`;

const panel = (page) => page.locator('.p-datepicker');
const field = (page, id) => page.locator('#' + id + '-value');
const read = async (page, id) => JSON.parse(await page.locator('#' + id + '-output').textContent());
function waitValue(page, id, expected) {
    return page.waitForFunction(
        ({ id, expected }) => {
            const output = document.getElementById(id + '-output');
            return output && JSON.stringify(JSON.parse(output.textContent).value) === JSON.stringify(expected);
        },
        { id, expected }
    );
}
async function copyAndPaste(page, input, text) {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.evaluate((value) => navigator.clipboard.writeText(value), text);
    await input.focus();
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+v');
}
async function monthCalendar(page) {
    const input = field(page, 'month');
    await input.press('ArrowDown');
    const months = panel(page).locator('.p-monthpicker-month');
    await months.nth(0).waitFor();
    assert.equal(await months.count(), 12);
    await months.nth(3).click();
    await panel(page).waitFor({ state: 'hidden' });
    assert.equal(await input.inputValue(), '04/2025');
    const { value, selected } = await read(page, 'month');
    assert.deepEqual(value.local, [2025, 4, 1, 0]);
    assert.deepEqual(selected, [value]);
    return 'Month Calendar opens by keyboard, presents 12 months, commits April in local time and closes';
}
async function yearCalendar(page) {
    const input = field(page, 'year');
    await input.press('ArrowDown');
    const years = panel(page).locator('.p-yearpicker-year');
    await years.first().waitFor();
    assert.equal(await years.count(), 10);
    await years.getByText('2027', { exact: true }).click();
    await panel(page).waitFor({ state: 'hidden' });
    assert.equal(await input.inputValue(), '2027');
    const { value, selected } = await read(page, 'year');
    assert.deepEqual(value.local, [2027, 1, 1, 0]);
    assert.deepEqual(selected, [value]);
    return 'Year Calendar opens by keyboard, offers a decade, commits 2027 at local midnight and closes';
}
async function multipleCalendar(page) {
    const tz = await page.context().newCDPSession(page);
    await tz.send('Emulation.setTimezoneOverride', { timezoneId: 'Pacific/Kiritimati' });
    try {
        await page.reload();
        const input = field(page, 'multiple');
        await input.press('ArrowDown');
        const popup = panel(page);
        await popup.waitFor();
        const day = (value) => popup.locator('td:not(.p-datepicker-other-month) span').getByText(String(value), { exact: true });
        await day(1).click();
        await day(15).click();
        assert.equal(await input.inputValue(), '2025-01-01, 2025-01-15');
        assert.deepEqual((await read(page, 'multiple')).value, [
            { local: [2025, 1, 1, 0], iso: '2024-12-31T10:00:00.000Z' },
            { local: [2025, 1, 15, 0], iso: '2025-01-14T10:00:00.000Z' }
        ]);
        await day(1).click();
        assert.deepEqual(
            (await read(page, 'multiple')).value.map((entry) => entry.local),
            [[2025, 1, 15, 0]]
        );
        await input.press('Escape');
        await popup.waitFor({ state: 'hidden' });
        await page.waitForFunction(() => document.getElementById('multiple-value') === document.activeElement);
        assert.equal(await input.inputValue(), '2025-01-15');
    } finally {
        await tz.send('Emulation.setTimezoneOverride', { timezoneId: '' });
        await tz.detach();
    }
    return 'Multiple Calendar toggles dates individually, preserves local date across UTC year boundary, and Escape closes with focus restored';
}
async function calendarKeyboardGrid(page, observed) {
    const chooser = page.locator('#multiple .p-datepicker-trigger');
    const popup = panel(page);
    const input = field(page, 'multiple');
    await page.bringToFront();
    await chooser.focus();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await chooser.evaluate((node) => document.activeElement === node), true, 'Chooser must actually own focus before Enter');
    await page.evaluate(() => {
        window.calendarFocusEvents = [];
        for (const name of ['focusin', 'focusout']) {
            document.addEventListener(name, (event) => {
                if (name === 'focusin' && event.target.matches('.p-datepicker td span')) {
                    window.lastCalendarFocus = event.target;
                }
                window.calendarFocusEvents.push([
                    name,
                    event.target.tagName,
                    event.target.className,
                    event.target.getAttribute('tabindex'),
                    event.relatedTarget?.tagName,
                    event.target.isConnected,
                    event.target.closest('td')?.getAttribute('aria-label')
                ]);
            });
        }
    });
    await page.keyboard.press('Enter');
    await popup.waitFor();
    const gridFocused = () => document.querySelector('.p-datepicker table')?.contains(document.activeElement) ?? false;
    try {
        await page.waitForFunction(gridFocused, undefined, { timeout: 1000 });
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    } finally {
        observed.calendarKeyboardGrid = await popup.evaluate((node) => {
            const active = document.activeElement;
            const first = node.querySelector('td span');
            const tabbable = node.querySelectorAll('td span[tabindex="0"]');
            return {
                active: active.tagName,
                activeClass: active.className,
                inGrid: node.querySelector('table')?.contains(active) ?? false,
                activeInPopup: node.contains(active),
                firstDisplay: first && getComputedStyle(first).display,
                dayCount: node.querySelectorAll('td span[data-p-disabled="false"]').length,
                tabbableDays: tabbable.length,
                scope: node.getAttribute('data-mantle-theme-scope'),
                portaled: !document.getElementById('app').contains(node),
                geometry: [node.getBoundingClientRect().toJSON(), innerWidth, innerHeight, scrollY],
                focusEvents: window.calendarFocusEvents,
                documentFocused: document.hasFocus(),
                originalFocusedDayConnected: window.lastCalendarFocus?.isConnected,
                originalFocusedDayStillTabbable: window.lastCalendarFocus === tabbable[0],
                paint: (() => {
                    const style = getComputedStyle(node);
                    const dayStyle = first && getComputedStyle(first);
                    return {
                        color: style.color,
                        background: style.backgroundColor,
                        visibility: style.visibility,
                        display: style.display,
                        dayWidth: dayStyle?.width,
                        dayHeight: dayStyle?.height,
                        dayPadding: dayStyle?.padding,
                        tableDisplay: getComputedStyle(node.querySelector('table')).display
                    };
                })()
            };
        });
    }
    assert.equal(observed.calendarKeyboardGrid.inGrid, true, 'Date grid must retain focus after paint');
    const activeDate = () => page.evaluate(() => Number(document.activeElement.closest('td')?.getAttribute('data-p-day')));
    const before = await activeDate();
    await page.keyboard.press('ArrowRight');
    assert.equal(await activeDate(), before + 1);
    await page.keyboard.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    assert.equal(await input.evaluate((node) => document.activeElement === node), true);
    return 'Keyboard Enter on the Calendar chooser moves focus into the date grid, ArrowRight navigates, Escape returns focus to the text field';
}
async function calendarDensity(page, observed) {
    const startingViewport = page.viewportSize();
    const input = field(page, 'multiple');
    const popup = panel(page);
    observed.calendarDensity = {};
    try {
        for (const width of [1280, 390]) {
            await page.setViewportSize({ width, height: 720 });
            await input.press('ArrowDown');
            await popup.waitFor();
            observed.calendarDensity[width] = await popup.evaluate((node) => {
                const panel = node.getBoundingClientRect();
                const cell = node.querySelector('td:not(.p-datepicker-other-month)');
                const day = cell.querySelector('span').getBoundingClientRect();
                return {
                    panel: [panel.width, panel.height],
                    day: [day.width, day.height],
                    tablePadding: [getComputedStyle(node.querySelector('th')).padding, getComputedStyle(cell).padding]
                };
            });
            await input.press('Escape');
            await popup.waitFor({ state: 'hidden' });
        }
    } finally {
        await page.setViewportSize(startingViewport);
    }
    assert.ok(observed.calendarDensity[390].panel[0] <= 390, 'Calendar panel must fit narrow viewport');
    return 'Calendar desktop and narrow grid both render and narrow popup fits; exact padding and dimensions measured separately';
}
async function touchCalendar(page) {
    const popup = panel(page);
    const mask = page.locator('.p-datepicker-mask');
    await field(page, 'month').click();
    await popup.waitFor();
    assert.equal(await mask.count(), 0);
    assert.equal(await popup.evaluate((node) => getComputedStyle(node).position), 'absolute');
    await field(page, 'month').press('Escape');
    await popup.waitFor({ state: 'hidden' });
    const touch = await page.context().newCDPSession(page);
    const tap = async (x, y) => {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    try {
        const input = await field(page, 'touch').boundingBox();
        await tap(input.x + input.width / 2, input.y + input.height / 2);
        await popup.waitFor();
        await mask.waitFor();
        assert.equal(await popup.evaluate((node) => getComputedStyle(node).position), 'fixed');
        const viewport = page.viewportSize();
        const box = await popup.boundingBox();
        assert.ok(Math.abs(box.x + box.width / 2 - viewport.width / 2) < 3, 'Touch panel centers horizontally');
        await tap(2, viewport.height - 2);
        await popup.waitFor({ state: 'hidden' });
        await mask.waitFor({ state: 'hidden' });
    } finally {
        await touch.send('Emulation.setTouchEmulationEnabled', { enabled: false });
        await touch.detach();
    }
    return 'Touch Calendar uses a centered fixed panel and real modal backdrop dismissal, unlike desktop absolute positioning';
}
async function numberCurrency(page) {
    const input = field(page, 'number');
    const format = (value) => Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
    assert.equal(await input.inputValue(), format(1234.5));
    await copyAndPaste(page, input, '1.975,75 €');
    await page.locator('#outside').click();
    await waitValue(page, 'number', 1975.75);
    assert.equal(await input.inputValue(), format(1975.75));
    const { commits } = await read(page, 'number');
    assert.ok(commits.some((entry) => entry.value === 1975.75));
    return 'Controlled InputNumber formats de-DE EUR with decimal comma/grouping and commits a native localized paste as a number';
}
async function numberSpinner(page, observed) {
    const input = field(page, 'number');
    await page.locator('#number .p-inputnumber-button-up').click();
    await waitValue(page, 'number', 1234.75);
    await page.locator('#number .p-inputnumber-button-down').press('Space');
    await waitValue(page, 'number', 1234.5);
    await input.press('ArrowDown');
    await waitValue(page, 'number', 1234.25);
    observed.spinner = await read(page, 'number');
    assert.deepEqual(observed.spinner.changes, [1234.75, 1234.5, 1234.25]);
    return 'InputNumber spinner commits configured fractional step for real pointer, focused button Space, and input ArrowDown';
}
async function maskOptional(page) {
    const input = field(page, 'mask');
    await input.click();
    await page.waitForFunction(() => document.getElementById('mask-value').value === '**-***');
    await input.pressSequentially('AB12');
    await page.locator('#outside').click();
    await waitValue(page, 'mask', 'AB12');
    assert.equal(await input.inputValue(), 'AB-12');
    await page.locator('#replace-mask').click();
    await waitValue(page, 'mask', 'XY789');
    assert.equal(await input.inputValue(), 'XY-789');
    return 'Controlled InputMask custom slot, optional trailing digit, unmasked onChange, and remasking of an external unmasked value';
}
async function maskPaste(page, observed) {
    const input = field(page, 'mask');
    await copyAndPaste(page, input, 'CD-345');
    await page.locator('#outside').click();
    observed.maskPaste = { ...(await read(page, 'mask')), input: await input.inputValue() };
    assert.equal(observed.maskPaste.value, 'CD345');
    assert.equal(observed.maskPaste.input, 'CD-345');
    return 'Native paste into InputMask retains optional tail and returns unmasked model while displaying the mask';
}
async function otpPaste(page) {
    const section = page.locator('#otp');
    const inputs = section.locator('input');
    const chars = () => inputs.evaluateAll((nodes) => nodes.map((node) => node.value));
    await copyAndPaste(page, inputs.first(), '1234');
    await waitValue(page, 'otp', '1234');
    assert.deepEqual(await chars(), ['1', '2', '3', '4']);
    await copyAndPaste(page, inputs.first(), 'x234');
    assert.deepEqual(await chars(), ['1', '2', '3', '4']);
    assert.deepEqual((await read(page, 'otp')).events, ['1234']);
    return 'Native InputOtp paste distributes valid digits and rejects non-numeric content';
}
async function otpOverflow(page, observed) {
    const inputs = page.locator('#otp input');
    const chars = () => inputs.evaluateAll((nodes) => nodes.map((node) => node.value));
    await copyAndPaste(page, inputs.first(), '876543');
    await page.locator('#outside').click();
    observed.otpOverflow = { ...(await read(page, 'otp')), chars: await chars() };
    assert.deepEqual(observed.otpOverflow.chars, ['8', '7', '6', '5']);
    assert.equal(observed.otpOverflow.value, '8765', 'Model cannot exceed requested number of visible OTP cells');
    return 'Oversized native InputOtp paste caps model and display to length';
}
async function otpReadOnly(page) {
    const inputs = page.locator('#otp-locked input');
    assert.equal(await inputs.count(), 4);
    assert.deepEqual(await inputs.evaluateAll((nodes) => nodes.map((node) => node.readOnly)), [true, true, true, true]);
    await inputs.nth(1).press('9');
    await inputs.nth(1).press('Backspace');
    await copyAndPaste(page, inputs.first(), '1357');
    await page.locator('#outside').click();
    assert.deepEqual(await inputs.evaluateAll((nodes) => nodes.map((node) => node.value)), ['2', '4', '6', '8']);
    assert.deepEqual(await read(page, 'otp-locked'), { value: '2468', events: [] });
    return 'InputOtp readOnly applies to all native inputs and blocks ordinary keyboard, Backspace and clipboard edits';
}

async function verify(page, url, mode, scheme) {
    const checks = [];
    const failed = [];
    const observed = {};
    const journeys = [calendarKeyboardGrid, monthCalendar, yearCalendar, multipleCalendar, calendarDensity, touchCalendar, numberCurrency, numberSpinner, maskOptional, maskPaste, otpPaste, otpOverflow, otpReadOnly];
    const only = process.env.MANTLE_TEST_ADVANCED_DATE_INPUT_ONLY;
    assert.ok(!only || journeys.some((test) => test.name === only));
    for (const journey of journeys.filter((test) => !only || test.name === only)) {
        const errors = [];
        const listener = (error) => errors.push(error.message);
        page.on('pageerror', listener);
        try {
            await page.goto(url);
            await field(page, 'month').waitFor();
            const label = await journey(page, observed);
            assert.deepEqual(errors, []);
            checks.push(label);
        } catch (error) {
            failed.push({ case: journey.name, error: error.message, pageErrors: errors });
        } finally {
            page.off('pageerror', listener);
        }
    }
    return { mode, scheme, checks, failed, observed };
}

const result = await runPackedAuraBrowser({ fixture, verify, name: 'date-and-input-advanced' });
const reportKnownFinding = process.env.MANTLE_TEST_ADVANCED_DATE_INPUT_FINDINGS === 'report';
const failures = result.flatMap((row) =>
    row.failed.filter((failure) => {
        const overflow = row.observed.otpOverflow;
        const inherited = failure.case === 'otpOverflow' && !failure.pageErrors.length && overflow?.value === '87654' && JSON.stringify(overflow.events) === '["87654"]' && JSON.stringify(overflow.chars) === '["8","7","6","5"]';
        const grid = row.observed.calendarKeyboardGrid;
        const calendarFocusLost =
            failure.case === 'calendarKeyboardGrid' && !failure.pageErrors.length && grid?.active === 'BODY' && !grid.inGrid && grid.portaled && grid.documentFocused && grid.tabbableDays === 1 && grid.originalFocusedDayConnected === false;
        return !reportKnownFinding || (!inherited && !calendarFocusLost);
    })
);
assert.equal(failures.length, 0, failures.length + ' advanced date/input checks failed (see session evidence)');
