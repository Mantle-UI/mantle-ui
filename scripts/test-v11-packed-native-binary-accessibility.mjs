// Public keyboard, paint, accessibility, and native form state for the binary controls.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {TriStateCheckbox} from '@mantle-ui/react/tristatecheckbox';
import {InputSwitch} from '@mantle-ui/react/inputswitch';
IMPORT_PRESET
function App() {
    const [tri,setTri]=useState(null), [checked,setChecked]=useState(false), [events,add]=useState([]), [submissions,save]=useState([]);
    const onSwitch=e=>{setChecked(e.value);add(rows=>[...rows,['switch',e.value]]);};
    const onTri=e=>{setTri(e.value);add(rows=>[...rows,['tri',e.value]]);};
    const blocked=e=>add(rows=>[...rows,['blocked',e.value]]);
    const excluded=useRef(null);
    window.focusExcludedCheck=()=>excluded.current.focus();
    return h('form',{id:'demo',onSubmit:e=>{
        e.preventDefault();
        const data=Object.fromEntries(new FormData(e.currentTarget,e.nativeEvent.submitter));
        save(rows=>[...rows,data]);
    },onReset:()=>{setTri(null);setChecked(false);}},
        h('button',{id:'start',type:'button'},'Start'),
        h('label',{htmlFor:'sw'},'Remember switch'),
        h(InputSwitch,{id:'sw-root',inputId:'sw',name:'mode','aria-label':'Remember switch',checked,onChange:onSwitch,
            pt:{slider:{'data-visual':'switch'}}}),
        h('label',{id:'tri-label',htmlFor:'tri-native'},'Remember tri-state'),
        h(TriStateCheckbox,{id:'tri',inputId:'tri-native','aria-labelledby':'tri-label',value:tri,onChange:onTri,
            pt:{input:{name:'triChoice'},box:{'data-visual':'tri'}}}),
        h(InputSwitch,{id:'blocked-switch',inputId:'sw-lock',name:'swBlock','aria-label':'Disabled switch',checked:true,disabled:true,onChange:blocked}),
        h(TriStateCheckbox,{id:'disabled-tri',inputId:'tri-lock','aria-label':'Disabled tri-state',value:true,disabled:true,onChange:blocked,pt:{input:{name:'triBlock'}}}),
        h(TriStateCheckbox,{id:'readonly-tri',inputId:'tri-readonly','aria-label':'Readonly tri-state',value:false,readOnly:true,onChange:blocked}),
        h(TriStateCheckbox,{ref:excluded,id:'excluded-tri',inputId:'out-of-tab-cycle',tabIndex:-1,'aria-label':'No sequential focus',value:null}),
        h('button',{id:'end',type:'submit',name:'action',value:'save'},'Submit'),
        h('button',{id:'reset',type:'reset'},'Reset'),
        h('output',{id:'result'},JSON.stringify({tri,checked,events,submissions})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const paint = (node) =>
    node.evaluate((el) => {
        const css = getComputedStyle(el),
            box = el.getBoundingClientRect();
        return { border: css.borderColor, shadow: css.boxShadow, outline: css.outline, width: box.width, height: box.height };
    });
async function verify(page, url, mode, scheme) {
    const diagnostics = [];
    page.on('pageerror', (error) => diagnostics.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') diagnostics.push(message.text());
    });
    await page.route('**/favicon.ico', (route) => route.fulfill({ status: 204 }));
    await page.goto(url);
    const id = (name) => page.locator('#' + name);
    const read = () => id('result').evaluate((element) => JSON.parse(element.textContent));
    const active = () => page.evaluate(() => ({ id: document.activeElement?.id, paintReady: document.activeElement?.matches(':focus-visible') }));
    const checkedFields = () => id('demo').evaluate((form) => Object.fromEntries(new FormData(form)));
    const paintNodes = ['switch', 'tri'].map((key) => page.locator('[data-visual="' + key + '"]'));
    const checks = {};
    const check = async (name, run) => {
        try {
            checks[name] = await run();
        } catch (error) {
            checks[name] = { failure: error.message };
            if (process.env.MANTLE_TEST_DIAGNOSTIC !== '1') throw error;
        }
    };
    await id('start').waitFor();
    await check('single-accessible-owner', async () => {
        const aria = await id('demo').ariaSnapshot();
        assert.equal(await id('sw-root').getByRole('checkbox').count(), 0, aria);
        assert.equal(await id('sw-root').getByRole('switch', { name: 'Remember switch' }).count(), 1, aria);
        assert.equal(await id('tri').getByRole('checkbox').count(), 1, aria);
        assert.equal(await id('tri').getByRole('checkbox', { name: 'Remember tri-state' }).getAttribute('id'), 'tri-native');
        assert.equal(await id('tri_box').getAttribute('aria-hidden'), 'true');
        return { aria };
    });
    await check('native-tab-order-and-focus-paint', async () => {
        const before = await Promise.all(paintNodes.map(paint));
        await id('start').focus();
        const order = [];
        const focused = [];
        for (let i = 0; i < 4; i++) {
            await page.keyboard.press('Tab');
            order.push(await active());
            if (i < 2) focused.push(await paint(paintNodes[i]));
        }
        assert.deepEqual(
            order.map((x) => x.id),
            ['sw', 'tri-native', 'tri-readonly', 'end']
        );
        assert.ok(order.slice(0, 2).every((p) => p.paintReady));
        for (let i = 0; i < 2; i++) {
            assert.ok(
                ['border', 'shadow', 'outline'].some((key) => before[i][key] !== focused[i][key]),
                JSON.stringify({ before, focused })
            );
            assert.deepEqual([before[i].width, before[i].height], [focused[i].width, focused[i].height]);
        }
        return { order, before, focused };
    });
    await check('linked-label-keyboard-and-form-data', async () => {
        await page.locator('label[for="sw"]').click();
        assert.ok(await id('sw').isChecked());
        await id('tri-native').press('Space');
        assert.equal((await read()).tri, true);
        const nativeBeforeEnter = await id('tri-native').evaluate((input) => ({ checked: input.checked, value: input.value, ariaChecked: input.getAttribute('aria-checked') }));
        await id('tri-native').press('Enter');
        const afterEnter = await read();
        assert.equal(afterEnter.tri, false, JSON.stringify({ nativeBeforeEnter, events: afterEnter.events }));
        await id('tri-label').click();
        assert.equal((await read()).tri, null);
        await id('tri-native').click();
        assert.equal((await read()).tri, true);
        const data = await checkedFields();
        assert.deepEqual(data, { mode: 'on', triChoice: 'true' });
        await id('end').click();
        const state = await read();
        assert.deepEqual(state.events, [
            ['switch', true],
            ['tri', true],
            ['tri', false],
            ['tri', null],
            ['tri', true]
        ]);
        assert.deepEqual(state.submissions, [{ mode: 'on', triChoice: 'true', action: 'save' }]);
        await id('reset').click();
        assert.deepEqual(await checkedFields(), {});
        assert.ok(!(await id('sw').isChecked()) && !(await id('tri-native').isChecked()));
        return { data };
    });
    await check('rapid-controlled-keyboard', async () => {
        for (let round = 0; round < 4; round++) {
            await id('reset').click();
            const count = (await read()).events.length;
            await id('tri-native').focus();
            await page.keyboard.press('Space');
            await page.keyboard.press('Enter');
            await page.waitForFunction((count) => JSON.parse(document.getElementById('result').textContent).events.length >= count, count + 2);
            const { tri, events } = await read();
            const native = await id('tri-native').evaluate((input) => ({ checked: input.checked, value: input.value }));
            assert.deepEqual(
                { tri, events: events.slice(count), native },
                {
                    tri: false,
                    events: [
                        ['tri', true],
                        ['tri', false]
                    ],
                    native: { checked: false, value: 'false' }
                }
            );
        }
        await id('reset').click();
        return { rounds: 4 };
    });
    await check('disabled-and-readonly', async () => {
        assert.ok(await id('sw-lock').isDisabled());
        assert.ok(await id('tri-lock').isDisabled());
        await id('sw-lock').click({ force: true });
        await id('tri-lock').click({ force: true });
        await id('tri-readonly').press('Space');
        await id('tri-readonly').click();
        assert.equal(await id('tri-readonly').isChecked(), false);
        assert.equal((await read()).events.filter(([type]) => type === 'blocked').length, 0);
        return { disabled: true, readonly: false };
    });
    await check('authored-tabindex-keeps-imperative-focus', async () => {
        assert.equal(await id('out-of-tab-cycle').getAttribute('tabindex'), '-1');
        await id('start').focus();
        await page.evaluate(() => window.focusExcludedCheck());
        assert.equal((await active()).id, 'out-of-tab-cycle');
        return { nativeFocusPreserved: true };
    });
    await check('no-browser-warnings', async () => {
        assert.deepEqual(diagnostics, []);
        return { diagnostics };
    });
    return { mode, scheme, checks };
}

await runPackedAuraBrowser({ fixture, verify, name: 'native-binary-accessibility' });
