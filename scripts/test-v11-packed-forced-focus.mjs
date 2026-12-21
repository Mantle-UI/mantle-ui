/* Real keyboard-focus paint with forced colors, against the consumer archive, not authored style snapshots. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {VirtualScroller} from '@mantle-ui/react/virtualscroller';
import {Button} from '@mantle-ui/react/button';
import {InputText} from '@mantle-ui/react/inputtext';
import {Checkbox} from '@mantle-ui/react/checkbox';
import {InputSwitch} from '@mantle-ui/react/inputswitch';
import {Dropdown} from '@mantle-ui/react/dropdown';
import {RadioButton} from '@mantle-ui/react/radiobutton';
import {Slider} from '@mantle-ui/react/slider';
import {Calendar} from '@mantle-ui/react/calendar';
import {ListBox} from '@mantle-ui/react/listbox';
import {TabView,TabPanel} from '@mantle-ui/react/tabview';
IMPORT_PRESET
const row=(text)=>h('div',{style:{height:'22px'}},text);
const cases=[
 ['native-region',h('div',{tabIndex:0,style:{border:'1px solid',width:'90px',height:'36px'}},'Native region')],
 ['native-button',h('button',null,'Native button')],
 ['native-input',h('input',{defaultValue:'Native input'})],
 ['native-checkbox',h('input',{type:'checkbox'})],
 ['scroll',h(VirtualScroller,{id:'forced-colors-scroller',items:['Test','More','Last'],itemSize:22,scrollHeight:'44px',style:{width:'130px',border:'1px solid'},itemTemplate:row})],
 ['button',h(Button,{label:'Mantle action'})],
 ['text-button',h(Button,{text:true,label:'Mantle text action'})],
 ['outlined-button',h(Button,{outlined:true,label:'Mantle outline action'})],
 ['link-button',h(Button,{link:true,label:'Mantle link action'})],
 ['input',h(InputText,{defaultValue:'Mantle input'})],
 ['checkbox',h(Checkbox,{checked:false})],
 ['switch',h(InputSwitch,{checked:false})],
 ...('EXTENDED_CASES' === 'enabled' ? [
 ['dropdown',h(Dropdown,{options:['One','Two'],value:'One'})],
 ['dropdown-editable',h(Dropdown,{options:['One','Two'],value:'One',editable:true})],
 ['radio',h(RadioButton,{name:'sample',checked:false})],
 ['slider',h(Slider,{value:25,style:{width:'160px'}})],
 ['calendar',h(Calendar,{value:null,showOnFocus:false})],
 ['listbox',h(ListBox,{options:['One','Two'],listStyle:{maxHeight:'50px'}})],
 ['tabs',h(TabView,null,h(TabPanel,{header:'First tab'},'First panel'),h(TabPanel,{header:'Next tab'},'Next panel'))],
 ['tabs-close',h(TabView,null,h(TabPanel,{header:'First tab',closable:true},'First panel'),h(TabPanel,{header:'Next tab'},'Next panel'))],
 ['tabs-next',h(TabView,{scrollable:true,style:{width:'170px'}},h(TabPanel,{header:'First overflow tab'},'First panel'),h(TabPanel,{header:'Second overflow tab'},'Second panel'),h(TabPanel,{header:'Third overflow tab'},'Third panel'))]
 ] : [])
];
function App(){return h('main',{style:{display:'grid',gridTemplateColumns:'repeat(2, 300px)',gap:'10px'}},
  cases.map(([id,target])=>h('section',{key:id,id},[
    h('button',{key:'seed',className:'seed',style:{position:'absolute',left:'-900px'}},'Start'),
    h('div',{key:'clip',className:'clip',style:{display:'flex',alignItems:'center',height:'85px',padding:'8px 16px',overflow:'visible'}},target)
  ]))
);}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

async function pixelDifference(page, before, after) {
    return page.evaluate(
        async (images) => {
            const canv = document.createElement('canvas');
            const ctx = canv.getContext('2d', { willReadFrequently: true });
            const load = async (data) => {
                const img = new Image();
                img.src = 'data:image/png;base64,' + data;
                await img.decode();
                canv.width = img.width;
                canv.height = img.height;
                ctx.drawImage(img, 0, 0);
                return ctx.getImageData(0, 0, img.width, img.height).data;
            };
            const a = await load(images[0]);
            const b = await load(images[1]);
            let different = 0;
            for (let i = 0; i < a.length; i += 4) {
                if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) >= 25) different++;
            }
            return different;
        },
        [before.toString('base64'), after.toString('base64')]
    );
}

async function verify(page, url, mode, scheme) {
    const forcedColors = process.env.MANTLE_TEST_FORCED_COLORS || 'active';
    await page.emulateMedia({ forcedColors });
    await page.goto(url);
    await page.locator('#switch .clip input').waitFor({ state: 'attached' });
    assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), forcedColors === 'active');
    const data = {};
    const extra = process.env.MANTLE_TEST_FORCED_FOCUS_EXTENDED === '1' ? ['dropdown', 'dropdown-editable', 'radio', 'slider', 'calendar', 'listbox', 'tabs', 'tabs-close', 'tabs-next'] : [];
    for (const id of ['native-region', 'native-button', 'native-input', 'native-checkbox', 'scroll', 'button', 'text-button', 'outlined-button', 'link-button', 'input', 'checkbox', 'switch', ...extra]) {
        const section = page.locator('#' + id);
        await section.locator('.seed').focus();
        const clip = section.locator('.clip');
        const before = await clip.screenshot({ caret: 'hide' });
        const target = { 'dropdown-editable': '.p-dropdown-label', 'tabs-close': '.p-tabview-close', 'tabs-next': '.p-tabview-nav-next' }[id];
        if (target) {
            await clip.locator(target).waitFor({ state: 'visible' });
        }
        await page.keyboard.press('Tab');
        for (let attempt = 0; target && attempt < 6 && !(await clip.locator(target).evaluate((el) => el === document.activeElement)); attempt++) {
            await page.keyboard.press('Tab');
        }
        if (target) {
            assert.ok(await clip.locator(target).evaluate((el) => el === document.activeElement), id + ' reached the exact target with Tab');
        }
        const focus = await clip.evaluate((node) => {
            const active = document.activeElement;
            const style = getComputedStyle(active);
            const frame = active.closest('.p-dropdown') || active;
            const frameStyle = getComputedStyle(frame);
            return {
                tag: active.tagName,
                id: active.id,
                viaKeyboard: node.contains(active) && active.matches(':focus-visible'),
                outline: style.outline,
                shadow: style.boxShadow,
                frameOutline: frameStyle.outline,
                frameOffset: frameStyle.outlineOffset
            };
        });
        assert.ok(focus.viaKeyboard, id + ' reached by the real Tab key');
        const after = await clip.screenshot({ caret: 'hide' });
        data[id] = { ...focus, changedPixels: await pixelDifference(page, before, after) };
    }
    const missingPaint = Object.keys(data).filter((id) => !id.startsWith('native-') && data[id].changedPixels <= 10);
    assert.ok(
        Object.entries(data)
            .filter(([id]) => id.startsWith('native-'))
            .every(([, result]) => result.changedPixels > 10),
        'Browser controls are a positive paint control: ' + JSON.stringify(data)
    );
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_FORCED_FOCUS_STRICT === '1') {
        assert.equal(data.scroll.id, 'forced-colors-scroller');
        assert.deepEqual(missingPaint, [], 'Every tested Mantle control must visibly repaint on keyboard focus.');
        if (forcedColors === 'active') {
            for (const id of ['button', 'text-button', 'outlined-button', 'link-button']) {
                assert.match(data[id].outline, /solid 2px/);
                assert.ok(data[id].changedPixels > 100, id + ' has a visible system-colored focus outline');
            }
            for (const id of ['dropdown', 'dropdown-editable', 'tabs', 'tabs-close', 'tabs-next'].filter((id) => data[id])) {
                assert.match(data[id].frameOutline, /solid 2px/);
                assert.equal(data[id].frameOffset, id.startsWith('tabs') ? '-2px' : '2px');
                assert.ok(data[id].changedPixels > (id === 'tabs-close' ? 10 : 100), id + ' paints the visible focus frame, not only its hidden input');
            }
        }
    }
    return { mode, scheme, forcedColors, data, missingPaint };
}
await runPackedAuraBrowser({ fixture: fixture.replace('EXTENDED_CASES', process.env.MANTLE_TEST_FORCED_FOCUS_EXTENDED === '1' ? 'enabled' : 'disabled'), verify, name: 'forced-focus', v10CssPath: process.env.MANTLE_TEST_V10_CSS_PATH });
