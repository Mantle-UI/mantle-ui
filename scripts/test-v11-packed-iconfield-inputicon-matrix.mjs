/* IconField and InputIcon public contracts in installed Mantle, across both style paths. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const themes = process.env.MANTLE_TEST_V10_STATIC === '1' ? [] : JSON.parse(await readFile(join(process.argv[2], 'themes', 'presets.json'), 'utf8'));

const fixture = `
import {Component, createElement as h, useState,createRef} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {InputIcon} from '@mantle-ui/react/inputicon';
import {IconField} from '@mantle-ui/react/iconfield';
import {InputText} from '@mantle-ui/react/inputtext';
IMPORT_PRESET
const config = {theme:PRESET, cssTransition:false};
const refs = {field:createRef(),icon:createRef()};
window.fieldAudit=refs;
const css = document.createElement('style');
css.textContent = 'body{margin:0} #cases{padding:18px;display:grid;grid-template-columns:repeat(2,240px);gap:10px;font:16px/1.35 Arial,sans-serif} #cases>*{min-width:0} .fixture-case input{width:100%;box-sizing:border-box} .fixture-case [data-ui-test="plain-icon"]{display:inline-flex} @keyframes fixture-spin{to{transform:rotate(360deg)}} .fixture-spinner{display:inline-flex;animation:fixture-spin 2s linear infinite}';
document.head.append(css);
const svg = (name,props={}) => h('svg',{width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','aria-hidden':true,'data-glyph':name,...props},
    name==='search' ? h('path',{d:'M11 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 4 4'}) : h('path',{d:'M8 3a5 5 0 1 1-5 5'}));
class Guard extends Component {
    state = { broken: false };
    static getDerivedStateFromError() { return {broken:true}; }
    render() { return this.state.broken ? h('span',{id:'optional-failed'},'Optional child error') : this.props.children; }
}
const variants = [
    {id:'left',position:'left',label:'Search',props:{placeholder:'Find a record'}},
    {id:'right',label:'Pending search',loading:true,props:{placeholder:'Loading'}},
    {id:'rtl-left',position:'left',label:'RTL left',dir:'rtl',props:{defaultValue:'Left'}},
    {id:'rtl-right',position:'right',label:'RTL right',dir:'rtl',props:{defaultValue:'Right'}},
    {id:'invalid',position:'right',label:'Invalid record',props:{invalid:true,defaultValue:'Invalid'}},
    {id:'disabled',position:'left',label:'Disabled record',props:{disabled:true,defaultValue:'Disabled'}},
    {id:'readonly',label:'Read-only record',props:{readOnly:true,defaultValue:'Read only'}},
    {id:'filled',position:'left',label:'Filled variant',props:{variant:'filled',defaultValue:'Filled'}}
];
function Field({id,position,label,dir,loading,props = {}}){
    return h(IconField,{id,dir,...(position ? {iconPosition:position} : {}),ref:id==='left'?refs.field:null,className:'fixture-case',pt:{root:{'data-ui-test':id}}},
        h(InputIcon,{'aria-hidden':true,ref:id==='left'?refs.icon:null,className:loading?'fixture-spinner':undefined,pt:{root:{'data-ui-test':'glyph'}}}, svg(loading?'spinner':'search')),
        h(InputText,{'aria-label':label,...props}));
}
function App(){
 const [text,setText]=useState('Controlled');
 const overrides = config.theme ? {
    dt:{root:{iconOffset:'19px',inputPadding:'44px'}},
    icon:{dt:{root:{color:'#8245a5',size:'18px'}}}
 } : {
    style:{'--mantle-iconfield-root-icon-offset':'19px','--mantle-iconfield-root-input-padding':'44px'},
    icon:{style:{'--mantle-inputicon-root-color':'#8245a5','--mantle-inputicon-root-size':'18px'}}
 };
 const {icon, ...field}=overrides;
 return h('main',{id:'cases'},
    variants.map(({id,...variant})=>h(Field,{key:id,id,...variant})),
    h(IconField,{id:'controlled',className:'fixture-case'},
        h(InputText,{value:text,onChange:ev=>setText(ev.target.value),'aria-label':'Controlled input'}),
        h(InputIcon,{'aria-hidden':true},svg('search'))),
    h(IconField,{id:'override',className:'fixture-case',iconPosition:'left',...field},
        h(InputIcon,{...icon,'aria-hidden':true},svg('search')),h(InputText,{'aria-label':'Override control',defaultValue:'Override'})),
    h(IconField,{id:'unstyled',className:'fixture-case',unstyled:true,pt:{root:{'data-ui-test':'plain-field'}}},
        h(InputIcon,{unstyled:true,pt:{root:{'data-ui-test':'plain-icon'}},'aria-hidden':true},svg('search')),
        h(InputText,{unstyled:true,'aria-label':'Unstyled control'})),
    h(InputIcon,{id:'standalone',pt:{root:{'data-ui-test':'standalone-icon'}}},h('span',null,'Standalone content')),
    h(IconField,{id:'empty'}),
    h(Guard,null,h(IconField,{id:'optional'},false,h(InputText,{'aria-label':'Optional sibling'}))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

async function geometry(field) {
    return field.evaluate((root) => {
        const input = root.querySelector('input');
        const icon = root.querySelector('.p-input-icon');
        const toRect = (element) => Object.fromEntries(['left', 'top', 'width', 'height'].map((key) => [key, element.getBoundingClientRect()[key]]));
        const get = (element, properties) => Object.fromEntries(properties.map((key) => [key, getComputedStyle(element).getPropertyValue(key)]));
        return {
            rect: toRect(root),
            input: toRect(input),
            icon: toRect(icon),
            position: get(root, ['position', 'direction']),
            padding: get(input, ['padding-left', 'padding-right']),
            paint: get(icon, ['color', 'position', 'font-size', 'animation-name'])
        };
    });
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const details = {};
    const findings = [];
    const images = {};
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const cases = page.locator('#cases');
    await cases.waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Inspect component pixels on the same host canvas. Otherwise the unstyled outer page is
    // white in the scoped runtime demo and theme-filled in the classic stylesheet demo.
    assert.ok(await cases.locator('.fixture-spinner').evaluate((element) => element.getAnimations().some(({ playState }) => playState === 'running')));
    const visibleScheme = themes.find((preset) => preset.name === theme)?.colorScheme ?? scheme;
    await cases.evaluate((canvas, preference) => {
        const owner = getComputedStyle(canvas.querySelector('#left'));
        const ground = owner.getPropertyValue('--mantle-surface-ground').trim() || owner.getPropertyValue('--surface-ground').trim();
        const text = owner.getPropertyValue('--mantle-text-color').trim() || owner.getPropertyValue('--text-color').trim();
        if (ground) canvas.style.backgroundColor = ground;
        if (text) canvas.style.color = text;
        canvas.querySelector('#unstyled input').style.colorScheme = preference;
        // Validate that the spinner has an animation, with both paths measured at the same phase.
        canvas.querySelector('.fixture-spinner').style.setProperty('transform', 'none', 'important');
    }, visibleScheme);
    if (process.env.MANTLE_TEST_SCREENSHOTS) await mkdir(process.env.MANTLE_TEST_SCREENSHOTS, { recursive: true });
    const show = async (label, area) => {
        if (process.env.MANTLE_TEST_SCREENSHOTS) {
            const file = join(process.env.MANTLE_TEST_SCREENSHOTS, [theme, mode, scheme, label].join('-') + '.png');
            const buffer = await area.screenshot({ path: file, animations: 'disabled' });
            images[label] = { file, sha256: createHash('sha256').update(buffer).digest('hex') };
        }
    };
    for (const id of ['left', 'right', 'rtl-left', 'rtl-right', 'invalid', 'disabled', 'readonly', 'filled']) {
        const row = page.locator('#' + id);
        assert.equal(await row.getAttribute('data-ui-test'), id);
        assert.equal(await row.locator('[data-ui-test=glyph] svg').count(), 1);
        assert.equal(await row.locator('[data-ui-test=glyph]').getAttribute('aria-hidden'), 'true');
        const dims = await geometry(row);
        details[id] = dims;
        const left = id === 'left' || id === 'rtl-left' || id === 'disabled' || id === 'filled';
        assert.equal(await row.evaluate((el, side) => el.classList.contains('p-icon-field-' + side), left ? 'left' : 'right'), true);
        const horizontal = left ? dims.icon.left - dims.rect.left : dims.rect.left + dims.rect.width - dims.icon.left - dims.icon.width;
        const padding = parseFloat(dims.padding[left ? 'padding-left' : 'padding-right']);
        const vertical = Math.abs(dims.icon.top + dims.icon.height / 2 - dims.input.top - dims.input.height / 2);
        if (dims.paint.position !== 'absolute' || horizontal < 0 || horizontal > 35 || !Number.isFinite(padding) || padding < horizontal + dims.icon.width - 1 || vertical > 3) {
            findings.push({ kind: 'icon-position-or-overlap', id, horizontal, padding, vertical });
        }
        await show(id, row);
    }
    assert.equal(details.right.paint['animation-name'], 'fixture-spin');
    assert.equal(details['rtl-left'].position.direction, 'rtl');
    assert.equal(details['rtl-right'].position.direction, 'rtl');
    assert.ok(await page.getByRole('textbox', { name: 'Disabled record' }).isDisabled());
    const invalidAria = await page.getByRole('textbox', { name: 'Invalid record' }).getAttribute('aria-invalid');
    if (mode === 'v10-static' && invalidAria !== 'true') {
        findings.push({ kind: 'inputtext-invalid-aria-v10' });
    } else {
        assert.equal(invalidAria, 'true');
    }
    assert.equal(await page.getByRole('textbox', { name: 'Read-only record' }).getAttribute('readonly'), '');
    const editable = page.getByRole('textbox', { name: 'Search', exact: true });
    await editable.fill('Keyboard edit');
    assert.equal(await editable.inputValue(), 'Keyboard edit');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Pending search');
    await show('focused', page.locator('#right'));
    const controlled = page.getByRole('textbox', { name: 'Controlled input' });
    await controlled.fill('New controlled value');
    assert.equal(await controlled.inputValue(), 'New controlled value');
    assert.equal(await page.locator('#unstyled .p-icon-field, #unstyled .p-inputtext, #unstyled .p-input-icon').count(), 0);
    assert.equal(await page.locator('#unstyled').getAttribute('data-ui-test'), 'plain-field');
    assert.equal(await page.locator('#unstyled [data-ui-test=plain-icon]').textContent(), '');
    assert.equal(await page.locator('#standalone[data-ui-test=standalone-icon]').textContent(), 'Standalone content');
    assert.equal(await page.locator('#empty').textContent(), '');
    await show('unstyled', page.locator('#unstyled'));
    await show('standalone', page.locator('#standalone'));
    const refs = await page.evaluate(() => ({ field: window.fieldAudit.field.current === document.querySelector('#left'), icon: window.fieldAudit.icon.current === document.querySelector('#left > .p-input-icon') }));
    if (!refs.field) findings.push({ kind: 'iconfield-forward-ref' });
    if (!refs.icon) findings.push({ kind: 'inputicon-forward-ref' });
    if (await page.locator('#optional-failed').count()) findings.push({ kind: 'optional-react-child' });
    if (mode !== 'v10-static') {
        const override = await geometry(page.locator('#override'));
        details.override = override;
        if (override.icon.left - override.rect.left !== 19 || override.padding['padding-left'] !== '44px' || override.paint.color !== 'rgb(130, 69, 165)' || override.icon.width !== 18) {
            findings.push({ kind: 'scoped-consumer-override', override });
        }
        await show('token-override', page.locator('#override'));
    }
    assert.deepEqual(errors, []);
    return { details, findings, images };
}

const result = await runPackedAuraBrowser({ fixture, verify, name: 'iconfield-inputicon-matrix', useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1', pageOptions: { viewport: { width: 820, height: 980 } } });
const different = [];
let pairs = 0;
for (const row of result.filter((item) => item.mode === 'static')) {
    const next = result.find((item) => item.mode === 'runtime' && item.theme === row.theme && item.scheme === row.scheme);
    assert.ok(next);
    assert.deepEqual(row.details, next.details, row.theme + ' ' + row.scheme + ' geometry and computed paint');
    for (const [name, shot] of Object.entries(row.images)) {
        const other = next.images[name];
        assert.ok(other);
        pairs++;
        if (shot.sha256 !== other.sha256) different.push({ theme: row.theme, scheme: row.scheme, state: name, files: [shot.file, other.file] });
    }
}
const summary = { contexts: result.length, pairs, imageDifferences: different, findings: result.flatMap((row) => row.findings.map((item) => ({ theme: row.theme, scheme: row.scheme, mode: row.mode, ...item }))) };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: result.length, pairs, imageDifferences: different.length, findings: summary.findings.length }));
