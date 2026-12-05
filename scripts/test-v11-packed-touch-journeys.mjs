// Trusted browser-emulated touch at constrained widths (not a physical phone/IME test).
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Calendar } from '@mantle-ui/react/calendar';
import { Button } from '@mantle-ui/react/button';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { Dialog } from '@mantle-ui/react/dialog';
import { Dropdown } from '@mantle-ui/react/dropdown';
import { MultiSelect } from '@mantle-ui/react/multiselect';
IMPORT_PRESET
const options=[{label:'Allowed A',value:'a'},{label:'Blocked',value:'b',disabled:true},{label:'Allowed C',value:'c'}];
const valueOf=date=>date==null?null:[date.getFullYear(),date.getMonth()+1,date.getDate()];
const fixedDate={viewDate:new Date(2026,0,15),minDate:new Date(2026,0,10),maxDate:new Date(2026,0,25),dateFormat:'yy-mm-dd'};

function Fixture() {
    const [day,setDay]=useState(null), [selectedDate,setSelectedDate]=useState(null), [dialog,setDialog]=useState(false);
    const [single,setSingle]=useState(null), [multiple,setMultiple]=useState([]), [checked,setChecked]=useState(false);
    const [alsoChecked,setAlsoChecked]=useState(false), [events,setEvents]=useState([]);
    const track=value=>setEvents(items=>[...items,value]);
    const id=location.hash.slice(1);
    const control={
        'inline':h('section',{id:'inline'},h(Calendar,{...fixedDate,inline:true,value:day,onChange:event=>{setDay(event.value);track('inline')}})),
        'calendar-popup':h('section',null,
            h(Button,{id:'popup-trigger',label:'Open touch dialog',onClick:()=>setDialog(true)}),
            h(Dialog,{id:'popup-dialog',header:'Touch dialog',visible:dialog,modal:true,blockScroll:true,onHide:()=>{setDialog(false);track('dialog close')}},
                h(Calendar,{...fixedDate,touchUI:true,readOnlyInput:true,showIcon:true,inputId:'touch-date',value:selectedDate,
                    onChange:event=>{setSelectedDate(event.value);track('popup date')}}))),
        'selectors':h('section',null,
            h(Dropdown,{id:'single',inputId:'single-input',placeholder:'Pick one',options,value:single,optionDisabled:'disabled',
                onChange:event=>{setSingle(event.value);track('single '+event.value)}}),
            h(MultiSelect,{id:'multi',inputId:'multi-input',placeholder:'Pick many',options,value:multiple,optionDisabled:'disabled',
                onChange:event=>{setMultiple(event.value);track('multi '+event.value.join(','))}})),
        'form':h('section',null,
            h(Button,{id:'tap-button',label:'Save touch',onClick:()=>track('button')}),
            h(Button,{id:'tap-disabled',label:'Disabled touch',disabled:true,onClick:()=>track('disabled button')}),
            h(Button,{id:'tap-loading',label:'Busy touch',loading:true,onClick:()=>track('loading button')}),
            h('div',null,
                h(Checkbox,{inputId:'tap-check',checked,onChange:event=>{setChecked(event.checked);track('checkbox')}}),
                h('label',{htmlFor:'tap-check'},'Check with label')),
            h('div',null,
                h(Checkbox,{inputId:'tap-disabled-check',checked:alsoChecked,disabled:true,onChange:event=>{setAlsoChecked(event.checked);track('disabled checkbox')}}),
                h('label',{htmlFor:'tap-disabled-check'},'Blocked check')))
    }[id];
    return h('main',{style:{margin:'10px'}},
        control,h('button',{id:'outside',style:{position:'fixed',bottom:10,right:10}},'Outside'),
        h('output',{id:'result'},JSON.stringify({day:valueOf(day),selectedDate:valueOf(selectedDate),single,multiple,checked,alsoChecked,events})));
}
window.mantleTouchEvents=[];
document.addEventListener('touchstart',event=>{
    window.mantleTouchEvents.push({ trusted:event.isTrusted, touches:event.touches.length, modality:event.type });
},true);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

