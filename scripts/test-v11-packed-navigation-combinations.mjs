/* Packed navigation and scrolling controls: menu actions, state and real input. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {BreadCrumb} from '@mantle-ui/react/breadcrumb';
import {Dock} from '@mantle-ui/react/dock';
import {Menubar} from '@mantle-ui/react/menubar';
import {PanelMenu} from '@mantle-ui/react/panelmenu';
import {ScrollPanel} from '@mantle-ui/react/scrollpanel';
import {ScrollTop} from '@mantle-ui/react/scrolltop';
import {SlideMenu} from '@mantle-ui/react/slidemenu';
import {TabMenu} from '@mantle-ui/react/tabmenu';
IMPORT_PRESET
function Fixture() {
    const slide = useRef();
    const [executed, setExecuted] = useState('');
    const [keys, setKeys] = useState({});
    const [tab, setTab] = useState(0);
    const command = (label, options = {}) => ({label, key: label, command: () => setExecuted(label), ...options});
    const section = (id, ...children) => h('section', {id}, ...children);
    return h('main', null,
        section('menubar-case', h(Menubar, {model: [{label:'File options', items:[command('Locked file',{disabled:true}), command('Save file')]}, command('Help')]})),
        section('panel-case', h(PanelMenu, {multiple:true, expandedKeys:keys, onExpandedKeysChange:setKeys, model:[
            {key:'one',label:'Primary tools',items:[command('Run primary')]}, {key:'two',label:'Secondary tools',items:[command('Run secondary')]}
        ]}), h('output', {'data-keys':''}, Object.keys(keys).filter(key => keys[key]).sort().join(','))),
        section('slide-case', h('button',{id:'slide-open',onClick:event => slide.current.toggle(event)},'Open slide menu'),
            h(SlideMenu,{popup:true,ref:slide,backLabel:'Previous level',model:[{label:'Deeper options',items:[command('Run nested command')]},command('Top-level command')]})),
        section('tabmenu-case', h(TabMenu,{activeIndex:tab,onTabChange:event=>setTab(event.index),model:[command('Summary'),command('Disabled view',{disabled:true}),command('History')]}),h('output',{'data-selected':''},String(tab))),
        section('dock-case', h(Dock,{position:'left',model:[command('Open files',{icon:'pi pi-folder'}),command('Locked dock',{icon:'pi pi-lock',disabled:true}),command('Send log',{icon:'pi pi-send'})]})),
        section('crumb-case', h(BreadCrumb,{home:command('Home folder',{icon:'pi pi-home'}),model:[command('Locked branch',{disabled:true}), command('Current folder',{url:'#folder'})]})),
        section('panel-scroll-case',h(ScrollPanel,{style:{width:'285px',height:'160px'},step:12},h('div',{style:{width:'650px',height:'1000px'}},'Scrollable content area'))),
        section('scrolltop-case',h('div',{id:'scrolltop-parent',style:{height:'150px',overflowY:'auto',position:'relative'}},
            h('div',{style:{height:'850px'}},'Long content'),h(ScrollTop,{target:'parent',threshold:100,behavior:'auto','aria-label':'Return to start'}))),
        h('output',{id:'navigation-command'},executed)
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

async function checkDock(page, executed) {
    const dock = page.locator('#dock-case');
    await dock.locator('.p-dock-left').waitFor();
    const openFiles = dock.locator('li[aria-label="Open files"]');
    const dockIcon = openFiles.locator('.p-dock-action');
    const initial = await dockIcon.boundingBox();
    await openFiles.hover();
    await page.waitForFunction((width) => document.querySelector('#dock-case .p-dock-action').getBoundingClientRect().width > width + 1, initial.width);
    await dockIcon.click();
    await executed.filter({ hasText: 'Open files' }).waitFor();
    const locked = dock.locator('li[aria-label="Locked dock"]');
    assert.equal(await locked.getAttribute('aria-disabled'), 'true');
    const menu = dock.getByRole('menu');
    assert.equal(await menu.getAttribute('aria-orientation'), 'vertical');
    await menu.press('Home');
    assert.equal(await menu.getAttribute('aria-activedescendant'), await openFiles.getAttribute('id'));
    await menu.press('ArrowDown');
    const sendLog = dock.locator('li[aria-label="Send log"]');
    assert.equal(await menu.getAttribute('aria-activedescendant'), await sendLog.getAttribute('id'));
    await menu.press('Enter');
    await executed.filter({ hasText: 'Send log' }).waitFor();
    const observation = { optionRoles: await dock.locator('li[aria-label]').evaluateAll((items) => items.map((item) => item.getAttribute('role'))), exposedMenuItems: await menu.getByRole('menuitem').count() };
    if (process.env.MANTLE_TEST_DOCK_OBSERVE !== '1') {
        assert.deepEqual(observation.optionRoles, ['menuitem', 'menuitem', 'menuitem']);
        assert.equal(observation.exposedMenuItems, 3);
        assert.equal(await menu.getByRole('menuitem', { name: 'Locked dock' }).getAttribute('aria-disabled'), 'true');
        await locked.locator('.p-dock-action').evaluate((element) => element.click());
        assert.equal(await executed.textContent(), 'Send log');
    }
    return observation;
}

async function run(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const executed = page.locator('#navigation-command');
    if (process.env.MANTLE_TEST_NAVIGATION_DOCK_ONLY === '1') {
        await page.addStyleTag({ content: 'main > section:not(#dock-case) { display: none; }' });
        const dockSemantics = await checkDock(page, executed);
        assert.deepEqual(errors, []);
        return { mode, scheme, dockSemantics, checks: ['Dock pointer and vertical keyboard activation skip disabled command'] };
    }

    const menubar = page.locator('#menubar-case');
    const file = menubar.getByRole('menuitem', { name: 'File options' });
    await file.click();
    const saved = menubar.getByRole('menuitem', { name: 'Save file' });
    await saved.waitFor();
    assert.equal(await file.getAttribute('aria-expanded'), 'true');
    assert.equal(await menubar.getByRole('menuitem', { name: 'Locked file' }).getAttribute('aria-disabled'), 'true');
    await saved.click();
    await executed.filter({ hasText: 'Save file' }).waitFor();
    await saved.waitFor({ state: 'hidden' });
    await file.click();
    await saved.waitFor();
    await page.keyboard.press('Escape');
    await saved.waitFor({ state: 'hidden' });
    assert.equal(await file.getAttribute('aria-expanded'), 'false');

    const panel = page.locator('#panel-case');
    const primary = panel.getByRole('button', { name: 'Primary tools' });
    const secondary = panel.getByRole('button', { name: 'Secondary tools' });
    await primary.press('Enter');
    await secondary.click();
    const panelKeys = panel.locator('[data-keys]');
    await panelKeys.filter({ hasText: 'one,two' }).waitFor();
    await panel.getByText('Run secondary', { exact: true }).click();
    await executed.filter({ hasText: 'Run secondary' }).waitFor();
    await primary.press('Space');
    await panel.getByText('Run primary', { exact: true }).waitFor({ state: 'hidden' });
    await panel.getByText('Run secondary', { exact: true }).waitFor();
    assert.ok((await panelKeys.textContent()).split(',').includes('two'));
    assert.ok(!(await panelKeys.textContent()).split(',').includes('one'));

    const slide = page.locator('.p-slidemenu');
    const openSlide = page.locator('#slide-open');
    await openSlide.click();
    await slide.waitFor();
    assert.ok(await slide.evaluate((el) => !document.getElementById('app').contains(el)));
    await slide.getByText('Deeper options', { exact: true }).click();
    const back = slide.getByText('Previous level', { exact: true });
    await back.waitFor();
    await back.click();
    await back.waitFor({ state: 'hidden' });
    await slide.getByText('Deeper options', { exact: true }).click();
    await slide.getByText('Run nested command', { exact: true }).click();
    await executed.filter({ hasText: 'Run nested command' }).waitFor();
    await openSlide.click();
    await slide.waitFor({ state: 'hidden' });

    const tabs = page.locator('#tabmenu-case');
    const history = tabs.getByRole('menuitem', { name: 'History' });
    const activeTab = tabs.locator('[data-selected]');
    await history.click();
    await activeTab.filter({ hasText: '2' }).waitFor();
    assert.ok(await history.evaluate((el) => !!el.closest('.p-highlight')));
    const disabledTab = tabs.getByRole('menuitem', { name: 'Disabled view' });
    await disabledTab.press('Enter');
    assert.equal(await activeTab.textContent(), '2');
    await tabs.getByRole('menuitem', { name: 'Summary' }).press('Enter');
    await activeTab.filter({ hasText: '0' }).waitFor();

    const dockSemantics = await checkDock(page, executed);

    const crumb = page.locator('#crumb-case');
    await crumb.getByRole('navigation').waitFor();
    assert.equal(await crumb.getByRole('separator').count(), 2);
    const lockedBranch = crumb.getByText('Locked branch', { exact: true });
    assert.equal(await lockedBranch.locator('xpath=ancestor::a[1]').getAttribute('aria-disabled'), 'true');
    await lockedBranch.press('Enter');
    assert.equal(await executed.textContent(), 'Send log');
    await crumb.getByRole('link', { name: 'Current folder' }).click();
    await executed.filter({ hasText: 'Current folder' }).waitFor();
    await page.waitForURL(/#folder$/);

    const scroll = page.locator('#panel-scroll-case');
    const content = scroll.locator('.p-scrollpanel-content');
    const barY = scroll.getByRole('scrollbar').filter({ visible: true }).and(scroll.locator('[aria-orientation=vertical]'));
    const barX = scroll.getByRole('scrollbar').filter({ visible: true }).and(scroll.locator('[aria-orientation=horizontal]'));
    await barY.waitFor();
    await barX.waitFor();
    await content.hover();
    await page.mouse.wheel(90, 240);
    await page.waitForFunction(() => {
        const content = document.querySelector('#panel-scroll-case .p-scrollpanel-content');
        return content.scrollTop > 100 && content.scrollLeft > 30;
    });
    const start = await content.evaluate((el) => el.scrollTop);
    await barY.focus();
    await page.keyboard.down('ArrowDown');
    try {
        await page.waitForFunction((amount) => document.querySelector('#panel-scroll-case .p-scrollpanel-content').scrollTop > amount, start);
    } finally {
        await page.keyboard.up('ArrowDown');
    }

    const topParent = page.locator('#scrolltop-parent');
    const top = topParent.locator('.p-scrolltop');
    assert.equal(await top.isVisible(), false);
    await topParent.hover();
    await page.mouse.wheel(0, 450);
    await top.waitFor();
    assert.ok(await topParent.evaluate((el) => el.scrollTop > 100));
    await top.press('Enter');
    await page.waitForFunction(() => document.getElementById('scrolltop-parent').scrollTop === 0);
    await top.waitFor({ state: 'hidden' });

    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        dockSemantics,
        checks: [
            'Menubar submenu command and Escape; aria-expanded and disabled item semantics',
            'PanelMenu controlled multi-expansion, keyboard collapse and sibling remains expanded',
            'SlideMenu real popup, nested child, back navigation and trigger closes after command',
            'TabMenu real controlled selection by pointer and keyboard with disabled item blocked',
            'Dock magnification and command on pointer; vertical keyboard skips disabled item and activates correct command',
            'BreadCrumb accessible separators and real hash navigation with disabled action blocked',
            'ScrollPanel two-axis wheel scrolling and vertical scrollbar ArrowDown action',
            'ScrollTop threshold on own parent, keyboard activates and returns it to top'
        ]
    };
}

await runPackedAuraBrowser({ fixture, verify: run, name: 'navigation-combinations' });
