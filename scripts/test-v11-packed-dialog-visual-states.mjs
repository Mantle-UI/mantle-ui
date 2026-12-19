import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dialog} from '@mantle-ui/react/dialog';
import {Button} from '@mantle-ui/react/button';
IMPORT_PRESET
const placements=['center','top','top-left','top-right','bottom','bottom-left','bottom-right','left','right'];
const variants=['compact','headless','modeless','non-closable','responsive'];
function App(){
 const [kind,setKind]=useState(null), [actions,record]=useState(0);
 const close=()=>setKind(null);
 const open=(name)=>()=>setKind(name);
 const standard=placements.includes(kind);
 return h('div',{style:{background:'var(--mantle-surface-ground, var(--surface-ground))',color:'var(--mantle-text-color, var(--text-color))',minHeight:'100vh'}},
  h('nav',{style:{display:'inline-flex',gap:'4px',flexWrap:'wrap'}},...[...placements,...variants].map(name=>h('button',{key:name,id:'open-'+name,onClick:open(name)},name))),
  h('button',{id:'outside',style:{position:'fixed',bottom:5,right:5},onClick:()=>record(actions+1)},'Outside'),
  h('output',{id:'actions'},actions),
  h(Dialog,{id:'visual-dialog',visible:kind!==null,onHide:close,modal:kind!=='modeless',dismissableMask:kind==='center',closeOnEscape:kind!=='non-closable',
    position:standard?kind:'center',closable:kind!=='non-closable',showHeader:kind!=='compact',header:h('span',{id:'title-text'},'Dialog visual fixture'),
    className:'demo-dialog',style:{width:kind==='responsive'?'520px':'390px'},breakpoints:kind==='responsive'?{'650px':'90vw'}:undefined,
    resizable:false,draggable:false,focusOnShow:false,
    content:kind==='headless'?({hide})=>h('section',{id:'headless-content',style:{background:'var(--mantle-surface-overlay, var(--surface-overlay))',padding:24}},h('h2',null,'Account'),h(Button,{id:'headless-close',label:'Close headless',onClick:hide})):undefined,
    footer:kind!=='headless'?h(Button,{id:'action-close',label:'Done',onClick:close}):undefined,
    pt:{header:{'data-audit-header':'true'},content:{'data-audit-content':'true'},footer:{'data-audit-footer':'true'}}},
    h('div',null,h('p',{id:'body-text'},'Representative content and focus controls.'),h('label',{htmlFor:'native-edit'},'Draft notice'),h('input',{id:'native-edit',defaultValue:'Draft'}))
  )
 );
}
const el=document.querySelector('#app');document.body.style.margin=0;
createRoot(el).render(h(MantleProvider,{value:{theme:PRESET,}},h(App)));
`;

const positions = ['center', 'top', 'top-left', 'top-right', 'bottom', 'bottom-left', 'bottom-right', 'left', 'right'];
const out = path.resolve(process.env.MANTLE_TEST_DIALOG_CAPTURES);
await mkdir(out, { recursive: true });
async function verify(page, url, mode, scheme, theme) {
    const errors = [],
        result = [],
        failures = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const d = page.locator('#visual-dialog');
    const c = page.locator('#action-close');
    const headerClose = d.locator('.p-dialog-header-close');
    const take = async (name) => {
        await page.evaluate(() => document.fonts.ready);
        const clip = await d.boundingBox();
        assert.ok(clip && clip.width > 0 && clip.height > 0, name);
        const style = await d.evaluate((n) => {
            const pick = (e) => {
                if (!e) return null;
                const p = getComputedStyle(e);
                return [p.color, p.backgroundColor, p.borderColor, p.borderRadius, p.padding, p.boxShadow, p.outlineStyle, p.outlineWidth, p.outlineColor, p.fontFamily];
            };
            return {
                box: pick(n),
                mask: pick(n.parentElement),
                header: pick(n.querySelector('[data-audit-header]')),
                content: pick(n.querySelector('[data-audit-content]')),
                footer: pick(n.querySelector('[data-audit-footer]')),
                close: pick(n.querySelector('.p-dialog-header-close')),
                text: pick(n.querySelector('#body-text'))
            };
        });
        const image = path.join(out, [theme, scheme, mode, name].join('-') + '.png');
        await d.screenshot({ path: image, animations: 'disabled' });
        result.push({ name, clip, style, image });
        return clip;
    };
    const open = async (name) => {
        await page.locator('#open-' + name).click();
        await d.waitFor({ state: 'visible' });
    };
    const closed = async () => await d.waitFor({ state: 'hidden' });
    for (const name of positions) {
        try {
            await open(name);
            assert.equal(await d.getAttribute('aria-modal'), 'true');
            assert.equal(await d.getAttribute('role'), 'dialog');
            const box = await take(name);
            const v = page.viewportSize();
            const x = box.x + box.width / 2;
            const y = box.y + box.height / 2;
            assert.ok(name.includes('left') ? x < v.width / 2 : name.includes('right') ? x > v.width / 2 : Math.abs(x - v.width / 2) < 20, name);
            assert.ok(name.includes('top') ? y < v.height / 2 : name.includes('bottom') ? y > v.height / 2 : Math.abs(y - v.height / 2) < 20, name);
            if (name === 'center') {
                await headerClose.hover();
                await take('header-hover');
                // A real Tab from focus in the document (rather than .focus) makes focus-visible measurable.
                await page.locator('#native-edit').focus();
                await page.keyboard.press('Shift+Tab');
                if (await headerClose.evaluate((e) => document.activeElement === e)) await take('header-keyboard-focus');
                else failures.push({ case: 'center-focus', reason: 'Shift+Tab did not land on the header close' });
                await page.mouse.click(10, 110);
            } else await c.click();
            await closed();
        } catch (e) {
            failures.push({ case: name, reason: e.message });
            if (await c.isVisible()) await c.click();
            await closed();
        }
    }
    await open('compact');
    assert.equal(await d.locator('.p-dialog-header').count(), 0);
    await take('compact');
    await c.click();
    await closed();
    await open('headless');
    assert.ok(await page.locator('#headless-content').isVisible());
    assert.equal(await d.locator('.p-dialog-header').count(), 0);
    await take('headless');
    await page.locator('#headless-close').click();
    await closed();
    await open('modeless');
    assert.notEqual(await d.getAttribute('aria-modal'), 'true');
    await page.locator('#outside').click();
    assert.equal(await page.locator('#actions').textContent(), '1');
    assert.ok(await d.isVisible());
    await take('modeless');
    await c.click();
    await closed();
    await open('non-closable');
    assert.equal(await headerClose.count(), 0);
    await page.locator('#native-edit').focus();
    await page.keyboard.press('Escape');
    assert.ok(await d.isVisible());
    await take('non-closable');
    await c.click();
    await closed();
    await open('responsive');
    const wide = await take('responsive-wide');
    assert.equal(Math.round(wide.width), 520);
    await page.setViewportSize({ width: 540, height: 620 });
    const narrow = await take('responsive-narrow');
    assert.ok(Math.abs(narrow.width - 486) < 2);
    await c.click();
    await closed();
    assert.deepEqual(errors, []);
    return { result, failures };
}
const results = await runPackedAuraBrowser({ fixture, verify, name: 'dialog-docs-visual', useInstalledPackage: true, pageOptions: { viewport: { width: 1040, height: 750 } } });
process.exitCode = results.some((r) => r.failures.length) ? 1 : 0;
