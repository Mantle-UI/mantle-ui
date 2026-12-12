/* #186: TreeTable accessibility attributes must agree with the actual table layout. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

// Resolve axe-core from the test tooling project; it is not shipped with Mantle. Set MANTLE_TEST_AXE_FROM if needed.
const requireAxe = createRequire(path.resolve(process.env.MANTLE_TEST_AXE_FROM || process.cwd(), 'package.json'));
const axe = requireAxe('axe-core');

const layouts = ['regular', 'scroll', 'frozen'];
const modes = ['none', 'single', 'multiple', 'checkbox'];
const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { TreeTable } from '@mantle-ui/react/treetable';",
    "import { Column } from '@mantle-ui/react/column';",
    'IMPORT_PRESET',
    "const tree=[{key:'parent',data:{name:'Projects',value:'Parent value'},children:[",
    " {key:'one',data:{name:'First leaf',value:'First value'}},",
    " {key:'two',data:{name:'Second leaf',value:'Second value'}}]},",
    " {key:'off',selectable:false,data:{name:'Unavailable',value:'Unavailable value'}}];",
    'function Fixture({layout,mode}){',
    ' const [expanded,setExpanded]=useState({parent:true});',
    " const [selection,setSelection]=useState(mode==='checkbox'?{parent:{partialChecked:true},one:{checked:true}}:null);",
    " const id=layout+'-'+mode;",
    " return h('section',{id:id+'-fixture',style:{width:550,margin:'12px 0'}},",
    "  h(TreeTable,{id,value:tree,'aria-label':'Projects '+layout+' '+mode,expandedKeys:expanded,onToggle:e=>setExpanded(e.value),",
    "    selectionMode:mode==='none'?null:mode,selectionKeys:selection,onSelectionChange:e=>setSelection(e.value),metaKeySelection:false,",
    "    scrollable:layout!=='regular',frozenWidth:layout==='frozen'?'190px':undefined,scrollHeight:'180px'},",
    "   h(Column,{field:'name',header:'Name',footer:'Names',expander:true,frozen:layout==='frozen',style:{width:'190px'}}),",
    "   h(Column,{field:'value',header:'Value',footer:'Values',style:{width:'400px'}})),",
    "  h('output',null,JSON.stringify(selection)));",
    '}',
    "createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},",
    " h('main',null,h('h1',null,'TreeTable accessibility'),",
    "  ...['regular','scroll','frozen'].flatMap(layout=>['none','single','multiple','checkbox'].map(mode=>h(Fixture,{key:layout+'-'+mode,layout,mode}))))));"
].join('\n');

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const results = [];
    for (const layout of layouts) {
        for (const selectionMode of modes) {
            const id = layout + '-' + selectionMode;
            const root = page.locator('#' + id);
            await root.waitFor();
            const parent = root.getByRole('row').filter({ hasText: 'Projects' });
            const child = root.getByRole('row').filter({ hasText: 'First leaf' });
            const last = root.getByRole('row').filter({ has: page.getByText('Unavailable', { exact: true }) });
            assert.equal(await root.locator('tbody tr[aria-checked]').count(), 0, id + ' native rows cannot expose checked state');
            assert.notEqual(await root.getAttribute('role'), 'table');
            await parent.waitFor();
            await child.waitFor();
            if (layout === 'regular') {
                const grid = root.getByRole('treegrid', { name: 'Projects ' + layout + ' ' + selectionMode });
                assert.equal(await grid.count(), 1);
                assert.equal(await grid.evaluate((element) => element.tagName), 'TABLE');
                assert.equal(await grid.getAttribute('aria-multiselectable'), selectionMode === 'multiple' ? 'true' : null);
                assert.equal(await parent.getAttribute('aria-expanded'), 'true');
                assert.equal(await parent.getAttribute('aria-level'), '1');
                assert.equal(await child.getAttribute('aria-level'), '2');
                assert.equal(await child.getAttribute('aria-posinset'), '1');
                assert.equal(await child.getAttribute('aria-setsize'), '2');
                assert.equal(await child.getAttribute('aria-expanded'), null);
                assert.equal(await child.getByRole('gridcell').count(), 2);
            } else {
                assert.equal(await root.getByRole('treegrid').count(), 0, 'Split panes are separate native tables.');
                assert.equal(await root.getAttribute('role'), 'group');
                assert.equal(await root.locator('table').count(), layout === 'frozen' ? 6 : 3);
                assert.equal(await parent.getAttribute('aria-expanded'), null);
                assert.equal(await child.getAttribute('aria-level'), null);
                assert.ok(await child.getByRole('cell').count());
            }

            assert.equal(await parent.getByRole('button', { name: /collapse/i }).getAttribute('aria-expanded'), 'true');
            assert.equal(await last.getAttribute('aria-selected'), null);
            if (selectionMode === 'none' || selectionMode === 'checkbox') {
                assert.equal(await child.getAttribute('aria-selected'), null);
            } else {
                assert.equal(await child.getAttribute('aria-selected'), 'false');
            }
            if (selectionMode === 'checkbox') {
                const master = parent.getByRole('checkbox', { name: 'Select Projects' });
                const first = child.getByRole('checkbox', { name: 'Select First leaf' });
                assert.equal(await master.evaluate((element) => element.indeterminate), true);
                assert.equal(await first.isChecked(), true);
                assert.equal(await last.getByRole('checkbox').count(), 0);
                await master.click();
                assert.equal(await master.evaluate((element) => element.indeterminate), false);
                assert.equal(await master.isChecked(), true);
                await first.click();
                assert.equal(await master.evaluate((element) => element.indeterminate), true);
                assert.equal(await first.isChecked(), false);
            } else if (selectionMode === 'single' || selectionMode === 'multiple') {
                await child.press('Enter');
                assert.equal(await child.getAttribute('aria-selected'), 'true');
            }
            await parent.press('ArrowLeft');
            await child.waitFor({ state: 'hidden' });
            const expand = parent.getByRole('button', { name: /expand/i });
            assert.equal(await expand.getAttribute('aria-expanded'), 'false');
            await parent.press('ArrowRight');
            await child.waitFor();
            if (layout === 'frozen') {
                const movingParent = root.getByRole('row').filter({ has: page.getByText('Parent value', { exact: true }) });
                const movingChild = root.getByRole('row').filter({ has: page.getByText('First value', { exact: true }) });
                await movingParent.press('ArrowLeft');
                await child.waitFor({ state: 'hidden' });
                await movingChild.waitFor({ state: 'hidden' });
                await movingParent.press('ArrowRight');
                await child.waitFor();
                await movingChild.waitFor();
            }
            await parent.press('End');
            assert.ok(await last.evaluate((element) => element === document.activeElement));
            await last.press('Home');
            assert.ok(await parent.evaluate((element) => element === document.activeElement));
            results.push(id);
        }
    }

    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => {
        const { violations } = await window.axe.run('#app', {
            runOnly: { type: 'rule', values: ['aria-allowed-attr', 'aria-valid-attr-value', 'aria-required-children', 'aria-required-parent', 'aria-prohibited-attr', 'label'] },
            rules: { region: { enabled: false } }
        });
        return violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    });
    assert.deepEqual(violations, []);
    assert.deepEqual(errors, []);
    return { mode, scheme, axe: axe.version, layouts: results, violations };
}

await runPackedAuraBrowser({ fixture, verify, name: 'treetable-accessibility' });
