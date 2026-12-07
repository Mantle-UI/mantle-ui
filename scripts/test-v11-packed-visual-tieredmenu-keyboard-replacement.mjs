/* Exercise TieredMenu keyboard and popup state from a packed consumer. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useMemo, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { TieredMenu } from '@mantle-ui/react/tieredmenu';",
    'IMPORT_PRESET',
    'const scenarios = new URLSearchParams(location.hash.slice(1));',
    "document.documentElement.dir = scenarios.get('dir') || 'ltr';",
    "document.body.style.cssText = 'padding:48px 260px;background:#888;';",
    'function App() {',
    '    const [replacement, setReplacement] = useState(false);',
    "    const [activated, setActivated] = useState('');",
    '    const api = useRef(null);',
    "    const suffix = replacement ? ' new' : ' old';",
    "    const custom = scenarios.has('custom');",
    '    const leaf = (label, disabled = false) => ({ label, disabled, command: () => setActivated(label) });',
    "    const model = useMemo(() => replacement && scenarios.has('remove') ? [leaf('Terminal')] : [",
    "        { ...(custom ? {id: 'files-root'} : {}), label: 'Files' + suffix, items: [",
    "            leaf('Disabled' + suffix, true),",
    "            { label: 'Export' + suffix, items: [leaf('PDF' + suffix), leaf('CSV' + suffix)] },",
    "            leaf('Open' + suffix)",
    '        ] },',
    "        { label: 'Locked root', disabled:true, items:[leaf('Locked descendant')] },",
    "        leaf('Help')",
    '    ], [replacement]);',
    '    window.replaceTieredFixture = () => setReplacement(true);',
    "    const inline = scenarios.has('inline');",
    "    return h('section', { id: 'host' },",
    "        h('button', { id: 'trigger', onClick: event => api.current.toggle(event) }, 'Open menu'),",
    "        h(TieredMenu, { id:'tiered-audit', model, ref:api, popup:!inline, ...(inline ? {} : { appendTo:document.getElementById('portal') }) }),",
    "        h('button', { id:'outside' }, 'Outside'), h('output', {id:'activated'}, activated));",
    '}',
    "document.body.append(Object.assign(document.createElement('div'), {id:'portal'}));",
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));"
].join('\n');

const row = (page, label) =>
    page
        .locator('#tiered-audit li')
        .filter({ has: page.getByText(label, { exact: true }) })
        .locator('xpath=self::*[@aria-label=' + JSON.stringify(label) + ']');
const focused = (menu) =>
    menu.evaluate((el) => {
        const id = el.getAttribute('aria-activedescendant');
        const active = id && el.ownerDocument.getElementById(id);
        return { id, label: active?.getAttribute('aria-label') ?? null, rootFocus: el.ownerDocument.activeElement === el };
    });

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const frames = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const dir = process.env.MANTLE_TEST_DIRECTION || 'ltr';
    const openArrow = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const closeArrow = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const popup = page.locator('#tiered-audit');
    const menu = popup.locator('ul[role]').first();
    const trigger = page.locator('#trigger');
    const output = page.locator('#activated');
    const screenshotDir = process.env.MANTLE_TEST_SCREENSHOTS;
    if (screenshotDir) {
        await mkdir(screenshotDir, { recursive: true });
    }
    const screenshot = async (label) => {
        if (screenshotDir) {
            const path = join(screenshotDir, [theme, scheme, mode, dir, label].join('-') + '.png');
            await page.screenshot({ path, animations: 'disabled' });
            frames.push(path);
        }
    };
    const check = (label, actual, expected) => {
        if (actual !== expected) {
            findings.push({ label, actual, expected });
        }
    };
    const tick = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const open = async (hash = '') => {
        await page.goto(url + '/#dir=' + dir + hash);
        await page.reload();
        await trigger.waitFor();
        await page.evaluate(() => document.fonts.ready);
        if (!hash.includes('inline')) {
            await trigger.click();
        } else {
            await menu.focus();
        }
        await popup.waitFor();
        await tick();
    };
    const state = async () => {
        await tick();
        return await focused(menu);
    };
    await open();
    assert.equal(await popup.evaluate((el) => el.parentElement.id), 'portal');
    check('initial popup focus', (await state()).label, 'Files old');
    await page.keyboard.press('ArrowDown');
    check('skip disabled root', (await state()).label, 'Help');
    await page.keyboard.press('ArrowUp');
    check('skip disabled root backwards', (await state()).label, 'Files old');
    await row(page, 'Files old').getByText('Files old', { exact: true }).click();
    check('click opens submenu', await row(page, 'Files old').getAttribute('aria-expanded'), 'true');
    await screenshot('popup-open');
    await row(page, 'Files old').getByText('Files old', { exact: true }).click();
    check('second click closes submenu', await row(page, 'Files old').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press(openArrow);
    check('submenu entry skips disabled first child', (await state()).label, 'Export old');
    await page.keyboard.press(openArrow);
    check('nested entry', (await state()).label, 'PDF old');
    await screenshot('nested-open');
    await page.keyboard.press(closeArrow);
    check('nested close returns focus to parent', (await state()).label, 'Export old');
    await page.keyboard.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    check('Escape restores popup trigger focus', await trigger.evaluate((el) => el === document.activeElement), true);
    await open('&custom=1');
    check('custom item id resolves active descendant', (await state()).id, 'files-root');
    await page.keyboard.press('Enter');
    check('Enter opens custom ID item', await row(page, 'Files old').getAttribute('aria-expanded'), 'true');
    await open('&remove=1');
    await page.keyboard.press(openArrow);
    await state();
    await page.keyboard.press(openArrow);
    check('remove prerequisite has nested focus', (await state()).label, 'PDF old');
    await page.evaluate(() => window.replaceTieredFixture());
    await row(page, 'Terminal').waitFor();
    check('removed branch focuses valid root row', (await state()).label, 'Terminal');
    await screenshot('replacement-removed-branch');
    await page.keyboard.press('Enter');
    check('removed branch still accepts keyboard command', await output.textContent(), 'Terminal');
    await open();
    await page.keyboard.press(openArrow);
    await state();
    await page.keyboard.press(openArrow);
    await state();
    await page.evaluate(() => window.replaceTieredFixture());
    await row(page, 'PDF new').waitFor();
    check('model swap keeps corresponding leaf focus', (await state()).label, 'PDF new');
    await page.keyboard.press('ArrowDown');
    check('model swap reads current leaf siblings', (await state()).label, 'CSV new');
    await page.keyboard.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    await open('&inline=1');
    await page.keyboard.press(openArrow);
    await state();
    await page.keyboard.press(openArrow);
    await state();
    await page.keyboard.press('Escape');
    check('inline Escape resets to root focus', (await state()).label, 'Files old');
    check('inline Escape closes open submenu', await row(page, 'Files old').getAttribute('aria-expanded'), 'false');
    await screenshot('inline-escape');
    assert.deepEqual(errors, []);
    if (process.env.MANTLE_TEST_ASSERT_TIEREDMENU === '1') {
        assert.deepEqual(findings, []);
    }
    return { dir, frames, findings };
}

await runPackedAuraBrowser({ fixture, verify, name: 'visual-tieredmenu-keyboard-replacement', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 1040, height: 640 } } });
