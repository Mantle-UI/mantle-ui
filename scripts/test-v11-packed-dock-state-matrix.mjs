/* Dock browser evidence through the documented packed entrypoint. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const old = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
assert.ok(!/msedge|microsoft[\\/]+edge/i.test(process.env.MANTLE_TEST_BROWSER ?? ''), 'Set the named Chromium executable.');
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';

const fixture = `
import React,{createElement as h,cloneElement,useRef,useEffect} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dock} from '@mantle-ui/react/dock';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent=
'html,body{margin:0;background:var(--audit-root,#fff)}'
+'#stage{box-sizing:border-box;display:grid;grid-template-columns:repeat(2,minmax(230px,1fr));gap:16px;padding:12px;width:100%;font:14px Arial,sans-serif}'
+'.dock-case{position:relative;min-width:0;min-height:290px;background:var(--audit-root,#fff);border:1px solid transparent}'
+'.dock-case[data-case=native] [role=menu]{background:#102b33;color:#fff}'
+'#outside{position:fixed;opacity:0;top:3px;left:3px;width:10px;height:10px;z-index:10000}'
+'.svg-dock{flex:none;fill:currentColor}.dock-template{pointer-events:none}'
+'@media(max-width:600px){#stage{grid-template-columns:minmax(0,1fr)}.dock-case:not([data-case=small]){display:none}.dock-case[data-case=small]{min-height:200px}}';
document.head.append(styles);
window.dockProbe={calls:{},instances:{},versions:[React.version,ReactDOM.version]};
const before = id=>window.dockProbe.calls[id]??=[];
const icon=opts=>h('svg',{...opts.iconProps,className:[opts.iconProps?.className,'svg-dock'].filter(Boolean).join(' '),'data-glyph':true,viewBox:'0 0 16 16','aria-hidden':'true'},h('path',{d:'M0 2h16v12H0z'}));
const image=opts=>h('img',{...opts.iconProps,'data-image':true,width:19,height:17,alt:'Local glyph',src:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2219%22 height=%2217%22 viewBox=%220 0 19 17%22%3E%3Cpath fill=%22%233c7196%22 d=%22M0 2h19v13H0z%22/%3E%3C/svg%3E'});
function model(id,small){
 const row=(label,properties={})=>({label,command:event=>before(id).push(['command',label,event.originalEvent.type]),icon,...properties});
 const middle=row('Template',{template:(item,options)=>cloneElement(options.element,{'data-template':true},h('span',{className:'dock-template'},icon({iconProps:{className:'p-dock-action-icon'}})))});
 const all=[row('First',{icon:image}),row('Previous'),middle,row('Unavailable',{disabled:true}),row('Last'),row('Hidden',{visible:false}),row('URL action',{url:'#dock-destination',target:'_self'})];
 return small?all.slice(0,4):all;
}
const dt={container:{background:'rgb(29,65,57)'},item:{hoverBackground:'rgb(42,91,66)',hoverColor:'white'}};
function Row({id,position='bottom',rtl=false,small=false,zoom=true,tokens=false,css=false,unstyled=false,empty=false}){
 const ref=useRef(null);useEffect(()=>{window.dockProbe.instances[id]=()=>ref.current.getElement().id;},[id]);
 const label=id==='top'?{'aria-labelledby':id+'-heading'}:{'aria-label':'Dock '+id};
 return h('section',{className:'dock-case','data-case':id,dir:rtl?'rtl':undefined},
    id==='top'?h('span',{id:id+'-heading'},'Dock top'):null,
    h(Dock,{...label,id,ref,position,model:empty?[]:model(id,small),magnification:zoom,unstyled,
     header:(id==='top'||id==='left')?()=>h('span',{'data-slot':'header'},'Header'):undefined,
     footer:(id==='top'||id==='left')?h('span',{'data-slot':'footer'},'Footer'):undefined,
     pt:{root:{'data-part':'root'},menu:{'data-part':'menu'},container:{'data-part':'container'},menuitem:{'data-part':'item'},action:{'data-part':'action'}},
     style:css?{'--mantle-dock-container-background':'rgb(30,63,76)'}:undefined,dt:tokens?dt:undefined,
     onFocus:()=>before(id).push(['focus']),onBlur:()=>before(id).push(['blur'])}));
}
function Scene(){
 return h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},
  h('main',{id:'stage'},
   h('button',{id:'outside',type:'button'},'Outside'),
   h(Row,{id:'bottom'}),h(Row,{id:'top',position:'top'}),h(Row,{id:'left',position:'left'}),h(Row,{id:'right',position:'right'}),
   h(Row,{id:'rtl',rtl:true}),h(Row,{id:'zoom-off',zoom:false}),h(Row,{id:'style',css:true}),h(Row,{id:'tokens',tokens:true}),h(Row,{id:'native',unstyled:true}),
   h(Row,{id:'empty',empty:true}),h(Row,{id:'small',small:true}),h('button',{id:'after',type:'button'},'After docks'),h('span',{id:'dock-destination'})));
}
createRoot(document.querySelector('#app')).render(h(Scene));
`;

const rgba = (value) => {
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
    await page.waitForFunction(() => window.dockProbe.versions.every((version) => version.startsWith('19.')));
    const screenshots = {};
    const findings = [];
    const browserErrors = [];
    page.on('pageerror', (error) => browserErrors.push(error.message));
    const paintings = {};
    const scope = {};
    const colors = [];
    const check = (name, ok, details) => {
        if (!ok) findings.push({ name, details });
    };
    const byId = (id) => page.locator('#' + id);
    const area = (id) => page.locator('[data-case="' + id + '"]');
    const menu = (id) => byId(id).getByRole('menu');
    const row = (id, label) => (old ? menu(id).locator('li[aria-label=' + JSON.stringify(label) + ']') : menu(id).getByRole('menuitem', { name: label, exact: true }));
    const action = (id, label) => row(id, label).locator('a').first();
    const outside = byId('outside');
    const pause = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const calls = (id) => page.evaluate((id) => window.dockProbe.calls[id] ?? [], id);
    const commandLabels = async (id) => (await calls(id)).filter(([type]) => type === 'command').map(([, label]) => label);
    const readFocus = (id) =>
        menu(id).evaluate((node) => {
            const current = node.getAttribute('aria-activedescendant');
            const target = current && document.getElementById(current);
            return { menu: node === document.activeElement, key: current, label: target?.getAttribute('aria-label') ?? null };
        });
    const checkFocus = async (id, label, step) => {
        await pause();
        const actual = await readFocus(id);
        check(id + ' ' + step, actual.menu && actual.label === label, actual);
    };
    const surface = await byId('bottom').evaluate((node, scheme) => {
        const local = getComputedStyle(node);
        const host = getComputedStyle(document.documentElement);
        return local.getPropertyValue('--mantle-surface-ground').trim() || host.getPropertyValue('--surface-ground').trim() || (scheme === 'dark' ? '#171717' : '#fff');
    }, scheme);
    scope.surface = await page.evaluate((color) => {
        document.documentElement.style.setProperty('--audit-root', color);
        return getComputedStyle(document.body).backgroundColor;
    }, surface);
    await page.evaluate(async () => {
        await document.fonts.ready;
    });
    const capture = async (name, node) => {
        await pause();
        const file = path.join(output, [theme, scheme, mode, name].join('-') + '.png');
        const buffer = await node.screenshot({ path: file, animations: 'disabled', timeout: 18_000 });
        screenshots[name] = createHash('sha256').update(buffer).digest('hex');
    };
    const paint = async (name, id, label) => {
        const out = await row(id, label).evaluate((node) => {
            const read = (n) => {
                if (!n) return null;
                const c = getComputedStyle(n);
                return {
                    color: c.color,
                    background: c.backgroundColor,
                    border: c.borderTopColor,
                    opacity: c.opacity,
                    fill: c.fill,
                    transform: c.transform,
                    origin: c.transformOrigin,
                    outline: [c.outlineStyle, c.outlineWidth, c.outlineColor, c.outlineOffset],
                    shadow: c.boxShadow
                };
            };
            const action = node.querySelector('a');
            const container = node.closest('[data-part=container]');
            const icon = action?.querySelector('svg');
            const box = (n) => {
                const a = n.getBoundingClientRect();
                return [a.width, a.height];
            };
            return {
                icon: read(icon),
                action: read(action),
                item: read(node),
                content: read(action?.parentElement),
                container: read(container),
                list: read(node.closest('[role=menu]')),
                root: read(node.closest('[data-part=root]')),
                size: box(node),
                disabled: node.getAttribute('aria-disabled'),
                pressed: action?.matches(':active'),
                hovered: action?.matches(':hover'),
                focused: node.getAttribute('data-p-focused')
            };
        });
        paintings[name] = out;
        if (out.icon && out.container) {
            const base = [out.root, out.container, out.list, out.item, out.content, out.action].filter(Boolean).reduce((base, x) => over(rgba(x.background), base), rgba(scope.surface));
            colors.push({ name, actual: ratio(over(rgba(out.icon.color), base), base), ink: out.icon.color, base, pressed: out.pressed });
        }
        return out;
    };
    const transforms = (id) =>
        menu(id).evaluate((node) =>
            Array.from(node.querySelectorAll('li[aria-label]'), (element) => {
                const css = getComputedStyle(element);
                return [element.getAttribute('aria-label'), css.transform === 'none' ? 1 : new DOMMatrixReadOnly(css.transform).a];
            })
        );
    const waitScale = (item, value) =>
        item.evaluate(
            (element, value) =>
                new Promise((resolve) => {
                    const until = performance.now() + 800;
                    function read() {
                        const matrix = getComputedStyle(element).transform;
                        const scale = matrix === 'none' ? 1 : new DOMMatrixReadOnly(matrix).a;
                        if (Math.abs(scale - value) < 0.02 || performance.now() >= until) {
                            resolve(scale);
                            return;
                        }
                        requestAnimationFrame(read);
                    }
                    read();
                }),
            value
        );
    const modes = ['bottom', 'top', 'left', 'right'];
    if (!old) check('actual installed React19 refs', await page.evaluate(() => window.dockProbe.instances.bottom() === 'bottom'));
    for (const id of modes) {
        const orientation = await menu(id).getAttribute('aria-orientation');
        check(id + ' orientation', orientation === (id === 'top' || id === 'bottom' ? 'horizontal' : 'vertical'), orientation);
        check(
            id + ' named menu',
            (await byId(id)
                .getByRole('menu', { name: 'Dock ' + id, exact: true })
                .count()) === 1
        );
        check(id + ' hidden omitted', (await menu(id).getByRole('menuitem', { name: 'Hidden', exact: true }).count()) === 0);
        await capture(id + '-rest', area(id));
    }
    check('disabled aria', (await row('bottom', 'Unavailable').getAttribute('aria-disabled')) === 'true');
    const source = await action('bottom', 'First')
        .locator('img')
        .evaluate((el) => ({ loaded: el.complete && el.naturalWidth === 19, label: el.alt }));
    check('offline documented image template', source.loaded && source.label === 'Local glyph', source);
    check('header template', (await byId('top').locator('[data-slot=header]').count()) === 1);
    check('footer JSX', (await byId('left').locator('[data-slot=footer]').count()) === 1);
    await outside.click();
    await paint('rest', 'bottom', 'Template');
    await paint('disabled', 'bottom', 'Unavailable');

    await action('bottom', 'Template').hover();
    await waitScale(row('bottom', 'Template'), 1.6);
    scope.zoom = await transforms('bottom');
    check(
        'zoom finger and neighbors',
        JSON.stringify(scope.zoom.slice(0, 5)) ===
            JSON.stringify([
                ['First', 1.2],
                ['Previous', 1.4],
                ['Template', 1.6],
                ['Unavailable', 1.4],
                ['Last', 1.2]
            ]),
        scope.zoom
    );
    await paint('hover', 'bottom', 'Template');
    await capture('magnified', area('bottom'));
    await page.mouse.down();
    await paint('pressed', 'bottom', 'Template');
    await capture('pressed', area('bottom'));
    await page.mouse.move(900, 850);
    await page.mouse.up();
    await waitScale(row('bottom', 'Template'), 1);
    check(
        'pointer leave restores scale',
        (await transforms('bottom')).every(([, scale]) => scale === 1),
        await transforms('bottom')
    );

    await action('zoom-off', 'Template').hover();
    check(
        'magnification opt-out',
        (await transforms('zoom-off')).every(([, scale]) => scale === 1),
        await transforms('zoom-off')
    );
    await capture('magnification-off', area('zoom-off'));
    await action('left', 'Template').hover();
    await waitScale(row('left', 'Template'), 1.6);
    check(
        'vertical zoom neighbor',
        (await transforms('left')).some(([label, scale]) => label === 'Previous' && scale === 1.4),
        await transforms('left')
    );
    await paint('vertical-magnified', 'left', 'Template');
    await capture('vertical-magnified', area('left'));
    await outside.click();
    await row('bottom', 'Unavailable').click({ force: true });
    check('disabled blocked and pointer release did not commit', (await commandLabels('bottom')).length === 0, await commandLabels('bottom'));

    await outside.focus();
    await page.keyboard.press('Tab');
    await checkFocus('bottom', 'First', 'Tab first');
    await paint('normal-focus', 'bottom', 'Previous');
    await page.keyboard.press('ArrowRight');
    await checkFocus('bottom', 'Previous', 'Right');
    await paint('focus', 'bottom', 'Previous');
    await capture('keyboard-focus', area('bottom'));
    await page.keyboard.press('ArrowRight');
    await checkFocus('bottom', 'Template', 'template focus');
    await page.keyboard.press('Space');
    await pause();
    await page.keyboard.press('ArrowRight');
    await checkFocus('bottom', 'Last', 'Right skips disabled');
    await page.keyboard.press('Enter');
    await pause();
    check('keyboard commands once', JSON.stringify(await commandLabels('bottom')) === JSON.stringify(['Template', 'Last']), await commandLabels('bottom'));
    await page.keyboard.press('End');
    await checkFocus('bottom', 'URL action', 'End');
    await page.keyboard.press('Home');
    await checkFocus('bottom', 'First', 'Home');
    await page.keyboard.press('Tab');
    await pause();
    check('Tab exits current menu', !(await readFocus('bottom')).menu);
    await page.keyboard.press('Shift+Tab');
    await pause();
    scope.shiftTabReturn = await readFocus('bottom');

    await action('bottom', 'Template').click();
    check('template pointer command once', JSON.stringify(await commandLabels('bottom')) === JSON.stringify(['Template', 'Last', 'Template']), await commandLabels('bottom'));
    await action('bottom', 'URL action').click();
    scope.urlAction = { hash: await page.evaluate(() => location.hash), commands: await commandLabels('bottom') };
    await outside.click();
    await menu('left').focus();
    await page.keyboard.press('ArrowDown');
    await checkFocus('left', 'Previous', 'vertical down');
    await page.keyboard.press('ArrowUp');
    await checkFocus('left', 'First', 'vertical up');
    await page.keyboard.press('ArrowRight');
    await checkFocus('left', 'First', 'vertical ignores right');
    await menu('rtl').focus();
    await page.keyboard.press('ArrowLeft');
    await checkFocus('rtl', 'Previous', 'physical left reaches next in RTL');
    await page.keyboard.press('ArrowRight');
    await checkFocus('rtl', 'First', 'physical right reaches previous in RTL');
    await paint('rtl-focus', 'rtl', 'Template');
    await capture('rtl-focus', area('rtl'));

    if (!old) {
        const background = (id) =>
            byId(id)
                .locator('[data-part=container]')
                .evaluate((node) => getComputedStyle(node).backgroundColor);
        const css = await background('style');
        check('explicit CSS token', css === 'rgb(30, 63, 76)', css);
        if (mode === 'runtime') {
            const values = await background('tokens');
            check('explicit public DT token', values === 'rgb(29, 65, 57)', values);
        }
        const native = await menu('native').evaluate((node) => [node.classList.contains('p-dock-list'), getComputedStyle(node).backgroundColor]);
        check('unstyled host style', !native[0] && native[1] === 'rgb(16, 43, 51)', native);
    }
    await menu('empty').focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await pause();
    const empty = await readFocus('empty');
    check('empty menu safe', empty.menu && !empty.key, empty);

    await page.emulateMedia({ forcedColors: 'active' });
    await outside.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await pause();
    const forced = await paint('forced-focus', 'bottom', 'Previous');
    scope.forcedOutline = { action: forced.action?.outline, menu: forced.list?.outline };
    check(
        'forced-color visible outline',
        Object.values(scope.forcedOutline).some((outline) => outline?.[0] === 'solid' && parseFloat(outline[1]) >= 1),
        scope.forcedOutline
    );
    await capture('forced-colors', area('bottom'));
    await page.emulateMedia({ forcedColors: 'none' });
    await page.setViewportSize({ width: 320, height: 670 });
    await menu('small').waitFor();
    await action('small', 'Template').hover();
    await waitScale(row('small', 'Template'), 1.6);
    scope.small = await byId('small').evaluate((node) => {
        const menu = node.querySelector('[role=menu]');
        const widest = [...menu.children].map((c) => {
            const r = c.getBoundingClientRect();
            return [r.left, r.right];
        });
        return { doc: document.documentElement.scrollWidth, viewport: window.innerWidth, items: widest, transforms: widest.length };
    });
    check('320px compact supported model stays in view', scope.small.doc === scope.small.viewport && scope.small.items.every(([x, y]) => x >= 0 && y <= scope.small.viewport), scope.small);
    await capture('small-magnified', area('small'));

    scope.browserErrors = browserErrors;
    check('browser errors', browserErrors.length === 0, browserErrors);
    if (process.env.MANTLE_TEST_STRICT_DOCK === '1' && !old) {
        assert.deepEqual(findings, []);
    }
    return { scope, paintings, colors, screenshots, findings };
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
const rows = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'dock-component-state-matrix',
    presetNames: process.env.MANTLE_TEST_THEMES?.split(',') ?? ['aura', ...named],
    useInstalledPackage: true,
    v10CssPath: 'resources/themes/{theme}/theme.css',
    pageOptions: { viewport: { width: 950, height: 900 }, deviceScaleFactor: 1 }
});
const pairs = rows
    .filter((r) => r.mode === 'static')
    .map((row) => {
        const twin = rows.find((x) => x.theme === row.theme && x.scheme === row.scheme && x.mode === 'runtime');
        return {
            theme: row.theme,
            scheme: row.scheme,
            paint: Object.keys(row.paintings).filter((k) => JSON.stringify(row.paintings[k]) !== JSON.stringify(twin?.paintings[k])),
            pixels: Object.keys(row.screenshots).filter((k) => row.screenshots[k] !== twin?.screenshots[k])
        };
    });
await writeFile(
    path.join(output, 'dock-state-matrix.summary.json'),
    JSON.stringify(
        {
            archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256,
            contexts: rows.length,
            captures: rows.reduce((n, r) => n + Object.keys(r.screenshots).length, 0),
            pairs,
            findings: rows.flatMap((row) => row.findings.map((issue) => ({ theme: row.theme, scheme: row.scheme, mode: row.mode, ...issue })))
        },
        null,
        2
    )
);
