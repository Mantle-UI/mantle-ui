/* Compare Quill's actual Editor paints between packed static CSS and MantleProvider. */
import assert from 'node:assert/strict';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Editor } from '@mantle-ui/react/editor';
IMPORT_PRESET
const fields = [
    h(Editor, { id: 'editor', key: 'edit', value: '<p>Hello Editor</p>', onLoad: quill => { window.editor = quill; } }),
    h(Editor, { id: 'read-only', key: 'read', value: '<p>Read only</p>', readOnly: true }),
    h(Editor, { id: 'empty', key: 'empty', placeholder: 'Type here' })
];
createRoot(document.querySelector('#app')).render(h(MantleProvider, { value: { theme: PRESET, cssTransition: false } }, fields));
`;

const selectors = [
    '#editor .ql-toolbar',
    '#editor .ql-bold',
    '#editor .ql-bold .ql-stroke',
    '#editor .ql-picker-label',
    '#editor .ql-picker-options',
    '#editor .ql-container',
    '#editor .ql-editor',
    '#read-only',
    '#read-only .ql-editor',
    '#empty .ql-editor::before'
];
const properties = ['color', 'stroke', 'fill', 'opacity', 'outlineColor', 'outlineWidth', 'backgroundColor', 'borderColor', 'fontFamily', 'fontSize', 'lineHeight', 'height', 'width', 'padding', 'borderWidth', 'display', 'visibility'];

const capture = (page) =>
    page.evaluate(
        ({ selectors, properties }) =>
            Object.fromEntries(
                selectors.map((fullSelector) => {
                    const [selector, pseudo] = fullSelector.split('::');
                    const element = document.querySelector(selector);
                    const style = getComputedStyle(element, pseudo ? '::' + pseudo : undefined);
                    const rect = element.getBoundingClientRect();

                    return [fullSelector, { rect: [rect.x, rect.y, rect.width, rect.height], ...Object.fromEntries(properties.map((property) => [property, style[property]])) }];
                })
            ),
        { selectors, properties }
    );

const toolbar = selectors[0];

const report = await runPackedAuraBrowser({
    name: 'editor-delivery-parity',
    fixture,
    pageOptions: { viewport: { width: 1000, height: 900 } },
    useInstalledPackage: process.env.MANTLE_TEST_INSTALLED_PACKAGE === '1',
    verify: async (page, url, mode, scheme, theme) => {
        await page.goto(url);
        await page.waitForFunction(() => window.editor && document.querySelector('#read-only .ql-editor') && document.querySelector('#empty .ql-editor'));
        await page.evaluate(() => document.fonts.ready);
        // The Provider styles its scope, not the consumer document canvas.
        await page.addStyleTag({ content: 'body { background: white; color: black; }' });
        assert.equal(await page.locator('#editor .ql-editor').getAttribute('contenteditable'), 'true');
        assert.equal(await page.locator('#read-only .ql-editor').getAttribute('contenteditable'), 'false');

        const screenshot = async (label) => {
            if (process.env.MANTLE_TEST_SCREENSHOTS) {
                await page.locator('#app').screenshot({ path: path.join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, scheme, mode, label].join('-') + '.png') });
            }
        };
        const idle = await capture(page);
        await screenshot('idle');
        assert.equal(idle[toolbar].borderWidth, '0px 0px 1px', 'Default Snow borders must not hide preset styling.');
        const button = page.locator('#editor .ql-bold');
        await button.hover();
        const hover = await capture(page);
        await screenshot('hover');
        assert.notEqual(hover[selectors[2]].stroke, idle[selectors[2]].stroke, 'The preset should paint the actual hover state.');

        await page.mouse.move(998, 898);
        const pickerLabel = page.locator('#editor .ql-header .ql-picker-label');
        await pickerLabel.focus();
        for (let tabs = 0; tabs < 10 && !(await button.evaluate((element) => element === document.activeElement)); tabs++) {
            await page.keyboard.press('Tab');
        }
        assert.equal(await button.evaluate((element) => element.matches(':focus-visible')), true);
        const focus = await capture(page);
        await screenshot('focus');

        await page.evaluate(() => window.editor.setSelection(0, 5));
        await button.click();
        await page.mouse.move(998, 898);
        await page.waitForFunction(() => document.querySelector('#editor .ql-bold').classList.contains('ql-active'));
        const pressed = await capture(page);
        await screenshot('pressed');

        await pickerLabel.click();
        await page.waitForFunction(() => document.querySelector('#editor .ql-header.ql-picker').classList.contains('ql-expanded'));
        const picker = await capture(page);
        await screenshot('picker');
        const options = page.locator('#editor .ql-header .ql-picker-item');
        const optionsAreReachable = await options.evaluateAll((items) =>
            items.map((item) => {
                const rect = item.getBoundingClientRect();
                const top = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);

                return item.contains(top);
            })
        );

        assert.ok(optionsAreReachable.length > 0 && optionsAreReachable.every(Boolean), 'Every heading must be reachable over the next editor.');
        await options.last().click();
        assert.equal(await pickerLabel.getAttribute('aria-expanded'), 'false');
        // Applications can opt into a named static theme layer and put their own rules after it.
        if (mode === 'static') {
            await page.evaluate((name) => {
                const link = document.querySelector('link[href="/' + name + '.css"]');
                const style = document.createElement('style');
                style.textContent = '@layer primereact, mantle-test, app-test; @import url("/' + name + '.css") layer(mantle-test);';
                document.head.prepend(style);
                link.sheet.disabled = true;
            }, theme);
            await page.waitForFunction(() => getComputedStyle(document.querySelector('#editor .ql-toolbar')).borderWidth === '0px 0px 1px');
            const layered = await capture(page);
            assert.equal(layered[toolbar].borderColor, idle[toolbar].borderColor, 'Named imports must not resurrect the default Snow border.');
            await page.addStyleTag({ content: '@layer app-test { #editor .ql-toolbar { border-bottom-color: rgb(239, 31, 77); } }' });
        } else {
            await page.addStyleTag({ content: '#editor .ql-toolbar { border-bottom-color: rgb(239, 31, 77); }' });
        }

        assert.equal(await page.locator(toolbar).evaluate((element) => getComputedStyle(element).borderBottomColor), 'rgb(239, 31, 77)');

        return { idle, hover, focus, pressed, picker };
    }
});

for (const { theme, scheme, mode, engine, archiveSha256, ...paints } of report.filter(({ mode }) => mode === 'static')) {
    const {
        theme: runtimeTheme,
        scheme: runtimeScheme,
        mode: runtimeMode,
        engine: runtimeEngine,
        archiveSha256: runtimeSha,
        ...runtimePaints
    } = report.find((result) => result.mode === 'runtime' && result.theme === theme && result.scheme === scheme);
    assert.deepEqual(paints, runtimePaints, theme + ' ' + scheme + ': Editor paints must match in static CSS and runtime.');
}
