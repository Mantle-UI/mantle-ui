/* BlockUI, using real local input, native focus, and fullscreen portals in the installed package. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {BlockUI} from '@mantle-ui/react/blockui';
IMPORT_PRESET
const config = {theme:PRESET, cssTransition:false};
const runtime = Boolean(config.theme);
const style = document.createElement('style');
style.textContent = 'html{overflow-y:scroll} body{margin:0} #cases{height:1350px;padding:20px;box-sizing:border-box;font:16px/1.35 Arial,sans-serif;background:#edf2f7;color:#27364a} #cases button{font:inherit;color:#27364a;background:#fff;border:1px solid #6b8198;border-radius:4px;padding:3px 8px} .audit-area{position:relative;width:440px;height:110px;margin:12px 0;background:#f8fafc;color:#27364a;padding:10px;box-sizing:border-box;} .author-mask{display:grid;place-items:center;background:rgba(70,80,120,.35)}';
document.head.append(style);
const types = {};
window.mantleBlockAudit = types;
function App() {
    const [local,setLocal]=useState(false),[full,setFull]=useState(false),[initial,setInitial]=useState(true),[plain,setPlain]=useState(false),[mounted,setMounted]=useState(true);
    const [events,setEvents]=useState([]);
    const ref=useRef(null);
    const record = (value) => setEvents((before)=>[...before,value]);
    useLayoutEffect(()=>{ types.ref=ref; types.cancelFull=()=>setFull(false); types.unmountFullscreen=()=>setMounted(false); },[]);
    const btn=(id,label,fn)=>h('button',{id,type:'button',onClick:fn},label);
    const slot=(id)=>({root:{'data-audit-root':id},mask:{'data-audit-mask':id}});
    const content=(id)=>(props)=>h('span',{'data-template-props':props.id},'Busy '+id);
    const maskOverrides = runtime ? {dt:{mask:{background:'rgba(30, 80, 120, .4)'}}} : {style:{'--mantle-blockui-mask-background':'rgba(30, 80, 120, .4)'}};
    return h('main',{id:'cases'},
        btn('local-toggle','Toggle local activity',()=>setLocal(before=>!before)),
        btn('fullscreen-start','Block the page',()=>setFull(true)),
        btn('before','Outside action',()=>record('outside')),
        h(BlockUI,{
            id:'local',blocked:local,template:content('local'),containerClassName:'audit-area',pt:slot('local'),role:'region','aria-label':'Local operation',style:{color:'#152637'},
            onBlocked:()=>record('blocked:local'),onUnblocked:()=>record('unblocked:local')
        },btn('inside','Inside action',()=>record('inside'))),
        h(BlockUI,{
            id:'initial',blocked:initial,template:h('span',null,'Busy initial'),containerClassName:'audit-area',pt:slot('initial'),...maskOverrides
        },h('span',null,'Initially blocked content')),
        btn('initial-toggle','Toggle initially blocked control',()=>setInitial(value=>!value)),
        h(BlockUI,{
            id:'imperative',ref,autoZIndex:false,template:h('span',null,'Busy imperative'),containerClassName:'audit-area',pt:slot('imperative'),
            onBlocked:()=>record('blocked:imperative'),onUnblocked:()=>record('unblocked:imperative')
        },h('span',null,'Ref controlled content')),
        btn('imperative-start','Block by ref',()=>ref.current.block()),
        btn('imperative-end','Unblock by ref',()=>ref.current.unblock()),
        h(BlockUI,{id:'unstyled',blocked:plain,unstyled:true,template:h('span',null,'Busy unstyled'),containerClassName:'audit-area',pt:{...slot('unstyled'),mask:{className:'author-mask','data-audit-mask':'unstyled'}}},
            h('span',null,'User-defined mask')),
        btn('plain-toggle','Toggle unstyled',()=>setPlain(value=>!value)),
        mounted?h(BlockUI,{
            id:'full',blocked:full,fullScreen:true,template:content('full'),pt:slot('full'),baseZIndex:4910,
            onBlocked:()=>record('blocked:full'),onUnblocked:()=>record('unblocked:full')
        }):null,
        h('output',{id:'events'},JSON.stringify(events)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

async function verify(page, url, mode, scheme, theme) {
    const images = {};
    const painted = {};
    const findings = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const events = () => page.locator('#events').textContent().then(JSON.parse);
    const mask = (name) => page.locator('[data-audit-mask="' + name + '"]');
    const capture = async (name, locator = page.locator('#' + name)) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) return;
        await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
        const file = join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, mode, scheme, name].join('-') + '.png');
        const png = await locator.screenshot({ path: file, animations: 'disabled' });
        images[name] = { file, sha256: createHash('sha256').update(png).digest('hex') };
    };
    const position = (name) =>
        mask(name).evaluate(async (el) => {
            await Promise.all(
                el
                    .getAnimations()
                    .filter((motion) => Number.isFinite(motion.effect?.getComputedTiming().endTime))
                    .map((motion) => motion.finished.catch(() => {}))
            );
            const mask = el.getBoundingClientRect();
            const container = (el.closest('.audit-area') || document.documentElement).getBoundingClientRect();
            const css = getComputedStyle(el);
            return { position: css.position, fill: css.backgroundColor, offset: [mask.left - container.left, mask.top - container.top], size: [mask.width, mask.height], zIndex: css.zIndex, center: [css.alignItems, css.justifyContent] };
        });
    const centerClick = async (selector) => {
        const box = await page.locator(selector).boundingBox();
        assert.ok(box);
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    };
    const bodyLocked = () => page.locator('body').evaluate((el) => el.classList.contains('p-overflow-hidden'));
    await mask('initial').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#initial').getAttribute('aria-busy'), 'true');
    assert.equal(await mask('initial').textContent(), 'Busy initial');
    painted.initial = await position('initial');
    if (mode !== 'v10-static') assert.equal(painted.initial.fill, 'rgba(30, 80, 120, 0.4)');
    await capture('initial');
    await page.locator('#initial-toggle').click();
    await mask('initial').waitFor({ state: 'detached' });
    assert.equal(await page.locator('#initial').getAttribute('aria-busy'), 'false');

    await page.locator('#inside').click();
    assert.deepEqual(await events(), ['inside']);
    await page.locator('#local-toggle').click();
    await mask('local').waitFor();
    assert.equal(await page.getByRole('region', { name: 'Local operation' }).getAttribute('aria-busy'), 'true');
    assert.equal(await mask('local').locator('[data-template-props=local]').textContent(), 'Busy local');
    painted.local = await position('local');
    assert.equal(painted.local.position, 'absolute');
    assert.deepEqual(painted.local.offset, [0, 0]);
    assert.deepEqual(painted.local.size, [440, 110]);
    assert.deepEqual(painted.local.center, ['center', 'center']);
    await capture('local');
    await centerClick('#inside');
    const blockedEvents = await events();
    assert.equal(blockedEvents.filter((value) => value === 'inside').length, 1, 'Blocked pointer click must not reach the control');
    const blockedCount = blockedEvents.filter((value) => value === 'blocked:local').length;
    assert.ok(blockedCount >= 1, 'onBlocked must report the block');
    if (blockedCount > 1) findings.push('onblocked-fired-more-than-once');
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    if ((await page.evaluate(() => document.activeElement?.id)) === 'inside') {
        findings.push('local-blocked-content-remains-keyboard-focusable');
        await page.keyboard.press('Enter');
        if ((await events()).filter((value) => value === 'inside').length > 1) findings.push('local-blocked-content-still-keyboard-actionable');
    }
    await page.locator('#local-toggle').click();
    await mask('local').waitFor({ state: 'detached' });
    assert.equal(await page.locator('#local').getAttribute('aria-busy'), 'false');
    assert.equal((await events()).at(-1), 'unblocked:local');
    await page.locator('#inside').click();
    assert.equal((await events()).at(-1), 'inside');
    await capture('local-clear', page.locator('#local'));

    assert.ok(await page.evaluate(() => window.mantleBlockAudit.ref.current.getElement() === document.querySelector('#imperative')));
    await page.locator('#imperative-start').click();
    await mask('imperative').waitFor();
    assert.equal(await mask('imperative').textContent(), 'Busy imperative');
    assert.equal(await mask('imperative').evaluate((el) => el.style.zIndex), '');
    if ((await page.locator('#imperative').getAttribute('aria-busy')) !== 'true') findings.push('imperative-block-does-not-reflect-aria-busy');
    assert.equal((await events()).at(-1), 'blocked:imperative');
    await capture('imperative');
    await page.locator('#imperative-end').click();
    await mask('imperative').waitFor({ state: 'detached' });
    assert.equal((await events()).at(-1), 'unblocked:imperative');

    await page.locator('#plain-toggle').click();
    await mask('unstyled').waitFor();
    assert.equal(await mask('unstyled').locator('.p-blockui').count(), 0);
    assert.equal(await mask('unstyled').getAttribute('class'), 'author-mask');
    assert.equal(await mask('unstyled').evaluate((el) => getComputedStyle(el).backgroundColor), 'rgba(70, 80, 120, 0.35)');
    await capture('unstyled');
    await page.locator('#plain-toggle').click();
    await mask('unstyled').waitFor({ state: 'detached' });

    await page.locator('#fullscreen-start').click();
    await mask('full').waitFor();
    assert.equal(await mask('full').evaluate((el) => el.parentElement === document.body), true);
    assert.equal(await mask('full').locator('[data-template-props=full]').textContent(), 'Busy full');
    painted.full = await position('full');
    assert.equal(painted.full.position, 'fixed');
    assert.ok(Number(painted.full.zIndex) >= 4910);
    assert.ok(await bodyLocked());
    const beforeFull = await events();
    await centerClick('#before');
    assert.deepEqual(await events(), beforeFull);
    await capture('full', page.locator('body'));
    await page.evaluate(() => window.mantleBlockAudit.cancelFull());
    await mask('full').waitFor({ state: 'detached' });
    assert.equal((await events()).at(-1), 'unblocked:full');
    assert.equal(await bodyLocked(), false);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'fullscreen-start');
    await page.locator('#fullscreen-start').click();
    await mask('full').waitFor();
    assert.ok(await bodyLocked());
    await page.evaluate(() => window.mantleBlockAudit.unmountFullscreen());
    await mask('full').waitFor({ state: 'detached' });
    assert.equal(await bodyLocked(), false);
    assert.deepEqual(errors, []);
    return { painted, images, findings };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const result = await runPackedAuraBrowser({ fixture, verify, name: 'blockui-state-matrix', useInstalledPackage: !legacy, v10CssPath: process.env.MANTLE_TEST_BLOCKUI_BASELINE_CSS, pageOptions: { viewport: { width: 950, height: 900 } } });
const different = [];
let pairs = 0;
for (const row of result.filter((item) => item.mode === 'static')) {
    const next = result.find((item) => item.mode === 'runtime' && item.theme === row.theme && item.scheme === row.scheme);
    assert.ok(next);
    assert.deepEqual(row.painted, next.painted, row.theme + ' ' + row.scheme + ' settled mask color and geometry');
    for (const [name, shot] of Object.entries(row.images)) {
        const other = next.images[name];
        assert.ok(other);
        pairs++;
        if (shot.sha256 !== other.sha256) different.push({ theme: row.theme, scheme: row.scheme, label: name, files: [shot.file, other.file] });
    }
}
const summary = { contexts: result.length, pairs, imageDifferences: different, findings: result.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, scheme: row.scheme, mode: row.mode, finding }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: result.length, pairs, imageDifferences: different.length, findings: summary.findings.length }));
