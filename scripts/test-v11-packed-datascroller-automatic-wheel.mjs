/* Real wheel thresholds, mutable DataScroller options, and imperative reset. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {DataScroller} from '@mantle-ui/react/datascroller';
IMPORT_PRESET
const css=document.createElement('style');css.textContent='html{scroll-behavior:auto}body{margin:0;font:15px system-ui}.fixture-card{margin:12px}.row{height:64px;box-sizing:border-box;padding:12px;border-bottom:1px solid grey}.tools{display:flex;flex-wrap:wrap;gap:6px;position:fixed;top:8px;left:8px;right:8px;z-index:10;background:Canvas;padding:8px}.outer{padding:42px 12px 0}.list-shell{max-width:530px}.fixture-body{min-height:1100px}';document.head.append(css);
const source=Array.from({length:8},(_,index)=>'Station '+(index+1));
window.traces=[];
function App(){
 const [inline,setInline]=useState(location.hash!=='#document'),[buffer,setBuffer]=useState(.9),[rows,setRows]=useState(3),[loader,setLoader]=useState(false),[revision,setRevision]=useState('A'),[shown,setShown]=useState(true);
 const ref=useRef(null),[records,setRecords]=useState([]);
 const ctl=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 return h(Card,{id:'canvas',className:'fixture-card',title:'DataScroller automatic threshold and reset'},
  h('div',{className:'tools'},ctl('inline','Toggle inline',()=>setInline(v=>!v)),ctl('buffer','Buffer: 0.5',()=>setBuffer(.5)),ctl('rows','Rows: 2',()=>setRows(2)),ctl('loader','Toggle manual',()=>setLoader(v=>!v)),ctl('reset','Reset',()=>ref.current.reset()),ctl('load','Load manually',()=>ref.current.load()),ctl('callback','Use new callback',()=>setRevision('B')),ctl('shown','Toggle mounted',()=>setShown(v=>!v))),
  h('main',{className:'outer fixture-body'},h('div',{className:'list-shell'},shown&&h(DataScroller,{id:'scroller',ref,rows,lazy:true,loader,value:records,inline,buffer,scrollHeight:'194px',header:'Stations',pt:{content:{id:'content'}},onLazyLoad(event){window.traces.push([event.first,event.rows,revision]);setRecords([...source])},itemTemplate:item=>h('div',{className:'row'},item)}))));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

// One wire-wheel gesture can schedule several animation frames. Use a single delta
// and wait for it to be applied before inspecting callbacks or moving the pointer.
const traces = (page) => page.evaluate(() => window.traces.splice(0));
const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const viewport = (page, inline) =>
    page.evaluate((inline) => {
        const node = inline ? document.querySelector('#content') : document.scrollingElement;

        return { max: node.scrollHeight - node.clientHeight, top: node.scrollTop, page: node.clientHeight };
    }, inline);

const wheelTo = async (page, inline, top) => {
    const current = await viewport(page, inline);
    const target = Math.max(0, Math.min(top, current.max));

    if (target === current.top) {
        return current;
    }

    if (inline) {
        await page.locator('#content').hover();
    } else {
        await page.mouse.move(820, 245);
    }

    await page.mouse.wheel(0, target - current.top);
    await page.waitForFunction(
        ([inline, target]) => {
            const node = inline ? document.querySelector('#content') : document.scrollingElement;

            return Math.abs(node.scrollTop - target) < 2;
        },
        [inline, target]
    );
    await frames(page);

    return viewport(page, inline);
};

const rewind = async (page, inline) => {
    await wheelTo(page, inline, 0);
    await traces(page);
};

const threshold = ({ max, page }, buffer) => (max + page) * buffer - page;

async function verify(page, url, mode, scheme, theme) {
    const observations = {};
    const findings = [];
    const images = [];
    const errors = [];

    const equal = (key, actual, expected) => {
        observations[key] = actual;

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ key, actual, expected });
        }
    };

    const click = async (id) => {
        await page.locator('#' + id).click();
        await frames(page);
    };

    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        images.push(name);
    };

    const at = async (inline, buffer, difference) => {
        const measures = await viewport(page, inline);
        const boundary = threshold(measures, buffer);

        assert.ok(boundary > 12 && boundary < measures.max - 12);

        return wheelTo(page, inline, Math.round(boundary + difference));
    };

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#scroller').waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    await frames(page);
    equal('initial-lazy-request', await traces(page), [[0, 3, 'A']]);
    // Start with exact known available scroll distances.
    const intro = await viewport(page, true);

    assert.ok(intro.max > 200 && intro.page <= 200, JSON.stringify(intro));
    await at(true, 0.9, -10);
    equal('inline-before-original-threshold', await traces(page), []);
    await at(true, 0.9, 10);
    equal('inline-after-original-threshold', await traces(page), [[3, 3, 'A']]);
    await capture('inline-at-original-threshold');

    await rewind(page, true);
    await click('buffer');
    await click('rows');
    await click('callback');
    await at(true, 0.5, -10);
    equal('inline-before-updated-threshold', await traces(page), []);
    await at(true, 0.5, 10);
    equal('inline-after-updated-threshold-with-new-rows-and-callback', await traces(page), [[6, 2, 'B']]);

    await rewind(page, true);
    await click('reset');
    equal('imperative-reset-uses-zero-and-current-metadata', await traces(page), [[0, 2, 'B']]);
    // Cross both old and new thresholds; the changed page size and callback must survive reset.
    await at(true, 0.9, 10);
    equal('inline-wheel-after-reset', await traces(page), [[2, 2, 'B']]);

    await rewind(page, true);
    await click('inline');
    await at(false, 0.5, -10);
    equal('document-before-threshold-on-live-target-switch', await traces(page), []);
    await at(false, 0.5, 10);
    equal('document-after-threshold-on-live-target-switch', await traces(page), [[4, 2, 'B']]);
    await capture('document-at-updated-threshold');

    await rewind(page, false);
    await click('loader');
    await at(false, 0.5, 10);
    equal('document-does-not-load-in-manual-mode', await traces(page), []);
    await click('load');
    equal('manual-mode-still-loads-current-range', await traces(page), [[6, 2, 'B']]);
    await rewind(page, false);
    await click('loader');
    await at(false, 0.5, 10);
    equal('document-resumes-with-exactly-one-listener', await traces(page), [[8, 2, 'B']]);
    await capture('document-after-resuming-automatic');

    await rewind(page, false);
    await click('shown');
    await at(false, 0.5, 10);
    equal('document-unmount-removes-automatic-listener', await traces(page), []);

    // A genuinely document-first instance isolates cleanup from target-switch failures.
    const direct = new URL(url);

    direct.hash = 'document';
    await page.goto(direct.href);
    await page.reload();
    await page.locator('#content .row').first().waitFor();
    await frames(page);
    equal('document-first-mount-load', await traces(page), [[0, 3, 'A']]);
    await at(false, 0.9, -10);
    equal('document-first-below-threshold', await traces(page), []);
    await at(false, 0.9, 10);
    equal('document-first-above-threshold', await traces(page), [[3, 3, 'A']]);

    await rewind(page, false);
    await click('loader');
    await at(false, 0.9, 10);
    equal('document-first-manual-mode-removes-old-listener', await traces(page), []);
    await capture('document-first-manual-mode');

    await rewind(page, false);
    await click('loader');
    await at(false, 0.9, 10);
    equal('document-first-resume-has-one-listener', await traces(page), [[6, 3, 'A']]);

    await rewind(page, false);
    await click('shown');
    await at(false, 0.9, 10);
    equal('document-first-unmount-leaves-no-listener', await traces(page), []);
    equal('no-browser-errors', errors, []);

    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'datascroller-automatic-wheel', pageOptions: { viewport: { width: 900, height: 480 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

if (findings.length && process.env.MANTLE_TEST_DATASCROLLER_OBSERVE !== '1') {
    throw new Error(JSON.stringify(findings));
}
