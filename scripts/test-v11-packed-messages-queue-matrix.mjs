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
const fixture = [
    "import { createElement as h, useEffect, useRef, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Messages } from '@mantle-ui/react/messages';",
    'IMPORT_PRESET',
    String.raw`
const opts={theme:PRESET,cssTransition:true,ripple:false};
const css=document.createElement('style');css.textContent=":root, body, #page button { color-scheme: only light; } body{margin:0;padding:16px;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui}.frame{width:620px}.notice-template{display:inline-flex;gap:8px;align-items:center}.icon{width:16px;height:16px;fill:currentColor}#rtl{width:320px}.break-text{overflow-wrap:anywhere}.scoped-css{--mantle-messages-success-background:#f7d8f0;--mantle-messages-success-color:#49294b;--mantle-messages-summary-color:#49294b;--mantle-messages-close-button-color:#663184}.app-only{color:#172944;border:1px dashed #536991;background:#eef5ff;padding:10px}";
document.head.append(css);
const events=[];
const list=['success','info','warn','error','secondary','contrast'];
const pt={root:({index})=>({'data-root':'true','data-index':index}),wrapper:{'data-pt':'wrapper'},icon:{'data-pt':'icon'},summary:{'data-pt':'summary'},detail:{'data-pt':'detail'},button:{'data-pt':'close'},buttonIcon:{'data-public-icon':'true'},buttonicon:{'data-source-icon':'true'}};
const glyph=(id)=>h('svg',{'data-glyph':id,viewBox:'0 0 16 16',className:'icon','aria-hidden':'true'},h('path',{d:'M2 7h12v2H2z'}));
const one={id:'one',summary:'One',sticky:true};
const two={id:'two',summary:'Two',sticky:true};
const simple=(summary,extra={})=>({summary,severity:'info',sticky:true,...extra});
function App(){
 const refs=useRef(new Map());
 const get=(id)=>refs.current.get(id);
 const show=(id,v)=>get(id).show(v);
 const clear=(id)=>get(id).clear();
 const actions={
  paints:()=>show('queue',list.map((severity)=>simple(severity+' summary',{id:severity,severity,detail:severity+' detail'}))),
  clearQueue:()=>clear('queue'),
  startQueue:()=>show('queue',one),
  appendQueue:()=>show('queue',[two,two,simple('Unstyled individual',{unstyled:true,closable:false})]),
  replaceQueue:()=>get('queue').replace([simple('Replacement'),simple('Second replacement')]),
  replaceSingle:()=>get('queue').replace(simple('Single replacement')),
  removeSingle:()=>get('queue').remove(simple('Single replacement')),
  removeArray:()=>get('queue').remove([one,two]),
  timers:()=>show('clock',[{summary:'Default lifetime',severity:'info'},{summary:'Explicit lifetime',severity:'warn',life:1400},{summary:'Sticky non-closable',severity:'error',life:100,sticky:true,closable:false}]),
  clearClock:()=>clear('clock'),
  dismissTimed:()=>show('clock',{summary:'Dismiss before timeout',severity:'success',life:900}),
  templates:()=>{
   show('templates',[
    simple(h('strong',{'data-title-node':'true'},'JSX heading'),{detail:h('em',{'data-detail-node':'true'},'JSX detail'),icon:glyph('inline-notice'),closeIcon:glyph('inline-close'),pt:{button:{'aria-label':'App dismiss'}}}),
    simple('Template placeholder',{content:h('span',{className:'notice-template','data-template-node':'true'},glyph('content-notice'),'Custom content'),closable:false}),
    {summary:'No explicit severity',sticky:true}]);
   show('unstyled',simple('Plain ancestor'));
   show('rtl',simple('כותרת ארוכה',{detail:h('span',{className:'break-text'},'תיאור הודעה ארוכה למסך צר'),closable:true}));
   show('scoped',simple('Scoped paint',{severity:'success'}));
  }
 };
 useEffect(()=>{window.messagesAudit={
  command:(name)=>actions[name](),
  events:()=>events.slice(),
  ref:(id)=>get(id).getElement().id
 };},[]);
 const mount=(id,extra={})=>h(Messages,{id,key:id,className:'frame',ref:(handle)=>{if(handle){refs.current.set(id,handle);}},pt,transitionOptions:{timeout:5},...extra});
 const event=(type,msg)=>events.push({type,summary:typeof msg.summary==='string'?msg.summary:null,wrapped:typeof msg.message?.summary==='string'?msg.message.summary:null,id:msg.id??msg.message?.id??null});
 const logging={onClick:(msg)=>event('click',msg),onRemove:(msg)=>event('remove',msg)};
 return h('section',{id:'page','data-react-version':version},
  h('button',{id:'launch',onClick:actions.paints},'Show six messages'),
  h('main',{id:'visual'},
   mount('queue',{...logging,closeButtonProps:{'aria-label':'Documentation override'},'aria-label':'Messages group'}),
   mount('templates',logging),
   mount('unstyled',{unstyled:true,className:'frame app-only'}),
   mount('rtl',{dir:'rtl'}),
   mount('scoped',{className:opts.theme?'frame':'frame scoped-css',dt:opts.theme?{success:{background:'#f7d8f0',color:'#49294b',colorScheme:{dark:{color:'#49294b'}}},summary:{color:'#49294b'},closeButton:{color:'#663184'}}:undefined}),
   mount('clock',logging)));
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
    const group = (id) => page.locator('#' + id);
    const count = async (id, n) => {
        await page.waitForFunction(({ id, n }) => document.querySelectorAll('#' + id + ' [role=alert]').length === n, { id, n });
    };
    const labels = (id) => group(id).locator('[data-pt=summary]').allTextContents();
    const command = (name) => page.evaluate((name) => window.messagesAudit.command(name), name);
    const events = () => page.evaluate(() => window.messagesAudit.events());
    const observe = (kind, ok, more = {}) => {
        if (!ok) {
            findings.push({ kind, ...more });
        }
    };
    const frame = async (target, state) => {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const image = await target.screenshot({ path: join(directory, file), scale: 'css', animations: 'disabled' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    assert.equal(await group('queue').getAttribute('aria-label'), 'Messages group');
    assert.equal(await page.evaluate(() => window.messagesAudit.ref('queue')), 'queue');
    await count('queue', 0);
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
            const style = getComputedStyle(document.querySelector('#page'));
            document.documentElement.style.setProperty('--audit-bg', style.getPropertyValue('--mantle-surface-ground').trim() || style.getPropertyValue('--surface-ground').trim() || '#fff');
            document.documentElement.style.setProperty('--audit-fg', style.getPropertyValue('--mantle-text-color').trim() || style.getPropertyValue('--text-color').trim() || '#111');
        });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#launch').click();
    await count('queue', 6);
    assert.deepEqual(
        await labels('queue'),
        severities.map((s) => s + ' summary')
    );
    const alerts = group('queue').getByRole('alert');
    await frame(group('queue'), 'six-severities-stack');
    observe('messages-documented-close-props-ignored', (await alerts.first().getByRole('button', { name: 'Documentation override' }).count()) === 1);
    observe('messages-public-icon-pt-key-ignored', (await alerts.first().locator('[data-public-icon]').count()) === 1);
    for (const [index, severity] of severities.entries()) {
        const alert = alerts.nth(index),
            close = alert.getByRole('button', { name: /^close$/i });
        assert.equal(await alert.getAttribute('aria-live'), 'assertive');
        assert.equal(await alert.getAttribute('aria-atomic'), 'true');
        assert.equal(await alert.getAttribute('data-index'), String(index));
        assert.equal(await close.getAttribute('type'), 'button');
        assert.equal(await alert.locator('[data-pt=icon]').count(), index < 4 ? 1 : 0);
        assert.equal(await close.locator('svg').count(), 1);
        await page.mouse.move(1, 1);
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
        assert.ok(await close.evaluate((e) => e === document.activeElement));
        const focus = await measure(alert);
        assert.equal(focus.focus.visible, true);
        await frame(alert, 'close-focus-' + severity);
        await close.blur();
        for (const [state, tokens] of Object.entries({ rest, hover, active, focus })) {
            for (const [part, ratio] of Object.entries(tokens.ratios)) {
                const threshold = part === 'summary' || part === 'detail' ? 4.5 : 3;
                observe('messages-contrast', ratio === null || ratio >= threshold, { state, severity, part, ratio, background: tokens.background, foreground: tokens[part] });
            }
            if (state === 'focus') {
                observe('messages-no-painted-close-focus', (tokens.focus.outline[0] !== '0px' && tokens.focus.outline[1] !== 'none') || tokens.focus.shadow !== 'none', { severity, focus: tokens.focus });
            }
        }
        details.severities[severity] = { rest, hover, active, focus };
    }
    await alerts.first().locator('[data-pt=summary]').click();
    const click = (await events()).find((e) => e.type === 'click');
    assert.ok(click && (click.summary || click.wrapped) === 'success summary');
    observe('messages-onclick-wrapper-instead-of-public-value', click.summary === 'success summary', click);
    for (const key of ['Enter', 'Space']) {
        const alert = alerts.first(),
            total = await alerts.count();
        const summary = await alert.locator('[data-pt=summary]').textContent();
        const clickBefore = (await events()).filter((e) => e.type === 'click').length;
        await alert.getByRole('button').focus();
        await page.keyboard.press(key);
        await count('queue', total - 1);
        assert.ok((await events()).some((e) => e.type === 'remove' && e.summary === summary));
        assert.equal((await events()).filter((e) => e.type === 'click').length, clickBefore);
    }
    await command('clearQueue');
    await count('queue', 0);
    await command('startQueue');
    await count('queue', 1);
    await command('appendQueue');
    await count('queue', 4);
    assert.deepEqual(await labels('queue'), ['One', 'Two', 'Two', 'Unstyled individual']);
    const individual = alerts.filter({ hasText: 'Unstyled individual' });
    observe('messages-per-message-unstyled-ignored', await individual.evaluate((e) => !e.classList.contains('p-message')));
    assert.equal(await individual.getByRole('button').count(), 0);
    await alerts.filter({ hasText: 'Two' }).first().getByRole('button').click();
    await count('queue', 3);
    assert.deepEqual(await labels('queue'), ['One', 'Two', 'Unstyled individual']);
    await frame(group('queue'), 'duplicates-independently-closed');
    await command('removeArray');
    await page.waitForTimeout(100);
    const arrayResult = await labels('queue');
    observe('messages-array-removal-ignored', arrayResult.length === 1 && arrayResult[0] === 'Unstyled individual', { actual: arrayResult });
    await command('replaceQueue');
    await group('queue').getByText('Replacement', { exact: true }).waitFor();
    await count('queue', 2);
    assert.deepEqual(await labels('queue'), ['Replacement', 'Second replacement']);
    await command('replaceSingle');
    await count('queue', 1);
    assert.deepEqual(await labels('queue'), ['Single replacement']);
    await command('removeSingle');
    await count('queue', 0);

    await command('templates');
    await count('templates', 3);
    await count('scoped', 1);
    const examples = group('templates');
    assert.equal(await examples.locator('[data-title-node]').textContent(), 'JSX heading');
    assert.equal(await examples.locator('[data-detail-node]').textContent(), 'JSX detail');
    assert.equal(await examples.locator('[data-glyph]').count(), 3);
    assert.equal(await examples.locator('[data-template-node]').textContent(), 'Custom content');
    assert.equal(await examples.getByRole('button', { name: 'App dismiss' }).count(), 1);
    assert.equal(await examples.getByText('Template placeholder', { exact: true }).count(), 0);
    const unstyled = group('unstyled').getByRole('alert');
    assert.equal(await unstyled.evaluate((e) => e.classList.contains('p-message')), false);
    const rtl = group('rtl').getByRole('alert');
    assert.equal(await rtl.evaluate((e) => getComputedStyle(e).direction), 'rtl');
    const regex = rtl.getByRole('button');
    assert.equal(await regex.count(), 1);
    const rect = await rtl.evaluate((el) => {
        const a = el.getBoundingClientRect(),
            b = el.querySelector('button').getBoundingClientRect();
        return { inside: b.left >= a.left && b.right <= a.right };
    });
    observe('messages-rtl-close-outside-message', rect.inside);
    details.scoped = await measure(group('scoped').getByRole('alert'));
    if (!legacy) {
        assert.equal(details.scoped.background, 'rgb(247, 216, 240)');
        assert.equal(details.scoped.summary, 'rgb(73, 41, 75)');
        assert.equal(details.scoped.close, 'rgb(102, 49, 132)');
    }
    await frame(group('visual'), 'native-template-unstyled-rtl-scoped');
    await examples.getByRole('button', { name: 'App dismiss' }).click();
    await count('templates', 2);

    await page.mouse.move(1, 1);
    await page.clock.install();
    await command('timers');
    await count('clock', 3);
    const explicit = group('clock').getByRole('alert').filter({ hasText: 'Explicit lifetime' });
    await explicit.hover();
    await page.clock.runFor(450);
    assert.equal(await explicit.count(), 1);
    await page.clock.runFor(1450);
    await page.waitForTimeout(55);
    await count('clock', 2);
    assert.deepEqual(await labels('clock'), ['Default lifetime', 'Sticky non-closable']);
    assert.ok((await events()).some((e) => e.type === 'remove' && e.summary === 'Explicit lifetime'));
    await page.clock.runFor(1450);
    await page.waitForTimeout(55);
    await count('clock', 1);
    assert.deepEqual(await labels('clock'), ['Sticky non-closable']);
    assert.equal(await group('clock').getByRole('button').count(), 0);
    await command('clearClock');
    await page.clock.runFor(100);
    await count('clock', 0);
    await command('dismissTimed');
    await count('clock', 1);
    await group('clock').getByRole('button').click();
    await page.clock.runFor(1400);
    await count('clock', 0);
    assert.equal((await events()).filter((e) => e.type === 'remove' && e.summary === 'Dismiss before timeout').length, 1);
    return { details, frames, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'messages-queue-matrix',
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
