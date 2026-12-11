// Verify native radio groups, selection ownership and form state using an installed package.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {RadioButton} from '@mantle-ui/react/radiobutton';
IMPORT_PRESET
function App() {
    const [main,setMain]=useState('first'), [secondary,setSecondary]=useState('');
    const [other,setOther]=useState('first'), [logs,setLogs]=useState([]), [submissions,setSubmissions]=useState([]);
    const add=(event)=>setLogs(items=>[...items,[event.value,event.checked,event.target.type,event.target.name]]);
    function group(id,name,options,choice,set,{required=false}={}) {
        return h('fieldset',{id},h('legend',null,id),options.map(([option,config])=>h('div',{key:option},
            h(RadioButton,{id:id+'-wrapper-'+option,inputId:id+'-'+option,name,value:option,
                pt:{input:{value:option}},checked:option===choice,required,
                onChange:event=>{add(event);set(event.value);},...config}),
            h('label',{htmlFor:id+'-'+option},option))));
    }
    const save=(event)=>{
        event.preventDefault();
        const data=Object.fromEntries(new FormData(event.currentTarget,event.nativeEvent.submitter));
        setSubmissions(items=>[...items,data]);
    };
    return h('main',null,
        h('form',{id:'demo',onSubmit:save,onReset:()=>{setMain('first');setSecondary('');}},
            group('main','choice',[['first'],['second'],['readonly',{readOnly:true}],['disabled',{disabled:true}]],main,setMain),
            group('extra','extra',[['skip',{disabled:true}],['alpha',{invalid:true}],['beta']],secondary,setSecondary,{required:true}),
            h('button',{id:'reset',type:'reset'},'Reset')),
        h('form',{id:'independent',onSubmit:save},
            group('other','choice',[['first'],['second']],other,setOther)),
        h('button',{form:'demo',id:'submit',type:'submit',name:'action',value:'save'},'Submit'),
        h('output',{id:'result'},JSON.stringify({main,secondary,other,logs,submissions})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

async function verify(page, url, mode, scheme) {
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(url);
    const radio = (id) => page.locator('#' + id);
    const label = (id) => page.locator('label[for="' + id + '"]');
    const read = () => page.locator('#result').evaluate((element) => JSON.parse(element.textContent));
    const selected = (form) => page.locator('#' + form).evaluate((element) => Object.fromEntries(new FormData(element)));
    const paint = (id) =>
        radio(id).evaluate((element) => ({
            checked: element.checked,
            disabled: element.disabled,
            checkedStyle: element.parentElement.getAttribute('data-p-checked'),
            boxColor: getComputedStyle(element.parentElement.querySelector('.p-radiobutton-box')).borderTopColor
        }));
    const done = {};
    async function check(name, run) {
        try {
            done[name] = await run();
        } catch (error) {
            done[name] = { failure: error.message, url: page.url(), pageErrors: [...pageErrors] };
        }
    }
    await radio('main-first').waitFor();
    await check('required-invalid', async () => {
        assert.ok(!(await radio('demo').evaluate((form) => form.checkValidity())));
        await radio('submit').click();
        assert.equal((await read()).submissions.length, 0);
        const invalid = await paint('extra-alpha'),
            ordinary = await paint('extra-beta');
        assert.notEqual(invalid.boxColor, ordinary.boxColor, 'invalid option exposes a different actual border');
        return { invalid, ordinary };
    });
    await check('named-independent', async () => {
        await radio('main-first').press('ArrowRight');
        assert.equal(await radio('main-second').isChecked(), true);
        assert.equal(await radio('other-first').isChecked(), true);
        assert.deepEqual((await read()).logs, [['second', true, 'radio', 'choice']]);
        assert.equal(await radio('main-disabled').isDisabled(), true);
        await label('main-disabled').click({ force: true });
        assert.equal(await radio('main-disabled').isChecked(), false);
        assert.equal((await read()).logs.length, 1);
        return { main: await selected('demo'), other: await selected('independent') };
    });
    for (const [name, action] of [
        ['readonly-pointer', () => radio('main-readonly').click()],
        ['readonly-label', () => label('main-readonly').click()],
        ['readonly-Space', () => radio('main-readonly').press('Space')],
        ['readonly-arrow', () => radio('main-second').press('ArrowRight')]
    ]) {
        await check(name, async () => {
            // Recreate a known current selection without accidentally clicking the readonly radio.
            await label('main-first').click();
            await label('main-second').click();
            const before = (await read()).logs.length;
            await action();
            const native = await selected('demo');
            const state = await read();
            const readonly = await paint('main-readonly');
            assert.equal(state.logs.length, before, 'read-only never notifies');
            assert.equal(state.main, 'second');
            assert.deepEqual({ native, checked: readonly.checked }, { native: { choice: 'second' }, checked: false }, 'read-only cannot change the form or displace its selected sibling');
            return { native, readonly };
        });
    }
    await check('label-submit-reset', async () => {
        await label('main-first').click();
        await label('main-second').click();
        await label('extra-alpha').click();
        await radio('submit').click();
        assert.deepEqual((await read()).submissions, [{ choice: 'second', extra: 'alpha', action: 'save' }]);
        await label('other-second').click();
        await radio('reset').click();
        assert.deepEqual(await selected('demo'), { choice: 'first' });
        assert.deepEqual(await selected('independent'), { choice: 'second' });
        assert.ok(await radio('main-first').isChecked());
        assert.equal((await read()).secondary, '');
        assert.ok(!(await radio('demo').evaluate((form) => form.checkValidity())));
        return { main: await selected('demo'), other: await selected('independent') };
    });
    const failures = Object.entries(done).filter(([, state]) => state.failure);
    if (failures.length && process.env.MANTLE_TEST_DIAGNOSTIC !== '1') assert.deepEqual(failures, []);
    return { mode, scheme, checks: done, failed: failures.map(([name]) => name) };
}
await runPackedAuraBrowser({ fixture, verify, name: 'native-radio-groups' });
