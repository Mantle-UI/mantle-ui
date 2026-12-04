// Compare untouched autoResize geometry against an identical naturally sized textarea in the same scope.
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { InputTextarea } from '@mantle-ui/react/inputtextarea';
IMPORT_PRESET
const wrapText='One very long opening line must wrap after the container is narrowed, even without any user typing.';
const startupTrace=[];
window.textareaStartup=startupTrace;
for(const type of ['loading','loadingdone','loadingerror'])document.fonts?.addEventListener(type,()=>capture('font '+type));
function capture(stage) {
    const input=document.getElementById('empty');
    if(!input)return;
    const style=getComputedStyle(input);
    startupTrace.push({stage, when:Math.round(performance.now()), theme:!!document.querySelector('style[data-mantle-theme]'), inline:input.style.height, scrollHeight:input.scrollHeight, font:style.fontSize, padding:style.paddingBlockStart});
}
function App() {
    const [narrow,setNarrow]=useState(false),[shown,setShown]=useState(false),[controlled,setControlled]=useState('first\\nsecond\\nthird');
    const [largeType,setLargeType]=useState(false);
    useLayoutEffect(()=>capture('commit before passive effects'),[]);
    useEffect(()=>capture('app passive effect'),[]);
    const controls=[
        {id:'empty',autoResize:true,defaultValue:''},
        {id:'default-lines',autoResize:true,defaultValue:'one\\ntwo\\nthree\\nfour'},
        {id:'controlled-lines',autoResize:true,value:controlled,onChange:event=>setControlled(event.target.value)},
        {id:'wrap',autoResize:true,defaultValue:wrapText},
        {id:'type',autoResize:true,defaultValue:wrapText,style:largeType?{fontFamily:'monospace',fontSize:'23px',lineHeight:1.55}:{fontSize:'14px',lineHeight:1.2}},
        {id:'limited',autoResize:true,defaultValue:'one\\ntwo\\nthree\\nfour\\nfive\\nsix',style:{maxHeight:80}},
        {id:'not-auto',autoResize:false,defaultValue:''}
    ];
    return h('section',null,
        h('button',{id:'shrink',onClick:()=>setNarrow(value=>!value)},'Toggle narrow'),
        h('button',{id:'typography',onClick:()=>setLargeType(true)},'Change typography'),
        h('button',{id:'reveal',onClick:()=>setShown(true)},'Show hidden section'),
        h('button',{id:'shorten',onClick:()=>setControlled('one')},'Shorten controlled text'),
        h('div',{id:'width-host',style:{width:narrow?120:360}},
            ...controls.map(({style,...control})=>h(InputTextarea,{...control,key:control.id,rows:1,style:{width:'100%',...style},'aria-label':control.id}))),
        h('div',{id:'hidden-host',style:{display:shown?'block':'none',width:180}},
            h(InputTextarea,{id:'revealed',rows:1,autoResize:true,defaultValue:'visible\\non\\nreveal','aria-label':'Initially hidden',style:{width:'100%'}}))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

const dimensions = (locator) =>
    locator.evaluate((el) => {
        const s = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        // Keep the duplicate in the same actual scope and width, but discard the component's measured height.
        const probe = el.cloneNode(false);
        probe.removeAttribute('id');
        probe.removeAttribute('name');
        probe.value = el.value;
        Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', width: box.width + 'px', height: '', overflow: 'auto' });
        el.parentElement.appendChild(probe);
        const intrinsic = probe.scrollHeight;
        const border = parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth);
        const minimum = probe.getBoundingClientRect().height;
        const maximum = parseFloat(s.maxHeight) || Infinity;
        const expected = Math.min(maximum, Math.max(minimum, intrinsic + border));
        probe.remove();
        return {
            width: box.width,
            height: box.height,
            minIntrinsicHeight: minimum,
            requiredHeight: expected,
            overflow: s.overflowY,
            inlineHeight: el.style.height,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
            padding: s.paddingBlockStart,
            font: s.fontSize,
            themed: Boolean(s.getPropertyValue('--mantle-inputtextarea-root-padding-y').trim())
        };
    });
const stablePaint = (page, id) =>
    page.waitForFunction((wanted) => {
        const element = document.getElementById(wanted);
        const s = element && getComputedStyle(element);
        return s && s.getPropertyValue('--mantle-inputtextarea-root-padding-y').trim() && parseFloat(s.paddingBlockStart) > 2;
    }, id);
const painted = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const fits = ({ height, requiredHeight }) => Math.abs(height - requiredHeight) <= 3;

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const fontDelay = Number(process.env.MANTLE_TEST_DELAY_FONT_MS || 0);
    if (fontDelay > 0) {
        await page.route(/\.woff2?(?:\?.*)?$/, async (route) => {
            await new Promise((resolve) => setTimeout(resolve, fontDelay));
            await route.continue();
        });
    }
    await page.goto(url);
    await stablePaint(page, 'empty');
    await painted(page);
    const fontLoading = await page.evaluate(() => ({ status: document.fonts?.status, faces: Array.from(document.fonts || []).map((face) => [face.family, face.status]) }));
    const beforeFonts = await dimensions(page.locator('#default-lines'));
    await page.evaluate(async () => {
        await document.fonts?.ready;
    });
    await painted(page);
    const fontWait = Number(process.env.MANTLE_TEST_SETTLED_FONT_DIAGNOSTIC_WAIT || 0);
    if (fontWait > 0) {
        await page.waitForTimeout(fontWait);
    }
    const before = {};
    for (const id of ['empty', 'default-lines', 'controlled-lines', 'wrap', 'type', 'limited', 'not-auto']) before[id] = await dimensions(page.locator('#' + id));
    const startup = await page.evaluate(() => window.textareaStartup);
    const typographyValue = await page.locator('#type').inputValue();
    await page.locator('#typography').click();
    await painted(page);
    const typography = await dimensions(page.locator('#type'));
    assert.equal(await page.locator('#type').inputValue(), typographyValue);
    assert.equal(typography.width, before.type.width);
    assert.equal(typography.font, '23px');
    const wrapValue = await page.locator('#wrap').inputValue();
    await page.locator('#shrink').click();
    await painted(page);
    const narrow = await dimensions(page.locator('#wrap'));
    assert.ok(narrow.width < before.wrap.width);
    assert.equal(await page.locator('#wrap').inputValue(), wrapValue);
    await page.locator('#reveal').click();
    await page.locator('#revealed').waitFor();
    await painted(page);
    const unveiled = await dimensions(page.locator('#revealed'));
    assert.equal(await page.locator('#revealed').evaluate((element) => element === document.activeElement), false);
    await page.locator('#shorten').click();
    await painted(page);
    const shortened = await dimensions(page.locator('#controlled-lines'));
    const deleteTarget = page.locator('#default-lines');
    const beforeDelete = await dimensions(deleteTarget);
    await deleteTarget.press('ControlOrMeta+a');
    await deleteTarget.press('Backspace');
    await painted(page);
    const deleted = await dimensions(deleteTarget);
    assert.equal(await deleteTarget.inputValue(), '');
    const findings = {
        untouched: ['empty', 'default-lines', 'controlled-lines', 'wrap', 'type', 'limited', 'not-auto'].map((key) => [key, fits(before[key])]),
        typography: fits(typography) && typography.height > before.type.height + 10,
        limited: before.limited.height === 80 && before.limited.overflow === 'scroll' && before.limited.scrollHeight > before.limited.clientHeight,
        deleted: fits(deleted) && deleted.height < beforeDelete.height - 20,
        narrower: fits(narrow),
        unveiled: fits(unveiled),
        shortened: fits(shortened)
    };
    assert.deepEqual(errors, []);
    return { mode, scheme, before, startup, fontLoading, beforeFonts, typography, narrow, unveiled, shortened, beforeDelete, deleted, findings };
}

const results = await runPackedAuraBrowser({ fixture, verify, name: 'textarea-cold-layout' });
if (process.env.MANTLE_TEST_EXPECT_TEXTAREA_COLD_LAYOUT !== '1') {
    assert.ok(
        results.every(({ findings }) => findings.untouched.every(([, good]) => good) && findings.typography && findings.limited && findings.deleted && findings.narrower && findings.unveiled && findings.shortened),
        'Textarea layout differs from identical natural controls; see each state in the report.'
    );
}
