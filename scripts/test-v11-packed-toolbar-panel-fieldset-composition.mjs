/* Compound-toolbar responsiveness and authored Panel/Fieldset composition in installed Mantle. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Toolbar} from '@mantle-ui/react/toolbar';
import {Button} from '@mantle-ui/react/button';
import {SplitButton} from '@mantle-ui/react/splitbutton';
import {InputText} from '@mantle-ui/react/inputtext';
import {IconField} from '@mantle-ui/react/iconfield';
import {InputIcon} from '@mantle-ui/react/inputicon';
import {Menu} from '@mantle-ui/react/menu';
import {Dialog} from '@mantle-ui/react/dialog';
import {Panel} from '@mantle-ui/react/panel';
import {Fieldset} from '@mantle-ui/react/fieldset';
import {Avatar} from '@mantle-ui/react/avatar';
import {applyPreset} from '@mantle-ui/react/themes';
IMPORT_PRESET
const config={theme:PRESET,cssTransition:false};
if(config.theme){applyPreset(config.theme.preset);}
document.documentElement.dir=new URLSearchParams(location.hash.slice(1)).get('dir')||'ltr';
const css=document.createElement('style');
css.textContent='body{margin:0} .fixture{max-width:760px;margin:auto;padding:12px;background:var(--mantle-surface-ground);color:var(--mantle-text-color)} .row{display:flex;align-items:center;gap:6px} .fixture section{margin-bottom:20px} .search-field{width:128px} .template-title{display:inline-flex;align-items:center;gap:6px} .panel-contents{padding:10px} .p-toolbar{row-gap:6px}';
document.head.append(css);
function Svg({kind,...props}){
    return h('svg',{width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','aria-hidden':true,'data-fixture-icon':kind,...props},
        h('path',{d:kind==='closed'?'M3 8h10M8 3v10':'M3 8h10'}));
}
function Label({name,letters}){
    return h('span',{className:'template-title'},h(Avatar,{label:letters,shape:'circle','aria-hidden':'true'}),h('strong',null,name));
}
function App(){
 const [events,setEvents]=useState([]);
 const [showDialog,setShowDialog]=useState(false);
 const menu=useRef(null);
 const record=(name)=>setEvents((p)=>[...p,name]);
 const clickAction=(name)=>()=>record(name);
 const btn=(label,action,options={})=>h(Button,{label,onClick:action,...options});
 return h('div',{className:'fixture'},
   h('section',{id:'workspace'},
       h(Toolbar,{id:'work-toolbar','aria-label':'Workspace actions',
           start:props=>h('div',{className:'row','data-fn':props.id},btn('New',clickAction('new')),btn('Export',clickAction('export'))),
           center:props=>h(IconField,{iconPosition:'left','data-fn':props.id},h(InputIcon,{className:'pi pi-search','aria-hidden':'true'}),h(InputText,{className:'search-field','aria-label':'Search records',placeholder:'Search'})),
           end:props=>h('div',{'data-fn':props.id},h(SplitButton,{label:'Save record',dropdownIcon:'pi pi-chevron-down',menuButtonProps:{'aria-label':'Save variants'},onClick:clickAction('save'),model:[{label:'Save draft',command:clickAction('draft')},{label:'Delete record',disabled:true,command:clickAction('bad')}] } ))})),
   h('section',{id:'fields'},
       h('button',{id:'before-fields'},'Before fields'),
       h(Fieldset,{id:'outer-fields',legend:h(Label,{name:'Outer details',letters:'OD'}),toggleable:true},
           h(Fieldset,{id:'inner-fields',legend:h(Label,{name:'Inner details',letters:'ID'}),collapsed:true,toggleable:true},h(InputText,{'aria-label':'Nested draft',defaultValue:'Initial'}))),
       h('button',{id:'after-fields'},'After fields')),
   h('section',{id:'legend-contracts'},
       h(Fieldset,{id:'text-legend',legend:'Plain text legend',toggleable:true,collapsed:true},'Text legend content'),
       h(Fieldset,{id:'override-legend',legend:h('strong',null,'Visible override legend'),pt:{toggler:{'aria-label':'Author override'}},toggleable:true,collapsed:true},'Author named'),
       h(Fieldset,{id:'hidden-legend',legend:h('span',{'aria-hidden':'true'},'Decorative only'),toggleable:true,collapsed:true},'Decorative legend content'),
       h(Fieldset,{id:'empty-legend',toggleable:true,collapsed:true},'Unnamed content')),
   btn('Open report dialog',()=>setShowDialog(true),{'aria-expanded':showDialog}),
   h(Dialog,{header:'Report dialog',visible:showDialog,modal:true,onHide:()=>setShowDialog(false),style:{width:'min(490px, 96vw)'}},
       h(Panel,{id:'report-panel',header:'Report panel',toggleable:true,collapsed:true,
           expandIcon:h(Svg,{kind:'closed'}),collapseIcon:h(Svg,{kind:'opened'}),
           headerTemplate:options=>h('div',{className:options.className},h('div',{className:'row'},
               h(Avatar,{label:'RP',shape:'circle','aria-hidden':'true'}),options.titleElement),
               h('div',{className:'row'},btn('Panel configuration',e=>menu.current.toggle(e),{text:true}),
                   h(Menu,{id:'report-config',ref:menu,popup:true,model:[{label:'Refresh report',command:clickAction('refresh')},{label:'Restricted report',disabled:true,command:clickAction('bad')}]}),
                   options.togglerElement)),
           footerTemplate:options=>h('div',{className:options.className},btn('Disabled footer action',clickAction('bad'),{disabled:true}),h('span',null,'Updated just now'))},
           h('div',{className:'panel-contents'},'Report details',btn('Use report',clickAction('use'))))),
   h('output',{id:'status'},JSON.stringify(events)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

async function focusIs(locator) {
    return locator.evaluate((element) => document.activeElement === element);
}

async function toolbarGeometry(toolbar) {
    return toolbar.evaluate((root) => {
        const toRect = (el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return { x, y, width, height };
        };
        const slots = ['start', 'center', 'end'].map((key) => toRect(root.querySelector('[data-pc-section=' + key + ']')));
        const box = toRect(root);
        return { box, slots, flexWrap: getComputedStyle(root).flexWrap, scroll: root.scrollWidth, client: root.clientWidth, dir: getComputedStyle(root).direction };
    });
}

async function popupAlignment(anchor, popup) {
    return anchor.evaluate(
        (el, popupId) => {
            const trigger = el.getBoundingClientRect();
            const opened = document.getElementById(popupId);
            const box = opened.getBoundingClientRect();
            return {
                x: box.x,
                y: box.y,
                width: box.width,
                height: box.height,
                inWindow: box.left >= -1 && box.right <= innerWidth + 1 && box.top >= -1 && box.bottom <= innerHeight + 1,
                under: Math.abs(box.top - trigger.bottom) <= 3,
                intersectsAnchorHorizontally: box.right > trigger.left && box.left < trigger.right,
                noClippedAncestor: opened.parentElement === document.body
            };
        },
        await popup.getAttribute('id')
    );
}

async function verify(page, url, mode, scheme, theme) {
    const dir = process.env.MANTLE_TEST_DIRECTION ?? 'ltr';
    const frames = [];
    const evidence = {};
    const findings = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url + '/#dir=' + dir);
    const toolbar = page.getByRole('toolbar', { name: 'Workspace actions' });
    await toolbar.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const out = process.env.MANTLE_TEST_SCREENSHOTS;
    if (out) {
        await mkdir(out, { recursive: true });
    }
    const portrait = async (label, area) => {
        if (out) {
            const path = join(out, [theme, mode, scheme, dir, label].join('-') + '.png');
            await area.screenshot({ path, animations: 'disabled' });
            frames.push(path);
        }
    };
    const observe = (label, passed, details) => {
        if (!passed) {
            findings.push({ label, details });
        }
    };
    const signals = () => page.locator('#status').textContent().then(JSON.parse);
    assert.equal(await toolbar.locator('[data-fn=work-toolbar]').count(), 3);
    const large = await toolbarGeometry(toolbar);
    assert.equal(large.dir, dir);
    assert.equal(large.flexWrap, 'wrap');
    if (dir === 'rtl') {
        assert.ok(
            large.slots.every((slot, i) => i === 0 || slot.x < large.slots[i - 1].x),
            'Toolbar slots follow RTL visual order'
        );
    } else {
        assert.ok(
            large.slots.every((slot, i) => i === 0 || slot.x > large.slots[i - 1].x),
            'Toolbar slots follow LTR visual order'
        );
    }
    await portrait('toolbar-function-slots-wide', toolbar);
    const search = toolbar.getByRole('textbox', { name: 'Search records' });
    await search.fill('quarterly');
    const trigger = toolbar.getByRole('button', { name: 'Save variants' });
    await page.setViewportSize({ width: 320, height: 900 });
    const narrow = await toolbarGeometry(toolbar);
    assert.ok(
        narrow.slots.some((slot, i) => i > 0 && slot.y > narrow.slots[0].y + 5),
        'Narrow toolbar actually wraps'
    );
    observe('Narrow Toolbar does not horizontally clip its controls', narrow.scroll <= narrow.client + 1, narrow);
    for (const slot of narrow.slots) {
        observe('Wrapped Toolbar slot is contained', slot.x >= narrow.box.x - 1 && slot.x + slot.width <= narrow.box.x + narrow.box.width + 1, narrow);
    }
    assert.equal(await search.inputValue(), 'quarterly');
    await portrait('toolbar-wrapped-with-search', toolbar);
    await trigger.click();
    const draftItem = page.getByRole('menuitem', { name: 'Save draft', exact: true });
    await draftItem.waitFor();
    const saveMenu = draftItem.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," "), " p-tieredmenu ")][1]');
    const narrowMenu = await popupAlignment(trigger, saveMenu);
    observe('Wrapped Toolbar split menu aligns with its trigger and stays in the viewport', narrowMenu.inWindow && narrowMenu.under && narrowMenu.intersectsAnchorHorizontally, narrowMenu);
    await portrait('toolbar-wrapped-menu-open', page);
    await draftItem.click();
    await draftItem.waitFor({ state: 'hidden' });
    assert.deepEqual(await signals(), ['draft']);
    await page.setViewportSize({ width: 960, height: 900 });
    evidence.toolbar = { large, narrow, narrowMenu };

    const outer = page.locator('#outer-fields');
    const inner = page.locator('#inner-fields');
    const outerToggle = outer.locator('legend').first().getByRole('button');
    const innerToggle = inner.locator('legend').first().getByRole('button');
    const outerName = await outerToggle.ariaSnapshot();
    const innerName = await innerToggle.ariaSnapshot();
    observe('A custom outer legend names its toggle', (await outer.getByRole('button', { name: 'Outer details', exact: true }).count()) === 1, outerName);
    observe('A custom nested legend names its toggle', (await inner.getByRole('button', { name: 'Inner details', exact: true }).count()) === 1, innerName);
    assert.equal(await outerToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await innerToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await outerToggle.locator('.p-avatar').count(), 1);
    await portrait('fieldset-custom-legend-start', outer);
    await innerToggle.press('Space');
    const nested = inner.getByRole('textbox', { name: 'Nested draft' });
    await nested.fill('Unsaved text');
    await portrait('fieldset-nested-open', outer);
    await outerToggle.click();
    await nested.waitFor({ state: 'detached' });
    await page.keyboard.press('Tab');
    assert.ok(await focusIs(page.locator('#after-fields')), 'Collapsed nested fieldset content leaves tab order');
    await outerToggle.press('Enter');
    await innerToggle.waitFor();
    assert.equal(await innerToggle.getAttribute('aria-expanded'), 'false');
    await innerToggle.click();
    assert.equal(await nested.inputValue(), 'Initial');
    await portrait('fieldset-reopened-remount', outer);
    const legendContracts = {};
    for (const [id, wanted] of [
        ['text-legend', 'Plain text legend'],
        ['override-legend', 'Author override'],
        ['hidden-legend', ''],
        ['empty-legend', '']
    ]) {
        const toggle = page.locator('#' + id + ' legend').getByRole('button');
        legendContracts[id] = await toggle.ariaSnapshot();
        assert.equal(
            await page
                .locator('#' + id + ' legend')
                .getByRole('button', { name: wanted, exact: true })
                .count(),
            1,
            id + ' accessible naming contract'
        );
    }
    if (process.env.MANTLE_TEST_EXPECT_FIELDSET_NAMES === '1') {
        assert.equal(await outer.getByRole('button', { name: 'Outer details', exact: true }).count(), 1);
        assert.equal(await inner.getByRole('button', { name: 'Inner details', exact: true }).count(), 1);
    }
    evidence.fieldset = { outerName, innerName, remounted: true, legendContracts };

    await page.getByRole('button', { name: 'Open report dialog' }).click();
    const dialog = page.getByRole('dialog', { name: 'Report dialog' });
    const panel = dialog.locator('#report-panel');
    await panel.waitFor();
    const toggler = panel.locator('.p-panel-toggler');
    const configuration = panel.getByRole('button', { name: 'Panel configuration' });
    const disabled = panel.getByRole('button', { name: 'Disabled footer action' });
    assert.ok(await disabled.isDisabled());
    assert.equal(await toggler.getAttribute('aria-expanded'), 'false');
    assert.equal(await toggler.locator('[data-fixture-icon=closed]').count(), 1);
    assert.equal(await panel.getByText('Report details', { exact: false }).count(), 0);
    await portrait('panel-authored-closed-in-dialog', dialog);
    await toggler.press('Enter');
    const region = panel.getByRole('region', { name: 'Report panel' });
    await region.waitFor();
    assert.equal(await toggler.locator('[data-fixture-icon=opened]').count(), 1);
    await panel.getByRole('button', { name: 'Use report' }).click();
    await configuration.click();
    const configPopup = page.locator('#report-config');
    const refresh = configPopup.getByRole('menuitem', { name: 'Refresh report' });
    await refresh.waitFor();
    const alignment = await popupAlignment(configuration, configPopup);
    observe('Panel configuration menu keeps trigger alignment while in Dialog', alignment.inWindow && alignment.under && alignment.intersectsAnchorHorizontally, alignment);
    await portrait('panel-dialog-configuration-menu', page);
    const menuList = configPopup.getByRole('menu');
    const menuListId = await menuList.getAttribute('id');
    await page.waitForFunction((id) => document.activeElement?.id === id, menuListId);
    await page.keyboard.press('ArrowDown');
    const focusedMenuItem = await menuList.evaluate((el) => {
        const id = el.getAttribute('aria-activedescendant');
        return { active: document.activeElement === el, listId: el.id, selected: id && document.getElementById(id)?.getAttribute('aria-label') };
    });
    assert.ok(focusedMenuItem.active && focusedMenuItem.selected === 'Refresh report');
    await page.keyboard.press('Escape');
    await configPopup.waitFor({ state: 'hidden' });
    const dialogOpener = page.getByRole('button', { name: 'Open report dialog' });
    const dialogStillOpen = (await dialogOpener.getAttribute('aria-expanded')) === 'true';
    observe('Escape dismisses Panel configuration menu but leaves its Dialog open', dialogStillOpen, { alignment, focusedMenuItem });
    if (!dialogStillOpen) {
        await dialog.waitFor({ state: 'hidden' });
        await dialogOpener.click();
        await panel.waitFor();
    }
    if ((await toggler.getAttribute('aria-expanded')) === 'false') {
        await toggler.press('Enter');
        await region.waitFor();
    }
    await configuration.click();
    await refresh.waitFor();
    await refresh.click();
    await configPopup.waitFor({ state: 'hidden' });
    const events = await signals();
    assert.deepEqual(events, ['draft', 'use', 'refresh']);
    await toggler.click();
    await region.waitFor({ state: 'hidden' });
    await portrait('panel-dialog-collapsed-after-menu', dialog);
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    evidence.panel = { alignment, focusedMenuItem, events };
    return { dir, frames, evidence, findings };
}
await runPackedAuraBrowser({ fixture, verify, name: 'toolbar-panel-fieldset-composition', useInstalledPackage: true, pageOptions: { viewport: { width: 960, height: 900 } } });
