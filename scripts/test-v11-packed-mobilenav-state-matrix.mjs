/* Installed package MobileNav delivery, interaction and screenshot evidence. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const output = process.env.MANTLE_TEST_SCREENSHOTS;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
assert.ok(!/msedge|microsoft[\\/]+edge/i.test(process.env.MANTLE_TEST_BROWSER ?? ''));
process.env.MANTLE_TEST_FIXED_SCHEME_ONCE ??= '1';

const fixture = `
import React,{createElement as h,useState,useRef,useEffect} from 'react';
import ReactDOM from 'react-dom';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {MobileNav} from '@mantle-ui/react/mobilenav';
IMPORT_PRESET
const testStyles = document.createElement('style');
testStyles.textContent='html,body{margin:0;min-height:1800px;background:var(--audit-root,#fff);color:var(--audit-text,#161616);font:16px Arial,sans-serif}'
+'#trigger{position:fixed;left:8px;top:8px}#after{position:fixed;left:8px;top:50px}'
+'#local-portal{position:relative}'
+'#trigger,#after{appearance:none;color:#181818;background:#fff;border:1px solid #888;font:13px Arial,sans-serif;padding:2px 6px}'
+'.audit-glyph{display:inline-block;width:12px;height:12px;background:currentColor}'
+'.native-root{position:fixed;left:0;top:0;width:220px;background:#224466;color:white;z-index:1102}'
+'.native-root a{color:inherit}';
document.head.append(testStyles);
const audit=window.audit={events:[],versions:[React.version,ReactDOM.version]};
const active={id:'active',label:'Active route',url:'#active',icon:()=>h('i',{className:'audit-glyph','aria-hidden':'true'})};
const choice={id:'apply',label:'Apply setting',command:e=>audit.events.push(['command',e.item.id])};
const model=[
 {id:'tools',label:'Engineering',icon:()=>h('i',{className:'audit-glyph','aria-hidden':'true'}),items:[
  {id:'labels',label:'Nested section',items:[active]},
  {id:'deep',label:'Deep tools',url:'#deep',items:[{id:'inner',label:'Another route',url:'#inner'}]}
 ]},
 {separator:true},
 {id:'settings',label:'Settings with a deliberately long mobile navigation title',items:[
  {id:'disabled',label:'Disabled action',disabled:true,command:()=>audit.events.push(['unexpected'])},
  choice,
 ]},
 {id:'ghost',label:'Hidden entry',visible:false,url:'#hidden'},
 {id:'final',label:'Final route',url:'#final'}
];
const data=(s)=>({'data-audit':s});
const pt={root:data('root'),nav:data('nav'),mask:data('mask'),menu:data('menu'),submenu:data('submenu'),submenuWrapper:data('wrap'),
 menuitem:({context})=>({...data('item'),'data-id':context.item?.id}),
 action:({context})=>({...data('action'),'data-id':context.item?.id,'data-active':context.active?'yes':undefined}),
 label:data('label'),icon:data('icon'),toggleIcon:data('toggle'),groupLabel:data('group'),separator:data('separator')};
function App(){
 const [option,setOption]=useState(null);const navRef=useRef(null);const target=useRef(null);
 useEffect(()=>{audit.open=setOption;audit.root=()=>navRef.current?.getElement?.();},[]);
 const style=option?.scope==='css'?{'--mantle-mobilenav-root-background':'rgb(22,33,44)','--mantle-mobilenav-item-active-color':'rgb(230,235,240)'}:undefined;
 const dt=option?.scope==='dt'?{root:{background:'rgb(29,40,52)'},item:{activeColor:'rgb(216,225,230)'}}:undefined;
 const selected=option?.match==='object'?active:option?.match==='url'?'#active':'active';
 const setClose=e=>{audit.events.push(['hide',e?.type]);setOption(null);};
 return h('section',null,h('button',{id:'trigger',onClick:()=>setOption(window.audit.options??{})},'Open navigation'),
 h('button',{id:'after'},'After drawer'),h('div',{ref:target,id:'local-portal'}),h(MobileNav,{
   visible:option!==null,model:option?.empty?[]:model,id:'audit-nav',ref:navRef,ariaLabel:'Product navigation',dir:option?.rtl?'rtl':undefined,
   activeItem:selected,blockScroll:!option?.free,closeOnSelect:!option?.keep,dismissable:!option?.locked,
   onItemSelect:e=>audit.events.push(['select',e.item.id]),onHide:setClose,
   appendTo:option?.local?()=>target.current:option?.self?'self':undefined,
   unstyled:option?.native,pt:option?.native?{...pt,root:{...pt.root,className:'native-root'}}:pt,style,dt
 }));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;

const label = { nav: 'Product navigation', settings: /^Settings with/, engineering: 'Engineering', deep: 'Deep tools' };
const parseColor = (string) => {
    const vals = string.match(/[\d.]+/g).map(Number);
    const a = vals[3] ?? 1,
        m = string.startsWith('color(srgb ') ? 255 : 1;
    return vals
        .slice(0, 3)
        .map((v) => v * m)
        .concat(a);
};
const compose = (a, b) =>
    a
        .slice(0, 3)
        .map((v, i) => v * a[3] + b[i] * (1 - a[3]))
        .concat(1);
const lum = (c) =>
    c
        .slice(0, 3)
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (ink, bg) => {
    const a = lum(ink),
        b = lum(bg);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};
async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        findings = [],
        paintings = {},
        screenshots = {},
        flows = {};
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.audit?.open);
    assert((await page.evaluate(() => window.audit.versions)).every((v) => v.startsWith('19.')));
    const paintedSurfaces = () => page.evaluate((scheme) => {
        const el = document.querySelector('#audit-nav') ?? document.documentElement;
        const css = getComputedStyle(el);
        const get = (name, backup) => css.getPropertyValue('--mantle-' + name).trim() || css.getPropertyValue('--' + name).trim() || backup;
        document.documentElement.style.setProperty('--audit-root', get('surface-ground', scheme === 'dark' ? '#181818' : '#fff'));
        document.documentElement.style.setProperty('--audit-text', get('text-color', scheme === 'dark' ? '#fff' : '#181818'));
        return { background: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color, primary: get('primary-color', '') };
    }, scheme);
    if (historical) {
        const stylesheet = await page.request.get(new URL('/' + theme + '.css', url).href);
        assert.ok(stylesheet.ok(), 'Historical named stylesheet was not served: ' + theme);
        const expected = await readFile(path.join(process.argv[2], 'resources', 'themes', theme, 'theme.css'));
        assert.ok((await stylesheet.body()).equals(expected), 'Historical stylesheet must match installed theme bytes: ' + theme);
    }
    let surfaces;
    const check = (name, condition, data) => {
        if (!condition) findings.push({ name, data });
    };
    const menu = page.getByRole('navigation', { name: label.nav });
    const root = page.locator('#audit-nav');
    const mask = page.locator('[data-audit=mask]');
    const launch = page.locator('#trigger');
    const action = (role, name) => menu.getByRole(role, { name, exact: typeof name === 'string' });
    const toggle = (name) => action('button', name);
    const focus = () => page.evaluate(() => ({ id: document.activeElement?.id, item: document.activeElement?.getAttribute('data-id'), inside: !!document.activeElement?.closest('#audit-nav') }));
    const pause = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const attr = (loc, n) => loc.getAttribute(n);
    const isLocked = () => page.locator('body').evaluate((n) => n.classList.contains('p-overflow-hidden'));
    const events = () => page.evaluate(() => window.audit.events.slice());
    const paint = async (node, state) => {
        const p = await node.evaluate((el) => {
            const css = (n) => {
                if (!n) return null;
                const c = getComputedStyle(n);
                return {
                    background: c.backgroundColor,
                    color: c.color,
                    opacity: c.opacity,
                    boxShadow: c.boxShadow,
                    outline: [c.outlineStyle, c.outlineWidth, c.outlineColor, c.outlineOffset],
                    borderColor: c.borderInlineStartColor,
                    transform: c.transform,
                    align: c.textAlign
                };
            };
            const box = (n) => {
                const r = n.getBoundingClientRect();
                return [r.left, r.top, r.width, r.height];
            };
            return {
                action: css(el),
                root: css(el.closest('aside')),
                mask: css(el.closest('[data-audit=mask]')),
                icon: css(el.querySelector('[data-audit=icon]')),
                arrow: css(el.querySelector('[data-audit=toggle]')),
                rect: box(el),
                state: { focus: el.matches(':focus-visible'), hover: el.matches(':hover'), press: el.matches(':active'), nativeDisabled: el.matches(':disabled'), ariaDisabled: el.getAttribute('aria-disabled') }
            };
        });
        const base = [p.mask, p.root, p.action].filter(Boolean).reduce((bg, x) => compose(parseColor(x.background), bg), parseColor(surfaces.background));
        p.textContrast = ratio(compose(parseColor(p.action.color), base), base);
        p.arrowContrast = p.arrow ? ratio(compose(parseColor(p.arrow.color), base), base) : null;
        paintings[state] = p;
        return p;
    };
    const capture = async (name) => {
        await pause();
        const file = path.join(output, [theme, scheme, mode, name].join('-') + '.png');
        const buffer = await page.screenshot({ path: file, animations: 'disabled', timeout: 18000 });
        screenshots[name] = createHash('sha256').update(buffer).digest('hex');
    };
    const open = async (options) => {
        await page.evaluate((o) => {
            document.documentElement.dir = o.rtl ? 'rtl' : 'ltr';
            window.audit.options = o;
            window.audit.events.length = 0;
        }, options);
        await launch.click();
        await menu.waitFor();
        if (!options.native) await page.waitForFunction(() => getComputedStyle(document.querySelector('#audit-nav')).opacity === '1');
        await pause();
    };
    const close = async (stage) => {
        await menu.waitFor({ state: 'hidden', timeout: 4500 });
        await root.waitFor({ state: 'detached', timeout: 4500 });
        const focused = await focus();
        check('focus restored after close', focused.id === 'trigger', { stage, ...focused });
    };
    const arrowGeometry = async (branch, rtl) => {
        const dims = await branch.evaluate((el, rtl) => {
            const [a, l, i] = [el, el.querySelector('[data-audit=label]'), el.querySelector('[data-audit=toggle]')].map((n) => n.getBoundingClientRect());
            return {
                inset: rtl ? i.left - a.left : a.right - i.right,
                width: i.width,
                centered: Math.abs((a.top + a.bottom - i.top - i.bottom) / 2),
                gap: rtl ? l.left - i.right : i.left - l.right,
                visible: i.left >= 0 && i.right <= innerWidth,
                viewport: innerWidth,
                direction: getComputedStyle(el).direction,
                labelWidth: l.width
            };
        }, rtl);
        check('direction-aware arrow fits and avoids label', dims.direction === (rtl ? 'rtl' : 'ltr') && dims.inset >= -1 && dims.inset < 34 && dims.width >= 7 && dims.centered < 2 && dims.gap >= -1 && dims.visible, dims);
        return dims;
    };

    await open({ match: 'url' });
    surfaces = await paintedSurfaces();
    assert.ok(surfaces.primary, 'Expected a painted primary color in ' + theme + ' / ' + mode);
    const engineering = toggle(label.engineering),
        deep = toggle(label.deep),
        settings = toggle(label.settings);
    const route = action('link', 'Active route'),
        final = action('link', 'Final route');
    check('ARIA current by URL', (await attr(route, 'aria-current')) === 'page');
    check('root ancestor opens by active URL', (await attr(engineering, 'aria-expanded')) === 'true');
    check('default closed branch', (await attr(settings, 'aria-expanded')) === 'false');
    check('slot/ref/portal', await page.evaluate(() => window.audit.root()?.parentElement?.parentElement === document.body));
    check('collapse target matches ARIA', await menu.evaluate((n) => Array.from(n.querySelectorAll('button[aria-controls]')).every((b) => document.getElementById(b.getAttribute('aria-controls')))));
    check('group and hidden semantics', (await menu.locator('[data-audit=group]').textContent()) === 'Nested section' && (await menu.getByRole('separator').count()) === 1 && (await menu.getByText('Hidden entry').count()) === 0);
    check('document body scroll lock', await isLocked());
    check('open moves to first available item', (await focus()).item === 'tools', await focus());
    flows.ltrArrow = await Promise.all([engineering, deep, settings].map((b) => arrowGeometry(b, false)));
    await page.mouse.move(370, 670);
    await paint(final, 'rest');
    await paint(route, 'active');
    await capture('initial');
    await page.keyboard.press('Shift+Tab');
    check('reverse Tab wraps to last item', (await focus()).item === 'final', await focus());
    await page.keyboard.press('Tab');
    check('Tab wraps to first item', (await focus()).item === 'tools', await focus());
    check('keyboard paints focus on the active tab stop', (await paint(engineering, 'focus')).state.focus);
    await capture('focus');
    await engineering.press('Space');
    check('Space collapses an expanded branch', (await attr(engineering, 'aria-expanded')) === 'false' && (await route.count()) === 0);
    await engineering.press('Enter');
    check('Enter reopens same branch', (await attr(engineering, 'aria-expanded')) === 'true' && (await route.count()) === 1);
    await settings.press('Enter');
    check('Enter expands settings/rotates arrow', (await attr(settings, 'aria-expanded')) === 'true' && (await paint(settings, 'expanded')).arrow.transform !== 'none');
    const disabled = action('link', 'Disabled action');
    const apply = action('link', 'Apply setting');
    await apply.waitFor();
    await disabled.evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
    await disabled.click({ force: true });
    check('disabled aria and command suppressed', (await attr(disabled, 'aria-disabled')) === 'true' && !(await events()).some(([n]) => n === 'command' || n === 'select'));
    await paint(disabled, 'disabled');
    await apply.hover();
    check('pointer paints the hovered action', (await paint(apply, 'hover')).state.hover);
    await capture('hover-disabled');
    await page.mouse.down();
    check('held pointer paints the pressed action', (await paint(apply, 'press')).state.press);
    await capture('pressed');
    await page.mouse.move(370, 670);
    await page.mouse.up();
    await apply.press('Enter');
    await close('keyboard selection');
    check('keyboard select propagates once then closes', JSON.stringify((await events()).map((e) => e[0])) === JSON.stringify(['command', 'select', 'hide']), await events());
    check('document unlocks after keyboard close', !(await isLocked()));

    await page.setViewportSize({ width: 320, height: 650 });
    await open({ rtl: true, local: true, free: true, locked: true, keep: true, match: 'object' });
    check('object active match', (await attr(route, 'aria-current')) === 'page');
    check('custom portal uses local owner', await root.evaluate((n) => n.closest('#local-portal') !== null));
    check('scroll locking opt-out', !(await isLocked()));
    flows.rtlArrow = await Promise.all([engineering, deep, settings].map((b) => arrowGeometry(b, true)));
    flows.fit = await page.evaluate(() => ({
        viewport: innerWidth,
        document: document.documentElement.scrollWidth,
        drawer: [document.querySelector('#audit-nav').getBoundingClientRect().left, document.querySelector('#audit-nav').getBoundingClientRect().right]
    }));
    check('drawer and doc fit 320px', flows.fit.viewport === flows.fit.document && flows.fit.drawer[0] >= -1 && flows.fit.drawer[1] <= 321, flows.fit);
    await capture('rtl-compact');
    await page.mouse.click(316, 515);
    check('dismissable=false retains drawer', await menu.isVisible());
    await settings.click();
    await apply.click();
    check('closeOnSelect=false retains drawer after one selection', (await menu.isVisible()) && JSON.stringify((await events()).map((e) => e[0])) === JSON.stringify(['command', 'select']), await events());
    await page.keyboard.press('Escape');
    await close('Escape in RTL drawer');
    check(
        'Keyboard still dismisses locked mask',
        (await events()).some(([n]) => n === 'hide')
    );

    await page.setViewportSize({ width: 390, height: 740 });
    await open({ match: 'id' });
    check('id active match', (await attr(route, 'aria-current')) === 'page');
    await page.mouse.click(375, 510);
    await close('pointer mask');
    check(
        'mask click dismisses real drawer',
        (await events()).some(([n]) => n === 'hide')
    );

    const matchingRootTint = async (painting, expected) => {
        const dark = await root.evaluate((el) => {
            const swatch = document.createElement('span');
            swatch.style.color = 'light-dark(rgb(1, 1, 1), rgb(2, 2, 2))';
            el.append(swatch);
            const color = getComputedStyle(swatch).color;
            swatch.remove();
            return color === 'rgb(2, 2, 2)';
        });
        const tint = parseColor(painting.root.background);
        return expected.every((channel, index) => Math.abs(tint[index] - channel) < 0.01) && tint[3] === (dark ? 0.3 : 1);
    };
    await open({ scope: 'css' });
    const css = await paint(route, 'css-override');
    if (!historical) check('public CSS token overrides drawer and active label', (await matchingRootTint(css, [22, 33, 44])) && css.action.color === 'rgb(230, 235, 240)', css);
    await page.keyboard.press('Escape');
    await close('CSS override');
    if (mode === 'runtime') {
        await open({ scope: 'dt' });
        const dt = await paint(route, 'dt-override');
        check('public DT survives lazy portal and styling cascade', (await matchingRootTint(dt, [29, 40, 52])) && dt.action.color === 'rgb(216, 225, 230)', dt);
        await page.keyboard.press('Escape');
        await close('DT override');
    }

    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await open({ self: true });
    check('self portal does not use document.body', await root.evaluate((n) => n.parentElement?.parentElement !== document.body));
    await page.keyboard.press('Tab');
    flows.forcedFocus = await focus();
    check('forced/reduced focus remains in drawer', flows.forcedFocus.inside, flows.forcedFocus);
    if (flows.forcedFocus.inside) {
        const frame = await paint(menu.locator(':focus'), 'forced-focus');
        flows.forcedMarker = (frame.action.outline[0] !== 'none' && parseFloat(frame.action.outline[1]) > 0) || frame.action.boxShadow !== 'none';
    }
    await capture('forced-colors');
    await page.keyboard.press('Escape');
    await close('forced colors');
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });

    await open({ native: true });
    await menu.evaluate((n) => n.querySelector('button').focus());
    check('unstyled public PT overrides', await root.evaluate((n) => !n.classList.contains('p-mobilenav') && getComputedStyle(n).backgroundColor === 'rgb(34, 68, 102)'));
    await capture('unstyled');
    await page.keyboard.press('Escape');
    await close('unstyled');

    await open({ empty: true });
    check('empty model remains mountable', (await menu.getByRole('list').count()) === 0);
    await page.keyboard.press('Escape');
    await close('empty model');
    check('page emitted no runtime exceptions', errors.length === 0, errors);
    return { findings, paintings, screenshots, flows, surfaces, scheme, theme, mode };
}
await mkdir(output, { recursive: true });
const named = historical
    ? []
    : JSON.parse(await readFile(path.join(process.argv[2], 'themes/presets.json'), 'utf8'))
          .map((o) => o.name)
          .sort();
assert(historical || named.length === 58);
const rows = await runPackedAuraBrowser({
    name: 'mobilenav-state-matrix',
    fixture,
    verify,
    useInstalledPackage: true,
    presetNames: process.env.MANTLE_TEST_THEMES?.split(',').map((theme) => theme.trim()) ?? (historical ? ['aura-light-emerald'] : ['aura', ...named]),
    pageOptions: { viewport: { width: 390, height: 740 }, deviceScaleFactor: 1 },
    v10CssPath: 'resources/themes/{theme}/theme.css'
});
assertPackedFrames(rows, ['initial', 'focus', 'hover-disabled', 'pressed', 'rtl-compact', 'forced-colors', 'unstyled'], (row) => row.screenshots);
const findings = rows.flatMap((row) => row.findings.map((issue) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...issue })));
const pairs = rows
    .filter((r) => r.mode === 'static')
    .map((r) => {
        const other = rows.find((x) => x.theme === r.theme && x.scheme === r.scheme && x.mode === 'runtime');
        return {
            theme: r.theme,
            scheme: r.scheme,
            paint: Object.keys(r.paintings).filter((k) => JSON.stringify(r.paintings[k]) !== JSON.stringify(other?.paintings[k])),
            pixels: Object.keys(r.screenshots).filter((k) => r.screenshots[k] !== other?.screenshots[k])
        };
    });
await writeFile(
    path.join(output, 'mobilenav-state-summary.json'),
    JSON.stringify(
        {
            archiveSha256: process.env.MANTLE_TEST_ARCHIVE_SHA256,
            contexts: rows.length,
            captures: rows.reduce((n, r) => n + Object.keys(r.screenshots).length, 0),
            findings,
            pairs
        },
        null,
        2
    )
);

if (process.env.MANTLE_TEST_STRICT_MOBILENAV === '1') assert.deepEqual(findings, []);
