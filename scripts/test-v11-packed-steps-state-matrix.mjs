/* Installed package interactions and visual states for the Steps component. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    'import {createElement as h,cloneElement,useState} from "react";',
    'import {createRoot} from "react-dom/client";',
    'import {MantleProvider} from "@mantle-ui/react/api";',
    'import {Steps} from "@mantle-ui/react/steps";',
    'IMPORT_PRESET',
    'const config={theme:PRESET,cssTransition:false};',
    'const audit={select:[],commands:[],handles:{}};',
    'window.stepsAudit=audit;',
    'const css=document.createElement("style");',
    'css.textContent="body{margin:0;background:#80909a;color:#243148;font:16px/1.35 Arial,sans-serif} #board{padding:18px;width:810px;box-sizing:border-box} .example{padding:12px;margin:6px 0;min-height:84px} .example h2{margin:0 0 9px;font:600 16px Arial;line-height:20px} #controls{display:flex;gap:8px} #controls button{appearance:none;padding:3px 8px;background:#fff;border:1px solid #536781;color:#243148;font:inherit} #steps-custom{--mantle-steps-number-size:46px;--mantle-steps-number-active-background:#20518f;--mantle-steps-number-active-color:#fff;--mantle-steps-connector-offset:calc(var(--mantle-steps-number-size) / 2 + 0.25rem)} .app-step{font-weight:bold} .app-step a{color:inherit}";',
    'document.head.append(css);',
    'const entries=(id)=>[',
    '    {label:"Personal",id:id+"-personal",command:e=>audit.commands.push([id,e.index,e.originalEvent.type])},',
    '    {label:"Billing",id:id+"-billing",disabled:true,command:e=>audit.commands.push([id,e.index,e.originalEvent.type])},',
    '    {label:"Confirm",id:id+"-confirm",command:e=>audit.commands.push([id,e.index,e.originalEvent.type]),icon:()=>h("span",{"data-badge":true,"aria-hidden":true},"✓"),template:(item,options)=>cloneElement(options.element,{"data-template":true},...options.element.props.children)},',
    '    {label:"Secret step",visible:false},',
    '    {label:"Finish",id:id+"-finish",url:"#end-local",command:e=>audit.commands.push([id,e.index,e.originalEvent.type])}',
    '];',
    'const model=Object.fromEntries(["main","readonly","rtl","custom","unstyled"].map(id=>[id,entries(id)]));',
    'const rootPT={root:{"data-steps":"root"},menu:{"data-steps":"list"},steps:{action:{"data-steps":"action"},label:{"data-steps":"label"},step:{"data-steps":"number"}}};',
    'function App(){',
    '    const [active,setActive]=useState(2);',
    '    const show=(id,title,props)=>h("section",{className:"example",id:"case-"+id,dir:id==="rtl"?"rtl":undefined},h("h2",null,title),h(Steps,{...props,id:"steps-"+id,model:model[id],"aria-label":title,ref:ref=>audit.handles[id]=ref,pt:rootPT}));',
    '    const onSelect=id=>e=>{audit.select.push([id,e.index,e.originalEvent.type]);if(id==="main"){setActive(e.index);}};',
    '    return h("div",{id:"board"},h("div",{id:"controls"},h("button",{id:"before"},"Before steps"),h("button",{id:"set-two",onClick:()=>setActive(2)},"Set step 3")),',
    '        show("main","Interactive order",{readOnly:false,activeIndex:active,onSelect:onSelect("main")}),',
    '        show("readonly","Linear order",{activeIndex:2,onSelect:onSelect("readonly")}),',
    '        show("rtl","RTL",{activeIndex:0,readOnly:false,onSelect:onSelect("rtl")}),',
    '        show("custom","Customized",{activeIndex:2,dt:config.theme?{number:{size:"46px",activeBackground:"#20518f",activeColor:"#fff"}}:undefined}),',
    '        show("unstyled","Unstyled",{activeIndex:0,unstyled:true,className:"app-step"}),',
    '        h(Steps,{id:"empty","aria-label":"Empty steps",model:[]}),h("span",{id:"end-local"},"End of local fixture"));',
    '}',
    'createRoot(document.getElementById("app")).render(h(MantleProvider,{themeMode:"controlled",value:config},h(App)));'
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const painted = {};
    const captures = {};
    const findings = {};
    const errors = [];
    let checks = 0;
    const pass = (predicate, label) => {
        checks++;
        assert.ok(predicate, label);
    };
    const nav = (id) => page.locator('#steps-' + id);
    const step = (id, label) => nav(id).getByRole('link', { name: new RegExp(label) });
    const mark = (id, label) => step(id, label).locator('..');
    const active = (id, label) => mark(id, label).evaluate((el) => el.classList.contains('p-highlight'));
    const snapshot = async (label, locator = nav('main')) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) {
            return;
        }
        const dir = process.env.MANTLE_TEST_SCREENSHOTS;
        await mkdir(dir, { recursive: true });
        const file = join(dir, [theme, mode, scheme, label].join('-') + '.png');
        const png = await locator.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        captures[label] = { file, sha: createHash('sha256').update(png).digest('hex') };
    };
    const style = (el) =>
        el.evaluate((link) => {
            const pick = (target) => {
                const css = getComputedStyle(target);
                return [
                    css.color,
                    css.backgroundColor,
                    css.borderColor,
                    css.padding,
                    css.outline,
                    css.outlineOffset,
                    css.boxShadow,
                    css.opacity,
                    Math.round(target.getBoundingClientRect().width * 64) / 64,
                    Math.round(target.getBoundingClientRect().height * 64) / 64
                ];
            };
            const list = link.closest('li');
            return {
                action: pick(link),
                item: pick(list),
                number: pick(link.children[0]),
                label: pick(link.lastElementChild),
                paintLine: [getComputedStyle(list, '::before').color, getComputedStyle(list, '::before').borderTopColor],
                focus: link.matches(':focus-visible')
            };
        });
    const pause = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const expectFocus = (loc) => loc.evaluate((el) => el === document.activeElement);
    const events = () => page.evaluate(() => ({ select: window.stepsAudit.select, commands: window.stepsAudit.commands }));
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    await nav('main').getByRole('list').waitFor();
    await page.evaluate(async () => {
        const main = document.querySelector('#steps-main');
        const css = getComputedStyle(main);
        const board = document.querySelector('#board');
        board.style.backgroundColor = css.getPropertyValue('--mantle-content-background').trim() || css.getPropertyValue('--surface-card').trim() || '#fff';
        board.style.color = css.getPropertyValue('--mantle-text-color').trim() || css.getPropertyValue('--text-color').trim() || '#243148';
        await document.fonts.ready;
    });
    await pause();
    const first = 'Personal',
        disabled = 'Billing',
        current = 'Confirm',
        finish = 'Finish';
    for (const label of [first, disabled, current, finish]) painted['rest ' + label] = await style(step('main', label));
    painted.custom = await style(step('custom', current));
    painted.readOnly = await style(step('readonly', first));
    pass((await nav('main').getByRole('link').count()) === 4 && (await nav('main').getByText('Secret step').count()) === 0, 'hidden model row is not presented');
    pass(await active('main', current), 'controlled initial state selects the requested visible step');
    pass((await page.getByRole('navigation', { name: 'Interactive order' }).count()) === 1 && (await nav('main').getAttribute('aria-label')) === 'Interactive order', 'nav accepts accessible label');
    pass((await page.locator('#empty ol').count()) === 1 && (await page.locator('#empty li').count()) === 0, 'empty model mounts without fake steps');
    pass(await page.evaluate(() => window.stepsAudit.handles.main.getElement() === document.querySelector('#steps-main')), 'imperative root reference');
    pass((await step('main', current).getAttribute('data-template')) === 'true' && (await step('main', current).locator('[data-badge]').count()) === 1, 'custom template and icon survive');
    pass(!(await nav('unstyled').evaluate((el) => el.classList.contains('p-steps'))) && (await nav('unstyled').evaluate((el) => el.classList.contains('app-step'))), 'unstyled mode honors application class');
    if (mode !== 'v10-static') {
        pass(painted.custom.number[1] === 'rgb(32, 81, 143)' && painted.custom.number[8] === 46, 'CSS/DT custom number color and size');
        const center = await mark('custom', current).evaluate((li) => {
            const connector = Number.parseFloat(getComputedStyle(li, '::before').top);
            const base = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
            return { connector, expected: li.querySelector('.p-steps-number').getBoundingClientRect().height / 2 + base / 4 };
        });
        pass(Math.abs(center.connector - center.expected) < 0.02, 'authored CSS dependent connector or DT dependency aligns with the resized number');
    }
    findings.ariaCurrent = (await mark('main', current).getAttribute('aria-current')) ?? (await step('main', current).getAttribute('aria-current'));
    findings.ariaDisabled = (await mark('main', disabled).getAttribute('aria-disabled')) ?? (await step('main', disabled).getAttribute('aria-disabled'));
    await snapshot('rest', page.locator('#board'));
    await step('main', first).hover();
    await pause();
    painted.hover = await style(step('main', first));
    await snapshot('hover');
    const bound = await step('main', first).boundingBox();
    await page.mouse.move(bound.x + bound.width / 2, bound.y + bound.height / 2);
    await page.mouse.down();
    await pause();
    painted.press = await style(step('main', first));
    await snapshot('pressed');
    await page.mouse.up();
    pass(await active('main', first), 'real pointer click activates permitted step');
    pass(
        (await events()).commands.some((event) => event[0] === 'main' && event[1] === 0),
        'model command receives step and pointer event'
    );
    await page.locator('#set-two').click();
    pass(await active('main', current), 'external controlled active index updates selection');
    await page.locator('#set-two').focus();
    await page.keyboard.press('Tab');
    await pause();
    findings.tabEntersActive = await expectFocus(step('main', current));
    await step('main', first).press('Home');
    await pause();
    pass(await expectFocus(step('main', first)), 'Home reaches first model link');
    await page.keyboard.press('ArrowRight');
    await pause();
    findings.arrowStopsOnDisabled = await expectFocus(step('main', disabled));
    const initialSelect = (await events()).select.length;
    await step('main', disabled).press('Enter');
    pass((await events()).select.length === initialSelect && (await active('main', current)), 'disabled keyboard action cannot select or invoke');
    await step('main', current).press('Space');
    pass(
        (await events()).commands.some((event) => event[0] === 'main' && event[1] === 2 && event[2] === 'keydown'),
        'Space invokes custom active step action'
    );
    await step('main', current).press('End');
    await pause();
    pass(await expectFocus(step('main', finish)), 'End reaches last visible step');
    painted.focus = await style(step('main', finish));
    await snapshot('focus');
    await page.keyboard.press('Enter');
    pass(await active('main', finish), 'keyboard Enter activates last step');
    findings.keyboardUrlNavigates = new URL(page.url()).hash === '#end-local';
    await step('main', finish).click();
    pass(new URL(page.url()).hash === '#end-local', 'pointer click navigates to its author-supplied same-document URL');
    const readCount = (await events()).select.length;
    await step('readonly', current).scrollIntoViewIfNeeded();
    const ro = await step('readonly', current).boundingBox();
    await page.mouse.click(ro.x + ro.width / 2, ro.y + ro.height / 2);
    pass((await events()).select.length === readCount && (await active('readonly', current)), 'read-only suppresses selection callbacks even on the current step');
    await step('rtl', first).focus();
    await page.keyboard.press('ArrowLeft');
    await pause();
    findings.rtlLeftTowardsNext = await expectFocus(step('rtl', disabled));
    await snapshot('rtl', nav('rtl'));
    pass(!errors.length, 'no browser errors ' + errors.join('; '));
    return { checks, painted, captures, findings };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const rows = await runPackedAuraBrowser({ fixture, verify, name: 'steps-state-matrix', useInstalledPackage: !legacy, v10CssPath: process.env.MANTLE_TEST_STEPS_BASELINE_CSS, pageOptions: { viewport: { width: 920, height: 860 } } });
const different = [];
const pictures = [];
for (const row of rows.filter((r) => r.mode === 'static')) {
    const next = rows.find((i) => i.theme === row.theme && i.scheme === row.scheme && i.mode === 'runtime');
    assert.ok(next);
    for (const [id, value] of Object.entries(row.painted)) {
        if (JSON.stringify(value) !== JSON.stringify(next.painted[id])) different.push({ theme: row.theme, scheme: row.scheme, id, static: value, runtime: next.painted[id] });
    }
    for (const [id, shot] of Object.entries(row.captures)) {
        const other = next.captures[id];
        pictures.push({ theme: row.theme, scheme: row.scheme, id, exact: shot.sha === other.sha, files: [shot.file, other.file] });
    }
}
const summary = { count: rows.length, checks: rows.reduce((n, r) => n + r.checks, 0), different, pictures, findings: rows.map(({ theme, mode, scheme, findings }) => ({ theme, mode, scheme, ...findings })) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.count, checks: summary.checks, paintDiffs: different.length, pairs: pictures.length, exact: pictures.filter((p) => p.exact).length }));
