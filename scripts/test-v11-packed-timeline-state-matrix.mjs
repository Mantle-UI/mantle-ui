import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const legacyPreset = process.env.MANTLE_TEST_LEGACY_THEME;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { Timeline } from '@mantle-ui/react/timeline';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const options={theme:PRESET,cssTransition:false,ripple:false};
const events=[{key:{id:'alpha'},label:'Queued',date:'09:10',color:'#57206a'},{key:{id:'beta'},label:'Checked',date:'10:20',color:'#006566'},{key:{id:'gamma'},label:'Sent',date:'11:30',color:'#1e4997'},{key:{id:'delta'},label:'Done',date:'12:40',color:'#854907'}];
const css=document.createElement('style');
css.textContent=':root, body{color-scheme:only light}body{margin:0;padding:16px;font:16px/1.5 system-ui;background:var(--audit-bg);color:var(--audit-fg)}#audit{max-width:740px}.capture{padding:10px;overflow:visible}.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.one{max-width:430px}.item{margin:0 0 6px}.control{padding:4px 8px;font:inherit;color:#132339;background:#e4edf9;border:1px solid #6c86a3;border-radius:4px}.custom-dot{align-items:center;justify-content:center;display:inline-flex;flex:0 0 auto;inline-size:1.75rem;block-size:1.75rem;color:#fff;border-radius:50%;position:relative;z-index:1}.custom-dot svg{width:12px;height:12px;fill:currentColor}.card-action{padding:3px 6px;border:1px solid #6c86a3;border-radius:4px;font:inherit;color:#132339;background:#e4edf9}.horizontal-scroll{overflow:auto;max-width:325px}.horizontal-wide{min-width:540px}.unstyled{border:1px dashed #7b8ea3;padding:6px;margin-bottom:8px}@media screen and (max-width:991px){.customized-timeline .p-timeline-event:nth-child(even){flex-direction:row!important}.customized-timeline .p-timeline-event:nth-child(even) .p-timeline-event-content{text-align:left!important}.customized-timeline .p-timeline-event-opposite{flex:0}.customized-timeline .p-card{margin-top:1rem}}';
document.head.append(css);

const info=(part)=>({context})=>({'data-slot':part,'data-index':context.index});
const pt={root:{'data-slot':'root'},event:info('event'),content:info('content'),opposite:info('opposite'),separator:info('separator'),marker:info('marker'),connector:info('connector')};
const fmt=(item,index)=>item.label+' '+(index+1);
const time=(item,index)=>h('time',{dateTime:item.date,'data-time-index':index},item.date);
const svg=h('svg',{viewBox:'0 0 12 12','aria-hidden':'true'},h('path',{d:'M1 6l3 3 7-7v2L4 11 1 8z'}));
const dot=(item,index)=>h('span',{className:'custom-dot',style:{background:item.color},'data-custom-dot':index},svg);
const variation=(id,config={})=>h(Timeline,{id,value:events,content:fmt,pt,...config});

