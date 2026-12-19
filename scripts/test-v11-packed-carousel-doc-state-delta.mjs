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
    "import { Carousel } from '@mantle-ui/react/carousel';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const css = document.createElement('style');
css.textContent = 'body{margin:0;font:14px/1.35 system-ui}.audit{box-sizing:border-box;padding:12px;width:100%;background:var(--audit-bg);color:var(--audit-fg)}.audit h2{margin:0 0 8px;font-size:16px}.gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.sample{min-width:0}.slide{display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin:4px;padding:8px;min-height:54px;background:#d7e9f1;color:#182b4b;border-radius:4px}.slide i{font-style:normal}.vertical-carousel .slide{height:74px}.audit #controls-test-head,.audit #controls-test-foot{padding:4px;text-align:center}.unstyled-content{display:block}';
document.head.append(css);
const labels = ['Saffron','Teal','Plum','Coral','Sky','Olive','Slate'];
const slide = label => h('div',{className:'slide','data-slide':label},h('i',null,label));
const nextIcon = h('svg',{viewBox:'0 0 16 16',width:16,height:16,'data-custom-arrow':'yes','aria-hidden':true},h('path',{d:'M3 8h9m-4-4 4 4-4 4',stroke:'currentColor',fill:'none'}));
const footer = h('span',{id:'controls-test-foot'},'Carousel footer');
const header = h('span',{id:'controls-test-head'},'Carousel header');
window.pageEvents = [];
function App() {
    const reference=useRef(null);
    const auto=useRef(null);
    const [page,setPage]=useState(0);
    const [allow,setAllow]=useState(false);
    const [mounted,setMounted]=useState(false);
    window.carouselRefs={reference,auto};
    const options={itemTemplate:slide};
    return h('main',{className:'audit','data-react-version':version},
        h('div',{className:'gallery-grid'},
            h('section',{className:'sample'},h('h2',null,'Partial terminal page'),
                h(Carousel,{...options,id:'multi',ref:reference,value:labels,numVisible:3,numScroll:2,header,footer,nextIcon, 'aria-label':'Multi carousel',
                    pt:{root:{'data-pt':'root'},header:{'data-pt':'header'},footer:{'data-pt':'footer'},item:{'data-pt':'item'},indicatorButton:{'data-pt':'indicator-button'},nextButton:{'aria-label':'Forward slide'},previousButton:{'aria-label':'Back slide'}}})),
            h('section',{className:'sample',dir:'rtl'},h('h2',null,'RTL circular'),
                h(Carousel,{...options,id:'rtl',value:labels.slice(0,4),circular:true,numVisible:1,numScroll:1,'aria-label':'RTL circular'})),
            h('section',{className:'sample'},h('h2',null,'Vertical'),
                h(Carousel,{...options,className:'vertical-carousel',id:'vertical',value:labels.slice(0,4),orientation:'vertical',verticalViewPortHeight:'246px',numVisible:2,numScroll:1,'aria-label':'Vertical carousel'})),
            h('section',{className:'sample'},h('h2',null,'Controlled intent'),
                h('button',{id:'allow',onClick:()=>setAllow(true)},'Accept requests'),
                h(Carousel,{...options,id:'controlled',key:allow?'accepted':'pending',value:labels.slice(0,4),numVisible:1,numScroll:1,page,onPageChange:e=>{window.pageEvents.push(e.page);if(allow){setPage(e.page);}}})),
            h('section',{className:'sample'},h('h2',null,'Hidden controls, singleton, unstyled'),
                h(Carousel,{...options,id:'no-navigators',value:labels.slice(0,2),showNavigators:false,numVisible:1}),
                h(Carousel,{...options,id:'no-indicators',value:labels.slice(0,2),showIndicators:false,numVisible:1}),
                h(Carousel,{...options,id:'singleton',value:['Plum'],numVisible:1}),
                h(Carousel,{...options,id:'unstyled',value:['Sky'],unstyled:true,showNavigators:false,showIndicators:false,pt:{root:{'data-plain':'yes'},item:{className:'unstyled-content'}}})),
            h('section',{className:'sample'},h('h2',null,'Responsive'),
                h(Carousel,{...options,id:'responsive',value:labels,numVisible:3,numScroll:2,responsiveOptions:[{breakpoint:'700px',numVisible:2,numScroll:1},{breakpoint:'470px',numVisible:1,numScroll:1}]}))),
        h('button',{id:'mount',onClick:()=>setMounted(true)},'Mount autoplay'),
        mounted?h(Carousel,{...options,id:'autoplay',ref:auto,value:labels.slice(0,3),numVisible:1,numScroll:1,autoplayInterval:250}):null
    );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`
].join('\n');

async function verify(page,url,mode,scheme,theme) {
    const findings=[];
    const frames={};
    const errors=[];
    const paint={};
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url);
    const fixtureRoot=page.locator('.audit');
    const multi=page.getByRole('region',{name:'Multi carousel'});
    const next=multi.getByRole('button',{name:'Forward slide'});
    const prev=multi.getByRole('button',{name:'Back slide'});
    const rtl=page.locator('#rtl');
    const vertical=page.locator('#vertical');
    assert.match(await fixtureRoot.getAttribute('data-react-version'),/^19\./);
    await next.evaluate(el=>{
        const current=getComputedStyle(el);
        const bg=current.getPropertyValue('--mantle-surface-ground').trim();
        const fg=current.getPropertyValue('--mantle-text-color').trim();
        if(!bg||!fg) throw Error('Theme canvas is not rendered');
        document.documentElement.style.setProperty('--audit-bg',bg);
        document.documentElement.style.setProperty('--audit-fg',fg);
        document.body.style.background=bg;
        document.body.style.color=fg;
    });
    await page.evaluate(()=>document.fonts.ready);
    const shot=async(label,node)=>{
        const file=[theme,mode,scheme,label].join('-')+'.png';
        const bytes=await node.screenshot({path:join(directory,file),animations:'disabled',scale:'css'});
        frames[label]={file,sha256:createHash('sha256').update(bytes).digest('hex')};
    };
    const displayed=async(root,expected)=>{
        await page.waitForFunction(({id,expected})=>{
            const scope=document.getElementById(id);
            const view=scope.querySelector('.p-carousel-items-content').getBoundingClientRect();
            const groups=[...scope.querySelectorAll('.p-carousel-item,.p-carousel-item-cloned')].filter(el=>{
                const rect=el.getBoundingClientRect();
                return rect.width>0&&rect.height>0&&Math.min(view.right,rect.right)-Math.max(view.left,rect.left)>rect.width*.6&&Math.min(view.bottom,rect.bottom)-Math.max(view.top,rect.top)>rect.height*.6;
            });
            return JSON.stringify(groups.map(el=>el.querySelector('[data-slide]')?.dataset.slide))===JSON.stringify(expected);
        },{id:await root.getAttribute('id'),expected});
    };
    const svgPaint=async(node,icon)=>{
        return node.evaluate((el,isIcon)=>{
            const canvas=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
            const rgb=value=>{canvas.clearRect(0,0,1,1);canvas.fillStyle=value;canvas.fillRect(0,0,1,1);return [...canvas.getImageData(0,0,1,1).data];};
            const stack=(front,back)=>front.slice(0,3).map((ch,i)=>(ch*front[3]+back[i]*(255-front[3]))/255);
            const luminance=channels=>channels.reduce((sum,c,i)=>{const a=c/255;return sum+[.2126,.7152,.0722][i]*(a<=.04045?a/12.92:((a+.055)/1.055)**2.4);},0);
            const contrast=(a,b)=>{const [hi,lo]=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (hi+.05)/(lo+.05);};
            const body=rgb(getComputedStyle(document.querySelector('.audit')).backgroundColor);
            const button=getComputedStyle(el);
            const buttonRgb=stack(rgb(button.backgroundColor),body);
            const foreground=isIcon?getComputedStyle(el.querySelector('svg')).color:button.backgroundColor;
            const ratios=isIcon?contrast(stack(rgb(foreground),buttonRgb),buttonRgb):contrast(buttonRgb,body);
            return {foreground,background:button.backgroundColor,outline:button.outlineColor,shadow:button.boxShadow,ratio:ratios,canvas:body};
        },icon);
    };
    assert.equal(await multi.getAttribute('data-pt'),'root');
    assert.equal(await multi.locator('[data-pt=header]').textContent(),'Carousel header');
    assert.equal(await multi.locator('[data-pt=footer]').textContent(),'Carousel footer');
    assert.equal(await next.locator('[data-custom-arrow=yes]').count(),1);
    assert.ok(await page.evaluate(()=>window.carouselRefs.reference.current.getElement()===document.querySelector('#multi')));
    assert.ok(await prev.isDisabled());
    await displayed(multi,['Saffron','Teal','Plum']);
    if(await multi.locator('.p-carousel-container').getAttribute('aria-live')!=='polite') findings.push({kind:'idle-live-region'});
    const indicators=multi.locator('[data-pt=indicator-button]');
    assert.equal(await indicators.count(),3);
    const visibleAria=await multi.locator('[aria-roledescription]').evaluateAll(nodes=>nodes.filter(el=>el.getAttribute('role')==='group'&&el.getAttribute('aria-hidden')!=='true').length);
    if(visibleAria!==3) findings.push({kind:'visible-group-count',visibleAria});
    paint.navRest=await svgPaint(next,true);
    paint.indicatorSelected=await svgPaint(indicators.first(),false);
    paint.indicatorIdle=await svgPaint(indicators.nth(1),false);
    await shot('multi-initial',multi);
    await next.hover();
    paint.navHover=await svgPaint(next,true);
    await page.mouse.down();
    paint.navActive=await svgPaint(next,true);
    await shot('multi-active',multi);
    await page.mouse.up();
    await displayed(multi,['Plum','Coral','Sky']);
    await page.mouse.move(930,10);
    await prev.focus();
    await page.keyboard.press('Tab');
    if(!(await next.evaluate(el=>el===document.activeElement))) findings.push({kind:'navigator-tab-focus'});
    paint.navFocus=await svgPaint(next,true);
    await shot('multi-keyboard-focus',multi);
    await next.press('Enter');
    await displayed(multi,['Sky','Olive','Slate']);
    assert.ok(await next.isDisabled());
    const terminal=await indicators.last().getAttribute('aria-current');
    assert.equal(terminal,'page');
    await indicators.last().focus();
    await page.keyboard.press('Home');
    if(!(await indicators.first().evaluate(el=>el===document.activeElement))) findings.push({kind:'indicator-home'});
    await indicators.first().press('Space');
    await displayed(multi,['Saffron','Teal','Plum']);
    await indicators.first().focus();
    await page.keyboard.press('ArrowRight');
    if(!(await indicators.nth(1).evaluate(el=>el===document.activeElement))) findings.push({kind:'indicator-right-focus'});
    await page.keyboard.press('End');
    if(!(await indicators.last().evaluate(el=>el===document.activeElement))) findings.push({kind:'indicator-end'});
    await shot('multi-indicator-end',multi);

    const swipe=async(root,dx,dy)=>{
        const target=root.locator('.p-carousel-items-content');
        await target.scrollIntoViewIfNeeded();
        const bounds=await target.boundingBox();
        assert.ok(bounds);
        const x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
        const client=await page.context().newCDPSession(page);
        try{
            await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
            await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});
            await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        }finally{await client.detach();}
    };
    await displayed(rtl,['Saffron']);
    await rtl.locator('.p-carousel-prev').click();
    await displayed(rtl,['Coral']);
    await rtl.locator('.p-carousel-next').click();
    await displayed(rtl,['Saffron']);
    await swipe(rtl,55,0);
    await displayed(rtl,['Teal']);
    const rtlActive=rtl.locator('[aria-current=page]');
    await rtlActive.focus();
    await page.keyboard.press('ArrowLeft');
    const rtlIndex=await rtl.locator('.p-carousel-indicator button').evaluateAll(nodes=>nodes.findIndex(el=>el===document.activeElement));
    if(rtlIndex!==2) findings.push({kind:'rtl-indicator-arrow',rtlIndex});
    await shot('rtl-swipe',rtl);

    await displayed(vertical,['Saffron','Teal']);
    const vertHeight=Math.round((await vertical.locator('.p-carousel-items-content').boundingBox()).height);
    if(vertHeight!==246) findings.push({kind:'vertical-height',vertHeight});
    await swipe(vertical,0,-55);
    await displayed(vertical,['Teal','Plum']);
    await vertical.locator('.p-carousel-prev').press('Enter');
    await displayed(vertical,['Saffron','Teal']);
    await shot('vertical',vertical);

    assert.equal(await page.locator('#no-navigators .p-carousel-next').count(),0);
    assert.equal(await page.locator('#no-indicators .p-carousel-indicator').count(),0);
    assert.ok(await page.locator('#singleton .p-carousel-prev').isDisabled());
    assert.ok(await page.locator('#singleton .p-carousel-next').isDisabled());
    assert.equal(await page.locator('#unstyled[data-plain=yes] .unstyled-content').count(),1);
    assert.equal(await page.locator('#unstyled.p-carousel').count(),0);
    const responsive=page.locator('#responsive');
    const basis=()=>responsive.locator('.p-carousel-item').first().evaluate(el=>getComputedStyle(el).flexBasis);
    const responsiveBasis=[await basis()];
    await page.setViewportSize({width:655,height:1024});
    responsiveBasis.push(await basis());
    await shot('responsive-medium',responsive);
    await page.setViewportSize({width:440,height:1024});
    responsiveBasis.push(await basis());
    await shot('responsive-narrow',responsive);
    if(JSON.stringify(responsiveBasis)!==JSON.stringify(['33.3333%','50%','100%'])) findings.push({kind:'responsive-basis',responsiveBasis});
    await page.setViewportSize({width:960,height:1024});
    const controlled=page.locator('#controlled');
    await controlled.locator('.p-carousel-next').click();
    await page.waitForFunction(()=>window.pageEvents.length===1);
    const rejected=await controlled.evaluate(el=>({
        current:el.querySelector('[aria-current=page]')?.getAttribute('aria-label'),
        active:[...el.querySelectorAll('.p-carousel-item')].filter(item=>item.getAttribute('aria-hidden')!=='true').map(item=>item.textContent),
        transform:el.querySelector('.p-carousel-items-container').style.transform
    }));
    if(rejected.current!=='Page 1'||JSON.stringify(rejected.active)!==JSON.stringify(['Saffron'])||!/translate3d\(0(?:%|px)?[, ]/.test(rejected.transform))
        findings.push({kind:'controlled-rejected-visual-state',...rejected});
    await page.locator('#allow').click();
    await controlled.locator('.p-carousel-next').click();
    await displayed(controlled,['Teal']);
    assert.deepEqual(await page.evaluate(()=>window.pageEvents),[1,1]);
    await page.clock.install();
    await page.locator('#mount').click();
    const autoplay=page.locator('#autoplay');
    await displayed(autoplay,['Saffron']);
    if(await autoplay.locator('.p-carousel-container').getAttribute('aria-live')!=='off') findings.push({kind:'autoplay-live-region'});
    await page.clock.runFor(270);
    await displayed(autoplay,['Teal']);
    await page.evaluate(()=>window.carouselRefs.auto.current.stopAutoplay());
    await page.clock.runFor(540);
    await displayed(autoplay,['Teal']);
    await page.evaluate(()=>window.carouselRefs.auto.current.startAutoplay());
    await page.clock.runFor(270);
    await displayed(autoplay,['Plum']);
    assert.deepEqual(errors,[]);
    const contrast=Object.entries(paint).filter(([,p])=>p.ratio<3).map(([state,p])=>({state,...p}));
    return {findings,frames,paint,contrast,responsiveBasis};
}
const contexts=await runPackedAuraBrowser({fixture,verify,name:'carousel-doc-state-delta',useInstalledPackage:true,pageOptions:{viewport:{width:960,height:1024},hasTouch:true}});
const diffs=[];
for(const css of contexts.filter(c=>c.mode==='static')){
    const token=contexts.find(c=>c.mode==='runtime'&&c.theme===css.theme&&c.scheme===css.scheme);
    assert.ok(token);
    for(const name of Object.keys(css.frames)){
        if(css.frames[name].sha256!==token.frames[name].sha256)diffs.push({theme:css.theme,scheme:css.scheme,name,files:[css.frames[name].file,token.frames[name].file]});
    }
}
const summary={contexts:contexts.length,screenshotPairs:contexts.length*8/2,diffs,findings:contexts.flatMap(c=>c.findings.map(detail=>({theme:c.theme,mode:c.mode,scheme:c.scheme,...detail}))),contrast:contexts.flatMap(c=>c.contrast.map(detail=>({theme:c.theme,mode:c.mode,scheme:c.scheme,...detail})))};
if(process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT+'.summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({contexts:summary.contexts,screenshotPairs:summary.screenshotPairs,imageDiffs:diffs.length,findings:summary.findings.length,contrast:summary.contrast.length}));
if(process.env.MANTLE_TEST_CAROUSEL_DELTA_OBSERVE!=='1') assert.equal(summary.findings.length+summary.contrast.length,0);
