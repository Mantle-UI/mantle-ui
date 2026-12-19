/* Packed SpeedDial and SplitButton lifecycle, authoring, focus, and viewport geometry. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;

assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS to an evidence directory');
await mkdir(directory, { recursive: true });

const fixture = `
import React,{createElement as h,cloneElement,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {SpeedDial} from '@mantle-ui/react/speeddial';
import {SplitButton} from '@mantle-ui/react/splitbutton';
IMPORT_PRESET
const styles=document.createElement('style');styles.textContent='body{margin:0;font:15px system-ui}.screen{margin:16px;max-width:910px}.row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.diagram{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}.play{position:relative;min-width:0;height:188px;border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px}.play h2{margin:8px;font-size:15px}.outside{margin:0 12px}.edgebox{position:fixed;right:10px;bottom:18px;width:222px;height:56px;padding:5px;display:flex;justify-content:flex-end;align-items:center;overflow:hidden;border:1px solid var(--mantle-surface-border,#aaa);border-radius:8px;z-index:101}.narrow .screen{margin:6px}.narrow .diagram{grid-template-columns:repeat(2,minmax(0,1fr))}.tape{min-height:22px;font-family:monospace;font-size:12px}';document.head.append(styles);
const glyph=(id,d='M2 7h10v2H2zM7 2h2v12H7z')=>h('svg',{viewBox:'0 0 16 16',width:16,height:16,'aria-hidden':true,'data-glyph':id},h('path',{d,fill:'currentColor'}));
class Boundary extends React.Component {
 constructor(props){super(props);this.state={error:null};}
 static getDerivedStateFromError(error){return {error:error.message};}
 render(){return this.state.error?h('output',{id:'visible-error'},this.state.error):this.props.children;}
}
function App(){
 const [controlled,C]=useState(false),[steady,S]=useState(false),[splitVisible,V]=useState(true),[loading,L]=useState(false),[mountHidden,H]=useState(false),[showHidden,HH]=useState(false),[events,E]=useState([]);
 useEffect(()=>{const toggle=()=>V(v=>!v);window.addEventListener('fixture:toggle-visible',toggle);return ()=>window.removeEventListener('fixture:toggle-visible',toggle);},[]);
 const log=(event)=>E(old=>[...old,event]);
 const button=(id,label,onClick)=>h('button',{id,type:'button',onClick},label);
 const make=(key,label)=>({label,icon:glyph(key),command:()=>log(key)});
 const authored={...make('authored','Author icon'),template:(_item,options)=>cloneElement(options.element,{'data-author-item':'yes'},glyph('author-item','M8 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'))};
 const first=[authored,make('second','Second action'),{...make('blocked','Disabled action'),disabled:true},make('last','Fourth action')];
 const extra=[make('extra-one','Extra one'),make('extra-two','Extra two'),make('extra-three','Extra three'),make('extra-four','Extra four')];
 const diagram=(title,...children)=>h('section',{className:'play'},h('h2',null,title),...children);
 const splitItem={label:'Send signed copy',template:(item,options)=>cloneElement(options.element,{'data-template':'signed-copy'}),command:()=>log('signed-copy')};
 const splitOptions={id:'split-edge',visible:splitVisible,label:'Send',size:'small',loading,loadingIcon:glyph('loading','M3 3h10v10H3z'),dropdownIcon:glyph('author-drop','M2 5l6 7 6-7z'),buttonTemplate:()=>h('span',{'data-template':'primary-label'},'Send'),onClick:()=>log('send'),onShow:()=>log('split-open'),onHide:()=>log('split-close'),
 menuButtonProps:{'aria-label':'Send alternatives'},model:[splitItem,{label:'Never send',disabled:true,command:()=>log('bad-send')}],menuStyle:{width:205}};
 return h(Card,{id:'canvas',className:'screen',title:'SpeedDial and SplitButton lifecycle'},
 h('div',{className:'row'},button('outside-probe','Click outside',()=>log('outside')),button('toggle-loading','Toggle loading',()=>L(v=>!v)),button('toggle-split-visible','Toggle SplitButton visibility',()=>V(v=>!v)),h('output',{id:'counts',className:'tape'},JSON.stringify(events))),
 h('div',{className:'diagram'},
 diagram('Controlled quarter circle',h(SpeedDial,{id:'quarter',visible:controlled,onVisibleChange:v=>{C(v);log('quarter:'+v)},onShow:()=>log('quarter-open'),onHide:()=>log('quarter-close'),mask:true,hideOnClickOutside:true,model:first,type:'quarter-circle',direction:'up-left',radius:88,style:{right:9,bottom:9},showIcon:glyph('author-show'),hideIcon:glyph('author-hide','M2 7h12v2H2z'),'aria-label':'Controlled dial'})),
 diagram('Uncontrolled circle',h(SpeedDial,{id:'circle',model:extra,type:'circle',radius:56,style:{left:'calc(50% - 24px)',top:75},mask:true,'aria-label':'Circle dial'})),
 diagram('Controlled semi-circle, sticky',h(SpeedDial,{id:'semi',visible:steady,onVisibleChange:S,hideOnClickOutside:false,model:extra.slice(0,3),type:'semi-circle',direction:'up',radius:46,style:{left:'calc(50% - 24px)',bottom:15},'aria-label':'Sticky dial'}))),
 h('div',{className:'row'},button('mount-hidden','Mount initially hidden SplitButton',()=>H(true)),button('show-hidden','Show mounted SplitButton',()=>HH(true))),
 mountHidden&&h(Boundary,null,h(SplitButton,{id:'initially-hidden',label:'Initially hidden',visible:showHidden,model:[splitItem]})),
 h('div',{className:'edgebox',id:'clip-bin'},h(SplitButton,splitOptions)));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

const expanded = (locator) => locator.getAttribute('aria-expanded').then((value) => value === 'true');
const actions = (page) => page.locator('#counts').textContent().then(JSON.parse);

const hit = (locator) =>
    locator.evaluate((element) => {
        const { left, top, width, height } = element.getBoundingClientRect();
        const target = document.elementFromPoint(left + width / 2, top + height / 2);

        return { reachesTrigger: target === element || element.contains(target), interceptedBy: target?.tagName };
    });

async function radial(page, id) {
    return page.locator('#' + id).evaluate((dial) => {
        const button = dial.querySelector('button').getBoundingClientRect();
        const cx = button.x + button.width / 2;
        const cy = button.y + button.height / 2;

        return [...dial.querySelectorAll('li.p-speeddial-item')].map((item) => {
            const rect = item.getBoundingClientRect();
            const x = rect.x + rect.width / 2 - cx;
            const y = rect.y + rect.height / 2 - cy;

            return { x, y, radius: Math.hypot(x, y), visible: rect.width > 0 && rect.height > 0 };
        });
    });
}

async function verify(page, url, mode, scheme, theme) {
    const screenshots = [];
    const findings = [];
    const errors = [];
    const recorded = {};

    const capture = async (state) => {
        const name = [theme, mode, scheme, state].join('-') + '.png';

        await page.screenshot({ path: join(directory, name) });
        screenshots.push(name);
    };

    page.on('pageerror', (error) => errors.push({ message: error.message, stack: error.stack }));
    await page.goto(url);

    const quarter = page.getByRole('button', { name: 'Controlled dial' });
    const circle = page.getByRole('button', { name: 'Circle dial' });
    const semi = page.getByRole('button', { name: 'Sticky dial' });
    const trigger = page.getByRole('button', { name: 'Send alternatives' });
    const primary = page.getByRole('button', { name: 'Send', exact: true });
    const overlay = page.locator('#split-edge_overlay');
    const outside = page.locator('#outside-probe');

    await quarter.waitFor();
    await page.locator('#canvas').evaluate((surface) => {
        document.body.style.backgroundColor = getComputedStyle(surface).backgroundColor;
    });
    assert.equal(await quarter.locator('[data-glyph=author-show]').count(), 1);
    await quarter.click();
    assert.equal(await expanded(quarter), true);
    assert.equal(await quarter.locator('[data-glyph=author-hide]').count(), 1);
    const authored = page.locator('#quarter [data-author-item=yes]');

    await authored.waitFor();
    recorded.quarter = await radial(page, 'quarter');
    assert.equal(recorded.quarter.length, 4);

    if (!recorded.quarter.every(({ x, y, radius, visible }) => visible && x <= 2 && y <= 2 && Math.abs(radius - 88) < 4)) {
        findings.push({ kind: 'quarter-radial-geometry-mismatch', expectedRadius: 88, positions: recorded.quarter });
    }

    recorded.quarterHit = await hit(quarter);

    if (!recorded.quarterHit.reachesTrigger) {
        findings.push({ kind: 'quarter-radial-list-intercepts-trigger', ...recorded.quarterHit });
    }

    if (recorded.quarterHit.reachesTrigger) {
        await quarter.click();
        assert.equal(await expanded(quarter), false, 'The same radial trigger closes the open menu by pointer.');
        await quarter.click();
        assert.equal(await expanded(quarter), true, 'An actual pointer can reopen the same trigger.');
    }

    await capture('quarter-authored-open');
    const mask = page.locator('#quarter').locator('..').locator('.p-speeddial-mask');

    assert.ok(await mask.isVisible());
    await outside.click();

    if (await expanded(quarter)) {
        findings.push({ kind: 'controlled-dial-outside-click-ignored', maskVisible: await mask.isVisible(), events: await actions(page) });
        await quarter.press('Escape');
    }

    assert.equal(await expanded(quarter), false);
    await quarter.click();
    await authored.click();
    assert.equal(await expanded(quarter), false);
    assert.equal((await actions(page)).filter((event) => event === 'authored').length, 1);
    await quarter.click();
    const disabledItem = await page.locator('#quarter [aria-label="Disabled action"]').boundingBox();

    assert.ok(disabledItem);
    await page.mouse.click(disabledItem.x + disabledItem.width / 2, disabledItem.y + disabledItem.height / 2);
    assert.equal((await actions(page)).includes('blocked'), false);
    assert.equal(await expanded(quarter), true);
    await page.locator('#quarter [aria-label="Second action"]').click();
    assert.equal((await actions(page)).filter((event) => event === 'second').length, 1);
    assert.equal(await expanded(quarter), false);

    await circle.click();
    recorded.circle = await radial(page, 'circle');
    assert.equal(recorded.circle.length, 4);

    if (!recorded.circle.every(({ radius }) => Math.abs(radius - 56) < 4)) {
        findings.push({ kind: 'circle-radial-geometry-mismatch', expectedRadius: 56, positions: recorded.circle });
    }

    assert.ok(recorded.circle.some(({ x }) => x > 40) && recorded.circle.some(({ x }) => x < -40));
    assert.ok(recorded.circle.some(({ y }) => y > 40) && recorded.circle.some(({ y }) => y < -40));
    await capture('uncontrolled-circle-open');
    await outside.click();
    assert.equal(await expanded(circle), false, 'Uncontrolled outside dismiss remains supported.');

    await semi.click();
    recorded.semi = await radial(page, 'semi');
    assert.equal(recorded.semi.length, 3);

    if (!recorded.semi.every(({ y, radius }) => y <= 2 && Math.abs(radius - 46) < 4)) {
        findings.push({ kind: 'semicircle-radial-geometry-mismatch', expectedRadius: 46, positions: recorded.semi });
    }

    await outside.click();
    assert.equal(await expanded(semi), true);
    await capture('sticky-semicircle-outside');
    recorded.semiHit = await hit(semi);

    if (!recorded.semiHit.reachesTrigger) {
        findings.push({ kind: 'semi-radial-list-intercepts-trigger', ...recorded.semiHit });
        await semi.press('Escape');
    } else {
        await semi.click();
    }

    assert.equal(await expanded(semi), false);

    await page.setViewportSize({ width: 390, height: 660 });
    await page.locator('body').evaluate((body) => body.classList.add('narrow'));
    assert.equal(await primary.locator('[data-template=primary-label]').count(), 1);
    assert.equal(await trigger.locator('[data-glyph=author-drop]').count(), 1);
    await page.locator('#toggle-loading').click();
    assert.ok(await primary.isDisabled());
    assert.ok(await trigger.isEnabled());
    assert.equal(await primary.locator('[data-glyph=loading]').count(), 1);
    await trigger.click();
    await overlay.waitFor();
    assert.equal(await expanded(trigger), true);
    const menuBox = await overlay.boundingBox();
    const clipBox = await page.locator('#clip-bin').boundingBox();

    assert.ok(menuBox && clipBox);
    recorded.overlay = { menuBox, clipBox, appPortal: await overlay.evaluate((menu) => menu.parentElement === document.body) };
    assert.equal(recorded.overlay.appPortal, true, 'The popup uses the default document portal.');

    if (menuBox.x < -1 || menuBox.x + menuBox.width > 391 || menuBox.y < -1 || menuBox.y + menuBox.height > 661) {
        findings.push({ kind: 'splitbody-portal-clips-on-narrow-edge', menuBox, clipBox });
    }

    assert.ok(menuBox.y < clipBox.y, 'Bottom-edge menu is not confined to the clipping container.');
    await capture('splitbutton-loading-narrow-portal');
    const customItem = overlay.locator('[data-template=signed-copy]');

    await customItem.waitFor();
    await customItem.click();
    await overlay.waitFor({ state: 'hidden' });
    assert.equal((await actions(page)).filter((event) => event === 'signed-copy').length, 1);
    assert.ok((await actions(page)).includes('split-open'));
    assert.ok((await actions(page)).includes('split-close'));

    await page.locator('#toggle-loading').click();
    await primary.click();
    assert.equal((await actions(page)).filter((event) => event === 'send').length, 1);
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await overlay.waitFor();
    await page.keyboard.press('Escape');
    await overlay.waitFor({ state: 'hidden' });
    const active = await trigger.evaluate((element) => document.activeElement === element);

    assert.equal(active, true);
    await capture('splitbutton-escape-focus-return');

    await trigger.click();
    await overlay.waitFor();
    await page.evaluate(() => window.dispatchEvent(new Event('fixture:toggle-visible')));
    await overlay.waitFor({ state: 'hidden' });
    assert.equal(await trigger.count(), 0);
    await page.evaluate(() => window.dispatchEvent(new Event('fixture:toggle-visible')));
    await trigger.waitFor();
    recorded.expandedAfterRestore = await expanded(trigger);

    if (recorded.expandedAfterRestore) {
        findings.push({ kind: 'split-visible-restore-stale-expanded' });
    }

    await trigger.click();

    if (!(await expanded(trigger))) {
        findings.push({ kind: 'split-visible-restore-first-open-noop' });
        await trigger.click();
    }

    await overlay.waitFor();
    await capture('splitbutton-visible-restored-and-reopened');
    await page.keyboard.press('Escape');
    await overlay.waitFor({ state: 'hidden' });

    await page.locator('#mount-hidden').click();
    const captured = page.locator('#visible-error');

    await page.evaluate(() => new Promise(requestAnimationFrame));

    if (await captured.count()) {
        findings.push({ kind: 'split-initially-hidden-effect-throws', message: await captured.textContent() });
        await capture('splitbutton-initially-hidden-error');
    } else {
        assert.equal(await page.locator('#initially-hidden').count(), 0);
        await page.locator('#show-hidden').click();
        await page.locator('#initially-hidden').waitFor();
        await capture('splitbutton-initially-hidden-shown');
    }

    for (const error of errors) {
        findings.push({ kind: 'lifecycle-browser-error', ...error });
    }

    return { screenshots, findings, recorded };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'speeddial-splitbutton-lifecycle', pageOptions: { viewport: { width: 980, height: 740 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, screenshots: report.reduce((total, row) => total + row.screenshots.length, 0), findings }) + '\n');

if (process.env.MANTLE_TEST_SPEED_SPLIT_OBSERVE !== '1') {
    const lifecycle = findings.filter(({ kind }) => !kind.endsWith('-radial-geometry-mismatch'));

    assert.deepEqual(lifecycle, []);

    if (process.env.MANTLE_TEST_SPEED_DIAL_ENFORCE_GEOMETRY === '1') {
        assert.deepEqual(findings, []);
    }
}
