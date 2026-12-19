import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(output, { recursive: true });

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Menubar } from '@mantle-ui/react/menubar';",
    'IMPORT_PRESET',
    'const config=PRESET, themeConfig=config;',
    "const css=document.createElement('style');css.textContent=':root{color-scheme:light}body{margin:0}.stage{padding:18px}.stage>section{margin-block:12px}.branding{padding-inline:6px;white-space:nowrap}#widget-search{max-width:90px;color-scheme:light}#outside{position:fixed;right:8px;bottom:8px}';document.head.append(css);",
    'const audit=window.audit={events:[],flip:null}; const hit=(name)=>(event)=>audit.events.push([name,event?.item?.label??null]);',
    'const item=(label,p={})=>({label,command:hit(label),...p});',
    "const glyph=(name)=>()=>h('svg',{'data-glyph':name,width:14,height:14,viewBox:'0 0 14 14'},h('path',{d:'M2 7h10M7 2v10',stroke:'currentColor'}));",
    "const custom=(entry,options)=>h('a',{href:entry.url??'#',className:options.className,onClick:options.onClick,'data-template':entry.label}, h('span',{},entry.label),h('small',{'data-shortcut':true},' Alt+M'));",
    'function App(){',
    'const [rtl,setRTL]=useState(false);const [visible,setVisible]=useState(false);audit.flip=(key,value)=>key==="rtl"?setRTL(value):setVisible(value);',
    "const entries=[{label:'File',items:[item('Create'),item('Locked',{disabled:true}),{separator:true},{label:'Export',items:[item('CSV'),item('JSON')]},item('More tools',{template:custom})]},item('Hidden command',{visible}),item('Home',{url:'#home-route'}),item('Help')];",
    "const pt={root:{'data-widget':true},menu:{'data-menu-root':true},button:{'data-trigger':true,'aria-label':'Open audit menu'},start:{'data-start':true},end:{'data-end':true}};",
    "return h('main',{className:'stage',dir:rtl?'rtl':'ltr'},h('button',{id:'before',type:'button'},'before'),h('section',{id:'subject'},h('span',{id:'menu-heading',hidden:true},'Audit site navigation'),",
    " h(Menubar,{id:'audit-menu',model:entries,ariaLabelledBy:'menu-heading',menuIcon:glyph('mobile'),submenuIcon:glyph('submenu'),start:()=>h('strong',{className:'branding','data-brand':true},'Audit'),end:h('input',{id:'widget-search','aria-label':'Search',placeholder:'Search'}),pt,onFocus:()=>audit.events.push(['focus']),onBlur:()=>audit.events.push(['blur'])})),h('button',{id:'outside',type:'button'},'outside'),",
    "h('section',{id:'default-mobile'},h(Menubar,{model:[item('Stock action')],ariaLabel:'Stock navigation'})),h('section',{id:'empty-menu'},h(Menubar,{model:[],ariaLabel:'Empty navigation'})),h('section',{id:'unstyled'},h(Menubar,{model:[item('Bare')],unstyled:true,pt:{root:{'data-unstyled':'preserved'}}})));}",
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,ripple:true,cssTransition:false}},h(App)));"
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const observations = {};
    const pageErrors = [];

    page.on('pageerror', (error) => pageErrors.push(error.message));
    const subject = page.locator('#subject');
    const root = subject.locator('[data-widget]');
    const menu = root.getByRole('menubar');
    const trigger = root.locator('.p-menubar-button');
    const outside = page.locator('#outside');
    const search = root.locator('#widget-search');
    const label = (name) => root.getByText(name, { exact: true });
    const row = (name) => label(name).locator('xpath=ancestor::li[1]');
    const item = (name) => row(name).locator('.p-menuitem-link').first();
    const key = (name) => page.keyboard.press(name);
    const settle = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    const check = (name, value, expected) => {
        checks.push(name);

        if (JSON.stringify(value) !== JSON.stringify(expected)) {
            findings.push({ check: name, actual: value, expected });
        }
    };

    const commandCount = (name) => page.evaluate((wanted) => window.audit.events.filter(([actual]) => actual === wanted).length, name);
    const mobileOpen = () => trigger.getAttribute('aria-expanded').then((value) => value === 'true');

    const capture = async (target, state) => {
        await settle();
        const file = [theme, mode, scheme, state].join('-') + '.png';

        await target.screenshot({ path: join(output, file), animations: 'disabled', timeout: 3300 });
        images.push(file);
    };

    const activeName = async () => {
        await settle();

        return menu.evaluate((node) => {
            const aria = node.getAttribute('aria-activedescendant');
            const highlighted = [...node.querySelectorAll('li[data-p-focused="true"],li.p-focus')].find((item) => item.getClientRects().length);
            const item = (aria && document.getElementById(aria)) || highlighted;

            return {
                name: item?.getAttribute('aria-label') ?? item?.querySelector('.p-menuitem-text')?.textContent ?? null,
                aria,
                highlighted: highlighted?.getAttribute('aria-label') ?? null,
                dom: document.activeElement?.outerHTML.slice(0, 100) ?? null
            };
        });
    };

    const measure = (locator) =>
        locator.evaluate((el) => {
            const read = (color) => {
                const c = document.createElement('canvas').getContext('2d');

                c.fillStyle = color;
                c.fillRect(0, 0, 1, 1);
                const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;

                return [r, g, b, a / 255];
            };

            const merge = (top, bottom) => {
                let a = top[3] + bottom[3] * (1 - top[3]);

                return [...top.slice(0, 3).map((v, i) => (a ? (v * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a : 0)), a];
            };

            let bg = [0, 0, 0, 0];

            for (let item = el; item; item = item.parentElement) {
                bg = merge(bg, read(getComputedStyle(item).backgroundColor));
            }

            bg = merge(bg, [255, 255, 255, 1]);
            const style = getComputedStyle(el);
            const fg = merge(read(style.color), bg);
            const lum = (rgb) =>
                rgb
                    .slice(0, 3)
                    .map((x) => x / 255)
                    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
                    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
            const [hi, lo] = [lum(bg), lum(fg)].sort((a, b) => b - a);

            return { ratio: (hi + 0.05) / (lo + 0.05), fg, bg, color: style.color, background: style.backgroundColor, outline: style.outline, shadow: style.boxShadow, direction: style.direction };
        });
    const set = (name, value) => page.evaluate(([n, v]) => window.audit.flip(n, v), [name, value]);

    await page.goto(url);
    await root.waitFor();
    check('desktop shows menubar and hides mobile trigger', [await menu.isVisible(), await trigger.isVisible()], [true, false]);
    check('site navigation is named from ariaLabelledBy', await subject.getByRole('menubar', { name: 'Audit site navigation' }).count(), 1);
    check('starting and trailing templates render independently', [await root.locator('[data-brand]').innerText(), await search.getAttribute('aria-label')], ['Audit', 'Search']);
    check('unstyled menubar preserves PT without default class', await page.locator('[data-unstyled=preserved]').evaluate((n) => !n.classList.contains('p-menubar')), true);
    check('conditionally hidden root item is absent', await label('Hidden command').count(), 0);
    await set('show', true);
    await settle();
    check('controlled model change shows previously hidden item', await label('Hidden command').count(), 1);
    await set('show', false);
    await search.fill('mantle');
    check('embedded trailing search remains an editable input', await search.inputValue(), 'mantle');
    await capture(root, 'desktop-rest');

    await page.locator('#before').focus();
    await key('Tab');
    const entry = await activeName();

    observations.forwardTab = entry;
    check('desktop forward Tab visually focuses first root item', entry.name, 'File');
    await key('Tab');
    check('next desktop Tab reaches trailing search', await search.evaluate((n) => document.activeElement === n), true);
    await key('Shift+Tab');
    check('reverse Tab into menu visually focuses last root item', (await activeName()).name, 'Help');
    await menu.focus();
    await key('Home');
    await key('ArrowDown');
    await settle();
    const opened = await row('Create').isVisible();

    check('Down on root opens submenu and focuses first enabled item', [opened, (await activeName()).name], [true, 'Create']);

    if (!opened) {
        await item('File').click();
    }

    await row('Create').waitFor({ timeout: 2000 });
    const attrs = await row('File').evaluate((node) => {
        const kids = node.querySelector('ul');
        const control = [node, node.querySelector('a')].find((x) => x?.hasAttribute('aria-controls'));

        return {
            haspopup: control?.getAttribute('aria-haspopup'),
            expanded: control?.getAttribute('aria-expanded'),
            controls: control?.getAttribute('aria-controls'),
            submenu: kids?.getAttribute('id'),
            role: kids?.getAttribute('role'),
            labelledby: kids?.getAttribute('aria-labelledby')
        };
    });

    observations.desktopAria = attrs;
    check('popup menu relationship resolves expanded submenu', !!attrs.controls && attrs.controls === attrs.submenu && attrs.expanded === 'true' && attrs.role === 'menu', true);
    check('submenu accessible label points at its trigger', !!attrs.labelledby && (await page.evaluate((id) => !!document.getElementById(id), attrs.labelledby)), true);
    const locked = await row('Locked').evaluate((n) => n.getAttribute('aria-disabled') ?? n.querySelector('a')?.getAttribute('aria-disabled'));

    check('disabled item has aria-disabled', locked, 'true');
    check('divider uses separator role', await root.getByRole('separator').count(), 1);
    observations.activeHeading = await measure(label('File'));
    observations.firstLeaf = await measure(label('Create'));
    check('active menu heading and focused first leaf each reach 4.5:1', [observations.activeHeading.ratio >= 4.5, observations.firstLeaf.ratio >= 4.5], [true, true]);
    await capture(page, 'desktop-keyboard-expanded');
    await key('ArrowDown');
    check('Down bypasses disabled row and separator', (await activeName()).name, 'Export');
    await key('Home');
    check('Home returns to first enabled leaf', (await activeName()).name, 'Create');
    await key('End');
    check('End reaches last submenu template item', (await activeName()).name, 'More tools');
    await key('Escape');
    check('Escape closes submenu and restores root item focus', [await row('Create').isVisible(), (await activeName()).name], [false, 'File']);
    await outside.click();

    await item('File').click();
    const template = root.locator('[data-template="More tools"]');

    check('template renders its shortcut content', await template.locator('[data-shortcut]').textContent(), ' Alt+M');
    await template.click();
    check('custom template still dispatches command', await commandCount('More tools'), 1);
    await outside.click();
    await item('Home').click();
    check('item url navigates to same-document anchor', new URL(page.url()).hash, '#home-route');
    await outside.click();

    await page.setViewportSize({ width: 430, height: 680 });
    await settle();
    check('mobile shows custom icon and keeps menu closed', [await trigger.isVisible(), await menu.isVisible(), await trigger.locator('[data-glyph=mobile]').count()], [true, false, 1]);
    check('mobile trigger is an accessible button with PT name', await root.getByRole('button', { name: 'Open audit menu' }).count(), 1);
    const stockTrigger = page.locator('#default-mobile .p-menubar-button');

    check('empty menu does not expose a useless mobile trigger', await page.locator('#empty-menu .p-menubar-button').count(), 0);
    check('stock mobile navigation button is labelled', Boolean(await stockTrigger.getAttribute('aria-label')), true);
    await capture(root, 'mobile-collapsed');
    await trigger.focus();
    await key('Space');
    await settle();
    check('Space opens the mobile menu and sets expanded', [await mobileOpen(), await menu.isVisible()], [true, true]);

    if (!(await mobileOpen())) {
        await trigger.click();
    }

    await menu.waitFor({ timeout: 2200 });
    const mobileAria = await trigger.evaluate((node) => ({ controls: node.getAttribute('aria-controls'), popup: node.getAttribute('aria-haspopup'), expanded: node.getAttribute('aria-expanded') }));
    const controlledId = await menu.getAttribute('id');

    observations.mobileAria = mobileAria;
    check('mobile aria-controls points to opened overlay', [mobileAria.controls, mobileAria.popup, mobileAria.expanded], [controlledId, 'true', 'true']);
    check('mobile activation moves focus into the menu', await menu.evaluate((n) => document.activeElement === n), true);
    await capture(page, 'mobile-keyboard-open');
    await menu.focus();
    await key('Escape');
    await settle();
    check('mobile Escape closes root overlay and restores the trigger', [await mobileOpen(), await trigger.evaluate((n) => document.activeElement === n)], [false, true]);

    if (await mobileOpen()) {
        await outside.click();
    }

    await trigger.focus();
    await key('Enter');
    await settle();
    check('Enter opens mobile navigation', await mobileOpen(), true);

    if (!(await mobileOpen())) {
        await trigger.click();
    }

    await item('File').click();
    await item('Export').click();
    await row('CSV').waitFor({ timeout: 2100 });
    const a = await item('Export').boundingBox();
    const b = await item('CSV').boundingBox();

    observations.mobileNested = { group: a, child: b };
    check('mobile nested submenu stacks inside viewport', b.x >= 0 && b.x + b.width <= 430 && b.y >= a.y + a.height - 2, true);
    await capture(page, 'mobile-pointer-nested');
    await item('CSV').click();
    check('mobile pointer command closes all menus', [await commandCount('CSV'), await mobileOpen()], [1, false]);

    if (await mobileOpen()) {
        await outside.click();
    }

    await set('rtl', true);
    await trigger.click();
    await item('File').click();
    await row('Create').waitFor({ timeout: 2000 });
    const bounds = await menu.boundingBox();

    observations.rtl = { bounds, style: await measure(root) };
    check('RTL mobile primary menu inherits direction and stays in viewport', observations.rtl.style.direction === 'rtl' && bounds.x >= 0 && bounds.x + bounds.width <= 430, true);
    await capture(page, 'mobile-rtl-expanded');
    await outside.click();
    check('outside click dismisses mobile menu', await mobileOpen(), false);
    await page.setViewportSize({ width: 1150, height: 700 });
    await settle();
    check('switching back restores usable desktop menu', [await menu.isVisible(), await trigger.isVisible()], [true, false]);
    check('browser reported no unhandled errors', pageErrors, []);

    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'menubar-state-matrix', useInstalledPackage: !historical, v10CssPath: process.env.MANTLE_TEST_V10_MENUBAR_CSS, pageOptions: { viewport: { width: 1150, height: 700 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings: row }) => row.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, checks: report.reduce((sum, row) => sum + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'Menubar state matrix findings');
