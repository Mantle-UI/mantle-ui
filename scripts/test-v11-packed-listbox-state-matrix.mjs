/* Documented ListBox behavior and paint through installed npm exports. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const folder = process.env.MANTLE_TEST_SCREENSHOTS;
if (folder) await mkdir(folder, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {ListBox} from '@mantle-ui/react/listbox';
IMPORT_PRESET
const theme=PRESET, cities=[{name:'Åland',code:'AL'},{name:'Berlin',code:'BE'},{name:'Closed',code:'CL',disabled:true},{name:'Geneva',code:'GE'},{name:'Zürich',code:'ZU'}];
const groups=[{label:'North',items:cities.slice(0,3)},{label:'South',items:cities.slice(3)}];
const many=Array.from({length:80},(_,i)=>({name:'Row '+String(i+1).padStart(2,'0'),code:i+1,disabled:i===1}));
const css=document.createElement('style');css.textContent='body{margin:0;font:14px/1.35 system-ui}.scene{display:grid;grid-template-columns:repeat(3,240px);gap:14px;padding:22px}.scenario{min-width:0}.caption{font-size:14px;margin:0 0 6px}.record{display:block;font:12px monospace;min-height:17px}.plain-list{padding:9px;border:2px solid #5997c4}.fixed-row{display:flex;align-items:center}.fixed-row>*{min-width:0}';
document.head.append(css);
window.refs={};
function Field({id,initial=null,useFilter=false,options=cities,...config}){
 const [value,setValue]=useState(initial);const [filterValue,setFilter]=useState('');const [events,setEvents]=useState([]);
 const items=config.virtualScrollerOptions?.itemSize;
 const pt={root:{'data-list-root':id,className:id==='unstyled'?'plain-list':undefined},item:{className:items?'fixed-row':undefined,style:items?{height:items+'px',boxSizing:'border-box'}:undefined},option:{className:items?'fixed-row':undefined,style:items?{height:items+'px',boxSizing:'border-box'}:undefined}};
 return h('section',{id:id+'-case',className:'scenario'},
  h('h2',{className:'caption',id:id+'-label'},id),
  h(ListBox,{id,'aria-labelledby':id+'-label',ref:(instance)=>{window.refs[id]=instance;},options,optionLabel:'name',optionValue:'code',optionDisabled:'disabled',dataKey:'code',value,
   filter:useFilter,filterValue:useFilter?filterValue:undefined,onFilterValueChange:useFilter?e=>setFilter(e.value):undefined,
   filterInputProps:{'aria-label':'Search '+id},onChange:e=>{setEvents(log=>[...log,e.value]);setValue(e.value);},pt,...config}),
  h('output',{className:'record','data-current':JSON.stringify({value,filterValue,events})},JSON.stringify(value)));
}
function App(){
 const [loading,setLoading]=useState(true);
 return h('main',{className:'scene'},
   h(Field,{id:'single',initial:'BE',style:{width:'211px'}}),
   h(Field,{id:'grouped',options:groups,initial:'GE',useFilter:true,invalid:true,filterBy:'name,code',filterLocale:'en',
    optionGroupLabel:'label',optionGroupChildren:'items',optionGroupTemplate:g=>h('strong',{'data-group':g.label},g.label),
    itemTemplate:o=>h('span',{'data-city':o.code},o.name),emptyFilterMessage:()=>h('em',null,'No match in groups')}),
   h(Field,{id:'multiple',multiple:true,initial:[]}),
   h(Field,{id:'disabled',disabled:true,initial:'BE'}),
   h(Field,{id:'empty',options:[],emptyMessage:()=>h('em',null,'No cities')}),
   h(Field,{id:'virtual',options:many,listStyle:{height:'144px'},virtualScrollerOptions:{itemSize:36,style:{height:'100%'},numToleratedItems:2}}),
   h(Field,{id:'loading',options:many,listStyle:{height:'144px'},virtualScrollerOptions:{itemSize:36,style:{height:'100%'},showLoader:true,lazy:true,loading,onLazyLoad:()=>{},loadingTemplate:()=>h('span',{'data-loading':true},'Loading row')}}),
   h('button',{id:'finish-load',type:'button',onClick:()=>setLoading(false)},'Finish load'),
   h(Field,{id:'meta',multiple:true,metaKeySelection:true,initial:[]}),
   h(Field,{id:'unstyled',unstyled:true,initial:'BE'}),
   h(Field,{id:'css',initial:'GE',style:{'--mantle-listbox-option-selected-background':'#4a1d86','--mantle-listbox-option-selected-color':'#ffe6a5'}}),
   h(Field,{id:'dt',initial:'GE',dt:{option:{selectedBackground:'#135268',selectedColor:'#b9ffad'}}}));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme,cssTransition:false,ripple:false}},h(App)));
`;

const paint = async (target) =>
    target.evaluate((e) => {
        const c = getComputedStyle(e);
        const box = e.getBoundingClientRect();

        return {
            background: c.backgroundColor,
            color: c.color,
            border: c.borderTopColor,
            radius: c.borderTopLeftRadius,
            width: box.width,
            height: box.height,
            outline: c.outlineColor,
            outlineStyle: c.outlineStyle,
            outlineWidth: c.outlineWidth,
            shadow: c.boxShadow,
            opacity: c.opacity,
            cursor: c.cursor
        };
    });

async function verify(page, url, mode, scheme, theme) {
    const metrics = {};
    const checks = [];
    const findings = [];
    const errors = [];
    const observations = {};
    page.on('pageerror', (error) => errors.push(error.message));
    const section = (name) => page.locator('#' + name + '-case');
    const root = (name) => page.locator('[data-list-root="' + name + '"]');
    const list = (name) => section(name).getByRole('listbox', { name, exact: true });
    const row = (name, label) => list(name).getByRole('option', { name: label, exact: true });
    const record = async (name) => JSON.parse(await section(name).locator('output').getAttribute('data-current'));
    const focused = async (name, label) => assert.ok((await row(name, label).getAttribute('class')).includes('p-focus'), 'Focused option: ' + label);
    const focusStyle = (name, label) => ({ root: root(name), option: row(name, label) });
    const snapshot = async (id, name, targets) => {
        await page.evaluate(() => document.fonts.ready);
        metrics[id] = Object.fromEntries(await Promise.all(Object.entries(targets).map(async ([key, target]) => [key, await paint(target)])));
        if (folder) await root(name).screenshot({ path: join(folder, [theme, mode, scheme, id].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
    };
    const check = async (id, run) => {
        try {
            await run();
            checks.push(id);
        } catch (e) {
            findings.push({ id, message: String(e.message).split('\n').slice(0, 7).join('\n') });
        }
    };
    const cursorAway = () => page.mouse.move(2, 2);
    const isDark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);

    await page.goto(url);
    await page.addStyleTag({ content: isDark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await list('single').waitFor();
    await check('single-select-pointer-and-roving-focus', async () => {
        const name = 'single';
        assert.equal(await row(name, 'Berlin').getAttribute('aria-selected'), 'true');
        await snapshot('single-rest-selected', name, { ...focusStyle(name, 'Berlin'), disabled: row(name, 'Closed') });
        await page.keyboard.press('Tab');
        assert.ok(await list(name).evaluate((element) => element.ownerDocument.activeElement === element));
        observations.tabInitialOption = await list(name).locator('.p-focus').first().textContent();
        await snapshot('single-tab-entry', name, { root: root(name), option: list(name).locator('.p-focus').first() });
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowDown');
        await focused(name, 'Berlin');
        await snapshot('single-focus-selected', name, focusStyle(name, 'Berlin'));
        await page.keyboard.press('Home');
        await focused(name, 'Åland');
        await snapshot('single-focus-plain', name, focusStyle(name, 'Åland'));
        await page.keyboard.press('ArrowDown');
        await focused(name, 'Berlin');
        await page.keyboard.press('ArrowDown');
        await focused(name, 'Geneva');
        assert.equal(await row(name, 'Closed').getAttribute('aria-disabled'), 'true');
        await page.keyboard.press('End');
        await focused(name, 'Zürich');
        await page.keyboard.press('Enter');
        assert.equal((await record(name)).value, 'ZU');
        await page.keyboard.press('Space');
        assert.equal((await record(name)).value, null);
        await page.keyboard.press('Home');
        await page.keyboard.press('g');
        observations.typeAheadGeneva = await list(name).locator('.p-focus').first().textContent();
        await row(name, 'Geneva').click();
        assert.equal((await record(name)).value, 'GE');
        await snapshot('single-selected-hover', name, focusStyle(name, 'Geneva'));
        await row(name, 'Åland').hover();
        await snapshot('single-hover-unselected', name, focusStyle(name, 'Åland'));
        const box = await row(name, 'Closed').boundingBox();
        await page.mouse.click(box.x + 8, box.y + 8);
        assert.equal((await record(name)).value, 'GE');
    });
    await check('filter-groups-template-invalid-and-empty', async () => {
        const name = 'grouped';
        const search = section(name).getByRole('textbox', { name: 'Search grouped' });
        await cursorAway();
        assert.equal(await section(name).locator('[data-group]').count(), 2);
        assert.equal(await section(name).locator('[data-city]').count(), 5);
        await snapshot('filter-group-invalid', name, { root: root(name), group: section(name).locator('[data-group]').first().locator('..'), filter: search, selected: row(name, 'Geneva') });
        await search.fill('aland');
        assert.equal((await record(name)).filterValue, 'aland');
        assert.equal(await list(name).getByRole('option').count(), 1);
        assert.equal(await row(name, 'Åland').count(), 1);
        assert.equal(await section(name).locator('[data-group="South"]').count(), 0);
        await search.fill('ZU');
        assert.equal(await row(name, 'Zürich').count(), 1);
        await search.fill('unknown');
        assert.equal(await list(name).getByRole('option').count(), 0);
        const empty = section(name).getByText('No match in groups');
        await empty.waitFor();
        await snapshot('filter-empty', name, { root: root(name), empty, filter: search });
        await search.fill('');
        assert.equal(await section(name).locator('[data-group]').count(), 2);
        assert.equal((await record(name)).value, 'GE');
    });
    await check('multiple-keyboard-ranges-and-option-disability', async () => {
        const name = 'multiple';
        assert.equal(await list(name).getAttribute('aria-multiselectable'), 'true');
        await list(name).focus();
        await page.keyboard.press('Home');
        await focused(name, 'Åland');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Shift+ArrowDown');
        await focused(name, 'Berlin');
        assert.deepEqual((await record(name)).value, ['AL', 'BE']);
        await page.keyboard.press('End');
        await focused(name, 'Zürich');
        await page.keyboard.press('Control+Shift+Home');
        assert.deepEqual((await record(name)).value, ['AL', 'BE', 'GE', 'ZU']);
        await page.keyboard.press('Control+a');
        assert.deepEqual((await record(name)).value, ['AL', 'BE', 'GE', 'ZU']);
        await snapshot('multiple-selected-with-disabled', name, { root: root(name), selected: row(name, 'Berlin'), disabled: row(name, 'Closed') });
        await page.keyboard.press('Space');
        assert.deepEqual((await record(name)).value, ['BE', 'GE', 'ZU']);
        await row(name, 'Geneva').click();
        assert.deepEqual((await record(name)).value, ['BE', 'ZU']);
        await cursorAway();
        await row('meta', 'Åland').click();
        await row('meta', 'Berlin').click();
        observations.metaPlainSecondClick = (await record('meta')).value;
        await row('meta', 'Geneva').click({ modifiers: ['Control'] });
        observations.metaControlThirdClick = (await record('meta')).value;
    });
    await check('disabled-list-and-empty', async () => {
        const name = 'disabled';
        assert.equal(await root(name).locator('[data-p-hidden-focusable][tabindex="0"]').count(), 0);
        const box = await row(name, 'Geneva').boundingBox();
        await page.mouse.click(box.x + 10, box.y + 8);
        assert.deepEqual((await record(name)).events, []);
        await snapshot('list-disabled', name, { ...focusStyle(name, 'Berlin'), disabled: row(name, 'Geneva') });
        const empty = section('empty').getByText('No cities');
        await empty.waitFor();
        assert.equal(await list('empty').getByRole('option').count(), 0);
        await snapshot('list-empty', 'empty', { root: root('empty'), empty });
    });
    await check('virtual-window-keyboard-selection-and-loading', async () => {
        const name = 'virtual';
        const count = await list(name).getByRole('option').count();
        assert.ok(count > 3 && count < 30, 'Virtual window count: ' + count);
        await list(name).focus();
        await page.keyboard.press('Home');
        await focused(name, 'Row 01');
        await page.keyboard.press('ArrowDown');
        await focused(name, 'Row 03');
        await snapshot('virtual-initial', name, { root: root(name), option: row(name, 'Row 03') });
        await page.keyboard.press('End');
        await row(name, 'Row 80').waitFor();
        await focused(name, 'Row 80');
        await page.keyboard.press('Enter');
        assert.equal((await record(name)).value, 80);
        await snapshot('virtual-last-selected', name, { root: root(name), option: row(name, 'Row 80') });
        const loading = root('loading').locator('[data-loading]').first();
        await loading.waitFor();
        await snapshot('virtual-loading', 'loading', { root: root('loading'), loading });
        await page.locator('#finish-load').click();
        await loading.waitFor({ state: 'hidden' });
        await row('loading', 'Row 01').waitFor();
    });
    await check('scope-and-inline-overrides', async () => {
        await cursorAway();
        await page.locator('#finish-load').focus();
        assert.equal(Math.round((await paint(root('single'))).width), 211);
        assert.ok(await root('unstyled').evaluate((e) => e.classList.contains('plain-list') && !e.classList.contains('p-listbox')));
        await snapshot('unstyled', 'unstyled', focusStyle('unstyled', 'Berlin'));
        if (mode !== 'v10-static') {
            await snapshot('css-override', 'css', focusStyle('css', 'Geneva'));
            assert.equal(metrics['css-override'].option.background, 'rgb(74, 29, 134)');
            assert.equal(metrics['css-override'].option.color, 'rgb(255, 230, 165)');
        }
        if (mode === 'runtime') {
            await snapshot('dt-override', 'dt', focusStyle('dt', 'Geneva'));
            assert.equal(metrics['dt-override'].option.background, 'rgb(19, 82, 104)');
            assert.equal(metrics['dt-override'].option.color, 'rgb(185, 255, 173)');
            assert.notEqual(metrics['single-rest-selected'].option.background, metrics['dt-override'].option.background);
        }
    });

    return { metrics, checks, findings, errors, observations };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'listbox-state-matrix',
    useInstalledPackage: !historical,
    v10CssPath: 'resources/themes/{theme}/theme.css',
    pageOptions: { viewport: { width: 820, height: 900 }, reducedMotion: 'reduce' }
});
const summary = {
    contexts: report.length,
    checks: report.flatMap((row) => row.checks).length,
    captures: report.flatMap((row) => Object.keys(row.metrics)).length,
    findings: report.filter((row) => row.findings.length || row.errors.length).map(({ theme, mode, scheme, findings, errors }) => ({ theme, mode, scheme, findings, errors }))
};
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, findings: summary.findings.length }) + '\n');
if (process.env.MANTLE_TEST_LISTBOX_STATE_OBSERVE !== '1') assert.equal(summary.findings.length, 0);
