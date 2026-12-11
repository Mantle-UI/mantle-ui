import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const verifyFormerExample = process.env.MANTLE_TEST_REPRODUCE_FORMER_ACCORDION_DOCS === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS to an isolated local evidence directory.');

if (process.platform === 'win32') {
    await access(chrome);
    assert.ok(!process.env.MANTLE_TEST_BROWSER_ENGINE || process.env.MANTLE_TEST_BROWSER_ENGINE === 'chromium', 'Use Chrome for the Windows Accordion audit.');
    process.env.MANTLE_TEST_BROWSER = chrome;
    process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
}

await mkdir(output, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Accordion,AccordionTab} from '@mantle-ui/react/accordion';
IMPORT_PRESET
const theme=PRESET, verifyFormerExample = ${verifyFormerExample};
function Controlled({id, multiple, scalar}) {
 const [index,setIndex]=useState(multiple ? [] : null);
 const [events,setEvents]=useState([]);
 const record=(name,value)=>setEvents(previous=>[...previous,[name,value]]);
 return h('section',{id},
  h('h2',null,id),
  h('button',{id:id+'-choose',onClick:()=>setIndex(multiple && !scalar?[1]:1)},'External select 1'),
  h(Accordion,{activeIndex:index,multiple,onTabOpen:e=>record('open',e.index),onTabClose:e=>record('close',e.index),onTabChange:e=>{record('change',e.index);setIndex(e.index);}},
  ['first','second','third'].map(label=>h(AccordionTab,{key:label,header:label},label+' body'))),
  h('output',null,JSON.stringify(events)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false,ripple:false}},
 h('main',{id:'controlled-scene',style:{maxWidth:760,margin:'auto',fontFamily:'system-ui',padding:20}},
 h(Controlled,{id:'single'}), h(Controlled,{id:'multi',multiple:true}), verifyFormerExample && h(Controlled,{id:'documented-scalar',multiple:true,scalar:true}))));
`;

async function verify(page, url, mode, scheme, theme) {
    const errors = [];

    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    const section = (id) => page.locator('#' + id);
    const tab = (id, name) => section(id).getByRole('button', { name, exact: true });
    const events = (id) => section(id).locator('output').textContent().then(JSON.parse);
    const states = (id) => Promise.all(['first', 'second', 'third'].map((label) => tab(id, label).getAttribute('aria-expanded')));
    const checks = [];

    const same = (name, actual, expected) => {
        assert.deepEqual(actual, expected, name);
        checks.push(name);
    };

    const capture = async (name) => {
        const filename = [theme, mode, scheme, name].join('-') + '.png';

        await page.locator('#controlled-scene').screenshot({ path: join(output, filename) });

        return filename;
    };

    await tab('single', 'first').waitFor();
    await page.locator('#controlled-scene').evaluate((node) => {
        const style = getComputedStyle(node.querySelector('.p-accordion-header-link'));

        document.documentElement.style.colorScheme = 'light';
        document.body.style.margin = '0';
        document.body.style.backgroundColor = style.backgroundColor;
        for (const button of node.querySelectorAll('button[id$="-choose"]'))
            Object.assign(button.style, { appearance: 'none', color: '#151515', backgroundColor: '#eeeeee', font: '13px system-ui', border: '1px solid #444', borderRadius: '3px', padding: '2px 6px' });
        node.style.color = style.color;
        node.style.backgroundColor = style.backgroundColor;
    });
    same('controlled single initial none', await states('single'), ['false', 'false', 'false']);
    await page.locator('#single-choose').click();
    same('external single scalar opens correct tab', await states('single'), ['false', 'true', 'false']);
    same('external single change does not emit user events', await events('single'), []);
    await tab('single', 'third').click();
    same('controlled single user opens only selected tab', await states('single'), ['false', 'false', 'true']);
    await tab('single', 'third').press('Enter');
    same('controlled single can keyboard collapse', await states('single'), ['false', 'false', 'false']);
    same('controlled single reports correct click and keyboard callbacks', await events('single'), [
        ['open', 2],
        ['change', 2],
        ['close', 2],
        ['change', null]
    ]);
    same('controlled multi initial none', await states('multi'), ['false', 'false', 'false']);
    await page.locator('#multi-choose').click();
    same('external multi array opens correct tab', await states('multi'), ['false', 'true', 'false']);
    same('external multi change does not emit user events', await events('multi'), []);
    await tab('multi', 'third').press('Space');
    same('controlled multi keeps current and opens next', await states('multi'), ['false', 'true', 'true']);
    const images = [await capture('controlled-multiple-open')];

    await tab('multi', 'second').click();
    same('controlled multi closes only clicked', await states('multi'), ['false', 'false', 'true']);
    same('controlled multi reports correct keyboard and click callbacks', await events('multi'), [
        ['open', 2],
        ['change', [1, 2]],
        ['close', 1],
        ['change', [2]]
    ]);
    same('valid controlled paths produce no browser errors', errors, []);

    if (!verifyFormerExample) {
        return { checks, images };
    }

    await page.locator('#documented-scalar-choose').click();
    same('documented scalar initially displays selected tab', await states('documented-scalar'), ['false', 'true', 'false']);
    await tab('documented-scalar', 'third').click();
    const scalarAfter = await states('documented-scalar');
    const staleOnClick = scalarAfter[2] !== 'true';

    images.push(await capture('documented-scalar-after-click'));

    return { checks, images, documentedScalar: { errors, staleOnClick, states: scalarAfter } };
}

await runPackedAuraBrowser({ fixture, verify, name: 'accordion-controlled-index', useInstalledPackage: true, pageOptions: { viewport: { width: 1000, height: 1250 } } });
