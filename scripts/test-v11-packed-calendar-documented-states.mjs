/* Documented Calendar date-grid, picker, and modal states omitted by the packed range/time suites. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for browser evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {addLocale,MantleProvider} from '@mantle-ui/react/api';
import {Calendar} from '@mantle-ui/react/calendar';
IMPORT_PRESET
const styles=document.createElement('style'); styles.textContent='body{margin:0;font:15px system-ui}.scene{padding:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.case{min-width:0}.case>label{display:block;margin-bottom:6px}'; document.head.append(styles);
addLocale('audit-es',{
 firstDayOfWeek:1,dayNamesMin:['Do','Lu','Ma','Mi','Ju','Vi','Sa'],
 dayNames:['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],
 monthNames:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],
 monthNamesShort:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],
 today:'Hoy',clear:'Borrar',prevMonth:'Mes anterior',nextMonth:'Mes siguiente',aria:{chooseDate:'Elegir fecha'}
});
const day=(d)=>new Date(2026,3,d);
const serialize=(value)=>Array.isArray(value)?value.map(serialize):value instanceof Date?[value.getFullYear(),value.getMonth()+1,value.getDate()]:null;
function Example({id,initial,...props}) {
 const [value,setValue]=useState(initial ?? null);
 return h('section',{id,className:'case'},h('label',{htmlFor:id+'-input'},id),h(Calendar,{
   value,viewDate:day(15),locale:'audit-es',dateFormat:'yy-mm-dd',inputId:id+'-input',
   showIcon:true,readOnlyInput:true,onChange:event=>setValue(event.value),...props
 }),h('output',null,JSON.stringify(serialize(value))));
}
const scene=h('div',{className:'scene'},
 h(Example,{id:'multiple',selectionMode:'multiple',initial:[day(15)],maxDateCount:2,
    disabledDates:[day(16)],showButtonBar:true}),
 h(Example,{id:'disabled',disabled:true,initial:day(14)}),
 h(Example,{id:'month-picker',view:'month',initial:day(15)}),
 h(Example,{id:'year-picker',view:'year',initial:day(15)}),
 h(Example,{id:'touch',touchUI:true,initial:day(15),showButtonBar:true}),
 h(Example,{id:'inline',inline:true,initial:day(15),
    dateTemplate:date=>h('span',{'data-template-day':String(date.day)},date.day === 20 ? 'V20' : date.day)})
);
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},scene));
`;

const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const checks = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    const section = (id) => page.locator('#' + id);
    const input = (id) => section(id).getByRole('combobox');
    const trigger = (id) => section(id).locator('.p-datepicker-trigger');
    const popup = page.locator('.p-datepicker:not(.p-datepicker-inline):visible').last();
    const cell = (panel, date) => panel.locator('[aria-label="' + date + '"] > span');
    const read = async (id) => JSON.parse(await section(id).locator('output').textContent());
    const date = (d) => [2026, 4, d];
    const capture = async (target, label) => {
        await frames(page);
        const file = [theme, mode, scheme, label].join('-') + '.png';
        const bytes = await target.screenshot({path:join(directory,file)});
        images.push({file,sha256:createHash('sha256').update(bytes).digest('hex')});
    };
    const close = async () => {
        if (await popup.isVisible()) {
            await page.keyboard.press('Escape');
            await popup.waitFor({state:'hidden',timeout:1500});
        }
    };
    const scenario = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            findings.push({name,error:String(error.message).split('\n').slice(0,6).join('\n')});
        } finally {
            await close();
        }
    };

    await scenario('localized read-only multiple selection, keyboard and limit',async () => {
        assert.equal(await input('multiple').getAttribute('readonly'),'');
        assert.equal(await input('multiple').getAttribute('aria-haspopup'),'dialog');
        await trigger('multiple').focus();
        await page.keyboard.press('Enter');
        await popup.waitFor();
        assert.equal(await trigger('multiple').getAttribute('aria-expanded'),'true');
        assert.equal(await input('multiple').getAttribute('aria-controls'),await popup.getAttribute('id'));
        assert.ok(await popup.getByRole('button',{name:'Mes anterior',exact:true}).isVisible());
        assert.ok(await popup.getByRole('button',{name:'Mes siguiente',exact:true}).isVisible());
        assert.equal((await popup.getByRole('columnheader').allTextContents())[0],'Lu');
        const selected = cell(popup,'2026-04-15');
        const blocked = cell(popup,'2026-04-16');
        const next = cell(popup,'2026-04-17');
        const limit = cell(popup,'2026-04-20');
        assert.equal(await blocked.getAttribute('aria-disabled'),'true');
        assert.ok(await selected.evaluate((node)=>node === document.activeElement));
        await page.keyboard.press('ArrowRight');
        assert.ok(await next.evaluate((node)=>node === document.activeElement));
        await capture(popup,'multiple-keyboard-focus');
        await page.keyboard.press('Space');
        assert.deepEqual(await read('multiple'),[date(15),date(17)]);
        assert.ok(await popup.isVisible());
        await limit.click();
        assert.deepEqual(await read('multiple'),[date(15),date(17)]);
        await selected.click();
        assert.deepEqual(await read('multiple'),[date(17)]);
        await limit.click();
        assert.deepEqual(await read('multiple'),[date(17),date(20)]);
        await capture(popup,'multiple-selected');
        await page.keyboard.press('Escape');
        await popup.waitFor({state:'hidden'});
        assert.ok(await input('multiple').evaluate((node)=>node === document.activeElement));
        assert.equal(await input('multiple').getAttribute('aria-expanded'),'false');
        await trigger('multiple').click();
        await popup.getByRole('button',{name:'Borrar',exact:true}).click();
        await popup.waitFor({state:'hidden'});
        assert.equal(await read('multiple'),null);
        assert.equal(await input('multiple').inputValue(),'');
    });

    await scenario('disabled input/trigger does not open or update',async () => {
        assert.ok(await input('disabled').isDisabled());
        assert.ok(await trigger('disabled').isDisabled());
        await trigger('disabled').click({force:true});
        assert.equal(await popup.count(),0);
        assert.deepEqual(await read('disabled'),date(14));
        await capture(section('disabled'),'disabled');
    });

    await scenario('month and year picker cells actually select',async () => {
        await trigger('month-picker').click();
        await popup.waitFor();
        const months = popup.locator('[data-pc-section=monthpicker] [data-pc-section=month]');
        assert.equal(await months.count(),12);
        await capture(popup,'month-panel');
        await months.filter({hasText:/^jun$/}).click();
        await popup.waitFor({state:'hidden'});
        assert.deepEqual((await read('month-picker')).slice(0,2),[2026,6]);
        await trigger('year-picker').click();
        await popup.waitFor();
        const years = popup.locator('[data-pc-section=yearpicker] [data-pc-section=year]');
        assert.equal(await years.count(),10);
        await capture(popup,'year-panel');
        await years.filter({hasText:/^2028$/}).click();
        await popup.waitFor({state:'hidden'});
        assert.equal((await read('year-picker'))[0],2028);
    });

    await scenario('inline custom date content remains selectable',async () => {
        assert.equal(await section('inline').getByRole('grid').count(),1);
        const day = section('inline').locator('[aria-label="2026-04-20"] [data-template-day="20"]');
        assert.equal(await day.textContent(),'V20');
        await day.click();
        assert.deepEqual(await read('inline'),date(20));
        assert.equal(await section('inline').getByRole('grid').count(),1);
        assert.equal(await popup.count(),0);
        await capture(section('inline').locator('.p-datepicker-inline'),'inline-template-selected');
    });

    await scenario('touch modal stays in viewport and mask dismisses without change',async () => {
        await page.setViewportSize({width:390,height:790});
        await trigger('touch').click();
        await popup.waitFor();
        const mask = page.locator('.p-datepicker-mask');
        await mask.waitFor();
        assert.equal(await popup.getAttribute('role'),'dialog');
        const box = await popup.boundingBox();
        assert.ok(box && box.x >= -1 && box.x+box.width <= 391);
        await capture(popup,'touch-modal');
        await page.mouse.click(4,4);
        await popup.waitFor({state:'hidden'});
        await mask.waitFor({state:'hidden'});
        assert.deepEqual(await read('touch'),date(15));
    });

    assert.deepEqual(errors,[]);
    return {checks,findings,images};
}

const report = await runPackedAuraBrowser({fixture,verify,name:'calendar-documented-states',
    pageOptions:{viewport:{width:1020,height:850}}});
const failures = report.flatMap(({theme,mode,scheme,findings}) => findings.map((finding)=>({theme,mode,scheme,...finding})));
console.log(JSON.stringify({contexts:report.length,checks:report.reduce((total,row)=>total+row.checks.length,0),failureCount:failures.length,failures:failures.slice(0,8)}));
assert.equal(failures.length,0);