function App(){
 const [items,setItems]=useState(events);
 const [action,setAction]=useState('');
 const ref=useRef(null);
 return h('main',{id:'audit','data-react-version':version},
  h('section',{id:'vertical',className:'capture g'},
   variation('left'),
   variation('right',{align:'right',opposite:time}),
   variation('alternate',{align:'alternate',opposite:time})),
  h('section',{id:'horizontal',className:'capture'},
   variation('top',{layout:'horizontal',align:'top'}),
   variation('bottom',{layout:'horizontal',align:'bottom',opposite:time}),
   variation('alternating-row',{layout:'horizontal',align:'alternate',opposite:h('span',{'aria-hidden':'true'},'\u00a0')})),
  h('section',{id:'rtl',className:'capture',dir:'rtl'},
   variation('rtl-vertical',{align:'alternate',opposite:time,direction:'rtl'}),
   variation('rtl-horizontal',{layout:'horizontal',align:'top',opposite:time})),
  h('section',{id:'template',className:'capture one'},
   variation('templated',{align:'alternate',className:'customized-timeline',marker:dot,content:(item,index)=>h(Card,{title:item.label,subTitle:item.date},index===0?h('button',{className:'card-action',onClick:()=>setAction(item.key.id)},'Inspect '+item.label):h('span',null,item.label+' details'))})),
  h('section',{id:'optional',className:'capture one'},
   variation('empty',{value:[]}),
   variation('null',{value:null}),
   variation('singleton',{value:[events[0]],opposite:time}),
   variation('fixed-template',{value:events.slice(0,2),marker:h('span',{className:'custom-dot',style:{background:'#275970'}},svg),content:h('span',null,'Shared content'),opposite:h('span',null,'Shared opposite')}),
   variation('no-content',{value:[events[0]],content:undefined,marker:()=>null}),
   variation('unstyled',{value:[events[0]],unstyled:true,className:'unstyled'})),
  h('section',{id:'consumer',className:'capture one'},
   variation('override',{value:events.slice(0,2),opposite:time,style:options.theme?undefined:{'--mantle-timeline-marker-background':'#eaf6ff','--mantle-timeline-marker-border-color':'#8c2052','--mantle-timeline-marker-size':'28px','--mantle-timeline-connector-color':'#5442a5','--mantle-timeline-opposite-color':'#4c3b19'},dt:options.theme?{marker:{background:'#eaf6ff',borderColor:'#8c2052',size:'28px'},connector:{color:'#5442a5'},opposite:{color:'#4c3b19'}}:undefined}),
   variation('unaffected',{value:events.slice(0,2),opposite:time})),
  h('section',{id:'scrolling',className:'capture horizontal-scroll',tabIndex:0,'aria-label':'Scrollable timeline sample'},
   variation('wide',{layout:'horizontal',align:'top',className:'horizontal-wide'})),
  h('button',{id:'before',className:'control'},'Before chronology'),
  h(Timeline,{id:'chronological',ref,value:items,dataKey:'key.id',role:'list','aria-label':'Deployment chronology',content:(item,index)=>h('span',{'data-event-id':item.key.id},fmt(item,index)),pt:{...pt,event:(meta)=>({...info('event')(meta),role:'listitem'})}}),
  h('button',{id:'after',className:'control'},'After chronology'),
  h('button',{id:'reverse',className:'control',onClick:()=>setItems([...items].reverse())},'Reverse records'),
  h('button',{id:'remove',className:'control',onClick:()=>setItems(items.slice(1))},'Remove record'),
  h('button',{id:'inspect',className:'control',onClick:()=>document.querySelector('#ref-result').textContent=ref.current.getElement().id},'Check ref'),
  h('output',{id:'result'},action),h('output',{id:'ref-result'}));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:options},h(App)));
