/* Documented compound Accordion headers and authored PanelMenu templates on the packed release. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Accordion,AccordionTab} from '@mantle-ui/react/accordion';
import {Avatar} from '@mantle-ui/react/avatar';
import {Badge} from '@mantle-ui/react/badge';
import {PanelMenu} from '@mantle-ui/react/panelmenu';
IMPORT_PRESET
const styles=document.createElement('style');
styles.textContent='body{margin:0} .fixture{max-width:680px;margin:12px auto;padding:10px} section{margin-bottom:20px} .compound,.authored{display:flex;align-items:center;gap:8px;flex:1} .authored{padding:10px;text-decoration:none;color:inherit;cursor:pointer} .trailing{margin-inline-start:auto} #authored-panel{width:360px;max-width:100%}';
document.head.append(styles);
function Header({name,initials,count}) {
    return h('span',{className:'compound','data-compound':name},h(Avatar,{label:initials,shape:'circle','aria-hidden':true}),h('strong',null,name),h(Badge,{value:count,className:'trailing'}));
}
function Accordions() {
    const [active,setActive]=useState(0);
    const [events,setEvents]=useState([]);
    return h('section',{id:'acc'},
        h(Accordion,{activeIndex:active,onTabChange:e=>setActive(e.index),onTabClose:e=>setEvents(v=>[...v,'close:'+e.index]),onTabOpen:e=>setEvents(v=>[...v,'open:'+e.index])},
            h(AccordionTab,{header:h(Header,{name:'Account',initials:'AC',count:3})},
                h(Accordion,{activeIndex:0},
                    h(AccordionTab,{header:'Delivery settings'},h('input',{'aria-label':'Draft',defaultValue:'Initial draft'})),
                    h(AccordionTab,{header:'Unavailable delivery',disabled:true},'Never shown'),
                    h(AccordionTab,{header:'Notification history'},'History ready'))),
            h(AccordionTab,{headerTemplate:()=>h(Header,{name:'Billing',initials:'BI',count:1})},'Billing ready')),
        h('output',{'data-events':''},JSON.stringify(events)));
}
function DefaultMenu() {
    const [events,setEvents]=useState(0);
    return h('section',{id:'default-panel'},
        h(PanelMenu,{model:[{label:'Standard actions',items:[
            {label:'Normal action'},
            {label:'Blocked default',disabled:true,command:()=>setEvents(v=>v+1)}
        ]}]}),
        h('output',null,String(events)));
}
function Menu() {
    const [events,setEvents]=useState([]);
    const command=(name)=>()=>setEvents(v=>[...v,name]);
    const itemRenderer=(item,options)=>h('a',{className:'authored','data-authored':item.label,onClick:options.onClick},
        h('span',null,item.label),item.badge&&h(Badge,{value:item.badge,className:'trailing'}),item.shortcut&&h('kbd',{className:'trailing'},item.shortcut));
    const leaf=(label,properties={})=>({label,template:itemRenderer,...properties});
    const model=[
        leaf('Mail',{badge:5,items:[
            leaf('Inbox',{badge:3,items:[
                leaf('Rules',{items:[leaf('Archive old mail',{shortcut:'A',command:command('archive')}),leaf('Restricted export',{disabled:true,command:command('disabled leaf')})]}),
                leaf('Search mail',{shortcut:'F',command:command('search')})
            ]}),
            leaf('Compose',{shortcut:'N',command:command('compose')})
        ]}),
        leaf('Restricted mailbox',{disabled:true,command:command('disabled header'),items:[leaf('Never visible')]}),
        leaf('Reports',{shortcut:'R',items:[leaf('Download report',{command:command('download')})]})
    ];
    return h('section',{id:'authored-panel'},h(PanelMenu,{model}),h('output',{'data-command':''},JSON.stringify(events)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:true}},h('div',{className:'fixture'},h(Accordions),h(Menu),h(DefaultMenu))));
`;

async function activeName(tree) {
    return tree.evaluate((element) => {
        const id = element.getAttribute('aria-activedescendant');
        return { label: id && document.getElementById(id)?.getAttribute('aria-label'), focused: element === document.activeElement };
    });
}

async function assertFocus(control) {
    assert.ok(await control.evaluate((element) => element === document.activeElement), 'Expected DOM focus');
}

async function labelledRegion(page, control) {
    const id = await control.getAttribute('aria-controls');
    const actual = page.locator('[id=' + JSON.stringify(id) + ']');
    assert.equal(await actual.getAttribute('role'), 'region');
    assert.equal(await actual.getAttribute('aria-labelledby'), await control.getAttribute('id'));
    return actual;
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const evidence = {};
    const frames = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#authored-panel').waitFor();
    // The common harness suppresses CSS transitions; this fixture tests the enabled user-facing transitions.
    await page.evaluate(() => [...document.querySelectorAll('head style')].find((style) => style.textContent.includes('transition:none!important'))?.remove());
    await page.evaluate(() => document.fonts.ready);
    const out = process.env.MANTLE_TEST_SCREENSHOTS;
    if (out) {
        await mkdir(out, { recursive: true });
    }
    const portrait = async (label, area) => {
        if (out) {
            const path = join(out, [theme, mode, scheme, label].join('-') + '.png');
            await area.screenshot({ path, animations: 'disabled' });
            frames.push(path);
        }
    };
    const observe = (label, passed, details) => {
        if (!passed) {
            findings.push({ label, details });
        }
    };
    const nativeTextClick = async (label) => {
        const name = await label.getAttribute('data-authored');
        const point = await page.waitForFunction((wanted) => {
            const target = document.querySelector('[data-authored=' + JSON.stringify(wanted) + ']');
            const bounds = target?.getBoundingClientRect();
            const parent = target?.closest('[role=treeitem],[role=button]');
            if (!bounds || !parent) {
                return false;
            }
            const x = bounds.left + Math.min(bounds.width / 2, 60);
            const y = bounds.y + bounds.height / 2;
            const hit = document.elementFromPoint(x, y);
            return (parent.contains(hit) || hit === parent.parentElement) && { x, y };
        }, name);
        const { x, y } = await point.jsonValue();
        await page.mouse.click(x, y);
    };
    const acc = page.locator('#acc');
    const account = acc.getByRole('button', { name: /Account/ });
    const billing = acc.getByRole('button', { name: /Billing/ });
    const delivery = acc.getByRole('button', { name: 'Delivery settings', exact: true });
    const history = acc.getByRole('button', { name: 'Notification history', exact: true });
    const draft = acc.getByRole('textbox', { name: 'Draft' });
    await account.waitFor();
    await (await labelledRegion(page, account)).waitFor();
    assert.equal(await draft.inputValue(), 'Initial draft');
    assert.equal(await account.locator('[data-compound=Account] .p-avatar').count(), 1);
    assert.equal(await account.locator('[data-compound=Account] .p-badge').textContent(), '3');
    await portrait('accordion-avatar-badge-open', acc);
    await draft.fill('Unsaved nested edit');
    await delivery.focus();
    await page.keyboard.press('End');
    await assertFocus(history);
    await page.keyboard.press('Space');
    await acc.getByText('History ready', { exact: true }).waitFor();
    await draft.waitFor({ state: 'hidden' });
    assert.equal(await account.getAttribute('aria-expanded'), 'true');
    await portrait('accordion-inner-end-active', acc);
    await page.keyboard.press('Home');
    await assertFocus(delivery);
    await page.keyboard.press('Enter');
    await draft.waitFor();
    assert.equal(await draft.inputValue(), 'Initial draft');
    await account.focus();
    await page.keyboard.press('End');
    await assertFocus(billing);
    await portrait('accordion-header-template-focus', acc);
    await billing.locator('[data-compound=Billing] strong').click();
    await (await labelledRegion(page, billing)).waitFor();
    await draft.waitFor({ state: 'detached' });
    assert.equal(await account.getAttribute('aria-expanded'), 'false');
    await portrait('accordion-template-pointer-open', acc);
    await page.keyboard.press('Home');
    await assertFocus(account);
    await page.keyboard.press('Enter');
    await draft.waitFor();
    assert.equal(await history.getAttribute('aria-expanded'), 'false');
    assert.equal(await draft.inputValue(), 'Initial draft');
    evidence.accordionEvents = JSON.parse(await acc.locator('[data-events]').textContent());

    const standard = page.locator('#default-panel');
    await standard.getByRole('button', { name: 'Standard actions' }).click();
    const defaultBlocked = standard.getByRole('treeitem', { name: 'Blocked default' });
    await defaultBlocked.waitFor();
    await page.waitForFunction(() => {
        const element = document.querySelector('#default-panel [role=treeitem][aria-label="Blocked default"]');
        const rect = element?.getBoundingClientRect();
        const hit = rect && document.elementFromPoint(rect.x + 12, rect.y + rect.height / 2);
        return hit && Boolean(hit.closest('#default-panel [role=treeitem][aria-label="Blocked default"],#default-panel [role=tree]'));
    });
    const details = await defaultBlocked.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const x = box.x + 12;
        const y = box.y + box.height / 2;
        const hit = document.elementFromPoint(x, y);
        return { x, y, hit: hit?.getAttribute('data-pc-section'), disabled: element.getAttribute('aria-disabled'), flagged: element.dataset.pDisabled };
    });
    await page.mouse.click(details.x, details.y);
    details.commands = Number(await standard.locator('output').textContent());

    observe('A disabled default deep item exposes disabled semantics', details.disabled === 'true', details);
    observe('A disabled default deep command cannot fire when clicked', details.commands === 0, details);
    evidence.defaultDisabled = details;
    await portrait('panel-default-disabled-pointer', standard);

    const panel = page.locator('#authored-panel');
    const button = (label) => panel.getByRole('button', { name: label, exact: true });
    const mail = button('Mail');
    const report = button('Reports');
    const restrictedHeader = button('Restricted mailbox');
    const row = (label) => panel.getByRole('treeitem', { name: label, exact: true });
    const authored = (label) => panel.locator('[data-authored=' + JSON.stringify(label) + ']');
    const signals = () => panel.locator('[data-command]').textContent().then(JSON.parse);
    await mail.waitFor();
    assert.equal(await mail.getAttribute('aria-expanded'), 'false');
    assert.equal(await restrictedHeader.getAttribute('aria-disabled'), 'true');
    await nativeTextClick(authored('Restricted mailbox'));
    assert.deepEqual(await signals(), []);
    await mail.focus();
    await page.keyboard.press('End');
    await assertFocus(report);
    await page.keyboard.press('Home');
    await assertFocus(mail);
    await authored('Mail').click();
    await row('Inbox').waitFor();
    assert.equal(await mail.getAttribute('aria-expanded'), 'true');
    const tree = page.locator('[id=' + JSON.stringify(await mail.getAttribute('aria-controls')) + ']').getByRole('tree');
    const treeId = await tree.getAttribute('id');
    const waitForNamedFocus = (wanted) =>
        page.waitForFunction(
            ({ label, id }) => {
                const element = document.getElementById(id);
                const active = document.getElementById(element?.getAttribute('aria-activedescendant'));
                return document.activeElement === element && active?.getAttribute('aria-label') === label;
            },
            { label: wanted, id: treeId }
        );
    await portrait('panel-authored-root-open', panel);
    await mail.focus();
    await page.keyboard.press('ArrowDown');
    await waitForNamedFocus('Inbox');
    await page.keyboard.press('ArrowRight');
    await row('Rules').waitFor();
    assert.equal(await row('Inbox').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('ArrowRight');
    await waitForNamedFocus('Rules');
    await page.keyboard.press('ArrowRight');
    await row('Archive old mail').waitFor();
    await page.keyboard.press('ArrowRight');
    await waitForNamedFocus('Archive old mail');
    await portrait('panel-deep-keyboard-focus', panel);
    const restricted = row('Restricted export');
    const restrictedState = await restricted.evaluate((element) => ({ aria: element.getAttribute('aria-disabled'), pDisabled: element.dataset.pDisabled, opacity: getComputedStyle(element).opacity }));
    observe('An unavailable deep item exposes disabled treeitem semantics', restrictedState.aria === 'true', restrictedState);
    await nativeTextClick(authored('Restricted export'));
    const afterDisabled = await signals();

    await portrait('panel-disabled-authored-click', panel);
    observe('A disabled authored command cannot fire when clicked', afterDisabled.length === 0, afterDisabled);
    const afterDisabledRoot = await mail.getAttribute('aria-expanded');
    evidence.authoredDisabled = { ...restrictedState, afterDisabled, afterDisabledRoot };
    observe('Disabled authored click leaves its root expanded', afterDisabledRoot === 'true', { expanded: afterDisabledRoot });
    if (afterDisabledRoot !== 'true') {
        await authored('Mail').click();
        await row('Inbox').waitFor();
    }
    await tree.focus();
    await page.keyboard.press('Home');
    await waitForNamedFocus('Inbox');
    for (const [label, parent] of [
        ['Rules', 'Inbox'],
        ['Archive old mail', 'Rules']
    ]) {
        if ((await row(parent).getAttribute('aria-expanded')) !== 'true') {
            await page.keyboard.press('ArrowRight');
            await row(label).waitFor();
        }
        await page.keyboard.press('ArrowRight');
        await waitForNamedFocus(label);
    }
    await page.keyboard.press('ArrowLeft');
    await waitForNamedFocus('Rules');
    await page.keyboard.press('ArrowLeft');
    await authored('Archive old mail').waitFor({ state: 'hidden' });
    const afterCollapse = await activeName(tree);
    const collapseAxTree = await tree.ariaSnapshot();
    observe('Collapsing a deep PanelMenu node keeps named focus on its header', afterCollapse.label === 'Rules' && afterCollapse.focused, { afterCollapse, collapseAxTree });
    await portrait('panel-collapsed-descendants-focus', panel);
    await authored('Reports').click();
    await row('Download report').waitFor();
    await authored('Inbox').waitFor({ state: 'hidden' });
    await portrait('panel-single-mode-sibling-open', panel);
    await authored('Mail').click();
    await row('Inbox').waitFor();
    await tree.focus();
    await page.keyboard.press('Home');
    await waitForNamedFocus('Inbox');
    if ((await row('Inbox').getAttribute('aria-expanded')) !== 'true') {
        await page.keyboard.press('ArrowRight');
        await row('Rules').waitFor();
    }
    await page.keyboard.press('ArrowRight');
    await waitForNamedFocus('Rules');
    if ((await row('Rules').getAttribute('aria-expanded')) !== 'true') {
        await page.keyboard.press('ArrowRight');
        await row('Archive old mail').waitFor();
    }
    await page.keyboard.press('ArrowRight');
    await waitForNamedFocus('Archive old mail');
    await page.keyboard.press('Enter');
    const afterKeyboard = await signals();
    observe('Keyboard activation invokes authored deep command exactly once', afterKeyboard.filter((x) => x === 'archive').length === 1, afterKeyboard);
    evidence.panelOnReopen = { inboxExpanded: await row('Inbox').getAttribute('aria-expanded'), active: await activeName(tree), events: await signals() };
    if (process.env.MANTLE_TEST_ASSERT_DISABLED_PANEL_ITEMS === '1') {
        assert.equal(details.disabled, 'true');
        assert.equal(details.commands, 0);
        assert.equal(restrictedState.aria, 'true');
        assert.deepEqual(afterDisabled, []);
        assert.equal(afterDisabledRoot, 'true');
    }
    assert.deepEqual(errors, []);
    return { frames, findings, evidence };
}
await runPackedAuraBrowser({ fixture, verify, name: 'compound-accordion-panelmenu', useInstalledPackage: true, pageOptions: { viewport: { width: 980, height: 980 } } });
