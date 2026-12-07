/* ScrollPanel frame requests and cleanup use the iframe that owns the DOM. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ScrollPanel} from '@mantle-ui/react/scrollpanel';
IMPORT_PRESET
const frame=document.createElement('iframe');
frame.id='target-frame';
frame.title='ScrollPanel owner window fixture';
document.body.append(frame);
const frameWindow=frame.contentWindow;
const portalTarget=frame.contentDocument.body;
const requested=[];
const cancelled=[];
const request=frameWindow.requestAnimationFrame.bind(frameWindow);
const cancel=frameWindow.cancelAnimationFrame.bind(frameWindow);
let armed=false;
frameWindow.requestAnimationFrame=(callback)=>{
 const id=request(callback);
 if(armed) requested.push(id);
 return id;
};
frameWindow.cancelAnimationFrame=(id)=>{
 if(armed) cancelled.push(id);
 return cancel(id);
};
window.takeProbe=()=>({requested,cancelled});
function App(){
 const [mounted,setMounted]=useState(true);
 const ref=useRef(null);
 return h('main',null,h('button',{id:'refresh-and-unmount',onClick(){
  armed=true;
  ref.current.refresh();
  flushSync(()=>setMounted(false));
 }},'Refresh and immediately unmount the iframe panel'),mounted&&createPortal(h(ScrollPanel,{ref,id:'inside-frame',style:{width:170,height:84}},h('div',{style:{width:900,height:500}},'Iframe overflow')),portalTarget));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

async function verify(page, url) {
    await page.goto(url);
    const panel = page.frameLocator('#target-frame').locator('#inside-frame');

    await panel.waitFor();
    await page
        .frameLocator('#target-frame')
        .locator('body')
        .evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.locator('#refresh-and-unmount').click();
    await panel.waitFor({ state: 'detached' });
    const { requested, cancelled } = await page.evaluate(() => window.takeProbe());
    const paired = requested.length === 1 && cancelled.includes(requested[0]);

    return { requested, cancelled, paired };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'scrollpanel-owner-window' });

if (process.env.MANTLE_TEST_SCROLLPANEL_OWNER_OBSERVE !== '1') {
    for (const result of report) {
        assert.ok(result.paired, JSON.stringify(result));
    }
}
