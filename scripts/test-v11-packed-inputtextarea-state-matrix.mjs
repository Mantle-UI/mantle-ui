import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputTextarea} from '@mantle-ui/react/inputtextarea';
IMPORT_PRESET
const config = {theme:PRESET, cssTransition:false}; const theme = config.theme;
const host = document.createElement('style');
host.textContent='body{margin:0;background:#e6e9ed;color:#242b33;font:16px/1.35 Arial,sans-serif} #cases{max-width:730px;padding:20px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start} section{min-width:0} #before{appearance:none;background:#fff;color:#242b33;border:1px solid #424e5b;border-radius:4px;padding:3px 8px;font:inherit} label{display:block;color:#242b33;margin-bottom:3px} textarea{display:block;max-width:100%;box-sizing:border-box} .author-plain{font:18px Arial;border:2px solid #135784;background:#d6e5f4;color:#123046} #observe{grid-column:span 2} #observe textarea{width:100%}';
document.head.append(host);
const controls = {}; window.textareaAudit=controls;
const multiline = ['Text wraps when the layout gets narrower, even without any new input.', 'Second line of a note.', 'Third line, followed by another.', 'Fourth line.', 'Fifth line.'].join(String.fromCharCode(10));
function App(){
 const [value,setValue]=useState(''),[raw,setRaw]=useState(''),[narrow,setNarrow]=useState(false),[visible,setVisible]=useState(true),[font,setFont]=useState(false),[showRef,setShowRef]=useState(true);
 const forwarded=useRef(null);
 useEffect(()=>{ controls.external=setValue; controls.narrow=setNarrow; controls.font=setFont; controls.visible=setVisible; controls.ref=forwarded; controls.showRef=setShowRef; },[]);
 const form=(id,label,p={}) => h('section',{key:id,id:id+'-case'},h('label',{htmlFor:id},label),h(InputTextarea,{id,rows:2,cols:18,...p}));
 return h('main',{id:'cases'},
   h('section',null,h('button',{id:'before',type:'button'},'Before input')),
   form('control','Address',{value,onChange:e=>setValue(e.target.value),placeholder:'Street and number',pt:{root:{'data-pt':'native'}}}),
   form('filled','Filled',{variant:'filled',defaultValue:'Two streets'}),
   form('invalid','Invalid',{invalid:true,'aria-invalid':'true',defaultValue:'Invalid entry'}),
   form('disabled','Disabled',{disabled:true,defaultValue:'Unavailable'}),
   form('readonly','Read only',{readOnly:true,defaultValue:'Cannot change'}),
   form('keyfilter','Integers',{keyfilter:'int'}),
   form('validate','Integer validation only',{keyfilter:'int',validateOnly:true,value:raw,onChange:e=>setRaw(e.target.value)}),
   form('plain','Unstyled',{unstyled:true,className:'author-plain',defaultValue:'App styling'}),
   form('custom','Custom',{defaultValue:'Consumer styling',...(theme?{dt:{root:{color:'#135784',borderColor:'#371fc2'}}}:{style:{'--mantle-inputtextarea-root-color':'#135784','--mantle-inputtextarea-root-border-color':'#371fc2'}})}),
   form('rtl','RTL',{defaultValue:'مرحبا بالعالم',dir:'rtl','aria-label':'Arabic note'}),
   form('tooltip','Help below',{tooltip:'Help for this note',tooltipOptions:{showDelay:0,hideDelay:0,position:'top'}}),
   showRef?form('ref','Ref sample',{ref:forwarded,defaultValue:'Native ref'}):null,
   h('section',{id:'observe',style:{width:narrow?'120px':'360px',display:visible?'block':'none'}},h('label',{htmlFor:'auto'},'Automatic sizing'),
     h(InputTextarea,{id:'auto',rows:2,autoResize:true,'aria-label':'Automatic sizing',style:{maxHeight:'220px',fontSize:font?'23px':undefined},defaultValue:multiline})),
   form('capped','Height limited',{autoResize:true,style:{maxHeight:'104px'}})
 );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false}},h(App)));
