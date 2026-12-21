/* Browser regression for Escape ownership when a popup Menu is focused inside a Dialog. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
import {Dialog} from '@mantle-ui/react/dialog';
import {Menu} from '@mantle-ui/react/menu';
import {applyPreset} from '@mantle-ui/react/themes';
IMPORT_PRESET
const config={theme:PRESET, cssTransition:false};
if(config.theme){applyPreset(config.theme.preset);}
const options=new URLSearchParams(location.hash.slice(1));
function App(){
 const [visible,setVisible]=useState(false);
 const [hideCount,setHideCount]=useState(0);
 const menu=useRef(null);
 return h('div',{style:{background:'var(--mantle-surface-ground)',color:'var(--mantle-text-color)',padding:'20px',minHeight:'75vh'}},
   h(Button,{id:'opener',label:'Open edits',onClick:()=>setVisible(true)}),
   h('output',{id:'visible'},visible?'open':'closed'),
   h('output',{id:'hide-count'},String(hideCount)),
   h(Dialog,{id:'report',header:'Report actions',modal:options.get('modal')!=='false',visible,
       closeOnEscape:options.get('dialog')!=='false',onHide:()=>{setHideCount(n=>n+1);setVisible(false);},style:{width:'300px'}},
       h('p',null,'Keep the report open until its own Escape.'),
       h(Button,{id:'actions',label:'Report menu',onClick:event=>menu.current.toggle(event)}),
       h(Menu,{id:'report-actions',ref:menu,popup:true,appendTo:options.get('self')==='true'?'self':document.body,
           closeOnEscape:options.get('menu')!=='false',model:[{label:'Refresh report'},{label:'Export report'}]})));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:config},h(App)));
`;

const scenarios = [
    { name: 'modal', modal: true, menu: true, dialog: true },
    { name: 'nonmodal', modal: false, menu: true, dialog: true },
    { name: 'modal-inline-menu', modal: true, menu: true, dialog: true, self: true },
    { name: 'both-ignore-escape', modal: true, menu: false, dialog: false },
    { name: 'menu-ignores-escape', modal: true, menu: false, dialog: true },
    { name: 'dialog-ignores-escape', modal: true, menu: true, dialog: false }
];

async function verification(page, url, delivery, scheme, theme) {
    const findings = [];
    const snapshots = [];
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const out = process.env.MANTLE_TEST_SCREENSHOTS;
    if (out) {
        await mkdir(out, { recursive: true });
    }
    const portrait = async (label) => {
        if (out) {
            await page.screenshot({ animations: 'disabled', path: join(out, [theme, delivery, scheme, label].join('-') + '.png') });
        }
    };
    const waitFrame = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const read = () =>
        page.evaluate(() => ({
            dialog: document.getElementById('visible')?.textContent === 'open',
            hideCount: Number(document.getElementById('hide-count')?.textContent),
            active: document.activeElement?.id,
            menu: Boolean(document.querySelector('#report-actions [role=menu]'))
        }));
    const expect = (scenario, step, result, wanted) => {
        if (Object.entries(wanted).some(([key, value]) => result[key] !== value)) {
            findings.push({ scenario: scenario.name, step, result, wanted });
        }
    };

    for (const scenario of scenarios) {
        await page.goto('about:blank');
        await page.goto(url + '/#' + new URLSearchParams(scenario).toString());
        await page.getByRole('button', { name: 'Open edits' }).click();
        const dialog = page.getByRole('dialog', { name: 'Report actions' });
        const trigger = dialog.getByRole('button', { name: 'Report menu' });
        await trigger.press('Enter');
        const popup = page.locator('#report-actions');
        const menu = popup.getByRole('menu');
        await menu.waitFor();
        await page.waitForFunction(() => document.activeElement?.id === 'report-actions_list');
        await page.keyboard.press('ArrowDown');
        const targeted = await menu.evaluate((element) => {
            const id = element.getAttribute('aria-activedescendant');
            return { actuallyFocused: document.activeElement === element, item: id && document.getElementById(id)?.getAttribute('aria-label') };
        });
        assert.ok(targeted.actuallyFocused && /^(?:Refresh|Export) report$/.test(targeted.item), JSON.stringify(targeted));
        assert.equal(await popup.evaluate((element) => element.parentElement === document.body), !scenario.self);
        await portrait(scenario.name + '-menu-focused');

        await page.keyboard.press('Escape');
        await waitFrame();
        const first = await read();
        const firstExpected = scenario.menu ? { dialog: true, menu: false, hideCount: 0, active: 'actions' } : scenario.dialog ? { dialog: false, menu: false, hideCount: 1 } : { dialog: true, menu: true, hideCount: 0, active: 'report-actions_list' };
        expect(scenario, 'first Escape', first, firstExpected);
        await portrait(scenario.name + '-first-escape');

        let second = null;
        if (scenario.menu && first.dialog && !first.menu) {
            await page.keyboard.press('Escape');
            await waitFrame();
            second = await read();
            expect(scenario, 'second Escape', second, scenario.dialog ? { dialog: false, menu: false, hideCount: 1, active: 'opener' } : { dialog: true, menu: false, hideCount: 0, active: 'actions' });
            await portrait(scenario.name + '-second-escape');
        }
        snapshots.push({ scenario, targeted, first, second });
    }

    assert.deepEqual(errors, []);
    if (process.env.MANTLE_TEST_EXPECT_MENU_ESCAPE === '1') {
        assert.deepEqual(findings, []);
    }
    return { snapshots, findings };
}
await runPackedAuraBrowser({
    fixture,
    verify: verification,
    name: 'menu-dialog-escape',
    useInstalledPackage: true,
    pageOptions: { viewport: { width: 980, height: 850 } }
});
