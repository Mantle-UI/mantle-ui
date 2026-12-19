/* Browser coverage for every documented Divider orientation, line type, and alignment. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import { createElement as h, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Divider } from '@mantle-ui/react/divider';
IMPORT_PRESET
const orientations = {
    horizontal: [undefined, 'left', 'center', 'right'],
    vertical: [undefined, 'top', 'center', 'bottom']
};
const types = ['solid', 'dashed', 'dotted'];
const rules = document.createElement('style');
rules.textContent = 'body{margin:0} #matrix{padding:18px;background:var(--mantle-content-background,#fff);color:var(--mantle-text-color,#202020);font:14px system-ui} #cases{display:grid;grid-template-columns:repeat(4,1fr);gap:10px} article{min-width:0;height:70px;display:grid;grid-template-rows:20px auto} .example{min-width:0;min-height:0;display:flex;align-items:center} .example.vertical{justify-content:center} .example.vertical>div{height:100%}';
document.head.append(rules);
function Cases() {
    const ref = useRef(null);
    const cases = Object.entries(orientations).flatMap(([layout, alignments]) =>
        types.flatMap((type) => alignments.map((align) => {
            const id = [layout, type, align ?? 'default'].join('-');
            return h('article', { key: id }, h('code', null, id), h('div', { className: 'example ' + layout },
                h(Divider, { id, layout, type, align }, 'Content')));
        }))
    );
    return h('section', { id: 'matrix' },
        h('div', { id: 'cases' }, ...cases),
        h('div', { className: 'example' }, h(Divider, { id: 'empty' })),
        h('div', { className: 'example' }, h(Divider, {
            id: 'custom', ref, align: 'left', className: 'consumer-divider', style: { marginLeft: '7px', justifyContent: 'flex-end' },
            pt: { root: { 'data-test-slot': 'root' }, content: { 'data-test-slot': 'content' } }
        }, 'Custom')),
        h(Divider, { id: 'unstyled', unstyled: true, className: 'consumer-divider', style: { marginLeft: '9px' } }, 'Unstyled'),
        h('button', { id: 'ref-check', onClick: (event) => {
            event.currentTarget.dataset.verified = String(ref.current.getElement().id === 'custom' && ref.current.props.align === 'left');
        } }, 'Verify ref')
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Cases)));
`;

const lineAxes = { horizontal: 'borderTop', vertical: 'borderLeft' };

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    const matrix = page.locator('#matrix');
    await matrix.waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#ref-check').click();
    assert.equal(await page.locator('#ref-check').getAttribute('data-verified'), 'true');
    assert.equal(await page.locator('#custom').getAttribute('data-test-slot'), 'root');
    assert.equal(await page.locator('#custom [data-test-slot="content"]').textContent(), 'Custom');
    assert.match(await page.locator('#custom').evaluate((node) => [node.style.marginLeft, getComputedStyle(node).justifyContent, node.classList.contains('consumer-divider')].join('|')), /^7px\|(?:flex|flow)-end\|true$/);
    assert.equal(await page.locator('#unstyled').evaluate((node) => [node.style.marginLeft, node.classList.contains('consumer-divider'), node.classList.contains('p-divider')].join('|')), '9px|true|false');
    assert.equal(await page.locator('#empty').textContent(), '');
    assert.equal(await page.locator('#empty').getAttribute('aria-orientation'), 'horizontal');
    const lines = await page.locator('#cases [role="separator"]').evaluateAll((nodes, axes) =>
        nodes.map((node) => {
            const [orientation, type, align] = node.id.split('-');
            const axis = axes[orientation];
            const style = getComputedStyle(node);
            const line = getComputedStyle(node, '::before');
            const gap = orientation === 'horizontal' ? style.justifyContent : style.alignItems;
            const rect = node.getBoundingClientRect();
            const content = node.firstElementChild.getBoundingClientRect();
            const at = orientation === 'horizontal' ? (content.x + content.width / 2 - rect.x) / rect.width : (content.y + content.height / 2 - rect.y) / rect.height;
            return { id: node.id, orientation, type, align, gap, at: Math.round(at * 100), style: line[axis + 'Style'], width: line[axis + 'Width'], color: line[axis + 'Color'], aria: node.getAttribute('aria-orientation') };
        }), lineAxes);
    assert.equal(lines.length, 24);
    const failures = [];
    for (const line of lines) {
        const { id, orientation, type, align, at } = line;
        assert.equal(line.aria, orientation, id + ' semantic orientation');
        if (line.style !== type || parseFloat(line.width) <= 0) failures.push({ id, expected: type, actual: line.style, width: line.width });
        const position = align === 'center' || (orientation === 'vertical' && align === 'default') ? [48, 52] : align === 'top' || align === 'left' || align === 'default' ? [0, 48] : [52, 100];
        const alignment = position[0] === 48 ? /^center$/ : position[0] === 0 ? /^(?:flex|flow)-start$/ : /^(?:flex|flow)-end$/;
        if (!alignment.test(line.gap) || at < position[0] || at > position[1]) failures.push({ id, expectedPosition: position, actualPosition: at });
    }
    await page.locator('#ref-check').evaluate((node) => node.blur());
    // Give the test canvas the Divider's rendered surface and foreground in both paths.
    // Avoid comparing inherited document styles or the native harness button.
    await matrix.evaluate((box) => {
        const sample = getComputedStyle(box.querySelector('.p-divider-content'));
        const fill = sample.backgroundColor;
        const foreground = sample.color;
        if (fill !== 'transparent' && fill !== 'rgba(0, 0, 0, 0)') {
            box.style.backgroundColor = fill;
            box.style.color = foreground;
        }
        box.querySelector('#ref-check').hidden = true;
    });
    await page.mouse.move(0, 0);
    const frame = [theme, mode, scheme, 'divider'].join('-') + '.png';
    if (process.env.MANTLE_TEST_SCREENSHOTS) {
        await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
        await matrix.screenshot({ path: join(process.env.MANTLE_TEST_SCREENSHOTS, frame), animations: 'disabled' });
    }
    return { lines, failures, screenshot: process.env.MANTLE_TEST_SCREENSHOTS ? frame : null };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'divider-matrix', pageOptions: { viewport: { width: 1100, height: 750 } } });
const issues = report.flatMap(({ theme, mode, scheme, failures }) => failures.map((failure) => ({ theme, mode, scheme, ...failure })));
console.log(JSON.stringify({ contexts: report.length, issues }));
assert.deepEqual(issues, []);
for (const row of report.filter(({ mode }) => mode === 'static')) {
    const counterpart = report.find(({ theme, mode, scheme }) => theme === row.theme && mode === 'runtime' && scheme === row.scheme);
    assert.ok(counterpart, row.theme + ' runtime counterpart');
    assert.deepEqual(counterpart.lines, row.lines, row.theme + ' ' + row.scheme + ' geometry and paint');
}