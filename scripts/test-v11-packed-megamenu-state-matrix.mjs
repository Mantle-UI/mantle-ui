import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
const old = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
assert.ok(executable && existsSync(executable) && !/msedge|microsoft[\\/]+edge/i.test(executable), 'Use explicit non-Edge Chromium.');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_BROWSER_ENGINE || 'chromium', 'chromium');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';
await mkdir(output, { recursive: true });

const css = [
    'html,body{margin:0;background:var(--audit-surface,#fff)}',
    '#scene{font:14px Arial,sans-serif;display:grid;grid-template-columns:repeat(2,minmax(380px,1fr));gap:16px;padding:12px;width:810px;}',
    '.probe{position:relative;display:grid;align-content:start;padding:7px;min-height:180px;}',
    '.probe[data-wide]{grid-column:1/-1;min-height:205px;}',
    '.probe[data-vertical]>.p-megamenu{width:128px;}',
    '.probe[data-vertical][dir=rtl]>.p-megamenu{justify-self:end;margin-right:180px;}',
    '.probe[data-case=css] [data-root]{--mantle-megamenu-root-background:rgb(24,60,74);--mantle-megamenu-panel-background:rgb(245,231,184);}',
    '.badge-icon{width:13px;height:13px;fill:currentColor;flex:none;}',
    '#outside{position:fixed;opacity:0;width:8px;height:8px;top:3px;left:3px;z-index:1000;}',
    '.native-host [role=menubar]{background:darkgreen;color:white;}',
    '@media(max-width:700px){#scene{display:block;width:100%;padding:0;}.probe:not([data-wide]){display:none;}.probe[data-wide]{box-sizing:border-box;width:100%;min-height:640px;}}'
].join('');

