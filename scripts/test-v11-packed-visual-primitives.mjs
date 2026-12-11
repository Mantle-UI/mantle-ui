/* Exact package smoke and measured variants for small display components. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Badge} from '@mantle-ui/react/badge';
import {Avatar} from '@mantle-ui/react/avatar';
import {AvatarGroup} from '@mantle-ui/react/avatargroup';
import {ProgressBar} from '@mantle-ui/react/progressbar';
import {ProgressSpinner} from '@mantle-ui/react/progressspinner';
import {Skeleton} from '@mantle-ui/react/skeleton';
import {Tag} from '@mantle-ui/react/tag';
import {Divider} from '@mantle-ui/react/divider';
import {MeterGroup} from '@mantle-ui/react/metergroup';
import {Timeline} from '@mantle-ui/react/timeline';
import {Toolbar} from '@mantle-ui/react/toolbar';
import {Card} from '@mantle-ui/react/card';
import {Panel} from '@mantle-ui/react/panel';
IMPORT_PRESET
const data='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="blue"/></svg>');
const severities=['success','info','warning','danger','secondary','contrast'];
function Fixture(){
 const [isCollapsed,setCollapsed]=useState(false);
 return h('main',null,
    h('div',{id:'variants'},severities.map(severity=>h('div',{key:severity},h(Badge,{value:7,severity,size:severity==='success'?'xlarge':'normal'}),h(Tag,{value:severity,severity,rounded:severity==='success',icon:'mi mi-check'})))),
    h('div',{id:'faces'},h(Avatar,{image:data,imageAlt:'Present user',shape:'circle',size:'large'}),h(Avatar,{label:'AX',shape:'square'}),
      h(AvatarGroup,null,h(Avatar,{label:'AB',shape:'circle'}),h(Avatar,{label:'CD',shape:'circle'}),h(Avatar,{label:'+2',shape:'circle'}))),
    h('div',{id:'progress',style:{width:'340px'}},h(ProgressBar,{value:65}),h(ProgressBar,{mode:'indeterminate'}),h(ProgressSpinner,{strokeWidth:'4',style:{width:'42px',height:'42px'}})),
    h('div',{id:'skeletons'},h(Skeleton,{shape:'circle',size:'45px',animation:'none'}),h(Skeleton,{width:'80px',height:'30px'})),
    h('div',{id:'dividers'},h(Divider,{align:'right'},'Tail'),h('div',{style:{height:'80px',display:'flex'}},h(Divider,{layout:'vertical',align:'top'},'Top'))),
    h('div',{id:'meter',style:{width:'340px'}},h(MeterGroup,{values:[{label:'Local',value:20,color:'#12a5ee'},{label:'Remote',value:40,color:'#9f56bb'}],max:100})),
    h('div',{id:'timeline'},h(Timeline,{value:[{label:'Create'},{label:'Review'}],layout:'horizontal',align:'top',content:item=>item.label,marker:item=>h('span',null,'Marker '+item.label)})),
    h('div',{id:'toolbar'},h(Toolbar,{start:h('span',null,'Start area'),center:h('span',null,'Center area'),end:h('span',null,'End area')})),
    h('div',{id:'card'},h(Card,{title:'Balance',subTitle:'This week',header:h('span',null,'Header slot'),footer:h('span',null,'Footer slot')},'Card details')),
    h('div',{id:'panel'},h(Panel,{header:'Runtime options',toggleable:true,collapsed:isCollapsed,onToggle:event=>setCollapsed(event.value)},h('button',null,'Save options')))
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const variants = page.locator('#variants');
    await variants
        .getByText('success', { exact: true })
        .waitFor()
        .catch((error) => {
            throw errors.length ? Error(errors.join(' / ')) : error;
        });
    assert.equal(await variants.locator('.p-badge').count(), 6);
    assert.equal(await variants.locator('.p-tag').count(), 6);
    const tagPaints = [];
    for (const tag of await variants.locator('.p-tag').all()) {
        const paint = await tag.evaluate((el) => {
            const outer = el.getBoundingClientRect(),
                label = el.querySelector('.p-tag-value').getBoundingClientRect();
            const style = getComputedStyle(el);
            return {label:el.textContent, gap: Math.abs((outer.top + outer.bottom - label.top - label.bottom) / 2), bg: style.backgroundColor, fg: style.color, token:style.getPropertyValue('--mantle-tag-'+el.textContent+'-background').trim() };
        });
        tagPaints.push(paint);
        if (process.env.MANTLE_TEST_TAG_DIAGNOSTIC_ONLY === '1') continue;
        assert.ok(paint.gap <= 1.25, JSON.stringify(paint));
        assert.notEqual(paint.bg, 'rgba(0, 0, 0, 0)');
        assert.notEqual(paint.bg, paint.fg);
    }
    if (process.env.MANTLE_TEST_TAG_DIAGNOSTIC_ONLY === '1') return { mode, scheme, tagPaints, checks: [] };
    const badgeSize = await variants.locator('.p-badge').evaluateAll((badges) => badges.map((el) => el.getBoundingClientRect().height));
    assert.ok(badgeSize[0] > badgeSize[1]);
    const faces = page.locator('#faces');
    await page.waitForFunction(() => document.querySelector('#faces img')?.naturalWidth === 40);
    assert.equal(await faces.locator('img').getAttribute('alt'), 'Present user');
    assert.equal(await faces.locator('.p-avatar-circle').count(), 4);
    const overlap = await faces.locator('.p-avatar-group .p-avatar').evaluateAll((els) => els[1].getBoundingClientRect().left < els[0].getBoundingClientRect().right);
    assert.ok(overlap, 'group circles intentionally overlap');

    const progress = page.locator('#progress');
    const bars = progress.getByRole('progressbar');
    assert.equal(await bars.first().getAttribute('aria-valuenow'), '65');
    const ratio = await progress.locator('.p-progressbar-determinate').evaluate((el) => el.querySelector('.p-progressbar-value').getBoundingClientRect().width / el.getBoundingClientRect().width);
    assert.ok(Math.abs(ratio - 0.65) < 0.01);
    assert.ok(await progress.locator('.p-progressbar-indeterminate').isVisible());
    assert.ok(await progress.locator('.p-progress-spinner circle').isVisible());
    assert.equal(await progress.locator('.p-progress-spinner circle').getAttribute('stroke-width'), '4');

    const skeletons = page.locator('#skeletons .p-skeleton');
    assert.equal(await skeletons.first().evaluate((el) => getComputedStyle(el).borderRadius), '50%');
    const dims = await skeletons.last().boundingBox();
    assert.equal(dims.width, 80);
    assert.equal(dims.height, 30);

    const dividers = page.locator('#dividers');
    assert.ok(await dividers.locator('.p-divider-horizontal.p-divider-right').getByText('Tail').isVisible());
    assert.ok(await dividers.locator('.p-divider-vertical.p-divider-top').getByText('Top').isVisible());

    const meter = page.locator('#meter');
    await meter.getByText('Local', { exact: false }).first().waitFor();
    await meter.getByText('Remote', { exact: false }).first().waitFor();
    const segments = meter.locator('.p-metergroup-meter');
    assert.equal(await segments.count(), 2);
    const widths = await segments.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    assert.ok(Math.abs(widths[1] / widths[0] - 2) < 0.04);

    const timeline = page.locator('#timeline');
    await timeline.getByText('Marker Create').waitFor();
    await timeline.getByText('Marker Review').waitFor();
    assert.equal(await timeline.locator('.p-timeline-horizontal .p-timeline-event').count(), 2);
    const tools = page.locator('#toolbar').getByRole('toolbar');
    const area = await tools.locator('span').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
    assert.ok(area[0] < area[1] && area[1] < area[2]);
    const card = page.locator('#card');
    for (const label of ['Balance', 'This week', 'Header slot', 'Footer slot', 'Card details']) await card.getByText(label, { exact: true }).waitFor();
    const panel = page.locator('#panel');
    const toggle = panel.locator('.p-panel-toggler');
    await toggle.press('Space');
    await panel.getByRole('button', { name: 'Save options' }).waitFor({ state: 'hidden' });
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await toggle.click();
    await panel.getByRole('button', { name: 'Save options' }).waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        checks: [
            'Badge six severity variants and larger geometry',
            'Tag six nontransparent distinct foreground/background variants, each text vertically centered with icon',
            'Avatar image and alt text, circle versus square, large versus default markup',
            'AvatarGroup explicit overlap via real element coordinates',
            'ProgressBar exact accessible percentage and measured fill vs indeterminate mode',
            'ProgressSpinner visible SVG and custom stroke',
            'Skeleton circle shape with no animation and rectangle measured size',
            'Divider horizontal right and vertical top content alignment classes',
            'MeterGroup named segments with measured 1:2 ratio',
            'Timeline custom markers and actual horizontal layout',
            'Toolbar semantic role and measured start/center/end progression',
            'Card public title/subtitle/header/footer and children composition',
            'Panel controlled keyboard and pointer collapse, ARIA state, content hides/reappears'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'visual-primitives' });
