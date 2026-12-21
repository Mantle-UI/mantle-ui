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
    "import { createElement as h, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { Panel } from '@mantle-ui/react/panel';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    'IMPORT_PRESET',
    String.raw`
const opts={theme:PRESET,cssTransition:false,ripple:false};
const css=document.createElement('style');
css.textContent='body{margin:0;font:14px/1.35 system-ui}.panel-audit{max-width:980px;box-sizing:border-box;padding:12px;background:var(--audit-bg);color:var(--audit-fg)}.panel-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:14px;margin-block:14px}.panel-audit h2{margin:0 0 8px;font-size:16px}.panel-audit .native-field,.panel-audit .sample-button{appearance:none;border:1px solid #71819a;background:#eceef4;color:#17233a;padding:3px 6px;font:inherit;border-radius:3px}.panel-audit .native-field{max-width:100%;box-sizing:border-box}.panel-audit .unstyled-consumer{border:1px dashed currentColor;padding:6px}.panel-audit p{margin:0}.panel-audit .marker{display:inline-grid;place-items:center;background:#28425e;color:#fff;border-radius:50%;width:18px;height:18px;font-size:10px;margin-inline-end:5px}.panel-audit .nested-panel{margin-top:5px}.panel-audit .header-end,.panel-audit .footer-template{display:flex;align-items:center;gap:4px}';
document.head.append(css);
const button=(label,props={})=>h('button',{className:'sample-button',...props},label);
const input=(id,label)=>h('input',{id,'aria-label':label,className:'native-field',defaultValue:'Initial value'});
const icon=(kind,props={})=>h('svg',{...props,width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','aria-hidden':'true','data-state-icon':kind},h('path',{d:kind==='closed'?'M3 8h10M8 3v10':'M3 8h10'}));
const customTitle=h('strong',{id:'custom-title'},'Report details');
window.panelEvents=[];
function App(){
 const ordinary=useRef(null), custom=useRef(null), plain=useRef(null), imperative=useRef(null);
 const [allowed,setAllowed]=useState(false);
 const [collapsed,setCollapsed]=useState(true);
 const push=x=>window.panelEvents.push(x);
 window.panelRefs={ordinary,custom,plain,imperative};
 return h('main',{className:'panel-audit','data-react-version':version},
  h('section',{id:'basic-area'},h('h2',null,'Plain Panel and empty slots'),
   h('div',{className:'panel-pair'},
    h(Panel,{id:'ordinary',ref:ordinary,header:'Basic header',footer:'Basic footer'},h('p',null,'Basic child content')),
    h(Panel,{id:'zero',header:0,footer:0},h('p',null,'Zero header and footer')),
    h(Panel,{id:'omitted'},h('p',null,'Header and footer not supplied')),
    h(Panel,{id:'node-label',header:h('strong',null,'Visible node header'),toggleable:true,collapsed:true},'Label probe'))),
  h('div',{id:'toggle-area',className:'panel-pair'},
   h('section',null,h('h2',null,'Toggle and nested child'),
    button('Before panel',{id:'before'}),
    h(Panel,{id:'expanded',header:'Toggle details',footer:h('span',null,'Persistent footer'),toggleable:true,onExpand:()=>push('expanded'),onCollapse:()=>push('collapsed')},
      input('edit','Editable field'),h(Panel,{id:'nested',className:'nested-panel',header:'Nested details',toggleable:true,collapsed:true},input('nested-input','Nested input'))),
    button('After panel',{id:'after'})),
   h('section',{dir:'rtl'},h('h2',null,'RTL composed templates'),
    h(Panel,{id:'custom',ref:custom,header:props=>props.id==='custom'?customTitle:'Unexpected header props',
      footer:props=>h('span',{'data-footer-prop':props.id},'Report status'),
      icons:props=>button('Panel tools',{'data-icons-prop':props.id,onClick:()=>push('tools')}),
      headerTemplate:options=>h('div',{className:options.className,'data-layout':'header','data-template-id':options.id,'data-template-collapsed':String(options.collapsed)},
        h('div',null,h('span',{className:'marker','aria-hidden':true},'AB'),options.titleElement),
        h('div',{className:'header-end'},options.iconsElement)),
      footerTemplate:options=>h('div',{className:'footer-template','data-footer-template':options.props.id},options.element,h('span',null,'Extra footer item')),
      toggleable:true,collapsed:true,expandIcon:({iconProps})=>icon('closed',iconProps),collapseIcon:icon('open'),
      pt:{root:{'data-custom':'root'},title:{'data-custom':'title'},icons:{'data-custom':'icons'},toggler:{'aria-labelledby':'custom-title','data-custom':'toggle'},
        togglerIcon:{'data-custom':'icon'},toggleableContent:({state})=>({'data-custom':'region','data-collapsed':String(state.collapsed)}),content:{'data-custom':'content'},footer:{'data-custom':'footer'}}},
      input('custom-input','Custom input')))),
  h('div',{id:'secondary-area',className:'panel-pair'},
   h('section',null,h('h2',null,'Disabled through PT'),
    button('Before disabled',{id:'before-disabled'}),
    h(Panel,{id:'disabled',header:'Disabled toggle',toggleable:true,collapsed:true,pt:{toggler:{disabled:true}},onExpand:()=>push('disabled click')},input('disabled-input','Disabled panel content')),
    button('After disabled',{id:'after-disabled'})),
   h('section',null,h('h2',null,'Controlled visibility and native names'),
    button('Allow toggle',{id:'allow',onClick:()=>setAllowed(true)}),
    h(Panel,{id:'controlled',header:'Controlled group',toggleable:true,collapsed,onToggle:e=>{push('intent:'+e.value);if(allowed)setCollapsed(e.value);}},input('controlled-input','Controlled field')),
    h(Panel,{id:'documented-label',header:'Visible name',toggleable:true,collapsed:true,toggleButtonProps:{'aria-label':'Name via documented prop'}},'Hidden contents')),
   h('section',null,h('h2',null,'Unstyled with pass-through'),
    h(Panel,{id:'unstyled',ref:plain,className:'unstyled-consumer',unstyled:true,header:'Unstyled panel',toggleable:true,pt:{root:{'data-plain':'root'},content:{'data-plain':'content'},toggler:{'data-plain':'toggler'}}},h('p',null,'No generated classes'))),
   h('section',null,h('h2',null,'Public methods'),
    h(Panel,{id:'imperative',ref:imperative,header:'Imperative controls',toggleable:true,collapsed:true},input('ref-input','Ref content'))))
 );
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:opts},h(App)));
`
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const frames = {},
        findings = [],
        errors = [],
        details = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const app = page.locator('.panel-audit'),
        ordinary = page.locator('#ordinary'),
        expanded = page.locator('#expanded'),
        custom = page.locator('#custom'),
        disabled = page.locator('#disabled'),
        controlled = page.locator('#controlled'),
        unstyled = page.locator('#unstyled');
    const mainButton = expanded.getByRole('button', { name: 'Toggle details', exact: true });
    const customButton = custom.getByRole('button', { name: 'Report details', exact: true });
    assert.match(await app.getAttribute('data-react-version'), /^19\./);
    await mainButton.evaluate((el) => {
        const style = getComputedStyle(el);
        const bg = style.getPropertyValue('--mantle-surface-ground').trim();
        const fg = style.getPropertyValue('--mantle-text-color').trim();
        if (!bg || !fg) throw Error('Missing themed canvas');
        document.documentElement.style.setProperty('--audit-bg', bg);
        document.documentElement.style.setProperty('--audit-fg', fg);
        document.body.style.backgroundColor = bg;
        document.body.style.color = fg;
        // Match native form-control paint in the consumer shell, including unstyled instances.
        document.documentElement.style.colorScheme = 'only light';
        document.body.style.colorScheme = 'only light';
    });
    await page.evaluate(() => document.fonts.ready);
    const shot = async (label, node) => {
        const file = [theme, mode, scheme, label].join('-') + '.png';
        const image = await node.screenshot({ path: join(directory, file), animations: 'disabled', scale: 'css' });
        frames[label] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const linkRegion = async (trigger, container) => {
        const id = await trigger.getAttribute('aria-controls');
        const region = container.locator('[id="' + id + '"][role=region]');
        await region.waitFor();
        assert.equal(await region.getAttribute('aria-labelledby'), await container.locator('.p-panel-title').first().getAttribute('id'));
        return region;
    };
    const actualPaint = (locator) =>
        locator.evaluate((el) => {
            const style = getComputedStyle(el),
                svg = el.querySelector('svg');
            return { color: style.color, background: style.backgroundColor, outline: [style.outlineColor, style.outlineStyle, style.outlineWidth], shadow: style.boxShadow, icon: svg ? getComputedStyle(svg).color : null };
        });
    assert.equal(await ordinary.locator('.p-panel-header').textContent(), 'Basic header');
    assert.equal(await ordinary.locator('.p-panel-footer').textContent(), 'Basic footer');
    assert.equal(await ordinary.getByRole('region', { name: 'Basic header' }).textContent(), 'Basic child content');
    assert.equal(await ordinary.getByRole('button').count(), 0);
    assert.equal(await page.locator('#omitted .p-panel-header,#omitted .p-panel-footer').count(), 0);
    const zero = page.locator('#zero');
    const zeroParts = await zero.locator('.p-panel-header,.p-panel-footer').evaluateAll((nodes) => nodes.map((el) => el.textContent));
    if (JSON.stringify(zeroParts) !== JSON.stringify(['0', '0'])) findings.push({ kind: 'zero-header-footer', zeroParts });
    const nodeButton = page.locator('#node-label').getByRole('button');
    if ((await nodeButton.getAttribute('aria-label')) !== 'Visible node header') findings.push({ kind: 'node-header-default-toggle-name', ariaLabel: await nodeButton.getAttribute('aria-label') });
    assert.ok(await page.evaluate(() => window.panelRefs.ordinary.current.getElement() === document.querySelector('#ordinary') && window.panelRefs.ordinary.current.getContent() === document.querySelector('#ordinary_content')));
    await shot('basic', page.locator('#basic-area'));

    const mainRegion = await linkRegion(mainButton, expanded);
    assert.equal(await mainButton.getAttribute('aria-expanded'), 'true');
    assert.equal(await mainButton.locator('svg').count(), 1);
    details.rest = await actualPaint(mainButton);
    await mainButton.hover();
    details.hover = await actualPaint(mainButton);
    await page.mouse.down();
    details.active = await actualPaint(mainButton);
    await shot('toggle-pressed', expanded);
    await page.mouse.up();
    await mainRegion.waitFor({ state: 'detached' });
    assert.equal(await mainButton.getAttribute('aria-expanded'), 'false');
    assert.equal(await expanded.locator('.p-panel-footer').textContent(), 'Persistent footer');
    await shot('toggle-collapsed', expanded);
    await page.mouse.move(900, 10);
    details.collapsedRest = await actualPaint(mainButton);
    await page.locator('#before').focus();
    await page.keyboard.press('Tab');
    assert.ok(await mainButton.evaluate((el) => el === document.activeElement));
    details.focus = await actualPaint(mainButton);
    if (details.focus.shadow === details.collapsedRest.shadow && details.focus.outline[1] === 'none' && details.focus.background === details.collapsedRest.background && details.focus.color === details.collapsedRest.color)
        findings.push({ kind: 'no-keyboard-focus-paint' });
    await shot('toggle-focused', expanded);
    await page.keyboard.press('Enter');
    await mainRegion.waitFor();
    assert.equal(await mainButton.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Tab');
    const input = page.locator('#edit');
    assert.ok(await input.evaluate((el) => el === document.activeElement));
    await input.fill('Changed draft');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await mainButton.evaluate((el) => el === document.activeElement));
    const nested = page.locator('#nested').getByRole('button', { name: 'Nested details' });
    await nested.press('Space');
    await page.locator('#nested-input').waitFor();
    await mainButton.press('Space');
    await mainRegion.waitFor({ state: 'detached' });
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#after').evaluate((el) => el === document.activeElement));
    await mainButton.press('Enter');
    await input.waitFor();
    assert.equal(await input.inputValue(), 'Initial value');
    assert.equal(await nested.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(await page.evaluate(() => window.panelEvents.splice(0)), ['collapsed', 'expanded', 'collapsed', 'expanded']);

    assert.equal(await custom.getAttribute('data-custom'), 'root');
    assert.equal(await custom.locator('[data-layout=header]').getAttribute('data-template-id'), 'custom_header');
    assert.equal(await custom.locator('[data-template-collapsed=true]').count(), 1);
    assert.equal(await custom.locator('[data-custom=title]').textContent(), 'Report details');
    assert.equal(await custom.locator('[data-custom=icons] [data-icons-prop=custom]').count(), 1);
    assert.equal(await custom.locator('[data-footer-template=custom] [data-custom=footer] [data-footer-prop=custom]').count(), 1);
    assert.equal(await custom.getByText('Extra footer item', { exact: true }).count(), 1);
    assert.equal(await customButton.getAttribute('data-custom'), 'toggle');
    const rtl = await custom.evaluate((el) => {
        const head = el.querySelector('[data-layout=header]'),
            icon = head.querySelector('[data-custom=toggle]').getBoundingClientRect();
        const title = head.querySelector('[data-custom=title]').getBoundingClientRect();
        return { direction: getComputedStyle(head).direction, gap: title.left - icon.right };
    });
    details.rtl = rtl;
    if (rtl.direction !== 'rtl' || rtl.gap < 0) findings.push({ kind: 'rtl-header-action-order', ...rtl });
    assert.equal(await customButton.locator('[data-state-icon=closed]').count(), 1);
    assert.equal(await customButton.locator('[data-custom=icon]').count(), 1);
    await shot('rtl-custom-collapsed', custom);
    await custom.getByRole('button', { name: 'Panel tools' }).click();
    assert.equal(await customButton.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(await page.evaluate(() => window.panelEvents.splice(0)), ['tools']);
    await customButton.press('Enter');
    assert.equal(await customButton.locator('[data-state-icon=open]').count(), 1);
    const rtlRegion = await linkRegion(customButton, custom);
    assert.equal(await rtlRegion.getAttribute('data-collapsed'), 'false');
    assert.equal(await rtlRegion.getAttribute('data-custom'), 'region');
    assert.equal(await rtlRegion.locator('[data-custom=content]').count(), 1);
    assert.ok(await page.evaluate(() => window.panelRefs.custom.current.getContent() === document.querySelector('#custom_content')));
    await shot('rtl-custom-expanded', custom);

    const disabledToggle = disabled.getByRole('button', { name: 'Disabled toggle' });
    assert.ok(await disabledToggle.isDisabled());
    assert.equal(await disabledToggle.getAttribute('aria-expanded'), 'false');
    await disabledToggle.evaluate((el) => el.click());
    await page.locator('#before-disabled').focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#after-disabled').evaluate((el) => el === document.activeElement));
    assert.deepEqual(await page.evaluate(() => window.panelEvents), []);
    assert.equal(await disabledToggle.getAttribute('aria-expanded'), 'false');
    await shot('disabled', disabled);

    const controlledToggle = controlled.getByRole('button', { name: 'Controlled group' });
    await controlledToggle.click();
    assert.equal(await controlledToggle.getAttribute('aria-expanded'), 'false');
    await page.locator('#allow').click();
    await controlledToggle.press('Space');
    await controlled.getByRole('textbox', { name: 'Controlled field' }).waitFor();
    assert.equal(await controlledToggle.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await page.evaluate(() => window.panelEvents.splice(0)), ['intent:false', 'intent:false']);
    const docButton = page.locator('#documented-label').getByRole('button');
    if ((await docButton.getAttribute('aria-label')) !== 'Name via documented prop') findings.push({ kind: 'documented-toggleButtonProps-not-applied' });
    assert.equal(await unstyled.getAttribute('data-plain'), 'root');
    assert.equal(await unstyled.locator('[data-plain=content]').textContent(), 'No generated classes');
    assert.equal(await unstyled.locator('[data-plain=toggler]').count(), 1);
    assert.equal(await unstyled.locator('[class^=p-panel], [class^=p-toggleable]').count(), 0);
    assert.ok(await page.evaluate(() => window.panelRefs.plain.current.getElement() === document.querySelector('#unstyled')));
    await shot('unstyled', unstyled);
    await page.evaluate(() => window.panelRefs.imperative.current.expand());
    await page.locator('#ref-input').waitFor();
    await page.evaluate(() => window.panelRefs.imperative.current.collapse());
    await page.locator('#ref-input').waitFor({ state: 'detached' });
    await page.evaluate(() => window.panelRefs.imperative.current.toggle());
    await page.locator('#ref-input').waitFor();
    assert.deepEqual(errors, []);
    return { findings, frames, details };
}

const contexts = await runPackedAuraBrowser({ fixture, verify, name: 'panel-doc-state-delta', useInstalledPackage: true, pageOptions: { viewport: { width: 960, height: 1000 } } });
const diffs = [];
for (const css of contexts.filter((c) => c.mode === 'static')) {
    const token = contexts.find((c) => c.mode === 'runtime' && c.theme === css.theme && c.scheme === css.scheme);
    assert.ok(token);
    for (const name of Object.keys(css.frames)) {
        if (css.frames[name].sha256 !== token.frames[name].sha256) diffs.push({ theme: css.theme, scheme: css.scheme, name, files: [css.frames[name].file, token.frames[name].file] });
    }
}
const summary = { contexts: contexts.length, screenshotPairs: (contexts.length * 8) / 2, diffs, findings: contexts.flatMap((c) => c.findings.map((detail) => ({ theme: c.theme, mode: c.mode, scheme: c.scheme, ...detail }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshotPairs: summary.screenshotPairs, imageDiffs: diffs.length, findings: summary.findings.length }));
if (process.env.MANTLE_TEST_PANEL_DELTA_OBSERVE !== '1') assert.equal(summary.findings.length, 0);
