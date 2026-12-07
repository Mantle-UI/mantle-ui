/* Calendar editable time fields in real mouse, keyboard and model flows. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {addLocale,MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
import {Card} from '@mantle-ui/react/card';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.scene{margin:12px}.sample{margin:16px 0}.sample h2{margin-bottom:8px;font-size:16px}';document.head.append(styles);
addLocale('es',{});
const date=(hh,mm,ss,ms)=>new Date(2026,11,7,hh,mm,ss,ms);
const parts=(value)=>value&&[value.getFullYear(),value.getMonth()+1,value.getDate(),value.getHours(),value.getMinutes(),value.getSeconds(),value.getMilliseconds()];
window.changed={};window.picked={};window.formSubmits=0;
function Sample({name,initial,config}){
 const [value,setValue]=useState(initial);
 return h('section',{id:name,className:'sample'},h('h2',null,name),h(Calendar,{value,
  onChange:event=>{(window.changed[name] ||= []).push(parts(event.value));setValue(event.value)},
  onSelect:event=>{(window.picked[name] ||= []).push(parts(event.value))},...config}));
}
function Scene(){return h(Card,{id:'canvas',title:'Editable Calendar time fields',className:'scene'},
 h('form',{onSubmit:event=>{event.preventDefault();window.formSubmits++}},
  h(Sample,{name:'popup',initial:date(9,17,28,345),config:{showTime:true,showSeconds:true,showMillisec:true,stepHour:2,stepMinute:5,stepSecond:4,stepMillisec:10,readOnlyInput:true,showButtonBar:true}}),
  h('button',{id:'outside',type:'button',style:{position:'fixed',top:10,right:10}},'Outside'),
  h(Sample,{name:'time-only-popup',initial:date(8,31,12,208),config:{timeOnly:true,showSeconds:true,showMillisec:true}}),
  h(Sample,{name:'twelve',initial:date(21,8,7,9),config:{inline:true,timeOnly:true,hourFormat:'12',showSeconds:true}}),
  h(Sample,{name:'millis-alone',initial:date(8,2,13,22),config:{inline:true,timeOnly:true,showMillisec:true}}),
  h(Sample,{name:'cross-hour',initial:date(13,55,17,125),config:{timeOnly:true,minDate:date(13,45,0,0),maxDate:date(14,15,0,0)}}),
  h(Sample,{name:'limits',initial:date(9,17,18,150),config:{inline:true,timeOnly:true,showSeconds:true,showMillisec:true,minDate:date(9,15,10,110),maxDate:date(10,20,30,330)}}),
  h(Sample,{name:'hidden-precision-limit',initial:date(9,35,13,22),config:{inline:true,timeOnly:true,minDate:date(9,20,40,55)}}),
  h(Sample,{name:'disabled',initial:date(9,17,18,150),config:{inline:true,timeOnly:true,hourFormat:'12',showSeconds:true,showMillisec:true,disabled:true}}),
  h(Sample,{name:'locale',initial:date(9,17,18,150),config:{inline:true,timeOnly:true,showSeconds:true,showMillisec:true,locale:'es',
    pt:{minuteInput:{'aria-label':'Custom minute label'},second:{'data-original-second-wrapper':'retained'}}}})
 ));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const observations = {};
    const errors = [];
    const equal = (key, actual, expected) => {
        observations[key] = actual;
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ key, actual, expected });
        }
    };
    const capture = async (target, label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';
        await target.screenshot({ path: join(directory, name) });
        images.push(name);
    };
    const drain = (key) =>
        page.evaluate(
            (key) => ({
                changed: (window.changed[key] || []).splice(0),
                picked: (window.picked[key] || []).splice(0)
            }),
            key
        );
    const checkEvent = async (label, id, expected) => {
        const actual = await drain(id);
        const wanted = expected ? [[2026, 12, 7, ...expected]] : [];
        equal(label, actual, { changed: wanted, picked: wanted });
    };
    const mainInput = page.locator('#popup input');
    const section = (id) => page.locator('#' + id + ' .p-timepicker');
    const field = (parent, unit) => parent.locator('.p-' + unit + '-picker input');
    const commit = async (input, value) => {
        await input.fill(value);
        await input.press('Enter');
        await frames(page);
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await mainInput.waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await mainInput.click();
    const popup = page.locator('.p-datepicker:not(.p-datepicker-inline):visible').last();

    await popup.waitFor();
    const time = popup.locator('.p-timepicker');
    const hour = field(time, 'hour');
    const minute = field(time, 'minute');
    const second = time.locator('.p-second-picker span').filter({ hasText: /^\d+$/ });
    const millisecond = time.locator('.p-millisecond-picker span').filter({ hasText: /^\d+$/ });
    const editable = await time.locator('input').count();

    if (process.env.MANTLE_TEST_CALENDAR_EDITABLE_TIME_OBSERVE === '1' && editable === 0) {
        return { observations: { editable }, findings: [{ key: 'time-fields-are-not-editable', actual: editable, expected: 2 }], images };
    }

    equal('only-hours-and-minutes-are-editable', editable, 2);
    equal('main-readOnlyInput-retains-its-scope', (await mainInput.getAttribute('readonly')) !== null, true);
    equal('numeric-keyboard-not-native-time-control', await time.locator('input').evaluateAll((nodes) => nodes.map((i) => [i.type, i.inputMode, i.readOnly])), Array(2).fill(['text', 'numeric', false]));
    equal('actual-off-step-minute-not-visually-rounded', await minute.inputValue(), '17');
    equal(
        'time-inputs-have-form-control-size',
        await time.locator('input').evaluateAll((nodes) =>
            nodes.every((input) => {
                const box = input.getBoundingClientRect();
                const fontSize = parseFloat(getComputedStyle(input).fontSize);

                return box.width >= fontSize * 3.9 && box.height >= fontSize * 2.45;
            })
        ),
        true
    );
    equal(
        'idle-time-inputs-have-visible-theme-aware-boundaries',
        await time.locator('input').evaluateAll((nodes) =>
            nodes.every((input) => {
                const cs = getComputedStyle(input);
                return parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle === 'solid' && cs.borderTopColor !== 'transparent' && !/\/ 0\)$|, 0\)$/.test(cs.borderTopColor) && parseFloat(cs.paddingInlineStart) > 0;
            })
        ),
        true
    );
    await hour.fill('1');
    await checkEvent('first-intermediate-digit-does-not-change-model', 'popup', null);
    await hour.press('2');
    await frames(page);
    await checkEvent('two-digit-draft-does-not-commit-early', 'popup', null);
    await hour.press('Enter');
    await frames(page);
    await checkEvent('enter-commits-exact-hour-with-all-precision', 'popup', [12, 17, 28, 345]);
    equal('enter-keeps-input-focused', await hour.evaluate((e) => document.activeElement === e), true);
    equal('enter-does-not-submit-form', await page.evaluate(() => window.formSubmits), 0);
    await hour.press('Tab');
    await frames(page);
    await checkEvent('blur-after-enter-no-duplicate-event', 'popup', null);

    await minute.fill('23');
    await minute.press('Tab');
    await frames(page);
    await checkEvent('tab-commits-exact-off-step-minute', 'popup', [12, 23, 28, 345]);
    equal('exact-off-step-minute-visible-after-commit', await minute.inputValue(), '23');
    equal('seconds-still-pad-and-display-without-input', await second.textContent(), '28');
    equal('milliseconds-still-pad-and-display-without-input', await millisecond.textContent(), '345');
    await time.locator('.p-second-picker button').first().click();
    await checkEvent('seconds-arrow-still-uses-step-four', 'popup', [12, 23, 32, 345]);
    await time.locator('.p-millisecond-picker button').first().press('Space');
    await frames(page);
    await checkEvent('millisecond-arrow-still-uses-step-ten', 'popup', [12, 23, 32, 355]);
    await capture(popup, 'popup-all-precision');

    await commit(minute, '99');
    await checkEvent('invalid-minute-does-not-commit', 'popup', null);
    equal('invalid-minute-restores-last-value', await minute.inputValue(), '23');
    await commit(minute, '');
    await checkEvent('empty-input-is-not-zero-or-null', 'popup', null);
    equal('empty-input-restores-last-value', await minute.inputValue(), '23');

    await minute.fill('38');
    await minute.press('Escape');
    equal('first-escape-reverts-draft-and-keeps-overlay', await popup.isVisible(), true);
    equal('first-escape-restores-last-minute', await minute.inputValue(), '23');
    await checkEvent('escape-does-not-emit-model-change', 'popup', null);
    await commit(minute, '35');
    await checkEvent('prepare-exact-minute-for-stepped-arrow', 'popup', [12, 35, 32, 355]);
    await time.getByRole('button', { name: 'Next Hour' }).click();
    await checkEvent('mouse-hour-arrow-still-uses-step-two', 'popup', [14, 35, 32, 355]);
    await time.getByRole('button', { name: 'Next Minute' }).press('Space');
    await frames(page);
    await checkEvent('keyboard-space-minute-arrow-still-uses-step-five', 'popup', [14, 40, 32, 355]);

    await minute.fill('44');
    await page.locator('#outside').click();
    await popup.waitFor({ state: 'hidden' });
    await checkEvent('mouse-outside-blur-commits-once', 'popup', [14, 44, 32, 355]);
    await mainInput.click();
    await popup.waitFor();
    equal('popup-reopen-reflects-last-committed-minute', await minute.inputValue(), '44');
    await minute.focus();
    await minute.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    equal('clean-escape-returns-focus-to-date-input', await mainInput.evaluate((e) => document.activeElement === e), true);

    const onlyMain = page.locator('#time-only-popup input');
    await onlyMain.click();
    await popup.waitFor();
    await commit(hour, '18');
    await checkEvent('time-only-popup-enter-commits-without-closing', 'time-only-popup', [18, 31, 12, 208]);
    equal('time-only-popup-survives-hour-enter', await popup.isVisible(), true);
    equal('time-only-popup-keeps-time-field-focus', await hour.evaluate((e) => document.activeElement === e), true);
    await minute.fill('07');
    await minute.press('Tab');
    await frames(page);
    await checkEvent('time-only-popup-can-edit-next-field-sequentially', 'time-only-popup', [18, 7, 12, 208]);
    equal('time-only-popup-shows-edited-minute', await minute.inputValue(), '07');
    await minute.focus();
    await minute.press('Escape');
    await popup.waitFor({ state: 'hidden' });

    const twelve = section('twelve');
    const hour12 = field(twelve, 'hour');
    equal('12-hour-format-displays-local-time', await hour12.inputValue(), '09');
    await commit(hour12, '12');
    await checkEvent('12-pm-commit-means-noon-not-midnight', 'twelve', [12, 8, 7, 9]);
    await twelve.locator('.p-ampm-picker button').first().click();
    await checkEvent('existing-ampm-toggle-still-preserves-precise-time', 'twelve', [0, 8, 7, 9]);
    await commit(hour12, '7');
    await checkEvent('12-hour-edit-keeps-current-am-period', 'twelve', [7, 8, 7, 9]);
    await commit(hour12, '0');
    await checkEvent('zero-is-not-a-valid-12-hour-number', 'twelve', null);
    equal('no-millisecond-input-when-not-enabled', await field(twelve, 'millisecond').count(), 0);
    await capture(twelve, 'inline-twelve-hour');

    const millisAlone = section('millis-alone');
    equal('millisecond-flag-does-not-enable-second-field', await field(millisAlone, 'second').count(), 0);
    await millisAlone.locator('.p-millisecond-picker button').first().click();
    await checkEvent('millisecond-arrow-preserves-hidden-second', 'millis-alone', [8, 2, 13, 23]);

    const crossMain = page.locator('#cross-hour input');
    await crossMain.click();
    const crossPicker = page.locator('[id="' + (await crossMain.getAttribute('aria-controls')) + '"]');
    const crossHour = field(crossPicker, 'hour');
    const crossMinute = field(crossPicker, 'minute');

    await crossHour.fill('14');
    await crossHour.press('Tab');
    await frames(page);
    equal('bounded-cross-hour-keeps-hour-draft-while-in-picker', await crossHour.inputValue(), '14');
    await checkEvent('bounded-cross-hour-does-not-emit-invalid-intermediate', 'cross-hour', null);
    await commit(crossMinute, '02');
    await checkEvent('bounded-cross-hour-commits-valid-combined-value-once', 'cross-hour', [14, 2, 17, 125]);

    await crossMinute.fill('55');
    await commit(crossHour, '13');
    await checkEvent('bounded-cross-hour-combines-minute-first-too', 'cross-hour', [13, 55, 17, 125]);

    await crossHour.fill('14');
    await crossMinute.focus();
    await crossMinute.press('Escape');
    const crossOpen = await crossMain.getAttribute('aria-expanded');
    equal('bounded-cross-hour-first-escape-keeps-popup-open', crossOpen, 'true');
    if (crossOpen !== 'true') {
        await crossPicker.waitFor({ state: 'hidden' });
        await crossMain.click();
    }
    equal('bounded-cross-hour-first-escape-discards-unresolved-draft', await crossHour.inputValue(), '13');
    await checkEvent('bounded-cross-hour-escape-emits-nothing', 'cross-hour', null);

    await crossHour.fill('14');
    await crossMinute.focus();
    await page.locator('#outside').click();
    await frames(page);
    equal('bounded-cross-hour-outside-click-closes-popup', await crossMain.getAttribute('aria-expanded'), 'false');
    await checkEvent('bounded-cross-hour-outside-click-emits-nothing', 'cross-hour', null);
    await crossPicker.waitFor({ state: 'hidden' });
    await crossMain.click();
    equal('bounded-cross-hour-reopen-restores-committed-value', await crossHour.inputValue(), '13');
    await page.locator('#outside').click();

    const limits = section('limits');
    await commit(field(limits, 'hour'), '08');
    await checkEvent('same-date-minimum-time-rejects-earlier-hour', 'limits', null);
    await commit(field(limits, 'hour'), '10');
    await checkEvent('same-date-maximum-hour-with-valid-other-units', 'limits', [10, 17, 18, 150]);
    await commit(field(limits, 'minute'), '20');
    await checkEvent('same-date-boundary-minute-accepts-valid-seconds', 'limits', [10, 20, 18, 150]);
    await commit(field(section('hidden-precision-limit'), 'minute'), '20');
    await checkEvent('hidden-precision-adjusts-just-to-visible-boundary', 'hidden-precision-limit', [9, 20, 40, 55]);

    const disabled = section('disabled').locator('button,input');
    equal('disabled-inline-native-fields-and-buttons-are-disabled', await disabled.evaluateAll((nodes) => nodes.length === 12 && nodes.every((node) => node.disabled)), true);
    const locale = section('locale');
    equal('localized-labels-and-custom-pt-override', await locale.locator('input').evaluateAll((inputs) => inputs.map((input) => input.getAttribute('aria-label'))), ['horas', 'Custom minute label']);
    equal('legacy-second-span-pt-retained', await locale.locator('[data-original-second-wrapper=retained]').textContent(), '18');
    await page.setViewportSize({ width: 390, height: 790 });
    await frames(page);
    const narrow = await locale.evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        const fields = [...node.querySelectorAll('input')].map((input) => input.getBoundingClientRect());

        return { within: fields.every((rect) => rect.width >= 12 && rect.left >= bounds.left && rect.right <= bounds.right), sameRow: new Set(fields.map((rect) => Math.round(rect.top))).size === 1 };
    });
    equal('390px-time-inputs-fit-without-wrapping', narrow, { within: true, sameRow: true });
    await capture(locale, 'narrow-localized-precision');
    equal('no-browser-errors', errors, []);
    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'calendar-editable-time', pageOptions: { viewport: { width: 1020, height: 850 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
if (findings.length && process.env.MANTLE_TEST_CALENDAR_EDITABLE_TIME_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
