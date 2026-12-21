/* Packed ConfirmDialog and ConfirmPopup grouped service ownership and custom async footer proof. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {ConfirmDialog,confirmDialog} from '@mantle-ui/react/confirmdialog';
import {ConfirmPopup,confirmPopup} from '@mantle-ui/react/confirmpopup';
IMPORT_PRESET
const config={theme:PRESET,cssTransition:false};
const css=document.createElement('style');
css.textContent='body{font:16px system-ui}.scene{padding:24px 42px}.groups{display:flex;justify-content:space-between;gap:40px}.scope{min-width:330px}.scope-actions,.fixture-footer{display:flex;flex-wrap:wrap;gap:8px}.fixture-message{min-width:230px}.fixture-accept:focus-visible,.fixture-reject:focus-visible{outline:2px solid currentColor}';
document.head.append(css);
const events=[];
const pending=new Map();
const handles=new Map();
const refs=new Map();
const kindOf=(type)=>type==='d'?confirmDialog:confirmPopup;
const groupOf=(type,id)=>type+'-'+id;
function launch(type,id,target,showWithHandle=false,direct=false,reentrant=false){
 const key=type+id, group=groupOf(type,id);
 const options={
  group,visible:!showWithHandle,header:'Scope '+id+' dialog', acceptLabel:'Confirm '+id,rejectLabel:'Dismiss '+id,
  message:(payload)=>h('strong',{className:'fixture-message','data-payload-group':payload.group},'Request '+key),
  dismissable:false,closeOnEscape:false,
  accept:async()=>{events.push(key+':accept');if(reentrant)handles.get(key)?.hide();await new Promise(resolve=>pending.set(key,resolve));events.push(key+':done');},
  reject:()=>{events.push(key+':reject');if(reentrant)handles.get(key)?.hide();},
  onHide:(reason)=>events.push(key+':hide:'+reason),footer:footer(type,id),
  ...(type==='p'?{target}:{})
 };
 const service=kindOf(type);
 if (direct) {
  const {group,...request}=options;
  refs.get(key).confirm(request);
 } else if (showWithHandle) {
  const handle=service({visible:false,group:groupOf(type,'A')});
  handles.set(key,handle);
  handle.show(options);
 } else {
  handles.set(key,service(options));
 }
}
function footer(type,id){
 const key=type+id;
 return ({accept,reject,acceptLabel,rejectLabel})=>h('div',{className:'fixture-footer','data-footer-owner':key},
  h(Button,{id:key+'-accept',className:'fixture-accept',label:acceptLabel,onClick:accept}),
  h(Button,{id:key+'-reject',className:'fixture-reject',label:rejectLabel,severity:'secondary',onClick:reject}),
  h(Button,{id:key+'-service-hide',label:'Hide this confirmation',severity:'secondary',onClick:()=>handles.get(key)?.hide()}),
  type==='d'&&id==='A'&&h(Button,{id:'launch-dialog-B-inside-A',label:'Open sibling dialog',onClick:event=>launch('d','B',event.currentTarget)}));
}
function Scope({id}){
 return h(MantleProvider,{themeMode:'controlled',value:config},h('section',{className:'scope',id:'scope-'+id},
  h('h2',null,'Provider '+id),h('div',{className:'scope-actions'},
   h(Button,{id:'launch-dialog-'+id,label:'Open dialog '+id,onClick:event=>launch('d',id,event.currentTarget)}),
   h(Button,{id:'launch-popup-'+id,label:'Open popup '+id,onClick:event=>launch('p',id,event.currentTarget)}),
   id==='B'&&h(Button,{id:'launch-retargeted-popup-B',label:'Use A handle for B popup',onClick:event=>launch('p','B',event.currentTarget,true)})),
  h(ConfirmDialog,{group:groupOf('d',id),ref:instance=>{refs.set('d'+id,instance);}}),
  h(ConfirmPopup,{group:groupOf('p',id),ref:instance=>{refs.set('p'+id,instance);}})));
}
window.confirmFixture={
 events,resolve:(key)=>pending.get(key)?.(),hide:(key)=>handles.get(key)?.hide(),
 direct:(type,id)=>launch(type,id,document.getElementById('launch-'+(type==='d'?'dialog':'popup')+'-'+id),false,true),
 reentrant:(type,id)=>launch(type,id,document.getElementById('launch-'+(type==='d'?'dialog':'popup')+'-'+id),false,false,true),
 hideDirect:(key)=>refs.get(key)?.confirm({visible:false})
};
createRoot(document.getElementById('app')).render(h('div',{className:'scene'},h('h1',null,'Confirm public actions'),h('div',{className:'groups'},h(Scope,{id:'A'}),h(Scope,{id:'B'}))));
`;

const paintProperties = ['color', 'backgroundColor', 'borderTopColor', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    const observed = {};
    let frames = 0;

    page.on('pageerror', (error) => errors.push(error.message));
    const footer = (key) => page.locator('[data-footer-owner="' + key + '"]');
    const action = (key, name) => page.locator('#' + key + '-' + name);
    const dialog = (key) => page.locator('.p-confirm-dialog').filter({ has: footer(key) });
    const overlay = (key) => (key.startsWith('d') ? dialog(key) : page.locator('.p-confirm-popup').filter({ has: footer(key) }));
    const events = () => page.evaluate(() => window.confirmFixture.events);
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    const reset = async () => {
        await page.goto(url);
        await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
        await page.locator('#launch-dialog-A').waitFor();
        await settle();
    };

    const check = async (name, test) => {
        try {
            await reset();
            await test();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };

    const snapshot = async (name, owned) => {
        await settle();
        const sample = async (target) =>
            target.evaluate((element, properties) => {
                const style = getComputedStyle(element);

                return Object.fromEntries(properties.map((property) => [property, style[property]]));
            }, paintProperties);

        images[name] = Object.fromEntries(await Promise.all(owned.map(async (key) => [key, { overlay: await sample(overlay(key)), accept: await sample(action(key, 'accept')), reject: await sample(action(key, 'reject')) }])));
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;

        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
            frames++;
        }
    };

    const verifyTemplate = async (key) => {
        const owner = footer(key);
        const group = key[0] + '-' + key[1];

        await owner.waitFor();
        assert.equal(
            await overlay(key)
                .getByText('Request ' + key, { exact: true })
                .getAttribute('data-payload-group'),
            group
        );
        assert.equal((await action(key, 'accept').innerText()).trim(), 'Confirm ' + key[1]);
        assert.equal((await action(key, 'reject').innerText()).trim(), 'Dismiss ' + key[1]);
        assert.equal(await overlay(key).evaluate((element) => !element.closest('#scope-' + element.querySelector('[data-footer-owner]').dataset.footerOwner[1])), true);
    };

    const openPair = async (type) => {
        const long = type === 'd' ? 'dialog' : 'popup';

        await page.locator('#launch-' + long + '-A').click();
        await verifyTemplate(type + 'A');
        await page.locator(type === 'd' ? '#launch-dialog-B-inside-A' : '#launch-popup-B').click();
        await verifyTemplate(type + 'B');
        await settle();
    };

    for (const type of ['d', 'p']) {
        await check(type + '-two-groups-custom-async', async () => {
            const a = type + 'A';
            const b = type + 'B';

            await openPair(type);
            const before = { a: await overlay(a).isVisible(), b: await overlay(b).isVisible(), events: await events() };

            observed[type + 'pairBefore'] = before;
            await snapshot(
                type + '-two-group-custom-footers',
                [a, b].filter((key) => key === b || before.a)
            );
            assert.deepEqual(before, { a: true, b: true, events: [] }, 'Opening group B leaves group A open and untouched.');
            await action(b, 'accept').click();
            await overlay(b).waitFor({ state: 'hidden' });
            assert.equal(await overlay(a).isVisible(), true);
            assert.deepEqual(await events(), [b + ':accept', b + ':hide:accept'], 'Only the chosen group invokes its callback and closes while the async result is pending.');
            await snapshot(type + '-async-b-closed-a-visible', [a]);
            await page.evaluate((key) => window.confirmFixture.resolve(key), b);
            await settle();
            assert.deepEqual(await events(), [b + ':accept', b + ':hide:accept', b + ':done']);
            await action(a, 'reject').click();
            await overlay(a).waitFor({ state: 'hidden' });
            assert.deepEqual(await events(), [b + ':accept', b + ':hide:accept', b + ':done', a + ':reject', a + ':hide:reject']);
        });

        await check(type + '-handle-hides-only-its-group', async () => {
            const a = type + 'A';
            const b = type + 'B';

            await openPair(type);
            const before = { a: await overlay(a).isVisible(), b: await overlay(b).isVisible() };

            await action(b, 'service-hide').click();
            await settle();
            const after = { a: await overlay(a).isVisible(), b: await overlay(b).isVisible(), events: await events() };

            observed[type + 'handleHide'] = { before, after };
            await snapshot(
                type + '-b-handle-hide',
                [a, b].filter((key) => (key === a ? after.a : after.b))
            );
            assert.equal(after.b, false, 'The return handle hides its own requested group.');
            assert.equal(after.a, true, 'A different open group is not hidden.');
            assert.deepEqual(before, { a: true, b: true });
            assert.deepEqual(after.events, [b + ':hide:' + (type === 'd' ? 'cancel' : 'hide')]);
        });
    }

    await check('popup-handle-follows-explicit-group-retarget', async () => {
        await page.locator('#launch-popup-A').click();
        await verifyTemplate('pA');
        await page.locator('#launch-retargeted-popup-B').click();
        await verifyTemplate('pB');
        await action('pB', 'service-hide').click();
        await settle();
        const after = { a: await overlay('pA').isVisible(), b: await overlay('pB').isVisible(), events: await events() };

        observed.retargetedHandle = after;
        assert.deepEqual(after, { a: true, b: false, events: ['pB:hide:hide'] });
        await page.evaluate(() => window.confirmFixture.hide('pB'));
        await settle();
        assert.equal(await overlay('pA').isVisible(), true);
        assert.deepEqual(await events(), ['pB:hide:hide'], 'A stale handle cannot invoke onHide again or close the other group.');
        await page.locator('#launch-popup-B').click();
        await verifyTemplate('pB');
        await page.evaluate(() => window.confirmFixture.hide('pA'));
        await overlay('pA').waitFor({ state: 'hidden' });
        await page.evaluate(() => window.confirmFixture.hide('pA'));
        await settle();
        assert.equal(await overlay('pB').isVisible(), true);
        assert.deepEqual(await events(), ['pB:hide:hide', 'pA:hide:hide']);
    });

    await check('direct-confirm-ref-keeps-own-route', async () => {
        for (const [type, reason] of [
            ['d', 'cancel'],
            ['p', 'hide']
        ]) {
            const a = type + 'A';
            const b = type + 'B';

            await page.evaluate((kind) => window.confirmFixture.direct(kind, 'A'), type);
            await verifyTemplate(a);
            await page.evaluate((kind) => window.confirmFixture.direct(kind, 'B'), type);
            await verifyTemplate(b);
            assert.equal(await overlay(a).isVisible(), true);
            await page.evaluate((key) => window.confirmFixture.hideDirect(key), b);
            await overlay(b).waitFor({ state: 'hidden' });
            assert.equal(await overlay(a).isVisible(), true);
            await page.evaluate((key) => window.confirmFixture.hideDirect(key), a);
            await overlay(a).waitFor({ state: 'hidden' });
            assert.deepEqual((await events()).slice(-2), [b + ':hide:' + reason, a + ':hide:' + reason]);
        }
    });

    await check('reentrant-handle-preserves-choice-and-one-hide', async () => {
        for (const [type, choice] of [
            ['d', 'accept'],
            ['d', 'reject'],
            ['p', 'accept'],
            ['p', 'reject']
        ]) {
            const b = type + 'B';
            const eventCount = (await events()).length;

            await page.evaluate((kind) => window.confirmFixture.reentrant(kind, 'B'), type);
            await verifyTemplate(b);

            if (choice === 'accept') {
                await snapshot(type + '-reentrant-custom-footer', [b]);
            }

            await action(b, choice).click();
            await overlay(b).waitFor({ state: 'hidden' });
            assert.deepEqual((await events()).slice(eventCount), [b + ':' + choice, b + ':hide:' + choice]);

            if (choice === 'accept') {
                await page.evaluate((key) => window.confirmFixture.resolve(key), b);
                await settle();
                assert.deepEqual((await events()).slice(eventCount), [b + ':accept', b + ':hide:accept', b + ':done']);
            }
        }
    });

    return { mode, scheme, checks, failures, errors, images, frames, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-confirmation-groups', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 1060, height: 640 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);

        return { theme: base.theme, scheme: base.scheme, match: JSON.stringify(base.images) === JSON.stringify(runtime?.images) };
    });
const summary = {
    contexts: report.length,
    attempted: report.length * 7,
    passed: report.reduce((total, row) => total + row.checks.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ match }) => match).length,
    pairs,
    failures: report.filter(({ failures, errors }) => failures.length || errors.length).map(({ theme, mode, scheme, failures, errors, observed }) => ({ theme, mode, scheme, failures, errors, observed }))
};

if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }) + '\n');
assert.equal(summary.passed, summary.attempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
