import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(screenshots, 'Set MANTLE_TEST_SCREENSHOTS for Accordion API captures.');
await mkdir(screenshots, { recursive: true });

const fixture = `
import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Accordion, AccordionTab } from '@mantle-ui/react/accordion';
IMPORT_PRESET
const testStyle = document.createElement('style');
testStyle.textContent = 'body{margin:0} #scene{box-sizing:border-box;padding:20px;max-width:760px;margin:auto;font:16px system-ui;color:var(--mantle-text-color,#202020);background:var(--mantle-surface-card,#fff);color-scheme:light} #scene h2{font-size:18px;margin:12px 0 8px} #scene button{font:inherit;color:#111;background:#ddd;border:1px solid #444;border-radius:4px;padding:4px 8px} #scene a.consumer-accordion-action{color:inherit;text-decoration:underline} #scene .consumer-accordion-tab{padding:10px;border:1px dotted currentColor;margin-bottom:8px} #scene svg[data-custom-icon]{flex:none;vertical-align:middle}';
document.head.append(testStyle);
const data = (id) => ({ headerAction: { 'data-header': id }, headerIcon: { 'data-pt-icon': id } });
const svg = ({ iconProps, selected }) => h('svg', { ...iconProps, viewBox: '0 0 16 16', width: 16, height: 16, 'data-custom-icon': selected ? 'collapse' : 'expand', 'data-selected': String(selected) },
 h('path', { stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', d: selected ? 'M3 8h10' : 'M3 8h10M8 3v10' }));
const namedTab = (name, id, options = {}, children = id+' panel') => h(AccordionTab, { key:id,header:name,pt:data(id),...options }, children);
const theme = PRESET, themeConfig = theme;
const styled = h(Accordion, {id:'custom',expandIcon:svg,collapseIcon:svg},
 namedTab('Skip by Tab', 'skip', {tabIndex:-1}), namedTab('Priority header', 'priority', {tabIndex:3}),
 namedTab('Disabled priority', 'disabled', {tabIndex:1,disabled:true}), namedTab('Ordinary header', 'ordinary'));
const plainTab = (id, name, options={}, children) => namedTab(name,id,{...options,className:'consumer-accordion-tab',pt:{...data(id),headerAction:{'data-header':id,className:'consumer-accordion-action'}}},children);
const plain = h(Accordion, {id:'plain',unstyled:true,expandIcon:svg,collapseIcon:svg},
 plainTab('plain-first','Unstyled component'),plainTab('plain-second','Second unstyled tab'));
const nested = h(Accordion,{id:'mixed-child',expandIcon:svg,collapseIcon:svg},namedTab('Styled nested child','mixed-nested'));
const mixed = h(Accordion, {id:'mixed',expandIcon:svg,collapseIcon:svg},
 plainTab('only-unstyled','Only this tab is unstyled',{unstyled:true},h('div',null,h('p',null,'only-unstyled panel'),nested)),namedTab('Styled sibling','mixed-styled'));
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,cssTransition:false,ripple:false}},
 h('main',{id:'scene'},h('button',{id:'before',type:'button'},'Before ordinary Tab'),
 h('h2',null,'Custom expanded and collapsed icons'),styled,h('h2',null,'Unstyled accordion API'),plain,h('h2',null,'Tab-specific unstyled API'),mixed)));
`;

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const header = (page, id) => page.locator('[data-header="' + id + '"]');

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const checks = [];
    const images = [];
    const frameHashes = {};
    const same = (name, actual, expected) => {
        checks.push(name);
        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };
    const photo = async (label) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        const bytes = await page.locator('#scene').screenshot({ path: join(screenshots, file), animations: 'disabled' });
        images.push(file);
        frameHashes[label] = hash(bytes);
    };
    const icon = (target) => target.locator('[data-custom-icon]');
    const focused = () => page.evaluate(() => document.activeElement?.dataset.header ?? document.activeElement?.id);
    const classes = (target, excludedRootId = null) =>
        target.evaluate((root, excluded) => {
            const nodes = [root, ...root.querySelectorAll('[class]')];
            const nested = excluded ? root.querySelector('#' + excluded) : null;

            return nodes
                .filter((node) => !nested || !nested.contains(node))
                .flatMap((node) => [...node.classList])
                .filter((name) => name.startsWith('p-accordion') || name.startsWith('p-toggleable-content'));
        }, excludedRootId);
    const glyphs = async (target) =>
        icon(target).evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return { kind: element.dataset.customIcon, selected: element.dataset.selected, hidden: element.getAttribute('aria-hidden'), slot: element.dataset.ptIcon, width: bounds.width, height: bounds.height };
        });
    page.on('pageerror', (error) => findings.push({ name: 'browser console error', actual: error.message }));
    await page.goto(url);
    const priority = header(page, 'priority');
    const skip = header(page, 'skip');
    const disabled = header(page, 'disabled');
    const ordinary = header(page, 'ordinary');
    const plain = header(page, 'plain-first');
    const mixed = header(page, 'only-unstyled');
    await priority.waitFor();
    const canvas = await page.locator('#scene').evaluate((node) => {
        const heading = node.querySelector('[data-header="priority"]');
        const natural = getComputedStyle(node).backgroundColor;
        const preview = getComputedStyle(heading);

        // Align only the fixture canvas and headings to the rendered panel's theme.
        // Leave Accordion styles untouched; record the original canvas separately.
        if (preview.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            node.style.backgroundColor = preview.backgroundColor;
        }

        node.style.color = preview.color;

        return { natural, comparison: getComputedStyle(node).backgroundColor };
    });

    same('nondefault DOM tabIndex and disabled suppression', await Promise.all([skip, priority, disabled, ordinary].map((target) => target.getAttribute('tabindex'))), ['-1', '3', '-1', '0']);
    same('custom expand icon is visible, decorative and receives header PT', await glyphs(priority), { kind: 'expand', selected: 'false', hidden: 'true', slot: 'priority', width: 16, height: 16 });
    await page.keyboard.press('Tab');
    same('positive custom tab index participates first in real Tab order', await focused(), 'priority');
    await page.keyboard.press('Enter');
    await page.getByText('priority panel').waitFor({ state: 'visible' });
    same('priority header opens through keyboard', await priority.getAttribute('aria-expanded'), 'true');
    same('custom collapse icon retains layout, decorative semantics and header PT', await glyphs(priority), { kind: 'collapse', selected: 'true', hidden: 'true', slot: 'priority', width: 16, height: 16 });
    await photo('custom-icons-and-focus');
    await page.keyboard.press('Tab');
    same('normal document order resumes after positive tab index', await focused(), 'before');
    await page.keyboard.press('Tab');
    same('real Tab skips negative and disabled tab indices', await focused(), 'ordinary');
    await skip.focus();
    same('negative tab index is still programmatically focusable', await focused(), 'skip');
    await priority.click();
    same('pointer collapse restores custom expand icon', (await glyphs(priority)).kind, 'expand');
    await disabled.click({ force: true });
    same('disabled positive index never expands via pointer', await disabled.getAttribute('aria-expanded'), 'false');
    same('disabled tab exposes ARIA state', await disabled.getAttribute('aria-disabled'), 'true');

    await plain.focus();
    await page.keyboard.press('Enter');
    await page.getByText('plain-first panel').waitFor({ state: 'visible' });
    same('unstyled Accordion retains keyboard expansion', await plain.getAttribute('aria-expanded'), 'true');
    same('unstyled Accordion retains custom icon and consumer PT heading class', [(await glyphs(plain)).kind, await plain.evaluate((node) => node.classList.contains('consumer-accordion-action'))], ['collapse', true]);
    same('unstyled Accordion does not add built-in Accordion classes to root or tabs', [await page.locator('#plain').evaluate((node) => node.classList.contains('p-accordion')), await classes(page.locator('#plain'))], [false, []]);
    const panelId = await plain.getAttribute('aria-controls');
    same('unstyled Accordion links header to labelled content region', await page.locator('#' + panelId).getAttribute('aria-labelledby'), await plain.getAttribute('id'));
    await mixed.click();
    await page.getByText('only-unstyled panel').waitFor({ state: 'visible' });
    same('single unstyled AccordionTab retains the ordinary Accordion root', await page.locator('#mixed').evaluate((node) => node.classList.contains('p-accordion')), true);
    same('single unstyled AccordionTab keeps its styled sibling styled', await header(page, 'mixed-styled').evaluate((node) => node.classList.contains('p-accordion-header-link')), true);
    same('single unstyled AccordionTab has no built-in header/content classes', await classes(mixed.locator('xpath=../..'), 'mixed-child'), []);
    same('nested Accordion stays styled inside a tab that opts out', await header(page, 'mixed-nested').evaluate((node) => node.classList.contains('p-accordion-header-link')), true);
    await mixed.focus();
    await page.keyboard.press('ArrowDown');
    same('ArrowDown crosses from unstyled to styled sibling', await focused(), 'mixed-styled');
    await page.keyboard.press('ArrowUp');
    same('ArrowUp crosses from styled to unstyled sibling', await focused(), 'only-unstyled');
    await header(page, 'mixed-nested').click();
    await page.getByText('mixed-nested panel').waitFor({ state: 'visible' });
    same('nested child opens without collapsing the unstyled parent', [await header(page, 'mixed-nested').getAttribute('aria-expanded'), await mixed.getAttribute('aria-expanded')], ['true', 'true']);
    await page.mouse.move(1, 1);
    await photo('unstyled-and-styled-tabs');
    return { checks, findings, images, frameHashes, canvas };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'accordion-api-states', pageOptions: { viewport: { width: 1000, height: 860 } } });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));
const parity = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const next = report.find(({ theme, mode, scheme }) => theme === base.theme && scheme === base.scheme && mode === 'runtime');
        assert.ok(next, base.theme + ' needs runtime counterpart');
        return { theme: base.theme, scheme: base.scheme, differences: Object.keys(base.frameHashes).filter((frame) => base.frameHashes[frame] !== next.frameHashes[frame]) };
    });
console.log(JSON.stringify({ contexts: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), findings, parity }));
assert.equal(findings.length, 0);
