/* Extra singular Message acceptance: scoped CSS/DT, exact glyph and layout measurements, and per-state screenshots. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
if (directory) {
    await mkdir(directory, { recursive: true });
}

const fixture = `
import {createElement as h,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Card} from '@mantle-ui/react/card';
import {Message} from '@mantle-ui/react/message';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent='body{margin:0;font:15px system-ui}.canvas{margin:12px}.matrix{display:grid;grid-template-columns:repeat(3,minmax(170px,1fr));gap:12px}.case{min-width:0;padding:7px;min-height:44px}.narrow{width:166px}.custom-content{display:inline-flex;gap:8px;align-items:center}.symbol::before{content:"!";display:block;text-align:center}';document.head.append(styles);
const glyph=h('svg',{viewBox:'0 0 16 16',width:16,height:16,'data-kind':'element'},h('path',{d:'M2 8h12',stroke:'currentColor'}));
const templateIcon=(options)=>h('svg',{...options.iconProps,viewBox:'0 0 16 16',width:16,height:16,'data-kind':'template','data-severity':options.props.severity},h('path',{d:'M2 8l4 4 8-8',stroke:'currentColor',fill:'none'}));
const css={'--mantle-message-info-background':'rgb(22,111,74)','--mantle-message-info-border-color':'rgb(48,76,108)','--mantle-message-text-color':'rgb(255,244,36)','--mantle-message-icon-color':'rgb(250,14,132)','--mantle-message-root-gap':'10px'};
const dt={info:{background:'rgb(11,104,75)',borderColor:'rgb(68,86,118)'},text:{color:'rgb(255,250,134)'},icon:{color:'rgb(244,178,192)'},root:{gap:'11px'}};
const row=(id,options={},wrapper={})=>h('div',{...wrapper,className:['case',wrapper.className].filter(Boolean).join(' '),id:'case-'+id},h(Message,{id,text:'Inline status',pt:{root:{'data-root':id},icon:{'data-icon':id},text:{'data-text':id}},...options}));
function Live(){
 const [active,setActive]=useState(false);
 const ref=useRef(null);
 useEffect(()=>{window.live={root:()=>ref.current.getElement(),props:()=>ref.current.props.severity};},[]);
 return h('div',{className:'case',id:'case-live'},
  h('button',{id:'change',type:'button',onClick:()=>setActive(!active)},'Change notice'),
  h(Message,{id:'live',ref,role:'status',severity:active?'warn':'success',text:active?'Needs attention':'Ready'}));
}
function Scene(){
 return h(Card,{className:'canvas'},h('div',{className:'matrix'},
  row('default'),
  ...['success','info','warn','error','secondary','contrast'].map(s=>row(s,{severity:s,text:'Inline status'})),
  row('empty',{text:null}),
  row('text-element',{text:h('strong',{'data-value':'node'},'Custom text node'),severity:'success'}),
  row('text-function',{text:(props)=>h('mark',{'data-value':props.severity},'Text for '+props.severity),severity:'warn'}),
  row('content-element',{content:h('span',{className:'custom-content'},h('strong',null,'Custom slot'),h('button',{id:'retry',type:'button',onClick:()=>{window.retries=(window.retries??0)+1}},'Retry')),text:'Ignored default'}),
  row('content-function',{content:(props)=>h('span',{'data-function':props.severity},'Complete '+props.severity+' slot'),text:'Ignored too',severity:'error'}),
  row('icon-element',{icon:glyph,severity:'success'}),
  row('icon-function',{icon:templateIcon,severity:'warn'}),
  row('icon-class',{icon:'symbol',severity:'error'}),
  row('icon-only',{icon:templateIcon,severity:'info',className:'p-inline-message-icon-only',text:'Notice', 'aria-label':'Icon notice'}),
  row('wrapped',{severity:'info',text:'This is a longer description that should wrap without clipping the message or its icon.'},{className:'narrow'}),
  row('fluid',{severity:'info',text:'Fluid width'},{className:'p-fluid'}),
  row('rtl',{severity:'warn',text:'Notice RTL'},{dir:'rtl'}),
  row('unstyled',{severity:'info',unstyled:true}),
  row('css',{severity:'info',style:css}),
  row('dt',{severity:'info',dt}),
  h(Live)));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const checks = [];
    const paint = {};
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(url);
    const msg = (id) => page.locator('#' + id);
    const wrapper = (id) => page.locator('#case-' + id);
    const check = async (label, action) => {
        try {
            await action();
            checks.push(label);
        } catch (error) {
            findings.push({ label, error: String(error.message).split('\n').slice(0, 7).join('\n') });
        }
    };
    await msg('default').waitFor();
    await page.evaluate(() => document.fonts.ready);

    const capture = async (id, name = id) => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const root = msg(id);
        const metrics = await root.evaluate((el) => {
            const read = (part) => {
                if (!part) {
                    return null;
                }
                const css = getComputedStyle(part);
                const r = part.getBoundingClientRect();
                return {
                    background: css.backgroundColor,
                    foreground: css.color,
                    border: css.borderLeftColor,
                    borderWidth: css.borderLeftWidth,
                    radius: css.borderTopLeftRadius,
                    x: r.x,
                    y: r.y,
                    width: r.width,
                    height: r.height,
                    scrollHeight: part.scrollHeight,
                    scrollWidth: part.scrollWidth,
                    display: css.display,
                    padding: css.padding,
                    gap: css.gap,
                    visibility: css.visibility,
                    fill: css.fill,
                    font: css.fontSize,
                    weight: css.fontWeight
                };
            };
            const text = el.querySelector('[data-text], .p-inline-message-text');
            const icon = el.querySelector('[data-icon], svg, .p-inline-message-icon');
            const themeCanvas = el.closest('.p-card') ?? document.body;
            const direction = getComputedStyle(el).direction;
            const wordGap = icon && text ? (direction === 'rtl' ? icon.getBoundingClientRect().left - text.getBoundingClientRect().right : text.getBoundingClientRect().left - icon.getBoundingClientRect().right) : null;
            return {
                root: read(el),
                text: read(text),
                icon: read(icon),
                content: el.textContent,
                direction,
                wordGap,
                available: el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) - parseFloat(getComputedStyle(el.parentElement).paddingRight),
                canvas: getComputedStyle(themeCanvas).backgroundColor
            };
        });
        paint[name] = metrics;
        if (directory) {
            const image = [theme, mode, scheme, name].join('-') + '.png';
            await wrapper(id).screenshot({ path: join(directory, image) });
            images.push(image);
        }
        return metrics;
    };

    await check('all six severity appearances, default info, correct role attributes, slots and icon glyph identities', async () => {
        const glyphs = new Set();
        for (const id of ['default', 'success', 'info', 'warn', 'error', 'secondary', 'contrast']) {
            const severity = id === 'default' ? 'info' : id;
            const m = msg(id);
            await capture(id);
            assert.equal(await m.evaluate((node, s) => node.classList.contains('p-inline-message-' + s), severity), true);
            assert.equal(await m.getAttribute('role'), 'alert');
            assert.equal(await m.getAttribute('aria-live'), 'polite');
            assert.equal(await m.getAttribute('aria-atomic'), 'true');
            assert.equal(await m.getAttribute('data-root'), id);
            assert.equal(await m.locator('[data-text="' + id + '"]').textContent(), 'Inline status');
            const icon = m.locator('svg');
            if (['secondary', 'contrast'].includes(severity)) {
                assert.equal(await icon.count(), 0);
            } else {
                assert.equal(await icon.count(), 1);
                assert.equal(await icon.getAttribute('data-icon'), id);
                const signature = await icon.locator('path').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('d')).join(';'));
                if (id !== 'default') {
                    glyphs.add(signature);
                }
            }
        }
        assert.equal(glyphs.size, 4);
        assert.equal(paint.default.root.background, paint.info.root.background);
        assert.equal(paint.default.text.foreground, paint.info.text.foreground);
    });

    await check('explicit empty, text element and callback, complete custom slots with working nested keyboard button', async () => {
        await capture('empty');
        assert.equal(await msg('empty').locator('[data-text]').textContent(), '');
        assert.equal(await msg('empty').locator('svg').count(), 1);
        await capture('text-element');
        assert.equal(await msg('text-element').locator('strong[data-value="node"]').textContent(), 'Custom text node');
        await capture('text-function');
        assert.equal(await msg('text-function').locator('mark[data-value="warn"]').textContent(), 'Text for warn');
        await capture('content-element');
        await capture('content-function');
        assert.equal(await msg('content-element').locator('svg, [data-text]').count(), 0);
        assert.equal(await msg('content-function').locator('svg, [data-text]').count(), 0);
        assert.equal(await msg('content-function').locator('[data-function="error"]').textContent(), 'Complete error slot');
        await page.locator('#retry').focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => window.retries), 1);
    });

    await check('custom element/function/class icons, icon-only geometry, RTL and no clipped narrow or full width text', async () => {
        const element = await capture('icon-element');
        const template = await capture('icon-function');
        await capture('icon-class');
        assert.equal(await msg('icon-element').locator('svg[data-kind="element"]').count(), 1);
        assert.equal(await msg('icon-function').locator('svg[data-severity="warn"][data-icon="icon-function"]').count(), 1);
        assert.equal(await msg('icon-class').locator('span.symbol[data-icon="icon-class"]').count(), 1);
        assert.ok(element.icon.width > 0 && template.icon.width > 0);
        const iconOnly = await capture('icon-only');
        assert.equal(await msg('icon-only').getAttribute('aria-label'), 'Icon notice');
        assert.equal(iconOnly.text.visibility, 'hidden');
        assert.ok(iconOnly.icon.width >= 12);
        const wrapped = await capture('wrapped');
        const fluid = await capture('fluid');
        const rtl = await capture('rtl');
        assert.equal(rtl.direction, 'rtl');
        assert.ok(rtl.wordGap >= 0);
        assert.ok(wrapped.root.width <= wrapped.available + 1);
        assert.ok(wrapped.text.height > paint.info.text.height);
        assert.ok(wrapped.text.scrollWidth <= wrapped.text.width + 1);
        assert.ok(Math.abs(fluid.root.width - fluid.available) <= 2);
    });

    await check('unstyled markup, CSS scoped colors and gap, runtime-only DT scoped colors and unchanged sibling', async () => {
        const unstyled = await capture('unstyled');
        assert.equal(await msg('unstyled').locator('.p-inline-message').count(), 0);
        assert.equal(await msg('unstyled').evaluate((node) => node.classList.contains('p-inline-message')), false);
        assert.equal(unstyled.root.display, 'block');
        assert.equal(unstyled.root.background, 'rgba(0, 0, 0, 0)');
        const CSS = await capture('css');
        const DT = await capture('dt');
        if (mode !== 'v10-static' && process.env.MANTLE_TEST_MESSAGE_OBSERVE !== '1') {
            assert.deepEqual([CSS.root.background, CSS.root.border, CSS.text.foreground, CSS.icon.foreground, CSS.root.gap], ['rgb(22, 111, 74)', 'rgb(48, 76, 108)', 'rgb(255, 244, 36)', 'rgb(250, 14, 132)', '10px']);
            assert.notEqual(CSS.root.background, paint.info.root.background);
            if (mode === 'runtime') {
                assert.deepEqual([DT.root.background, DT.root.border, DT.text.foreground, DT.icon.foreground, DT.root.gap], ['rgb(11, 104, 75)', 'rgb(68, 86, 118)', 'rgb(255, 250, 134)', 'rgb(244, 178, 192)', '11px']);
            } else {
                assert.deepEqual([DT.root.background, DT.text.foreground], [paint.info.root.background, paint.info.text.foreground]);
            }
        }
    });

    await check('live content/severity update without changing the accessible element and public role override', async () => {
        await page.waitForFunction(() => window.live?.root());
        assert.equal(await msg('live').getAttribute('role'), 'status');
        assert.equal(await page.evaluate(() => window.live.root() === document.querySelector('#live')), true);
        assert.equal(await page.evaluate(() => window.live.props()), 'success');
        await page.evaluate(() => {
            window.initialLiveRoot = window.live.root();
        });
        await capture('live', 'live-ready');
        await page.locator('#change').click();
        assert.equal(await msg('live').textContent(), 'Needs attention');
        assert.equal(await page.evaluate(() => window.initialLiveRoot === document.querySelector('#live')), true);
        assert.ok(await msg('live').evaluate((node) => node.classList.contains('p-inline-message-warn')));
        assert.equal(await msg('live').getAttribute('aria-live'), 'polite');
        await capture('live', 'live-warning');
    });

    assert.deepEqual(pageErrors, []);
    return { checks, findings, images, paint };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'message-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: process.env.MANTLE_TEST_MESSAGE_BASELINE_CSS,
    pageOptions: { viewport: { width: 1020, height: 850 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), images: report.reduce((n, r) => n + r.images.length, 0), findings: findings.length, examples: findings.slice(0, 8) }));
if (process.env.MANTLE_TEST_MESSAGE_OBSERVE !== '1') {
    assert.equal(findings.length, 0);
}
