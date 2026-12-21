import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const out = process.env.MANTLE_TEST_SCREENSHOTS;
const executable = process.env.MANTLE_TEST_BROWSER;
assert.ok(out, 'Set MANTLE_TEST_SCREENSHOTS to local evidence directory');
assert.ok(executable && existsSync(executable) && !/msedge|\bedge\b/i.test(executable), 'Set the exact Chrome executable');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(out, { recursive: true });

const fixture = [
    "import { createElement as h, Fragment, useRef, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { version as domVersion } from 'react-dom';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { Tag } from '@mantle-ui/react/tag';",
    'IMPORT_PRESET',
    String.raw`
const severities = [null, 'success', 'info', 'warning', 'danger', 'secondary', 'contrast'];
const css = document.createElement('style');
css.textContent = 'body{margin:0} #tag-card-audit{width:860px;font:14px/1.45 system-ui} .audit-section{display:flow-root;box-sizing:border-box;padding:20px;background:var(--audit-surface);color:var(--audit-text)} .audit-title{margin:0 0 16px;font:600 19px/1.4 system-ui} .tag-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px} .tag-case{display:flex;align-items:center;gap:4px;min-height:44px} .tag-extras{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px} .card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:16px} #tag-card-audit .consumer-style,#tag-card-audit .consumer-tag{border:1px dashed currentColor;padding:5px} #card-structured img{display:block;max-height:100px;object-fit:cover}';
document.head.append(css);
const mark = props => h('svg', { ...props, viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true' }, h('path', { d: 'M 2 8 L 6 12 L 14 4', stroke: 'currentColor', strokeWidth: 2, fill: 'none' }));
const image = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="106"><rect width="480" height="106" fill="#245f88"/><path fill="#4b99a9" d="M0 106 L140 18 L230 106 L310 40 L480 106Z"/></svg>');
const cardSlots = ['root', 'header', 'body', 'title', 'subTitle', 'content', 'footer'];
const sections = ['header', 'title', 'subTitle', 'content', 'footer'];
const slots = key => Object.fromEntries(cardSlots.map(part => [part, ({ props }) => ({ 'data-card-slot': key + '-' + part, 'data-owner': props.id })]));
const sectionId = (props, part) => props.id + '-' + part;
function Fixture() {
    const tagRef = useRef(null);
    const bareTagRef = useRef(null);
    const cardRef = useRef(null);
    const bareCardRef = useRef(null);
    window.auditRefs = { tagRef, bareTagRef, cardRef, bareCardRef };
    const variants = severities.flatMap(severity => [false, true].flatMap(rounded => [false, true].map(withIcon => {
        const key = [severity || 'default', rounded ? 'pill' : 'regular', withIcon ? 'icon' : 'text'].join('-');
        const label = severity || 'default';
        return h('div', { className: 'tag-case', key }, h(Tag, { 'data-case': key, severity, rounded, icon: withIcon ? ({ iconProps }) => mark(iconProps) : undefined, value: label }));
    })));
    return h('main', { id: 'tag-card-audit', 'data-react': version, 'data-react-dom': domVersion },
        h('section', { id: 'tag-audit', className: 'audit-section' }, h('h2', { className: 'audit-title' }, 'Tag severities and content'),
            h('div', { className: 'tag-grid' }, variants),
            h('div', { className: 'tag-extras' },
                h(Tag, { id: 'tag-pt', ref: tagRef, role: 'status', 'aria-label': 'Queued status', className: 'consumer-tag', icon: ({ iconProps }) => mark(iconProps), value: h('strong', null, 'Queued'), ptOptions: { mergeSections: true, mergeProps: true }, pt: { root: { className: 'tag-custom-pt', 'data-tag-root': 'yes' }, icon: { 'data-tag-icon': 'yes' }, value: ({ props }) => ({ 'data-tag-value': props.id }) } }, h('span', null, 'details')),
                h(Tag, { id: 'tag-string-icon', value: 'String icon', icon: 'mi mi-check', pt: { icon: { 'data-tag-icon': 'string', 'aria-hidden': true } } }),
                h(Tag, { id: 'tag-node-icon', value: 'Node icon', icon: h('span', { 'data-node-icon': 'yes', 'aria-hidden': true }, '+') }),
                h(Tag, { id: 'tag-child-zero' }, 0),
                h(Tag, { id: 'tag-value-zero', value: 0 }),
                h(Tag, { id: 'tag-empty', value: null }, h(Fragment, null, false, null, '')),
                h(Tag, { id: 'tag-plain', ref: bareTagRef, unstyled: true, value: 'Unstyled tag', rounded: true, severity: 'success', className: 'consumer-style', pt: { root: { 'data-tag-root': 'plain' }, value: { 'data-tag-value': 'plain' } } })
            )
        ),
        h('section', { id: 'card-audit', className: 'audit-section' }, h('h2', { className: 'audit-title' }, 'Card layout and content'),
            h('div', { className: 'card-grid' },
                h(Card, { id: 'card-structured', ref: cardRef, role: 'region', 'aria-label': 'Summary card', className: 'consumer-style', ptOptions: { mergeSections: true, mergeProps: true }, pt: { ...slots('structured'), root: { className: 'card-custom-pt', 'data-card-slot': 'structured-root' } },
                    header: props => h('img', { id: sectionId(props, 'image'), src: image, alt: 'Abstract hills' }),
                    title: props => h('strong', { id: sectionId(props, 'heading') }, 'Summary title'),
                    subTitle: props => h('span', { id: sectionId(props, 'subtitle') }, 'Summary subtitle'),
                    footer: props => h('span', { id: sectionId(props, 'footnote') }, 'Summary footer') },
                    h('p', null, 'Summary content')),
                h(Card, { id: 'card-zero', header: 0, title: 0, subTitle: 0, footer: 0, pt: slots('zero') }, 0),
                h(Card, { id: 'card-plain', ref: bareCardRef, unstyled: true, className: 'consumer-style', pt: slots('plain'), header: h('span', null, 'Plain header'), title: 'Plain title', subTitle: 'Plain subtitle', footer: 'Plain footer', role: 'region', 'aria-label': 'Unstyled card' }, 'Plain content'),
                h(Card, { id: 'card-absent', header: false, title: null, subTitle: '', footer: undefined, pt: slots('absent') }, false)
            )
        )
    );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme:PRESET, cssTransition:false } }, h(Fixture)));
`
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const root = page.locator('#tag-card-audit');
    await root.waitFor();
    assert.match(await root.getAttribute('data-react'), /^19\./);
    assert.match(await root.getAttribute('data-react-dom'), /^19\./);
    await page.getByRole('img', { name: 'Abstract hills' }).evaluate(img => img.decode());
    await page.evaluate(() => document.fonts.ready);
    const canvas = await root.evaluate(element => {
        const style = getComputedStyle(element.querySelector('[data-case]'));
        const token = name => style.getPropertyValue(name).trim();
        const ground = token('--mantle-surface-ground');
        const foreground = token('--mantle-text-color');
        element.style.setProperty('--audit-surface', ground);
        element.style.setProperty('--audit-text', foreground);
        document.body.style.backgroundColor = ground;
        document.body.style.color = foreground;
        return { ground, foreground };
    });
    assert.ok(canvas.ground && canvas.foreground, JSON.stringify(canvas));
    const cases = await page.locator('[data-case]').evaluateAll(nodes => {
        const colorContext = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const read = color => {
            colorContext.clearRect(0, 0, 1, 1);
            colorContext.fillStyle = color;
            colorContext.fillRect(0, 0, 1, 1);
            return [...colorContext.getImageData(0, 0, 1, 1).data];
        };
        const composite = (fg, bg) => fg.slice(0, 3).map((value, i) => (value * fg[3] + bg[i] * (255 - fg[3])) / 255);
        const luminance = rgb => rgb.reduce((sum, value, i) => {
            const x = value / 255;
            return sum + [0.2126, 0.7152, 0.0722][i] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
        }, 0);
        const middle = ({ top, bottom }) => (top + bottom) / 2;
        return nodes.map(tag => {
            const variant = tag.dataset.case;
            const label = tag.querySelector('.p-tag-value');
            const icon = tag.querySelector('svg');
            const style = getComputedStyle(tag);
            const color = getComputedStyle(label).color;
            const ground = getComputedStyle(tag.closest('.audit-section')).backgroundColor;
            const bg = composite(read(style.backgroundColor), read(ground));
            const values = [luminance(bg), luminance(composite(read(color), bg))].sort((a, b) => b - a);
            const center = middle(tag.getBoundingClientRect());
            return { variant, color, background: style.backgroundColor, ground, ratio: (values[0] + 0.05) / (values[1] + 0.05), rounded: tag.classList.contains('p-tag-rounded'), radius: style.borderTopLeftRadius, label: label.textContent, hasIcon: Boolean(icon), labelGap: Math.abs(center - middle(label.getBoundingClientRect())), iconGap: icon ? Math.abs(center - middle(icon.getBoundingClientRect())) : null };
        });
    });
    assert.equal(cases.length, 28);
    for (const test of cases) {
        assert.ok(test.labelGap <= 1.25 && (test.iconGap == null || test.iconGap <= 1.25), JSON.stringify(test));
        assert.equal(test.hasIcon, test.variant.endsWith('-icon'));
        assert.equal(test.rounded, test.variant.includes('-pill-'));
        if (test.rounded) assert.ok(parseFloat(test.radius) >= 100, JSON.stringify(test));
        assert.equal(test.label, test.variant.split('-')[0]);
    }
    assert.equal(await page.locator('#tag-pt').getAttribute('aria-label'), 'Queued status');
    assert.equal(await page.locator('#tag-pt').getAttribute('role'), 'status');
    assert.match(await page.locator('#tag-pt').getAttribute('class'), /consumer-tag/);
    assert.match(await page.locator('#tag-pt').getAttribute('class'), /tag-custom-pt/);
    assert.equal(await page.locator('#tag-pt[data-tag-root=yes] svg[data-tag-icon=yes]').count(), 1);
    assert.equal(await page.locator('#tag-pt [data-tag-value=tag-pt] strong').textContent(), 'Queued');
    assert.ok(await page.locator('#tag-pt').getByText('details').isVisible());
    assert.equal(await page.locator('#tag-string-icon .mi.mi-check[data-tag-icon=string]').count(), 1);
    assert.equal(await page.locator('#tag-node-icon [data-node-icon=yes]').count(), 1);
    for (const id of ['tag-child-zero', 'tag-value-zero']) assert.equal(await page.locator('#' + id).textContent(), '0');
    assert.equal(await page.locator('#tag-child-zero > span').count(), 2);
    assert.equal(await page.locator('#tag-value-zero > span').count(), 1);
    assert.equal(await page.locator('#tag-empty > span').count(), 1);
    assert.equal(await page.locator('#tag-plain.p-tag, #tag-plain .p-tag-value').count(), 0);
    assert.equal(await page.locator('#tag-plain.consumer-style[data-tag-root=plain] [data-tag-value=plain]').textContent(), 'Unstyled tag');

    const card = page.getByRole('region', { name: 'Summary card' });
    const plainCard = page.getByRole('region', { name: 'Unstyled card' });
    assert.match(await card.getAttribute('class'), /consumer-style/);
    assert.match(await card.getAttribute('class'), /card-custom-pt/);
    const placed = await card.locator('[data-card-slot]').evaluateAll(nodes => nodes.map(node => node.dataset.cardSlot.split('-')[1]));
    assert.deepEqual(placed, ['header', 'body', 'title', 'subTitle', 'content', 'footer']);
    assert.equal(await card.locator('[data-owner=card-structured]').count(), 6);
    assert.equal(await card.locator('#card-structured-heading').textContent(), 'Summary title');
    assert.equal(await card.locator('#card-structured-subtitle').textContent(), 'Summary subtitle');
    assert.equal(await card.locator('#card-structured-footnote').textContent(), 'Summary footer');
    assert.equal(await card.locator('.p-card-content p').textContent(), 'Summary content');
    assert.equal(await card.locator('.p-card-header + .p-card-body').count(), 1);
    assert.deepEqual(await card.locator('.p-card-body > [data-card-slot]').evaluateAll(nodes => nodes.map(node => node.dataset.cardSlot)), ['structured-title', 'structured-subTitle', 'structured-content', 'structured-footer']);
    assert.equal(await page.locator('#card-zero').textContent(), '00000');
    for (const part of ['header', 'title', 'subTitle', 'content', 'footer']) assert.equal(await page.locator('[data-card-slot="zero-' + part + '"]').textContent(), '0');
    assert.equal(await page.locator('#card-absent').textContent(), '');
    assert.equal(await page.locator('#card-absent > [data-card-slot=absent-body]').count(), 1);
    assert.equal(await page.locator('#card-absent [data-card-slot]:not([data-card-slot=absent-body])').count(), 0);
    assert.equal(await plainCard.locator('[class^=p-card]').count(), 0);
    assert.match(await plainCard.getAttribute('class'), /^consumer-style$/);
    assert.equal(await plainCard.getAttribute('data-card-slot'), 'plain-root');
    assert.equal(await plainCard.locator('[data-owner=card-plain]').count(), 6);
    const geom = await card.evaluate(element => {
        const style = getComputedStyle(element);
        const header = element.querySelector('.p-card-header');
        const widths = [header, header.querySelector('img')].map(node => node.getBoundingClientRect().width);
        const tops = Array.from(element.querySelectorAll('.p-card-header,.p-card-title,.p-card-subtitle,.p-card-content,.p-card-footer'), node => node.getBoundingClientRect().top);
        return { color: style.color, background: style.backgroundColor, borderRadius: style.borderRadius, boxShadow: style.boxShadow, widths, tops };
    });
    assert.ok(geom.widths[0] > 0 && Math.abs(geom.widths[0] - geom.widths[1]) <= 1, JSON.stringify(geom));
    assert.ok(geom.tops.every((top, index) => !index || top > geom.tops[index - 1]), JSON.stringify(geom));
    assert.deepEqual(await page.evaluate(() => ({
        tag: window.auditRefs.tagRef.current?.getElement() === document.querySelector('#tag-pt'),
        bareTag: window.auditRefs.bareTagRef.current?.getElement() === document.querySelector('#tag-plain'),
        card: window.auditRefs.cardRef.current === document.querySelector('#card-structured'),
        bareCard: window.auditRefs.bareCardRef.current === document.querySelector('#card-plain')
    })), { tag: true, bareTag: true, card: true, bareCard: true });
    assert.deepEqual(errors, []);
    const frames = {};
    for (const section of ['tag', 'card']) {
        const file = [theme, mode, scheme, section].join('-') + '.png';
        const image = await page.locator('#' + section + '-audit').screenshot({ animations: 'disabled', scale: 'css', path: join(out, file) });
        frames[section] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    }
    return { canvas, cases, geom, frames, findings: cases.filter(c => c.ratio < 4.5).map(({ variant, color, background, ground, ratio }) => ({ variant, color, background, ground, ratio })) };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'tag-card-states-visual', useInstalledPackage: true, pageOptions: { viewport: { width: 900, height: 1000 } } });
