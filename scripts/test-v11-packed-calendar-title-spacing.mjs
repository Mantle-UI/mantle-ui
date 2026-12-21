/* Real Calendar month/year separation across header formats and theme modes. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {addLocale,MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
import {Card} from '@mantle-ui/react/card';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.scene{margin:12px}.example{margin:14px 0}.example h2{margin:0 0 8px;font-size:17px}.compact{max-width:740px}.bare-title{font:15px system-ui}.bare-title button{font:inherit;margin:0;padding:0;border:0}';document.head.append(styles);
addLocale('es',{showMonthAfterYear:true,monthNames:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']});
const value=new Date(2026,11,15,12);
const range=[value,new Date(2027,0,2,12)];
const example=(name,heading,props,dir)=>h('section',{id:name,className:'example',dir},h('h2',null,heading),h(Calendar,{value,readOnlyInput:true,...props}));
function Scene(){return h(Card,{id:'canvas',title:'Calendar date headings',className:'scene'},
 example('inline','Regular inline',{inline:true}),
 example('popup','Ordinary popup',{showIcon:true}),
 example('year-first','Year-first locale popup',{locale:'es',showIcon:true}),
 example('rtl','RTL year-first locale',{locale:'es',inline:true},'rtl'),
 example('range','Range: December to January',{value:range,inline:true,numberOfMonths:2,selectionMode:'range'}),
 example('selectors','Both stock navigator selects',{inline:true,locale:'es',monthNavigator:true,yearNavigator:true,yearRange:'2024:2028'}),
 example('mixed','Month button with year select',{inline:true,yearNavigator:true,yearRange:'2024:2028'}),
 example('custom','Custom text navigator and year button',{inline:true,monthNavigator:true,monthNavigatorTemplate:()=>h('span',null,'Custom month')}),
 example('flex','Pass Through flex month and year',{inline:true,pt:{title:{style:{display:'inline-flex',alignItems:'center'}}}}),
 example('month-only','Month picker shows year only',{inline:true,view:'month'}),
 example('year-only','Year picker shows decade only',{inline:true,view:'year'}),
 example('bare','Unstyled month and year text',{inline:true,unstyled:true,pt:{title:{id:'bare-title',className:'bare-title'}}}),
 example('time-only','Time-only does not render a date title',{inline:true,timeOnly:true})
);}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const read = (titles) =>
    titles.evaluateAll((elements) =>
        elements.map((title) => {
            const children = [...title.children];
            const rects = children.map((item) => item.getBoundingClientRect());
            const space = [...title.childNodes]
                .filter((node) => node.nodeType === Node.TEXT_NODE)
                .map((node) => node.textContent)
                .join('');
            const values = children.map((item) => (item.tagName === 'SELECT' ? item.selectedOptions[0]?.textContent : item.textContent));
            return {
                gap: rects.length === 2 ? Math.max(rects[0].left - rects[1].right, rects[1].left - rects[0].right) : null,
                text: title.textContent,
                display: getComputedStyle(title).display,
                sameLine: rects.length !== 2 || Math.abs(rects[0].top + rects[0].height / 2 - rects[1].top - rects[1].height / 2) <= Math.max(rects[0].height, rects[1].height) / 2,
                separator: space,
                values,
                tags: children.map((item) => item.tagName),
                labels: children.map((item) => item.getAttribute('aria-label'))
            };
        })
    );

async function verify(page, url, mode, scheme, theme) {
    const observations = {};
    const findings = [];
    const images = [];
    const errors = [];
    const check = (key, actual, predicate) => {
        observations[key] = actual;
        if (!predicate(actual)) {
            findings.push({ key, actual });
        }
    };
    const exact = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const section = (id) => page.locator('#' + id);
    const capture = async (target, label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';
        await target.screenshot({ path: join(directory, name) });
        images.push(name);
    };
    const title = (id) => section(id).locator('.p-datepicker-title');
    const verifyPair = (id, values, expected, tags) => {
        check(id + '-correct-order', values, (actual) =>
            exact(
                actual.map((entry) => entry.values),
                expected
            )
        );
        check(id + '-semantic-space-and-visual-gap', values, (actual) => actual.length === expected.length && actual.every((entry) => entry.separator === ' ' && entry.gap >= 2 && entry.sameLine));
        if (tags) {
            check(id + '-controls-untouched', values, (actual) =>
                exact(
                    actual.map((entry) => entry.tags),
                    tags
                )
            );
        }
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await title('inline').waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await frames(page);
    const inline = await read(title('inline'));
    verifyPair('inline', inline, [['December', '2026']], [['BUTTON', 'BUTTON']]);
    check('ordinary-inline-accessible-labels-and-text', inline, (actual) => actual[0].text === 'December 2026' && actual[0].labels.every(Boolean));
    await capture(section('inline'), 'inline');

    for (const [id, expected] of [
        ['popup', [['December', '2026']]],
        ['year-first', [['2026', 'diciembre']]]
    ]) {
        await section(id).locator('input').click();
        const popup = page.locator('.p-datepicker:not(.p-datepicker-inline):visible').last();
        await popup.waitFor();
        await frames(page);
        verifyPair(id, await read(popup.locator('.p-datepicker-title')), expected, [['BUTTON', 'BUTTON']]);
        await capture(popup, id);
        await page.keyboard.press('Escape');
        await popup.waitFor({ state: 'hidden' });
    }

    verifyPair('rtl', await read(title('rtl')), [['2026', 'diciembre']], [['BUTTON', 'BUTTON']]);
    verifyPair(
        'range',
        await read(title('range')),
        [
            ['December', '2026'],
            ['January', '2027']
        ],
        [
            ['BUTTON', 'BUTTON'],
            ['BUTTON', 'BUTTON']
        ]
    );
    await capture(section('range'), 'range-across-year');
    verifyPair('selectors', await read(title('selectors')), [['2026', 'diciembre']], [['SELECT', 'SELECT']]);
    await capture(section('selectors'), 'navigator-selects');
    verifyPair('mixed', await read(title('mixed')), [['December', '2026']], [['BUTTON', 'SELECT']]);
    verifyPair('custom', await read(title('custom')), [['Custom month', '2026']], [['SPAN', 'BUTTON']]);
    const flex = await read(title('flex'));
    verifyPair('flex-title', flex, [['December', '2026']], [['BUTTON', 'BUTTON']]);
    check('flex-title-uses-flex-layout', flex, (actual) => ['flex', 'inline-flex'].includes(actual[0].display));
    verifyPair('unstyled', await read(page.locator('#bare-title')), [['December', '2026']], [['BUTTON', 'BUTTON']]);

    await page.setViewportSize({ width: 390, height: 780 });
    await section('year-first').locator('input').click();
    const narrow = page.locator('.p-datepicker:not(.p-datepicker-inline):visible').last();

    await narrow.waitFor();
    await frames(page);
    verifyPair('narrow-year-first', await read(narrow.locator('.p-datepicker-title')), [['2026', 'diciembre']], [['BUTTON', 'BUTTON']]);
    await capture(narrow, 'narrow-localized-popup');
    await page.keyboard.press('Escape');
    await narrow.waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 1020, height: 930 });

    const month = await read(title('month-only'));
    check('month-picker-no-redundant-space', month, (actual) => actual.length === 1 && exact(actual[0].values, ['2026']) && actual[0].separator === '');
    const decade = await read(title('year-only'));
    check('year-picker-no-redundant-space', decade, (actual) => actual.length === 1 && actual[0].values.length === 1 && /202[0-9]\s*-\s*202[0-9]/.test(actual[0].values[0]) && actual[0].separator === '');
    check('time-only-has-no-date-heading', await title('time-only').count(), (actual) => actual === 0);
    check('no-browser-errors', errors, (actual) => actual.length === 0);
    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'calendar-title-spacing', pageOptions: { viewport: { width: 1020, height: 930 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
if (findings.length && process.env.MANTLE_TEST_CALENDAR_TITLE_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
