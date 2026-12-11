import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
const oldPackage = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS to an audit directory.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable), 'Use explicit non-Edge Chromium.');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(output, { recursive: true });

const css = [
    'html,body{margin:0;background:var(--audit-surface,#fff)}',
    '#scene{font:14px Arial,sans-serif;display:grid;grid-template-columns:repeat(2,340px);gap:10px;padding:20px;width:max-content;}',
    '.probe{min-height:44px;padding:9px;}',
    '.probe[data-case=overflow] > div,.probe[data-case=rtl] > div{width:181px;}',
    '.template-icon{height:13px;width:13px;flex:none;fill:currentColor;}',
    '.target{position:absolute;width:0;height:0;top:0;left:0;}',
    '.anchor,.heading{position:absolute;opacity:0;width:3px;height:3px;padding:0;left:2px;top:2px;}',
    '.heading{pointer-events:none;}',
    '.anchor[data-end]{left:7px;}',
    '#case-css [data-p-highlight=true] > [data-action]{--mantle-tabmenu-item-active-background:rgb(18,86,67);--mantle-tabmenu-item-active-color:rgb(248,251,188);--mantle-tabmenu-item-active-border-color:rgb(239,185,61);}',
    '.app-unstyled a[role=menuitem]{background:black;color:white;}'
].join('');