const result = async (page) => JSON.parse(await page.locator('#result').textContent());
const waitResult = (page, key, expected) => page.waitForFunction(([key, expected]) => JSON.stringify(JSON.parse(document.querySelector('#result').textContent)[key]) === JSON.stringify(expected), [key, expected]);
const bodyLock = (page, locked) => page.waitForFunction((wanted) => document.body.classList.contains('p-overflow-hidden') === wanted, locked);
const exactDay = (calendar, day) => calendar.locator('.p-datepicker-calendar td:not(.p-datepicker-other-month) > span').filter({ hasText: new RegExp('^' + day + '$') });
const visibleBounds = (locator) =>
    locator.evaluate((element) => {
        const { x, y, width, height, right, bottom } = element.getBoundingClientRect();
        return { x, y, width, height, right, bottom, viewportWidth: innerWidth, viewportHeight: innerHeight };
    });
async function assertViewport(locator) {
    const rect = await visibleBounds(locator);

    assert.ok(rect.width > 0 && rect.height > 0 && rect.x >= -1 && rect.right <= rect.viewportWidth + 1, JSON.stringify(rect));
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
}

const journey = {
    async inline(page) {
        const calendar = page.locator('#inline .p-datepicker');
        await calendar.waitFor();
        const bounds = await assertViewport(calendar);
        const blocked = exactDay(calendar, 9);
        await blocked.tap({ force: true });
        assert.equal((await result(page)).day, null);
        const picked = exactDay(calendar, 15);
        await picked.tap();
        await waitResult(page, 'day', [2026, 1, 15]);
        assert.equal(await picked.locator('xpath=ancestor::td').getAttribute('aria-selected'), 'true');
        assert.deepEqual((await result(page)).events, ['inline']);
        const paint = await picked.evaluate((day) => {
            const panel = day.closest('.p-datepicker');
            const calendar = panel.closest('.p-calendar');
            const grid = panel.querySelector('table');
            const list = [calendar, panel, grid, day.parentElement, day];
            return list.map((element) => {
                const style = getComputedStyle(element);
                return {
                    owner: element.closest('[data-mantle-theme-scope]')?.getAttribute('data-mantle-theme-scope') ?? null,
                    part: element.getAttribute('data-pc-section'),
                    width: style.width,
                    display: style.display,
                    position: style.position,
                    minWidth: style.minWidth,
                    maxWidth: style.maxWidth,
                    containment: style.contain,
                    flexBasis: style.flexBasis,
                    padding: style.padding,
                    scrollWidth: element.scrollWidth,
                    clientWidth: element.clientWidth,
                    background: style.backgroundColor,
                    color: style.color,
                    daySize: style.getPropertyValue('--mantle-calendar-day-size').trim()
                };
            });
        });
        const reflow =
            process.env.MANTLE_TEST_INLINE_CALENDAR_LAYOUT_DIAGNOSTIC === '1'
                ? await calendar.evaluate((panel) => {
                      const parent = panel.closest('.p-calendar');
                      const groups = panel.querySelector('.p-datepicker-group-container');
                      const grid = panel.querySelector('table');
                      const width = () => ({
                          parent: parent.getBoundingClientRect().width,
                          panel: panel.getBoundingClientRect().width,
                          table: grid.getBoundingClientRect().width,
                          contentOverflow: panel.scrollWidth - panel.clientWidth
                      });
                      const css = {
                          'max-content': [
                              [panel, 'width', 'max-content'],
                              [panel, 'maxWidth', '100%']
                          ],
                          'drop-inline-minimum': [[panel, 'minWidth', '0px']],
                          'inflexible-panel': [[panel, 'flex', '0 0 auto']],
                          'no-intrinsic-table-percentage': [[grid, 'width', 'auto']],
                          'groups-minimum': [[groups, 'minWidth', 'max-content']],
                          'combined-table-auto': [
                              [panel, 'width', 'max-content'],
                              [panel, 'maxWidth', '100%'],
                              [grid, 'width', 'auto']
                          ],
                          'grid-intrinsic': [
                              [grid, 'width', 'max-content'],
                              [grid, 'minWidth', '100%']
                          ],
                          'grid-min-intrinsic': [[grid, 'minWidth', 'max-content']],
                          'host-block-intrinsic': [[parent, 'display', 'inline-block']],
                          'host-fit-content': [[parent, 'width', 'fit-content']],
                          'panel-fit-content': [[panel, 'width', 'fit-content']],
                          'no-cyclic-percent': [
                              [panel, 'minWidth', '0px'],
                              [grid, 'width', 'auto'],
                              [panel, 'width', 'max-content']
                          ]
                      };
                      const original = { ...width(), panelStyle: panel.getAttribute('style'), hostStyle: parent.getAttribute('style'), gridStyle: grid.getAttribute('style') };
                      const cases = {};
                      for (const [name, declarations] of Object.entries(css)) {
                          const before = declarations.map(([element, key]) => element.style[key]);
                          declarations.forEach(([element, key, value]) => {
                              element.style[key] = value;
                          });
                          cases[name] = width();
                          declarations.forEach(([element, key], index) => {
                              element.style[key] = before[index];
                          });
                      }
                      const matchingRules = [];
                      const scan = (rules, source) => {
                          for (const rule of rules) {
                              if (rule.selectorText && panel.matches(rule.selectorText) && [...rule.style].some((property) => /(?:^|-)width$|inline-size/.test(property))) {
                                  matchingRules.push({ source, selector: rule.selectorText, css: rule.style.cssText });
                              }
                              if (rule.styleSheet?.cssRules) scan(rule.styleSheet.cssRules, source + ' @import');
                              if (rule.cssRules) scan(rule.cssRules, source + ' @' + (rule.name || rule.conditionText));
                          }
                      };
                      for (const sheet of document.styleSheets) {
                          scan(sheet.cssRules, sheet.href || sheet.ownerNode?.getAttribute('data-mantle-style-id') || sheet.ownerNode?.outerHTML.slice(0, 100));
                      }
                      return { original, cases, matchingRules };
                  })
                : undefined;
        const layouts = await calendar.evaluate((panel) => {
            const parent = panel.closest('#inline');
            const calendarRoot = panel.closest('.p-calendar');
            const grid = panel.querySelector('table');
            const measure = () => ({
                available: parent.clientWidth,
                root: calendarRoot.getBoundingClientRect().width,
                panel: panel.getBoundingClientRect().width,
                dayGrid: grid.getBoundingClientRect().width,
                contentOverflow: panel.scrollWidth - panel.clientWidth,
                scrollEnd: panel.scrollLeft
            });
            const natural = measure();
            parent.style.width = Math.max(100, Math.floor(natural.dayGrid * 0.62)) + 'px';
            panel.scrollLeft = panel.scrollWidth;
            const narrow = measure();
            panel.scrollLeft = 0;
            parent.style.width = '';
            parent.classList.add('p-fluid');
            const fluid = measure();
            parent.classList.remove('p-fluid');
            panel.style.width = '220px';
            const authored = measure();
            panel.style.width = '';
            return { natural, narrow, fluid, authored };
        });
        if (process.env.MANTLE_TEST_EXPECT_INLINE_CLIP !== '1') {
            assert.ok(layouts.natural.dayGrid > 0 && layouts.natural.panel <= layouts.natural.available + 1, JSON.stringify(layouts));
            if (layouts.natural.dayGrid + 2 * parseFloat(paint[1].padding) + 2 <= layouts.natural.available) {
                assert.ok(layouts.natural.contentOverflow <= 1, 'Default width clips a grid that fits: ' + JSON.stringify(layouts));
            }
            assert.ok(layouts.narrow.panel <= layouts.narrow.available + 1 && layouts.narrow.contentOverflow > 0 && layouts.narrow.scrollEnd > 0, 'Narrow host keeps horizontally scrollable days: ' + JSON.stringify(layouts));
            assert.ok(Math.abs(layouts.fluid.panel - layouts.fluid.available) <= 1, 'Fluid width remains authored by the container: ' + JSON.stringify(layouts));
            assert.ok(Math.abs(layouts.authored.panel - 220) <= 1, 'Inline panelStyle width can still override the default: ' + JSON.stringify(layouts));
        }
        return { ...bounds, paint, reflow, layouts };
    },
    async 'calendar-popup'(page) {
        await page.locator('#popup-trigger').tap();
        const dialog = page.locator('#popup-dialog');
        await dialog.waitFor();
        await bodyLock(page, true);
        const trigger = dialog.locator('.p-datepicker-trigger');
        const calendar = page.locator('.p-datepicker-touch-ui');
        await trigger.tap();
        await calendar.waitFor();
        const bounds = await assertViewport(calendar);
        const mask = page.locator('.p-datepicker-mask');
        await mask.waitFor({ state: 'attached' });
        // The Calendar mask is intentionally below the calendar; a real pointer on its corner closes only the Calendar.
        await page.touchscreen.tap(4, 4);
        await calendar.waitFor({ state: 'hidden' });
        assert.ok(await dialog.isVisible());
        await bodyLock(page, true);
        await trigger.tap();
        await calendar.waitFor();
        await exactDay(calendar, 16).tap();
        await waitResult(page, 'selectedDate', [2026, 1, 16]);
        await calendar.waitFor({ state: 'hidden' });
        assert.equal(await page.locator('#touch-date').inputValue(), '2026-01-16');
        assert.ok(await dialog.isVisible());
        await bodyLock(page, true);
        await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
        await dialog.waitFor({ state: 'hidden' });
        await bodyLock(page, false);
        assert.deepEqual((await result(page)).events, ['popup date', 'dialog close']);
        return bounds;
    },
    async selectors(page) {
        const dropdown = page.locator('#single');
        const multi = page.locator('#multi');
        const list = page.getByRole('listbox');
        await dropdown.tap();
        await list.waitFor();
        const bounds = await assertViewport(list);
        const blocked = list.getByRole('option', { name: 'Blocked' });
        await blocked.tap({ force: true });
        assert.equal((await result(page)).single, null);
        await list.getByRole('option', { name: 'Allowed A' }).tap();
        await waitResult(page, 'single', 'a');
        await list.waitFor({ state: 'hidden' });
        await multi.tap();
        await list.waitFor();
        await assertViewport(list);
        await list.getByRole('option', { name: 'Blocked' }).tap({ force: true });
        assert.deepEqual((await result(page)).multiple, []);
        await list.getByRole('option', { name: 'Allowed C' }).tap();
        await waitResult(page, 'multiple', ['c']);
        await page.locator('#outside').tap();
        await list.waitFor({ state: 'hidden' });
        assert.deepEqual((await result(page)).events, ['single a', 'multi c']);
        return bounds;
    },
    async form(page) {
        await page.locator('#tap-button').tap();
        await page.locator('#tap-disabled').tap({ force: true });
        await page.locator('#tap-loading').tap({ force: true });
        await page.locator('label[for="tap-check"]').tap();
        await page.locator('label[for="tap-disabled-check"]').tap({ force: true });
        await waitResult(page, 'checked', true);
        assert.equal((await result(page)).alsoChecked, false);
        assert.deepEqual((await result(page)).events, ['button', 'checkbox']);
        return assertViewport(page.locator('#tap-button'));
    }
};

