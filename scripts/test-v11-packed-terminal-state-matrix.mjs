import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const legacyPreset = process.env.MANTLE_TEST_LEGACY_THEME;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useEffect, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Terminal } from '@mantle-ui/react/terminal';",
    "import { TerminalService } from '@mantle-ui/react/terminalservice';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const options={theme:PRESET,cssTransition:false,ripple:false};
const themeOverride={root:{background:'#d9eff6'},prompt:{color:'#192c68'}};
const css=document.createElement('style');
css.textContent=':root, body { color-scheme: only light; } body{margin:0;padding:16px;font:16px/1.5 system-ui;background:var(--audit-bg);color:var(--audit-fg)} #audit{width:500px;max-width:100%} #capture{padding:10px} .control {display:inline-flex;font:inherit;margin-inline-end:6px;border:1px solid #72819c;background:#e4ebf9;color:#152541;padding:2px 6px;border-radius:4px} #primary{width:100%;box-sizing:border-box} .unstyled-probe{border:1px dashed #7b8ea3;padding:8px}';
document.head.append(css);
function App(){
 const ref=useRef(null);
 const delayed=useRef(null);
 const [variant,setVariant]=useState('main');
 const [generation,setGeneration]=useState(0);
 const [commands,setCommands]=useState([]);
 useEffect(()=>{
  const handle=(command)=>{
   setCommands(previous=>[...previous,command]);
   if(command==='clear'){TerminalService.emit('clear');return;}
   if(command==='date'){TerminalService.emit('response','Today is Sat Dec 05 2026');return;}
   if(command.startsWith('greet ')){TerminalService.emit('response','Hola '+command.slice(6)+'!');return;}
   if(command==='random'){TerminalService.emit('response',42);return;}
   if(command==='zero'){TerminalService.emit('response',0);return;}
   if(command==='pending'){delayed.current=command;return;}
   if(command.startsWith('line ')){TerminalService.emit('response','Accepted '+command);return;}
   if(command==='literal'){TerminalService.emit('response','<b>safe & literal</b>');return;}
   TerminalService.emit('response','Unknown command: '+command);
  };
  TerminalService.on('command',handle);
  return ()=>TerminalService.off('command',handle);
 },[]);
 const switchTo=(next)=>{setVariant(next);setGeneration(previous=>previous+1);};
 const pt={
  root:{'data-audit-pt':'root'},welcomeMessage:{'data-audit-pt':'welcome'},content:{'data-audit-pt':'content'},
  commands:{'data-audit-pt':'row'},prompt:{'data-audit-pt':'prompt'},command:{'data-audit-pt':'command'},
  response:{'data-audit-pt':'response'},container:{'data-audit-pt':'container'},
  commandText:({state})=>({'data-audit-pt':'input','data-draft':state.commandText,'data-history':String(state.commands.length),'aria-label':variant==='override'?undefined:'Command line','aria-labelledby':variant==='override'?'custom-title':undefined,placeholder:'Type a command'})
 };
 const regular=variant!=='unstyled';
 const override=variant==='override';
 return h('main',{id:'audit','data-react-version':version},
  h('button',{id:'before',className:'control'},'Before terminal'),
  h('section',{id:'capture',dir:variant==='rtl'?'rtl':'ltr',style:{width:variant==='rtl'?'220px':undefined}},
   h(Terminal,{id:'primary',key:generation,ref,welcomeMessage:variant==='unstyled'?null:'Welcome to Mantle',prompt:variant==='unstyled'?null:variant==='rtl'?'مرحبا $':'mantle $',pt,unstyled:!regular,
    className:regular?undefined:'unstyled-probe',style:override&&!options.theme?{'--mantle-terminal-root-background':'#d9eff6','--mantle-terminal-prompt-color':'#192c68'}:undefined,dt:override&&options.theme?themeOverride:undefined,
    'data-use':'terminal'}),
   override?h('span',{id:'custom-title'},'Named command line'):null,
   h('div',{id:'external-control',className:'control','aria-hidden':'true'},'External style probe')),
  h('button',{id:'after',className:'control'},'After terminal'),
  h('div',null,
   h('button',{id:'focus',className:'control',onClick:()=>ref.current.focus()},'Focus via ref'),
   h('button',{id:'inspect',className:'control',onClick:()=>document.querySelector('#ref-result').textContent=ref.current.getElement().id},'Check ref'),
   h('button',{id:'release',className:'control',onClick:()=>{if(delayed.current){TerminalService.emit('response','Delayed response');delayed.current=null;}}},'Release response'),
   h('button',{id:'external-clear',className:'control',onClick:()=>TerminalService.emit('clear')},'Clear from service'),
   h('button',{id:'rtl',className:'control',onClick:()=>switchTo('rtl')},'Narrow RTL'),
   h('button',{id:'unstyled',className:'control',onClick:()=>switchTo('unstyled')},'Unstyled'),
   h('button',{id:'override',className:'control',onClick:()=>switchTo('override')},'Token override'),
   h('button',{id:'remount',className:'control',onClick:()=>switchTo('main')},'Remount')),
  h('output',{id:'ref-result'}),h('output',{id:'events',hidden:true},JSON.stringify(commands)));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:options},h(App)));