`;

async function verify(page, url, mode, scheme, theme) {
    let checks = 0;
    const styles = {},
        pictures = {},
        findings = [],
        errors = [];
    const check = (name, verdict, detail) => {
        checks++;
        if (!verdict) findings.push({ name, detail });
    };
    const field = (name) => page.locator('#' + name);
    const hold = async () => {
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    const size = (field) => field.evaluate((el) => ({ h: el.clientHeight, w: el.clientWidth, scroll: el.scrollHeight, overflow: getComputedStyle(el).overflowY }));
    const appearance = (field) =>
        field.evaluate(async (el) => {
            const css = getComputedStyle(el),
                pseudo = getComputedStyle(el, '::placeholder');
            return Object.fromEntries([
                ...['fontFamily', 'fontSize', 'lineHeight', 'padding', 'borderRadius', 'borderColor', 'color', 'backgroundColor', 'outlineStyle', 'outlineWidth', 'outlineColor', 'opacity', 'resize', 'direction'].map((key) => [key, css[key]]),
                ['placeholder', pseudo.color],
                ['width', el.offsetWidth],
                ['height', el.offsetHeight]
            ]);
        });
    const screenshot = async (name, locator = field('cases')) => {
        if (!process.env.MANTLE_TEST_SCREENSHOTS) return;
        await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
        const file = join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, mode, scheme, name].join('-') + '.png');
        const image = await locator.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        pictures[name] = { file, sha: createHash('sha256').update(image).digest('hex') };
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const input = field('control');
    await input.waitFor().catch((error) => {
        throw new Error(JSON.stringify(errors), { cause: error });
    });
    await page.evaluate(() => document.fonts.ready);
    await hold();
    check('label exposes native text area', await page.getByRole('textbox', { name: 'Address', exact: true }).evaluate((el) => el.tagName === 'TEXTAREA'));
    check('PT is applied to native element', (await input.getAttribute('data-pt')) === 'native');
    check('native RTL and label render', await field('rtl').evaluate((el) => el.dir === 'rtl' && el.value === 'مرحبا بالعالم'));
    check('disabled and readonly differ', (await field('disabled').isDisabled()) && (await field('readonly').isEnabled()) && !(await field('readonly').isEditable()));
    check('filled and invalid styling markers', (await field('filled').evaluate((el) => el.classList.contains('p-filled'))) && (await field('invalid').getAttribute('aria-invalid')) === 'true');
    check('unstyled carries only author styling', await field('plain').evaluate((el) => el.className === 'author-plain' && getComputedStyle(el).fontSize === '18px'));
    check('native ref is forwarded', await page.evaluate(() => window.textareaAudit.ref.current === document.querySelector('#ref')));
    if (mode !== 'v10-static') {
        const custom = await appearance(field('custom'));
        check('consumer color and border overrides', custom.color === 'rgb(19, 87, 132)' && custom.borderColor === 'rgb(55, 31, 194)', custom);
    }
    for (const id of ['control', 'filled', 'invalid', 'disabled', 'readonly', 'plain', 'custom', 'rtl', 'auto']) styles[id] = await appearance(field(id));
    await screenshot('rest');
    await field('before').focus();
    await page.keyboard.press('Tab');
    check('keyboard tab moves to textarea', await input.evaluate((el) => el === document.activeElement));
    check('native keyboard focus visible', await input.evaluate((el) => el.matches(':focus-visible')));
    styles.focus = await appearance(input);
    await screenshot('focus', field('control-case'));
    await input.press('End');
    await page.keyboard.type('One');
    await page.keyboard.press('Enter');
    await page.keyboard.type('two');
    check('controlled multiline edit', (await input.inputValue()) === 'One' + String.fromCharCode(10) + 'two');
    check('filled class tracks editing', await input.evaluate((el) => el.classList.contains('p-filled')));
    await page.evaluate(() => window.textareaAudit.external(''));
    await hold();
    check('external clear resets filled marker', (await input.inputValue()) === '' && (await input.evaluate((el) => !el.classList.contains('p-filled'))));
    await field('readonly').focus();
    await page.keyboard.type('x');
    check('readonly cannot modify', (await field('readonly').inputValue()) === 'Cannot change');
    await field('keyfilter').focus();
    await field('keyfilter').pressSequentially('a-3Q9');
    check('integer keyfilter', (await field('keyfilter').inputValue()) === '-39', await field('keyfilter').inputValue());
    await field('validate').focus();
    await field('validate').pressSequentially('a3');
    check('validateOnly retains input', (await field('validate').inputValue()) === 'a3', await field('validate').inputValue());
    await screenshot('interaction');
    await field('tooltip').hover();
    const tip = page.getByRole('tooltip');
    const tipAppeared = await tip.waitFor({ timeout: 3000 }).then(
        () => true,
        () => false
    );
    check('tooltip becomes visible', tipAppeared);
    if (!tipAppeared && mode !== 'v10-static') throw new Error('Expected installed InputTextarea tooltip');
    if (tipAppeared) check('tooltip exposes its text', (await tip.textContent()) === 'Help for this note');
    if (tipAppeared) await screenshot('tooltip', tip);
    await page.mouse.move(2, 2);
    await page.getByRole('tooltip').waitFor({ state: 'hidden', timeout: 3000 });
    const auto = field('auto');
    const wide = await size(auto);
    await page.evaluate(() => window.textareaAudit.narrow(true));
    await hold();
    await hold();
    const narrow = await size(auto);
    check('responsive wrapping updates height', narrow.w < wide.w && narrow.h > wide.h, { wide, narrow });
    await page.evaluate(() => {
        window.textareaAudit.narrow(false);
        window.textareaAudit.font(true);
    });
    await hold();
    await hold();
    const bigger = await size(auto);
    check('font-only visual changes update height', bigger.h > wide.h, { wide, bigger });
    await page.evaluate(() => window.textareaAudit.visible(false));
    await auto.waitFor({ state: 'hidden' });
    await page.evaluate(() => {
        window.textareaAudit.font(false);
        window.textareaAudit.visible(true);
    });
    await auto.waitFor();
    await hold();
    await hold();
    const revealed = await size(auto);
    check('visible again reflows to correct height', Math.abs(revealed.h - wide.h) <= 2, { wide, revealed });
    const capped = field('capped');
    const base = await size(capped);
    await capped.fill(Array.from({ length: 18 }, (_, i) => 'Line ' + i).join(String.fromCharCode(10)));
    await hold();
    const cap = await size(capped);
    check('typing expands to height cap and enables scroll', cap.h > base.h && cap.h <= 104 && cap.scroll > cap.h && cap.overflow === 'scroll', { base, cap });
    await screenshot('capped', field('capped-case'));
    await capped.clear();
    await hold();
    const shrunk = await size(capped);
    check('clearing restores original height', Math.abs(shrunk.h - base.h) <= 2, { base, shrunk });
    await page.evaluate(() => window.textareaAudit.showRef(false));
    await field('ref').waitFor({ state: 'detached' });
    await hold();
    check('on unmount native object ref clears', await page.evaluate(() => window.textareaAudit.ref.current === null));
    check('no page errors', !errors.length, errors);
    return { checks, styles, pictures, findings };
}

const legacy = process.env.MANTLE_TEST_V10_STATIC === '1';
const result = await runPackedAuraBrowser({ fixture, verify, name: 'inputtextarea-state-matrix', useInstalledPackage: !legacy, v10CssPath: process.env.MANTLE_TEST_TEXTAREA_BASELINE_CSS, pageOptions: { viewport: { width: 950, height: 1000 } } });
const comparisons = [],
    paintDifferences = [];
for (const css of result.filter((row) => row.mode === 'static')) {
    const runtime = result.find((row) => row.mode === 'runtime' && row.theme === css.theme && row.scheme === css.scheme);
    assert.ok(runtime);
    for (const [state, picture] of Object.entries(css.pictures)) {
        const other = runtime.pictures[state];
        assert.ok(other);
        comparisons.push({ theme: css.theme, scheme: css.scheme, state, same: picture.sha === other.sha, files: [picture.file, other.file] });
    }
    for (const [state, value] of Object.entries(css.styles)) if (JSON.stringify(value) !== JSON.stringify(runtime.styles[state])) paintDifferences.push({ theme: css.theme, scheme: css.scheme, state, styles: [value, runtime.styles[state]] });
}
const summary = {
    contexts: result.length,
    checks: result.reduce((sum, row) => sum + row.checks, 0),
    comparisons,
    paintDifferences,
    findings: result.flatMap((row) => row.findings.map((f) => ({ ...f, theme: row.theme, scheme: row.scheme, mode: row.mode })))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(
    JSON.stringify({ contexts: summary.contexts, checks: summary.checks, pairs: comparisons.length, imagesExact: comparisons.filter((row) => row.same).length, computedDifferences: paintDifferences.length, findings: summary.findings.length })
);