const width = Number(process.env.MANTLE_TEST_TOUCH_WIDTH || 390);
assert.ok(Number.isInteger(width) && width >= 320 && width <= 1024);
const reports = await runPackedAuraBrowser({
    name: 'touch-journeys',
    fixture,
    pageOptions: { hasTouch: true, viewport: { width, height: 780 }, deviceScaleFactor: 1 },
    async verify(page, url, mode, scheme) {
        const errors = [];
        const observations = [];
        page.on('pageerror', (error) => errors.push(error.message));
        for (const [name, run] of Object.entries(journey)) {
            await page.goto('about:blank');
            await page.goto(url + '#' + name);
            await page.locator('#result').waitFor();
            try {
                const dimensions = await run(page);
                const touches = await page.evaluate(() => window.mantleTouchEvents);
                assert.ok(touches.length >= 2 && touches.every((event) => event.trusted && event.touches === 1), 'Use real browser-dispatched touch events.');
                observations.push({ name, passed: true, dimensions, touches: touches.length });
            } catch (error) {
                observations.push({ name, passed: false, error: error.message });
            }
        }
        return { mode, scheme, width, errors, observations };
    }
});
assert.ok(
    reports.every((row) => !row.errors.length && row.observations.every((caseResult) => caseResult.passed)),
    'Touch journeys failed. Inspect the JSON by browser, viewport, theme, mode and journey.'
);
