import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const legacyStatic = process.env.MANTLE_TEST_V10_STATIC === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS to an isolated local evidence directory.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(output, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {AutoComplete} from '@mantle-ui/react/autocomplete';
IMPORT_PRESET
const theme=PRESET, themeConfig=theme;
const cities=[{name:'Ada',id:'A'},{name:'Bern',id:'B'},{name:'Cork',id:'C'}];
const events=window.autocompleteAudit={};
const state=window.autocompleteRelease={};
const icon=(name)=>({iconProps})=>h('svg',{...iconProps,width:13,height:13,viewBox:'0 0 16 16','data-audit-icon':name},h('path',{d:'M3 8h10M8 3v10',stroke:'currentColor',strokeWidth:1.6}));
const styles=document.createElement('style');
styles.textContent=':root{color-scheme:light} body{margin:0} #scene{font:15px system-ui;max-width:760px;margin:auto;padding:20px;box-sizing:border-box} .fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 18px}.field{min-height:80px;position:relative}.field>label{display:block;margin-bottom:4px}.field .p-autocomplete{max-width:100%} .field .p-autocomplete input{width:205px} .native{appearance:none;background:#eee;border:1px solid #444;color:#222;border-radius:4px;padding:4px 8px;font:inherit}.item-code{font-variant-numeric:tabular-nums;margin-inline-start:5px}.selected-chip{font-weight:bold}';
document.head.append(styles);
function Field({id,initial=null,multiple=false,forceSelection=false,rtl=false,filled=false,invalid=false,floating=false,disabled=false,readOnly=false,limited=false,delayResponse=false,footer=false}){
 const audit=events[id] ||= {calls:[],select:[],unselect:[],clear:0};
 const [value,setValue]=useState(initial);
 const [suggestions,setSuggestions]=useState([]);
 const items=query=>cities.filter(city=>city.name.toLowerCase().includes(query.trim().toLowerCase()));
 const completeMethod=({query})=>{
   audit.calls.push(query);
   if(delayResponse){state[id]=()=>setSuggestions(items(query));return;}
   setSuggestions(items(query));
 };
 const ac=h(AutoComplete,{
   id:'ac-'+id,inputId:id+'-input',field:'name',value,suggestions,delay:0,appendTo:'self',
   multiple,forceSelection,variant:filled?'filled':'outlined',invalid,disabled,readOnly,selectionLimit:limited?2:undefined,
   dropdown:true,dropdownAriaLabel:'Open '+id+' suggestions',dropdownAutoFocus:!rtl,dropdownIcon:icon('dropdown'),
   showEmptyMessage:true,emptyMessage:'No matching cities',loadingIcon:icon('loading'),
   itemTemplate:city=>h('span',null,city.name,h('span',{className:'item-code'},'• '+city.id)),
   selectedItemTemplate:multiple?city=>h('span',{className:'selected-chip'},city.name):undefined,
   removeTokenIcon:icon('remove'),
   panelFooterTemplate:footer?(_props,hide)=>h('button',{className:'native',type:'button',onClick:hide},'Close suggestions'):undefined,
   onChange:event=>setValue(event.value),completeMethod,
   onSelect:({value})=>audit.select.push(value?.name??value),
   onUnselect:({value})=>audit.unselect.push(value?.name??value),
   onClear:()=>audit.clear++
 });
 const label=h('label',{htmlFor:id+'-input'},id+' cities');
 return h('section',{id,className:'field',dir:rtl?'rtl':undefined},floating?h('span',{className:'p-float-label'},ac,label):[label,ac]);
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:themeConfig,cssTransition:false,ripple:false}},
 h('main',{id:'scene'},h('div',{className:'fields'},
 h(Field,{id:'forced',forceSelection:true,filled:true,invalid:true,floating:true,footer:true}),
 h(Field,{id:'rtl',rtl:true,delayResponse:true}),
 h(Field,{id:'multiple',multiple:true,initial:cities.slice(0,2)}),
 h(Field,{id:'limit',multiple:true,initial:[cities[0]],limited:true}),
 h(Field,{id:'disabled',disabled:true,initial:cities[0]}),
 h(Field,{id:'readonly',readOnly:true,initial:cities[0]}),
 h(Field,{id:'readonly-multiple',readOnly:true,multiple:true,initial:[cities[0]]})),
 h('button',{id:'outside',className:'native',type:'button'},'Outside'))));
