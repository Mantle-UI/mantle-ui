/* InputText states and native browser behavior on the published-package entrypoints. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';

const fixture = `
import { createElement as h, useContext, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleContext, MantleProvider } from '@mantle-ui/react/api';
import { InputText } from '@mantle-ui/react/inputtext';
import { FloatLabel } from '@mantle-ui/react/floatlabel';
IMPORT_PRESET
const style = document.createElement('style');
style.textContent = 'body{margin:0}#canvas{box-sizing:border-box;font:14px system-ui;padding:20px;width:1080px}'
  + '.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.field{display:grid;gap:4px;align-content:start;margin:5px 0}'
  + 'input{width:100%;min-width:0;box-sizing:border-box;caret-color:transparent}.native{appearance:none;background:#fff;color:#172033;border:1px solid #6b7280;padding:4px}'
  + 'form{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-top:28px}form label{display:grid;gap:4px}.secondary{display:flex;gap:18px;margin-top:30px}'
  + 'h2{font-size:16px;margin:12px 0}output{visibility:hidden}.helper{margin-top:5px}';
document.head.append(style);
window.proof = { fields:[], ptRefs:[], publicRefs:[], changes:[], filtered:[], ptFocus:[], submitted:[] };
const stateRows = ['empty','value','invalid','invalid-value','readonly','readonly-invalid','disabled','disabled-invalid'];
const sizes = ['small','normal','large'];
function GlobalToggle() {
    const {inputStyle,setInputStyle}=useContext(MantleContext);
    return h('button',{id:'global',className:'native',type:'button',
       onClick:()=>setInputStyle(inputStyle==='filled'?'outlined':'filled')},'Global filled');
}
function Demo() {
    const [value,setValue] = useState('');
    const [program,setProgram] = useState('');

    const frame = (state,variant,size) => {
        const id = variant+'-'+size+'-'+state;
        const populated = state !== 'empty' && state !== 'invalid';
        return h('label',{className:'field',key:id,htmlFor:id}, h('span',null,state+' '+size),
            h(InputText,{id,'data-audit':id,variant,size:size==='normal'?undefined:size,
                invalid:state.includes('invalid'),disabled:state.startsWith('disabled'),
                readOnly:state.startsWith('readonly'),defaultValue:populated?'Input value':undefined,placeholder:'Placeholder'}));
    };
    return h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,inputStyle:'outlined',ripple:true,cssTransition:false}},
        h('main',{id:'canvas'},
            h('div',{className:'grid'},
              ...['outlined','filled'].flatMap(variant => h('section',{key:variant,style:{gridColumn:'span 3'}},
                  h('h2',null,variant),h('div',{className:'grid',style:{gridTemplateColumns:'repeat(3,1fr)'}},
                      ...stateRows.flatMap(state=>sizes.map(size=>frame(state,variant,size))))))),
            h('form',{id:'form',onSubmit:event=>{event.preventDefault();window.proof.submitted.push(Object.fromEntries(new FormData(event.currentTarget)));}},
                h('button',{id:'before',className:'native',type:'button'},'Before'),
                h('label',null,'Editable',
                    h(InputText,{id:'edit',name:'edit',required:true,maxLength:8,placeholder:'Limit 8','aria-describedby':'help',autoComplete:'off',
                        value,onChange:event=>{setValue(event.target.value);window.proof.changes.push(event.target.value);},
                        ref:node=>{if(node)window.proof.publicRefs.push(node.id);},
                        pt:{root:{'data-pt':'root',ref:node=>{if(node)window.proof.ptRefs.push(node.id);},onFocus:event=>window.proof.ptFocus.push(event.target.id)}}}),
                    h('small',{id:'help'},'Enter no more than eight characters')),
                h('label',null,'Disabled',h(InputText,{id:'form-disabled',name:'excluded',disabled:true,defaultValue:'excluded'})),
                h('label',null,'Readonly',h(InputText,{id:'form-readonly',name:'readonly',readOnly:true,defaultValue:'included'})),
                h('label',null,'Integer',h(InputText,{id:'integer',name:'integer',keyfilter:'int'})),
                h('label',null,'Validate only',h(InputText,{id:'validate',name:'validate',keyfilter:'int',validateOnly:true,
                    onInput:(event,valid)=>window.proof.filtered.push([event.target.value,valid])})),
                h('button',{id:'submit',className:'native',type:'submit'},'Submit')),
            h('div',{className:'secondary'},
                h(FloatLabel,null,h(InputText,{id:'float',value:program,onChange:event=>setProgram(event.target.value)}),h('label',{htmlFor:'float'},'Floating label')),
                h('button',{id:'program',className:'native',type:'button',onClick:()=>setProgram(program?'':'Set')},'Set programmatically'),
                h(GlobalToggle),
                h(InputText,{id:'global-default',placeholder:'Global default','aria-label':'Global default'}),
                h(InputText,{id:'global-explicit',variant:'outlined',placeholder:'Explicit outlined','aria-label':'Explicit outlined'}),
                h(InputText,{id:'tooltip-target',disabled:true,tooltip:'Disabled reason',tooltipOptions:{showOnDisabled:true,showDelay:0},placeholder:'Why disabled','aria-label':'Why disabled'}))));
}
createRoot(document.getElementById('app')).render(h(Demo));
`;

const packageRoot = process.argv[2];
const screenshots = process.env.MANTLE_TEST_SCREENSHOTS;
const smoke = process.env.MANTLE_TEST_INPUTTEXT_SMOKE === '1';
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const frames = ['rest', 'hover', 'focus', 'interaction'];
const classicCanvases = new Map();

assert.ok(packageRoot && screenshots && process.env.MANTLE_TEST_VITE_FROM);
assert.match(process.env.MANTLE_TEST_BROWSER ?? '', /(?:chrome|chrome-headless-shell)\.exe$/i);
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 ?? '', /^[a-f0-9]{64}$/i);
const load = createRequire(join(process.env.MANTLE_TEST_VITE_FROM, 'package.json'));

assert.match(load('react/package.json').version, /^19\./);
assert.match(load('react-dom/package.json').version, /^19\./);
await mkdir(screenshots, { recursive: true });

const manifest = historical ? [] : JSON.parse(await readFile(join(packageRoot, 'themes', 'presets.json'), 'utf8'));
const names = historical ? ['lara-light-indigo'] : ['aura', ...manifest.map(({name}) => name).filter((name) => name !== 'aura')];

assert.equal(names.length, historical ? 1 : 59);

function checkPaint(nodes) {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    const rgb = (color) => {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);

        return Array.from(canvas.getImageData(0, 0, 1, 1).data);
    };

    const blend = ([r,g,b,a], back) => [r,g,b].map((c, i) => c * a / 255 + back[i] * (1 - a / 255));
    const luminance = (channels) => channels.reduce((sum,c,i) => {
        const value = c / 255;

        return sum + [0.2126,0.7152,0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    }, 0);

    const contrast = (a,b) => {
        const left = luminance(a);
        const right = luminance(b);

        return (Math.max(left,right) + 0.05) / (Math.min(left,right) + 0.05);
    };

    const outerPaint = nodes[0]?.closest('#canvas');
    const outer = blend(rgb(getComputedStyle(outerPaint).backgroundColor), [255,255,255]);

    return nodes.map((node) => {
        const style = getComputedStyle(node);
        const placeholderStyle = getComputedStyle(node, '::placeholder');
        const background = blend(rgb(style.backgroundColor), outer);
        const foreground = blend(rgb(style.color), background);
        const placeholderWithAlpha = rgb(placeholderStyle.color);

        placeholderWithAlpha[3] *= Number(placeholderStyle.opacity);
        const placeholder = blend(placeholderWithAlpha, background);
        const {height,width} = node.getBoundingClientRect();

        return {id:node.id,width,height,invalid:node.getAttribute('aria-invalid'),disabled:node.disabled,readOnly:node.readOnly,
            font:style.fontFamily,fontSize:style.fontSize,padding:style.padding,radius:style.borderRadius,
            text:style.color,background:style.backgroundColor,image:style.backgroundImage,placeholder:placeholderStyle.color+':'+placeholderStyle.opacity,
            border:style.borderColor,shadow:style.boxShadow,outline:style.outlineColor+':'+style.outlineWidth+':'+style.outlineStyle,
            opacity:style.opacity,textRatio:contrast(foreground,background),placeholderRatio:contrast(placeholder,background)};
    });
}

async function verify(page,url,mode,scheme,theme) {
    const photos = {};
    const findings = [];
    const key = theme + '/' + scheme;
    const root = page.locator('#canvas');
    const selector = 'input[data-audit]';
    const matrix = page.locator(selector);

    await page.goto(url);
    await root.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const canvas = await root.evaluate((el, reference) => {
        el.style.backgroundColor = reference?.background ?? 'var(--mantle-surface-ground, var(--surface-ground, #f8f9fa))';
        el.style.color = reference?.color ?? 'var(--mantle-text-color, var(--text-color, #172033))';
        const style = getComputedStyle(el);

        document.body.style.backgroundColor = style.backgroundColor;
        document.body.style.color = style.color;

        return {background:style.backgroundColor,color:style.color};
    }, classicCanvases.get(key));

    classicCanvases.set(key, canvas);

    const capture = async (label) => {
        const path = join(screenshots, [theme,scheme,mode,label].join('-') + '.png');

        await root.screenshot({path, animations:'disabled'});
        photos[label] = path;
    };

    const samples = {};
    const cdp = await page.context().newCDPSession(page);

    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const {root:documentNode} = await cdp.send('DOM.getDocument');
    const {nodeIds} = await cdp.send('DOM.querySelectorAll',{nodeId:documentNode.nodeId,selector:selector+':enabled'});

    assert.equal(await matrix.count(),48);
    assert.equal(nodeIds.length,36);
    samples.rest = await matrix.evaluateAll(checkPaint);
    await capture('rest');

    for (const [label,pseudo] of [['hover',['hover']],['focus',['focus','focus-visible']]]) {
        await Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:pseudo})));
        samples[label] = await matrix.evaluateAll(checkPaint);
        await capture(label);
        await Promise.all(nodeIds.map((nodeId) => cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:[]})));
    }

    await cdp.detach();

    for (const [frame,rows] of Object.entries(samples)) {
        for (const row of rows) {
            assert.equal(row.invalid, row.id.includes('invalid') ? 'true' : null);
            assert.equal(row.readOnly, row.id.includes('readonly'));
            assert.equal(row.disabled, row.id.includes('disabled'));

            if (row.disabled) {
                continue;
            }

            const usesPlaceholder = /-(empty|invalid)$/.test(row.id) && !row.readOnly;
            const ratio = usesPlaceholder ? row.placeholderRatio : row.textRatio;

            if (ratio < 4.5 || row.image !== 'none') {
                findings.push({ kind:'contrast', frame, id:row.id, role:usesPlaceholder?'placeholder':'text', ratio, image:row.image });
            }
        }
    }

    const outlinePaint = (row) => [row.border,row.outline,row.shadow,row.background].join('/');

    for (const rest of samples.rest) {
        const focus = samples.focus.find(({id}) => id === rest.id);
        const hover = samples.hover.find(({id}) => id === rest.id);

        if (rest.disabled) {
            assert.deepEqual(rest,focus);
            assert.deepEqual(rest,hover);
        } else if (outlinePaint(rest) === outlinePaint(focus)) {
            findings.push({kind:'no-visible-focus',id:rest.id,paint:outlinePaint(rest)});
        }

        if (rest.id.includes('-normal-') && !rest.disabled) {
            const small = samples.rest.find(({id}) => id === rest.id.replace('-normal-','-small-'));
            const large = samples.rest.find(({id}) => id === rest.id.replace('-normal-','-large-'));

            if (!(small.height < rest.height && rest.height < large.height)) {
                findings.push({kind:'size-order',id:rest.id,heights:[small.height,rest.height,large.height]});
            }
        }

        if (rest.id.endsWith('-invalid') && !rest.disabled) {
            const normal = samples.rest.find(({id}) => id === rest.id.replace(/-invalid$/,rest.readOnly?'':'-empty'));

            if (normal && outlinePaint(rest) === outlinePaint(normal)) {
                findings.push({kind:'no-visible-invalid',id:rest.id,paint:outlinePaint(rest)});
            }
        }
    }

    const plain = page.locator('#edit');

    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await plain.evaluate((el) => el === document.activeElement && el.matches(':focus-visible')));
    assert.equal(await plain.getAttribute('data-pt'),'root');
    assert.equal(await plain.getAttribute('autocomplete'),'off');
    assert.equal(await plain.getAttribute('aria-describedby'),'help');
    assert.equal(await plain.evaluate((el) => el.checkValidity()),false);
    await page.keyboard.type('abc defXYZ');
    assert.equal(await plain.inputValue(),'abc defX');
    assert.ok(await plain.evaluate((el) => el.classList.contains('p-filled') && el.checkValidity()));
    await plain.press('Home');
    await plain.press('Shift+End');
    assert.deepEqual(await plain.evaluate((el) => [el.selectionStart,el.selectionEnd]),[0,8]);
    await plain.press('Backspace');
    assert.equal(await plain.inputValue(),'');
    assert.equal(await plain.evaluate((el) => el.classList.contains('p-filled')),false);
    await plain.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id),'form-readonly');
    await page.keyboard.type('Cannot edit');
    assert.equal(await page.locator('#form-readonly').inputValue(),'included');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id),'integer');
    await page.keyboard.type('4x21');
    assert.equal(await page.locator('#integer').inputValue(),'421');
    await page.locator('#validate').pressSequentially('5q');
    assert.equal(await page.locator('#validate').inputValue(),'5q');

    const state = await page.evaluate(() => window.proof);

    assert.ok(state.publicRefs.includes('edit'));

    if (!historical) {
        assert.ok(state.ptRefs.includes('edit'));
    }

    assert.ok(state.ptFocus.includes('edit'));
    assert.ok(state.changes.includes('abc defX') && state.changes.includes(''));
    const validated = state.filtered.at(-1);

    assert.equal(validated?.[0], '5q');

    if (validated?.[1] !== false) {
        findings.push({ kind: 'integer-validate-only', actual: validated, expected: ['5q', false] });
    }

    await plain.fill('Submit');
    await plain.press('Enter');
    assert.deepEqual(await page.evaluate(() => window.proof.submitted.at(-1)), {edit:'Submit',readonly:'included',integer:'421',validate:'5q'});
    const ime = await page.context().newCDPSession(page);

    await plain.fill('');
    await plain.focus();
    await plain.evaluate((el) => {
        window.inputComposition = [];

        for (const type of ['compositionstart','compositionupdate','compositionend','input']) {
            el.addEventListener(type, (event) => window.inputComposition.push([type,event.data,event.isTrusted]));
        }
    });
    const first = String.fromCodePoint(0x65e5);
    const final = first + String.fromCodePoint(0x672c);

    await ime.send('Input.imeSetComposition', { text:first, selectionStart:1, selectionEnd:1 });
    await ime.send('Input.imeSetComposition', { text:final, selectionStart:2, selectionEnd:2 });
    await ime.send('Input.insertText', { text:final });
    await ime.detach();
    assert.equal(await plain.inputValue(), final);
    const composition = await page.evaluate(() => window.inputComposition);

    assert.ok(composition.some(([type,data,trusted])=>type==='compositionupdate' && data===final && trusted));
    assert.ok(composition.some(([type,data])=>type==='compositionend' && data===final));

    const float = page.locator('#float');
    const floatY = () => page.locator('label[for="float"]').evaluate((el) => el.getBoundingClientRect().y);
    const original = await floatY();

    await page.locator('#program').click();
    assert.equal(await float.inputValue(),'Set');
    assert.ok(await float.evaluate((el) => el.classList.contains('p-filled')));
    const floated = await floatY();

    if (floated >= original - 2) {
        findings.push({kind:'float-label-geometry',original,floated});
    }

    await page.locator('#global').click();
    const [global,explicit] = await page.locator('#global-default, #global-explicit').evaluateAll((els) => els.map((el) => el.classList.contains('p-variant-filled')));

    if (!historical) {
        assert.deepEqual([global,explicit],[true,false]);
    }

    const tooltip = page.getByRole('tooltip');

    await page.locator('#tooltip-target').locator('..').hover();
    await tooltip.waitFor({state:'visible',timeout:2500});
    assert.equal(await tooltip.textContent(),'Disabled reason');
    await capture('interaction');

    const hashes = Object.fromEntries(Object.entries(samples).map(([name,value]) => [name,createHash('sha256').update(JSON.stringify(value)).digest('hex')]));

    return { photos,findings,samples,hashes,canvas,nativeWorkflow:11 };
}

const report = await runPackedAuraBrowser({fixture,verify,name:'inputtext-state-matrix',presetNames:smoke?['aura']:names,
    v10CssPath:'resources/themes/lara-light-indigo/theme.css',pageOptions:{viewport:{width:1100,height:950},deviceScaleFactor:1}});

assert.equal(report.length,historical?1:smoke?4:120);
assertPackedFrames(report,frames,({photos})=>photos);
const digest = async (file) => createHash('sha256').update(await readFile(file)).digest('hex');
const findings = report.flatMap(({theme,mode,scheme,findings}) => findings.map((item) => ({theme,mode,scheme,...item})));
const pairs = [];
const imageDiffs = [];

for (const fixed of report.filter(({mode}) => mode === 'static')) {
    const runtime = report.find(({theme,scheme,mode}) => theme === fixed.theme && scheme === fixed.scheme && mode === 'runtime');

    assert.ok(runtime);
    pairs.push({theme:fixed.theme,scheme:fixed.scheme,unequal:Object.keys(fixed.hashes).filter((key)=>fixed.hashes[key]!==runtime.hashes[key])});

    for (const frame of frames) {
        if ((await digest(fixed.photos[frame])) !== (await digest(runtime.photos[frame]))) {
            imageDiffs.push({theme:fixed.theme,scheme:fixed.scheme,frame,classic:fixed.photos[frame],runtime:runtime.photos[frame]});
        }
    }
}

const summary = {contexts:report.length,nativeWorkflows:report.length,componentStates:report.reduce((total,row)=>total+3*row.samples.rest.length,0),
    screenshots:report.length*frames.length,pairs,imageDiffs,findings};

await writeFile(join(screenshots,'inputtext-summary.json'),JSON.stringify(summary,null,2));
process.stdout.write(JSON.stringify({contexts:summary.contexts,componentStates:summary.componentStates,images:summary.screenshots,pairs:pairs.length,
    imageDifferences:imageDiffs.length,findings:findings.length})+'\n');
