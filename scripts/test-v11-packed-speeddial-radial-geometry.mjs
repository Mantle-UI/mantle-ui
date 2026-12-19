/* Check radial SpeedDial on the first paint, a late mount and real size changes. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,cloneElement,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {SpeedDial} from '@mantle-ui/react/speeddial';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.screen{margin:12px}.row{display:flex;gap:12px;flex-wrap:wrap}.specimen{position:relative;width:300px;height:235px;border:1px solid grey;border-radius:6px}.specimen h2{margin:8px;font-size:16px}#geometry [data-authored=wide]{width:78px;height:70px}#geometry .expanded-size [data-authored=wide]{width:104px;height:84px}.controls{margin-top:16px;display:flex;gap:12px}';document.head.append(styles);
const glyph=h('svg',{width:16,height:16,viewBox:'0 0 16 16'},h('path',{d:'M2 7h12v2H2z',fill:'currentColor'}));
const normal=[{label:'One',icon:glyph},{label:'Two',icon:glyph},{label:'Three',icon:glyph},{label:'Four',icon:glyph}];
const mixed=[{label:'Wider authored action',icon:glyph,template:(_item,options)=>cloneElement(options.element,{'data-authored':'wide'})},...normal.slice(1)];
const ignore=()=>{};
function App(){
 const [late,setLate]=useState(false),[large,setLarge]=useState(false);
 const specimen=(id,model,dir)=>h('section',{dir,className:large?'specimen expanded-size':'specimen'},h('h2',null,id),
 h(SpeedDial,{id,type:'circle',model,radius:76,'aria-label':id,visible:true,onVisibleChange:ignore,style:{left:116,top:96},buttonStyle:large?{width:88,height:76}:undefined}));
 return h(Card,{id:'geometry',className:'screen',title:'Radial SpeedDial: initial scope, late mount and resize'},
    h('div',{className:'row'},specimen('initial',normal,'ltr'),late&&specimen('late',mixed,'rtl')),
    h('div',{className:'controls'},h('button',{id:'mount-late',type:'button',onClick:()=>setLate(v=>!v)},'Toggle late RTL dial'),h('button',{id:'resize',type:'button',onClick:()=>setLarge(v=>!v)},'Resize both trigger and authored action')));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

const paintFrames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const read = (page, id) =>
    page.locator('#' + id).evaluate((element) => {
        const button = element.querySelector('button');
        const list = element.querySelector('ul');
        const center = button.getBoundingClientRect();
        const actions = Array.from(list.querySelectorAll('li'), (item, index) => {
            const box = item.getBoundingClientRect();
            const theta = (index * Math.PI) / 2;
            const x = box.x + box.width / 2 - center.x - center.width / 2;
            const y = box.y + box.height / 2 - center.y - center.height / 2;
            const expected = [76 * Math.cos(theta), 76 * Math.sin(theta)];

            return {
                width: item.offsetWidth,
                height: item.offsetHeight,
                actual: [x, y],
                expected,
                centerError: Math.hypot(x - expected[0], y - expected[1]),
                storedX: item.style.getPropertyValue('--item-diff-x') || list.style.getPropertyValue('--item-diff-x'),
                storedY: item.style.getPropertyValue('--item-diff-y') || list.style.getPropertyValue('--item-diff-y')
            };
        });

        return { width: button.offsetWidth, height: button.offsetHeight, actions };
    });

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const findings = [];
    const errors = [];

    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        screenshots.push(name);
    };

    const check = (phase, value) => {
        assert.equal(value.actions.length, 4);
        const miss = value.actions.filter(({ centerError }) => centerError > 1);

        if (miss.length) {
            findings.push({ phase, miss });
        }
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#initial').waitFor();
    await page.locator('#geometry').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await paintFrames(page);
    const initial = await read(page, 'initial');

    check('initial-mounted-radius', initial);
    await capture('initial-mounted-radius');

    await page.locator('#mount-late').click();
    await page.locator('#late').waitFor();
    await paintFrames(page);
    const late = await read(page, 'late');

    assert.ok(late.actions[0].width > late.width);
    assert.ok(late.actions[0].width > late.actions[1].width);
    check('late-rtl-wider-authored-action', late);
    await capture('late-rtl-wider-authored-action');

    await page.locator('#resize').click();
    await paintFrames(page);
    const resizedInitial = await read(page, 'initial');
    const resizedLate = await read(page, 'late');

    assert.ok(resizedInitial.width > initial.width);
    assert.ok(resizedInitial.height > initial.height);
    assert.ok(resizedLate.actions[0].width > late.actions[0].width);
    assert.ok(resizedLate.actions[0].height > late.actions[0].height);
    check('initial-after-real-trigger-resize', resizedInitial);
    check('late-after-trigger-and-authored-action-resize', resizedLate);
    await capture('after-real-trigger-and-action-resize');

    await page.locator('#mount-late').click();
    await page.locator('#late').waitFor({ state: 'hidden' });
    await page.locator('#resize').click();
    await paintFrames(page);
    const restored = await read(page, 'initial');

    assert.equal(restored.width, initial.width);
    check('resize-after-late-unmount', restored);
    assert.deepEqual(errors, []);

    return { screenshots, findings, initial, late, resizedInitial, resizedLate, restored };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'speeddial-radial-geometry', pageOptions: { viewport: { width: 860, height: 480 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots.length, 0), findings }) + '\n');

if (process.env.MANTLE_TEST_SPEED_DIAL_GEOMETRY_OBSERVE !== '1') {
    assert.deepEqual(findings, []);
}
