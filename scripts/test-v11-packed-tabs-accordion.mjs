/* Packed TabView and Accordion state, persistence, blocked panels, and keyboard behavior. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MantleProvider } from '@mantle-ui/react/api';
import { Accordion, AccordionTab } from '@mantle-ui/react/accordion';
import { TabView, TabPanel } from '@mantle-ui/react/tabview';
IMPORT_PRESET
function Tabs({id,keep}) {
  const [active,setActive]=useState(0);
  const [closed,setClosed]=useState(null);
  return h('section',{id},
     h(TabView,{activeIndex:active,onTabChange:e=>setActive(e.index),renderActiveOnly:!keep,
          onBeforeTabClose:e=>e.index!==3,onTabClose:e=>setClosed(e.index)},
        h(TabPanel,{header:'Start'},h('input',{defaultValue:'Default draft','aria-label':'Tab draft'})),
        h(TabPanel,{header:'Disabled',disabled:true},'Disabled pane'),
        h(TabPanel,{header:'Details',closable:true},'Details pane'),
        h(TabPanel,{header:'Pinned',closable:true},'Pinned pane')),
     h('output',null,JSON.stringify({active,closed})));
}
function Collapsible({id,multiple}) {
  const [active,setActive]=useState(multiple?[0]:0);
  return h('section',{id},
     h(Accordion,{multiple,activeIndex:active,onTabChange:e=>setActive(e.index)},
         h(AccordionTab,{header:'Overview'},'Overview content'),
         h(AccordionTab,{header:'Blocked',disabled:true},'Blocked content'),
         h(AccordionTab,{header:'Notes'},'Notes content')),
     h('output',null,JSON.stringify(active)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},
 h(Tabs,{id:'keep-tabs',keep:true}),h(Tabs,{id:'lazy-tabs',keep:false}),
 h(Collapsible,{id:'single',multiple:false}),h(Collapsible,{id:'multi',multiple:true})
));
`;
async function run(page, url, mode, scheme) {
    const errors = [];
    const observedDisabledTabFocus = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    for (const [id, keep] of [
        ['keep-tabs', true],
        ['lazy-tabs', false]
    ]) {
        const section = page.locator('#' + id);
        const tab = (name) => section.getByRole('tab', { name: new RegExp('^' + name + '(?: Close)?$', 'i') });
        const draft = section.locator('input[aria-label="Tab draft"]');
        await draft.fill('Unsaved state');
        const start = tab('Start');
        const details = tab('Details');
        assert.equal(await start.getAttribute('aria-selected'), 'true');
        const disabled = tab('Disabled');
        await disabled.click({ force: true });
        assert.equal(await start.getAttribute('aria-selected'), 'true');
        await start.focus();
        await page.keyboard.press('ArrowRight');
        const landedOnDisabled = await disabled.evaluate((el) => el === document.activeElement);
        if (landedOnDisabled) {
            await page.keyboard.press('ArrowRight');
        }
        assert.ok(await details.evaluate((el) => el === document.activeElement), 'ArrowRight must reach the next enabled tab');
        await page.keyboard.press('ArrowLeft');
        const landedOnDisabledInReverse = await disabled.evaluate((el) => el === document.activeElement);
        if (landedOnDisabledInReverse) {
            await page.keyboard.press('ArrowLeft');
        }
        assert.ok(await start.evaluate((el) => el === document.activeElement), 'ArrowLeft must reach the previous enabled tab');
        observedDisabledTabFocus.push({ id, landedOnDisabled, landedOnDisabledInReverse });
        if (mode !== 'v10-static' && process.env.MANTLE_TEST_DISABLED_TAB_OBSERVE !== '1') {
            assert.equal(landedOnDisabled || landedOnDisabledInReverse, false, 'Roving focus must not land on disabled tab headers');
        }
        await page.keyboard.press('End');
        assert.ok(await tab('Pinned').evaluate((el) => el === document.activeElement), 'End reaches the last enabled tab');
        await page.keyboard.press('Home');
        assert.ok(await start.evaluate((el) => el === document.activeElement), 'Home reaches the first enabled tab');
        await details.focus();
        await page.keyboard.press('Enter');
        await section.getByText('Details pane', { exact: true }).waitFor();
        assert.equal(await details.getAttribute('aria-selected'), 'true');
        assert.equal(await draft.count(), keep ? 1 : 0);
        if (keep) assert.equal(await draft.isVisible(), false);
        await start.click();
        assert.equal(await draft.inputValue(), keep ? 'Unsaved state' : 'Default draft');
        const pinnedClose = tab('Pinned').locator('..').getByLabel('Close', { exact: true });
        await pinnedClose.click();
        assert.equal(await tab('Pinned').count(), 1, 'consumer may veto the close callback');
        const detailsClose = tab('Details').locator('..').getByLabel('Close', { exact: true });
        await detailsClose.click();
        assert.equal(JSON.parse(await section.locator('output').textContent()).closed, 2);
    }
    for (const [id, multiple] of [
        ['single', false],
        ['multi', true]
    ]) {
        const section = page.locator('#' + id);
        const label = (name) => section.getByRole('button', { name, exact: true });
        const first = label('Overview');
        const notes = label('Notes');
        assert.equal(await first.getAttribute('aria-expanded'), 'true');
        await label('Blocked').click({ force: true });
        assert.equal(await label('Blocked').getAttribute('aria-expanded'), 'false');
        await first.focus();
        await page.keyboard.press('ArrowDown');
        assert.ok(await notes.evaluate((el) => el === document.activeElement), 'accordion keyboard should skip disabled header');
        await page.keyboard.press('Space');
        assert.equal(await notes.getAttribute('aria-expanded'), 'true');
        assert.equal(await first.getAttribute('aria-expanded'), String(multiple));
        await notes.press('Enter');
        assert.equal(await notes.getAttribute('aria-expanded'), 'false');
        assert.equal(await first.getAttribute('aria-expanded'), String(multiple));
    }
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        observedDisabledTabFocus,
        checks: [
            'TabView roving arrows, Home/End and enabled activation, with exact v10 disabled focus observations',
            'TabView keeps drafts with renderActiveOnly=false, discards on unmount when true, and honors close veto',
            'Accordion keyboard skips disabled, distinguishes single and multi opening, and closes via Enter'
        ]
    };
}
await runPackedAuraBrowser({ fixture, verify: run, name: 'tabs-accordion' });