`;

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const errors = [];
    const input = (id) => page.locator('#' + id + '-input');
    const section = (id) => page.locator('#' + id);
    const trigger = (id) => section(id).getByRole('button', { name: 'Open ' + id + ' suggestions' });
    const panel = (id) => section(id).locator('[data-pc-section="panel"]');
    const list = (id) => section(id).getByRole('listbox');
    const option = (id, name) => list(id).getByRole('option', { name: new RegExp('^' + name) });
    const active = (locator) => locator.evaluate((node) => node === document.activeElement);
    const chips = (id) => section(id).locator('.selected-chip').allTextContents();
    const highlight = async (id) => ((await list(id).locator('[data-p-highlight="true"]').allTextContents())[0] ?? '').split('•')[0];
    const record = (id) => page.evaluate((name) => window.autocompleteAudit[name], id);
    const frame = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    const same = (name, actual, expected) => {
        checks.push(name);

        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };

    const take = async (target, label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await target.screenshot({ path: join(output, name) });
        images.push(name);
    };

    const open = async (id) => {
        await trigger(id).click();
        await option(id, 'Ada').waitFor();
    };

    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(url);
    const forced = input('forced');

    await forced.waitFor();
    await page.evaluate(() => {
        const root = document.getElementById('scene');
        const field = document.getElementById('forced-input');
        const source = getComputedStyle(field);
        const variables = getComputedStyle(field.closest('.p-autocomplete'));
        const background = variables.getPropertyValue('--mantle-surface-card').trim() || (source.color === 'rgb(255, 255, 255)' ? '#202124' : '#fff');

        Object.assign(root.style, { color: source.color, backgroundColor: background });
        document.body.style.backgroundColor = background;
    });
    const label = section('forced').locator('label');
    const labelY = () => label.evaluate((node) => node.getBoundingClientRect().top - node.parentElement.getBoundingClientRect().top);
    const resting = await labelY();

    same('filled input variant class', await forced.evaluate((node) => node.classList.contains('p-variant-filled')), true);
    const invalidPaint = await forced.evaluate((node, legacy) => {
        const wrapper = node.closest('.p-autocomplete');
        const comparisonInput = document.getElementById('rtl-input');
        const target = legacy ? node : wrapper;
        const comparison = legacy ? comparisonInput : comparisonInput.closest('.p-autocomplete');
        const style = getComputedStyle(target);

        return [wrapper.classList.contains('p-invalid'), Number.parseFloat(style.borderTopWidth) > 0 && style.borderTopColor !== getComputedStyle(comparison).borderTopColor];
    }, legacyStatic);

    same('invalid outer state paints a different border from the valid control', invalidPaint, [true, true]);
    await forced.focus();
    await frame();
    same('float label moves up as input gains focus', (await labelY()) < resting - 2, true);
    await take(section('forced'), 'filled-invalid-floating');
    await forced.fill('Missing');
    await panel('forced').getByText('No matching cities').waitFor();
    same('empty-state message renders, no selectable option', await list('forced').getByRole('option').count(), 0);
    await take(panel('forced'), 'empty-and-custom-footer');
    await panel('forced').getByRole('button', { name: 'Close suggestions' }).click();
    same('custom footer can close the panel', await forced.getAttribute('aria-expanded'), 'false');
    await page.locator('#outside').click();
    same('forceSelection drops an unknown edited value on blur', await forced.inputValue(), '');

    await forced.fill('BErn');
    await option('forced', 'Bern').waitFor();
    await page.locator('#outside').click();
    same('forceSelection normalizes and commits the matching object on blur', [await forced.inputValue(), (await record('forced')).select.at(-1)], ['Bern', 'Bern']);
    await open('forced');
    await forced.press('ArrowDown');
    await forced.press('ArrowDown');
    same('Down moves to second custom item', await highlight('forced'), 'Bern');
    const controlledId = await forced.getAttribute('aria-controls');

    same('input aria-controls resolves to visible listbox', controlledId, await list('forced').getAttribute('id'));
    const activeOptionId = await option('forced', 'Bern').getAttribute('id');

    same('documented aria-activedescendant follows highlighted item', [Boolean(activeOptionId), await forced.getAttribute('aria-activedescendant')], [true, activeOptionId]);
    await forced.press('Home');
    same('documented Home moves highlight to first item', await highlight('forced'), 'Ada');
    await forced.press('End');
    same('documented End moves highlight to last item', await highlight('forced'), 'Cork');
    const beforeUp = await highlight('forced');

    await forced.press('ArrowUp');
    same('Up moves to previous available item', await highlight('forced'), beforeUp === 'Cork' ? 'Bern' : 'Ada');
    await forced.press('Escape');
    same('Escape closes custom suggestion popup without moving focus', [await forced.getAttribute('aria-expanded'), await active(forced)], ['false', true]);
    await open('forced');
    await forced.press('ArrowDown');
    await forced.press('Tab');
    same('Tab commits highlighted object and leaves the input', [(await record('forced')).select.at(-1), await active(forced), await forced.getAttribute('aria-expanded')], ['Ada', false, 'false']);

    const rtl = input('rtl');

    await trigger('rtl').click();
    await section('rtl').locator('[data-audit-icon="loading"]').waitFor();
    same('RTL dropdownAutoFocus=false leaves focus on the trigger', await active(trigger('rtl')), true);
    same('custom spinner visible before async result', await section('rtl').locator('[data-audit-icon="loading"]').isVisible(), true);
    await take(section('rtl'), 'rtl-async-custom-loader');
    await page.evaluate(() => window.autocompleteRelease.rtl());
    await option('rtl', 'Cork').waitFor();
    same('custom spinner disappears after async result', await section('rtl').locator('[data-audit-icon="loading"]').count(), 0);
    same('self-appended popup inherits RTL direction', await panel('rtl').evaluate((node) => getComputedStyle(node).direction), 'rtl');
    await take(panel('rtl'), 'rtl-custom-items');
    await rtl.focus();
    await rtl.press('ArrowDown');
    await rtl.press('ArrowDown');
    await rtl.press('ArrowUp');
    await rtl.press('Enter');
    same('RTL keyboard commits the correct object and hides the panel', [await rtl.inputValue(), (await record('rtl')).select.at(-1), await rtl.getAttribute('aria-expanded')], ['Ada', 'Ada', 'false']);

    const multi = input('multiple');
    const remove = section('multiple').locator('[data-audit-icon="remove"]');

    await multi.focus();
    await multi.press('ArrowLeft');
    same('documented left arrow at empty multiple input focuses previous chip', await active(remove.last()), true);
    await remove.last().focus();
    await remove.last().press('ArrowLeft');
    same('documented left arrow on a chip focuses previous chip', await active(remove.first()), true);
    await remove.last().focus();
    await remove.last().press('ArrowRight');
    same('documented right arrow on final chip returns to input', await active(multi), true);
    await remove.last().focus();
    await remove.last().press('Backspace');
    same('documented Backspace on chip deletes it and restores input focus', [await chips('multiple'), await active(multi)], [['Ada'], true]);
    // Do not assume the documented chip shortcut passed before checking the real input
    // and supported Enter behavior independently.
    const beforeBackspace = await chips('multiple');

    await multi.focus();
    await multi.press('Backspace');
    same('Backspace at empty input removes preceding chip', await chips('multiple'), beforeBackspace.slice(0, -1));

    if (await remove.count()) {
        await remove.last().focus();
        await remove.last().press('Enter');
        same('custom remove icon preserves Enter activation', await chips('multiple'), []);
    }

    await open('limit');
    await option('limit', 'Bern').click();
    same('selection limit makes input read-only at two objects without losing chips', [await chips('limit'), await input('limit').evaluate((node) => node.readOnly)], [['Ada', 'Bern'], true]);
    await take(section('limit'), 'limited-and-custom-chips');
    await open('limit');
    await option('limit', 'Cork').click();
    same('attempted selection above limit leaves model untouched', await chips('limit'), ['Ada', 'Bern']);
    await section('limit').locator('[data-audit-icon="remove"]').last().press('Enter');
    same('removing a chip via custom icon unlocks the selection limit', [await chips('limit'), await input('limit').evaluate((node) => node.readOnly)], [['Ada'], false]);

    const disabled = input('disabled');

    same('disabled input and trigger expose native disabled and do not search', [await disabled.isDisabled(), await trigger('disabled').isDisabled(), (await record('disabled')).calls], [true, true, []]);
    const readOnly = input('readonly');

    await readOnly.press('a');
    same('readonly field suppresses typed edits', [await readOnly.inputValue(), (await record('readonly')).calls], ['Ada', []]);
    await page.mouse.click(
        ...(await trigger('readonly').evaluate((node) => {
            const rect = node.getBoundingClientRect();

            return [rect.x + rect.width / 2, rect.y + rect.height / 2];
        }))
    );
    await frame();
    const canChangeReadonly = (await readOnly.getAttribute('aria-expanded')) === 'true';

    if (canChangeReadonly && (await option('readonly', 'Bern').count())) {
        await option('readonly', 'Bern').click();
    }

    same('readonly field cannot be changed through dropdown selection', [await readOnly.inputValue(), (await record('readonly')).select], ['Ada', []]);
    const readonlyMulti = input('readonly-multiple');

    await readonlyMulti.focus();
    await readonlyMulti.press('Backspace');
    same('readonly multiple field cannot delete existing chip with Backspace', await chips('readonly-multiple'), ['Ada']);
    await take(page.locator('#scene'), 'disabled-readonly-overview');
    same('no unhandled browser errors', errors, []);

    return { checks, images, findings };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'autocomplete-documented-variants',
    useInstalledPackage: !legacyStatic,
    v10CssPath: process.env.MANTLE_TEST_V10_AUTOCOMPLETE_CSS,
    pageOptions: { viewport: { width: 1000, height: 900 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ cases: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'AutoComplete documented variant findings');
