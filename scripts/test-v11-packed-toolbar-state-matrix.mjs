/* Toolbar contracts and rendered states against the installed package in both delivery modes. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const themes = process.env.MANTLE_TEST_V10_STATIC === '1' ? [] : JSON.parse(await readFile(join(process.argv[2], 'themes', 'presets.json'), 'utf8'));

const fixture = `
import {createElement as h, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Toolbar} from '@mantle-ui/react/toolbar';
IMPORT_PRESET
const config = {theme:PRESET, cssTransition:false};
const runtime = Boolean(config.theme);
const style = document.createElement('style');
style.textContent = 'body{margin:0} #cases{box-sizing:border-box;padding:12px;max-width:880px;font:16px/1.35 Arial,sans-serif;background:var(--mantle-surface-ground,#ededed);color:var(--mantle-text-color,#202020)} #cases>section{margin-bottom:14px} .fixture-controls{display:flex;gap:4px} #work button,#work input{min-width:76px;font:inherit} #work input{width:120px} #work #end-action{min-width:104px} #custom .brand{display:inline-flex;align-items:center;gap:4px} #plain{display:grid;grid-template-columns:repeat(3,1fr);background:#243042;color:white;padding:5px} #override{color:#17232f}';
document.head.append(style);
const overrides = {root:{background:'#d9e7fa',padding:'11px',gap:'13px'},start:{gap:'7px'},center:{gap:'8px'},end:{gap:'9px'}};
const cssOverride = {'--mantle-toolbar-root-background':'#d9e7fa','--mantle-toolbar-root-padding':'11px','--mantle-toolbar-root-gap':'13px','--mantle-toolbar-start-gap':'7px','--mantle-toolbar-center-gap':'8px','--mantle-toolbar-end-gap':'9px'};
const slot = (name) => ({'data-slot':name});
function App() {
    const [events,setEvents] = useState([]);
    const [state,setState] = useState({dir:'ltr',label:'Toolbar start'});
    const ref = useRef(null);
    const record = (value) => setEvents((before)=>[...before,value]);
    const toggle = () => setState((before)=>({dir:before.dir==='ltr'?'rtl':'ltr',label:before.dir==='ltr'?'Changed start':'Toolbar start'}));
    const action = (id,name,disabled=false) => h('button',{id,type:'button',disabled,onClick:()=>record(id)},name);
    const glyph = h('svg',{width:20,height:20,viewBox:'0 0 20 20','aria-hidden':'true'},h('circle',{cx:10,cy:10,r:8,fill:'currentColor'}));
    window.toolbarRef = ref;
    return h('main',{id:'cases'},
        h('button',{id:'before',type:'button'},'Before toolbar'),
        h('section',null,
            h('span',{id:'work-name'},'Workspace actions'),
            h(Toolbar,{ref,id:'work',dir:state.dir,'aria-labelledby':'work-name','data-root-prop':'forwarded',pt:{root:slot('root'),start:slot('start'),center:slot('center'),end:slot('end')},
                start:properties=>h('div',{className:'fixture-controls','data-render-props':properties.id},action('start-action',state.label),action('disabled-action','Unavailable',true)),
                center:properties=>h('input',{id:'query','aria-label':'Search records','data-render-props':properties.dir,defaultValue:'Initial'}),
                end:action('end-action','Save record')})),
        h('button',{id:'after',type:'button',onClick:toggle},'Change direction'),
        h('section',null,h(Toolbar,{id:'custom','aria-label':'Custom actions',className:'custom-toolbar',style:{borderRadius:'3rem',backgroundImage:'linear-gradient(to right,#365975,#242d49)',color:'#fff'},
            start:h('span',{className:'brand'},glyph,'Project'),center:action('custom-action','Home'),end:h('strong',null,'Owner')})),
        h('section',null,h(Toolbar,{id:'legacy','aria-label':'Legacy aliases',left:({id})=>h('span',{'data-left':id},'Old left'),right:'Old right',start:'Ignored start',end:'Ignored end'})),
        h('section',null,h(Toolbar,{id:'plain',unstyled:true,'aria-label':'Unstyled actions',start:'Plain start',center:action('plain-action','Plain center'),end:'Plain end',pt:{root:slot('root'),start:slot('start'),center:slot('center'),end:slot('end')}})),
        h('section',null,h(Toolbar,{id:'override','aria-label':'Override tests',start:'Override start',center:'Override center',end:'Override end',...(runtime ? {dt:overrides} : {style:cssOverride})})),
        h('section',null,h(Toolbar,{id:'named','aria-label':'Actions',start:action('doc-action','New record')})),
        h('section',null,h(Toolbar,{id:'vertical','aria-label':'Vertical actions','aria-orientation':'vertical',start:'Vertical label'})),
        h(Toolbar,{id:'empty','aria-label':'Empty toolbar'}),
        h('output',{id:'events'},JSON.stringify(events)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

async function geometry(toolbar) {
    return toolbar.evaluate((root) => {
        const toRect = (element) => Object.fromEntries(['x', 'y', 'width', 'height'].map((key) => [key, element.getBoundingClientRect()[key]]));
        const values = (node, keys) => Object.fromEntries(keys.map((key) => [key, getComputedStyle(node).getPropertyValue(key)]));
        return {
            rect: toRect(root),
            slots: Array.from(root.children, (node) => ({ rect: toRect(node), style: values(node, ['display', 'align-items', 'gap']) })),
            style: values(root, ['background-color', 'border-color', 'border-radius', 'padding', 'gap', 'display', 'align-items', 'justify-content', 'flex-wrap', 'direction', 'font-family', 'color']),
            scroll: root.scrollWidth,
            client: root.clientWidth
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const details = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const toolbar = page.getByRole('toolbar', { name: 'Workspace actions', exact: true });
    await toolbar.waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Native controls and antialiased outer borders must see the same host canvas in both delivery paths.
    const visibleScheme = themes.find((preset) => preset.name === theme)?.colorScheme ?? scheme;
    await toolbar.evaluate((root, preference) => {
        const rendered = getComputedStyle(root);
        const body = document.querySelector('#cases');
        document.documentElement.style.colorScheme = preference;
        body.style.colorScheme = preference;
        // A Runtime preset may set color-scheme on .p-component. The native sample controls are fixture-owned.
        for (const control of body.querySelectorAll('button, input')) {
            control.style.colorScheme = preference;
        }
        body.style.backgroundColor = rendered.getPropertyValue('--mantle-surface-ground').trim() || '#ededed';
        body.style.color = rendered.color;
    }, visibleScheme);
    const out = process.env.MANTLE_TEST_SCREENSHOTS;
    if (out) {
        await mkdir(out, { recursive: true });
    }
    const show = async (label, area) => {
        if (out) {
            const file = join(out, [theme, mode, scheme, label].join('-') + '.png');
            const buffer = await area.screenshot({ path: file, animations: 'disabled' });
            images[label] = { file, sha256: createHash('sha256').update(buffer).digest('hex') };
        }
    };
    const focused = () => page.evaluate(() => document.activeElement?.id);
    assert.equal(await toolbar.getAttribute('aria-orientation'), null);
    assert.equal(await toolbar.getAttribute('data-root-prop'), 'forwarded');
    assert.equal(await toolbar.getAttribute('data-slot'), 'root');
    assert.equal(await toolbar.locator('[data-slot=start] [data-render-props=work]').count(), 1);
    assert.equal(await toolbar.locator('[data-slot=center] [data-render-props=ltr]').count(), 1);
    assert.equal(await toolbar.locator('[data-slot=end] #end-action').count(), 1);
    assert.ok(await page.evaluate(() => window.toolbarRef.current.getElement() === document.querySelector('#work')));
    details.wide = await geometry(toolbar);
    assert.equal(details.wide.style.display, 'flex');
    assert.equal(details.wide.style['flex-wrap'], 'wrap');
    assert.ok(details.wide.slots.every((slot, index) => !index || slot.rect.x > details.wide.slots[index - 1].rect.x));
    await show('wide', toolbar);

    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'start-action');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'query');
    await page.locator('#query').fill('Quarterly');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'end-action');
    await page.keyboard.press('Space');
    await show('keyboard-focus', toolbar);
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'after');
    await page.keyboard.press('Enter');
    assert.equal(await toolbar.getByRole('button', { name: 'Changed start' }).count(), 1);
    assert.equal(await toolbar.locator('[data-slot=center] [data-render-props=rtl]').count(), 1);
    assert.equal(await page.locator('#query').inputValue(), 'Quarterly');
    details.rtl = await geometry(toolbar);
    assert.ok(details.rtl.slots.every((slot, index) => !index || slot.rect.x < details.rtl.slots[index - 1].rect.x));
    await page.setViewportSize({ width: 328, height: 1200 });
    details.wrapped = await geometry(toolbar);
    assert.ok(details.wrapped.slots.some((slot, index) => index > 0 && slot.rect.y > details.wrapped.slots[0].rect.y + 4));
    assert.ok(details.wrapped.scroll <= details.wrapped.client + 1);
    for (const { rect } of details.wrapped.slots) {
        assert.ok(rect.x >= details.wrapped.rect.x - 1 && rect.x + rect.width <= details.wrapped.rect.x + details.wrapped.rect.width + 1);
    }
    await show('rtl-wrap', toolbar);
    await toolbar.getByRole('button', { name: 'Changed start' }).click();
    await toolbar.getByRole('button', { name: 'Unavailable' }).evaluate((element) => element.click());

    const custom = page.getByRole('toolbar', { name: 'Custom actions' });
    const decorated = await custom.evaluate((element) => ({ radius: getComputedStyle(element).borderRadius, gradient: getComputedStyle(element).backgroundImage, custom: element.classList.contains('custom-toolbar') }));
    assert.equal(decorated.radius, '48px');
    assert.match(decorated.gradient, /^linear-gradient/);
    assert.equal(decorated.custom, true);
    await custom.getByRole('button', { name: 'Home' }).click();
    await show('custom', custom);
    assert.equal(await page.locator('#legacy [data-left=legacy]').textContent(), 'Old left');
    assert.equal(await page.locator('#legacy > :last-child').textContent(), 'Old right');
    assert.doesNotMatch(await page.locator('#legacy').textContent(), /Ignored/);
    assert.equal(await page.locator('#legacy .p-toolbar-group-left.p-toolbar-group-start').count(), 1);
    assert.equal(await page.locator('#legacy .p-toolbar-group-right.p-toolbar-group-end').count(), 1);

    const plain = page.getByRole('toolbar', { name: 'Unstyled actions' });
    assert.equal(await plain.locator('[data-slot]').count(), 3);
    assert.equal(await plain.locator('[class*="p-toolbar"]').count(), 0);
    assert.equal(await plain.getAttribute('class'), null);
    assert.equal(await plain.evaluate((el) => getComputedStyle(el).display), 'grid');
    await plain.getByRole('button', { name: 'Plain center' }).click();
    await show('unstyled', plain);
    assert.equal(await page.getByRole('toolbar', { name: 'Actions', exact: true }).getByRole('button', { name: 'New record', exact: true }).count(), 1);
    assert.equal(await page.getByRole('toolbar', { name: 'Vertical actions' }).getAttribute('aria-orientation'), 'vertical');
    assert.equal(await page.getByRole('toolbar', { name: 'Empty toolbar' }).textContent(), '');
    assert.deepEqual(JSON.parse(await page.locator('#events').textContent()), ['start-action', 'end-action', 'start-action', 'custom-action', 'plain-action']);

    if (mode !== 'v10-static') {
        const target = page.getByRole('toolbar', { name: 'Override tests' });
        const override = await geometry(target);
        assert.equal(override.style['background-color'], 'rgb(217, 231, 250)');
        assert.equal(override.style.padding, '11px');
        assert.equal(override.style.gap, '13px');
        assert.deepEqual(
            override.slots.map(({ style }) => style.gap),
            ['7px', '8px', '9px']
        );
        assert.notEqual(details.wide.style['background-color'], override.style['background-color']);
        await show('token-override', target);
    }
    assert.deepEqual(errors, []);
    return { details, images };
}

const result = await runPackedAuraBrowser({ fixture, verify, name: 'toolbar-state-matrix', useInstalledPackage: true, pageOptions: { viewport: { width: 960, height: 1000 } } });
const differences = [];
let pairs = 0;
for (const row of result.filter((item) => item.mode === 'static')) {
    const other = result.find((item) => item.mode === 'runtime' && item.theme === row.theme && item.scheme === row.scheme);
    assert.ok(other);
    assert.deepEqual(row.details, other.details, row.theme + ' ' + row.scheme + ' geometry and computed paint');
    for (const [label, screenshot] of Object.entries(row.images)) {
        const counterpart = other.images[label];
        assert.ok(counterpart);
        pairs += 1;
        if (screenshot.sha256 !== counterpart.sha256) {
            differences.push({ theme: row.theme, scheme: row.scheme, label, files: [screenshot.file, counterpart.file] });
        }
    }
}
const summary = { contexts: result.length, pairs, imageDifferences: differences };
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
console.log(JSON.stringify({ contexts: result.length, pairs, imageDifferences: differences.length }));
