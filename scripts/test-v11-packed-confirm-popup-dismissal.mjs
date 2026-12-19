/* Public ConfirmPopup dismissal options in an exact local npm archive. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ConfirmPopup,confirmPopup} from '@mantle-ui/react/confirmpopup';
IMPORT_PRESET
const options={
 default:{},
 'escape-off':{closeOnEscape:false},
 'no-outside':{closeOnEscape:true,dismissable:false}
};
function Fixture(){
 const [active,setActive]=useState(null);
 const [events,setEvents]=useState([]);
 const log=(message)=>setEvents(current=>[...current,message]);
 const show=(event,variant,name)=>{
   const target=event.currentTarget;
   const config={
     ...options[name],
     target,
     message:variant+' / '+name,
     defaultFocus:'reject',
     onShow:()=>log(name+' show'),
     accept:()=>log(name+' accept'),
     reject:()=>log(name+' reject'),
     onHide:reason=>{
       log(name+' hide '+reason);
       if(variant==='declarative')setActive(current=>({...current,visible:false}));
     }
   };
   if(variant==='declarative')setActive({...config,visible:true});
   else confirmPopup({tagKey:'service',...config});
 };
 return h('section',null,
   ['declarative','service'].flatMap(variant=>Object.keys(options).map(name=>h('button',{key:variant+name,id:variant+'-'+name,onClick:event=>show(event,variant,name)},variant+' '+name))),
   h(ConfirmPopup,{tagKey:'service'}),
   h(ConfirmPopup,{tagKey:'declarative',...active}),
   h('button',{id:'outside',style:{position:'fixed',right:'16px',bottom:'20px'}},'Outside'),
   h('output',null,events.join(' / '))
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const observations = [];
    const red = process.env.MANTLE_TEST_CONFIRM_DISMISSAL_BASELINE === '1';
    for (const source of ['declarative', 'service']) {
        for (const name of ['default', 'escape-off', 'no-outside']) {
            await page.goto(url);
            const launch = page.locator('#' + source + '-' + name);
            const popup = page.locator('.p-confirm-popup');
            const outside = page.locator('#outside');
            const log = page.locator('output');
            await launch.click();
            await popup.waitFor();
            await log.filter({ hasText: name + ' show' }).waitFor();
            await page.waitForFunction(() => document.activeElement?.matches('.p-confirm-popup-reject'));
            if (name === 'no-outside') {
                await outside.click();
            }
            const outsideClosed = name === 'no-outside' ? !(await popup.isVisible()) : null;
            if (name === 'no-outside' && !(await popup.isVisible())) {
                await launch.click();
                await popup.waitFor();
                await page.waitForFunction(() => document.activeElement?.matches('.p-confirm-popup-reject'));
            }
            // Escape is a document-level interaction. Refocus the existing popup to reproduce the real path.
            await popup.locator('.p-confirm-popup-reject').focus();
            await page.keyboard.press('Escape');
            const escapeClosed = await popup.waitFor({ state: 'hidden', timeout: 1100 }).then(
                () => true,
                () => false
            );
            if (name === 'escape-off' && !escapeClosed) {
                await outside.click();
                await popup.waitFor({ state: 'hidden' });
            }
            if (escapeClosed) await page.keyboard.press('Escape');
            const stored = (await log.textContent()).split(' / ');
            const hideCalls = stored.filter((item) => item === name + ' hide hide').length;
            const focusRestored = await launch.evaluate((el) => el === document.activeElement);
            const buttonCommands = stored.some((item) => item === name + ' accept' || item === name + ' reject');
            observations.push({ source, name, outsideClosed, escapeClosed, hideCalls, focusRestored, buttonCommands });
            if (!red) {
                assert.equal(escapeClosed, name !== 'escape-off', source + ' ' + name + ' Escape behavior');
                assert.equal(outsideClosed, name === 'no-outside' ? false : null, source + ' ' + name + ' outside click behavior');
                assert.equal(hideCalls, 1, source + ' ' + name + ' hides once');
                assert.equal(focusRestored, true, source + ' ' + name + ' restored focus');
                assert.equal(buttonCommands, false, source + ' ' + name + ' no button command invoked');
            }
        }
    }
    assert.deepEqual(errors, []);
    return { mode, scheme, observations, checks: red ? [] : ['Declarative default, Escape off, and outside-click off with Escape still on', 'Imperative defaults and option overrides, single hide result, original focus and no accept/reject'] };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'confirm-popup-dismissal' });
