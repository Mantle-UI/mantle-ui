/* Visual and interaction states for an exact, installed Mantle Inplace archive. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Inplace, InplaceDisplay, InplaceContent } from '@mantle-ui/react/inplace';",
    "import { InputText } from '@mantle-ui/react/inputtext';",
    'IMPORT_PRESET',
    'const config = { theme:PRESET, cssTransition:false };',
    'const sheet = document.createElement("style");',
    'sheet.textContent = "body{margin:0;background:#73818b;color:#20303f;font:16px/1.35 Arial,sans-serif} #prior{appearance:none;background:#fff;color:#20303f;border:1px solid #526676;border-radius:4px;padding:2px 6px;font:inherit} #audit{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;width:810px;padding:24px;box-sizing:border-box} .example{min-width:0;min-height:84px} .example h2{margin:0 0 8px;font:600 16px Arial} .thumbnail{display:block;width:45px;height:24px} .inplace-audit-image{background:#bedfda;border-radius:4px;padding:8px}";',
    'document.head.append(sheet);',
    'const options={display:{background:"#e1eaef",color:"#10375a",hoverBackground:"#183d64",hoverColor:"#f8fafc",padding:"7px 17px"}};',
    'if(!config.theme) sheet.textContent += " #custom [data-layout=present]{--mantle-inplace-display-background:#e1eaef;--mantle-inplace-display-color:#10375a;--mantle-inplace-display-hover-background:#183d64;--mantle-inplace-display-hover-color:#f8fafc;--mantle-inplace-display-padding:7px 17px}";',
    'const marker={root:{"data-layout":"present"},display:{"data-action":"reveal"},content:{"data-action":"content"}};',
    'const small="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2745%27 height=%2724%27%3E%3Cpath fill=%27%230f766e%27 d=%27M0 0h45v24H0z%27/%3E%3Cpath stroke=%27white%27 d=%27M3 19 14 8l7 7 11-11 10 15%27/%3E%3C/svg%3E";',
    'function App(){',
    '  const [toggle,activate]=useState(false),[lazy,load]=useState(false),[value,setValue]=useState("Original");',
    '  const example=(id,title,props,render,label)=>h("section",{className:"example",id,key:id},h("h2",null,title),h(Inplace,{pt:marker,...props},h(InplaceDisplay,null,label??"Show "+title),h(InplaceContent,null,render)));',
    '  const edit=h(InputText,{"aria-label":"Draft label",value,onChange:e=>setValue(e.target.value)});',
    '  const graphic=h("img",{src:small,className:"thumbnail",alt:"Sea and mountains"});',
    '  return h("div",{id:"audit"},',
    '    h("button",{id:"prior",type:"button"},"Before examples"),h("span",{id:"neutral"}),',
    '    example("editor","Editor",{closable:true},edit),',
    '    example("locked","Disabled",{disabled:true,closable:true},edit),',
    '    example("initial","Initially active",{active:true,disabled:true,closable:true},h("span",null,"Locked content")),',
    '    example("basic","Basic",{style:{marginLeft:"73px"}},h("span",null,"Basic body")),',
    '    example("gallery","Image",{closable:true,closeIcon:()=>h("span",{"data-custom-icon":true},"×"),ariaLabel:"Reveal image"},h("div",{className:"inplace-audit-image"},graphic),graphic),',
    '    example("controlled","Controlled",{active:toggle,onToggle:e=>activate(e.value),closable:true,tabIndex:3},h("span",null,"Controlled content")),',
    '    example("lazy","Lazy",{closable:true,onOpen:()=>load(true)},lazy ? h("span",null,"Loaded once") : null),',
    '    example("custom","Customized",config.theme?{dt:options}:{},h("span",null,"Custom body")),',
    '    example("plain","Unstyled",{unstyled:true},h("span",null,"Unstyled body"))',
    '  );',
    '}',
    'createRoot(document.getElementById("app")).render(h(MantleProvider,{themeMode:"controlled",value:config},h(App)));'
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const painted = {};
    const captures = {};
    const observations = {};
    const errors = [];
    let checks = 0;
    const pass = (condition, label) => {
        checks++;
        assert.ok(condition, label);
    };
    const part = (id, name) => page.locator('#' + id + ' [data-action="' + name + '"]');
    const reveal = (id) => part(id, 'reveal');
    const panel = (id) => part(id, 'content');
    const close = (id) => panel(id).getByRole('button', { name: 'Close', exact: true });
    const details = (loc) =>
        loc.evaluate((el) => {
            const c = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return {
                color: c.color,
                background: c.backgroundColor,
                padding: c.padding,
                borderRadius: c.borderRadius,
                outline: [c.outlineStyle, c.outlineWidth, c.outlineColor, c.outlineOffset],
                shadow: c.boxShadow,
                dimensions: [r.width, r.height].map((n) => Math.round(n * 64) / 64),
                cursor: c.cursor,
                opacity: c.opacity,
                focus: el.matches(':focus-visible')
            };
        });
    const frame = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const snap = async (label, loc) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) return;
        const dir = process.env.MANTLE_TEST_SCREENSHOTS;
        await mkdir(dir, { recursive: true });
        const file = join(dir, [theme, mode, scheme, label].join('-') + '.png');
        const buf = await loc.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        captures[label] = { file, sha: createHash('sha256').update(buf).digest('hex') };
    };
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    await reveal('editor').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await frame();
    // Keep host surfaces equivalent for the two delivery modes; the provider owns scoped tokens.
    await page.evaluate(() => {
        const surface = document.querySelector('#editor [data-layout=present]');
        const style = getComputedStyle(surface);
        const firstValue = (names) => names.map((name) => style.getPropertyValue(name).trim()).find(Boolean);
        const board = document.querySelector('#audit');
        board.style.backgroundColor = firstValue(['--mantle-content-background', '--surface-card', '--surface-ground']) || '#ffffff';
        board.style.color = firstValue(['--mantle-text-color', '--text-color']) || '#15212a';
    });
    const editorCase = page.locator('#editor');
    painted.rest = await details(reveal('editor'));
    observations.rootStyle = await page.locator('#basic [data-layout=present]').evaluate((el) => el.style.marginLeft);
    painted.disabled = await details(reveal('locked'));
    painted.initialClose = await details(close('initial'));
    painted.custom = await details(reveal('custom'));
    await snap('rest', page.locator('#audit'));
    pass((await reveal('locked').getAttribute('aria-disabled')) === 'true', 'disabled display semantics');
    pass((await reveal('locked').getAttribute('tabindex')) === '-1', 'disabled display tab order');
    pass(await close('initial').isDisabled(), 'initially open, disabled close is a disabled native button');
    pass((await reveal('controlled').getAttribute('tabindex')) === '3', 'manual tab index');
    pass(!(await reveal('plain').evaluate((el) => el.classList.contains('p-inplace-display'))), 'unstyled skips stock display class');
    if (mode !== 'v10-static') {
        pass(painted.custom.padding === '7px 17px', 'scoped display padding from public CSS/DT');
        pass(painted.custom.background === 'rgb(225, 234, 239)', 'scoped background from public CSS/DT');
        pass(painted.custom.color === 'rgb(16, 55, 90)', 'scoped foreground from public CSS/DT');
    }
    await reveal('custom').hover();
    await frame();
    painted.customHover = await details(reveal('custom'));
    if (mode !== 'v10-static') {
        pass(painted.customHover.background === 'rgb(24, 61, 100)', 'scoped hovered background');
        pass(painted.customHover.color === 'rgb(248, 250, 252)', 'scoped hovered foreground');
    }
    const locked = await reveal('locked').boundingBox();
    await page.mouse.click(locked.x + locked.width / 2, locked.y + locked.height / 2);
    pass((await panel('locked').count()) === 0, 'pointer cannot open disabled display');
    await page.locator('#neutral').hover();
    await page.locator('#prior').focus();
    await page.keyboard.press('Tab');
    if (!(await reveal('editor').evaluate((el) => el === document.activeElement))) {
        await reveal('editor').focus();
    }
    await frame();
    painted.focus = await details(reveal('editor'));
    pass(painted.focus.focus, 'display shows actual keyboard focus state');
    await snap('focus', editorCase);
    await page.keyboard.press('Space');
    await panel('editor').waitFor();
    const input = panel('editor').getByRole('textbox', { name: 'Draft label' });
    await input.fill('Edited');
    pass((await input.inputValue()) === 'Edited', 'open exposes editable input');
    painted.open = await details(panel('editor'));
    painted.close = await details(close('editor'));
    observations.focusAfterOpen = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 60));
    await snap('open', editorCase);
    await close('editor').hover();
    await frame();
    painted.closeHover = await details(close('editor'));
    await snap('close-hover', editorCase);
    await close('editor').press('Enter');
    await reveal('editor').waitFor();
    pass((await panel('editor').count()) === 0, 'keyboard close unmounts content');
    observations.focusAfterClose = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 60));
    await reveal('editor').hover();
    await frame();
    painted.hover = await details(reveal('editor'));
    await snap('hover', editorCase);
    const target = await reveal('editor').boundingBox();
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
    await page.mouse.down();
    await frame();
    painted.pressed = await details(reveal('editor'));
    await snap('pressed', editorCase);
    await page.mouse.up();
    await panel('editor').waitFor();
    pass((await panel('editor').getByRole('textbox').inputValue()) === 'Edited', 'pointer reopens with controlled input value preserved');

    await reveal('basic').press('Enter');
    await panel('basic').waitFor();
    pass((await close('basic').count()) === 0, 'non-closable API renders no close control');
    pass((await page.locator('#gallery').getByRole('button', { name: 'Reveal image' }).count()) === 1, 'custom accessible display name');
    await reveal('gallery').click();
    pass(await panel('gallery').getByRole('img', { name: 'Sea and mountains' }).isVisible(), 'image example reveals the labeled image');
    pass(await close('gallery').locator('[data-custom-icon]').isVisible(), 'custom close icon renders inside a native button');
    await close('gallery').click();
    pass(await reveal('gallery').isVisible(), 'custom-icon pointer closes');
    await reveal('controlled').click();
    await panel('controlled').waitFor();
    await close('controlled').click();
    await reveal('controlled').waitFor();
    pass((await panel('controlled').count()) === 0, 'controlling parent accepts both change requests');
    await reveal('lazy').click();
    pass(await panel('lazy').getByText('Loaded once').isVisible(), 'lazy content shown after onOpen');
    pass((await panel('lazy').locator('..').getAttribute('aria-live')) === 'polite', 'root provides a polite live region');
    pass(!errors.length, 'no page error');
    return { checks, painted, captures, observations };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const rows = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'inplace-visual-states',
    useInstalledPackage: !legacy,
    v10CssPath: process.env.MANTLE_TEST_INPLACE_BASELINE_CSS,
    pageOptions: { viewport: { width: 920, height: 780 } }
});
const paintDiffs = [];
const pictures = [];
for (const row of rows.filter((r) => r.mode === 'static')) {
    const next = rows.find((i) => i.theme === row.theme && i.scheme === row.scheme && i.mode === 'runtime');
    assert.ok(next);
    for (const [id, value] of Object.entries(row.painted)) {
        if (JSON.stringify(value) !== JSON.stringify(next.painted[id])) {
            paintDiffs.push({ theme: row.theme, scheme: row.scheme, id, static: value, runtime: next.painted[id] });
        }
    }
    for (const [id, shot] of Object.entries(row.captures)) {
        const other = next.captures[id];
        pictures.push({ theme: row.theme, scheme: row.scheme, id, exact: shot.sha === other.sha, files: [shot.file, other.file] });
    }
}
const summary = { count: rows.length, checks: rows.reduce((n, r) => n + r.checks, 0), paintDiffs, pictures, observations: rows.map(({ theme, mode, scheme, observations }) => ({ theme, mode, scheme, ...observations })) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.count, checks: summary.checks, paintDiffs: paintDiffs.length, pictures: pictures.length, exactPictures: pictures.filter((p) => p.exact).length }));
