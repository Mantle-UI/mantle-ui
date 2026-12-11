/* Actual pointer/keyboard and painted states on a packed Mantle consumer. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {MegaMenu} from '@mantle-ui/react/megamenu';
import {Menubar} from '@mantle-ui/react/menubar';
import {TieredMenu} from '@mantle-ui/react/tieredmenu';
import {ContextMenu} from '@mantle-ui/react/contextmenu';
IMPORT_PRESET
const shim = document.createElement('style');
shim.textContent = 'body{margin:0} .fixture{max-width:680px;margin:20px auto;padding:10px} section{margin-bottom:20px} #surface,#outside{padding:10px;border:1px solid gray} #tier-trigger,#outside{color-scheme:light} #target{margin-inline:72px} #mega,#menubar{width:600px;max-width:100%}';
document.head.append(shim);
document.documentElement.dir = new URLSearchParams(location.hash.slice(1)).get('dir') || 'ltr';
function App() {
    const [command,setCommand]=useState('');
    const tier=useRef(null);
    const context=useRef(null);
    const standard=(prefix)=>[
        {label:'Files',items:[{label:'Open '+prefix,command:()=>setCommand('Open '+prefix)},{label:'Locked '+prefix,disabled:true,command:()=>setCommand('BAD')}]},
        {label:'Unavailable',disabled:true,command:()=>setCommand('BAD')},
        {label:'Help',command:()=>setCommand('Help '+prefix)}
    ];
    const mega=[
        {label:'Catalog',items:[[{label:'Products',items:[{label:'Tap catalog',command:()=>setCommand('Catalog')},{label:'Locked catalog',disabled:true,command:()=>setCommand('BAD')}]}],[{label:'Services',items:[{label:'Reserve',command:()=>setCommand('Reserve')}]}]]},
        {label:'Unavailable',disabled:true,command:()=>setCommand('BAD')},
        {label:'Support',items:[[{label:'Helpdesk',items:[{label:'Contact',command:()=>setCommand('Contact')}]}]]}
    ];
    return h('div',{className:'fixture'},
        h('section',{id:'mega'},h(MegaMenu,{model:mega})),
        h('section',{id:'menubar'},h(Menubar,{model:standard('menubar')})),
        h('section',{id:'tier'},h('button',{id:'tier-trigger',onClick:e=>tier.current.toggle(e)},'Open tiered menu'),h(TieredMenu,{id:'popup-tier',ref:tier,model:standard('tier'),popup:true})),
        h('section',{id:'surface'},h('div',{id:'target',onContextMenu:e=>context.current.show(e)},'Right-click this surface'),h(ContextMenu,{id:'popup-context',ref:context,model:standard('context')})),
        h('button',{id:'outside'},'Outside'),
        h('output',{id:'command'},command));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:true}},h(App)));
`;

const item = (root, name) => root.locator(`li[role=menuitem][aria-label=${JSON.stringify(name)}]`);
const top = (root) => root.locator('ul[role=menubar], ul[role=menu]').first();

async function paint(row) {
    return row.evaluate((element) => {
        const content = element.querySelector('.p-menuitem-content, .p-menuitem-link') ?? element;
        const text = content.querySelector('.p-menuitem-text') ?? content;
        const svg = content.querySelector('svg');
        const rect = content.getBoundingClientRect();
        const textRect = text.getBoundingClientRect();
        const chain = [];
        for (let node = text; node && chain.length < 10; node = node.parentElement) {
            const css = getComputedStyle(node);
            chain.push([node.tagName, css.backgroundColor, css.opacity]);
        }
        const css = getComputedStyle(content);
        const dir = css.direction;
        return {
            dir,
            color: getComputedStyle(text).color,
            background: css.backgroundColor,
            radius: css.borderRadius,
            transform: svg ? getComputedStyle(svg).transform : null,
            textHit: element.contains(document.elementFromPoint(textRect.x + textRect.width / 2, textRect.y + textRect.height / 2)),
            visibleInViewport: rect.left >= -1 && rect.right <= innerWidth + 1 && rect.top >= -1 && rect.bottom <= innerHeight + 1,
            chain
        };
    });
}

async function flyout(parent, child) {
    const parentBox = await parent.locator('.p-menuitem-content').first().boundingBox() ?? await parent.boundingBox();
    const childBox = await child.boundingBox();
    const side = childBox.x >= parentBox.x + parentBox.width - 2 ? 'right' : childBox.x + childBox.width <= parentBox.x + 2 ? 'left' : 'overlap';
    return { side, parentBox, childBox };
}

async function pressAndRead(page, key, menu) {
    await page.keyboard.press(key);
    return menu.evaluate((element) => {
        const id = element.getAttribute('aria-activedescendant');
        return { label: id && document.getElementById(id)?.getAttribute('aria-label'), focused: document.activeElement === element };
    });
}

async function pressAndWaitForActiveMenuItem(page, key, menu, label) {
    await page.keyboard.press(key);
    const root = await menu.elementHandle();

    try {
        const settled = await page.waitForFunction(({ root, label }) => {
            const id = root.getAttribute('aria-activedescendant');
            const realTarget = id ? document.getElementById(id) : null;
            const ariaTarget = realTarget && root.contains(realTarget) ? realTarget : null;
            // Keep the unresolved ARIA target visible in the receipt even when the browser paints the matching menu item.
            const activeItem = ariaTarget ?? [...root.querySelectorAll('[data-id]')].find((item) => item.dataset.id === id);
            const focused = document.activeElement === root;
            const labelMatches = activeItem?.getAttribute('aria-label') === label;
            const visiblyActive = labelMatches && activeItem.dataset.pFocused === 'true' && activeItem.getClientRects().length > 0;

            return focused && visiblyActive ? { label, focused, ariaTargetPresent: Boolean(ariaTarget) } : false;
        }, { root, label });

        try {
            return await settled.jsonValue();
        } finally {
            await settled.dispose();
        }
    } finally {
        await root.dispose();
    }
}

async function verify(page, url, mode, scheme, theme) {
    const dir = process.env.MANTLE_TEST_DIRECTION ?? 'ltr';
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url + '/#dir=' + dir);
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    await page.addStyleTag({ content: dark ? 'html{color-scheme:dark} body{background:#121215;color:#f1f1f4}' : 'html{color-scheme:light} body{background:#f7f7f9;color:#202024}' });
    const outside = page.locator('#outside');
    await outside.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const frames = [];
    const observations = {};
    const methods = {};
    const screenshotDir = process.env.MANTLE_TEST_SCREENSHOTS;
    if (screenshotDir) {
        await mkdir(screenshotDir, { recursive: true });
    }
    const portrait = async (label, area) => {
        if (screenshotDir) {
            const path = join(screenshotDir, [theme, mode, scheme, dir, label].join('-') + '.png');
            await area.screenshot({ animations: 'disabled', path });
            frames.push(path);
        }
    };
    const confirmCommand = (command) => page.waitForFunction((wanted) => document.querySelector('#command')?.textContent === wanted, command);
    const escape = () => page.keyboard.press('Escape');
    const strictRtl = process.env.MANTLE_TEST_ASSERT_CASCADES === '1';
    const findings = [];
    const observe = (label, condition, evidence) => {
        if (!condition) {
            findings.push({ label, evidence });
        }
    };
    const clickChild = async (parent, child, data) => {
        const mouse = page.mouse;
        const a = data.parentBox;
        const b = data.childBox;
        const edge = data.side === 'left' ? a.x + 1 : a.x + a.width - 1;
        await mouse.move(edge, a.y + a.height / 2);
        await mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
        if (await child.isVisible()) {
            await child.click();
            return true;
        }
        // Keep failed hover travel as evidence; don't use force or synthetic clicks.
        return false;
    };

    const mega = page.locator('#mega');
    const catalog = mega.getByText('Catalog', { exact: true }).locator('xpath=ancestor::li[1]');
    const megaAction = item(mega, 'Tap catalog');
    const megaLabel = await catalog.getAttribute('aria-label');
    const megaTree = await top(mega).ariaSnapshot();
    const megaNamed = (await mega.getByRole('menuitem', { name: 'Catalog', exact: true }).count()) === 1;
    observe('MegaMenu category exposes accessible name', megaNamed, { actualAriaLabel: megaLabel, megaTree });
    if (process.env.MANTLE_TEST_ASSERT_MEGA_NAMES === '1') {
        assert.match(megaTree, /menuitem "Catalog"/);
        assert.match(megaTree, /menuitem "Unavailable" \[disabled\]/);
        assert.match(megaTree, /menuitem "Support"/);
        assert.equal(await mega.getByRole('menuitem', { name: 'Catalog', exact: true }).count(), 1);
    }
    await portrait('mega-closed', mega);
    await mega.getByText('Catalog', { exact: true }).click();
    await megaAction.waitFor();
    const megaLocked = item(mega, 'Locked catalog');
    assert.equal(await megaLocked.getAttribute('aria-disabled'), 'true');
    const megaLockedLabel = await megaLocked.locator('.p-menuitem-text').boundingBox();
    await page.mouse.move(megaLockedLabel.x + megaLockedLabel.width / 2, megaLockedLabel.y + megaLockedLabel.height / 2);
    await portrait('mega-disabled-hover', page);
    await megaAction.locator('.p-menuitem-link').hover();
    observations.mega = { active: await paint(catalog), disabled: await paint(megaLocked), hover: await paint(megaAction) };
    await portrait('mega-open-hover', page);
    await megaAction.locator('.p-menuitem-link').click();
    await confirmCommand('Catalog');
    await megaAction.waitFor({ state: 'hidden' });
    await outside.focus();
    await top(mega).focus();
    const megaStart = await pressAndRead(page, 'Home', top(mega));
    const megaDown = await pressAndRead(page, 'ArrowDown', top(mega));
    await page.waitForTimeout(100);
    const megaOpen = await megaAction.isVisible();
    if (megaOpen) {
        await portrait('mega-keyboard-open', page);
        await escape();
        await megaAction.waitFor({ state: 'hidden' });
    }
    methods.mega = { megaStart, megaDown, megaOpen };
    observe('MegaMenu ArrowDown opens first category', megaOpen, methods.mega);

    async function verifyCascade(label, root, open, inline) {
        await open('pointer');
        const files = item(root, 'Files');
        const child = item(root, 'Open ' + label);
        const disabled = item(root, 'Locked ' + label);
        const fileLink = files.locator('.p-menuitem-link').first();
        if (inline || label === 'tier') {
            await fileLink.click();
        } else {
            await fileLink.hover();
        }
        await child.waitFor();
        const geometry = await flyout(files, child);
        assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
        await portrait(label + '-pointer-open', page);
        const reached = await clickChild(files, child, geometry);
        if (strictRtl) {
            assert.ok(reached, label + ' submenu should be reachable with the mouse');
        }
        if (reached) {
            await confirmCommand('Open ' + label);
        }
        observe(label + ' pointer travel to child', reached, geometry);
        await outside.click();
        await child.waitFor({ state: 'hidden' });
        await open('keyboard');
        // Do not let the pointer from the previous journey change the active menu item.
        await page.mouse.move(1, 1);
        const menu = top(root);
        await menu.focus();
        const requiresSettledFocus = inline || label === 'context';
        const readKey = (key, activeLabel) => {
            return requiresSettledFocus ? pressAndWaitForActiveMenuItem(page, key, menu, activeLabel) : pressAndRead(page, key, menu);
        };
        const home = await readKey('Home', 'Files');
        const intended = inline ? 'ArrowDown' : dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
        const first = await readKey(intended, 'Open ' + label);
        const acceptedLogicalKey = await child.isVisible();
        if (strictRtl) assert.ok(acceptedLogicalKey, label + ' logical arrow must open');
        const alternateKey = intended === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
        if (!acceptedLogicalKey) {
            await pressAndRead(page, alternateKey, menu);
        }
        if (await child.isVisible()) {
            const end = await readKey('End', 'Open ' + label);
            await portrait(label + '-keyboard-open', page);
            observations[label] = { geometry, active: await paint(files), disabled: await paint(disabled), keyboardChild: await paint(child), end, home, first, acceptedLogicalKey };
            if (!inline && acceptedLogicalKey) {
                await page.keyboard.press(alternateKey);
                if (strictRtl) {
                    await child.waitFor({ state: 'hidden' });
                    await page.waitForFunction((selector) => {
                        const menu = document.querySelector(selector);
                        const active = document.getElementById(menu?.getAttribute('aria-activedescendant'));
                        return active?.getAttribute('aria-label') === 'Files' && document.activeElement === menu;
                    }, '#' + (await root.getAttribute('id')) + ' > ul');
                }
            }
            await escape();
        } else {
            observations[label] = { geometry, home, first, acceptedLogicalKey };
        }
        observe(label + ' logical open direction', acceptedLogicalKey, observations[label]);
        if (!inline) {
            const expected = dir === 'rtl' ? 'left' : 'right';
            if (strictRtl) {
                assert.equal(geometry.side, expected, label + ' should open toward inline-end');
                assert.equal(observations[label].active.transform, dir === 'rtl' ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none');
                const viewport = page.viewportSize();
                assert.ok(geometry.childBox.x >= 0 && geometry.childBox.x + geometry.childBox.width <= viewport.width);
            }
            observe(label + ' flyout on logical side when both sides have space', geometry.side === (dir === 'rtl' ? 'left' : 'right'), geometry);
        }
        await outside.click();
        await child.waitFor({ state: 'hidden' });
        if (!inline) {
            await root.waitFor({ state: 'hidden' });
        }
    }

    await verifyCascade('menubar', page.locator('#menubar'), async () => {}, true);
    const tier = page.locator('#popup-tier');
    const tierTrigger = page.locator('#tier-trigger');
    await verifyCascade('tier', tier, async (input) => {
        if (input === 'keyboard') {
            await tierTrigger.press('Enter');
        } else {
            await tierTrigger.click();
        }
        await tier.waitFor();
        const geometry = await tier.evaluate((element) => {
            const box = element.getBoundingClientRect();
            const anchor = document.querySelector('#tier-trigger').getBoundingClientRect();
            return { portal: !element.closest('.fixture'), topDelta: box.top - anchor.bottom, cssDirection: getComputedStyle(element).direction };
        });
        assert.ok(geometry.portal && Math.abs(geometry.topDelta) <= 4 && geometry.cssDirection === dir, JSON.stringify(geometry));
    }, false);
    const context = page.locator('#popup-context');
    const target = page.locator('#target');
    await verifyCascade('context', context, async () => {
        const offset = { x: 100, y: 8 };
        await target.click({ button: 'right', position: offset });
        await context.waitFor();
        const geometry = await context.evaluate((element, requested) => {
            const box = element.getBoundingClientRect();
            const anchor = document.querySelector('#target').getBoundingClientRect();
            return { portal: !element.closest('.fixture'), xDelta: box.left - anchor.left - requested.x, yDelta: box.top - anchor.top - requested.y, cssDirection: getComputedStyle(element).direction };
        }, offset);
        assert.ok(geometry.portal && Math.abs(geometry.xDelta) <= 3 && Math.abs(geometry.yDelta) <= 3 && geometry.cssDirection === dir, JSON.stringify(geometry));
    }, false);
    if (strictRtl) {
        const collisionSide = dir === 'rtl' ? 'right' : 'left';
        const placeAtEdge = (element, side) => {
            Object.assign(element.style, { position:'fixed', width:'100px', margin:'0', top:'330px', [side]:'3px' });
        };
        const targetSide = dir === 'rtl' ? 'left' : 'right';
        await tierTrigger.evaluate(placeAtEdge, targetSide);
        await tierTrigger.click();
        await tier.waitFor();
        const tierFiles = item(tier, 'Files');
        const tierChild = item(tier, 'Open tier');
        await tierFiles.locator('.p-menuitem-link').first().click();
        await tierChild.waitFor();
        const tierCollision = await flyout(tierFiles, tierChild);
        assert.equal(tierCollision.side, collisionSide);
        assert.ok((await paint(tierChild)).visibleInViewport);
        await portrait('tier-collision-flip', page);
        await outside.click();
        await tier.waitFor({ state: 'hidden' });

        await target.evaluate(placeAtEdge, targetSide);
        await target.click({ button:'right', position:{ x: dir === 'rtl' ? 8 : 90, y: 8 } });
        await context.waitFor();
        const contextFiles = item(context, 'Files');
        const contextChild = item(context, 'Open context');
        await contextFiles.locator('.p-menuitem-link').first().hover();
        await contextChild.waitFor();
        const contextCollision = await flyout(contextFiles, contextChild);
        assert.equal(contextCollision.side, collisionSide);
        assert.ok((await paint(contextChild)).visibleInViewport);
        await portrait('context-collision-flip', page);
        observations.collision = { tierCollision, contextCollision };
        await outside.click();
        await context.waitFor({ state: 'hidden' });
    }
    assert.deepEqual(errors, []);
    return { dir, frames, observations, methods, findings };
}

await runPackedAuraBrowser({ fixture, verify, name: 'visual-menu-cascades', useInstalledPackage: true, pageOptions: { viewport: { width: 1100, height: 900 } } });
