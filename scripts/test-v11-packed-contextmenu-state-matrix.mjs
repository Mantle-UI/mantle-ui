/* Scoped ContextMenu parity, complementing the existing owner/iframe/viewport and cascade fixtures. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, cloneElement, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { ContextMenu } from '@mantle-ui/react/contextmenu';",
    'IMPORT_PRESET',
    'const theme=PRESET, fallback=null;',
    'const old = HISTORICAL_CSS;',
    'const events=window.contextSignals=[];',
    "document.addEventListener('contextmenu',e=>{ const id=e.target.id;setTimeout(()=>events.push(['native',id,e.defaultPrevented,e.isTrusted]));},true);",
    "const filters=(name)=>({onShow:e=>events.push(['show',name,e?.type??null]),onHide:e=>events.push(['hide',name,e?.type??null])});",
    "const mark=(label)=>({label,command:({item})=>events.push(['command',item.label])});",
    "const stock=[{label:'Documents',icon:'pi pi-file',items:[{label:'Archive',items:[mark('Export'),{...mark('Locked export'), disabled:true}]},mark('Rename')]},{...mark('Locked'),disabled:true},{separator:true},{...mark('Hidden'),visible:false},",
    " {...mark('Template'),template:(item,options)=>cloneElement(options.element,{'data-custom-template':'true'},h('em',null,item.label))},mark('Inspect'),{label:'Read more',url:'#contract-destination',target:'_self'}];",
    "const css=document.createElement('style');css.textContent='body{margin:0;font:14px system-ui}.board{width:100%;height:100vh;position:relative;background:var(--mantle-content-background,#fff);color:var(--mantle-text-color,#202024)}.ui{border:1px solid currentColor;border-radius:4px;padding:7px 10px;background:transparent;color:inherit;font:inherit}.trigger{position:absolute;}#open{left:58px;top:82px}#open-b{left:335px;top:72px}#edge{right:4px;bottom:4px}#bare{right:40px;top:16px}#outside{left:6px;bottom:5px}#switch-on{left:6px;top:12px}#append-owner{position:static}#plain{left:100px;bottom:50px}#context-title{position:absolute;top:18px;left:260px}#contract-destination{position:absolute;top:70px;right:60px}';document.head.append(css);",
    'function App(){',
    'const handle=useRef(null), bare=useRef(null), phone=useRef(null);const [allowGlobal,goGlobal]=useState(false), [author,setAuthor]=useState(false);',
    'window.handles={handle,bare};',
    "const add=(id,label,show)=>h('button',{id,type:'button',className:'ui trigger','aria-haspopup':'menu',onContextMenu:show},h('span',{id:id+'-icon'},label));",
    "const menuProps={model:stock,ariaLabelledBy:'context-title',ariaLabel:'Context actions',autoZIndex:false};",
    "const presetValue=theme&&!old&&author?{root:{background:'#dceee5',color:'#173628',borderRadius:'11px'}}:undefined;",
    "const ownerStyle=!theme&&!old&&author?{'--mantle-contextmenu-root-background':'#dceee5','--mantle-contextmenu-root-color':'#173628','--mantle-contextmenu-root-border-radius':'11px'}:{};",
    "return h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false}},h('main',{id:'board',className:'board'},",
    "h('span',{id:'context-title'},'Context actions'),h('span',{id:'contract-destination'},'Link destination'),",
    " h('button',{id:'switch-on',type:'button',className:'ui trigger',onClick:()=>goGlobal(!allowGlobal)},'Toggle document menu'),",
    " add('open','First target',e=>handle.current.show(e)),add('open-b','Second target',e=>handle.current.show(e)),add('edge','Edge target',e=>handle.current.show(e)),add('bare','Document target'),add('plain','Unstyled target',e=>bare.current.show(e)),",
    " h('button',{id:'phone',type:'button',className:'ui trigger',style:{left:'10px',top:'148px'},onContextMenu:e=>phone.current.show(e)},'Responsive target'),",
    " h('button',{id:'outside',type:'button',className:'ui trigger'},'Outside'), h('button',{id:'author-switch',type:'button',className:'ui trigger',style:{right:'176px',top:'16px'},onClick:()=>setAuthor(!author)},'Toggle author theme'),",
    " h('div',{id:'append-owner'},h(ContextMenu,{...menuProps,...filters('scoped'),id:'scoped-menu',ref:handle,appendTo:()=>document.querySelector('#append-owner'),style:ownerStyle,dt:presetValue,pt:{root:{'data-audit-surface':'true'},menu:{'data-audit-list':'true'},menuitem:{'data-audit-item':'true'},action:{'data-audit-action':'true'},submenuIcon:{'data-audit-chevron':'true'},separator:{'data-audit-separator':'true'}}})),",
    " h(ContextMenu,{id:'unstyled-menu',ref:bare,unstyled:true,ariaLabel:'Unstyled',model:[mark('Unstyled action')],pt:{root:{'data-unstyled-owner':'true'}}}),",
    " h(ContextMenu,{id:'phone-menu',ref:phone,ariaLabel:'Responsive',model:[stock[0],...Array.from({length:14},(_,i)=>mark('Option '+(i+1)))],breakpoint:'500px',scrollHeight:'115px'}),",
    " h(ContextMenu,{id:'document-menu',global:allowGlobal,ariaLabel:'Document actions',model:[mark('Document action')],...filters('document')})));",
    '}',
    "createRoot(document.querySelector('#app')).render(h(App));"
].join('\n');

const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const output = process.env.MANTLE_TEST_OUTPUT;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const executable = process.env.MANTLE_TEST_BROWSER;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.ok(consumer && output && screenshots && executable && process.argv[2]);
assert.match(executable, /Google[/\\]Chrome[/\\]Application[/\\]chrome\.exe$/i);
assert.ok(existsSync(executable));
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
assert.equal(createRequire(join(consumer, 'package.json'))('react/package.json').version, '19.3.1');
await mkdir(screenshots, { recursive: true });

const report = await runPackedAuraBrowser({
    fixture: fixture.replace('HISTORICAL_CSS', String(historical)),
    useInstalledPackage: !historical,
    name: 'contextmenu-state-matrix',
    v10CssPath: process.env.MANTLE_TEST_CONTEXT_MENU_OLD_CSS || 'resources/themes/aura-light-emerald/theme.css',
    pageOptions: { viewport: { width: 820, height: 565 }, deviceScaleFactor: 1 },
    async verify(page, url, mode, scheme, theme) {
        const name = [theme, scheme, mode].join('-');
        const states = {};
        const findings = {};
        const errors = [];
        const checks = [];
        const command = () => page.evaluate(() => window.contextSignals.filter((e) => e[0] === 'command').map((e) => e[1]));
        const eventLog = () => page.evaluate(() => window.contextSignals);
        const menu = page.locator('#scoped-menu');
        const managed = page.locator('#document-menu');
        const outside = page.locator('#outside');
        const item = (label) => menu.getByRole('menuitem', { name: label, exact: true });
        const press = async (keys) => {
            for (const key of keys) {
                await page.keyboard.press(key);
            }
        };
        const activate = async (selector) => page.locator(selector).click({ button: 'right' });
        const active = () =>
            page.evaluate(() => {
                const node = document.activeElement;
                return document.getElementById(node?.getAttribute('aria-activedescendant'))?.getAttribute('aria-label') ?? null;
            });
        const awaitActive = (label) => page.waitForFunction((value) => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant'))?.getAttribute('aria-label') === value, label);
        const listen = async (caseName, fn) => {
            try {
                await fn();
                checks.push(caseName);
            } catch (error) {
                errors.push({ caseName, message: error.message });
                if (menu && (await menu.isVisible())) {
                    await outside.click({ force: true });
                }
            }
        };
        const frame = async (state, selectors) => {
            await page.evaluate(async () => {
                await document.fonts.ready;
                await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            });
            const values = await page.evaluate((css) => {
                const r = (x) => Math.round(x * 64) / 64;
                return Object.fromEntries(
                    css.map((q) => {
                        const el = document.querySelector(q);
                        if (!el) {
                            return [q, null];
                        }
                        const c = getComputedStyle(el),
                            b = el.getBoundingClientRect();
                        const paint = ['backgroundColor', 'color', 'border', 'borderRadius', 'boxShadow', 'outline', 'fontSize', 'fontFamily', 'direction', 'opacity', 'transform'].map((p) => c[p]);
                        return [q, { paint, box: [r(b.x), r(b.y), r(b.width), r(b.height)] }];
                    })
                );
            }, selectors);
            const bytes = await page.screenshot({ path: join(screenshots, name + '-' + state + '.png'), animations: 'disabled', caret: 'hide' });
            states[state] = { values, hash: createHash('sha256').update(bytes).digest('hex') };
        };

        page.on('pageerror', (error) => errors.push({ caseName: 'browser', message: error.message }));
        await page.goto(url);
        await page.locator('#open').waitFor();
        await page.evaluate(() => document.fonts.ready);
        // App-owned host pixels, independent of global CSS vs component-scoped runtime tokens.
        const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
        await page.locator('#board').evaluate((board, isDark) => {
            board.style.backgroundColor = isDark ? '#171a21' : '#f8fafc';
            board.style.color = isDark ? '#edf1f8' : '#19202b';
            document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
        }, dark);

        await listen('scoped and document targets with portal and PT', async () => {
            await page.locator('#switch-on').click();
            await activate('#open');
            await menu.waitFor();
            assert.equal(await managed.isVisible(), false);
            assert.ok(await menu.evaluate((el) => window.handles.handle.current.getElement() === el));
            assert.equal(await menu.evaluate((el) => el.parentElement.id || ''), 'append-owner');
            assert.equal(await menu.getAttribute('data-audit-surface'), 'true');
            findings.documentedAriaLabelledBy = await menu.locator('[data-audit-list]').getAttribute('aria-labelledby');
            assert.equal(await menu.locator('[data-audit-list]').getAttribute('aria-label'), 'Context actions');
            assert.equal(await menu.locator('[data-audit-list]').getAttribute('aria-orientation'), 'vertical');
            assert.equal(await item('Locked').getAttribute('aria-disabled'), 'true');
            assert.equal(await item('Hidden').count(), 0);
            assert.ok(await menu.locator('[data-audit-item]').count());
            assert.ok(await menu.locator('[data-audit-action]').count());
            assert.ok(await menu.locator('[data-audit-chevron]').count());
            assert.equal(await menu.locator('[data-audit-separator]').getAttribute('role'), 'separator');
            assert.equal(await menu.locator('[data-custom-template]').innerText(), 'Template');

            const group = await item('Documents').evaluate((el) => ({ expanded: el.getAttribute('aria-expanded'), hasPopup: el.getAttribute('aria-haspopup'), controls: el.getAttribute('aria-controls') }));
            findings.groupDefault = group;
            findings.templatePosition = await item('Template').evaluate((el) => ({ position: el.getAttribute('aria-posinset'), count: el.getAttribute('aria-setsize') }));
            const styled = await menu.evaluate((el) => {
                const s = getComputedStyle(el);
                return [s.backgroundColor, s.color, s.borderRadius, el.style.zIndex];
            });
            assert.equal(styled.at(-1), '');
            await frame('open', ['#scoped-menu', '#scoped-menu [data-audit-list]', '#scoped-menu [aria-label="Locked"]', '#scoped-menu [data-custom-template]']);
            await page.keyboard.press('Escape');
            await menu.waitFor({ state: 'hidden' });
            findings.focusAfterEscape = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
            await activate('#bare');
            await managed.waitFor();
            assert.equal(await menu.isVisible(), false);
            await frame('global', ['#document-menu', '#document-menu [aria-label="Document action"]']);
            await managed.getByRole('menuitem', { name: 'Document action' }).click();
            await managed.waitFor({ state: 'hidden' });
            assert.deepEqual(await command(), ['Document action']);
            await page.locator('#switch-on').click();
        });

        await listen('depth-three hover, disabled click, leaf commands, template and hash link', async () => {
            await activate('#open');
            await menu.waitFor();
            const top = item('Documents'),
                middle = item('Archive'),
                last = item('Export'),
                locked = item('Locked export');
            await top.locator(':scope > div').hover();
            await middle.waitFor();
            findings.submenuRelationship = await top.evaluate((el) => ({
                controls: el.getAttribute('aria-controls'),
                expanded: el.getAttribute('aria-expanded'),
                labelTo: el.querySelector('[role="menu"]')?.getAttribute('aria-labelledby'),
                groupId: el.id
            }));
            await frame('nested-hover', [
                '#scoped-menu',
                '#scoped-menu [aria-label="Documents"] > div',
                '#scoped-menu [aria-label="Documents"] > div a',
                '#scoped-menu [aria-label="Documents"] [role="menu"]',
                '#scoped-menu [aria-label="Archive"] > div'
            ]);
            await middle.locator(':scope > div').hover();
            await last.waitFor();
            assert.equal(await locked.getAttribute('aria-disabled'), 'true');
            await frame('leaf-hover', ['#scoped-menu', '#scoped-menu [aria-label="Archive"] [role="menu"]', '#scoped-menu [aria-label="Export"] > div', '#scoped-menu [aria-label="Locked export"] > div']);
            const before = await command();
            await locked.locator(':scope > div').dispatchEvent('click');
            assert.deepEqual(await command(), before);
            assert.ok(await menu.isVisible());
            await last.locator(':scope > div').click();
            await menu.waitFor({ state: 'hidden' });
            assert.deepEqual(await command(), [...before, 'Export']);

            await activate('#open-b');
            await menu.waitFor();
            await menu.locator('[data-custom-template]').click();
            await menu.waitFor({ state: 'hidden' });
            assert.deepEqual(await command(), [...before, 'Export', 'Template']);
            await activate('#open-b');
            await menu.waitFor();
            const link = item('Read more').locator('a');
            assert.equal(await link.getAttribute('href'), '#contract-destination');
            await link.click();
            await menu.waitFor({ state: 'hidden' });
            assert.equal(await page.evaluate(() => location.hash), '#contract-destination');
        });

        await listen('Home/End, typeahead, submenu traversal, Space and Tab', async () => {
            await activate('#open');
            await menu.waitFor();
            await page.keyboard.press('Home');
            await awaitActive('Documents');
            await page.keyboard.press('ArrowDown');
            await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            findings.activeAfterArrowPastNonActions = await page.evaluate(() => {
                const id = document.activeElement?.getAttribute('aria-activedescendant');
                return { id, name: document.getElementById(id)?.getAttribute('aria-label') ?? null };
            });
            await page.keyboard.press('End');
            await awaitActive('Read more');
            await page.keyboard.press('i');
            await awaitActive('Inspect');
            await frame('keyboard-typeahead', ['#scoped-menu', '#scoped-menu [aria-label="Inspect"] > div', '#scoped-menu [aria-label="Inspect"] a', '#scoped-menu [aria-label="Locked"] > div']);
            const current = await command();
            await page.keyboard.press('Space');
            await menu.waitFor({ state: 'hidden' });
            assert.deepEqual(await command(), [...current, 'Inspect']);
            await activate('#open');
            await menu.waitFor();
            await press(['Home', 'ArrowRight']);
            await awaitActive('Archive');
            await page.keyboard.press('ArrowRight');
            await awaitActive('Export');
            await page.keyboard.press('ArrowLeft');
            await awaitActive('Archive');
            await page.keyboard.press('ArrowLeft');
            await awaitActive('Documents');
            await page.keyboard.press('Tab');
            await menu.waitFor({ state: 'hidden' });
            findings.focusAfterTab = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
        });

        await listen('near-edge viewport clamp, active-state reset when re-shown and imperative hide', async () => {
            await activate('#edge');
            await menu.waitFor();
            const b = await menu.boundingBox();
            assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 820.5 && b.y + b.height <= 565.5, 'ContextMenu viewport bounds ' + JSON.stringify(b));
            await frame('corner-clamped', ['#scoped-menu', '#scoped-menu [aria-label="Documents"] > div']);
            await item('Documents').locator(':scope > div').hover();
            await item('Archive').waitFor();
            await activate('#open-b');
            await menu.waitFor();
            const reopened = await menu.boundingBox();
            assert.ok(Math.abs(reopened.x - b.x) > 20 || Math.abs(reopened.y - b.y) > 20);
            assert.equal(await item('Archive').isVisible(), false);
            await page.evaluate(() => window.handles.handle.current.hide(new Event('test-hide')));
            await menu.waitFor({ state: 'hidden' });
        });

        await listen('explicit consumer CSS and scoped DT root paint', async () => {
            if (historical) {
                return;
            }
            await page.locator('#author-switch').click();
            await activate('#open');
            await menu.waitFor();
            const style = await menu.evaluate((el) => {
                const s = getComputedStyle(el);
                return [s.backgroundColor, s.color, s.borderRadius, el.style.zIndex];
            });
            assert.deepEqual(style, ['rgb(220, 238, 229)', 'rgb(23, 54, 40)', '11px', '']);
            await frame('authored', ['#scoped-menu', '#scoped-menu [aria-label="Documents"] > div', '#scoped-menu [aria-label="Locked"] > div']);
            await outside.click();
            await menu.waitFor({ state: 'hidden' });
            await page.locator('#author-switch').click();
        });

        await listen('unstyled markup and pointer command', async () => {
            await activate('#plain');
            const unstyled = page.locator('#unstyled-menu');
            await unstyled.waitFor();
            assert.equal(await unstyled.getAttribute('data-unstyled-owner'), 'true');
            assert.equal(await unstyled.evaluate((e) => e.classList.contains('p-contextmenu')), false);
            await frame('unstyled', ['#unstyled-menu', '#unstyled-menu [aria-label="Unstyled action"]']);
            await unstyled.getByRole('menuitem', { name: 'Unstyled action' }).click();
            await unstyled.waitFor({ state: 'hidden' });
            assert.equal((await command()).at(-1), 'Unstyled action');
        });
        await listen('responsive scroll viewport and inline branch', async () => {
            try {
                await page.setViewportSize({ width: 360, height: 360 });
                await activate('#phone');
                const phone = page.locator('#phone-menu');
                const list = phone.getByRole('menubar');
                await phone.waitFor();
                await page.mouse.move(350, 352);
                const geometry = await list.evaluate((el) => ({ max: getComputedStyle(el).maxHeight, overflow: getComputedStyle(el).overflowY, height: el.clientHeight, scrollHeight: el.scrollHeight }));
                assert.deepEqual([geometry.max, geometry.overflow], ['115px', 'auto']);
                assert.ok(geometry.scrollHeight > geometry.height);
                await page.keyboard.press('Home');
                await awaitActive('Documents');
                await page.keyboard.press('ArrowRight');
                await awaitActive('Archive');
                const sub = phone.getByRole('menu').first();
                assert.equal(await sub.evaluate((el) => getComputedStyle(el).position), 'relative');
                findings.mobileSubmenuBounds = await sub.evaluate((el) => {
                    const box = el.getBoundingClientRect();
                    return [box.left, box.right, innerWidth];
                });
                await frame('mobile-inline', ['#phone-menu', '#phone-menu [role="menubar"]', '#phone-menu [aria-label="Documents"] [role="menu"]']);
                await page.keyboard.press('Escape');
                await phone.waitFor({ state: 'hidden' });
                await activate('#phone');
                await phone.waitFor();
                await page.mouse.move(350, 352);
                await page.keyboard.press('Home');
                await awaitActive('Documents');
                await page.keyboard.press('End');
                await awaitActive('Option 14');
                await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
                findings.mobileEnd = await list.evaluate((el) => {
                    const list = el.getBoundingClientRect(),
                        selected = el.querySelector('[aria-label="Option 14"]').getBoundingClientRect();
                    return { scrollTop: el.scrollTop, selected: [selected.top, selected.bottom], viewport: [list.top, list.bottom], visible: selected.bottom <= list.bottom + 1 && selected.top >= list.top - 1 };
                });
                await frame('mobile-end', ['#phone-menu', '#phone-menu [role="menubar"]', '#phone-menu [aria-label="Option 14"] > div']);
                await page.keyboard.press('Escape');
                await phone.waitFor({ state: 'hidden' });
            } finally {
                await page.setViewportSize({ width: 820, height: 565 });
            }
        });
        return { states, findings, checks, errors, eventLog: await eventLog() };
    }
});

const comparisons = report
    .filter((x) => x.mode === 'static')
    .map((a) => {
        const b = report.find((r) => r.theme === a.theme && r.scheme === a.scheme && r.mode === 'runtime');
        assert.ok(b);
        const computed = Object.keys(a.states).filter((k) => JSON.stringify(a.states[k].values) !== JSON.stringify(b.states[k]?.values));
        const pixels = Object.keys(a.states).filter((k) => a.states[k].hash !== b.states[k]?.hash);
        return { theme: a.theme, scheme: a.scheme, computed, pixels };
    });
await writeFile(output + '.summary.json', JSON.stringify({ contexts: report.length, checks: report.reduce((n, r) => n + r.checks.length, 0), comparisons, rows: report }, null, 2));
assert.deepEqual(
    report.filter((row) => row.errors.length).map(({ theme, mode, scheme, errors }) => ({ theme, mode, scheme, errors })),
    []
);
