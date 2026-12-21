// Real browser form submit/reset/maxlength/textarea sizing, plus Chromium-native composition if enabled.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Button } from '@mantle-ui/react/button';
import { Checkbox } from '@mantle-ui/react/checkbox';
import { InputSwitch } from '@mantle-ui/react/inputswitch';
import { InputText } from '@mantle-ui/react/inputtext';
import { InputTextarea } from '@mantle-ui/react/inputtextarea';
IMPORT_PRESET
function App() {
    const [checked,setChecked]=useState(false),[switchOn,setSwitchOn]=useState(false),[text,setText]=useState('');
    const [summaries,setSummaries]=useState([]),[log,setLog]=useState([]),[resets,setResets]=useState(0);
    const [notes,setNotes]=useState('');
    const [nativeChecked,setNativeChecked]=useState(false);
    const useLog=(tag,value)=>setLog(items=>[...items,[tag,value]]);
    const onSubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.currentTarget,event.nativeEvent.submitter);
        setSummaries(items=>[...items,Object.fromEntries(data)]);
    };
    return h('section',null,
        h('form',{id:'demo-form',onSubmit,onReset:()=>{setResets(n=>n+1);setChecked(false);setSwitchOn(false);setText('');setNotes('');setNativeChecked(false);}},
            h(InputText,{id:'nickname',name:'nickname','aria-label':'Nickname',defaultValue:'Default'}),
            h(InputText,{name:'locked','aria-label':'Readonly',readOnly:true,defaultValue:'included'}),
            h(InputText,{name:'disabled','aria-label':'Disabled',disabled:true,defaultValue:'excluded'}),
            h(InputText,{id:'composed',name:'controlled','aria-label':'Composition',value:text,onChange:event=>{setText(event.target.value);useLog('text',event.target.value);}}),
            h(Checkbox,{inputId:'test-check',name:'confirm',value:'yes',checked,onChange:event=>{setChecked(event.checked);useLog('checkbox',[event.checked,event.value]);}}),
            h('label',{htmlFor:'test-check'},'Basic checkbox'),
            h(Checkbox,{inputId:'test-native-check',name:'native-confirm',value:{kind:'application'},pt:{input:{value:'native-yes'}},checked:nativeChecked,onChange:event=>{setNativeChecked(event.checked);useLog('native checkbox',[event.checked,event.value]);}}),
            h('label',{htmlFor:'test-native-check'},'Checkbox with native value'),
            h(InputSwitch,{inputId:'test-switch',name:'preferences',checked:switchOn,onChange:event=>{setSwitchOn(event.value);useLog('switch',event.value);}}),
            h('label',{htmlFor:'test-switch'},'Named switch'),
            h(InputTextarea,{id:'notes',name:'notes','aria-label':'Notes',value:notes,rows:1,autoResize:true,maxLength:32,style:{width:160},onChange:event=>setNotes(event.target.value)}),
            h(InputTextarea,{id:'frozen','aria-label':'Read only notes',readOnly:true,rows:1,autoResize:true,defaultValue:'fixed'}),
            h(InputTextarea,{id:'fixed','aria-label':'Fixed height notes',rows:1,autoResize:false,style:{width:160}}),
            h(Button,{id:'button-none',type:'button',label:'Ordinary action',onClick:()=>useLog('button','ordinary')}),
            h(Button,{id:'reset',type:'reset',label:'Reset actual form'}),
            h(Button,{id:'submit-disabled',type:'submit',disabled:true,label:'Disabled submit'})),
        h(Button,{id:'submit',form:'demo-form',type:'submit',name:'operation',value:'commit',label:'Submit from outside'}),
        h('output',{id:'result'},JSON.stringify({log,summaries,resets,notes,text})));
}
window.mantleComposition=[];
document.addEventListener('compositionstart',event=>window.mantleComposition.push([event.type,event.isTrusted,event.data]),true);
for (const name of ['compositionupdate','compositionend','beforeinput','input']) document.addEventListener(name,event=>window.mantleComposition.push([event.type,event.isTrusted,event.data,event.inputType]),true);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const output = async (page) => JSON.parse(await page.locator('#result').textContent());
const value = async (locator) => locator.inputValue();
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const ordinary = page.locator('#button-none');
    const notes = page.locator('#notes');
    const fixed = page.locator('#fixed');
    const frozen = page.locator('#frozen');
    const composed = page.locator('#composed');
    const height = (locator) => locator.evaluate((element) => element.getBoundingClientRect().height);
    await ordinary.click();
    await page.locator('#submit-disabled').click({ force: true });
    assert.deepEqual((await output(page)).summaries, []);
    assert.deepEqual((await output(page)).log, [['button', 'ordinary']]);

    await page.locator('#nickname').fill('Edited');
    await page.locator('label[for="test-check"]').click();
    await page.locator('label[for="test-native-check"]').click();
    await page.locator('#test-switch').press('Space');

    const before = await height(notes);
    await notes.fill('a\nb\nc\nd\ne\nf');
    await page.waitForFunction((initial) => document.querySelector('#notes').getBoundingClientRect().height > initial + 20, before);
    const grown = await height(notes);
    await notes.press('ControlOrMeta+a');
    await notes.press('Backspace');
    await page.waitForFunction((expanded) => document.querySelector('#notes').getBoundingClientRect().height < expanded - 20, grown);
    const shrunk = await height(notes);
    await notes.pressSequentially('1234567890123456789012345678901234567890');
    assert.equal((await value(notes)).length, 32, 'Native maxLength blocks actual excess keystrokes.');
    await frozen.press('A');
    assert.equal(await value(frozen), 'fixed');
    const fixedBefore = await height(fixed);
    await fixed.fill('a\nb\nc\nd\ne\nf');
    assert.equal(await height(fixed), fixedBefore, 'autoResize=false must preserve the textarea size.');

    const nativeComposition = process.env.MANTLE_TEST_FORM_COMPOSITION === '1';
    if (nativeComposition) {
        const cdp = await page.context().newCDPSession(page);
        await composed.focus();
        await cdp.send('Input.imeSetComposition', { text: 'に', selectionStart: 1, selectionEnd: 1 });
        await cdp.send('Input.imeSetComposition', { text: '日本', selectionStart: 2, selectionEnd: 2 });
        await cdp.send('Input.insertText', { text: '日本' });
        await page.locator('#nickname').focus();
        assert.equal(await value(composed), '日本');
        assert.equal((await output(page)).text, '日本');
        const composition = await page.evaluate(() => window.mantleComposition);
        assert.ok(composition.some(([type, trusted]) => type === 'compositionstart' && trusted));
        assert.ok(
            composition.some(([type, trusted, data]) => type === 'compositionupdate' && trusted && data === '日本'),
            JSON.stringify(composition)
        );
        assert.ok(
            composition.some(([type, trusted, data, inputType]) => type === 'input' && trusted && data === '日本' && inputType === 'insertCompositionText'),
            JSON.stringify(composition)
        );
        // CDP's commit-generated compositionend may be marked untrusted even though browser input is trusted.
        assert.ok(
            composition.some(([type, , data]) => type === 'compositionend' && data === '日本'),
            JSON.stringify(composition)
        );
        await cdp.detach();
    } else {
        await composed.fill('Controlled');
    }

    await page.locator('#submit').click();
    const [submitted] = (await output(page)).summaries;
    assert.deepEqual(submitted, {
        nickname: 'Edited',
        locked: 'included',
        controlled: nativeComposition ? '日本' : 'Controlled',
        confirm: 'on',
        'native-confirm': 'native-yes',
        preferences: 'on',
        notes: '12345678901234567890123456789012',
        operation: 'commit'
    });
    assert.deepEqual(
        (await output(page)).log.find(([tag]) => tag === 'checkbox'),
        ['checkbox', [true, 'yes']]
    );
    assert.deepEqual(
        (await output(page)).log.find(([tag]) => tag === 'native checkbox'),
        ['native checkbox', [true, { kind: 'application' }]]
    );
    await page.locator('#reset').click();
    assert.equal(await value(page.locator('#nickname')), 'Default');
    assert.equal(await value(composed), '');
    assert.equal(await value(notes), '');
    assert.equal(await page.locator('#test-check').isChecked(), false);
    assert.equal(await page.locator('#test-native-check').isChecked(), false);
    assert.equal(await page.locator('#test-switch').isChecked(), false);
    assert.equal((await output(page)).resets, 1);
    assert.equal((await output(page)).summaries.length, 1);
    assert.deepEqual(errors, []);
    return { mode, scheme, nativeComposition, before, grown, shrunk, submitted };
}

await runPackedAuraBrowser({ fixture, verify, name: 'native-forms' });
