/* Native pointer and accessibility regression for the packaged Knob. */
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
import {Card} from '@mantle-ui/react/card';
import {Knob} from '@mantle-ui/react/knob';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:16px system-ui}.screen{margin:20px;max-width:740px}.row{display:flex;align-items:flex-start;gap:22px}.dial{min-width:132px}.sample{margin:16px 0}.row h2{font-size:16px}.controls{display:flex;align-items:center;gap:14px}';document.head.append(styles);
function App(){
 const [value,setValue]=useState(19);
 const [events,setEvents]=useState([]);
 const [blocked,setBlocked]=useState(0);
 const remember=({value:next})=>{setEvents(old=>[...old,next]);setValue(next)};
 const veto=()=>setBlocked(old=>old+1);
 const button=(id,label)=>h('button',{id,type:'button'},label);
 const dial=(title,props)=>h('section',{className:'dial'},h('h2',null,title),h(Knob,props));
 return h(Card,{className:'screen',id:'screen',title:'Knob bounds and focus'},
   h('div',{className:'row'},
   dial('Min 5, max 30; step 7',{ariaLabel:'Stepped knob',size:120,min:5,max:30,value,step:7,valueTemplate:'{value}%',onChange:remember})),
   h('div',{className:'sample'},h('output',{id:'events'},JSON.stringify(events)),h('output',{id:'blocked'},blocked)),
   h('div',{className:'controls'},button('before','Before the read-only knob'),
   dial('Read-only',{ariaLabel:'Readonly knob',size:104,min:5,max:30,value:12,readOnly:true,onChange:veto}),
   dial('Disabled',{ariaLabel:'Disabled knob',size:104,min:5,max:30,value:12,disabled:true,onChange:veto}),
   button('after','After the disabled knob')));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

async function point(knob, angle) {
    const box = await knob.boundingBox();

    assert.ok(box);
    const radians = (angle * Math.PI) / 180;

    return [box.x + box.width * (0.5 + 0.39 * Math.cos(radians)), box.y + box.height * (0.5 - 0.39 * Math.sin(radians))];
}

const value = async (control) => Number(await control.getAttribute('aria-valuenow'));
const emitted = async (page) => JSON.parse(await page.locator('#events').textContent());
const focused = (page) => page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id);

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const findings = [];
    const errors = [];

    const capture = async (state) => {
        const name = [theme, mode, scheme, state].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        screenshots.push(name);
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const main = page.getByRole('slider', { name: 'Stepped knob' });
    const readOnly = page.getByRole('slider', { name: 'Readonly knob' });
    const disabled = page.getByRole('slider', { name: 'Disabled knob' });

    await main.waitFor();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('screen')).backgroundColor !== 'rgba(0, 0, 0, 0)');
    const surface = await page.locator('#screen').evaluate((element) => {
        const color = getComputedStyle(element).backgroundColor;

        document.body.style.backgroundColor = color;

        return color;
    });

    assert.equal(await main.getAttribute('aria-valuemin'), '5');
    assert.equal(await main.getAttribute('aria-valuemax'), '30');
    assert.equal(await value(main), 19);

    for (const [angle, expected] of [
        [180, 12],
        [0, 26],
        [-122, 5]
    ]) {
        await page.mouse.click(...(await point(main, angle)));
        assert.equal(await value(main), expected, 'Pointer still snaps to the same legal min/inside steps.');
    }

    const beforeGap = await emitted(page);

    await page.mouse.click(...(await point(main, -90)));
    assert.deepEqual(await emitted(page), beforeGap, 'Bottom dead-zone input should not emit.');
    await capture('off-step-minimum');

    await page.mouse.click(...(await point(main, -58)));
    const maxClick = await value(main);

    if (maxClick !== 30) {
        findings.push({ kind: 'pointer-click-escapes-max', expected: 30, value: maxClick });
    }

    await capture('off-step-maximum-click');

    await main.press('Home');
    assert.equal(await value(main), 5);
    await page.mouse.move(...(await point(main, -122)));
    await page.mouse.down();
    await page.mouse.move(...(await point(main, -58)), { steps: 10 });
    await page.mouse.up();
    const maxDrag = await value(main);
    const samples = await emitted(page);
    const outside = samples.filter((entry) => entry < 5 || entry > 30);

    if (maxDrag !== 30 || outside.length) {
        findings.push({ kind: 'pointer-drag-escapes-max', expected: 30, value: maxDrag, outside });
    }

    assert.equal(await main.locator('text').textContent(), maxDrag + '%');
    await capture('off-step-maximum-drag');

    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'Readonly knob', 'The existing read-only Tab stop remains discoverable.');
    assert.equal(await readOnly.getAttribute('aria-readonly'), 'true');
    await page.keyboard.press('ArrowRight');
    await page.mouse.click(...(await point(readOnly, 90)));
    assert.equal(await value(readOnly), 12, 'Read-only still prevents pointer and keyboard changes.');
    await readOnly.focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(page), 'after', 'Tab skips disabled Knob.');
    assert.equal(await disabled.getAttribute('tabindex'), '-1');
    const disabledState = await disabled.getAttribute('aria-disabled');

    if (disabledState !== 'true') {
        findings.push({ kind: 'disabled-aria-state-absent', expected: 'true', actual: disabledState });
    }

    await disabled.press('ArrowRight');
    await page.mouse.click(...(await point(disabled, 90)));
    assert.equal(await value(disabled), 12);
    assert.equal(await page.locator('#blocked').textContent(), '0');
    await capture('readonly-retains-tab-disabled-skips');
    assert.deepEqual(errors, []);

    return { screenshots, findings, examples: { maxClick, maxDrag, samples, disabledState, surface } };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'knob-pointer-bounds-disabled', pageOptions: { viewport: { width: 820, height: 680 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots.length, 0), findings }) + '\n');

if (process.env.MANTLE_TEST_KNOB_BOUNDS_OBSERVE !== '1') {
    assert.deepEqual(findings, []);
}
