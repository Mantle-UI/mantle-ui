import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory);
assert.match(process.env.MANTLE_TEST_BROWSER || '', /google[\\/]chrome[\\/]application[\\/]chrome\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(directory, { recursive: true });

const fixture = [
    "import { createElement as h, useState, useRef, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Galleria } from '@mantle-ui/react/galleria';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const css = document.createElement('style');
css.textContent = 'body{margin:0;font:14px/1.35 system-ui}.audit{box-sizing:border-box;padding:12px;max-width:980px;background:var(--audit-bg);color:var(--audit-fg)}.audit h2{margin:0 0 8px;font-size:16px}.gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-block:12px}.audit-sample{min-width:0}.audit-photo{display:block;width:100%;height:100px;object-fit:cover}.audit-thumb{display:block;width:54px;height:29px;font-size:11px;text-align:center}.consumer-caption{font-weight:bold;padding:4px}.audit .p-galleria-thumbnail-items-container{min-width:0}.audit footer,.audit header{padding:3px}.audit .p-galleria-thumbnail-items {min-width:0}';
document.head.append(css);
const labels = ['Saffron', 'Teal', 'Plum', 'Coral', 'Sky'];
const palette = ['#b1731e', '#227a72', '#794c94', '#b74756', '#356991'];
const photo = label => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="100"><rect width="360" height="100" fill="' + palette[labels.indexOf(label)] + '"/><text x="180" y="58" text-anchor="middle" fill="white" font-size="24">' + label + '</text></svg>';
    return h('img', { alt: label, src: 'data:image/svg+xml,' + encodeURIComponent(svg), className: 'audit-photo' });
};
const thumb = label => h('span', { className: 'audit-thumb' }, label);
const icon = h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'data-custom-icon': 'yes', 'aria-hidden': true }, h('path',{d:'M3 8h9m-4-4 4 4-4 4',stroke:'currentColor',fill:'none'}));
const responsiveOptions = [{ breakpoint:'720px',numVisible:2 },{ breakpoint:'480px',numVisible:1 }];
window.auditEvents = [];
function App() {
    const [activeIndex,setActiveIndex] = useState(0);
    const [accept,setAccept] = useState(false);
    const [mounted,setMounted] = useState(false);
    const gallery=useRef(null);
    const auto=useRef(null);
    window.auditRefs = { gallery,auto };
    return h('main',{ className:'audit','data-react':version },
        h('h2',null,'Controlled inline'),
        h('button',{id:'accept',onClick:()=>setAccept(true)},'Accept requests'),
        h('button',{id:'set-last',onClick:()=>setActiveIndex(4)},'External last'),
        h(Galleria,{ id:'controlled', ref:gallery, value:labels,item:photo, showThumbnails:false,showIndicators:true,showItemNavigators:true,indicatorsPosition:'top',showIndicatorsOnItem:true,changeItemOnIndicatorHover:true,activeIndex,onItemChange:({index})=>{window.auditEvents.push(index);if(accept){setActiveIndex(index);}},caption:label=>h('span',{className:'consumer-caption'},'Caption: '+label),header:h('header',null,'Gallery header'),footer:h('footer',null,'Gallery footer'),itemNextIcon:icon,'aria-label':'Controlled samples',pt:{ root:{'data-control-root':'yes'},nextItemButton:{'aria-label':'Forward slide'},previousItemButton:{'aria-label':'Back slide'},caption:{'data-caption-slot':'yes'},header:{'data-header-slot':'yes'},footer:{'data-footer-slot':'yes'} } }),
        h('div',{className:'gallery-grid'}, ...['top','right','bottom','left'].map(position=>h('section',{key:position,className:'audit-sample','data-position':position},h('h2',null,'Thumbnails '+position),h(Galleria,{id:'thumb-'+position,value:labels,item:photo,thumbnail:thumb,thumbnailsPosition:position,numVisible:4,responsiveOptions,showThumbnailNavigators:true,showItemNavigators:false})))),
        h('button',{id:'mount',onClick:()=>setMounted(true)},'Mount slideshows'),
        mounted ? h('section',{id:'autoplay'},
          h(Galleria,{id:'auto',ref:auto,value:labels.slice(0,3),item:photo,autoPlay:true,transitionInterval:240,showThumbnails:false,showItemNavigators:true}),
          h(Galleria,{id:'cycle',value:labels.slice(0,2),item:photo,activeIndex:1,circular:true,autoPlay:true,transitionInterval:240,showThumbnails:false}),
          h(Galleria,{id:'singleton',value:['Plum'],item:photo,showThumbnails:false,showItemNavigators:true})
        ) : null
    );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const state = {};
    const frames = {};
    const findings = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const fixtureRoot = page.locator('.audit');
    const controlled = page.getByRole('region', {name:'Controlled samples'});
    const next = controlled.getByRole('button',{name:'Forward slide'});
    const prev = controlled.getByRole('button',{name:'Back slide'});
    const show = async (container, slide) => {
        const image = container.getByRole('img',{name:slide,exact:true});
        await image.waitFor();
        await image.evaluate(node => node.decode());
    };
    await show(controlled,'Saffron');
    assert.match(await fixtureRoot.getAttribute('data-react'),/^19\./);
    await page.evaluate(() => document.fonts.ready);
    await next.evaluate(el => {
        const palette = getComputedStyle(el);
        const bg = palette.getPropertyValue('--mantle-surface-ground').trim();
        const fg = palette.getPropertyValue('--mantle-text-color').trim();
        if (!bg || !fg) throw Error('Expected rendered theme surface and text tokens');
        document.documentElement.style.setProperty('--audit-bg',bg);
        document.documentElement.style.setProperty('--audit-fg',fg);
        document.body.style.background = bg;
        document.body.style.color = fg;
    });
    const capture = async (label, node) => {
        const file = [theme,mode,scheme,label].join('-')+'.png';
        const img = await node.screenshot({path:join(directory,file),animations:'disabled',scale:'css'});
        frames[label] = {file,sha256:createHash('sha256').update(img).digest('hex')};
    };
    for (const [part,label] of [['header','Gallery header'],['caption','Caption: Saffron'],['footer','Gallery footer']]) {
        assert.equal(await controlled.locator('[data-'+part+'-slot=yes]').textContent(),label);
    }
    assert.equal(await controlled.locator('[data-custom-icon=yes]').count(),1);
    assert.equal(await controlled.getAttribute('data-control-root'),'yes');
    if (await controlled.locator('.p-galleria-content').getAttribute('aria-live') !== 'polite') {
        findings.push('Documented idle live region should be polite.');
    }
    assert.ok(await prev.isDisabled());
    await capture('initial',controlled);
    await next.press('Enter');
    assert.deepEqual(await page.evaluate(()=>window.auditEvents),[1]);
    await show(controlled,'Saffron');
    await page.locator('#accept').click();
    await next.press('Space');
    await show(controlled,'Teal');
    assert.equal(await controlled.locator('[data-caption-slot=yes]').textContent(),'Caption: Teal');
    await controlled.locator('#controlled_indicator_2').hover();
    await show(controlled,'Plum');
    await page.locator('#set-last').click();
    await show(controlled,'Sky');
    assert.ok(await next.isDisabled());
    await capture('last',controlled);
    await prev.press('Enter');
    await show(controlled,'Coral');
    assert.deepEqual(await page.evaluate(()=>window.auditEvents),[1,1,2,3]);
    assert.ok(await page.evaluate(()=>window.auditRefs.gallery.current.getElement()===document.querySelector('#controlled')));

    const thumbnails = fixtureRoot.locator('.gallery-grid');
    const positionFacts = {};
    for (const position of ['top','right','bottom','left']) {
        const root = page.locator('#thumb-'+position);
        await show(root,'Saffron');
        const orient = await root.evaluate(el=>{
            const photo=el.querySelector('.p-galleria-item-wrapper').getBoundingClientRect();
            const strip=el.querySelector('.p-galleria-thumbnail-wrapper').getBoundingClientRect();
            return {beforeX:strip.right<=photo.left+1,afterX:strip.left>=photo.right-1,beforeY:strip.bottom<=photo.top+1,afterY:strip.top>=photo.bottom-1};
        });
        positionFacts[position]=orient;
        if(!orient[{left:'beforeX',right:'afterX',top:'beforeY',bottom:'afterY'}[position]]) findings.push('Thumbnail strip not positioned '+position+'.');
    }
    const responsive = page.locator('#thumb-top');
    const ratio = async () => responsive.evaluate(el=>{
        const item = el.querySelector('.p-galleria-thumbnail-item');
        return getComputedStyle(item).flexBasis;
    });
    state.responsive = [await ratio()];
    await capture('wide-thumbnails',thumbnails);
    await page.setViewportSize({width:650,height:930});
    state.responsive.push(await ratio());
    await capture('medium-thumbnails',thumbnails);
    await page.setViewportSize({width:440,height:930});
    state.responsive.push(await ratio());
    await capture('narrow-thumbnails',thumbnails);
    if(JSON.stringify(state.responsive)!==JSON.stringify(['25%','50%','100%'])) findings.push('Responsive thumbnail count expected 4 → 2 → 1; received '+state.responsive.join(', ')+'.');
    await page.setViewportSize({width:960,height:930});
    await responsive.getByRole('tab',{selected:true}).locator('[tabindex="0"]').first().focus();
    await page.keyboard.press('End');
    const target = await responsive.locator('#thumb-top_thumbnail_4').evaluate(el=>({focused:el.contains(document.activeElement),active:document.activeElement?.id}));
    if (!target.focused) {
        findings.push('End did not focus the last thumbnail (focus: '+target.active+').');
    } else {
        await page.keyboard.press('Space');
        try { await responsive.getByRole('img',{name:'Sky',exact:true}).waitFor({timeout:500}); } catch { findings.push('Space did not activate last thumbnail.'); }
    }
    await page.clock.install();
    await page.locator('#mount').click();
    const auto = page.locator('#auto');
    const cycle = page.locator('#cycle');
    const singleton = page.locator('#singleton');
    await show(auto,'Saffron');
    await show(cycle,'Teal');
    await show(singleton,'Plum');
    for (const cls of ['prev','next']) assert.ok(await singleton.locator('.p-galleria-item-'+cls).isDisabled());
    assert.ok(await page.evaluate(()=>window.auditRefs.auto.current.isAutoPlayActive()));
    if(await auto.locator('.p-galleria-content').getAttribute('aria-live')!=='off') findings.push('Documented autoplay live region should be off.');
    await page.clock.runFor(250);
    await show(auto,'Teal');
    await show(cycle,'Saffron');
    await page.clock.runFor(250);
    await show(auto,'Plum');
    await page.clock.runFor(250);
    assert.equal(await page.evaluate(()=>window.auditRefs.auto.current.isAutoPlayActive()),false);
    await page.evaluate(()=>window.auditRefs.auto.current.startSlideShow());
    await page.clock.runFor(30);
    assert.ok(await page.evaluate(()=>window.auditRefs.auto.current.isAutoPlayActive()));
    await page.evaluate(()=>window.auditRefs.auto.current.stopSlideShow());
    await page.clock.runFor(30);
    assert.equal(await page.evaluate(()=>window.auditRefs.auto.current.isAutoPlayActive()),false);

    assert.deepEqual(errors,[]);
    return { positionFacts,state,findings,frames };
}

const contexts = await runPackedAuraBrowser({fixture,verify,name:'galleria-doc-state-delta',useInstalledPackage:true,pageOptions:{viewport:{width:960,height:930}}});
const diffs = [];
for(const css of contexts.filter(c=>c.mode==='static')){
    const token = contexts.find(c=>c.mode==='runtime'&&c.theme===css.theme&&c.scheme===css.scheme);
    assert.ok(token);
    for(const name of Object.keys(css.frames)){
        if(css.frames[name].sha256!==token.frames[name].sha256)diffs.push({theme:css.theme,scheme:css.scheme,name,files:[css.frames[name].file,token.frames[name].file]});
    }
}
const summary = {contexts:contexts.length,screenshotPairs:contexts.length*5/2,diffs,findings:contexts.flatMap(c=>c.findings.map(detail=>({theme:c.theme,mode:c.mode,scheme:c.scheme,detail})))};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT+'.summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({contexts:summary.contexts,screenshotPairs:summary.screenshotPairs,imageDiffs:diffs.length,findings:summary.findings.length}));
if(process.env.MANTLE_TEST_GALLERIA_DELTA_OBSERVE!=='1') assert.equal(summary.findings.length,0);
