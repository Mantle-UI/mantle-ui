/* Real pointer, state and paint coverage for packed Slider and Knob. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Slider} from '@mantle-ui/react/slider';
import {Knob} from '@mantle-ui/react/knob';
import {Card} from '@mantle-ui/react/card';
IMPORT_PRESET
const css=document.createElement('style');css.textContent='body{margin:0;font:16px system-ui;background:var(--mantle-surface-ground,#f4f4f5);color:var(--mantle-text-color,#202020)}.fixture{padding:24px;width:840px;background:var(--mantle-overlay-background,#f4f4f5);color:var(--mantle-overlay-color,var(--mantle-text-color,#202020))}.fixture h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.box{padding:16px;border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px}.box h2{margin:0 0 18px;font-size:17px}.bar{margin:25px 16px}.reading{display:block;font-variant-numeric:tabular-nums}.row{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:12px}.dial{min-width:120px}.vertical{margin:16px 27px}.flow{display:flex;gap:40px}.gap{min-height:180px}';document.head.append(css);
const selectedTheme=[PRESET,][0]; const instanceTokens={range:{color:'#345678',hoverColor:'#456789'},value:{color:'#123456',hoverColor:'#234567'},text:{color:'#56789a'}}; const fixedPaint={'--mantle-knob-range-color':'#345678','--mantle-knob-range-hover-color':'#456789','--mantle-knob-value-color':'#123456','--mantle-knob-value-hover-color':'#234567','--mantle-knob-text-color':'#56789a'}; const localPaint=selectedTheme?{dt:instanceTokens}:{style:fixedPaint};
function App(){
 const [single,S]=useState(35),[range,R]=useState([30,70]),[vertical,V]=useState(10),[knob,K]=useState(30),[offStep,O]=useState(19);
 const [events,E]=useState({}),[blocked,B]=useState(0);
 const record=(key,event)=>E(old=>({...old,[key]:[...(old[key]||[]),event.value]}));
 const block=()=>B(old=>old+1);
 const box=(title,...children)=>h('section',{className:'box'},h('h2',null,title),...children);
 const reading=(id,value)=>h('output',{className:'reading',id},JSON.stringify(value));
 const slider=(id,props)=>h(Slider,{id,...props});
 const dial=(title,props)=>h('section',{className:'dial'},h('span',null,title),h(Knob,props));
 return h('main',{className:'fixture'},h('h1',null,'Slider and Knob states'),
 h('div',{className:'grid'},
 box('Horizontal sliders',slider('single',{className:'bar',style:{width:320},'aria-label':'Single slider',min:20,max:80,step:5,value:single,onChange:({value})=>S(value),onSlideEnd:event=>record('single',event)}),
 reading('single-out',single),slider('range',{className:'bar',style:{width:320},min:20,max:80,value:range,step:5,range:true,pt:{handle:({context})=>({'aria-label':context?.index===1?'Upper handle':'Range handle'})},onChange:({value})=>R(value),onSlideEnd:event=>record('range',event)}),
 reading('range-out',range),h('button',{id:'disabled-before'},'Before disabled slider'),
 slider('disabled-slider',{className:'bar',style:{width:320},'aria-label':'Disabled slider',disabled:true,min:20,max:80,value:40,onChange:block,onSlideEnd:block}),h('button',{id:'disabled-after'},'After disabled slider')),
 box('Vertical slider',h('div',{className:'flow gap'},slider('vertical',{className:'vertical',style:{height:160},'aria-label':'Vertical slider',orientation:'vertical',min:-20,max:40,step:5,value:vertical,onChange:({value})=>V(value),onSlideEnd:event=>record('vertical',event)}),reading('vertical-out',vertical)))),
 box('Knob variants',h('div',{className:'row'},
 dial('Custom template',{id:'dial',size:120,ariaLabel:'Capacity',min:10,max:50,value:knob,step:5,valueTemplate:'{value}%',strokeWidth:9,valueColor:'#9b31f5',rangeColor:'#a5adbf',textColor:'#8d25db',onChange:({value})=>K(value)}),
 dial('Off-step maximum',{id:'off-step',size:120,ariaLabel:'Off step',min:5,max:30,value:offStep,step:7,onChange:({value})=>O(value)}),
 dial('Readonly',{id:'readonly-knob',size:104,ariaLabel:'Readonly knob',min:10,max:50,value:25,readOnly:true,onChange:block}),
 dial('Disabled',{id:'disabled-knob',size:104,ariaLabel:'Disabled knob',min:10,max:50,value:25,disabled:true,onChange:block}),
 dial('Value hidden',{id:'hidden-knob',size:90,ariaLabel:'Hidden caption',min:10,max:50,value:25,showValue:false}))),
 box('Knob scoped colors',h('div',{className:'row'},dial('Instance tokens',{value:50,size:95,ariaLabel:'Instance tokens',...localPaint}),dial('Mixed explicit and tokens',{value:50,size:95,ariaLabel:'Mixed explicit and tokens',...localPaint,valueColor:'#9b31f5'}),dial('Pass-through paint',{value:50,size:95,ariaLabel:'Pass-through paint',...localPaint,pt:{range:{stroke:'#9838a4'}}}))),
 h('div',{className:'row'},reading('pointer-events',events),reading('blocked-events',blocked)));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:selectedTheme,cssTransition:false,ripple:false}},h(Card,{id:'theme-surface-probe','aria-hidden':true,style:{visibility:'hidden',position:'absolute',width:0,height:0,overflow:'hidden'}}),h(App)));
`;

const read = async (page, id) => JSON.parse(await page.locator('#' + id).textContent());
const waitValue = (page, id, result) => page.waitForFunction(({ id, result }) => document.getElementById(id).textContent === JSON.stringify(result), { id, result });
const geometry = (locator) =>
    locator.evaluate((element) => {
        const parent = element.closest('.p-slider') || element;
        const handle = element.getBoundingClientRect();
        const track = parent.getBoundingClientRect();
        const style = getComputedStyle(element);

        return {
            xPercent: ((handle.x + handle.width / 2 - track.x) / track.width) * 100,
            yPercent: ((track.bottom - handle.y - handle.height / 2) / track.height) * 100,
            color: style.backgroundColor,
            border: style.borderColor,
            width: handle.width,
            height: handle.height
        };
    });

async function point(locator, ratio, vertical = false) {
    const box = await locator.boundingBox();

    assert.ok(box);

    return vertical ? [box.x + box.width / 2, box.y + box.height * (1 - ratio)] : [box.x + box.width * ratio, box.y + box.height / 2];
}

async function dialPoint(locator, angle) {
    const box = await locator.boundingBox();

    assert.ok(box);
    const radians = (angle * Math.PI) / 180;

    return [box.x + box.width * (0.5 + 0.39 * Math.cos(radians)), box.y + box.height * (0.5 - 0.39 * Math.sin(radians))];
}

async function drag(page, from, to) {
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(...to, { steps: 6 });
    await page.mouse.up();
}

const numeric = async (locator) => Number(await locator.getAttribute('aria-valuenow'));
const issue = (name, expected, actual) => ({ name, expected, actual });

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const findings = [];
    const details = {};
    const errors = [];

    const photograph = async (state) => {
        const file = [theme, mode, scheme, state].join('-') + '.png';

        await page.screenshot({ path: join(directory, file) });
        screenshots.push(file);
    };

    const aria = async (locator, expected, state) => {
        const value = await numeric(locator);

        if (value !== expected) {
            findings.push(issue(state + ' Slider aria-valuenow', expected, value));
        }

        return value;
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const single = page.locator('#single [role=slider]');
    const range = page.locator('#range [role=slider]');
    const vertical = page.locator('#vertical [role=slider]');
    const disabled = page.locator('#disabled-slider [role=slider]');
    const knob = page.getByRole('slider', { name: 'Capacity' });
    const irregular = page.getByRole('slider', { name: 'Off step' });
    const readOnly = page.getByRole('slider', { name: 'Readonly knob' });
    const disabledDial = page.getByRole('slider', { name: 'Disabled knob' });

    await single.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('theme-surface-probe')).backgroundColor !== 'rgba(0, 0, 0, 0)');
    details.surface = await page.locator('#theme-surface-probe').evaluate((surface) => {
        const { backgroundColor, color } = getComputedStyle(surface);
        const canvas = document.querySelector('.fixture');

        canvas.style.backgroundColor = backgroundColor;
        canvas.style.color = color;
        document.body.style.backgroundColor = backgroundColor;

        return backgroundColor;
    });
    assert.equal(await range.count(), 2);

    details.singleInitial = await geometry(single);
    details.verticalInitial = await geometry(vertical);
    await aria(single, 35, 'initial horizontal');
    await aria(range.nth(0), 30, 'initial lower range thumb');
    await aria(range.nth(1), 70, 'initial upper range thumb');
    await aria(vertical, 10, 'initial vertical');
    assert.equal(await vertical.getAttribute('aria-orientation'), 'vertical');
    assert.equal(await vertical.getAttribute('aria-valuemin'), '-20');
    assert.equal(await vertical.getAttribute('aria-valuemax'), '40');
    assert.ok(Math.abs(details.singleInitial.xPercent - 25) < 1);
    assert.ok(Math.abs(details.verticalInitial.yPercent - 50) < 1);
    assert.equal(await knob.locator('text').textContent(), '30%');
    const custom = await knob.locator('path').evaluateAll((paths) => paths.map((path) => ({ stroke: getComputedStyle(path).stroke, width: path.getAttribute('stroke-width') })));

    assert.deepEqual(
        custom.map(({ width }) => width),
        ['9', '9']
    );
    const expectedPaint = ['rgb(165, 173, 191)', 'rgb(155, 49, 245)', 'rgb(141, 37, 219)'];
    const knobPaint = [...custom.map(({ stroke }) => stroke), await knob.locator('text').evaluate((text) => getComputedStyle(text).fill)];

    if (JSON.stringify(knobPaint) !== JSON.stringify(expectedPaint)) {
        findings.push(issue('Knob custom SVG range/value/text colors are ignored', expectedPaint, knobPaint));
    }

    assert.equal(await page.getByRole('slider', { name: 'Hidden caption' }).locator('text').count(), 0);
    await photograph('initial-thumbs-vertical-custom-knob');

    const paints = async (control) =>
        control.evaluate((element) => {
            const paths = [...element.querySelectorAll('path')];

            return [...paths.map((path) => getComputedStyle(path).stroke), getComputedStyle(element.querySelector('text')).fill];
        });

    const checkPaint = async (control, expected, state) => {
        const actual = await paints(control);

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push(issue('Knob ' + state, expected, actual));
        }
    };

    const tokens = page.getByRole('slider', { name: 'Instance tokens' });
    const mixed = page.getByRole('slider', { name: 'Mixed explicit and tokens' });
    const passThrough = page.getByRole('slider', { name: 'Pass-through paint' });
    const tokenRest = ['rgb(52, 86, 120)', 'rgb(18, 52, 86)', 'rgb(86, 120, 154)'];
    const tokenHover = ['rgb(69, 103, 137)', 'rgb(35, 69, 103)', 'rgb(86, 120, 154)'];

    await page.mouse.move(930, 800);
    await checkPaint(tokens, tokenRest, 'instance token colors at rest');
    await checkPaint(mixed, [tokenRest[0], expectedPaint[1], tokenRest[2]], 'explicit value color with scoped remaining tokens');
    await checkPaint(passThrough, ['rgb(152, 56, 164)', tokenRest[1], tokenRest[2]], 'pass-through attribute with other scoped tokens');
    await tokens.hover();
    await checkPaint(tokens, tokenHover, 'instance token colors on hover');
    await mixed.hover();
    await checkPaint(mixed, [tokenHover[0], expectedPaint[1], tokenHover[2]], 'explicit value persists on tokenized hover');
    await passThrough.hover();
    await checkPaint(passThrough, ['rgb(152, 56, 164)', tokenHover[1], tokenHover[2]], 'pass-through stroke persists on tokenized hover');
    await knob.hover();
    await checkPaint(knob, expectedPaint, 'all explicit colors persist on hover');
    await photograph('knob-instance-tokens-explicit-and-pt');

    if (process.env.MANTLE_TEST_SLIDER_KNOB_PAINT_SWEEP === '1') {
        return { screenshots, findings, details };
    }

    await page.locator('#disabled-before').focus();
    await page.keyboard.press('Tab');
    const tabTarget = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id);

    if (tabTarget !== 'disabled-after') {
        findings.push(issue('Disabled Slider receives real Tab', 'disabled-after', tabTarget));
    }

    for (const [locator, name] of [
        [disabled, 'Slider'],
        [disabledDial, 'Knob']
    ]) {
        if ((await locator.getAttribute('aria-disabled')) !== 'true') {
            findings.push({ ...issue(name + ' disabled state not reflected on slider role', 'true', null), inherited: name === 'Knob' });
        }

        await locator.press('ArrowRight');
    }

    assert.equal(await read(page, 'blocked-events'), 0);
    assert.equal(await readOnly.getAttribute('aria-readonly'), 'true');
    await readOnly.press('ArrowRight');
    await page.mouse.click(...(await dialPoint(readOnly, 90)));
    await page.mouse.click(...(await dialPoint(disabledDial, 90)));
    assert.equal(await numeric(readOnly), 25);
    assert.equal(await numeric(disabledDial), 25);
    assert.equal(await read(page, 'blocked-events'), 0);
    await photograph('blocked-controls-and-keyboard-focus');

    const singleBar = page.locator('#single');

    await page.mouse.click(...(await point(singleBar, 0.75)));
    await waitValue(page, 'single-out', 65);
    await aria(single, 65, 'after track click');
    const from = await point(single, 0.5);
    const at = await point(singleBar, 0);

    await drag(page, from, [at[0] - 12, at[1]]);
    await waitValue(page, 'single-out', 20);
    assert.deepEqual((await read(page, 'pointer-events')).single, [65, 20]);
    await aria(single, 20, 'after dragging outside lower edge');

    const rangeBar = page.locator('#range');

    await drag(page, await point(range.nth(0), 0.5), await point(rangeBar, 0.5));
    await waitValue(page, 'range-out', [50, 70]);
    await drag(page, await point(range.nth(1), 0.5), await point(rangeBar, 0.75));
    await waitValue(page, 'range-out', [50, 65]);
    assert.deepEqual((await read(page, 'pointer-events')).range, [
        [50, 70],
        [50, 65]
    ]);
    await aria(range.nth(0), 50, 'lower thumb after independent drag');
    await aria(range.nth(1), 65, 'upper thumb after independent drag');
    const lower = await geometry(range.nth(0));
    const upper = await geometry(range.nth(1));

    assert.ok(Math.abs(lower.xPercent - 50) < 1 && Math.abs(upper.xPercent - 75) < 1);
    await photograph('both-range-pointer-positions');

    const verticalBar = page.locator('#vertical');

    await page.mouse.click(...(await point(verticalBar, 0.75, true)));
    await waitValue(page, 'vertical-out', 25);
    await vertical.press('ArrowUp');
    await waitValue(page, 'vertical-out', 30);
    await aria(vertical, 30, 'vertical after pointer and ArrowUp');
    await vertical.press('Home');
    await waitValue(page, 'vertical-out', -20);
    await vertical.press('End');
    await waitValue(page, 'vertical-out', 40);
    await aria(vertical, 40, 'vertical after End');
    assert.deepEqual((await read(page, 'pointer-events')).vertical, [25]);
    await photograph('vertical-keyboard-maximum');

    await page.mouse.click(...(await dialPoint(knob, 180)));
    assert.equal(await numeric(knob), 20);
    await photograph('knob-after-absolute-click');
    await drag(page, await dialPoint(knob, 180), await dialPoint(knob, 0));
    assert.equal(await numeric(knob), 40);
    assert.equal(await knob.locator('text').textContent(), '40%');
    await page.mouse.click(...(await dialPoint(knob, -90)));
    assert.equal(await numeric(knob), 40, 'The bottom dead zone leaves the value unchanged.');
    await knob.press('Home');
    assert.equal(await numeric(knob), 10);
    await knob.press('End');
    assert.equal(await numeric(knob), 50);
    assert.equal(await knob.locator('text').textContent(), '50%');

    await page.mouse.click(...(await dialPoint(irregular, -58)));
    details.offStepPointerMaximum = await numeric(irregular);

    if (details.offStepPointerMaximum > 30 || details.offStepPointerMaximum < 5) {
        findings.push({ ...issue('Knob pointer snap violated the configured 5–30 range', '5 through 30', details.offStepPointerMaximum), inherited: true });
    }

    await irregular.press('End');
    assert.equal(await numeric(irregular), 30);
    await photograph('knob-pointer-and-keyboard-endpoints');
    assert.deepEqual(errors, []);

    return { screenshots, findings, details };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'slider-knob-pointer', pageOptions: { viewport: { width: 950, height: 810 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots.length, 0), findings }) + '\n');

if (process.env.MANTLE_TEST_SLIDER_KNOB_OBSERVE !== '1') {
    const enforced = process.env.MANTLE_TEST_SLIDER_KNOB_OBSERVE === 'knob' ? findings.filter(({ name }) => !name.startsWith('Knob ')) : findings.filter(({ inherited }) => !inherited);

    assert.deepEqual(enforced, []);
}
