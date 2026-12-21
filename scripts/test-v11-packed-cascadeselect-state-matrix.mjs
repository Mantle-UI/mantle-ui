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
    "import { CascadeSelect } from '@mantle-ui/react/cascadeselect';",
    'IMPORT_PRESET',
    'const config=PRESET, themeConfig=config;',
    "const css=document.createElement('style');css.textContent=':root{color-scheme:light}body{margin:0}.board{margin:24px;padding:24px;width:810px;font:15px system-ui}.row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:12px 0}.sample{width:148px}.slot[dir=rtl]{margin-left:120px}.slot.edge{position:fixed;right:9px;top:185px}[data-root=override]{visibility:hidden}';document.head.append(css);",
    'const city=(name,id)=>({name,id}); const region=(name,...cities)=>({name,cities}); const country=(name,...regions)=>({name,regions});',
    "const options=[country('North',region('Shore',city('Alba','a'),city('Bergen','b')),region('Hills',city('Cedar','c'))),country('South',region('Valley',city('Delta','d')))];",
    'const audit=window.audit={events:[],set:{}};',
    "const tokenProps={root:{background:'rgb(11, 40, 62)'},panel:{background:'rgb(33, 44, 55)'}};",
    'function Sample({name,initial=null,rtl=false,edge=false,optionsOverride,original=false,...props}){',
    ' const [value,setValue]=useState(initial); audit.set[name]=setValue;',
    ' const record=(event,value)=>audit.events.push({name,event,value:value??null});',
    " const icon=(id)=>h('svg',{'data-custom-icon':id,width:12,height:12},h('circle',{cx:6,cy:6,r:4}));",
    " const custom=original?{itemTemplate:(option)=>h('strong',{'data-custom-item':option.name},option.name),dropdownIcon:()=>icon('trigger'),loadingIcon:()=>icon('loading'),clearIcon:()=>icon('clear'),optionGroupIcon:()=>icon('group')}:{};",
    " return h('div',{dir:rtl?'rtl':undefined,className:'slot'+(edge?' edge':'')},h(CascadeSelect,{id:name,inputId:name+'-input',name,'aria-label':name,className:'sample',value,options:optionsOverride??options,optionLabel:'name',optionValue:original?undefined:'id',optionGroupLabel:'name',optionGroupChildren:['regions','cities'],placeholder:'Choose city',showClear:true, panelStyle:{'--fixture-panel-position':'verified'}, panelClassName: 'fixture-panel-'+name,pt:{root:{'data-root':name},panel:{'data-panel':name,...(rtl?{dir:'rtl'}:{})},content:{'data-fixture-option':'true'},clearIcon:{'data-clear':name},loadingIcon:{'data-loading':name}},onBeforeShow:()=>record('before-show'),onShow:()=>record('show'),onBeforeHide:()=>record('before-hide'),onHide:()=>record('hide'),onChange:(event)=>{record('change',event.value?.id??event.value);record('target',event.target?.name);setValue(event.value);},onGroupChange:(event)=>record('group',event.value?.name),...custom,...props}));",
    '}',
    'const sample=(name,props={})=>h(Sample,{key:name,name,...props});',
    "const makeButton=(id)=>h('button',{id,type:'button'},id);",
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,ripple:true,cssTransition:false}},h('main',{className:'board'},",
    " h('div',{id:'demo',className:'row'},makeButton('previous'),sample('basic'),makeButton('next'),sample('disabled',{initial:'a',disabled:true}),sample('loading',{loading:true}),sample('invalid',{invalid:true}),sample('filled',{initial:'b',variant:'filled'}),sample('empty',{optionsOverride:[]}),sample('self',{appendTo:'self'}),sample('rtl',{rtl:true}),sample('custom',{initial:options[0].regions[0].cities[0],original:true}),sample('unstyled',{unstyled:true}),sample('override',{dt:tokenProps}),sample('edge',{edge:true,breakpoint:'700px',scrollHeight:'120px'}),makeButton('outside')))));"
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const observations = {};
    const errors = [];

    page.on('pageerror', (error) => errors.push(error.message));
    const key = (name) => page.keyboard.press(name);
    const root = (name) => page.locator('[data-root="' + name + '"]');
    const input = (name) => page.locator('#' + name + '-input');
    const panel = (name) => page.locator('[data-panel="' + name + '"]');
    const option = (name, label) =>
        panel(name)
            .locator('[data-fixture-option]')
            .filter({ hasText: new RegExp('^' + label + '$') });
    const label = (name) => root(name).locator('.p-cascadeselect-label');
    const clear = (name) => root(name).locator('[data-clear]');
    const afterPaint = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const getActive = () => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.id || '');

    const expanded = async (name) => {
        const inputExpanded = await input(name).getAttribute('aria-expanded');
        const legacyTrigger = root(name).locator('.p-cascadeselect-trigger');

        return inputExpanded === 'true' || (inputExpanded === null && (await legacyTrigger.count()) > 0 && (await legacyTrigger.getAttribute('aria-expanded')) === 'true');
    };

    const events = (name, kind) => page.evaluate(([n, k]) => window.audit.events.filter((x) => x.name === n && x.event === k).map((x) => x.value), [name, kind]);
    const changes = (name) => events(name, 'change');
    const set = (name, value) => page.evaluate(([n, v]) => window.audit.set[n](v), [name, value]);

    const expect = (description, actual, wanted) => {
        checks.push(description);

        if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
            findings.push({ check: description, actual, expected: wanted });
        }
    };

    const close = async (name) => {
        if (await expanded(name)) {
            await input(name).focus();
            await key('Escape');

            if (await expanded(name)) {
                await root(name).click();
            }
        }

        await afterPaint();
    };

    const show = async (name) => {
        if (!(await expanded(name))) {
            await root(name).click();
        }

        await panel(name)
            .waitFor({ state: 'visible', timeout: 2000 })
            .catch(async (error) => {
                throw new Error(JSON.stringify({ blocker: String(error), errors, control: await root(name).evaluate((n) => n.outerHTML.slice(0, 1300)), panels: await page.locator('[data-panel]').count() }));
            });
        await afterPaint();
    };

    const capture = async (target, state, preserveHover = false) => {
        await afterPaint();

        if (!preserveHover) {
            await page.mouse.move(2, 2);
        }

        await afterPaint();
        const file = [theme, mode, scheme, state].join('-') + '.png';

        await target.screenshot({ path: join(output, file), animations: 'disabled', timeout: 3000 });
        images.push(file);
    };

    const paint = (node) =>
        node.evaluate((el) => {
            const compose = (top, bottom) => {
                const a = top[3] + bottom[3] * (1 - top[3]);

                return [...top.slice(0, 3).map((v, i) => (a ? (v * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a : 0)), a];
            };

            const rgba = (text) => {
                const context = document.createElement('canvas').getContext('2d');

                context.fillStyle = text;
                context.fillRect(0, 0, 1, 1);
                const v = [...context.getImageData(0, 0, 1, 1).data];

                v[3] /= 255;

                return v.length === 3 ? [...v, 1] : v.length === 4 ? v : [0, 0, 0, 0];
            };

            const style = getComputedStyle(el);
            let bg = [0, 0, 0, 0];

            for (let node = el; node; node = node.parentElement) {
                bg = compose(bg, rgba(getComputedStyle(node).backgroundColor));
            }

            bg = compose(bg, [255, 255, 255, 1]);
            const fg = compose(rgba(style.color), bg);
            const luminance = (rgb) =>
                rgb
                    .slice(0, 3)
                    .map((v) => v / 255)
                    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
            const colors = [luminance(bg), luminance(fg)].sort((a, b) => b - a);

            return {
                color: style.color,
                background: style.backgroundColor,
                composited: bg,
                ratio: (colors[0] + 0.05) / (colors[1] + 0.05),
                outline: style.outline,
                shadow: style.boxShadow,
                border: style.borderColor,
                cursor: style.cursor,
                direction: style.direction,
                position: style.position
            };
        });

    await page.goto(url);
    await root('basic').waitFor();
    await afterPaint();
    observations.neutral = await paint(root('basic'));
    observations.placeholder = await paint(label('basic'));
    observations.invalid = await paint(root('invalid'));
    observations.filled = await paint(root('filled'));
    expect('empty placeholder is visible', await label('basic').textContent(), 'Choose city');
    expect('filled shows controlled selected name', await label('filled').textContent(), 'Bergen');
    expect('neutral versus invalid border color', observations.neutral.border !== observations.invalid.border, true);
    expect('filled variant has its documented class', await root('filled').evaluate((n) => n.classList.contains('p-variant-filled')), true);
    expect('disabled combobox native state', await input('disabled').isDisabled(), true);
    expect('disabled hides clear action', await clear('disabled').count(), 0);
    expect('loading shows spinner', await root('loading').locator('svg.p-icon-spin').count(), 1);
    expect('unstyled retains root PT without stock cascade class', await root('unstyled').evaluate((n) => !n.classList.contains('p-cascadeselect')), true);
    expect('native combobox helper is readOnly to prevent edits', await input('basic').evaluate((n) => n.readOnly), true);
    await capture(page.locator('#demo'), 'closed-variants');

    await page.locator('#previous').focus();
    await key('Tab');
    expect('closed Tab focuses combobox', await getActive(), 'basic-input');
    observations.focus = await paint(root('basic'));
    expect(
        'keyboard focus visibly changes root border, outline or shadow',
        [observations.focus.border, observations.focus.outline, observations.focus.shadow].some((value, index) => value !== [observations.neutral.border, observations.neutral.outline, observations.neutral.shadow][index]),
        true
    );
    await capture(root('basic'), 'keyboard-focus');
    await key('ArrowDown');
    await afterPaint();
    expect('closed Down opens popup without requiring Alt', await expanded('basic'), true);
    await close('basic');
    await input('basic').focus();
    await key('Space');
    await afterPaint();
    expect('closed Space opens popup', await expanded('basic'), true);
    await show('basic');
    expect('opening moves focus to first option when no choice is made', await getActive(), 'North');
    const target = await input('basic').getAttribute('aria-controls');
    const semantics = await panel('basic').evaluate(
        (node, id) => ({ controlledRole: document.getElementById(id)?.getAttribute('role'), items: node.querySelectorAll('[role=treeitem]').length, groups: node.querySelectorAll('[role=group]').length, body: node.parentElement === document.body }),
        target
    );

    observations.semantics = semantics;
    expect('popup is portaled to body', semantics.body, true);
    expect('combobox aria-controls resolves documented tree popup', semantics.controlledRole, 'tree');
    expect('popup exposes documented treeitem roles', semantics.items, 2);
    expect('panelStyle and panelClassName reach the portaled panel', await panel('basic').evaluate((n) => [n.style.getPropertyValue('--fixture-panel-position'), n.classList.contains('fixture-panel-basic')]), ['verified', true]);
    const geometry = await panel('basic').boundingBox();
    const controlGeometry = await root('basic').boundingBox();

    expect(
        'positioned panel is absolute and anchored near control',
        (await paint(panel('basic'))).position === 'absolute' && Math.abs(geometry.x - controlGeometry.x) < 4 && Math.abs(geometry.y - (controlGeometry.y + controlGeometry.height)) < 5,
        true
    );
    observations.open = await paint(option('basic', 'North'));
    expect('root option normal text reaches 4.5:1', observations.open.ratio >= 4.5, true);
    await option('basic', 'North').focus();
    await key('ArrowDown');
    expect('popup Down moves to next country', await getActive(), 'South');
    await key('ArrowUp');
    expect('popup Up moves back to previous country', await getActive(), 'North');
    await key('ArrowRight');
    await option('basic', 'Shore').waitFor({ state: 'visible', timeout: 2000 });
    await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Shore', {}, { timeout: 400 }).catch(() => {});
    expect('Right opens country and focuses first region', await getActive(), 'Shore');
    await option('basic', 'Shore').focus();
    await key('ArrowRight');
    await option('basic', 'Alba').waitFor({ state: 'visible', timeout: 2000 });
    await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Alba', {}, { timeout: 400 }).catch(() => {});
    expect('Right opens region and focuses first city', await getActive(), 'Alba');
    observations.active = await paint(option('basic', 'North'));
    observations.focusOption = await paint(option('basic', 'Alba'));
    expect('active group and focused leaf each reach 4.5:1', [observations.active.ratio >= 4.5, observations.focusOption.ratio >= 4.5], [true, true]);
    expect('expanded nested menu exposes documented group roles', (await panel('basic').locator('[role=group]').count()) > 0, true);
    await capture(page.locator('body'), 'portal-expanded-two-levels');
    const activeGroup = option('basic', 'North');

    await activeGroup.hover();
    await afterPaint();
    observations.activeHover = await paint(activeGroup);
    expect('hovered active group reaches 4.5:1', observations.activeHover.ratio >= 4.5, true);
    await capture(activeGroup, 'active-group-hover', true);
    await page.mouse.move(2, 2);
    await activeGroup.focus();
    await afterPaint();
    observations.activeKeyboardFocus = await paint(activeGroup);
    expect('keyboard-focused active group reaches 4.5:1', observations.activeKeyboardFocus.ratio >= 4.5, true);
    await capture(activeGroup, 'active-group-keyboard-focus');

    await option('basic', 'Alba').focus();
    await key('ArrowLeft');
    expect('Left on city focuses its parent region', await getActive(), 'Shore');
    await option('basic', 'Bergen').focus();
    await key('Enter');
    await afterPaint();
    expect('Enter commits selected scalar, closes and restores trigger focus', [(await changes('basic')).at(-1), await expanded('basic'), await getActive()], ['b', false, 'basic-input']);
    observations.selectionTarget = (await events('basic', 'target')).at(-1);
    expect('selection is rendered as actual leaf label', await label('basic').textContent(), 'Bergen');
    await capture(root('basic'), 'closed-selected-with-clear');
    await input('basic').focus();
    await key('Space');
    await show('basic');
    expect('reopening moves focus to selection', await getActive(), 'Bergen');
    await option('basic', 'Bergen').focus();
    await key('Space');
    await afterPaint();
    expect('Space on a focused leaf selects/closes', await expanded('basic'), false);
    await close('basic');
    await show('basic');
    await option('basic', 'North').focus();
    await key('Tab');
    expect('popup Tab closes and advances to next reachable trigger', [await expanded('basic'), await getActive()], [false, 'next']);
    await close('basic');
    await show('basic');
    await option('basic', 'North').focus();
    await key('Shift+Tab');
    expect('popup Shift+Tab closes and focuses previous trigger', [await expanded('basic'), await getActive()], [false, 'previous']);
    await close('basic');
    await show('basic');
    await option('basic', 'North').focus();
    await key('Escape');
    expect('popup Escape closes and restores combobox focus', [await expanded('basic'), await getActive()], [false, 'basic-input']);
    await close('basic');
    await clear('basic').focus();
    await key('Enter');
    expect('clear action works with Enter without reopening', [(await changes('basic')).at(-1), await expanded('basic'), await label('basic').textContent()], [null, false, 'Choose city']);
    await set('basic', 'a');
    await clear('basic').click();
    expect('pointer clear works without reopening', [(await changes('basic')).at(-1), await expanded('basic'), await label('basic').textContent()], [null, false, 'Choose city']);
    await set('basic', 'b');
    await clear('basic').focus();
    await key('Space');
    expect('clear action works with Space without reopening', [(await changes('basic')).at(-1), await expanded('basic'), await label('basic').textContent()], [null, false, 'Choose city']);
    await close('basic');

    await root('disabled').click({ force: true });
    expect('disabled ignores pointer and preserves mounted value', [await expanded('disabled'), await changes('disabled')], [false, []]);
    await root('loading').click({ force: true });
    await input('loading').focus();
    await key('Space');
    expect('loading ignores pointer and keyboard open', [await expanded('loading'), await changes('loading')], [false, []]);
    await show('empty');
    expect('empty option panel never renders a fake selectable row', await panel('empty').locator('[data-fixture-option]').count(), 0);
    await close('empty');
    await show('self');
    expect('appendTo self panel stays inside its trigger scope', await root('self').locator('[data-panel=self]').count(), 1);
    await close('self');
    await show('custom');
    expect(
        'custom trigger, clear, group icon and item template are rendered',
        [
            (await root('custom').locator('[data-custom-icon=trigger]').count()) > 0,
            (await root('custom').locator('[data-custom-icon=clear]').count()) > 0,
            (await panel('custom').locator('[data-custom-icon=group]').count()) > 0,
            (await panel('custom').locator('[data-custom-item=North]').count()) > 0
        ],
        [true, true, true, true]
    );
    await option('custom', 'South').click();
    await option('custom', 'Valley').click();
    await option('custom', 'Delta').click();
    expect('pointer group callbacks and object-valued leaf are supported', [(await events('custom', 'group')).slice(-2), (await changes('custom')).at(-1), await expanded('custom')], [['South', 'Valley'], 'd', false]);
    await afterPaint();
    await show('basic');
    await page.locator('#outside').click();
    expect('outside click closes without changing selected value', [await expanded('basic'), await label('basic').textContent()], [false, 'Choose city']);
    const lifecycle = await page.evaluate(() => window.audit.events.filter((x) => x.name === 'basic').map((x) => x.event));

    expect(
        'overlay lifecycle exposes all four callbacks',
        ['before-show', 'show', 'before-hide', 'hide'].every((name) => lifecycle.includes(name)),
        true
    );
    await close('basic');

    await show('rtl');
    await option('rtl', 'North').click();
    await option('rtl', 'Shore').click();
    const rtlRoot = await option('rtl', 'North').boundingBox();
    const rtlChild = await option('rtl', 'Shore').boundingBox();

    observations.rtl = { root: rtlRoot, child: rtlChild, trigger: await paint(root('rtl')), panel: await paint(panel('rtl')) };
    expect('RTL trigger and explicit portaled panel preserve rtl direction', [observations.rtl.trigger.direction, observations.rtl.panel.direction], ['rtl', 'rtl']);
    expect('RTL submenus open to inline-end when there is space', rtlChild.x + rtlChild.width <= rtlRoot.x + 4, true);
    await capture(page.locator('body'), 'rtl-expanded');
    await option('rtl', 'Alba').click();
    expect('RTL nested selection commits', [(await changes('rtl')).at(-1), await expanded('rtl')], ['a', false]);
    await show('edge');
    await option('edge', 'North').click();
    const edgeRoot = await option('edge', 'North').boundingBox();
    const edgeChild = await option('edge', 'Shore').boundingBox();

    expect('submenu flips into viewport at right edge', edgeChild.x + edgeChild.width <= edgeRoot.x + 4, true);
    await capture(page.locator('body'), 'right-edge-flip');
    await close('edge');
    await page.setViewportSize({ width: 650, height: 740 });
    await show('edge');
    await option('edge', 'North').click();
    const compactRoot = await option('edge', 'North').boundingBox();
    const compactChild = await option('edge', 'Shore').boundingBox();

    expect(
        'breakpoint compacts child submenu inside the row stack',
        compactChild.x >= compactRoot.x - 6 && compactChild.x + compactChild.width <= compactRoot.x + compactRoot.width + 6 && compactChild.y >= compactRoot.y + compactRoot.height - 2,
        true
    );
    await capture(panel('edge'), 'compact-breakpoint');
    await close('edge');
    await page.setViewportSize({ width: 1100, height: 820 });

    if (mode === 'runtime') {
        await root('override').evaluate((node) => {
            node.style.visibility = 'visible';
        });
        await show('override');
        observations.override = { root: await paint(root('override')), panel: await paint(panel('override')) };
        expect('design token overrides reach local root and its external overlay', [observations.override.root.background, observations.override.panel.background], ['rgb(11, 40, 62)', 'rgb(33, 44, 55)']);
        expect('design token override does not leak to sibling', (await paint(root('basic'))).background === observations.neutral.background, true);
        await capture(root('override'), 'runtime-token-override');
        await close('override');
    }

    expect('no unhandled browser errors', errors, []);

    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'cascadeselect-state-matrix',
    useInstalledPackage: !historical,
    v10CssPath: process.env.MANTLE_TEST_V10_CASCADESELECT_CSS,
    pageOptions: { viewport: { width: 1100, height: 820 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings: row }) => row.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ contexts: report.length, checks: report.reduce((sum, row) => sum + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'CascadeSelect state matrix findings');
