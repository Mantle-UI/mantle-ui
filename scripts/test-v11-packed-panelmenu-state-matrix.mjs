/* Documented controlled, navigation, and paint states of installed PanelMenu. */
import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = process.env.MANTLE_TEST_SCREENSHOTS;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
assert.ok(out, 'Set MANTLE_TEST_SCREENSHOTS.');
await mkdir(out, { recursive: true });

const fixture = `
import {createElement as h, useState, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {PanelMenu} from '@mantle-ui/react/panelmenu';
IMPORT_PRESET
const css=document.createElement('style');
css.textContent=':root{color-scheme:light}body{margin:0}.stage{padding:18px;font:15px system-ui}.stage section{width:360px;max-width:100%;margin-bottom:20px}button{color-scheme:light}.actions{display:flex;gap:7px;margin-bottom:8px}';
document.head.append(css);
const audit=window.audit={events:[],flip:null};
const icon=(name)=>()=>h('svg',{'data-glyph':name,width:15,height:15,viewBox:'0 0 15 15'},h('path',{stroke:'currentColor',d:name==='expand'?'M3 7h8M7 3v8':'M3 7h8'}));
const events=(name)=>e=>audit.events.push([name,e.item.key,Boolean(e.originalEvent)]);
function App(){
 const [keys,setKeys]=useState({files:true,folder:true});
 const [rtl,setRTL]=useState(false);
 const [show,setShow]=useState(false);
 const ref=useRef(null);
 audit.flip=(name,value)=>name==='rtl'?setRTL(value):setShow(value);
 audit.ref=()=>ref.current?.getElement?.()?.dataset.auditRoot??null;
 const model=[
   {label:'Files',key:'files',icon:'pi pi-folder',items:[{label:'Folder',key:'folder',items:[{label:'Route',key:'route',url:'#panel-route',target:'_self',command:events('command')},{label:'Disabled child',key:'no',disabled:true,command:events('disabled')}]},{separator:true},{label:'Export',key:'export',command:events('command')},{label:'Conditional',visible:show,key:'conditional'}]},
   {label:'Disabled section',key:'blocked',disabled:true,command:events('disabled'),items:[{label:'Hidden child',key:'hidden'}]},
   {label:'Settings',key:'settings',items:[{label:'Preferences',key:'prefs',command:events('command')}]}
 ];
 const put=(next)=>{audit.events.push(['keys',Object.keys(next).sort()]);setKeys(next);};
 const pt={root:{'data-audit-root':'subject'},header:({context})=>({'data-active':String(Boolean(context.active))}),headerLabel:{'data-header-label':true},menuitem:{'data-menu-item':true},label:{'data-leaf-label':true},separator:{'data-separator':true}};
 return h('main',{className:'stage',dir:rtl?'rtl':'ltr'},
 h('section',{id:'subject'},
   h('div',{className:'actions'},h('button',{id:'expand-all',type:'button',onClick:()=>setKeys({files:true,folder:true,settings:true})},'Expand all'),
   h('button',{id:'collapse-all',type:'button',onClick:()=>setKeys({})},'Collapse all'),
   h('button',{id:'before',type:'button'},'Before')),
   h(PanelMenu,{id:'audit-panelmenu',model,ref,pt,multiple:true,expandedKeys:keys,onExpandedKeysChange:put,onOpen:events('open'),onClose:events('close'),expandIcon:icon('expand'),collapseIcon:icon('collapse')}),
   h('button',{id:'after',type:'button'},'After')),
 h('section',{id:'multi-local'},h(PanelMenu,{multiple:true,model:[{label:'A',items:[{label:'A1'}]},{label:'B',items:[{label:'B1'}]}]})),
 h('section',{id:'unpainted'},h(PanelMenu,{unstyled:true,pt:{root:{'data-unstyled':'preserved'}},model:[{label:'Plain',items:[{label:'Plain item'}]}]})),
 h('section',{id:'empty'},h(PanelMenu,{id:'empty-menu',model:[],pt:{root:{'data-empty':'preserved'}}})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:true}},h(App)));
`;

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const observations = {};
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const subject = page.locator('#subject');
    const root = subject.locator('[data-audit-root]');
    const head = (name) => subject.getByRole('button', { name, exact: true });
    const row = (name) => subject.getByRole('treeitem', { name, exact: true });
    const label = (name) => row(name).getByText(name, { exact: true });
    const hl = (name) => head(name).getByText(name, { exact: true });
    const tree = () => row('Folder').locator('xpath=ancestor::ul[@role="tree"]');
    const key = (name) => page.keyboard.press(name);
    const tick = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const check = (name, value, expected) => {
        checks.push(name);
        if (JSON.stringify(value) !== JSON.stringify(expected)) {
            findings.push({ check: name, actual: value, expected });
        }
    };
    const signal = () => page.evaluate(() => window.audit.events);
    const expanded = (name) => head(name).getAttribute('aria-expanded');
    const capture = async (target, state) => {
        await tick();
        const file = [theme, mode, scheme, state].join('-') + '.png';
        await target.screenshot({ path: join(out, file), animations: 'disabled', timeout: 3900 });
        images.push(file);
    };
    const focus = (el) => el.evaluate((n) => document.activeElement === n);
    const activeName = async () => tick().then(() => tree().evaluate((el) => document.getElementById(el.getAttribute('aria-activedescendant'))?.getAttribute('aria-label') ?? null));
    const paint = (el) =>
        el.evaluate((n) => {
            const canvas = document.createElement('canvas').getContext('2d');
            const rgba = (c) => {
                canvas.clearRect(0, 0, 1, 1);
                canvas.fillStyle = c;
                canvas.fillRect(0, 0, 1, 1);
                const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
                return [r, g, b, a / 255];
            };
            const merge = (a, b) => {
                const alpha = a[3] + b[3] * (1 - a[3]);
                return [...a.slice(0, 3).map((v, i) => (alpha ? (v * a[3] + b[i] * b[3] * (1 - a[3])) / alpha : 0)), alpha];
            };
            let bg = [0, 0, 0, 0];
            for (let cursor = n; cursor; cursor = cursor.parentElement) {
                bg = merge(bg, rgba(getComputedStyle(cursor).backgroundColor));
            }
            bg = merge(bg, [255, 255, 255, 1]);
            const raw = getComputedStyle(n).color;
            const fg = merge(rgba(raw), bg);
            const l = (rgb) =>
                rgb
                    .slice(0, 3)
                    .map((v) => v / 255)
                    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
            const [hi, lo] = [l(bg), l(fg)].sort((a, b) => b - a);
            return { ratio: (hi + 0.05) / (lo + 0.05), raw, fg, bg };
        });

    await page.goto(url);
    await row('Route').waitFor();
    await tick();
    check('controlled initial open state includes the keyed nested branch only', [await expanded('Files'), await row('Folder').getAttribute('aria-expanded'), await expanded('Settings')], ['true', 'true', 'false']);
    check('PT can identify the render root and active header labels', [await root.count(), await hl('Files').getAttribute('data-header-label')], [1, 'true']);
    const region = subject.locator('[id=' + JSON.stringify(await head('Files').getAttribute('aria-controls')) + ']');
    const route = row('Route');
    check('header points to a labelled region', [await region.getAttribute('role'), await region.getAttribute('aria-labelledby')], ['region', await head('Files').getAttribute('id')]);
    check(
        'nested item level, position, set size, group and accessible name are exposed',
        [await route.getAttribute('aria-level'), await route.getAttribute('aria-posinset'), await route.getAttribute('aria-setsize'), await route.evaluate((n) => n.parentElement.getAttribute('role')), await route.getAttribute('aria-label')],
        ['2', '1', '2', 'group', 'Route']
    );
    check('hidden model entry is absent; the separator is not counted in size', [await row('Conditional').count(), await row('Export').getAttribute('aria-setsize')], [0, '2']);
    check('collapsed and expanded header icons are customizable independently', [await head('Files').locator('[data-glyph=collapse]').count(), await head('Settings').locator('[data-glyph=expand]').count()], [1, 1]);
    observations.initial = { headerOpen: await paint(hl('Files')), headerClosed: await paint(hl('Settings')), group: await paint(label('Folder')), leaf: await paint(label('Route')) };
    await capture(root, 'controlled-open');

    await page.locator('#expand-all').click();
    await row('Preferences').waitFor();
    check('external expand-all preserves the prior nesting and opens its sibling', [await expanded('Files'), await expanded('Settings'), await row('Route').isVisible()], ['true', 'true', true]);
    check('programmatic state changes are not reported as user callbacks', await signal(), []);
    await page.locator('#collapse-all').click();
    await route.waitFor({ state: 'hidden' });
    check('external collapse-all makes children inaccessible', [await expanded('Files'), await expanded('Settings'), await route.count()], ['false', 'false', 0]);
    await capture(root, 'controlled-collapsed');

    await page.locator('#before').focus();
    await key('Tab');
    check('Tab enters the first enabled header', await focus(head('Files')), true);
    await key('ArrowDown');
    check('Down skips the disabled header', await focus(head('Settings')), true);
    await key('Home');
    await key('Space');
    await row('Folder').waitFor();
    check('Space opens the controlled header with exact callbacks', await signal(), [
        ['keys', ['files']],
        ['open', 'files', true]
    ]);
    await key('ArrowDown');
    check('Down on expanded header moves DOM and managed focus into its tree', [await focus(tree()), await activeName()], [true, 'Folder']);
    await capture(root, 'keyboard-tree-focused');
    observations.focusedGroup = await paint(label('Folder'));
    await key('ArrowRight');
    await route.waitFor();
    await tick();
    await key('ArrowRight');
    check('Right expands and then enters the controlled child', [await activeName(), (await signal()).at(-1)], ['Route', ['keys', ['files', 'folder']]]);
    check('disabled nested item stays unavailable and is excluded from selection', [await row('Disabled child').getAttribute('aria-disabled'), (await row('Disabled child').getAttribute('aria-selected')) === 'true'], ['true', false]);
    await key('ArrowDown');
    check('Down traverses visible nodes, skipping disabled and separator', await activeName(), 'Export');
    await key('ArrowUp');
    check('Up traverses back to the enabled sibling', await activeName(), 'Route');
    observations.focusedLeaf = await paint(label('Route'));
    const anchor = route.locator('a').first();
    check('documented router URL/target are kept on leaf action', [await anchor.getAttribute('href'), await anchor.getAttribute('target')], ['#panel-route', '_self']);
    await anchor.click();
    check('pointer route updates the same document', await page.evaluate(() => location.hash), '#panel-route');
    if (!(await route.isVisible())) {
        await page.locator('#expand-all').click();
        await route.waitFor();
    }
    await tree().focus();
    await key('Home');
    if ((await activeName()) === 'Folder') {
        await key('ArrowRight');
    }
    const beforeSpace = (await signal()).filter(([n, k]) => n === 'command' && k === 'route').length;
    await key('Space');
    check('documented Space runs the focused leaf command once', (await signal()).filter(([n, k]) => n === 'command' && k === 'route').length, beforeSpace + 1);
    if (!(await row('Folder').isVisible())) {
        await page.locator('#expand-all').click();
        await row('Folder').waitFor();
    }

    await tree().focus();
    await key('Shift+Tab');
    const exitedTree = !(await focus(tree()));
    check('reverse Tab leaves the tree', exitedTree, true);

    await head('Files').focus();
    await key('Enter');
    await route.waitFor({ state: 'hidden' });
    check('Enter closes without emitting a stale command', (await signal()).at(-1), ['close', 'files', true]);
    await page.evaluate(() => window.audit.flip('show', true));
    await page.locator('#expand-all').click();
    await row('Conditional').waitFor();
    check('model visibility updates accessible position and set size', [await row('Conditional').getAttribute('aria-posinset'), await row('Conditional').getAttribute('aria-setsize')], ['3', '3']);

    await head('Files').hover();
    await tick();
    observations.hoverHeading = await paint(hl('Files'));
    await label('Route').hover();
    await tick();
    observations.hoverLeaf = await paint(label('Route'));
    for (const [state, sample] of Object.entries({ ...observations.initial, focusedGroup: observations.focusedGroup, focusedLeaf: observations.focusedLeaf, hoverHeading: observations.hoverHeading, hoverLeaf: observations.hoverLeaf })) {
        check(state + ' foreground clears 4.5:1', sample.ratio >= 4.5, true);
    }
    await capture(root, 'nested-leaf-hover');

    const before = await label('Route').boundingBox();
    await page.evaluate(() => window.audit.flip('rtl', true));
    await tick();
    const after = await label('Route').boundingBox();
    check('RTL inherits direction and mirrors nested indentation', [await label('Route').evaluate((n) => getComputedStyle(n).direction), after.x > before.x], ['rtl', true]);
    await capture(root, 'controlled-rtl');

    const multi = page.locator('#multi-local');
    await multi.getByRole('button', { name: 'A', exact: true }).click();
    await multi.getByRole('button', { name: 'B', exact: true }).click();
    check('uncontrolled multiple is not exclusive', [await multi.getByText('A1', { exact: true }).isVisible(), await multi.getByText('B1', { exact: true }).isVisible()], [true, true]);
    const bare = page.locator('#unpainted');
    check('unstyled preserves PT but omits styled classes', [await bare.locator('[data-unstyled=preserved]').count(), await bare.locator('.p-panelmenu').count()], [1, 0]);
    await bare.getByRole('button', { name: 'Plain', exact: true }).click();
    check('unstyled remains functional', await bare.getByRole('treeitem', { name: 'Plain item', exact: true }).isVisible(), true);
    check('empty menu preserves PT without adding focusable items', [await page.locator('#empty [data-empty=preserved]').count(), await page.locator('#empty [role=button],#empty [role=treeitem]').count()], [1, 0]);
    await capture(bare, 'unstyled-open');
    check('no browser errors', errors, []);
    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'panelmenu-state-matrix', useInstalledPackage: !historical, v10CssPath: process.env.MANTLE_TEST_PRIME_CSS, pageOptions: { viewport: { width: 900, height: 980 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings: result }) => result.map((r) => ({ theme, mode, scheme, ...r })));
process.stdout.write(JSON.stringify({ contexts: report.length, checks: report.reduce((sum, row) => sum + row.checks.length, 0), findings }) + '\\n');
assert.equal(findings.length, 0, 'PanelMenu state matrix findings');
