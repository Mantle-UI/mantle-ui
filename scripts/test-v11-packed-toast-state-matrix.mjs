import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const legacyPreset = process.env.MANTLE_TEST_LEGACY_THEME;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const severities = ['success', 'info', 'warn', 'error', 'secondary', 'contrast'];
const locations = ['top-left', 'top-center', 'top-right', 'center', 'bottom-left', 'bottom-center', 'bottom-right'];
const fixture = [
    "import { createElement as h, useEffect, useRef, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Toast } from '@mantle-ui/react/toast';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const opts={theme:PRESET,cssTransition:true,ripple:false};
const severities=['success','info','warn','error','secondary','contrast'];
const positions=['top-left','top-center','top-right','center','bottom-left','bottom-center','bottom-right'];
const css=document.createElement('style');css.textContent=":root,body{color-scheme:only light}body{margin:0;padding:16px;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.matrix-position{max-width:205px!important}.app-styled-toast{color:#172944;border:1px dashed #536991;background:#eef5ff;padding:10px}.app-toast-icon{width:16px;height:16px;fill:currentColor}#launch{margin:8px}#before,#after{font:inherit;padding:5px 10px}.scoped-css{--mantle-toast-success-background:#f7d8f0;--mantle-toast-success-color:#49294b;--mantle-toast-summary-color:#49294b;--mantle-toast-close-button-color:#663184}";
document.head.append(css);
const events=[];
const add=(name,arg)=>events.push([name,typeof arg?.summary==='string'?arg.summary:arg?.id]);
const pt={root:{'data-pt':'root'},message:{'data-pt':'message'},content:{'data-pt':'content'},text:{'data-pt':'text'},summary:{'data-pt':'summary'},detail:{'data-pt':'detail'},icon:{'data-pt':'icon'},closeButton:{'data-pt':'close'},closeButtonIcon:{'data-public-icon':'yes'},buttonicon:{'data-source-icon':'yes'}};
const glyph=(id)=>h('svg',{'data-glyph':id,viewBox:'0 0 16 16',className:'app-toast-icon','aria-hidden':'true'},h('path',{d:'M2 7h12v2H2z'}));
const messages=severities.map((severity)=>({id:severity,summary:severity+' summary',detail:severity+' detail',sticky:true,severity}));
function App(){
 const refs=useRef(new Map());
 const lookup=(id)=>refs.current.get(id);
 const register=(id)=>(handle)=>{if(handle){refs.current.set(id,handle);}};
 const display=(id,msg)=>lookup(id).show(msg);
 const clear=(id)=>lookup(id).clear();
 const controls={
   severities:()=>display('severity-toast',messages),
   clearSeverity:()=>clear('severity-toast'),
   positions:()=>positions.forEach((position)=>display('position-'+position,{severity:'info',summary:position,sticky:true})),
   clearPositions:()=>positions.forEach((position)=>clear('position-'+position)),
   scoped:()=>display('scoped',{severity:'success',summary:'Scoped paint',sticky:true}),
   custom:()=>{display('local-toast',[
     {id:'custom',severity:'info',summary:h('strong',{'data-summary-node':true},'Summary content'),detail:h('em',{'data-detail-node':true},'Detail content'),icon:glyph('notice'),closeIcon:glyph('close'),sticky:true,contentClassName:'extra-content',contentStyle:{paddingInlineStart:'9px'},pt:{closeButton:{'aria-label':'App dismiss'}}},
     {severity:'warn',summary:'Ignore this one',sticky:true,closable:false,content:({message,onClose})=>h('button',{'data-template-action':message.severity,onClick:onClose},'Complete task')},
     {severity:'secondary',summary:'Also ignored',content:h('span',{'data-node-template':true},'Node template'),sticky:true,closable:false}
   ]);display('headless',{summary:'Rendered by host',detail:'Host structure',sticky:true});display('plain',{summary:'Unstyled content',sticky:true});},
   localClear:()=>['local-toast','headless','plain','scoped'].forEach(clear),
   startTime:()=>display('timed',[{summary:'Auto item',severity:'info',life:1400},{summary:'Sticky item',severity:'warn',life:100,sticky:true,closable:false}]),
   focusTime:()=>display('timed',{summary:'Focus only item',severity:'info',life:1400}),
   clearTimed:()=>clear('timed'),
   refFlow:()=>display('ref-flow',[{id:'one',summary:'One',sticky:true},{id:'two',summary:'Two',sticky:true}]),
   refReplace:()=>lookup('ref-flow').replace([{id:'three',summary:'Three',sticky:true},{id:'four',summary:'Four',sticky:true}]),
   refRemove:()=>lookup('ref-flow').remove({id:'three',summary:'Three',sticky:true}),
   refRemoveArray:()=>lookup('ref-flow').remove([{id:'four',summary:'Four',sticky:true}]),
   clearRef:()=>clear('ref-flow')
 };
 useEffect(()=>{window.toastAudit={
   command:(name)=>controls[name](),
   events:()=>events.slice(),
   ref:(id)=>lookup(id).getElement().id
 };},[]);
 const notifications={onRemove:(message)=>add('remove',message),onShow:()=>add('show'),onHide:()=>add('hide'),onClick:(message)=>add('click',message),onMouseEnter:()=>add('mouseenter'),onMouseLeave:()=>add('mouseleave')};
 const create=(id,extras={})=>h(Toast,{key:id,id,ref:register(id),pt,transitionOptions:{timeout:5},...extras});
 return h('section',{id:'audit-home','data-react-version':version},
  h('button',{id:'launch',onClick:controls.severities},'Show six toasts'),
  h('button',{id:'before'},'Tab here'),h('button',{id:'after'},'Next button'),
  h('div',{id:'portal-anchor'}),
  create('severity-toast',{appendTo:()=>document.body,position:'top-right',baseZIndex:5300,closeButtonProps:{'aria-label':'Documentation override name'},...notifications}),
  ...positions.map((position)=>create('position-'+position,{position,className:'matrix-position'})),
  create('local-toast',{appendTo:()=>document.querySelector('#portal-anchor'),position:'top-left',...notifications}),
  create('headless',{position:'bottom-right',content:({message})=>h('article',{role:'status',className:'app-styled-toast','data-headless':true},h('b',null,message.summary),' | ',message.detail)}),
  create('plain',{position:'bottom-center',unstyled:true,pt:{...pt,content:{className:'app-styled-toast'},message:{'data-plain-message':true}}}),
  create('scoped',{position:'center',className:opts.theme?undefined:'scoped-css',dt:opts.theme?{success:{background:'#f7d8f0',color:'#49294b',colorScheme:{dark:{color:'#49294b'}}},summary:{color:'#49294b'},closeButton:{color:'#663184'}}:undefined}),
  create('timed',{position:'top-right',...notifications}),
  create('ref-flow',{position:'bottom-right',...notifications}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:opts},h(App)));
`
].join('\n');

async function measure(alert) {
    return await alert.evaluate((element) => {
        const raw = (selector) => element.querySelector(selector);
        const css = (e) => e && getComputedStyle(e);
        const root = css(element),
            summary = css(raw('[data-pt=summary]')),
            detail = css(raw('[data-pt=detail]')),
            icon = css(raw('[data-pt=icon]')),
            button = css(raw('button'));
        const closeIcon = css(raw('button svg'));
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        function sample(colors) {
            ctx.clearRect(0, 0, 1, 1);
            for (const color of colors) {
                ctx.fillStyle = color;
                ctx.fillRect(0, 0, 1, 1);
            }
            return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        }
        const lum = (rgb) =>
            rgb
                .map((v) => v / 255)
                .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                .reduce((sum, v, index) => sum + v * [0.2126, 0.7152, 0.0722][index], 0);
        const body = getComputedStyle(document.body).backgroundColor;
        const fill = [body, root.backgroundColor];
        const buttonFill = button ? [...fill, button.backgroundColor] : fill;
        const ratio = (color, stack) => {
            if (!color) {
                return null;
            }
            const l1 = lum(sample(stack)),
                l2 = lum(sample([...stack, color]));
            return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(3));
        };
        const shape = (e) => {
            const r = e?.getBoundingClientRect();
            return r && [Number(r.width.toFixed(2)), Number(r.height.toFixed(2))];
        };
        const closeForeground = closeIcon?.color || button?.color;
        return {
            background: root.backgroundColor,
            text: root.color,
            summary: summary?.color,
            detail: detail?.color,
            icon: icon?.color,
            close: closeForeground,
            closeBackground: button?.backgroundColor,
            focus: button ? { outline: [button.outlineWidth, button.outlineStyle, button.outlineColor], shadow: button.boxShadow, visible: raw('button').matches(':focus-visible') } : null,
            border: [root.borderLeftWidth, root.borderLeftColor],
            radius: root.borderTopLeftRadius,
            geometry: shape(element),
            closeSize: shape(raw('button')),
            ratios: { summary: ratio(summary?.color, fill), detail: ratio(detail?.color, fill), icon: ratio(icon?.color, fill), close: ratio(closeForeground, buttonFill) }
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        frames = {},
        details = { severities: {} };
    const cmd = (name) => page.evaluate((value) => window.toastAudit.command(value), name);
    const events = () => page.evaluate(() => window.toastAudit.events());
    const group = (id) => page.locator('#' + id);
    const count = async (id, n) => {
        await page.waitForFunction(({ id, n }) => document.querySelectorAll('#' + id + ' [role=alert]').length === n, { id, n });
    };
    const report = (kind, ok, more = {}) => {
        if (!ok) {
            findings.push({ kind, ...more });
        }
    };
    const frame = async (target, state) => {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const image = target ? await target.screenshot({ path: join(directory, file), scale: 'css', animations: 'disabled' }) : await page.screenshot({ path: join(directory, file), scale: 'css', animations: 'disabled' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    if (!legacy) {
        const sheet = await readFile(join(process.argv[2], 'themes', theme + '.css'), 'utf8');
        const colors = (name) => [...sheet.matchAll(new RegExp('--mantle-' + name + ':\\s*([^;]+);', 'g'))].map((match) => match[1].trim());
        const surfaces = colors('surface-ground'),
            fonts = colors('text-color');
        const index = theme === 'aura' && scheme === 'dark' ? 1 : 0;
        assert.ok(surfaces[index] && fonts[index]);
        await page.evaluate(
            ({ background, text }) => {
                document.documentElement.style.setProperty('--audit-bg', background);
                document.documentElement.style.setProperty('--audit-fg', text);
            },
            { background: surfaces[index], text: fonts[index] }
        );
    } else {
        await page.evaluate(() => {
            const style = getComputedStyle(document.querySelector('#audit-home'));
            document.documentElement.style.setProperty('--audit-bg', style.getPropertyValue('--mantle-surface-ground').trim() || style.getPropertyValue('--surface-ground').trim() || '#fff');
            document.documentElement.style.setProperty('--audit-fg', style.getPropertyValue('--mantle-text-color').trim() || style.getPropertyValue('--text-color').trim() || '#111');
        });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#launch').click();
    await count('severity-toast', 6);
    const root = group('severity-toast');
    assert.equal(await root.evaluate((el) => el.parentElement === document.body), true);
    assert.equal(await page.evaluate(() => window.toastAudit.ref('severity-toast')), 'severity-toast');
    assert.ok(await root.evaluate((el) => Number(getComputedStyle(el).zIndex) >= 5300));
    const alerts = root.getByRole('alert');
    const first = alerts.first();
    report('toast-public-icon-pt-key-ignored', (await first.locator('[data-public-icon]').count()) === 1);
    report('toast-documented-close-props-ignored', (await first.getByRole('button', { name: 'Documentation override name' }).count()) === 1);
    assert.deepEqual(
        await root.locator('[data-pt=summary]').allTextContents(),
        severities.map((s) => s + ' summary')
    );
    await page.mouse.move(1, 1);
    await frame(root, 'six-severities-stack');
    for (const [index, severity] of severities.entries()) {
        const alert = alerts.nth(index),
            close = alert.getByRole('button');
        assert.equal(await alert.getAttribute('aria-live'), 'assertive');
        assert.equal(await alert.getAttribute('aria-atomic'), 'true');
        assert.match(await close.getAttribute('aria-label'), /^close$/i);
        assert.equal(await close.getAttribute('type'), 'button');
        assert.equal(await alert.locator('[data-pt=icon]').count(), index < 4 ? 1 : 0);
        const rest = await measure(alert);
        await close.hover();
        const hover = await measure(alert);
        await frame(alert, 'close-hover-' + severity);
        await page.mouse.down();
        assert.ok(await close.evaluate((e) => e.matches(':active')));
        const active = await measure(alert);
        await frame(alert, 'close-active-' + severity);
        await page.mouse.move(1, 1);
        await page.mouse.up();
        assert.equal(await alerts.count(), 6);
        await close.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        assert.equal(await close.evaluate((e) => e === document.activeElement), true);
        const focus = await measure(alert);
        assert.equal(focus.focus.visible, true);
        await frame(alert, 'close-focus-' + severity);
        await close.blur();
        for (const [state, tokens] of Object.entries({ rest, hover, active, focus })) {
            for (const [key, value] of Object.entries(tokens.ratios)) {
                const min = key === 'summary' || key === 'detail' ? 4.5 : 3;
                report('toast-contrast', value === null || value >= min, { state, severity, part: key, ratio: value, background: tokens.background, foreground: tokens[key] });
            }
            if (state === 'focus') {
                report('toast-no-painted-close-focus', (tokens.focus.outline[0] !== '0px' && tokens.focus.outline[1] !== 'none') || tokens.focus.shadow !== 'none', { severity, focus: tokens.focus });
            }
        }
        details.severities[severity] = { rest, hover, active, focus };
    }
    await alerts.nth(0).locator('[data-pt=summary]').click();
    assert.ok((await events()).some(([type, summary]) => type === 'click' && summary === 'success summary'));
    for (const key of ['Enter', 'Space']) {
        const toast = alerts.first();
        const name = await toast.locator('[data-pt=summary]').textContent();
        const close = toast.getByRole('button');
        const current = await alerts.count();
        const clickBefore = (await events()).filter(([type]) => type === 'click').length;
        await close.focus();
        await page.keyboard.press(key);
        await count('severity-toast', current - 1);
        assert.ok((await events()).some(([type, summary]) => type === 'remove' && summary === name));
        report('toast-close-propagated-as-message-click', (await events()).filter(([type]) => type === 'click').length === clickBefore, { key, name });
    }
    await cmd('clearSeverity');
    await count('severity-toast', 0);
    assert.ok((await events()).some(([type]) => type === 'show'));
    assert.ok((await events()).some(([type]) => type === 'hide'));

    await cmd('positions');
    await Promise.all(locations.map((position) => count('position-' + position, 1)));
    details.locations = {};
    for (const position of locations) {
        const anchor = group('position-' + position);
        const box = await anchor.boundingBox();
        const view = page.viewportSize();
        const near = (a, b) => Math.abs(a - b) < 2;
        if (position.includes('left')) {
            assert.ok(near(box.x, 20));
        }
        if (position.includes('right')) {
            assert.ok(near(view.width - (box.x + box.width), 20));
        }
        if (position.includes('top')) {
            assert.ok(near(box.y, 20));
        }
        if (position.includes('bottom')) {
            assert.ok(near(view.height - (box.y + box.height), 20));
        }
        if (position === 'center' || position.includes('-center')) {
            assert.ok(near(box.x + box.width / 2, view.width / 2));
        }
        if (position === 'center') {
            assert.ok(near(box.y + box.height / 2, view.height / 2));
        }
        details.locations[position] = box;
    }
    await frame(null, 'seven-positioned-portal-groups');
    await cmd('clearPositions');
    await Promise.all(locations.map((position) => count('position-' + position, 0)));

    await cmd('custom');
    await cmd('scoped');
    await count('local-toast', 3);
    const custom = group('local-toast');
    assert.ok(await custom.evaluate((el) => el.parentElement.id === 'portal-anchor'));
    assert.equal(await custom.locator('[data-summary-node]').textContent(), 'Summary content');
    assert.equal(await custom.locator('[data-detail-node]').textContent(), 'Detail content');
    assert.equal(await custom.locator('[data-glyph]').count(), 2);
    assert.equal(await custom.locator('.extra-content').evaluate((e) => getComputedStyle(e).paddingInlineStart), '9px');
    assert.equal(await custom.getByRole('button', { name: 'App dismiss' }).count(), 1);
    assert.equal(await custom.getByRole('button', { name: /^close$/i }).count(), 0);
    assert.equal(await custom.locator('[data-node-template]').textContent(), 'Node template');
    assert.ok(await group('headless').getByRole('status').isVisible());
    assert.equal(await group('headless').getByRole('alert').count(), 0);
    assert.equal(await group('plain').locator('[data-plain-message]').count(), 1);
    assert.equal(await group('plain').evaluate((e) => e.classList.contains('p-toast')), false);
    const scoped = group('scoped').getByRole('alert');
    details.scoped = await measure(scoped);
    if (!legacy) {
        assert.equal(details.scoped.background, 'rgb(247, 216, 240)');
        assert.equal(details.scoped.summary, 'rgb(73, 41, 75)');
        assert.equal(details.scoped.close, 'rgb(102, 49, 132)');
    }
    await frame(null, 'portal-templates-unstyled-scoped');
    await custom.getByRole('button', { name: 'Complete task' }).click();
    await count('local-toast', 2);
    await cmd('localClear');
    await count('local-toast', 0);
    await count('scoped', 0);

    await cmd('refFlow');
    await count('ref-flow', 2);
    await cmd('refReplace');
    await count('ref-flow', 2);
    const refFlow = group('ref-flow');
    await refFlow.getByText('Three', { exact: true }).waitFor();
    await count('ref-flow', 2);
    assert.deepEqual(await refFlow.locator('[data-pt=summary]').allTextContents(), ['Three', 'Four']);
    await cmd('refRemove');
    await count('ref-flow', 1);
    assert.equal(await refFlow.locator('[data-pt=summary]').textContent(), 'Four');
    await cmd('refRemoveArray');
    await page.waitForTimeout(35);
    const removedArray = (await refFlow.getByRole('alert').count()) === 0;
    report('toast-ref-remove-array-ignored', removedArray);
    await cmd('clearRef');
    await count('ref-flow', 0);

    await page.mouse.move(1, 1);
    await page.clock.install();
    await cmd('startTime');
    await count('timed', 2);
    const timed = group('timed'),
        auto = timed.getByRole('alert').filter({ hasText: 'Auto item' });
    await auto.hover();
    await page.clock.runFor(1900);
    assert.equal(await auto.count(), 1);
    await page.mouse.move(1, 1);
    await page.clock.runFor(500);
    assert.equal(await auto.count(), 1);
    await page.clock.runFor(1800);
    await count('timed', 1);
    assert.equal(await timed.locator('[data-pt=summary]').textContent(), 'Sticky item');
    assert.equal(await timed.getByRole('button').count(), 0);
    await cmd('clearTimed');
    await page.clock.runFor(100);
    await count('timed', 0);
    await cmd('focusTime');
    await count('timed', 1);
    const close = timed.getByRole('button');
    await close.focus();
    await page.clock.runFor(2500);
    await page.waitForTimeout(100);
    const retained = (await timed.getByRole('alert').count()) === 1;
    report('toast-keyboard-focus-does-not-pause-timeout', retained);
    await cmd('clearTimed');
    await page.clock.runFor(100);
    await count('timed', 0);
    return { details, frames, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'toast-state-matrix',
    useInstalledPackage: !legacy,
    presetNames: legacy ? [legacyPreset] : undefined,
    v10CssPath: legacy ? 'resources/themes/' + legacyPreset + '/theme.css' : undefined,
    pageOptions: { viewport: { width: 1160, height: 910 } }
});
const pairs = report
    .filter((item) => item.mode === 'static')
    .flatMap((base) => {
        const peer = report.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        assert.ok(peer);
        return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state].file, identical: frame.sha256 === peer.frames[state].sha256 }));
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const summary = { contexts: report.length, pairs, findings };
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
console.log(JSON.stringify({ contexts: report.length, pairs: pairs.length, imageDiffs: pairs.filter((p) => !p.identical).length, findings: findings.length }));