const pairs = report.filter(({ mode }) => mode === 'static').map(css => {
    const token = report.find(current => current.theme === css.theme && current.scheme === css.scheme && current.mode === 'runtime');
    assert.ok(token, css.theme + '/' + css.scheme + ' runtime counterpart');
    return { theme: css.theme, scheme: css.scheme, tagPaint: JSON.stringify(css.cases) === JSON.stringify(token.cases), cardPaint: JSON.stringify(css.geom) === JSON.stringify(token.geom), tagPixels: css.frames.tag.sha256 === token.frames.tag.sha256, cardPixels: css.frames.card.sha256 === token.frames.card.sha256 };
});
const summary = { contexts: report.length, screenshots: report.length * 2, perComponent: Object.fromEntries(['tag', 'card'].map(component => [component, { paintPairs: pairs.filter(pair => pair[component + 'Paint']).length, pixelPairs: pairs.filter(pair => pair[component + 'Pixels']).length, totalPairs: pairs.length }])), pairs, tagFindings: report.flatMap(({ theme, mode, scheme, findings }) => findings.map(finding => ({ theme, mode, scheme, ...finding }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, components: summary.perComponent, tagFindings: summary.tagFindings.length }, null, 2));
for (const pair of pairs) assert.ok(pair.tagPaint && pair.cardPaint, JSON.stringify(pair));
if (process.env.MANTLE_TEST_TAG_OBSERVE !== '1') assert.equal(summary.tagFindings.length, 0, 'Tag foreground contrast failures; see detailed report');
