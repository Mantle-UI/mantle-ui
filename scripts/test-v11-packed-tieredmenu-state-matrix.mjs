import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(output, { recursive: true });

const fixture = [
    "import { createElement as h, useState, useRef } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { TieredMenu } from '@mantle-ui/react/tieredmenu';",
    'IMPORT_PRESET',
    'const config=PRESET, themeConfig=config;',
    "const css=document.createElement('style');css.textContent=':root{color-scheme:light}body{margin:0}.stage{padding:22px 40px;font:15px system-ui}.row{display:flex;align-items:flex-start;gap:12px}.row button,#outside{color-scheme:light}.fixed{position:fixed;right:9px;top:24px}#outside{position:fixed;right:8px;bottom:8px}.inline-row{margin-top:110px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.inline-row section{min-height:180px}';document.head.append(css);",
    'const audit=window.audit={events:[],flip:null,getPopupElement:null};',
    'const hit=name=>event=>audit.events.push([name,event?.item?.label??null]);',
    'const item=(label,p={})=>({label,command:hit(label),...p});',
    "const glyph=()=>h('svg',{'data-glyph':'arrow',width:14,height:14,viewBox:'0 0 14 14'},h('path',{d:'M2 7h10M7 2v10',stroke:'currentColor'}));",
    "const template=(entry,options)=>h('a',{href:entry.url??'#',className:options.className,onClick:options.onClick,'data-original-template':entry.label}, h('span',{},entry.label),h('small',{'data-shortcut':true},' Alt+M'));",
    "const submenu=[item('Create'),item('Locked',{disabled:true}),{separator:true},{label:'Export',items:[item('CSV'),item('JSON')]},item('More tools',{template})];",
    "const model=[{label:'File',items:submenu},item('Hidden command',{visible:false}),item('Home',{url:'#home-route'}),item('Help')];",
    "const pts=id=>({root:{'data-root':id},menu:{'data-menu-root':id},submenu:{'data-submenu':id},action:{'data-action':id}});",
    "const toggle=(ref,id)=>h('button',{id,type:'button',onClick:event=>ref.current.toggle(event)},id);",
    'function App(){',
    " const popup=useRef(null);const selfMenu=useRef(null);const edge=useRef(null);const [rtl,setRTL]=useState(false);const [showHidden,setShowHidden]=useState(false);audit.flip=(key,value)=>key==='rtl'?setRTL(value):setShowHidden(value);audit.getPopupElement=()=>popup.current.getElement()?.dataset.root??null;",
    " const liveModel=showHidden?model.map(entry=>entry.label==='Hidden command'?{...entry,visible:true}:entry):model;",
    " const usePopup={model:liveModel,popup:true,onShow:()=>audit.events.push(['show']),onHide:()=>audit.events.push(['hide'])};",
    " return h('main',{className:'stage',dir:rtl?'rtl':'ltr'},h('button',{id:'before',type:'button'},'before'),",
    " h('div',{className:'row'},toggle(popup,'popup-trigger'),h(TieredMenu,{...usePopup,id:'tiered-audit-popup',ariaLabel:'Popup navigation',ref:popup,submenuIcon:glyph,pt:pts('popup')}),",
    " h('div',{id:'self-host'},toggle(selfMenu,'self-trigger'),h(TieredMenu,{id:'tiered-audit-self',model,popup:true,appendTo:'self',ref:selfMenu,pt:pts('self')}))),",
    " h('div',{className:'fixed'},toggle(edge,'edge-trigger'),h(TieredMenu,{id:'tiered-audit-edge',model,popup:true,ref:edge,pt:pts('edge')})),",
    " h('div',{className:'inline-row'},h('section',{id:'inline-host'},h('button',{id:'inline-before',type:'button'},'before inline'),h('span',{id:'tiered-audit-label',hidden:true},'Inline navigation'),",
    " h(TieredMenu,{id:'tiered-audit-inline',model,ariaLabelledBy:'tiered-audit-label',onFocus:()=>audit.events.push(['focus']),onBlur:()=>audit.events.push(['blur']),pt:pts('inline')}),h('button',{id:'inline-after',type:'button'},'after inline')),",
    " h('section',{id:'empty-host'},h(TieredMenu,{id:'tiered-audit-empty',model:[],ariaLabel:'Empty navigation',pt:pts('empty')})),",
    " h('section',{id:'bare-host'},h(TieredMenu,{id:'tiered-audit-bare',model:[item('Bare')],unstyled:true,pt:pts('bare')}))),",
    " h('button',{id:'outside',type:'button'},'outside'));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,ripple:true,cssTransition:false}},h(App)));"
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const observations = {};
    const errors = [];

    page.on('pageerror', (error) => errors.push(error.message));
    const key = (name) => page.keyboard.press(name);
    const tick = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const root = (name) => page.locator('[data-root="' + name + '"]');
    const menu = (name) => root(name).locator('ul[role=menubar]').first();
    const label = (name, text) => root(name).getByText(text, { exact: true });
    const row = (name, text) => label(name, text).locator('xpath=ancestor::li[1]');
    const link = (name, text) => row(name, text).locator('.p-menuitem-link').first();
    const trigger = (name) => page.locator('#' + name + '-trigger');
    const outside = page.locator('#outside');
    const counts = (name) => page.evaluate((n) => window.audit.events.filter(([id]) => id === n).length, name);
    const flip = (name, value) => page.evaluate(([n, v]) => window.audit.flip(n, v), [name, value]);
    const opened = (name) => root(name).isVisible();

    const open = async (name) => {
        if (!(await opened(name))) {
            await trigger(name).click();
        }

        await root(name).waitFor({ state: 'visible', timeout: 2400 });
        await tick();
    };

    const close = async (name) => {
        if (await opened(name)) {
            await outside.click();
        }

        await root(name).waitFor({ state: 'hidden', timeout: 2400 });
        await tick();
    };

    const active = async (name) => {
        await tick();

        return menu(name).evaluate((node) => {
            const id = node.getAttribute('aria-activedescendant');
            const highlighted = [...node.querySelectorAll('li[data-p-focused="true"],li.p-focus')].find((x) => x.getClientRects().length);
            const el = (id && document.getElementById(id)) || highlighted;

            return { label: el?.getAttribute('aria-label') ?? el?.querySelector('.p-menuitem-text')?.textContent ?? null, id, valid: !!id && !!document.getElementById(id) };
        });
    };

    const check = (name, actual, expected) => {
        checks.push(name);

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ check: name, actual, expected });
        }
    };

    const capture = async (target, state) => {
        await tick();
        const file = [theme, mode, scheme, state].join('-') + '.png';

        await target.screenshot({ path: join(output, file), animations: 'disabled', timeout: 3900 });
        images.push(file);
    };

    const paint = (locator) =>
        locator.evaluate((el) => {
            const rgba = (color) => {
                const c = document.createElement('canvas').getContext('2d');

                c.fillStyle = color;
                c.fillRect(0, 0, 1, 1);
                const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;

                return [r, g, b, a / 255];
            };

            const merge = (top, bottom) => {
                let a = top[3] + bottom[3] * (1 - top[3]);

                return [...top.slice(0, 3).map((v, i) => (a ? (v * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a : 0)), a];
            };

            let bg = [0, 0, 0, 0];

            for (let child = el; child; child = child.parentElement) {
                bg = merge(bg, rgba(getComputedStyle(child).backgroundColor));
            }

            bg = merge(bg, [255, 255, 255, 1]);
            const style = getComputedStyle(el);
            const fg = merge(rgba(style.color), bg);
            const lum = (rgb) =>
                rgb
                    .slice(0, 3)
                    .map((x) => x / 255)
                    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
                    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
            const [hi, lo] = [lum(bg), lum(fg)].sort((a, b) => b - a);

            return { ratio: (hi + 0.05) / (lo + 0.05), fg, bg, color: style.color, background: style.backgroundColor, outline: style.outline, shadow: style.boxShadow, direction: style.direction };
        });

    await page.goto(url);
    await root('inline').waitFor();
    await tick();
    check('inline root renders without opening a popup', [await opened('inline'), await opened('popup')], [true, false]);
    check('bare component keeps PT marker and has no default class', await root('bare').evaluate((n) => !n.classList.contains('p-tieredmenu')), true);
    check('empty menu contains no focusable command', await menu('empty').locator('li').count(), 0);
    check('inline vertical menubar is named by ariaLabelledBy', [await menu('inline').getAttribute('aria-orientation'), await root('inline').getByRole('menubar', { name: 'Inline navigation' }).count()], ['vertical', 1]);
    await capture(root('inline'), 'inline-rest');

    await page.locator('#inline-before').focus();
    await key('Tab');
    check('inline Tab focuses first visual item', (await active('inline')).label, 'File');
    await key('Tab');
    check('inline next Tab leaves menu', await page.locator('#inline-after').evaluate((n) => document.activeElement === n), true);
    await key('Shift+Tab');
    check('inline reverse Tab focuses last visual item', (await active('inline')).label, 'Help');
    check('inline focus and blur callbacks fire', [(await counts('focus')) > 0, (await counts('blur')) > 0], [true, true]);
    await outside.click();

    await open('popup');
    check('popup uses body portal and public ref points to the rendered root', [await root('popup').evaluate((n) => n.parentElement === document.body), await page.evaluate(() => window.audit.getPopupElement())], [true, 'popup']);
    check('popup root has vertical menubar role and supplied accessible name', [await menu('popup').getAttribute('aria-orientation'), await root('popup').getByRole('menubar', { name: 'Popup navigation' }).count()], ['vertical', 1]);
    const triggerAria = await trigger('popup').evaluate((node) => ({ controls: node.getAttribute('aria-controls'), popup: node.getAttribute('aria-haspopup'), expanded: node.getAttribute('aria-expanded') }));
    const popupId = await root('popup').getAttribute('id');

    observations.triggerAria = triggerAria;
    check('popup trigger automatically points to the opened menu', triggerAria.controls === popupId && triggerAria.popup !== null && triggerAria.expanded === 'true', true);
    check('opening focuses valid first popup option', [(await active('popup')).label, (await active('popup')).valid], ['File', true]);
    check('initial model hides an invisible command', await label('popup', 'Hidden command').count(), 0);
    await capture(root('popup'), 'popup-keyboard-root');
    await key('End');
    check('End reaches last root item', (await active('popup')).label, 'Help');
    await key('Home');
    check('Home returns to first root item', (await active('popup')).label, 'File');
    await key('Space');
    await tick();
    const openedBySpace = await row('popup', 'Create').isVisible();

    check('Space on a group opens its submenu', openedBySpace, true);

    if (!openedBySpace) {
        await link('popup', 'File').click();
    }

    await row('popup', 'Create').waitFor({ timeout: 2300 });
    const attrs = await row('popup', 'File').evaluate((node) => {
        const sub = node.querySelector('ul');
        const control = [node, node.querySelector('a')].find((x) => x?.hasAttribute('aria-controls'));

        return {
            controls: control?.getAttribute('aria-controls'),
            popup: node.getAttribute('aria-haspopup'),
            expanded: node.getAttribute('aria-expanded'),
            submenu: sub?.id ?? null,
            role: sub?.getAttribute('role'),
            labelledby: sub?.getAttribute('aria-labelledby')
        };
    });

    observations.popupAria = attrs;
    check('group/submenu ARIA has expanded menu relationship', attrs.popup === 'menu' && attrs.expanded === 'true' && attrs.role === 'menu' && !!attrs.controls && attrs.controls === attrs.submenu, true);
    check('submenu accessible label names its trigger', !!attrs.labelledby && (await page.evaluate((id) => !!document.getElementById(id), attrs.labelledby)), true);
    check('disabled and separator expose expected states', [await row('popup', 'Locked').getAttribute('aria-disabled'), await menu('popup').getByRole('separator').count()], ['true', 1]);
    check('submenu icon uses passed custom SVG', (await row('popup', 'File').locator('[data-glyph=arrow]').count()) > 0, true);
    observations.activeHeading = await paint(label('popup', 'File'));
    observations.leaf = await paint(label('popup', 'Create'));
    check('active menu heading and current leaf text clear 4.5:1', [observations.activeHeading.ratio >= 4.5, observations.leaf.ratio >= 4.5], [true, true]);
    await link('popup', 'File').hover();
    await tick();
    observations.hoverHeading = await paint(label('popup', 'File'));
    check('hovered active heading clears 4.5:1', observations.hoverHeading.ratio >= 4.5, true);
    await capture(page, 'popup-expanded-hover');
    await page.mouse.move(2, 2);
    await key('ArrowRight');
    await tick();
    await key('m');
    const typed = await active('popup');

    check('printable key moves focus to matching submenu command', typed.label, 'More tools');

    if (typed.label === 'More tools') {
        await key('Space');
    }

    check('Space triggers focused custom command', await counts('More tools'), 1);
    await close('popup');

    await open('popup');
    await flip('show', true);
    await tick();
    check('popup renders a live visibility update', await label('popup', 'Hidden command').count(), 1);
    await flip('show', false);
    await tick();
    await link('popup', 'File').click();
    await label('popup', 'More tools').waitFor({ timeout: 2100 });
    check('custom template shortcut is visible', await root('popup').locator('[data-original-template="More tools"]').locator('[data-shortcut]').textContent(), ' Alt+M');
    await root('popup').locator('[data-original-template="More tools"]').click();
    check('template pointer action invokes real command', (await counts('More tools')) > 0, true);
    await close('popup');

    await open('popup');
    await link('popup', 'Home').click();
    check('URL action navigates locally and dismisses popup', [new URL(page.url()).hash, await opened('popup')], ['#home-route', false]);
    await close('popup');
    await open('popup');
    const previous = await counts('File');

    await key('Tab');
    await tick();
    check('popup Tab does not activate a command and closes menu', [await counts('File'), await opened('popup')], [previous, false]);
    await close('popup');
    await open('popup');
    await key('Shift+Tab');
    await tick();
    check('popup Shift+Tab closes without activating a command', [await counts('File'), await opened('popup')], [previous, false]);
    await close('popup');
    await open('popup');
    await outside.click();
    await root('popup').waitFor({ state: 'hidden', timeout: 2200 });
    check('show and hide callbacks fire for popup toggles', [(await counts('show')) > 0, (await counts('hide')) > 0], [true, true]);

    await open('self');
    check('appendTo self keeps popup within the host', await page.locator('#self-host').locator('[data-root=self]').count(), 1);
    await capture(page, 'self-appended-open');
    await close('self');
    await open('edge');
    await link('edge', 'File').click();
    await row('edge', 'Create').waitFor({ timeout: 2400 });
    const edgeRoot = await link('edge', 'File').boundingBox();
    const edgeChild = await link('edge', 'Create').boundingBox();

    observations.rightEdge = { root: edgeRoot, child: edgeChild };
    check('nested popup flips left into viewport near right edge', edgeChild.x >= 0 && edgeChild.x + edgeChild.width <= edgeRoot.x + 4, true);
    await capture(page, 'right-edge-flip');
    await close('edge');

    await flip('rtl', true);
    // The trigger owns the direction for a body portal; apply document direction as the normal app RTL boundary.
    await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
    });
    await open('popup');
    await key('ArrowLeft');
    await tick();
    const rtlChild = await row('popup', 'Create').isVisible();

    check('RTL logical Left opens next submenu', rtlChild, true);

    if (!rtlChild) {
        await link('popup', 'File').click();
    }

    await row('popup', 'Create').waitFor({ timeout: 2100 });
    const rtlRootBox = await link('popup', 'File').boundingBox();
    const rtlChildBox = await link('popup', 'Create').boundingBox();

    observations.rtl = { dir: (await paint(label('popup', 'File'))).direction, parent: rtlRootBox, child: rtlChildBox };
    check('RTL opened submenu points to inline-end', [observations.rtl.dir, rtlChildBox.x + rtlChildBox.width <= rtlRootBox.x + 4], ['rtl', true]);
    await capture(page, 'rtl-expanded');
    await close('popup');

    check('no unhandled browser errors', errors, []);

    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'tieredmenu-state-matrix', useInstalledPackage: !historical, v10CssPath: process.env.MANTLE_TEST_V10_TIEREDMENU_CSS, pageOptions: { viewport: { width: 1180, height: 760 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings: row }) => row.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, checks: report.reduce((n, x) => n + x.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'TieredMenu state matrix findings');
