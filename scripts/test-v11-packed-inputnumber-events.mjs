/* Browser events distinguish raw editing, validated commits, and controlled rerenders. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {InputNumber} from '@mantle-ui/react/inputnumber';
import {MantleProvider} from '@mantle-ui/react/api';
IMPORT_PRESET
const log=[];
window.numberEvents=log;
function Fixture(){
  const [value,setValue]=useState(12);
  const [locale,setLocale]=useState('en-US');
  const notify=(type,event)=>log.push([type,event.value,event.originalEvent?.type ?? null]);
  return h('main',null,
    h(InputNumber,{inputId:'amount',value,locale,showButtons:true,min:0,max:10000,
      onChange:event=>notify('change',event),
      onValueChange:event=>{notify('value',event);setValue(event.value);}}),
    h('output',null,String(value)),
    h('button',{id:'external',onClick:()=>setValue(2345)},'Set externally'),
    h('button',{id:'locale',onClick:()=>setLocale('de-DE')},'German format'),
    h('button',{id:'clamp',onClick:()=>setValue(20000)},'Clamp externally'),
    h('button',{id:'after'},'Another element'));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const field = page.getByRole('spinbutton');
    const after = page.locator('#after');
    const events = () => page.evaluate(() => window.numberEvents.splice(0));
    await field.click();
    await field.press('ControlOrMeta+a');
    await page.keyboard.type('37');
    const raw = await events();
    await after.click();
    const blur = await events();
    assert.equal(await field.inputValue(), '37');
    await field.press('ArrowUp');
    const arrows = await events();
    assert.equal(await field.inputValue(), '38');
    await page.locator('#external').click();
    assert.equal(await field.inputValue(), '2,345');
    const programmatic = await events();
    await page.locator('#locale').click();
    assert.equal(await field.inputValue(), '2.345');
    const reformatted = await events();
    await page.locator('#clamp').click();
    assert.equal(await field.inputValue(), '10.000');
    const clamped = await events();
    await field.press('ControlOrMeta+a');
    await field.press('Backspace');
    await after.click();
    assert.equal(await field.inputValue(), '');
    const cleared = await events();
    assert.deepEqual(errors, []);
    const observation = { raw, blur, arrows, programmatic, reformatted, clamped, cleared };
    if (process.env.MANTLE_TEST_INPUTNUMBER_OBSERVE !== '1') {
        assert.deepEqual(
            raw.map((entry) => entry.slice(0, 2)),
            [
                ['change', 3],
                ['change', 37]
            ]
        );
        assert.ok(raw.every((entry) => entry[2]));
        assert.deepEqual(blur, [['value', 37, 'blur']]);
        assert.deepEqual(arrows, [
            ['change', 38, 'keydown'],
            ['value', 38, 'keydown']
        ]);
        assert.deepEqual(programmatic, []);
        assert.deepEqual(reformatted, []);
        assert.deepEqual(
            clamped.filter((entry) => entry[0] === 'value'),
            [['value', 10000, null]]
        );
        assert.deepEqual(
            cleared.map((entry) => entry.slice(0, 2)),
            [
                ['change', null],
                ['value', null]
            ]
        );
        assert.ok(cleared.every((entry) => entry[2]));
    }
    return { mode, scheme, observation };
}
await runPackedAuraBrowser({ fixture, verify, name: 'inputnumber-controlled-events' });
