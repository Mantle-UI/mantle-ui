/* Exact packed browser checks for interacting layout and display components. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `
import {createElement as h,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {BlockUI} from '@mantle-ui/react/blockui';
import {Chart} from '@mantle-ui/react/chart';
import {Chip} from '@mantle-ui/react/chip';
import {Fieldset} from '@mantle-ui/react/fieldset';
import {OrganizationChart} from '@mantle-ui/react/organizationchart';
import {OverlayPanel} from '@mantle-ui/react/overlaypanel';
import {OverlayService} from '@mantle-ui/react/overlayservice';
import {Splitter,SplitterPanel} from '@mantle-ui/react/splitter';
import {Terminal} from '@mantle-ui/react/terminal';
import {TerminalService} from '@mantle-ui/react/terminalservice';
IMPORT_PRESET
const leaders=[{key:'lead',label:'Lead',expanded:true,children:[{key:'staff',label:'Staff'},{key:'fixed',label:'Read only node',selectable:false}]}];
const chartOptions={responsive:false,animation:false,plugins:{legend:{display:false},title:{display:true,text:'Monthly orders'}},scales:{y:{beginAtZero:true,suggestedMax:30}}};
const fixtureImage='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"><rect width="18" height="18" fill="royalblue"/></svg>');
function Fixture(){
 const [blocked,setBlocked]=useState(false);
 const [full,setFull]=useState(false);
 const [count,setCount]=useState(0);
 const [value,setValue]=useState(9);
 const [allowRemoval,setAllowRemoval]=useState(false);
 const [collapsed,setCollapsed]=useState(false);
 const [selected,setSelected]=useState(null);
 const [mountKey,setMountKey]=useState(0);
 const [observations,setObservations]=useState({});
 const chart=useRef();
 const overlay=useRef();
 const overlayToggle=useRef();
 const record=(key,value)=>setObservations(old=>({...old,[key]:value}));
 useEffect(()=>{
   const terminalCommand=command=>TerminalService.emit('response','Accepted '+command);
   const overlayClick=event=>{if(event.target===overlayToggle.current)record('overlay',event.originalEvent.type+':'+event.target.id);};
   TerminalService.on('command',terminalCommand);
   OverlayService.on('overlay-click',overlayClick);
   return ()=>{TerminalService.off('command',terminalCommand);OverlayService.off('overlay-click',overlayClick);};
 },[]);
 const reportChart=()=>{
   const instance=chart.current.getChart();
   if(instance){const bar=instance.getDatasetMeta(0).data[0];const readColor=(value)=>{const ctx=document.createElement('canvas').getContext('2d');ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data);}; const expected=getComputedStyle(chart.current.getElement()).getPropertyValue('--mantle-chart-theme-text-color').trim(); record('chart',[instance.data.datasets[0].data[0],bar.x,bar.y,bar.base,chart.current.getBase64Image().startsWith('data:image/png;'),readColor(instance.options.plugins.title.color),expected&&readColor(expected)]);}
 };
 return h('section',{style:{width:'720px',display:'grid',gap:'18px'}},
  h('fieldset',{id:'blocking'},
   h('legend',null,'Blocking'),
   h('button',{id:'local-toggle',onClick:()=>setBlocked(previous=>!previous)},'Toggle local block'),
   h('button',{id:'full-toggle',onClick:()=>{setFull(true); window.setTimeout(()=>setFull(false),900);}},'Temporarily block page'),
   h(BlockUI,{id:'local-block',blocked,onBlocked:()=>record('blocked','local'),onUnblocked:()=>record('unblocked','local'),template:h('span',null,'Pending locally'),containerStyle:{height:'64px'}},h('button',{id:'blocked-action',onClick:()=>setCount(previous=>previous+1)},'Count local')),
   h(BlockUI,{fullScreen:true,blocked:full,template:h('span',null,'Pending everywhere')}),
   h('output',{id:'action-count'},count)
  ),
  h('section',{id:'layout-chart'},
   h(Chart,{ref:chart,type:'bar',width:'300',height:'160',options:chartOptions,data:{labels:['Jan','Feb'],datasets:[{data:[value,13],backgroundColor:['#e8382a','#3661c9']} ]}}),
   h('button',{id:'chart-change',onClick:()=>setValue(22)},'Change chart dataset'),
   h('button',{id:'chart-report',onClick:reportChart},'Read canvas renderer')
  ),
  h('section',{id:'layout-chip'},
   h(Chip,{label:'Pending label',image:fixtureImage,imageAlt:'Participant icon',removable:true,pt:{removeIcon:{'aria-label':'Remove pending label'}},onRemove:({value})=>{record('chip',value);return allowRemoval;}}),
   h(Chip,{label:'Permanent label'}),
   h('button',{id:'chip-allow',onClick:()=>setAllowRemoval(true)},'Allow removal')
  ),
  h('section',{id:'layout-fieldsets'},
   h(Fieldset,{legend:'Controlled details',toggleable:true,collapsed,onToggle:({value})=>{setCollapsed(value);record('fieldset',value);}},h('b',null,'Controlled contents')),
   h(Fieldset,{legend:'Initially closed details',toggleable:true,collapsed:true},h('b',null,'Uncontrolled contents'))
  ),
  h('section',{id:'layout-team'},
   h(OrganizationChart,{value:leaders,selectionMode:'single',selection:selected,onSelectionChange:({data})=>{setSelected(data);record('team',data?.key);},nodeTemplate:node=>h('span',{'data-team-node':node.key},node.label)})
  ),
  h('section',{id:'layout-overlay'},
   h('button',{id:'overlay-launch',ref:overlayToggle,onClick:event=>overlay.current.toggle(event)},'Open contextual tools'),
   h(OverlayPanel,{ref:overlay,showCloseIcon:true},h('button',{id:'overlay-action'},'Inside overlay'))
  ),
  h('section',{id:'layout-splitter'},
   h(Splitter,{key:mountKey,style:{width:'600px',height:'110px'},gutterSize:8,stateKey:'layout-combinations-test',stateStorage:'session',onResizeEnd:({sizes})=>record('splitter',sizes)},
    h(SplitterPanel,{size:50,minSize:20,'aria-label':'Reports pane'},h('span',null,'Reports pane')),
    h(SplitterPanel,{size:50,minSize:20},h('span',null,'Results pane'))),
   h('button',{id:'splitter-remount',onClick:()=>setMountKey(previous=>previous+1)},'Remount splitter')
  ),
  h('section',{id:'layout-terminal'},
   h(Terminal,{welcomeMessage:'Connected to fixture',prompt:'test $'}),
   h('button',{id:'terminal-clear',onClick:()=>TerminalService.emit('clear')},'Clear history')),
  h('output',{id:'layout-observations'},JSON.stringify(observations)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Fixture)));
`;

const observed = (page) => page.locator('#layout-observations').evaluate((element) => JSON.parse(element.textContent));
const waitForObservation = (page, key, expected) => page.waitForFunction(({ key, expected }) => JSON.stringify(JSON.parse(document.querySelector('#layout-observations').textContent)[key]) === JSON.stringify(expected), { key, expected });

async function verifySplitter(page) {
    const leftPane = page.getByText('Reports pane', { exact: true });
    const separator = page.getByRole('separator', { name: 'Reports pane' });
    const oldWidth = await leftPane.locator('..').evaluate((pane) => pane.getBoundingClientRect().width);
    assert.equal(await separator.getAttribute('aria-orientation'), 'vertical');
    await separator.press('ArrowRight');
    const shortTapWidth = await leftPane.locator('..').evaluate((pane) => pane.getBoundingClientRect().width);
    if (process.env.MANTLE_TEST_SPLITTER_STRICT === '1') {
        assert.ok(shortTapWidth - oldWidth > 1, 'a real single tap resizes before the key is released');
    }
    await separator.press('ArrowRight', { delay: 125 });
    const keyboardWidth = await leftPane.locator('..').evaluate((pane) => pane.getBoundingClientRect().width);
    assert.ok(keyboardWidth > shortTapWidth);
    assert.equal((await observed(page)).splitter.length, 2);
    const gutter = await separator.boundingBox();
    await page.mouse.move(gutter.x + gutter.width / 2, gutter.y + gutter.height / 2);
    await page.mouse.down();
    await page.mouse.move(gutter.x + gutter.width / 2 + 65, gutter.y + gutter.height / 2, { steps: 5 });
    await page.mouse.up();
    const draggedWidth = await leftPane.locator('..').evaluate((pane) => pane.getBoundingClientRect().width);
    assert.ok(draggedWidth - keyboardWidth > 45);
    await page.locator('#splitter-remount').click();
    // Restoration runs in a passive effect after the new panels mount.
    await page.waitForFunction((width) => {
        const pane = document.querySelector('#layout-splitter [data-pc-section="splitterpanel.root"]');
        return pane && Math.abs(pane.getBoundingClientRect().width - width) < 2;
    }, draggedWidth);
    return { oldWidth, shortTapWidth, keyboardWidth, draggedWidth };
}

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const checks = [];
    if (process.env.MANTLE_TEST_LAYOUT_SPLITTER_ONLY === '1') {
        const splitter = await verifySplitter(page);
        assert.deepEqual(errors, []);
        return { mode, scheme, splitter, checks: ['Splitter keyboard hold, physical drag, and stored sizing'] };
    }

    const local = page.locator('#local-block');
    const blockedAction = page.locator('#blocked-action');
    const localMask = local.getByText('Pending locally');
    await blockedAction.click();
    assert.equal(await page.locator('#action-count').textContent(), '1');
    await page.locator('#local-toggle').click();
    await localMask.waitFor();
    assert.equal(await local.getAttribute('aria-busy'), 'true');
    assert.equal((await observed(page)).blocked, 'local');
    const actionBounds = await blockedAction.boundingBox();
    await page.mouse.click(actionBounds.x + actionBounds.width / 2, actionBounds.y + actionBounds.height / 2);
    assert.equal(await page.locator('#action-count').textContent(), '1', 'a real click on the blocked action is intercepted by the local overlay');
    await page.locator('#local-toggle').click();
    await localMask.waitFor({ state: 'hidden' });
    assert.equal(await local.getAttribute('aria-busy'), 'false');
    assert.equal((await observed(page)).unblocked, 'local');
    await blockedAction.click();
    assert.equal(await page.locator('#action-count').textContent(), '2');
    const fullButton = page.locator('#full-toggle');
    await fullButton.click();
    const fullMask = page.getByText('Pending everywhere');
    await fullMask.waitFor();
    assert.equal(await fullMask.evaluate((node) => node.parentElement.parentElement === document.body && getComputedStyle(node.parentElement).position === 'fixed'), true);
    assert.equal(await page.locator('body').evaluate((node) => node.classList.contains('p-overflow-hidden')), true);
    await fullMask.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('body').evaluate((node) => node.classList.contains('p-overflow-hidden')), false);
    assert.equal(await fullButton.evaluate((element) => document.activeElement === element), true);
    checks.push('BlockUI local mask intercepts pointer input, aria-busy and callbacks then permit input, fullscreen attaches to body and restores scroll and focus');

    const chart = page.getByRole('img', { name: 'Monthly orders' });
    await chart.waitFor();
    await page.waitForFunction(() => {
        const canvas = document.querySelector('#layout-chart canvas');
        return canvas
            ?.getContext('2d')
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some((value, index) => index % 4 === 3 && value > 0);
    });
    const report = page.locator('#chart-report');
    await report.click();
    const initial = (await observed(page)).chart;
    assert.equal(initial[0], 9);
    assert.equal(initial[4], true);
    assert.ok(Array.isArray(initial[6]), 'the packed Chart root must receive a renderer text color token');
    assert.deepEqual(initial[5], initial[6], 'Chart.js title pigment follows the active packed Mantle theme token');
    await page.locator('#chart-change').click();
    await page.waitForFunction(
        ([initialX, initialY]) => {
            const canvas = document.querySelector('#layout-chart canvas');
            const { data } = canvas.getContext('2d').getImageData(Math.round(initialX), Math.round(initialY - 15), 1, 1);
            return data[0] > 150 && data[1] < 120 && data[3] > 100;
        },
        [initial[1], initial[2]]
    );
    await report.click();
    const next = (await observed(page)).chart;
    assert.equal(next[0], 22);
    assert.deepEqual(next[5], initial[5], 'dataset changes preserve the active renderer theme');
    assert.ok(next[2] < initial[2] && next[3] > next[2], 'changed data produced a taller plotted bar');
    checks.push('Chart uses actual renderer palette token and Chart.js paints pixels, labeled canvas, data updates and PNG export');

    const chips = page.locator('#layout-chip');
    assert.equal(await chips.getByRole('img', { name: 'Participant icon' }).evaluate((image) => image.complete && image.naturalWidth === 18), true);
    const removeChip = chips.getByRole('button', { name: 'Remove pending label' });
    await removeChip.press('Backspace');
    await waitForObservation(page, 'chip', 'Pending label');
    assert.equal(await chips.getByText('Pending label').isVisible(), true, 'returning false keeps a removable chip');
    await page.locator('#chip-allow').click();
    await removeChip.press('Enter');
    await chips.getByText('Pending label').waitFor({ state: 'hidden' });
    assert.equal(await chips.getByText('Permanent label').isVisible(), true);
    assert.equal(await chips.getByRole('button').count(), 1, 'static chip has no remove control');
    checks.push('Chip image alt text, Backspace fires removable callback and vetoes removal, Enter removes only the removable chip');

    const details = page.getByRole('button', { name: 'Controlled details' });
    const uncontrolled = page.getByRole('button', { name: 'Initially closed details' });
    assert.equal(await details.getAttribute('aria-expanded'), 'true');
    const region = page.locator('#' + (await details.getAttribute('aria-controls')));
    await details.press('Space');
    await waitForObservation(page, 'fieldset', true);
    assert.equal(await details.getAttribute('aria-expanded'), 'false');
    assert.equal(await region.isVisible(), false);
    await details.press('Enter');
    await waitForObservation(page, 'fieldset', false);
    assert.equal(await region.isVisible(), true);
    assert.equal(await uncontrolled.getAttribute('aria-expanded'), 'false');
    await uncontrolled.click();
    assert.equal(await uncontrolled.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.getByText('Uncontrolled contents').isVisible(), true);
    checks.push('Fieldset controlled Space/Enter collapse and expand updates ARIA and content, separate initially collapsed uncontrolled toggle opens on click');

    const team = page.locator('#layout-team');
    const staff = team.getByText('Staff', { exact: true });
    await staff.click();
    await waitForObservation(page, 'team', 'staff');
    assert.equal(await staff.evaluate((element) => Boolean(element.closest('.p-organizationchart-node-content')?.matches('.p-highlight, [data-p-highlight=true]'))), true);
    await team.getByText('Read only node', { exact: true }).click();
    assert.equal((await observed(page)).team, 'staff');
    const treeTrigger = team.locator('.p-node-toggler').first();
    await treeTrigger.press('Enter');
    await staff.waitFor({ state: 'hidden' });
    await treeTrigger.press('Space');
    await staff.waitFor();
    assert.equal(await staff.evaluate((element) => Boolean(element.closest('.p-organizationchart-node-content')?.matches('.p-highlight, [data-p-highlight=true]'))), true);
    checks.push('OrganizationChart custom node, controlled selectable highlight, nonselectable node, Enter and Space collapse/expand preserving selection');

    await page.locator('#overlay-launch').click();
    const panel = page.locator('.p-overlaypanel');
    await panel.waitFor();
    assert.equal(await panel.evaluate((node) => node.parentElement === document.body), true);
    await page.locator('#overlay-action').click();
    await waitForObservation(page, 'overlay', 'click:overlay-launch');
    assert.equal(await panel.isVisible(), true, 'inside click did not dismiss the portaled panel');
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    checks.push('Public OverlayService delivers a native click from the real portaled OverlayPanel with the original trigger, inside click keeps it open, Escape dismisses');

    const splitter = await verifySplitter(page);
    checks.push('Splitter public separator orientation, held ArrowRight and physical drag resize and emit two panel sizes, session state restores after remount');

    const terminal = page.locator('#layout-terminal');
    assert.equal(await terminal.getByText('Connected to fixture').isVisible(), true);
    await terminal.getByText('Connected to fixture').click();
    const command = terminal.getByRole('textbox');
    assert.equal(await command.evaluate((element) => document.activeElement === element), true);
    await command.fill('ping');
    await command.press('Enter');
    await terminal.getByText('Accepted ping').waitFor();
    assert.equal(await command.inputValue(), '');
    await command.fill('status');
    await command.press('Enter');
    const answer = terminal.getByText('Accepted status');
    await answer.waitFor();
    assert.equal(await answer.getAttribute('aria-live'), 'polite');
    await command.press('ArrowUp');
    assert.equal(await command.inputValue(), 'status');
    await command.press('ArrowUp');
    assert.equal(await command.inputValue(), 'ping');
    await page.locator('#terminal-clear').click();
    assert.equal(await terminal.getByText('Accepted ping').count(), 0);
    assert.equal(await terminal.getByText('Accepted status').count(), 0);
    checks.push('Terminal click-to-focus, real Enter emits two commands and renders polite responses, ArrowUp retrieves history, service clear removes transcript');

    assert.deepEqual(errors, []);
    return { mode, scheme, splitter, checks };
}
await runPackedAuraBrowser({ fixture, verify, name: 'layout-combinations' });