const fixture = `
import React,{createElement as h,cloneElement,useEffect,useRef,useState} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {TabMenu} from '@mantle-ui/react/tabmenu';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent=${JSON.stringify(css)}; document.head.append(styles);
window.tabAudit={versions:[React.version,ReactDOM.version],events:{},api:{}};
const glyph=(name)=>h('svg',{className:'template-icon',viewBox:'0 0 16 16','aria-hidden':'true','data-glyph':name},h('path',{d:'M1 7h14v2H1z'}));
const override={item:{activeBackground:'rgb(18,86,67)',activeColor:'rgb(248,251,188)',activeBorderColor:'rgb(239,185,61)'}};
function Field({id,initial=0,mode='controlled',rtl=false,wide=false,custom=false,plain=false,scoped=false,itemsDefault=false,hide=0}){
 const ref=useRef(null);
 const [active,setActive]=useState(initial);
 const [visible,setVisible]=useState(true);
 const [present,setPresent]=useState(true);
 useEffect(()=>{
   window.tabAudit.api[id]={setActive,setVisible,setPresent,getElement:()=>ref.current.getElement().getAttribute('data-audit-root')};
 },[id]);
 const events=()=>window.tabAudit.events[id] ||= [];
 const option=(label,key,options={})=>({id:id+'-'+key,label,command:e=>events().push(['command',e.item.id,e.originalEvent.type]),...options});
 const basic=[
   option('Summary','first',{icon:()=>glyph('summary'),visible:hide!==1||visible}),
   option('Blocked','blocked',{disabled:true}),
   option('Hidden','hidden',{visible:false}),
   option('History','last',{visible:hide!==3||visible})
 ];
 const long=['Summary alpha','Reports bravo','Inventory charlie','Devices delta','Metrics echo','Final foxtrot'].map((label,index)=>option(label,'wide-'+index));
 const nav=[option('Hash Link','hash',{url:'#route-'+id,target:'_self'}),option('Programmatic','command',{command:(e)=>{events().push(['command',e.item.id,e.originalEvent.type]);window.location.hash='command-'+id;}})];
 const styled=custom?[option('Summary','first',{template:(item,options)=>cloneElement(options.element,{'data-rendered':'first','data-active':String(options.active)},glyph('custom'),h('span',{className:options.labelClassName},item.label))}),...basic.slice(1)]:basic;
 const list=mode==='nav'?nav:wide?long:itemsDefault?[]:styled;
 const pt={
   root:{'data-audit-root':id},
   menu:{'data-menu':id},
   action:({context})=>({'data-action':context.item.id}),
   menuitem:({context})=>({'data-option-index':String(context.index)}),
   inkbar:{'data-ink':id}
 };
 return h('section',{className:'probe',id:'case-'+id,'data-case':id,dir:rtl?'rtl':undefined},
   h('span',{className:'heading',id:'title-'+id},'Navigation '+id),
   h(TabMenu,{ref,id:'root-'+id,model:present?list:null,ariaLabelledBy:'title-'+id,activeIndex:mode==='controlled'?active:initial,
     onTabChange:mode==='controlled'?e=>{events().push(['select',e.value.id,e.index,e.originalEvent.type]);setActive(e.index);}:undefined,
     pt,unstyled:plain||undefined,className:plain?'app-unstyled':undefined,dt:scoped?override:undefined}));
}
function Scene(){
 return h('main',{id:'scene'},h('button',{className:'anchor',id:'before',type:'button'},'Before'),
  h(Field,{id:'main'}),h('button',{className:'anchor',id:'after','data-end':true,type:'button'},'After'),
  h(Field,{id:'uncontrolled',mode:'basic',initial:3}),
  h(Field,{id:'custom',custom:true}),
  h(Field,{id:'overflow',wide:true}),
  h(Field,{id:'rtl',wide:true,rtl:true}),
  h(Field,{id:'css'}),h(Field,{id:'dt',scoped:true}),
  h(Field,{id:'plain',plain:true}),
  h(Field,{id:'route',mode:'nav'}),
  h(Field,{id:'empty',itemsDefault:true}),h(Field,{id:'hidden-current',hide:1}),
  h('i',{className:'target',id:'route-route'}),h('i',{className:'target',id:'command-route'}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const surfaces = new Map();

function rgb(value) {
    const values = value.match(/[\d.]+/g)?.map(Number);
    assert.ok(values?.length >= 3, 'Expected resolved sRGB color: ' + value);
    const scale = value.startsWith('color(srgb ') ? 255 : 1;
    return [scale * values[0], scale * values[1], scale * values[2], values[3] ?? 1];
}

function compose(top, bottom) {
    return top.slice(0, 3).map((value, index) => top[3] * value + (1 - top[3]) * bottom[index]);
}

function luminance(color) {
    return color.slice(0, 3).reduce((sum, value, index) => {
        const channel = value / 255;
        const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        return sum + linear * [0.2126, 0.7152, 0.0722][index];
    }, 0);
}

function ratio(foreground, background) {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    const paint = {};
    const contrast = [];
    const checks = [];
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#scene').waitFor();
    assert.deepEqual(await page.evaluate(() => window.tabAudit.versions), ['19.3.1', '19.3.1']);
    await page.evaluate(() => document.fonts.ready);

    const mark = [theme, scheme, mode].join('-');
    const key = [theme, scheme].join('/');
    if (mode !== 'runtime') {
        const surface = await page.evaluate((historical) => {
            const probe = document.createElement('span');
            probe.style.color = historical ? 'var(--surface-ground, Canvas)' : 'var(--mantle-surface-ground, Canvas)';
            document.body.append(probe);
            const color = getComputedStyle(probe).color;
            probe.remove();
            return color;
        }, oldPackage);
        surfaces.set(key, surface);
    }
    const surface = surfaces.get(key);
    assert.ok(surface, 'The same authored theme canvas is required in both routes.');
    await page.evaluate((color) => document.documentElement.style.setProperty('--audit-surface', color), surface);

    const row = (id) => page.locator('#case-' + id);
    const menu = (id) => row(id).getByRole('menubar', { name: 'Navigation ' + id });
    const action = (id, name) => menu(id).getByRole('menuitem', { name, exact: true });
    const before = page.locator('#before');
    const after = page.locator('#after');
    const selected = (button) => button.evaluate((element) => element.parentElement.hasAttribute('data-p-highlight') && element.parentElement.getAttribute('data-p-highlight') === 'true');
    const focused = (button) => button.evaluate((element) => element === document.activeElement && element.matches(':focus-visible'));
    const quiet = async () => {
        await before.click();
        await page.mouse.move(755, 640);
    };
    const positionFocus = async (button) => {
        await before.focus();
        await page.keyboard.press('Tab');
        await button.focus();
        assert.equal(await focused(button), true);
    };
    const later = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const check = (label) => checks.push(label);
    const snapshot = async (label, node) => {
        await later();
        const file = mark + '-' + label + '.png';
        const bytes = await node.screenshot({ path: path.join(output, file) });
        snapshots[label] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    };
    const capture = async (label, button) => {
        await later();
        const values = await button.evaluate((node) => {
            const css = getComputedStyle(node);
            const item = node.parentElement;
            const label = node.querySelector('.p-menuitem-text') ?? node;
            const root = item.parentElement.parentElement;
            return {
                color: getComputedStyle(label).color,
                rootColor: css.color,
                background: css.backgroundColor,
                menuBackground: getComputedStyle(item.parentElement).backgroundColor,
                rootBackground: getComputedStyle(root).backgroundColor,
                border: [css.borderBottomColor, css.borderBottomWidth],
                opacity: [css.opacity, getComputedStyle(item).opacity],
                padding: css.padding,
                outline: [css.outlineColor, css.outlineWidth, css.outlineStyle, css.outlineOffset],
                shadow: css.boxShadow,
                direction: css.direction,
                geometry: [node.getBoundingClientRect().width, node.getBoundingClientRect().height, root.scrollLeft],
                active: item.getAttribute('data-p-highlight') === 'true',
                disabled: item.getAttribute('aria-disabled') === 'true',
                hover: node.matches(':hover'),
                pressed: node.matches(':active'),
                focus: node === document.activeElement && node.matches(':focus-visible')
            };
        });
        paint[label] = values;
        if (!values.disabled && !label.startsWith('forced')) {
            const rootBackground = compose(rgb(values.rootBackground), rgb(surface));
            const menuBackground = compose(rgb(values.menuBackground), rootBackground);
            const background = compose(rgb(values.background), menuBackground);
            contrast.push({ label, actual: ratio(compose(rgb(values.color), background), background), fg: values.color, bg: values.background, surface });
        }
        return values;
    };
    const events = (id) => page.evaluate((name) => window.tabAudit.events[name] ?? [], id);
    const mainFirst = action('main', 'Summary');
    const mainLast = action('main', 'History');
    const mainDisabled = action('main', 'Blocked');
    await menu('main').waitFor();
    assert.equal(await page.evaluate(() => window.tabAudit.api.main.getElement()), 'main');
    assert.equal(await menu('main').getByRole('menuitem').count(), 3);
    assert.equal(await action('main', 'Hidden').count(), 0);
    assert.equal(await mainDisabled.evaluate((node) => node.closest('li').getAttribute('aria-disabled')), 'true');
    assert.equal(await mainLast.getAttribute('data-action'), 'main-last');
    assert.equal(await mainLast.evaluate((node) => node.parentElement.getAttribute('data-option-index')), '3');
    assert.match(await menu('main').ariaSnapshot(), /menubar "Navigation main"/);
    assert.equal(await selected(mainFirst), true);
    assert.equal(await selected(mainLast), false);
    await quiet();
    await capture('selected-rest', mainFirst);
    await capture('unselected-rest', mainLast);
    await capture('disabled-rest', mainDisabled);
    await snapshot('rest', row('main'));

    for (const [label, target] of [
        ['unselected', mainLast],
        ['selected', mainFirst]
    ]) {
        await target.hover();
        assert.equal((await capture(label + '-hover', target)).hover, true);
        await snapshot(label + '-hover', row('main'));
        await page.mouse.down();
        assert.equal((await capture(label + '-pointer-held', target)).pressed, true);
        await snapshot(label + '-pointer-held', row('main'));
        await page.mouse.move(755, 640);
        await page.mouse.up();
        assert.deepEqual(await events('main'), []);
    }
    check('browser role and item contract, hidden/disabled attrs, active/nonactive hover and held pointer');

    const disabledBox = await mainDisabled.boundingBox();
    await page.mouse.click(disabledBox.x + disabledBox.width / 2, disabledBox.y + disabledBox.height / 2);
    assert.deepEqual(await events('main'), []);
    await quiet();
    await before.focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(mainFirst), true);
    await capture('selected-keyboard-focus', mainFirst);
    await snapshot('selected-keyboard-focus', row('main'));
    await page.keyboard.press('ArrowRight');
    assert.equal(await focused(mainLast), true);
    assert.equal(await selected(mainFirst), true);
    assert.equal(await selected(mainLast), false);
    await capture('unselected-keyboard-focus', mainLast);
    await snapshot('unselected-keyboard-focus', row('main'));
    await page.keyboard.press('Home');
    assert.equal(await focused(mainFirst), true);
    await page.keyboard.press('End');
    assert.equal(await focused(mainLast), true);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focused(mainFirst), true);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    assert.equal(await selected(mainLast), true);
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    assert.equal(await selected(mainFirst), true);
    await page.keyboard.press('End');
    await page.keyboard.press('NumpadEnter');
    assert.equal(await selected(mainLast), true);
    await page.keyboard.press('Tab');
    assert.equal(await after.evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focused(mainLast), true);
    assert.deepEqual(await events('main'), [
        ['command', 'main-last', 'keydown'],
        ['select', 'main-last', 3, 'keydown'],
        ['command', 'main-first', 'keydown'],
        ['select', 'main-first', 0, 'keydown'],
        ['command', 'main-last', 'keydown'],
        ['select', 'main-last', 3, 'keydown']
    ]);
    await mainFirst.click();
    assert.equal(await selected(mainFirst), true);
    await page.evaluate(() => window.tabAudit.api.main.setActive(3));
    await page.waitForFunction(() => document.querySelector('[data-action=main-last]').parentElement.getAttribute('data-p-highlight') === 'true');
    const ink = await row('main')
        .locator('[data-ink]')
        .evaluate((node) => ({ inline: Number.parseFloat(node.style.width), display: getComputedStyle(node).display }));
    assert.ok(ink.inline > 0);
    check('documented Tab/arrows/Home/End/Enter/Space, disabled skip, proper active index/callback/inkbar updates');

    const basicFirst = action('uncontrolled', 'Summary');
    const basicLast = action('uncontrolled', 'History');
    assert.equal(await selected(basicLast), true);
    await basicFirst.click();
    assert.equal(await selected(basicFirst), true);
    assert.deepEqual(await events('uncontrolled'), [['command', 'uncontrolled-first', 'click']]);
    const customFirst = action('custom', 'Summary');
    const customLast = action('custom', 'History');
    assert.equal(await customFirst.getAttribute('data-rendered'), 'first');
    assert.equal(await customFirst.getAttribute('data-active'), 'true');
    assert.equal(await customFirst.locator('[data-glyph=custom]').getAttribute('aria-hidden'), 'true');
    await customLast.click();
    assert.equal(await customFirst.getAttribute('data-active'), 'false');
    await customFirst.click();
    assert.equal(await customFirst.getAttribute('data-active'), 'true');
    await quiet();
    await capture('custom-template', customFirst);
    await snapshot('custom-template', row('custom'));
    assert.equal(await menu('empty').getByRole('menuitem').count(), 0);
    await page.evaluate(() => window.tabAudit.api.empty.setPresent(false));
    await menu('empty').waitFor({ state: 'detached' });
    check('uncontrolled initial index, custom content contract, rerender and empty/null model');

    for (const id of ['overflow', 'rtl']) {
        const entry = action(id, 'Summary alpha');
        const end = action(id, 'Final foxtrot');
        const dimensions = () =>
            row(id)
                .locator('[data-audit-root]')
                .evaluate((node) => ({ client: node.clientWidth, full: node.scrollWidth, offset: node.scrollLeft }));
        assert.ok((await dimensions()).full > (await dimensions()).client);
        await positionFocus(entry);
        await page.keyboard.press('End');
        assert.equal(await focused(end), true);
        const viewport = await dimensions();
        assert.ok(id === 'overflow' ? viewport.offset > 0 : viewport.offset < 0);
        await capture(id + '-last-focus', end);
        await snapshot(id + '-last-focus', row(id));
        await page.keyboard.press('Home');
        assert.equal(await focused(entry), true);
        assert.ok(Math.abs((await dimensions()).offset) <= 2, 'First tab should return to the start, within rounding tolerance.');
    }
    check('LTR and RTL overflow scroll automatically to the real Home/End focus target');

    await quiet();
    const css = await capture('css-override', action('css', 'Summary'));
    const control = await capture('css-companion', action('css', 'History'));
    const dt = await capture('dt-override', action('dt', 'Summary'));
    const companion = await capture('dt-companion', action('dt', 'History'));
    if (!oldPackage) {
        assert.equal(css.background, 'rgb(18, 86, 67)');
        assert.equal(css.color, 'rgb(248, 251, 188)');
        assert.equal(css.border[0], 'rgb(239, 185, 61)');
        if (mode === 'runtime') {
            assert.equal(dt.background, css.background);
            assert.equal(dt.color, css.color);
            assert.equal(dt.border[0], css.border[0]);
        }
        assert.equal(companion.color, control.color);
        assert.equal(companion.background, control.background);
        await snapshot('css-override', row('css'));
    }
    const plain = action('plain', 'Summary');
    assert.equal(await plain.evaluate((node) => node.classList.contains('p-menuitem-link')), false);
    assert.equal(await plain.evaluate((node) => getComputedStyle(node).backgroundColor), 'rgb(0, 0, 0)');
    await action('plain', 'History').click();
    assert.equal(await selected(action('plain', 'History')), true);
    check('CSS and instance DT selected paint overrides with sibling isolation; unstyled remains actionable');

    await quiet();
    await page.emulateMedia({ forcedColors: 'active' });
    await positionFocus(mainLast);
    await capture('forced-keyboard-focus', mainLast);
    await snapshot('forced-keyboard-focus', row('main'));
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    assert.equal(await selected(mainFirst), true);
    await page.emulateMedia({ forcedColors: 'none' });
    check('forced-color browser retains keyboard interaction and recorded physical focus paint');

    const link = action('route', 'Hash Link');
    const command = action('route', 'Programmatic');
    assert.equal(await link.getAttribute('href'), '#route-route');
    assert.equal(await link.getAttribute('target'), '_self');
    await link.click();
    assert.equal(await page.evaluate(() => location.hash), '#route-route');
    await positionFocus(command);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => location.hash), '#command-route');
    await positionFocus(link);
    await page.keyboard.press('Enter');
    observations.keyboardNativeLinkHash = await page.evaluate(() => location.hash);
    assert.deepEqual(await events('route'), [
        ['command', 'route-hash', 'click'],
        ['command', 'route-command', 'keydown'],
        ['command', 'route-hash', 'keydown']
    ]);
    check('actual same-page link pointer navigation, target semantics and programmatic keyboard command');

    assert.deepEqual(errors, []);
    const hiddenFirst = action('hidden-current', 'Summary');
    const hiddenLast = action('hidden-current', 'History');
    await positionFocus(hiddenLast);
    await page.evaluate(() => window.tabAudit.api['hidden-current'].setVisible(false));
    await hiddenFirst.waitFor({ state: 'detached' });
    await page.keyboard.press('Tab');
    observations.hiddenCurrentErrors = [...errors];
    return { surface, checks, observations, ink, snapshots, paint, contrast };
}

const named = oldPackage ? [] : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
if (!oldPackage) {
    assert.equal(named.length, 58);
}
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named.sort()];
const result = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'tabmenu-component-state-matrix',
    presetNames,
    v10CssPath: process.env.MANTLE_TEST_V10_THEME_CSS,
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    pageOptions: { viewport: { width: 770, height: 650 }, deviceScaleFactor: 1 }
});
const pairs = result
    .filter(({ mode }) => mode === 'static')
    .map((css) => {
        const runtime = result.find((row) => row.theme === css.theme && row.scheme === css.scheme && row.mode === 'runtime');
        assert.ok(runtime);
        return {
            theme: css.theme,
            scheme: css.scheme,
            pixels: Object.keys(css.snapshots).filter((label) => css.snapshots[label].sha256 !== runtime.snapshots[label].sha256),
            paint: Object.keys(css.paint).filter((label) => label !== 'dt-override' && JSON.stringify(css.paint[label]) !== JSON.stringify(runtime.paint[label]))
        };
    });
const lowContrast = result.flatMap(({ theme, mode, scheme, contrast }) => contrast.filter(({ actual }) => actual < 4.5).map((entry) => ({ theme, mode, scheme, ...entry })));
const summary = { archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256, contexts: result.length, screenshots: result.reduce((sum, row) => sum + Object.keys(row.snapshots).length, 0), pairs, lowContrast };
await writeFile(path.join(output, 'tabmenu-state-matrix.summary.json'), JSON.stringify(summary, null, 2));
if (!oldPackage) {
    assert.equal(pairs.filter((pair) => pair.paint.length).length, 0, 'Classic/runtime TabMenu computed paint differs.');
}
