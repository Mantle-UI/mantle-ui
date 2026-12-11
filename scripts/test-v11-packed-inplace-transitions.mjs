/* Exact packed controlled, delayed, rejected, external and DOM-ref Inplace transitions. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Inplace,InplaceDisplay,InplaceContent} from '@mantle-ui/react/inplace';
IMPORT_PRESET
function Story({id,mode,disabled=false}){
 const ref=useRef();
 const [active,setActive]=useState(false);
 const [pending,setPending]=useState(null);
 const [entries,setEntries]=useState([]);
 const eventType=(event)=>event?.type??null;
 const log=(data)=>setEntries(prev=>[...prev,data]);
 const callbacks={
  onOpen:e=>log(['open',eventType(e)]),
  onClose:e=>log(['close',eventType(e)]),
  ...(mode!=='uncontrolled' && {onToggle:e=>{
   log(['toggle',e.value,eventType(e.originalEvent)]);
   if(mode==='immediate')setActive(e.value);
   else if(mode==='delayed')setPending(e.value);
  }})
 };
 return h('section',{id,style:{display:'grid',gap:'10px',marginBottom:'26px',padding:'12px',minHeight:'130px'}},
  h(Inplace,{...callbacks,active,closable:true,disabled,ref},h(InplaceDisplay,null,'Show content'),h(InplaceContent,null,h('input',{'aria-label':'Editor'}))),
  h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'flex-start'}},
  h('button',{className:'external-open',onClick:()=>setActive(true)},'Set active true'),
  h('button',{className:'external-close',onClick:()=>setActive(false)},'Set active false'),
  h('button',{className:'commit',onClick:()=>{setActive(pending);setPending(null);}},'Commit request'),
  h('button',{className:'ref-open',onClick:()=>ref.current.getElement().querySelector('[role=button]').click()},'Activate display through DOM ref'),
  h('button',{className:'report-ref',onClick:()=>log(['ref',typeof ref.current.getElement,typeof ref.current.open,typeof ref.current.close])},'Inspect ref API')),
  h('output',null,JSON.stringify(entries))
 );
}
function App(){return h('main',null,h(Story,{id:'immediate',mode:'immediate'}),h(Story,{id:'delayed',mode:'delayed'}),h(Story,{id:'reject',mode:'reject'}),h(Story,{id:'uncontrolled',mode:'uncontrolled'}),h(Story,{id:'disabled',mode:'immediate',disabled:true}));}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const control = (root, cls) => root.locator('.' + cls);
const display = (root) => root.locator('[role="button"]').filter({ hasText: 'Show content' });
const editor = (root) => root.getByRole('textbox', { name: 'Editor' });
const close = (root) => root.getByRole('button', { name: 'Close', exact: true });
const entries = async (root) => JSON.parse(await root.locator('output').textContent());
const wait = (selector, shown = true) => selector.waitFor({ state: shown ? 'visible' : 'hidden' });
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    const immediate = page.locator('#immediate');
    await wait(display(immediate));
    await display(immediate).press('Enter');
    await wait(editor(immediate));
    await close(immediate).click();
    await wait(editor(immediate), false);
    await control(immediate, 'external-open').click();
    await wait(editor(immediate));
    await control(immediate, 'external-close').click();
    await wait(editor(immediate), false);
    await control(immediate, 'report-ref').click();
    await control(immediate, 'ref-open').click();
    await wait(editor(immediate));

    const delayed = page.locator('#delayed');
    await display(delayed).click();
    await wait(editor(delayed), false);
    const beforeCommit = await entries(delayed);
    await control(delayed, 'commit').click();
    await wait(editor(delayed));
    await close(delayed).click();
    assert.ok(await editor(delayed).isVisible(), 'controlled close waits for the parent to commit');
    await control(delayed, 'commit').click();
    await wait(editor(delayed), false);

    const reject = page.locator('#reject');
    await display(reject).click();
    await wait(editor(reject), false);

    const uncontrolled = page.locator('#uncontrolled');
    await display(uncontrolled).click();
    await wait(editor(uncontrolled));
    await close(uncontrolled).click();
    await wait(editor(uncontrolled), false);
    await control(uncontrolled, 'external-open').click();
    await wait(editor(uncontrolled));
    await control(uncontrolled, 'external-close').click();
    await wait(editor(uncontrolled), false);

    const disabled = page.locator('#disabled');
    assert.equal(await display(disabled).getAttribute('tabindex'), '-1');
    assert.equal(await display(disabled).getAttribute('aria-disabled'), 'true');
    await control(disabled, 'ref-open').click();
    await wait(editor(disabled), false);

    const observed = { immediate: await entries(immediate), delayed: await entries(delayed), rejected: await entries(reject), uncontrolled: await entries(uncontrolled), disabled: await entries(disabled) };
    assert.deepEqual(errors, []);
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_INPLACE_STRICT === '1') {
        assert.deepEqual(observed.immediate, [
            ['open', 'keydown'],
            ['toggle', true, 'keydown'],
            ['close', 'click'],
            ['toggle', false, 'click'],
            ['ref', 'function', 'undefined', 'undefined'],
            ['open', 'click'],
            ['toggle', true, 'click']
        ]);
        assert.deepEqual(beforeCommit, [
            ['open', 'click'],
            ['toggle', true, 'click']
        ]);
        assert.deepEqual(observed.delayed, [
            ['open', 'click'],
            ['toggle', true, 'click'],
            ['close', 'click'],
            ['toggle', false, 'click']
        ]);
        assert.deepEqual(observed.rejected, [
            ['open', 'click'],
            ['toggle', true, 'click']
        ]);
        assert.deepEqual(observed.uncontrolled, [
            ['open', 'click'],
            ['close', 'click']
        ]);
        assert.deepEqual(observed.disabled, []);
    }
    return { mode, scheme, beforeCommit, observed };
}
await runPackedAuraBrowser({ fixture, verify, name: 'inplace-transitions' });