const fixture = `
import React,{createElement as h,cloneElement,useId,useEffect,useRef} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {MegaMenu} from '@mantle-ui/react/megamenu';
IMPORT_PRESET
const sheet=document.createElement('style'); sheet.textContent=${JSON.stringify(css)}; document.head.append(sheet);
window.megaAudit={versions:[React.version,ReactDOM.version],calls:{},api:{}};
const glyph=(name)=>(opts)=>h('svg',{...opts.iconProps,className:[opts.iconProps?.className,'badge-icon'].filter(Boolean).join(' '),'data-glyph':name,viewBox:'0 0 16 16','aria-hidden':'true'},h('path',{d:'M0 6h16v4H0z'}));
const dt={root:{background:'rgb(24,60,74)'},panel:{background:'rgb(245,231,184)'}};
function Navigation({id,vertical,rtl,wide,scope=false,native=false}){
 const ref=useRef(null);
 const calls=()=>window.megaAudit.calls[id] ||= [];
 const uid=useId();
 useEffect(()=>{window.megaAudit.api[id]=()=>ref.current.getElement().getAttribute('data-root');},[id]);
 const it=(name,key,extra={})=>({id:id+'-'+key,label:name,command:e=>calls().push([name,e.originalEvent.type]),...extra});
 const customTemplate=(item,o)=>cloneElement(o.element,{'data-template-probe':'1'},h('span',{className:o.labelClassName},item.label),glyph('template')({}));
 const expanded=[
  it('Alpha','alpha',{icon:glyph('item')}),
  it('Blocked leaf','disabled',{disabled:true}),
  it('Hidden leaf','hidden',{visible:false}),
  {separator:true},
  it('Amber','amber'),
  it('Article','route',{url:'#route-'+id,target:'_self'})
 ];
 const more=[it('Beta','beta'),it('Bonus','bonus',{template:customTemplate}),...Array.from({length:wide?8:1},(_,i)=>it('Catalog '+(i+1),'item-'+i))];
 const model=[
  it('Products','products',{items:[[{label:'First group',id:uid+'-first',items:expanded}],[{label:'Second group',id:uid+'-second',items:more}]]}),
  it('Unavailable','unavailable',{disabled:true}),
  it('Invisible root','hidden-root',{visible:false,disabled:true}),
  it('Support','support',{items:[[{label:'Support group',items:[it('Help','help')]}]]}),
  it('About','about')
 ];
 const pt={root:{'data-root':id},menu:{'aria-label':'Navigation '+id},menubar:{'aria-label':'Navigation '+id},action:{'data-tested-action':''},panel:{'data-panel':''},submenu:{'data-group':''},column:{'data-column':''},menuButton:{'data-mobile-toggle':''},start:{'data-start':''},end:{'data-end':''}};
 return h('section',{className:'probe',id:'case-'+id,dir:rtl?'rtl':undefined,'data-wide':wide?'':undefined,'data-vertical':vertical?'':undefined,'data-case':id},
   h(MegaMenu,{id:'mega-'+id,model,ref,orientation:vertical?'vertical':'horizontal',breakpoint:wide?'700px':undefined,scrollHeight:wide?'115px':undefined,
     start:wide?h('span',null,'Brand'):null,end:wide?()=>h('span',null,'Tools'):null,submenuIcon:glyph('submenu'),menuIcon:glyph('mobile'),pt,
     onFocus:()=>calls().push(['focus']),onBlur:()=>calls().push(['blur']),dt:scope?dt:undefined,unstyled:native||undefined,className:native?'native-host':undefined}));
}
function Scene(){
 return h('main',{id:'scene'},h('button',{id:'outside',type:'button'},'Outside'),
  h(Navigation,{id:'main',wide:true}),h(Navigation,{id:'vert',vertical:true}),h(Navigation,{id:'rtl',vertical:true,rtl:true}),
  h(Navigation,{id:'css'}),h(Navigation,{id:'dt',scope:true}),h(Navigation,{id:'plain',native:true}),
  h('i',{id:'route-main'}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const surfaces = new Map();
function rgba(value) {
    const values = value.match(/[\d.]+/g)?.map(Number);
    assert.ok(values?.length >= 3, 'Expected resolved sRGB color: ' + value);
    const scale = value.startsWith('color(srgb ') ? 255 : 1;
    return [scale * values[0], scale * values[1], scale * values[2], values[3] ?? 1];
}
function composite(top, below) {
    return [...top.slice(0, 3).map((value, i) => value * top[3] + below[i] * (1 - top[3])), 1];
}
function luminance(color) {
    return color.slice(0, 3).reduce((sum, value, i) => {
        const part = value / 255;
        return sum + (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
    }, 0);
}
function ratio(a, b) {
    const pair = [luminance(a), luminance(b)].sort((left, right) => right - left);
    return (pair[0] + 0.05) / (pair[1] + 0.05);
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    const paints = {};
    const observations = {};
    const contrast = [];
    const checks = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#scene').waitFor();
    assert.deepEqual(await page.evaluate(() => window.megaAudit.versions), ['19.3.1', '19.3.1']);
    await page.evaluate(() => document.fonts.ready);
    const key = [theme, scheme].join('/');
    if (mode !== 'runtime') {
        const color = await page.evaluate((historical) => {
            const probe = document.createElement('span');
            probe.style.color = historical ? 'var(--surface-ground, Canvas)' : 'var(--mantle-surface-ground, Canvas)';
            document.body.append(probe);
            const value = getComputedStyle(probe).color;
            probe.remove();
            return value;
        }, old);
        surfaces.set(key, color);
    }
    const surface = surfaces.get(key);
    assert.ok(surface, 'The same authored canvas is used in each styling delivery.');
    await page.evaluate((color) => document.documentElement.style.setProperty('--audit-surface', color), surface);

    const row = (id) => page.locator('#case-' + id);
    const menu = (id) => row(id).getByRole('menubar', { name: 'Navigation ' + id });
    const panel = (id) => row(id).locator('[data-panel]:visible');
    const item = (id, name) => row(id).getByRole('menuitem', { name, exact: true });
    const target = (id, name) => item(id, name).locator('a').first();
    const outside = page.locator('#outside');
    const record = (label) => checks.push(label);
    const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const quiet = async () => {
        await outside.click();
        await page.mouse.move(900, 850);
    };
    const position = (id) =>
        menu(id).evaluate((node) => {
            const active = node.getAttribute('aria-activedescendant');
            return { key: active, name: active && document.getElementById(active)?.getAttribute('aria-label'), focused: node === document.activeElement };
        });
    const waitPosition = async (id, name) => {
        await page.waitForFunction(
            ([selector, label]) => {
                const bar = document.querySelector(selector);
                const key = bar?.getAttribute('aria-activedescendant');
                return key && document.getElementById(key)?.getAttribute('aria-label') === label;
            },
            ['#case-' + id + ' [role=menubar]', name]
        );
    };
    const snapshot = async (label, node) => {
        await settle();
        const file = [theme, scheme, mode, label].join('-') + '.png';
        const bytes = await node.screenshot({ path: path.join(output, file) });
        snapshots[label] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    };
    const capture = async (label, node) => {
        await settle();
        const value = await node.evaluate((el) => {
            const css = getComputedStyle(el);
            const li = el.closest('[role=menuitem]');
            const content = el.parentElement;
            const label = el.querySelector('.p-menuitem-text') ?? el;
            const r = el.getBoundingClientRect();
            const parent = el.closest('[data-root]');
            const panel = el.closest('[data-panel]');
            return {
                color: getComputedStyle(label).color,
                background: css.backgroundColor,
                wrapper: content && getComputedStyle(content).backgroundColor,
                panel: panel && getComputedStyle(panel).backgroundColor,
                root: parent && getComputedStyle(parent).backgroundColor,
                border: css.borderTopColor,
                opacity: css.opacity,
                outline: [css.outlineColor, css.outlineWidth, css.outlineStyle, css.outlineOffset],
                shadow: css.boxShadow,
                hovered: el.matches(':hover'),
                pressed: el.matches(':active'),
                active: li?.getAttribute('aria-expanded'),
                focused: li?.getAttribute('data-p-focused'),
                size: [r.width, r.height],
                direction: css.direction
            };
        });
        paints[label] = value;
        const backdrop = [value.root, value.panel, value.wrapper, value.background].filter(Boolean).reduce((base, color) => composite(rgba(color), base), rgba(surface));
        contrast.push({ label, actual: ratio(composite(rgba(value.color), backdrop), backdrop), foreground: value.color, backdrop });
        return value;
    };
    const state = (id) => page.evaluate((id) => window.megaAudit.calls[id] ?? [], id);
    const commandCount = async (id, label) => (await state(id)).filter(([name]) => name === label).length;

    await menu('main').waitFor();
    assert.equal(await page.evaluate(() => window.megaAudit.api.main()), 'main');
    assert.equal(await menu('main').getAttribute('aria-orientation'), 'horizontal');
    assert.equal(await menu('vert').getAttribute('aria-orientation'), 'vertical');
    observations.visibleFalseRootRendered = await item('main', 'Invisible root').count();
    assert.equal(await item('main', 'Unavailable').getAttribute('aria-disabled'), 'true');
    assert.equal(await row('main').locator('[data-start]').textContent(), 'Brand');
    assert.equal(await row('main').locator('[data-end]').textContent(), 'Tools');
    assert.equal(await target('main', 'Products').locator('[data-glyph=submenu]').count(), 1);
    await quiet();
    await capture('root-rest', target('main', 'Products'));
    await target('main', 'Products').hover();
    assert.equal((await capture('root-hover', target('main', 'Products'))).hovered, true);
    await snapshot('root-hover', row('main'));
    await page.mouse.down();
    assert.equal((await capture('root-pressed', target('main', 'Products'))).pressed, true);
    await snapshot('root-pressed', row('main'));
    await page.mouse.up();
    await panel('main').waitFor();
    assert.equal(await item('main', 'Products').getAttribute('aria-expanded'), 'true');
    assert.equal(await item('main', 'Products').getAttribute('aria-haspopup'), 'menu');
    const controls = await item('main', 'Products').getAttribute('aria-controls');
    observations.panelIdReference = controls
        ? await row('main')
              .locator('[id]')
              .evaluateAll((nodes, id) => nodes.some((node) => node.id === id), controls)
        : false;
    observations.submenuLabels = await panel('main')
        .getByRole('menu')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-labelledby')));
    assert.equal(await panel('main').locator('[data-column]').count(), 2);
    observations.visibleFalseLeafRendered = await item('main', 'Hidden leaf').count();
    assert.ok((await panel('main').getByRole('separator').count()) >= 1);
    assert.equal(await item('main', 'Blocked leaf').getAttribute('aria-disabled'), 'true');
    await capture('root-expanded', target('main', 'Products'));
    await snapshot('desktop-popup', row('main'));
    await target('main', 'Alpha').hover();
    await capture('leaf-hover', target('main', 'Alpha'));
    await page.mouse.down();
    assert.equal((await capture('leaf-pressed', target('main', 'Alpha'))).pressed, true);
    await snapshot('leaf-pressed', row('main'));
    await page.mouse.move(900, 850);
    await page.mouse.up();
    assert.equal(await commandCount('main', 'Alpha'), 0);
    const blocked = await target('main', 'Blocked leaf').boundingBox();
    await page.mouse.click(blocked.x + blocked.width / 2, blocked.y + blocked.height / 2);
    assert.equal(await commandCount('main', 'Blocked leaf'), 0);
    assert.equal(await panel('main').count(), 1);
    await target('main', 'Bonus').click();
    assert.equal(await commandCount('main', 'Bonus'), 1);
    await panel('main').waitFor({ state: 'hidden' });
    record('desktop grouped flyout, held/released pointer, hidden/disabled item, real custom template command and closed panel');

    await quiet();
    await outside.focus();
    await page.keyboard.press('Tab');
    await waitPosition('main', 'Products');
    assert.equal((await position('main')).focused, true);
    await capture('root-keyboard-focus', target('main', 'Products'));
    await snapshot('root-keyboard-focus', row('main'));
    await page.keyboard.press('ArrowRight');
    await settle();
    observations.arrowRightFromRoot = (await position('main')).name;
    await page.keyboard.press('Home');
    await waitPosition('main', 'Products');
    await page.keyboard.press('ArrowDown');
    await panel('main').waitFor();
    await settle();
    observations.horizontalFirstOpenFocus = (await position('main')).name;
    if (observations.horizontalFirstOpenFocus !== 'Alpha') {
        await page.keyboard.press('ArrowDown');
    }
    await waitPosition('main', 'Alpha');
    await capture('leaf-keyboard-focus', target('main', 'Alpha'));
    await snapshot('leaf-keyboard-focus', row('main'));
    await page.keyboard.press('ArrowRight');
    await waitPosition('main', 'Beta');
    await page.keyboard.press('ArrowLeft');
    await waitPosition('main', 'Alpha');
    await page.keyboard.press('End');
    await waitPosition('main', 'Catalog 8');
    await page.keyboard.press('Home');
    await waitPosition('main', 'Alpha');
    await page.keyboard.press('Escape');
    await panel('main').waitFor({ state: 'hidden' });
    await waitPosition('main', 'Products');
    await page.keyboard.press('Enter');
    await panel('main').waitFor();
    await page.keyboard.press('Escape');
    await panel('main').waitFor({ state: 'hidden' });
    await page.keyboard.press('End');
    await waitPosition('main', 'About');
    await page.keyboard.press('Space');
    assert.equal(await commandCount('main', 'About'), 1);
    assert.ok((await state('main')).some(([name]) => name === 'focus'));
    record('actual menubar Tab, recorded disabled focus, grouped arrow navigation, Home/End, Escape and Enter/Space commands');

    for (const id of ['vert', 'rtl']) {
        await quiet();
        await menu(id).focus();
        await waitPosition(id, 'Products');
        await page.keyboard.press('ArrowDown');
        await settle();
        observations[id + 'ArrowDownRoot'] = (await position(id)).name;
        await page.keyboard.press('ArrowUp');
        await waitPosition(id, 'Products');
        await page.keyboard.press('ArrowRight');
        await panel(id).waitFor();
        await settle();
        observations[id + 'FirstOpenFocus'] = (await position(id)).name;
        if (observations[id + 'FirstOpenFocus'] !== 'Alpha') {
            await page.keyboard.press('ArrowRight');
        }
        await waitPosition(id, 'Alpha');
        const root = await target(id, 'Products').boundingBox();
        const box = await panel(id).boundingBox();
        observations[id + 'Flyout'] = { side: box.x >= root.x + root.width - 3 ? 'right' : box.x + box.width <= root.x + 3 ? 'left' : 'overlap', dx: Math.round(box.x - root.x) };
        assert.ok(box.width > 0 && box.height > 0, 'Flyout is really painted.');
        await capture(id + '-leaf-focused', target(id, 'Alpha'));
        await snapshot(id + '-flyout', row(id));
        await page.keyboard.press('Escape');
        await panel(id).waitFor({ state: 'hidden' });
        await waitPosition(id, 'Products');
    }
    record('desktop vertical and RTL flyouts, true keyboard traversal and measured popup placement');

    await quiet();
    await target('main', 'Products').click();
    await panel('main').waitFor();
    await target('main', 'Article').click();
    assert.equal(await page.evaluate(() => location.hash), '#route-main');
    await panel('main').waitFor({ state: 'hidden' });
    await target('main', 'Products').click();
    await panel('main').waitFor();
    await outside.click();
    await panel('main').waitFor({ state: 'hidden' });
    record('same-document leaf URL and outside-click close');

    for (const id of ['css', 'dt']) {
        await quiet();
        await target(id, 'Products').click();
        await panel(id).waitFor();
        const root = await row(id)
            .locator('[data-root]')
            .evaluate((el) => getComputedStyle(el).backgroundColor);
        const popup = await panel(id).evaluate((el) => getComputedStyle(el).backgroundColor);
        if (!old && (id === 'css' || mode === 'runtime')) {
            assert.equal(root, 'rgb(24, 60, 74)');
            assert.equal(popup, 'rgb(245, 231, 184)');
        }
        if (id === 'css' && !old) {
            await snapshot('css-override', row(id));
        }
    }
    await quiet();
    assert.equal(await menu('plain').evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(0, 100, 0)');
    assert.equal(
        await row('plain')
            .locator('[data-root]')
            .evaluate((el) => el.classList.contains('p-megamenu')),
        false
    );
    record('root/panel CSS and DT overrides, public slots/ref and unstyled host control');

    await page.setViewportSize({ width: 390, height: 700 });
    await page.evaluate(() => {
        history.replaceState(null, '', location.pathname);
        scrollTo(0, 0);
    });
    const toggle = row('main').locator('[data-mobile-toggle]');
    await toggle.waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await toggle.locator('[data-glyph=mobile]').count(), 1);
    await snapshot('mobile-closed', row('main'));
    await toggle.focus();
    await page.keyboard.press('Enter');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await menu('main').waitFor();
    await target('main', 'Products').click();
    await panel('main').waitFor();
    const extent = await panel('main').evaluate((el) => ({ client: el.clientHeight, scroll: el.scrollHeight, max: getComputedStyle(el).maxHeight, overflow: getComputedStyle(el).overflowY }));
    observations.mobileScroll = extent;
    await capture('mobile-expanded-leaf', target('main', 'Alpha'));
    await snapshot('mobile-expanded', row('main'));
    await target('main', 'Alpha').click();
    assert.equal(await commandCount('main', 'Alpha'), 1);
    await panel('main').waitFor({ state: 'hidden' });
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    record('responsive hamburger custom icon and real Enter/click journey with observable panel scrolling bounds');
    assert.deepEqual(errors, []);
    return { surface, checks, observations, snapshots, paints, contrast };
}

const named = old ? [] : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8')).map(({ name }) => name);
if (!old) {
    assert.equal(named.length, 58);
}
const presetNames = process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named.sort()];
const result = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'megamenu-component-state-matrix',
    presetNames,
    v10CssPath: process.env.MANTLE_TEST_V10_THEME_CSS,
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    pageOptions: { viewport: { width: 920, height: 900 }, deviceScaleFactor: 1 }
});
const pairs = result
    .filter((r) => r.mode === 'static')
    .map((css) => {
        const runtime = result.find((r) => r.theme === css.theme && r.scheme === css.scheme && r.mode === 'runtime');
        assert.ok(runtime);
        return {
            theme: css.theme,
            scheme: css.scheme,
            paint: Object.keys(css.paints).filter((k) => JSON.stringify(css.paints[k]) !== JSON.stringify(runtime.paints[k])),
            pixels: Object.keys(css.snapshots).filter((k) => css.snapshots[k].sha256 !== runtime.snapshots[k].sha256)
        };
    });
await writeFile(
    path.join(output, 'megamenu-state-matrix.summary.json'),
    JSON.stringify({ archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256, contexts: result.length, pairs, screenshots: result.reduce((a, r) => a + Object.keys(r.snapshots).length, 0) }, null, 2)
);