`
].join('\n');

async function elementPaint(root) {
    return await root.evaluate((el) => {
        const node = (slot) => el.querySelector('[data-audit-pt="' + slot + '"]');
        const style = getComputedStyle(el);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        function rgb(color, base) {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = base;
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
        }
        const body = getComputedStyle(document.body).backgroundColor;
        const bg = rgb(style.backgroundColor, body);
        const lum = (values) =>
            values
                .map((x) => x / 255)
                .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
                .reduce((total, x, i) => total + x * [0.2126, 0.7152, 0.0722][i], 0);
        const colors = {};
        const ratios = {};
        for (const slot of ['welcome', 'prompt', 'command', 'response', 'input']) {
            if (node(slot)) {
                const child = getComputedStyle(node(slot));
                colors[slot] = child.color;
                const fg = lum(rgb(child.color, 'rgb(' + bg.join(',') + ')'));
                const surface = lum(bg);
                ratios[slot] = Number(((Math.max(fg, surface) + 0.05) / (Math.min(fg, surface) + 0.05)).toFixed(3));
            }
        }
        const w = el.getBoundingClientRect();
        const i = node('input').getBoundingClientRect();
        const p = node('container').querySelector('[data-audit-pt=prompt]').getBoundingClientRect();
        return {
            background: style.backgroundColor,
            border: style.borderColor,
            borderStyle: style.borderStyle,
            shadow: style.boxShadow,
            fontFamily: style.fontFamily,
            fontSize: style.fontSize,
            direction: style.direction,
            padding: style.padding,
            rootWidth: w.width,
            inputWidth: i.width,
            inputLeft: i.left - w.left,
            inputRight: w.right - i.right,
            promptLeft: p.left - w.left,
            promptRight: w.right - p.right,
            ratios,
            colors,
            clientWidth: el.clientWidth,
            scrollWidth: el.scrollWidth,
            clientHeight: el.clientHeight,
            scrollHeight: el.scrollHeight,
            scrollTop: el.scrollTop
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    const root = page.locator('#primary');
    const slot = (key) => root.locator('[data-audit-pt="' + key + '"]');
    const input = page.getByRole('textbox', { name: 'Command line', exact: true });
    const findings = [];
    const frames = {};
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);

    await root.evaluate((el) => {
        const style = getComputedStyle(el);
        document.documentElement.style.setProperty('--audit-bg', style.getPropertyValue('--mantle-surface-ground').trim() || style.getPropertyValue('--surface-ground').trim() || '#fff');
        document.documentElement.style.setProperty('--audit-fg', style.getPropertyValue('--mantle-text-color').trim() || style.getPropertyValue('--text-color').trim() || '#111');
    });
    async function capture(state) {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const bytes = await page.locator('#capture').screenshot({ path: join(directory, file), animations: 'disabled', scale: 'css' });
        frames[state] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    const events = async () => JSON.parse(await page.locator('#events').textContent());
    async function type(text, key = 'Enter') {
        await input.press('Control+A');
        if (text) {
            await input.pressSequentially(text);
        }
        await input.press(key);
        assert.equal(await input.inputValue(), '');
    }
    assert.equal(await root.getAttribute('data-audit-pt'), 'root');
    assert.equal(await root.getAttribute('data-use'), 'terminal');
    assert.equal(await slot('welcome').textContent(), 'Welcome to Mantle');
    assert.equal((await slot('prompt').textContent()).trim(), 'mantle $');
    assert.equal(await slot('content').textContent(), '');
    assert.equal(await slot('container').count(), 1);
    assert.equal(await input.getAttribute('autocomplete'), 'off');
    const rest = await elementPaint(root);
    assert.ok(rest.inputWidth > 200 && rest.rootWidth >= rest.scrollWidth - 1);
    await capture('initial-rest');
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await input.evaluate((el) => el === document.activeElement && el.matches(':focus-visible')));
    const focus = await elementPaint(root);
    await capture('keyboard-focus');
    if (JSON.stringify([rest.border, rest.shadow]) === JSON.stringify([focus.border, focus.shadow])) {
        findings.push({ kind: 'keyboard-focus-no-root-paint', rest: rest.border, focus: focus.border });
    }
    await page.keyboard.press('Enter');
    assert.deepEqual(await events(), []);
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#after').evaluate((el) => el === document.activeElement));
    await slot('welcome').click();
    assert.ok(await input.evaluate((el) => el === document.activeElement));

    await input.pressSequentially('greet Mantle');
    assert.equal(await input.inputValue(), 'greet Mantle');
    assert.equal(await input.getAttribute('data-draft'), 'greet Mantle');
    await capture('typed-before-enter');
    await input.press('Enter');
    await slot('response').getByText('Hola Mantle!', { exact: true }).waitFor();
    assert.equal(await input.inputValue(), '');
    assert.equal(await input.getAttribute('data-history'), '1');
    assert.equal(await slot('command').textContent(), 'greet Mantle');
    assert.equal(await slot('response').getAttribute('aria-live'), 'polite');
    if (!(await slot('content').getAttribute('aria-live'))) {
        findings.push({ kind: 'docs-live-region-on-transcript-mismatch', actual: 'individual response elements' });
    }
    await type('date', 'NumpadEnter');
    await type('random');
    await type('unknown');
    await type('zero');
    await type('literal');
    await root.getByText('<b>safe & literal</b>', { exact: true }).waitFor();
    assert.deepEqual(await slot('response').allTextContents(), ['Hola Mantle!', 'Today is Sat Dec 05 2026', '42', 'Unknown command: unknown', '0', '<b>safe & literal</b>']);
    assert.equal(await slot('response').last().locator('b').count(), 0);
    assert.equal(await slot('row').count(), 6);
    assert.equal(await slot('prompt').count(), 7);
    assert.deepEqual(await events(), ['greet Mantle', 'date', 'random', 'unknown', 'zero', 'literal']);

    await type('pending');
    await slot('command').getByText('pending', { exact: true }).waitFor();
    assert.equal(await slot('response').last().textContent(), '');
    await capture('awaiting-response');
    await page.locator('#release').click();
    await slot('response').last().getByText('Delayed response', { exact: true }).waitFor();
    await page.locator('#focus').click();
    await input.press('ArrowUp');
    assert.equal(await input.inputValue(), 'pending');
    await input.press('ArrowUp');
    assert.equal(await input.inputValue(), 'literal');
    await capture('history-filled');
    await page.locator('#inspect').click();
    assert.equal(await page.locator('#ref-result').textContent(), 'primary');

    for (let index = 1; index <= 8; index += 1) {
        await type('line ' + index);
        await root.getByText('Accepted line ' + index, { exact: true }).waitFor();
    }
    await root.getByText('Accepted line 8', { exact: true }).waitFor();
    const populated = await elementPaint(root);
    assert.ok(populated.scrollHeight > populated.clientHeight);
    assert.ok(Math.abs(populated.scrollTop - (populated.scrollHeight - populated.clientHeight)) < 3);
    assert.ok(await input.evaluate((el) => el.getBoundingClientRect().bottom <= el.closest('#primary').getBoundingClientRect().bottom + 1));
    for (const [part, contrast] of Object.entries(populated.ratios)) {
        if (contrast < 4.5) {
            findings.push({ kind: 'command-text-contrast', part, contrast, background: populated.background, color: populated.colors[part] });
        }
    }
    await capture('scroll-transcript');

    await type('clear');
    await slot('row').first().waitFor({ state: 'detached' });
    assert.equal(await slot('row').count(), 0);
    assert.equal(await slot('welcome').textContent(), 'Welcome to Mantle');
    await input.press('ArrowUp');
    assert.equal(await input.inputValue(), '');
    assert.equal((await elementPaint(root)).scrollTop, 0);
    await capture('cleared');
    await type('line 9');
    await page.locator('#external-clear').click();
    await slot('row').first().waitFor({ state: 'detached' });
    assert.equal(await slot('row').count(), 0);

    await page.locator('#rtl').click();
    assert.equal((await slot('prompt').textContent()).trim(), 'مرحبا $');
    await type('greet RTL');
    await root.getByText('Hola RTL!', { exact: true }).waitFor();
    assert.equal(await slot('response').textContent(), 'Hola RTL!');
    const narrow = await elementPaint(root);
    assert.equal(narrow.direction, 'rtl');
    assert.ok(narrow.inputLeft < narrow.promptLeft);
    if (narrow.scrollWidth > narrow.clientWidth + 1 || narrow.inputLeft < 0 || narrow.inputRight < 0) {
        findings.push({ kind: 'narrow-terminal-input-horizontal-overflow', clientWidth: narrow.clientWidth, scrollWidth: narrow.scrollWidth, inputLeft: narrow.inputLeft, inputRight: narrow.inputRight });
    }
    await capture('narrow-rtl');

    await page.locator('#unstyled').click();
    assert.equal(await slot('welcome').count(), 0);
    assert.equal(await slot('prompt').textContent(), '\u00a0');
    assert.equal(await root.evaluate((el) => el.classList.contains('p-terminal')), false);
    assert.equal(await slot('input').evaluate((el) => el.classList.contains('p-terminal-input')), false);
    await type('greet unstyled');
    await root.getByText('Hola unstyled!', { exact: true }).waitFor();
    assert.equal(await slot('response').textContent(), 'Hola unstyled!');
    await capture('unstyled');

    if (!legacy) {
        await page.locator('#override').click();
        const namedInput = page.getByRole('textbox', { name: 'Named command line' });
        assert.equal(await namedInput.count(), 1);
        assert.equal(await namedInput.getAttribute('aria-labelledby'), 'custom-title');
        const override = await elementPaint(root);
        assert.equal(override.background, 'rgb(217, 239, 246)');
        assert.equal(override.colors.prompt, 'rgb(25, 44, 104)');
        assert.equal(await page.locator('#external-control').evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(228, 235, 249)');
        await capture('scoped-style');
    }
    await page.locator('#remount').click();
    assert.equal(await slot('row').count(), 0);
    const eventCount = (await events()).length;
    await type('greet again');
    await root.getByText('Hola again!', { exact: true }).waitFor();
    assert.equal(await slot('response').textContent(), 'Hola again!');
    assert.equal((await events()).length, eventCount + 1);

    return { findings, frames, details: { rest, focus, populated, narrow } };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'terminal-state-matrix',
    useInstalledPackage: !legacy,
    presetNames: legacy ? [legacyPreset] : undefined,
    v10CssPath: legacy ? 'resources/themes/' + legacyPreset + '/theme.css' : undefined,
    pageOptions: { viewport: { width: 720, height: 550 } }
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
console.log(JSON.stringify({ contexts: report.length, pairs: pairs.length, imageDiffs: pairs.filter((pair) => !pair.identical).length, findings: findings.length }));
if (process.env.MANTLE_TEST_TERMINAL_STRICT === '1') {
    assert.equal(findings.length, 0);
}
