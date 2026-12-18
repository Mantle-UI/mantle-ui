/* Installed package, Skeleton and MeterGroup documented states. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Skeleton } from '@mantle-ui/react/skeleton';",
    "import { MeterGroup } from '@mantle-ui/react/metergroup';",
    'IMPORT_PRESET',
    'window.skeletonHooks = [];',
    Fixture.toString(),
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,pt:{skeleton:{root:{'data-provider-root':'1'}}}}},h(Fixture)));"
].join('\n');

function Fixture() {
    const [loading, setLoading] = useState(true);
    const [grow, setGrow] = useState(false);
    const [updateMeters, setUpdateMeters] = useState(false);
    const ref = useRef(null);
    const record = (event) => { window.skeletonHooks.push(event); };
    const lifecycle = {
        useMountEffect: () => record('mount'),
        useUpdateEffect: () => record('update'),
        useUnmountEffect: () => record('unmount')
    };
    const makeSkeleton = (id, props) => h(Skeleton, { id, ...props });
    const data = [
        { label: 'Docs', color: '#096ca4', value: updateMeters ? 35 : 25 },
        { label: 'Media', color: '#99500a', value: 40, icon: 'icon-sample' }
    ];
    const bounds = [
        { label: 'Below', value: 15, color: '#548259' },
        { label: 'Within', value: 45, color: '#096ca4' },
        { label: 'Above', value: 90, color: '#99500a' }
    ];
    const template = (kind) => (props, attributes) =>
        h('span', {
            ...attributes,
            key: props.index,
            'data-template-meter': kind,
            'data-item': props.label,
            style: { backgroundColor: props.color, width: props.percentage + '%' }
        });
    const meter = (id, props) => h(MeterGroup, { id, 'aria-label': id, ...props });
    const meters = [0, 100].map((value) =>
        h(MeterGroup, { key: value, id: 'value-' + value, values: [{ label: 'Usage', value, color: '#548259' }] })
    );
    const oriented = ['horizontal', 'vertical'].flatMap((orientation) =>
        ['start', 'end'].flatMap((labelPosition) =>
            ['horizontal', 'vertical'].map((labelOrientation) =>
                h(MeterGroup, {
                    key: [orientation, labelPosition, labelOrientation].join('-'),
                    id: [orientation, labelPosition, labelOrientation].join('-'),
                    orientation,
                    labelPosition,
                    labelOrientation,
                    values: data
                })
            )
        )
    );
    return h(
        'main',
        null,
        h('style', null, 'body{margin:0} #skeleton-cases,#meter-cases{font:14px/1.3 Arial;width:780px;padding:12px;box-sizing:border-box;background:var(--audit-surface);color:var(--audit-text)} #skeleton-cases{display:grid;grid-template-columns:repeat(4,1fr);gap:10px} .skeleton-slot{min-height:54px}.skeleton-slot span{display:block;margin-bottom:3px} #meter-cases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px} .p-metergroup-vertical{height:92px} .icon-sample::before{content:"◆"} .external-skeleton{background:#608cab;border-radius:4px}'),
        h('button', { id: 'snapshot-update', onClick: () => { window.skeletonRef = ref.current?.getElement() === document.querySelector('#dynamic'); setGrow(true); setUpdateMeters(true); } }, 'Update'),
        h(
            'section',
            { id: 'skeleton-cases', 'aria-busy': loading },
            [
                ['default', {}],
                ['circle-wave', { shape: 'circle', size: '32px' }],
                ['circle-still', { shape: 'circle', size: '30px', animation: 'none' }],
                ['rectangle-still', { shape: 'rectangle', width: '120px', height: '22px', borderRadius: '6px', animation: 'none' }],
                ['square', { size: '33px', width: '10px', height: '14px' }],
                ['responsive', { width: '50%', height: '20px' }],
                ['unstyled', { unstyled: true, className: 'external-skeleton', size: '29px', ptOptions: { mergeSections: true, mergeProps: true }, pt: { root: { 'data-local': 'yes' } } }],
                ['dynamic', { ref, width: grow ? '140px' : '90px', height: '19px', animation: grow ? 'none' : 'wave', pt: { root: ({ props }) => ({ 'data-width': props.width }), hooks: lifecycle } }],
                ['accessible-group', { size: '25px', pt: { hooks: lifecycle } }]
            ].map(([id, props]) => h(
                'div',
                { key: id, className: 'skeleton-slot' },
                h('span', null, id),
                id !== 'accessible-group' || loading ? makeSkeleton(id, props) : h('strong', null, 'Content loaded')
            ))
        ),
        h('button', { id: 'reveal', onClick: () => setLoading(false) }, 'Reveal'),
        h(
            'section',
            { id: 'meter-cases' },
            meter('basic', { values: data, pt: { root: { 'data-part': 'root' }, metercontainer: { 'data-part': 'track' }, meter: { 'data-part': 'segment' }, labellist: { 'data-part': 'list' }, labellistitem: { 'data-part': 'item' }, labellisttype: { 'data-part': 'dot' }, labelicon: { 'data-part': 'icon' }, label: { 'data-part': 'label' } } }),
            meter('empty', { values: [] }),
            ...meters,
            meter('bounds', { values: bounds, min: 20, max: 70 }),
            meter('max-200', { values: data, max: '200', 'aria-labelledby': 'meter-heading' }),
            ...oriented,
            meter('template', {
                values: [data[0], { ...data[1], meterTemplate: template('item') }],
                labelPosition: 'start',
                start: (props) => h('small', { 'data-template': 'start', 'data-percentages': props.percentages.join(',') }, 'Start ', props.totalPercent),
                end: (props) => h('small', { 'data-template': 'end' }, 'End ', props.values.length),
                meter: template('group'),
                labelList: (props) => h('div', { 'data-template': 'labels' }, props.values.map(({ label }) => label).join(' | '))
            }),
            h('span', { id: 'meter-heading' }, 'Capacity')
        )
    );
}

const root = resolve(process.argv[2] ?? '');
const output = process.env.MANTLE_TEST_OUTPUT;
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const consumer = process.env.MANTLE_TEST_VITE_FROM;
const archive = process.env.MANTLE_TEST_ARCHIVE_SHA256;
const browser = process.env.MANTLE_TEST_BROWSER;

assert.ok(output && screenshots && consumer && browser && existsSync(browser));
assert.match(basename(browser), /^chrome\.exe$/i);
assert.match(archive ?? '', /^[a-f0-9]{64}$/i);
assert.equal(process.env.MANTLE_TEST_FIXED_SCHEME_ONCE, '1');
assert.notEqual(process.env.MANTLE_TEST_V10_STATIC, '1');
assert.ok(!process.env.MANTLE_TEST_BROWSER_ENGINE || process.env.MANTLE_TEST_BROWSER_ENGINE === 'chromium');

const load = createRequire(join(consumer, 'package.json'));
assert.match(load('react/package.json').version, /^19\./);

const presets = JSON.parse(await readFile(join(root, 'themes', 'presets.json'), 'utf8'));
const all = ['aura', ...presets.map(({ name }) => name)];
const themes = process.env.MANTLE_TEST_THEMES?.split(',') ?? all;
const frames = ['skeleton-early', 'skeleton-late', 'skeleton-restored', 'meter-initial', 'meter-updated'];
assert.equal(all.length, 59);
assert.ok(themes.every((name) => all.includes(name)));
await mkdir(screenshots, { recursive: true });

async function readSkeleton(locator) {
    return locator.evaluate((node) => {
        const style = getComputedStyle(node);
        const wave = getComputedStyle(node, '::after');
        return {
            width: node.offsetWidth, height: node.offsetHeight, radius: style.borderRadius, fill: style.backgroundColor,
            animation: wave.animationName, gradient: wave.backgroundImage, position: wave.transform,
            hidden: node.getAttribute('aria-hidden'), tabIndex: node.tabIndex
        };
    });
}

async function readMeter(locator) {
    return locator.evaluate((element) => {
        const meter = element.querySelector('.p-metergroup-meter-container');
        const label = element.querySelector('ol');
        const paint = getComputedStyle(meter);
        const isVertical = paint.flexDirection === 'column';
        const axis = isVertical ? 'height' : 'width';
        return {
            background: paint.backgroundColor,
            direction: paint.flexDirection,
            labelDirection: label && getComputedStyle(label).flexDirection,
            labelBefore: label && Boolean(label.compareDocumentPosition(meter) & Node.DOCUMENT_POSITION_FOLLOWING),
            labelGeometry: label && isVertical && {
                before: label.getBoundingClientRect().right <= meter.getBoundingClientRect().left,
                after: meter.getBoundingClientRect().right <= label.getBoundingClientRect().left
            },
            labels: label && Array.from(label.querySelectorAll('li'), (item) => item.textContent),
            segments: Array.from(meter.children, (segment) => {
                const style = getComputedStyle(segment);
                return { size: segment.style[axis], pixels: segment.getBoundingClientRect()[axis], background: style.backgroundColor };
            }),
            min: element.getAttribute('aria-valuemin'),
            max: element.getAttribute('aria-valuemax'),
            now: element.getAttribute('aria-valuenow'),
            tabIndex: element.tabIndex
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const captures = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const skeletonBoard = page.locator('#skeleton-cases');
    const meterBoard = page.locator('#meter-cases');
    const defaultSkeleton = page.locator('#default');

    try { await defaultSkeleton.waitFor(); } catch (error) { throw new Error(JSON.stringify(errors), { cause: error }); }
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#default')).getPropertyValue('--mantle-skeleton-root-background').trim() !== '');
    await page.evaluate(() => document.fonts.ready);
    const canvas = await defaultSkeleton.evaluate((node) => {
        const sample = getComputedStyle(node);
        const token = (name) => sample.getPropertyValue(name).trim();
        const ground = token('--mantle-surface-ground') || token('--surface-ground') || token('--mantle-surface-card');
        const foreground = token('--mantle-text-color') || token('--text-color');
        for (const board of document.querySelectorAll('#skeleton-cases,#meter-cases')) {
            board.style.setProperty('--audit-surface', ground);
            board.style.setProperty('--audit-text', foreground);
        }
        return { ground, foreground };
    });
    assert.ok(canvas.ground && canvas.foreground, JSON.stringify(canvas));

    const capture = async (label, section, time = null) => {
        if (time !== null) {
            await section.evaluate((node, at) => {
                for (const animation of node.getAnimations({ subtree: true })) {
                    animation.pause();
                    animation.currentTime = at;
                }
            }, time);
        }
        const path = join(screenshots, [theme, scheme, mode, label].join('-') + '.png');
        const png = await section.screenshot({ path, caret: 'hide' });
        captures[label] = { path, sha256: createHash('sha256').update(png).digest('hex') };
    };

    await capture('skeleton-early', skeletonBoard, 220);
    const skeleton = {};
    for (const id of ['default', 'circle-wave', 'circle-still', 'rectangle-still', 'square', 'responsive', 'unstyled', 'dynamic', 'accessible-group']) {
        const value = await readSkeleton(page.locator('#' + id));
        assert.equal(value.hidden, 'true', id);
        assert.equal(value.tabIndex, -1, id);
        const still = ['circle-still', 'rectangle-still', 'unstyled'].includes(id);
        assert.equal(value.animation, still ? 'none' : 'mantle-skeleton-animation', id);
        if (!still) {
            assert.match(value.gradient, /linear-gradient/, id);
        }
        skeleton[id] = value;
    }
    assert.equal(skeleton.default.height, 16);
    assert.equal(skeleton.default.width, await defaultSkeleton.evaluate((node) => node.parentElement.clientWidth));
    assert.deepEqual([skeleton['circle-wave'].width, skeleton['circle-wave'].height, skeleton['circle-wave'].radius], [32, 32, '50%']);
    assert.deepEqual([skeleton['circle-still'].width, skeleton['circle-still'].height, skeleton['circle-still'].radius], [30, 30, '50%']);
    assert.deepEqual([skeleton['rectangle-still'].width, skeleton['rectangle-still'].height, skeleton['rectangle-still'].radius], [120, 22, '6px']);
    assert.deepEqual([skeleton.square.width, skeleton.square.height], [33, 33]);
    assert.ok(Math.abs(skeleton.responsive.width / skeleton.default.width - 0.5) <= 0.01);
    assert.equal(skeleton.responsive.height, 20);
    assert.equal(skeleton.unstyled.fill, 'rgb(96, 140, 171)');
    assert.equal(await page.locator('#unstyled.p-skeleton').count(), 0);
    assert.equal(await page.locator('#unstyled').getAttribute('data-local'), 'yes');
    assert.equal(await page.locator('#unstyled').getAttribute('data-provider-root'), '1');
    assert.equal(await page.locator('#dynamic').getAttribute('data-width'), '90px');
    assert.equal(await skeletonBoard.getAttribute('aria-busy'), 'true');
    assert.doesNotMatch(await skeletonBoard.ariaSnapshot(), /p-skeleton|aria-hidden/);

    await capture('skeleton-late', skeletonBoard, 820);
    assert.notEqual((await readSkeleton(defaultSkeleton)).position, skeleton.default.position);
    assert.notEqual(captures['skeleton-early'].sha256, captures['skeleton-late'].sha256);

    const meter = {};
    for (const id of ['basic', 'empty', 'value-0', 'value-100', 'bounds', 'max-200', 'template']) {
        meter[id] = await readMeter(page.locator('#' + id));
        assert.equal(meter[id].tabIndex, -1);
    }
    assert.deepEqual([meter.basic.min, meter.basic.max, meter.basic.now, meter.basic.direction], ['0', '100', '65', 'row']);
    assert.deepEqual(meter.basic.labels, ['Docs (25%)', 'Media (40%)']);
    assert.deepEqual(meter.basic.segments.map(({ size }) => size), ['25%', '40%']);
    assert.deepEqual(meter.basic.segments.map(({ background }) => background), ['rgb(9, 108, 164)', 'rgb(153, 80, 10)']);
    assert.deepEqual(meter.empty.segments, []);
    assert.deepEqual(meter.empty.labels, []);
    assert.equal(meter.empty.now, '0');
    assert.equal(meter['value-0'].segments[0].pixels, 0);
    assert.equal(meter['value-100'].segments[0].size, '100%');
    assert.deepEqual(meter.bounds.segments.map(({ size }) => size), ['0%', '50%', '100%']);
    assert.deepEqual(meter.bounds.labels, ['Below (0%)', 'Within (50%)', 'Above (100%)']);
    assert.deepEqual([meter.bounds.min, meter.bounds.max], ['20', '70']);
    if (Number(meter.bounds.now) > Number(meter.bounds.max)) {
        findings.push({ kind: 'aria-value-outside-declared-range', min: meter.bounds.min, max: meter.bounds.max, now: meter.bounds.now });
    }
    assert.deepEqual(meter['max-200'].segments.map(({ size }) => size), ['13%', '20%']);
    assert.equal(await page.getByRole('meter', { name: 'Capacity', exact: true }).count(), 1);
    assert.equal(await page.getByRole('meter', { name: 'basic', exact: true }).count(), 1);
    assert.deepEqual(
        await page.locator('#basic [data-part]').evaluateAll((nodes) => nodes.map((node) => node.dataset.part)),
        ['track', 'segment', 'segment', 'list', 'item', 'dot', 'label', 'item', 'icon', 'label']
    );
    for (const orientation of ['horizontal', 'vertical']) {
        for (const labelPosition of ['start', 'end']) {
            for (const labelOrientation of ['horizontal', 'vertical']) {
                const id = [orientation, labelPosition, labelOrientation].join('-');
                meter[id] = await readMeter(page.locator('#' + id));
                assert.equal(meter[id].direction, orientation === 'horizontal' ? 'row' : 'column');
                assert.equal(meter[id].labelDirection, labelOrientation === 'horizontal' ? 'row' : 'column');
                assert.equal(meter[id].labelBefore, labelPosition === 'start');
                assert.ok(meter[id].segments.every(({ pixels }) => pixels > 0));
                if (orientation === 'vertical') {
                    assert.equal(meter[id].labelGeometry[labelPosition === 'start' ? 'before' : 'after'], true);
                }
            }
        }
    }
    assert.deepEqual(await page.locator('#template [data-template]').allTextContents(), ['Docs | Media', 'Start 65', 'End 2']);
    assert.deepEqual(await page.locator('#template [data-template-meter]').evaluateAll((nodes) => nodes.map((node) => node.dataset.templateMeter + ':' + node.dataset.item)), ['group:Docs', 'item:Media']);
    assert.equal(await page.locator('#template [data-template="start"]').getAttribute('data-percentages'), '100,62');
    await capture('meter-initial', meterBoard);

    await page.locator('#snapshot-update').click();
    assert.equal(await page.evaluate(() => window.skeletonRef), true);
    assert.equal(await page.locator('#dynamic').getAttribute('data-width'), '140px');
    const changed = await readSkeleton(page.locator('#dynamic'));
    assert.equal(changed.width, 140);
    assert.equal(changed.animation, 'none');
    const updated = await readMeter(page.locator('#basic'));
    assert.deepEqual([updated.now, updated.labels[0], updated.segments[0].size], ['75', 'Docs (35%)', '35%']);
    await capture('meter-updated', meterBoard);
    assert.notEqual(captures['meter-initial'].sha256, captures['meter-updated'].sha256);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'reveal');
    await page.keyboard.press('Enter');
    assert.equal(await skeletonBoard.getAttribute('aria-busy'), 'false');
    assert.equal(await page.locator('#accessible-group').count(), 0);
    assert.equal(await skeletonBoard.getByText('Content loaded').count(), 1);
    await capture('skeleton-restored', skeletonBoard, 220);

    assert.deepEqual(errors, []);
    for (const hook of ['mount', 'update', 'unmount']) {
        if (!(await page.evaluate(() => window.skeletonHooks)).includes(hook)) {
            findings.push({ kind: 'skeleton-lifecycle-hook-not-called', hook });
        }
    }
    return { captures, canvas, skeleton, meter, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'skeleton-meter-states',
    presetNames: themes,
    useInstalledPackage: true,
    pageOptions: { deviceScaleFactor: 1, viewport: { width: 900, height: 900 } }
});

assertPackedFrames(report, frames, ({ captures }) => captures);

const comparisons = report.filter(({ mode }) => mode === 'static').map((base) => {
    const paired = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
    assert.ok(paired);
    const differentFrames = frames.filter((frame) => base.captures[frame].sha256 !== paired.captures[frame].sha256);
    return { theme: base.theme, scheme: base.scheme, differentFrames };
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((result) => ({ theme, mode, scheme, ...result })));
const summary = { archive, contexts: report.length, screenshots: report.length * frames.length, comparisons, findings };
await writeFile(output + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, different: comparisons.filter(({ differentFrames }) => differentFrames.length).length, findings: findings.length }));
