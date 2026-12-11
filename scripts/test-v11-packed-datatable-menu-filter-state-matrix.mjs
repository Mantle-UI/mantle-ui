import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const fixture = `

import {createElement as h,useState,version} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {DataTable} from '@mantle-ui/react/datatable';
import {Column} from '@mantle-ui/react/column';
IMPORT_PRESET
const rows=[{name:'Alpha'},{name:'Beta'},{name:'Gamma'},{name:'Delta'}];
const marker=(name)=>({'data-slot':name});
function App(){
 const [filters,setFilters]=useState({name:{operator:'and',constraints:[{value:null,matchMode:'startsWith'}]}});
 const [events,setEvents]=useState(0);
 const input=(meta)=>h('input',{'aria-label':'Clause '+(meta.index+1),value:meta.value??'',onChange:e=>meta.filterCallback(e.currentTarget.value||null,meta.index)});
 return h('section',{id:'audit','data-react-version':version,style:{padding:12,width:660}},
 h('h2',null,'Advanced column filter'),
 h('output',{'data-events':''},String(events)),
 h(DataTable,{value:rows,filters,onFilter:e=>{setFilters(e.filters);setEvents(v=>v+1);},sortMode:'single',filterDisplay:'menu',filterDelay:0,emptyMessage:'No records'},
  h(Column,{field:'name',header:'Name',filter:true,sortable:true,filterElement:input,
  pt:{filterMenuButton:{...marker('trigger'),'aria-label':'Name filter menu'},filterOverlay:marker('overlay'),filterOperator:marker('operator'),
      filterConstraint:marker('constraint'),filterAddRule:marker('add'),'filterButtonBar':marker('buttons')}})));
}
const style=document.createElement('style');style.textContent=':root, body, #audit button, input[aria-label^="Clause"] {color-scheme:only light} body{margin:0;background:var(--audit-bg);color:var(--audit-fg);font:15px/1.45 system-ui} h2{margin:0 0 8px}';document.head.append(style);
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(App)));
`;
const prefix = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(prefix);
await mkdir(prefix, { recursive: true });
const verify = async (page, url, mode, scheme, theme) => {
    const findings = [],
        checks = [],
        frames = {},
        computed = {},
        observed = {};
    await page.goto(url);
    assert.match(await page.locator('#audit').getAttribute('data-react-version'), /^19\./);
    const sheet = await readFile(join(process.env.MANTLE_TEST_CURRENT_DATA_PALETTES || process.argv[2], 'themes', theme + '.css'), 'utf8');
    const colors = (name) => [...sheet.matchAll(new RegExp('--mantle-' + name + ':\\s*([^;]+);', 'g'))].map((match) => match[1].trim());
    const surfaces = colors('surface-ground'),
        fonts = colors('text-color'),
        idx = theme === 'aura' && scheme === 'dark' ? 1 : 0;
    assert.ok(surfaces[idx] && fonts[idx]);
    await page.evaluate(
        ({ background, text }) => {
            document.documentElement.style.setProperty('--audit-bg', background);
            document.documentElement.style.setProperty('--audit-fg', text);
        },
        { background: surfaces[idx], text: fonts[idx] }
    );
    await page.evaluate(() => document.fonts.ready);
    const screenshot = async (state, element) => {
        const file = [theme, mode, scheme, state].join('-') + '.png',
            image = await element.screenshot({ path: join(prefix, file), scale: 'css', animations: 'disabled' });
        frames[state] = { file, sha256: createHash('sha256').update(image).digest('hex') };
    };
    const skin = async (state, element) => {
        computed[state] = await element.evaluate((e) => {
            const style = getComputedStyle(e),
                box = e.getBoundingClientRect();
            return {
                color: style.color,
                background: style.backgroundColor,
                outline: [style.outlineColor, style.outlineStyle, style.outlineWidth],
                border: style.borderColor,
                shadow: style.boxShadow,
                geometry: [box.width, box.height],
                active: e.getAttribute('aria-selected')
            };
        });
    };
    const caseRun = async (name, fn) => {
        try {
            await fn();
            checks.push(name);
        } catch (e) {
            findings.push({ name, error: String(e).split('\n').slice(0, 7).join('\n') });
        }
    };

    const root = page.locator('#audit'),
        trigger = root.getByRole('button', { name: 'Name filter menu' }),
        overlay = page.locator('[data-slot=overlay]');
    const rows = () => root.locator('tbody td').allTextContents();
    const styleReady = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const filterCellsMatch = (expected) => page.waitForFunction((wanted) => {
        const rendered = [...document.querySelectorAll('#audit tbody td')].map((cell) => cell.textContent);

        return JSON.stringify(rendered) === JSON.stringify(wanted);
    }, expected);
    const waitForCommittedRows = async (expected) => {
        await filterCellsMatch(expected);
        await styleReady();
        await filterCellsMatch(expected);
    };
    const operator = () => overlay.locator('[data-slot=operator]');
    // The historical native select is not the focus owner of the actual dropdown.
    const selector = () => mode === 'v10-static' ? operator().locator('input[tabindex="0"]') : operator().getByRole('combobox');
    const clauses = () => overlay.getByRole('textbox', { name: /^Clause / });
    const filterEvents = async () => Number(await root.locator('output[data-events]').textContent());
    const add = () => overlay.locator('[data-slot=add]').getByRole('button');
    await caseRun('advanced filter portal, two draft constraints, operator and applied result', async () => {
        await trigger.press('Enter');
        await overlay.waitFor();
        await styleReady();
        await skin('advanced-open', overlay);
        await screenshot('advanced-open', overlay);
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        assert.equal(await trigger.getAttribute('aria-controls'), await overlay.getAttribute('id'));
        const initialEvents = await filterEvents();
        const first = clauses().first();
        await first.fill('A');
        assert.deepEqual(await rows(), ['Alpha', 'Beta', 'Gamma', 'Delta']);
        await add().click();
        assert.equal(await clauses().count(), 2);
        await clauses().nth(1).fill('G');
        await selector().press('ArrowDown');
        const any = page.getByRole('option', { name: 'Match Any', exact: true });
        await any.waitFor();
        await screenshot('advanced-operator-popup', page.getByRole('listbox'));
        await any.click();
        await styleReady();
        assert.deepEqual(await rows(), ['Alpha', 'Beta', 'Gamma', 'Delta']);
        assert.equal(await filterEvents(), initialEvents, 'changing draft filters must not apply them');
        await screenshot('advanced-two-draft-rules', overlay);
        await overlay.getByRole('button', { name: 'Apply', exact: true }).click();
        await overlay.waitFor({ state: 'hidden' });
        await waitForCommittedRows(['Alpha', 'Gamma']);
        assert.equal(await filterEvents(), initialEvents + 1);
        await skin('advanced-filter-applied', trigger);
        await screenshot('advanced-applied', root);
    });
    await caseRun('clear menu filter resets, and reopening Escape leaves committed rows intact', async () => {
        await page.goto(url);
        await page.evaluate(
            ({ background, text }) => {
                document.documentElement.style.setProperty('--audit-bg', background);
                document.documentElement.style.setProperty('--audit-fg', text);
            },
            { background: surfaces[idx], text: fonts[idx] }
        );
        await page.evaluate(() => document.fonts.ready);
        await trigger.click();
        await overlay.waitFor();
        await clauses().first().fill('A');
        await overlay.getByRole('button', { name: 'Apply', exact: true }).click();
        await overlay.waitFor({ state: 'hidden' });
        await waitForCommittedRows(['Alpha']);
        await trigger.click();
        await overlay.waitFor();
        await overlay.getByRole('button', { name: 'Clear', exact: true }).click();
        await overlay.waitFor({ state: 'hidden' });
        await waitForCommittedRows(['Alpha', 'Beta', 'Gamma', 'Delta']);
        await trigger.press('Enter');
        await overlay.waitFor();
        const first = clauses().first();
        await first.fill('X');
        await first.press('Escape');
        await overlay.waitFor({ state: 'hidden' });
        await waitForCommittedRows(['Alpha', 'Beta', 'Gamma', 'Delta']);
        assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
        await screenshot('advanced-escape', root);
    });
    return { checks, findings, frames, computed, observed };
};
const results = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'datatable-menu-filter-state-matrix',
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    v10CssPath: 'resources/themes/{theme}/theme.css',
    pageOptions: { viewport: { width: 1040, height: 940 } }
});
if (process.env.MANTLE_TEST_V10_STATIC !== '1') {
    const pairs = results
        .filter((item) => item.mode === 'static')
        .flatMap((base) => {
            const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
            return Object.entries(base.frames).map(([state, frame]) => ({ state, static: frame.file, runtime: peer.frames[state]?.file, identical: frame.sha256 === peer.frames[state]?.sha256 }));
        });
    const behavioral = results.flatMap(({ theme, mode, scheme, findings }) => findings.map((item) => ({ theme, mode, scheme, ...item })));
    const computedDiffs = results
        .filter((base) => base.mode === 'static')
        .flatMap((base) => {
            const peer = results.find((item) => item.theme === base.theme && item.scheme === base.scheme && item.mode === 'runtime');
            return Object.entries(base.computed)
                .filter(([state, paint]) => JSON.stringify(paint) !== JSON.stringify(peer.computed[state]))
                .map(([state, left]) => ({ theme: base.theme, scheme: base.scheme, state, left, right: peer.computed[state] }));
        });
    if (process.env.MANTLE_TEST_OUTPUT) {
        await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify({ contexts: results.length, pairs, behavioral, computedDiffs }, null, 2));
    }
    process.exitCode = behavioral.length || computedDiffs.length ? 1 : 0;
}
