/* Published Menu, independently of TieredMenu, Menubar and MegaMenu. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const old = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.ok(!/msedge|microsoft[\\/]+edge/i.test(process.env.MANTLE_TEST_BROWSER ?? ''), 'Set the named Chromium executable.');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';

const fixture = `
import React,{createElement as h,cloneElement,useRef,useState} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Menu} from '@mantle-ui/react/menu';
import {Dialog} from '@mantle-ui/react/dialog';
IMPORT_PRESET
const style=document.createElement('style'); style.textContent=
    'html,body{margin:0;background:var(--audit-root,#fff)}'
    + '#stage{display:grid;grid-template-columns:repeat(4,215px);gap:10px;padding:12px;font:14px Arial,sans-serif}'
    + '.case{position:relative;min-width:0}.case[data-case=target]{position:relative}'
    + '.native-host [role=menu]{background:#102b33;color:#fff}.tiny-svg{fill:currentColor;flex:none;width:14px;height:14px}'
    + '#outside{position:fixed;opacity:0;top:3px;left:3px;width:10px;height:10px;z-index:10000}'
    + '.shortcut{margin-inline-start:auto}#named-portal{position:absolute;inset:0;pointer-events:none}'
    + '#named-portal>[data-part=root]{pointer-events:auto}'
    + '@media(max-width:670px){#stage{grid-template-columns:repeat(2,minmax(210px,1fr))}}';
document.head.append(style);
window.menuProbe={calls:{},instances:{},versions:[React.version,ReactDOM.version]};
const data=id=>window.menuProbe.calls[id]??=[];
const icon=opts=>h('svg',{...opts.iconProps,className:[opts.iconProps?.className,'tiny-svg'].filter(Boolean).join(' '),'data-icon':true,viewBox:'0 0 16 16','aria-hidden':'true'},h('path',{d:'M1 3h14v10H1z'}));
function items(id){
 const act=(label,extra={})=>({label,command:e=>data(id).push(['command',label,e.originalEvent.type]),icon,...extra});
 return [
  act('Open'),
  act('Unavailable',{disabled:true}),
  act('Hidden action',{visible:false}),
  {separator:true},
  {label:'Hidden group',visible:false,items:[act('Hidden group action')]},
  {label:'Tools',items:[
    act('Group action'),
    act('Hidden group leaf',{visible:false}),
    act('Template',{template:(item,options)=>{
      const wrapper=options.element;
      const link=wrapper.props.children;
      return cloneElement(wrapper,{'data-template':true},cloneElement(link,{},[...link.props.children,h('kbd',{key:'key',className:'shortcut'},'T')]));
    }}),
    act('Route',{url:'#route-'+id,target:'_self'})
  ]},
  {label:'Unavailable group',disabled:true,items:[act('Child of disabled group')]},
  act('Last')
 ];
}
const dt={root:{background:'rgb(29,58,66)',width:'188px'},item:{hoverBackground:'rgb(37,76,80)',hoverColor:'white'}};
function Inline({id,rtl=false,dtValue,css,unstyled}){
 const ref=useRef(null);
 return h('section',{className:'case '+(unstyled?'native-host':''),'data-case':id,dir:rtl?'rtl':undefined},
  h('span',{id:id+'-heading'},'Menu '+id),
  h(Menu,{id,ref,ariaLabelledBy:id+'-heading',model:items(id),dt:dtValue,unstyled,
  style:css?{'--mantle-menu-root-background':'rgb(36,78,67)','--mantle-menu-item-hover-background':'rgb(64,99,81)','--mantle-menu-item-hover-color':'white'}:undefined,
  pt:{root:{'data-part':'root'},menu:{'data-part':'list'},menuitem:{'data-part':'item'},action:{'data-part':'action'},submenuHeader:{'data-part':'header'},separator:{'data-part':'separator'}},
  onFocus:()=>data(id).push(['focus']),onBlur:()=>data(id).push(['blur'])}));
}
function Popup({id,appendTo,popupAlignment='left',modal=false}){
 const ref=useRef(null);
 const set=e=>{window.menuProbe.instances[id]=ref.current;ref.current.toggle(e);};
 return h('section',{className:'case','data-case':id},
  h('button',{id:id+'-open',onClick:set},'Open '+id),
  h(Menu,{id,ref,popup:true,model:items(id),ariaLabel:id+' popup',appendTo,popupAlignment,
       pt:{root:{'data-part':'root'},menu:{'data-part':'list'}},
       onShow:()=>data(id).push(['show']),onHide:()=>data(id).push(['hide']),autoZIndex:true}));
}
function Scene(){
 const [modal,setModal]=useState(false);
 const [revised,setRevised]=useState(false);
 return h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},
  h('main',{id:'stage'},
   h('button',{id:'outside',type:'button'},'Outside'),
   h(Inline,{id:'inline'}),h(Inline,{id:'rtl',rtl:true}),h(Inline,{id:'css',css:true}),h(Inline,{id:'tokens',dtValue:dt}),
   h(Inline,{id:'native',unstyled:true}),
   h(Popup,{id:'body',appendTo:document.body}),h(Popup,{id:'self',appendTo:'self'}),
   h(Popup,{id:'target',appendTo:()=>document.querySelector('#named-portal'),popupAlignment:'right'}),
   h('section',{className:'case','data-case':'model'},h('button',{id:'revise',onClick:()=>setRevised(v=>!v)},'Change provided model'),
     h(Menu,{id:'model',ariaLabel:'Filtered by app',model:revised?[{label:'Replaced'}]:[{label:'Original'}]})),
   h('button',{id:'dialog-open',onClick:()=>setModal(true)},'Open dialog'),
   h(Dialog,{id:'dialog',header:'Menu dialog',visible:modal,modal:true,onHide:()=>{data('modal').push(['dialog-hide']);setModal(false);},style:{width:'300px'}},h(Popup,{id:'modal',appendTo:document.body})),
   h('div',{id:'named-portal'}),...['inline','body','self','target','modal'].map(id=>h('i',{id:'route-'+id,key:id}))));
}
createRoot(document.querySelector('#app')).render(h(Scene));
`;

const paintKeys = [
    'color',
    'backgroundColor',
    'borderTopColor',
    'borderRadius',
    'outlineColor',
    'outlineWidth',
    'outlineStyle',
    'outlineOffset',
    'opacity',
    'boxShadow',
    'fontFamily',
    'fontSize',
    'fontWeight',
    'paddingInlineStart',
    'paddingInlineEnd'
];
const resolveColor = (value) => {
    const channels = value.match(/[\d.]+/g)?.map(Number);
    assert.ok(channels?.length >= 3, value);
    const scale = value.startsWith('color(srgb ') ? 255 : 1;

    return [...channels.slice(0, 3).map((part) => part * scale), channels[3] ?? 1];
};
const over = (top, bottom) =>
    top
        .slice(0, 3)
        .map((value, i) => value * top[3] + bottom[i] * (1 - top[3]))
        .concat(1);
const light = (rgba) =>
    rgba.slice(0, 3).reduce((sum, channel, i) => {
        const value = channel / 255;

        return sum + (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i];
    }, 0);
const ratio = (a, b) => {
    const values = [light(a), light(b)].sort((x, y) => y - x);

    return (values[0] + 0.05) / (values[1] + 0.05);
};

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25_000 });
    await page.waitForFunction(() => window.menuProbe.versions.every((version) => version.startsWith('19.')));
    const hard = [];
    const scope = {};
    const snapshots = {};
    const paints = {};
    const labels = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const pause = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const check = (name, value, sample) => {
        if (!value) {
            hard.push({ name, sample });
        }
    };
    const byId = (id) => page.locator('#' + id);
    const menu = (id) => byId(id).getByRole('menu');
    const item = (id, name) => menu(id).getByRole('menuitem', { name, exact: true });
    const target = (id, name) => item(id, name).locator('a').first();
    const outside = byId('outside');
    const state = (id) => page.evaluate((id) => window.menuProbe.calls[id] ?? [], id);
    const commands = async (id) => (await state(id)).filter(([type]) => type === 'command').map(([, label]) => label);
    const focus = (id) =>
        menu(id).evaluate((element) => {
            const key = element.getAttribute('aria-activedescendant');
            const row = key && document.getElementById(key);

            return { active: element === document.activeElement, label: row?.getAttribute('aria-label') ?? row?.textContent?.trim() ?? null, id: key };
        });

    const capture = async (label, node) => {
        await pause();
        const file = path.join(output, [theme, scheme, mode, label].join('-') + '.png');
        const screenshot = await node.screenshot({ path: file, animations: 'disabled', timeout: 18_000 });

        snapshots[label] = createHash('sha256').update(screenshot).digest('hex');
    };

    const sample = async (label, id, name) => {
        const row = await item(id, name).evaluate((element, properties) => {
            const read = (node) => node && Object.fromEntries(properties.map((key) => [key, getComputedStyle(node)[key]]));
            const link = element.querySelector('a');
            const wrapper = link?.parentElement;
            const label = link?.querySelector('.p-menuitem-text') ?? link;
            const icon = link?.querySelector('svg');
            const root = element.closest('[data-part=root]') ?? element.closest('.p-menu');
            const box = (node) => node.getBoundingClientRect();

            return {
                row: read(element),
                link: read(link),
                wrapper: read(wrapper),
                label: read(label),
                icon: read(icon),
                root: read(root),
                direction: getComputedStyle(element).direction,
                box: [box(element).width, box(element).height],
                focused: element.getAttribute('data-p-focused'),
                hovered: link?.matches(':hover'),
                pressed: link?.matches(':active'),
                disabled: element.getAttribute('aria-disabled')
            };
        }, paintKeys);
        paints[label] = row;

        if (row.label && row.root) {
            const colors = [row.root, row.row, row.wrapper, row.link, row.label].filter(Boolean).map(({ backgroundColor }) => resolveColor(backgroundColor));
            const backdrop = colors.reduce((previous, color) => over(color, previous), resolveColor(scope.surface));
            const foreground = resolveColor(row.label.color);
            const icon = row.icon ? ratio(over(resolveColor(row.icon.color), backdrop), backdrop) : null;

            labels.push({ label, item: name, foreground: row.label.color, backdrop, labelRatio: ratio(over(foreground, backdrop), backdrop), iconRatio: icon });
        }
    };

    const themeSurface = await byId('inline').evaluate((element, scheme) => {
        const root = element.matches('[data-part=root]') ? element : (element.querySelector('[data-part=root]') ?? element);
        const tokens = getComputedStyle(root);
        const host = getComputedStyle(document.documentElement);

        return tokens.getPropertyValue('--mantle-surface-ground').trim() || host.getPropertyValue('--surface-ground').trim() || (scheme === 'dark' ? '#171717' : '#fff');
    }, scheme);
    scope.surface = await page.evaluate((color) => {
        document.documentElement.style.setProperty('--audit-root', color);

        return getComputedStyle(document.body).backgroundColor;
    }, themeSurface);
    await page.evaluate(async () => {
        await document.fonts.ready;
    });

    await page.mouse.move(900, 850);
    await sample('rest', 'inline', 'Open');
    await sample('disabled', 'inline', 'Unavailable');
    await capture('inline', byId('inline'));
    check('aria', (await menu('inline').getAttribute('aria-labelledby')) === 'inline-heading');
    check(
        'hidden-model',
        (await menu('inline')
            .getByText(/Hidden /)
            .count()) === 0
    );
    check('visible-separator', (await menu('inline').getByRole('separator').count()) === 1);
    check('disabled', (await item('inline', 'Unavailable').getAttribute('aria-disabled')) === 'true');
    await item('inline', 'Unavailable').click({ force: true });
    check('disabled-no-command', (await commands('inline')).length === 0);
    scope.disabledGroupHeader = await menu('inline').getByText('Unavailable group', { exact: true }).getAttribute('data-p-disabled');
    scope.disabledGroupChild = await item('inline', 'Child of disabled group').getAttribute('aria-disabled');

    const flat = target('inline', 'Open');
    await flat.hover();
    await sample('hover', 'inline', 'Open');
    await capture('inline-hover', byId('inline'));
    await page.mouse.down();
    await sample('pressed', 'inline', 'Open');
    await capture('inline-pressed', byId('inline'));
    await page.mouse.move(900, 850);
    await page.mouse.up();
    await menu('inline').focus();
    await page.keyboard.press('Home');
    await pause();
    check('inline-home', (await focus('inline')).label === 'Open', await focus('inline'));
    await sample('focus', 'inline', 'Open');
    await capture('inline-focus', byId('inline'));
    await page.keyboard.press('ArrowDown');
    await pause();
    check('skip-disabled', (await focus('inline')).label === 'Group action', await focus('inline'));
    await page.keyboard.press('ArrowDown');
    await pause();
    check('focus-template', (await focus('inline')).label === 'Template', await focus('inline'));
    await page.keyboard.press('Space');
    await pause();
    check('template-one-command', JSON.stringify(await commands('inline')) === JSON.stringify(['Template']), await commands('inline'));
    await page.keyboard.press('End');
    await pause();
    check('inline-end', (await focus('inline')).label === 'Last', await focus('inline'));
    await page.keyboard.press('Enter');
    await pause();
    check('inline-enter-once', JSON.stringify(await commands('inline')) === JSON.stringify(['Template', 'Last']), await commands('inline'));
    await target('inline', 'Route').click();
    check('router-click', (await page.evaluate(() => location.hash)) === '#route-inline');
    scope.routeCommands = (await commands('inline')).filter((label) => label === 'Route').length;
    await outside.click();

    await menu('rtl').focus();
    await page.keyboard.press('Home');
    await pause();
    await sample('rtl-focused', 'rtl', 'Open');
    await capture('rtl', byId('rtl'));
    check('rtl-direction', paints['rtl-focused'].direction === 'rtl');
    await outside.click();

    if (!old) {
        const css = await byId('css').evaluate((node) => getComputedStyle(node).backgroundColor);
        const tokens = await byId('tokens').evaluate((node) => getComputedStyle(node).backgroundColor);
        check('css-override', css === 'rgb(36, 78, 67)', css);
        if (mode === 'runtime') check('dt-override', tokens === 'rgb(29, 58, 66)', tokens);
        const plain = await menu('native').evaluate((node) => ({ fill: getComputedStyle(node).backgroundColor, unstyled: !node.classList.contains('p-menu-list') }));
        check('unstyled', plain.unstyled && plain.fill === 'rgb(16, 43, 51)', plain);
    }
    await byId('revise').click();
    check('app-supplied-model-change', (await menu('model').getByRole('menuitem', { name: 'Replaced' }).count()) === 1);

    const open = async (id) => {
        await byId(id + '-open').click();
        await byId(id).waitFor({ state: 'visible' });
        await pause();
        return await focus(id);
    };
    const closed = async (id) => {
        await byId(id).waitFor({ state: 'hidden', timeout: 10_000 });
        await pause();
    };
    const started = await open('body');
    check('body-portal', await byId('body').evaluate((el) => el.parentElement === document.body));
    check('popup-focus-on-open', started.active && started.label === 'Open', started);
    const popupApi = await page.evaluate(() => {
        const api = window.menuProbe.instances.body;
        return [api.getElement()?.id, api.getTarget()?.id, typeof api.show, typeof api.hide, typeof api.toggle];
    });
    check('public-ref', JSON.stringify(popupApi) === JSON.stringify(['body', 'body-open', 'function', 'function', 'function']), popupApi);
    await sample('popup-focus', 'body', 'Open');
    await capture('popup-focused', byId('body'));
    await item('body', 'Unavailable').hover();
    await pause();
    scope.disabledPointerFocus = await focus('body');
    await sample('popup-disabled-hover', 'body', 'Unavailable');
    await page.keyboard.press('End');
    await pause();
    check('popup-end', (await focus('body')).label === 'Last', await focus('body'));
    await page.keyboard.press('ArrowUp');
    await pause();
    check('popup-up', (await focus('body')).label === 'Child of disabled group', await focus('body'));
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await closed('body');
    check('popup-keyboard-command', JSON.stringify(await commands('body')) === JSON.stringify(['Group action']), await commands('body'));
    check('keyboard-restores-trigger', await byId('body-open').evaluate((el) => document.activeElement === el));
    await open('body');
    await page.keyboard.press('Alt+ArrowUp');
    await closed('body');
    check('alt-up-restores-trigger', await byId('body-open').evaluate((el) => document.activeElement === el));
    await open('body');
    await page.keyboard.press('Tab');
    await closed('body');
    await open('body');
    await target('body', 'Open').click();
    await closed('body');
    check('pointer-command-once', JSON.stringify(await commands('body')) === JSON.stringify(['Group action', 'Open']), await commands('body'));
    scope.popupCallbacks = (await state('body')).filter(([type]) => type === 'show' || type === 'hide').map(([type]) => type);
    check('one-show-hide-per-popup', JSON.stringify(scope.popupCallbacks) === JSON.stringify(['show', 'hide', 'show', 'hide', 'show', 'hide', 'show', 'hide']), scope.popupCallbacks);

    await open('self');
    check('self-contained', await byId('self').evaluate((el) => el.parentElement?.getAttribute('data-case') === 'self'));
    await capture('popup-self', byId('self'));
    await outside.click();
    await closed('self');
    await open('target');
    check('specified-portal', await byId('target').evaluate((el) => el.parentElement?.id === 'named-portal'));
    const rects = await page.evaluate(() =>
        ['target-open', 'target'].map((id) => {
            const r = document.getElementById(id).getBoundingClientRect();
            return [r.left, r.right, r.top, r.bottom];
        })
    );
    scope.rightPlacement = rects;
    check('portal-right-alignment', Math.abs(rects[0][1] - rects[1][1]) <= 1, rects);
    await capture('popup-target', byId('target'));
    await page.keyboard.press('Escape');
    await closed('target');

    await byId('dialog-open').click();
    await page.getByRole('dialog', { name: 'Menu dialog' }).waitFor();
    await byId('modal-open').press('Enter');
    await byId('modal').waitFor({ state: 'visible' });
    await pause();
    await page.keyboard.press('ArrowDown');
    await pause();
    check('modal-focus', (await focus('modal')).active, await focus('modal'));
    await capture('dialog-popup', byId('modal'));
    await page.keyboard.press('Escape');
    await pause();
    scope.modalEscape = { dialog: await byId('dialog').isVisible(), popup: await byId('modal').isVisible(), trigger: await page.evaluate(() => document.activeElement?.id === 'modal-open') };
    if (!old) {
        await closed('modal');
        check('first-escape-menu-only', scope.modalEscape.dialog && !scope.modalEscape.popup && scope.modalEscape.trigger, scope.modalEscape);
        await page.keyboard.press('Escape');
        await byId('dialog').waitFor({ state: 'hidden', timeout: 10_000 });
        check('second-escape-dialog', (await state('modal')).filter(([type]) => type === 'dialog-hide').length === 1, await state('modal'));
    }
    check('browser-errors', errors.length === 0, errors);

    if (process.env.MANTLE_TEST_STRICT_MENU === '1') {
        assert.deepEqual(hard, []);
    }

    return { scope, hard, snapshots, paints, labels };
}

await mkdir(output, { recursive: true });
const named = old
    ? []
    : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8'))
          .map(({ name }) => name)
          .sort();

if (!old) {
    assert.equal(named.length, 58);
}

const results = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'menu-state-matrix',
    presetNames: process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named],
    v10CssPath: 'resources/themes/{theme}/theme.css',
    useInstalledPackage: true,
    pageOptions: { viewport: { width: 940, height: 900 }, deviceScaleFactor: 1 }
});
const pairs = results
    .filter(({ mode }) => mode === 'static')
    .map((row) => {
        const sibling = results.find((next) => next.theme === row.theme && next.scheme === row.scheme && next.mode === 'runtime');

        return {
            theme: row.theme,
            scheme: row.scheme,
            paint: Object.keys(row.paints).filter((key) => JSON.stringify(row.paints[key]) !== JSON.stringify(sibling?.paints[key])),
            pixels: Object.keys(row.snapshots).filter((key) => row.snapshots[key] !== sibling?.snapshots[key])
        };
    });
await writeFile(
    path.join(output, 'menu-state-matrix.summary.json'),
    JSON.stringify(
        {
            archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256,
            contexts: results.length,
            captured: results.reduce((sum, row) => sum + Object.keys(row.snapshots).length, 0),
            issues: results.flatMap((row) => row.hard.map((issue) => ({ theme: row.theme, scheme: row.scheme, mode: row.mode, ...issue }))),
            pairs
        },
        null,
        2
    )
);