`
].join('\n');

async function layout(root) {
    return await root.evaluate((el) => {
        const get = (node) => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return {
                x: rect.x,
                y: rect.y,
                w: rect.width,
                h: rect.height,
                centerX: rect.x + rect.width / 2,
                centerY: rect.y + rect.height / 2,
                display: style.display,
                direction: style.flexDirection,
                textAlign: style.textAlign,
                color: style.color,
                background: style.backgroundColor,
                border: style.borderColor
            };
        };
        const rootStyle = getComputedStyle(el);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const rgb = (color) => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
            ctx.fillRect(0, 0, 1, 1);
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const luminance = (values) =>
            values
                .map((value) => value / 255)
                .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
                .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const bg = luminance(rgb(getComputedStyle(document.body).backgroundColor));
        const ratio = (color) => {
            const fg = luminance(rgb(color));
            return Number(((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)).toFixed(3));
        };
        const rows = [...el.querySelectorAll(':scope > [data-slot=event]')].map((row) => {
            const find = (slot) => row.querySelector('[data-slot=' + slot + ']');
            const opposite = get(find('opposite'));
            const content = get(find('content'));
            const marker = get(find('marker') || find('separator').firstElementChild);
            const connector = find('connector') ? get(find('connector')) : null;
            return { row: get(row), opposite, content, marker, connector, contentRatio: ratio(content.color), oppositeRatio: ratio(opposite.color), markerRatio: ratio(marker.border), connectorRatio: connector ? ratio(connector.background) : null };
        });
        return { rows, root: get(el), dir: rootStyle.direction };
    });
}

async function verify(page, url, mode, scheme, theme) {
    await page.goto(url);
    assert.match(await page.locator('[data-react-version]').getAttribute('data-react-version'), /^19\./);
    await page.locator('#left').evaluate((el) => {
        const style = getComputedStyle(el);
        document.documentElement.style.setProperty('--audit-bg', style.getPropertyValue('--mantle-surface-ground').trim() || style.getPropertyValue('--surface-ground').trim() || '#fff');
        document.documentElement.style.setProperty('--audit-fg', style.getPropertyValue('--mantle-text-color').trim() || style.getPropertyValue('--text-color').trim() || '#111');
    });
    const findings = [];
    const details = {};
    const frames = {};
    const slot = (root, key) => page.locator('#' + root + ' [data-slot="' + key + '"]');

    async function frame(selector, state) {
        const file = [theme, mode, scheme, state].join('-') + '.png';
        const bytes = await page.locator(selector).screenshot({ path: join(directory, file), animations: 'disabled', scale: 'css' });
        frames[state] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    for (const [id, directions, orient, rtl] of [
        ['left', ['row', 'row', 'row', 'row'], 'vertical', false],
        ['right', ['row-reverse', 'row-reverse', 'row-reverse', 'row-reverse'], 'vertical', false],
        ['alternate', ['row', 'row-reverse', 'row', 'row-reverse'], 'vertical', false],
        ['top', ['column', 'column', 'column', 'column'], 'horizontal', false],
        ['bottom', ['column-reverse', 'column-reverse', 'column-reverse', 'column-reverse'], 'horizontal', false],
        ['alternating-row', ['column', 'column-reverse', 'column', 'column-reverse'], 'horizontal', false],
        ['rtl-vertical', ['row', 'row-reverse', 'row', 'row-reverse'], 'vertical', true],
        ['rtl-horizontal', ['column', 'column', 'column', 'column'], 'horizontal', true]
    ]) {
        assert.deepEqual(await slot(id, 'content').allTextContents(), ['Queued 1', 'Checked 2', 'Sent 3', 'Done 4']);
        assert.deepEqual(await slot(id, 'event').evaluateAll((els) => els.map((el) => el.dataset.index)), ['0', '1', '2', '3']);
        assert.equal(await slot(id, 'marker').count(), 4);
        assert.equal(await slot(id, 'connector').count(), 3);
        assert.equal(await slot(id, 'event').last().locator('[data-slot=connector]').count(), 0);
        const data = await layout(page.locator('#' + id));
        details[id] = data;
        assert.equal(data.dir, rtl ? 'rtl' : 'ltr');
        assert.equal(data.root.direction, orient === 'vertical' ? 'column' : 'row');
        assert.deepEqual(
            data.rows.map((r) => r.row.direction),
            directions
        );
        for (const [index, r] of data.rows.entries()) {
            assert.ok(r.marker.w > 0 && r.marker.h > 0);
            if (r.connector) {
                assert.ok(r.connector.w > 0 && r.connector.h > 0);
            }
            if (orient === 'vertical') {
                assert.ok(index === 0 || r.marker.centerY > data.rows[index - 1].marker.centerY);
                const contentRight = (directions[index] === 'row') !== rtl;
                assert.equal(r.content.centerX > r.marker.centerX, contentRight);
                assert.equal(r.opposite.centerX < r.marker.centerX, contentRight);
                if (r.connector && Math.abs(r.connector.centerX - r.marker.centerX) > 1) {
                    findings.push({ kind: 'vertical-connector-axis', id, index, delta: r.connector.centerX - r.marker.centerX });
                }
            } else {
                assert.ok(index === 0 || r.marker.centerX > data.rows[index - 1].marker.centerX !== rtl);
                const below = directions[index] === 'column';
                assert.equal(r.content.centerY > r.marker.centerY, below);
                if (r.connector && Math.abs(r.connector.centerY - r.marker.centerY) > 2) {
                    findings.push({ kind: 'horizontal-connector-axis', id, index, delta: r.connector.centerY - r.marker.centerY });
                }
            }
        }
        if (id === 'alternate') {
            const sample = data.rows[0];
            if (sample.oppositeRatio < 4.5) {
                findings.push({ kind: 'timeline-opposite-content-contrast', ratio: sample.oppositeRatio, color: sample.opposite.color });
            }
            if (sample.contentRatio < 4.5) {
                findings.push({ kind: 'timeline-content-contrast', ratio: sample.contentRatio, color: sample.content.color });
            }
        }
    }
    await frame('#vertical', 'vertical-alignments');
    await frame('#horizontal', 'horizontal-alignments');
    await frame('#rtl', 'rtl-layouts');
    assert.deepEqual(
        await slot('right', 'opposite')
            .locator('time')
            .evaluateAll((els) => els.map((el) => [el.dateTime, el.dataset.timeIndex])),
        [
            ['09:10', '0'],
            ['10:20', '1'],
            ['11:30', '2'],
            ['12:40', '3']
        ]
    );
    assert.deepEqual(await slot('left', 'opposite').allTextContents(), ['', '', '', '']);
    assert.equal(await slot('empty', 'event').count(), 0);
    assert.equal(await slot('null', 'event').count(), 0);
    assert.equal(await slot('singleton', 'marker').count(), 1);
    assert.equal(await slot('singleton', 'connector').count(), 0);
    assert.deepEqual(await slot('fixed-template', 'opposite').allTextContents(), ['Shared opposite', 'Shared opposite']);
    assert.deepEqual(await slot('fixed-template', 'content').allTextContents(), ['Shared content', 'Shared content']);
    assert.equal(await page.locator('#fixed-template svg').count(), 2);
    assert.equal(await slot('fixed-template', 'marker').count(), 0);
    assert.equal(await slot('no-content', 'content').textContent(), '');
    assert.equal(await slot('no-content', 'marker').count(), 1);
    assert.equal(await page.locator('#unstyled').evaluate((el) => el.classList.contains('p-timeline')), false);
    assert.equal(await slot('unstyled', 'marker').evaluate((el) => el.classList.contains('p-timeline-event-marker')), false);
    assert.equal(await slot('unstyled', 'content').textContent(), 'Queued 1');
    await frame('#optional', 'optional-and-unstyled');

    const plainRoot = await page.locator('#left').evaluate((el) => ({ tag: el.tagName, role: el.getAttribute('role'), children: [...el.children].map((c) => c.tagName) }));
    if (plainRoot.tag !== 'OL' || plainRoot.children.some((tag) => tag !== 'LI')) {
        findings.push({ kind: 'docs-semantic-ordered-list-mismatch', ...plainRoot });
    }
    const chronology = page.getByRole('list', { name: 'Deployment chronology' });
    assert.equal(await chronology.getByRole('listitem').count(), 4);
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#after').evaluate((el) => el === document.activeElement));
    await page.locator('#inspect').click();
    assert.equal(await page.locator('#ref-result').textContent(), 'chronological');
    await chronology.locator('[data-event-id=beta]').evaluate((el) => el.setAttribute('data-element-identity', 'keep'));
    await page.locator('#reverse').click();
    assert.deepEqual(await slot('chronological', 'content').allTextContents(), ['Done 1', 'Sent 2', 'Checked 3', 'Queued 4']);
    assert.equal(await chronology.locator('[data-event-id=beta]').getAttribute('data-element-identity'), 'keep');
    await page.locator('#remove').click();
    assert.equal(await chronology.getByRole('listitem').count(), 3);
    assert.equal(await slot('chronological', 'connector').count(), 2);

    const nested = page.locator('#templated');
    assert.equal(await nested.locator('[data-custom-dot] svg').count(), 4);
    assert.equal(await nested.locator('.p-card').count(), 4);
    assert.equal(await slot('templated', 'marker').count(), 0);
    assert.equal((await layout(nested)).rows[1].row.direction, 'row-reverse');
    await page.getByRole('button', { name: 'Inspect Queued' }).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#result').textContent(), 'alpha');
    await page.locator('#before').focus();
    await frame('#template', 'custom-cards-desktop');

    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 900 });
    assert.equal((await layout(nested)).rows[1].row.direction, 'row');
    assert.equal(
        await nested
            .locator('.p-card')
            .first()
            .evaluate((el) => getComputedStyle(el).marginTop),
        '16px'
    );
    await frame('#template', 'custom-cards-narrow');
    const horizontalScroll = page.locator('#scrolling');
    assert.ok(await horizontalScroll.evaluate((el) => el.scrollWidth > el.clientWidth));
    await horizontalScroll.evaluate((el) => {
        el.scrollLeft = el.scrollWidth;
    });
    assert.ok(await horizontalScroll.evaluate((el) => el.scrollLeft > 0));
    await frame('#scrolling', 'narrow-horizontal-scroll');
    await page.setViewportSize(viewport);
    if (!legacy) {
        const modified = await layout(page.locator('#override'));
        const original = await layout(page.locator('#unaffected'));
        assert.equal(modified.rows[0].marker.w, 28);
        assert.equal(modified.rows[0].marker.background, 'rgb(234, 246, 255)');
        assert.equal(modified.rows[0].marker.border, 'rgb(140, 32, 82)');
        assert.equal(modified.rows[0].connector.background, 'rgb(84, 66, 165)');
        assert.equal(modified.rows[0].opposite.color, 'rgb(76, 59, 25)');
        assert.notEqual(original.rows[0].marker.border, modified.rows[0].marker.border);
        await frame('#consumer', 'scoped-timeline-style');
    }

    return { findings, frames, details };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'timeline-state-matrix',
    useInstalledPackage: !legacy,
    presetNames: legacy ? [legacyPreset] : undefined,
    v10CssPath: legacy ? 'resources/themes/' + legacyPreset + '/theme.css' : undefined,
    pageOptions: { viewport: { width: 1100, height: 900 } }
});
const pairs = report
    .filter((item) => item.mode === 'static')
    .flatMap((base) => {
        const peer = report.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
        assert.ok(peer);
        return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state].file, identical: frame.sha256 === peer.frames[state].sha256 }));
    });
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
const summary = { contexts: report.length, pairs, findings };
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
console.log(JSON.stringify({ contexts: report.length, pairs: pairs.length, imageDiffs: pairs.filter((pair) => !pair.identical).length, findings: findings.length }));
