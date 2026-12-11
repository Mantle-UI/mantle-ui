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
    'html,body{margin:0;background:var(--audit-surface,#fff);}',
    '#audit{display:grid;grid-template-columns:repeat(2,340px);gap:10px;padding:22px;width:max-content;font:14px Arial,sans-serif;}',
    '.case{display:flex;align-items:center;min-height:42px;padding:8px;isolation:isolate;}',
    '.case[dir=rtl]{justify-content:flex-start;}',
    '#outside{position:fixed;top:3px;left:3px;opacity:0;width:8px;height:8px;padding:0;}',
    '.glyph{width:12px;height:12px;vertical-align:middle;fill:currentColor;}',
    '.custom-glyph{display:inline-flex;align-items:center;gap:6px;}',
    '.custom-empty{outline:2px solid teal;}',
    '.app-unstyled [role=button]{padding:4px 9px;background:midnightblue;color:white;}',
    '.app-unstyled [aria-pressed=true]{background:darkgreen;}',
    '#case-css [data-audit-item][aria-pressed=true]{--mantle-select-button-button-selected-background:rgb(18,86,67);--mantle-select-button-button-selected-color:rgb(248,251,188);--mantle-select-button-label-selected-color:rgb(248,251,188);}'
].join('');

const fixture = `
import React,{createElement as h,useEffect,useRef,useState} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {SelectButton} from '@mantle-ui/react/selectbutton';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent=${JSON.stringify(css)}; document.head.append(styles);
const options=[
 {title:'First',key:'one',name:{id:'one'},locked:false},
 {title:'Blocked',key:'two',name:{id:'two'},locked:true},
 {title:'Last',key:'three',name:{id:'three'},locked:false}
];
const allEnabled=options.map(x=>({...x,locked:false}));
const colors={selectedBackground:'rgb(18,86,67)',selectedColor:'rgb(248,251,188)'};
window.selectAudit={versions:[React.version,ReactDOM.version],events:{},api:{}};
const textOption=(option)=>h('span',{className:'custom-glyph'},h('svg',{className:'glyph','aria-hidden':'true',viewBox:'0 0 16 16'},h('path',{d:'M0 6h16v4H0z'})),option.title);
function Field({id,initial=null,items=options,dir,custom=false,reject=false,object=false,kind,...props}){
 const ref=useRef(null);
 const [value,setValue]=useState(initial);
 useEffect(()=>{
   window.selectAudit.api[id]={setValue,focus:()=>ref.current.focus(),getElement:()=>ref.current.getElement().getAttribute('data-audit-root')};
 },[id]);
 const pt={
    root:{'data-audit-root':id},
    button:({context})=>({'data-audit-item':context.option.key,'data-audit-selected':String(context.selected),'data-audit-disabled':String(context.disabled)}),
    label:{'data-audit-label':id}
 };
 return h('div',{className:'case',id:'case-'+id,dir},
  h(SelectButton,{id:'group-'+id,name:id,ref,value,options:items,optionLabel:'title',optionValue:object?'name':'key',optionDisabled:kind==='fn'?option=>option.locked:'locked',
    'aria-label':'Choices '+id,pt,itemTemplate:custom?textOption:undefined,
    onChange:e=>{
      (window.selectAudit.events[id] ||= []).push({value:e.value,type:e.originalEvent.type,stop:typeof e.stopPropagation,prevent:typeof e.preventDefault,target:e.target});
      if(reject){e.preventDefault();return;}
      setValue(e.value);
    },...props}));
}
function Scene(){
 return h('div',{id:'audit'},
   h('button',{id:'outside',type:'button'},'Before controls'),
   h(Field,{id:'single',initial:'one'}),
   h(Field,{id:'multi',initial:['one'],multiple:true,allowEmpty:false,kind:'fn'}),
   h(Field,{id:'multi-optional',initial:['one'],multiple:true}),
   h(Field,{id:'locked',initial:'one',allowEmpty:false}),
   h(Field,{id:'no-toggle',initial:'one',unselectable:false}),
   h(Field,{id:'disabled',initial:'one',disabled:true}),
   h(Field,{id:'invalid',initial:'one',invalid:true}),
   h(Field,{id:'keyboard',initial:'three',items:allEnabled}),
   h(Field,{id:'roving',initial:'one'}),
   h(Field,{id:'rtl',initial:'three',dir:'rtl',items:allEnabled,custom:true}),
   h(Field,{id:'object',initial:{id:'one',extra:true},object:true,dataKey:'id',custom:true}),
   h(Field,{id:'rejected',reject:true}),
   h(Field,{id:'css',initial:'one'}),
   h(Field,{id:'dt',initial:'one',dt:{button:colors,label:{selectedColor:colors.selectedColor}}}),
   h(Field,{id:'unstyled',initial:'one',unstyled:true,className:'app-unstyled'}),
   h(Field,{id:'empty',items:[],className:'custom-empty',children:h('span',null,'Empty')}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const surfaces = new Map();

function channel(value) {
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function rgba(value) {
    const values = value.match(/[\d.]+/g)?.map(Number);
    assert.ok(values?.length >= 3, 'Expected resolved sRGB color: ' + value);
    return [values[0], values[1], values[2], values[3] ?? 1];
}

function compose(top, bottom) {
    return top.slice(0, 3).map((value, index) => top[3] * value + (1 - top[3]) * bottom[index]);
}

function luminance(color) {
    return color.slice(0, 3).reduce((sum, value, index) => sum + channel(value / 255) * [0.2126, 0.7152, 0.0722][index], 0);
}

function ratio(foreground, background) {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    const paints = {};
    const contrast = [];
    const focusIndicators = [];
    const checks = [];
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#audit').waitFor();
    assert.deepEqual(await page.evaluate(() => window.selectAudit.versions), ['19.3.1', '19.3.1']);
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

    const scene = page.locator('#audit');
    const row = (id) => page.locator('#case-' + id);
    const group = (id) => row(id).getByRole('group', { name: 'Choices ' + id });
    const button = (id, name) => group(id).getByRole('button', { name, exact: true });
    const outside = page.locator('#outside');
    const selected = (id, name) => button(id, name).getAttribute('aria-pressed');
    const events = (id) => page.evaluate((name) => window.selectAudit.events[name] ?? [], id);
    const values = async (id) => (await events(id)).map(({ value }) => value);
    const quiet = async () => {
        await outside.click();
        await page.mouse.move(755, 640);
    };
    const positionFocus = async (button) => {
        await outside.focus();
        await page.keyboard.press('Tab');
        await button.focus();
        assert.equal(await button.evaluate((node) => node === document.activeElement && node.matches(':focus-visible')), true);
    };
    const snapshot = async (label, node = scene) => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const file = mark + '-' + label + '.png';
        const bytes = await node.screenshot({ path: path.join(output, file) });
        snapshots[label] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    };
    const capture = async (label, element) => {
        const style = await element.evaluate((node) => {
            const css = getComputedStyle(node);
            const text = node.querySelector('[data-audit-label], .p-button-label, .custom-glyph');
            const box = node.getBoundingClientRect();
            const parent = node.parentElement.getBoundingClientRect();
            return {
                foreground: getComputedStyle(text ?? node).color,
                background: css.backgroundColor,
                border: css.borderTopColor,
                opacity: css.opacity,
                outline: [css.outlineColor, css.outlineWidth, css.outlineStyle, css.outlineOffset],
                shadow: css.boxShadow,
                radius: [css.borderTopLeftRadius, css.borderTopRightRadius],
                geometry: [box.width, box.height, box.left - parent.left],
                direction: css.direction,
                hover: node.matches(':hover'),
                active: node.matches(':active'),
                keyboardFocus: node.matches(':focus-visible'),
                selected: node.getAttribute('aria-pressed') === 'true',
                disabled: node.getAttribute('aria-disabled') === 'true'
            };
        });
        paints[label] = style;
        if (!style.disabled && !label.startsWith('forced-')) {
            const bg = compose(rgba(style.background), rgba(surface));
            const fg = compose(rgba(style.foreground), bg);
            contrast.push({ label, actual: ratio(fg, bg), foreground: style.foreground, background: style.background, surface });
        }
        if (style.keyboardFocus && label.includes('keyboard-focus')) {
            const [color, width, borderStyle] = style.outline;
            const edge = borderStyle !== 'none' && parseFloat(width) > 0 ? ratio(compose(rgba(color), rgba(surface)), rgba(surface)) : null;
            focusIndicators.push({ label, edge, outline: style.outline, shadow: style.shadow });
        }
        return style;
    };
    const check = (label) => checks.push(label);

    await group('single').waitFor();
    assert.equal(await page.evaluate(() => window.selectAudit.api.single.getElement()), 'single');
    assert.equal(await button('single', 'First').getAttribute('data-audit-selected'), 'true');
    assert.equal(await button('single', 'Blocked').getAttribute('data-audit-disabled'), 'true');
    assert.equal(await button('single', 'Blocked').getAttribute('aria-disabled'), 'true');
    assert.equal(await group('single').locator('[data-audit-label]').count(), 3);
    const tree = await group('single').ariaSnapshot();
    assert.match(tree, /group "Choices single"/);
    assert.match(tree, /button "First" \[pressed\]/);
    assert.match(tree, /button "Blocked" \[disabled\]/);
    assert.match(tree, /button "Last"/);
    check('actual named group, pressable button roles, selected/disabled ARIA, ref and PT option/label contexts');
    const first = button('single', 'First');
    const last = button('single', 'Last');
    const blocked = button('single', 'Blocked');
    await quiet();
    await capture('selected-rest', first);
    await capture('unselected-rest', last);
    await capture('disabled-rest', blocked);
    for (const [id, name] of [
        ['invalid', 'First'],
        ['invalid', 'Last'],
        ['disabled', 'First'],
        ['disabled', 'Last']
    ]) {
        await capture(id + '-' + name.toLowerCase(), button(id, name));
    }
    await snapshot('rest', row('single'));
    await snapshot('invalid', row('invalid'));
    await snapshot('disabled-group', row('disabled'));
    await snapshot('keyboard-rest', row('keyboard'));

    for (const [state, element] of [
        ['unselected', last],
        ['selected', first]
    ]) {
        await element.hover();
        assert.equal((await capture(state + '-hover', element)).hover, true);
        await snapshot(state + '-hover', row('single'));
        await page.mouse.down();
        assert.equal((await capture(state + '-pointer-held', element)).active, true);
        assert.equal(await selected('single', state === 'selected' ? 'First' : 'Last'), state === 'selected' ? 'true' : 'false');
        await snapshot(state + '-pointer-held', row('single'));
        await page.mouse.move(755, 640);
        await page.mouse.up();
        assert.deepEqual(await values('single'), []);
    }
    check('real pointer hover/press on selected and unselected, drag out cancels activation');

    await first.click();
    assert.equal(await selected('single', 'First'), 'false');
    await last.click();
    assert.equal(await selected('single', 'Last'), 'true');
    await page.evaluate(() => window.selectAudit.api.single.setValue('one'));
    await page.waitForFunction(() => document.querySelector('#case-single [data-audit-item=one]').getAttribute('aria-pressed') === 'true');
    assert.equal(await selected('single', 'First'), 'true');
    const actions = await events('single');
    assert.deepEqual(
        actions,
        [null, 'three'].map((value) => ({ value, type: 'click', stop: 'function', prevent: 'function', target: { name: 'single', id: 'group-single', value } }))
    );
    check('controlled single allows empty, selects another option, parent update and change payload');

    await blocked.hover({ force: true });
    await capture('disabled-pointer-hover', blocked);
    for (const [id, name] of [
        ['single', 'Blocked'],
        ['disabled', 'First']
    ]) {
        const target = button(id, name);
        const box = await target.boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await target.focus();
        await page.keyboard.press('Space');
        assert.equal((await events(id)).length, id === 'single' ? 2 : 0);
    }
    check('disabled option and group block real pointer and keyboard activation');

    await button('multi', 'First').click();
    assert.deepEqual(await values('multi'), []);
    await button('multi', 'Last').click();
    await button('multi', 'First').click();
    await button('multi', 'Last').click();
    observations.multipleAllowEmptyFalse = await values('multi');
    await button('multi-optional', 'Last').click();
    await button('multi-optional', 'First').click();
    await button('multi-optional', 'Last').click();
    assert.deepEqual(await values('multi-optional'), [['one', 'three'], ['three'], []]);
    assert.equal(await selected('multi-optional', 'First'), 'false');
    assert.equal(await selected('multi-optional', 'Last'), 'false');
    for (const id of ['locked', 'no-toggle']) {
        await button(id, 'First').click();
        assert.deepEqual(await values(id), []);
        await button(id, 'Last').click();
        assert.deepEqual(await values(id), ['three']);
    }
    check('controlled multi selection/removal, optionDisabled callback, multiple allowEmpty behavior and legacy unselectable');
    await quiet();

    const keyboardFirst = button('keyboard', 'First');
    const keyboardLast = button('keyboard', 'Last');
    await positionFocus(keyboardFirst);
    await page.waitForFunction(() => document.activeElement?.classList.contains('p-focus'));
    await capture('unselected-keyboard-focus', keyboardFirst);
    await snapshot('unselected-keyboard-focus', row('keyboard'));
    await page.keyboard.press('ArrowDown');
    assert.equal(await button('keyboard', 'Blocked').evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('ArrowRight');
    assert.equal(await keyboardLast.evaluate((node) => node === document.activeElement), true);
    assert.equal(await keyboardFirst.getAttribute('tabindex'), '-1');
    assert.equal(await keyboardLast.getAttribute('tabindex'), '0');
    await page.waitForFunction(() => document.activeElement?.classList.contains('p-focus'));
    await capture('selected-keyboard-focus', keyboardLast);
    await snapshot('selected-keyboard-focus', row('keyboard'));
    await page.keyboard.press('ArrowRight');
    assert.equal(await keyboardFirst.evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('ArrowUp');
    assert.equal(await keyboardLast.evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press('Space');
    assert.equal(await selected('keyboard', 'Last'), 'false');
    await page.keyboard.press('Space');
    assert.equal(await selected('keyboard', 'Last'), 'true');
    assert.deepEqual(await values('keyboard'), [null, 'three']);
    observations.enter = await (async () => {
        await page.keyboard.press('Enter');
        return (await values('keyboard')).slice(2);
    })();
    check('real keyboard arrow navigation with wrapping, roving Tab index, documented Space activation');

    await quiet();
    const rtlFirst = button('rtl', 'First');
    const rtlLast = button('rtl', 'Last');
    assert.equal(await rtlFirst.locator('.glyph').getAttribute('aria-hidden'), 'true');
    const rtlFirstStyle = await capture('rtl-first', rtlFirst);
    const rtlLastStyle = await capture('rtl-last', rtlLast);
    assert.equal(rtlFirstStyle.direction, 'rtl');
    assert.ok(rtlFirstStyle.geometry[2] > rtlLastStyle.geometry[2], 'RTL must reverse visual order');
    observations.rtlCorners = [rtlFirstStyle.radius, rtlLastStyle.radius];
    await snapshot('rtl-template', row('rtl'));
    assert.equal(await selected('object', 'First'), 'true');
    await button('object', 'Last').click();
    assert.deepEqual(await values('object'), [{ id: 'three' }]);
    assert.equal(await selected('object', 'Last'), 'true');
    await button('rejected', 'Last').click();
    assert.deepEqual(await values('rejected'), ['three']);
    assert.equal(await selected('rejected', 'Last'), 'false');
    assert.equal(await group('empty').getByRole('button').count(), 0);
    assert.equal(await group('empty').textContent(), 'Empty');
    check('RTL order, accessible custom option template, object dataKey, owner veto, and empty options');

    await quiet();
    const sibling = await capture('css-unselected', button('css', 'Last'));
    const control = await capture('dt-unselected', button('dt', 'Last'));
    const css = await capture('css-selected', button('css', 'First'));
    const dt = await capture('dt-selected', button('dt', 'First'));
    if (!oldPackage) {
        assert.equal(css.background, 'rgb(18, 86, 67)');
        assert.equal(css.foreground, 'rgb(248, 251, 188)');
        if (mode === 'runtime') {
            assert.equal(dt.background, css.background);
            assert.equal(dt.foreground, css.foreground);
        }
        assert.equal(sibling.background, control.background);
        assert.equal(sibling.foreground, control.foreground);
        assert.notEqual(paints['selected-rest'].background, css.background);
        await snapshot('css-override', row('css'));
    }
    assert.equal(await button('unstyled', 'First').evaluate((node) => node.classList.contains('p-button')), false);
    assert.equal(await button('unstyled', 'First').evaluate((node) => getComputedStyle(node).backgroundColor), 'rgb(0, 100, 0)');
    await button('unstyled', 'Last').click();
    assert.equal(await selected('unstyled', 'Last'), 'true');
    check('consumer CSS and runtime dt overrides with sibling isolation; unstyled host CSS and still functional');

    await quiet();
    await page.emulateMedia({ forcedColors: 'active' });
    await positionFocus(keyboardLast);
    await page.waitForFunction(() => document.activeElement?.classList.contains('p-focus'));
    const forced = await capture('forced-keyboard-focus', keyboardLast);
    assert.equal(forced.keyboardFocus, true);
    assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), true);
    await snapshot('forced-keyboard-focus', row('keyboard'));
    await page.keyboard.press('Space');
    assert.equal(await selected('keyboard', 'Last'), 'false');
    check('browser forced colors preserves actual keyboard focus and operation');

    await page.emulateMedia({ forcedColors: 'none' });
    await quiet();
    const rovingFirst = button('roving', 'First');
    const rovingBlocked = button('roving', 'Blocked');
    await quiet();
    await outside.focus();
    await page.keyboard.press('Tab');
    assert.equal(await group('single').evaluate((node) => node.contains(document.activeElement)), true);
    await rovingFirst.focus();
    await page.keyboard.press('ArrowRight');
    observations.disabledRoving = await rovingBlocked.evaluate((node) => ({ focused: node === document.activeElement, tabindex: node.getAttribute('tabindex') }));
    const currentCount = (await values('roving')).length;
    await page.keyboard.press('Space');
    assert.equal((await values('roving')).length, currentCount);
    assert.deepEqual(errors, []);
    return { surface, checks, observations, snapshots, paints, contrast, focusIndicators };
}

const named = oldPackage ? [] : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
if (!oldPackage) {
    assert.equal(named.length, 58);
}
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named.sort()];
const result = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'selectbutton-component-state-matrix',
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
            paint: Object.keys(css.paints).filter((label) => !label.startsWith('dt-') && JSON.stringify(css.paints[label]) !== JSON.stringify(runtime.paints[label]))
        };
    });
const lowContrast = result.flatMap(({ theme, mode, scheme, contrast }) => contrast.filter(({ actual }) => actual < 4.5).map((entry) => ({ theme, mode, scheme, ...entry })));
const summary = { archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256, contexts: result.length, screenshots: result.reduce((sum, row) => sum + Object.keys(row.snapshots).length, 0), pairs, lowContrast };
await writeFile(path.join(output, 'selectbutton-state-matrix.summary.json'), JSON.stringify(summary, null, 2));
if (!oldPackage) {
    assert.equal(pairs.filter((pair) => pair.paint.length).length, 0, 'Classic/runtime SelectButton computed paint differs.');
}
