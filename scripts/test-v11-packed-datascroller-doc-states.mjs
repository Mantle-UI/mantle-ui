/* Additional DataScroller docs states: custom templates/footer, non-lazy state, and styling. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = [
    "import { createElement as h, useRef, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Button } from '@mantle-ui/react/button';",
    "import { DataScroller } from '@mantle-ui/react/datascroller';",
    'IMPORT_PRESET',
    'const theme = PRESET, mock = null;',
    'const colors = window.auditPalette;',
    "document.body.style.cssText = 'background:'+colors.canvas+';color:'+colors.ink+';color-scheme:'+colors.scheme+';margin:0';",
    "const stock = Array.from({length: 7}, (_, index) => ({name:'Product '+(index+1), disabled:index===1}));",
    "const more = Array.from({length: 5}, (_, index) => ({name:'Replacement '+(index+1), disabled:false}));",
    "const catalog = Array.from({length: 10}, (_, index) => 'Station '+(index+1));",
    "const command = (label, action) => h('button', { type:'button', onClick:action }, label);",
    "const label = (name) => h('span', {style:{display:'inline-block', minWidth:'9rem'}}, name);",
    "const pt = {root:{'data-audit-root':'yes'},header:{id:'manual-title'},content:{id:'manual-content'},list:{'aria-label':'Product results'},item:{'data-audit-row':'product'},emptyMessage:{'data-audit-empty':'yes'},footer:{'data-audit-footer':'yes'}};",
    "const tokenOverride = {root:{borderColor:'#b74d71'},list:{gap:'11px'},item:{color:'#37724b',paddingY:'4px'},emptyMessage:{color:'#473a8b',paddingY:'6px'}};",
    "const cssOverride = '#manual{--mantle-datascroller-root-border-color:#b74d71;--mantle-datascroller-list-gap:11px;--mantle-datascroller-item-color:#37724b;--mantle-datascroller-item-padding-y:4px;--mantle-datascroller-empty-message-color:#473a8b;--mantle-datascroller-empty-message-padding-y:6px}';",
    'function App() {',
    ' const ref=useRef(null); const [value,setValue]=useState(stock); const [rows,setRows]=useState(3);',
    " const [action,setAction]=useState('None'); const [observe,setObserve]=useState(''); const [basic,setBasic]=useState(false);",
    ' const [authored,setAuthored]=useState(false);',
    " const row = item => h('div', {style:{display:'flex', alignItems:'center',height:'73px',justifyContent:'space-between',gap:'8px'}},",
    "  label(item.name),h(Button,{label:'Add '+item.name,disabled:item.disabled,onClick:()=>setAction(item.name)}));",
    " const footer = h(Button,{label:'Load products',onClick:()=>ref.current.load()});",
    " const styled = {borderRadius:'3px'};",
    " const manual = h(DataScroller,{id:'manual',role:'region','aria-labelledby':'manual-title','data-screen':'docs-loader',className:'manual-host',style:styled,",
    "  ref,value,rows,inline:true,scrollHeight:'192px',loader:true,header:h('strong',null,'Product list'),footer,itemTemplate:row,",
    "  emptyMessage:props=>h('span',{role:'status'},'Available: '+props.value.length),pt,",
    '  ...(theme&&authored?{dt:tokenOverride}:{} )});',
    " return h(MantleProvider,{value:{theme,cssTransition:false}},h('main',{style:{margin:'0 auto',maxWidth:'720px',padding:'12px 30px'}},",
    "  !theme&&authored?h('style',null,cssOverride):null,",
    "  h('div',{style:{display:'flex',gap:'8px',marginBottom:'10px',flexWrap:'wrap'}},",
    "    command('Read public ref',()=>setObserve(String(ref.current.getElement()===document.querySelector('#manual')))),",
    "    command('Clear products',()=>setValue([])),command('New source and size',()=>{setRows(2);setValue(more);}),",
    "    command('Apply authored theme',()=>setAuthored(true)),command('Display Basic docs example',()=>{window.scrollTo(0,0);setBasic(true);})",
    "  ),h('p',null,'Last cart action: ',h('output',{id:'last-action'},action),' / ref: ',h('output',{id:'last-ref'},observe)),manual,",
    "  h(DataScroller,{id:'unstyled',unstyled:true,rows:2,value:['Raw first','Raw second'],pt:{root:{'aria-label':'Unstyled results'},list:{'aria-label':'Plain data'},item:{'data-unstyled':'row'}}}),",
    "  h(DataScroller,{id:'empty-default',value:[],rows:3,pt:{emptyMessage:{'data-default-empty':'yes'}}}),",
    "  h(DataScroller,{id:'docs-claim',rows:1,value:['Legacy claim'],listProps:{'aria-label':'Documented listProps label'}}),",
    "  basic?h(DataScroller,{id:'basic',rows:2,buffer:0.85,value:catalog,header:'Stations',itemTemplate:name=>h('div',{style:{height:'190px'}},name),",
    "    pt:{list:{'aria-label':'Basic document-scrolled results'},item:{'data-basic':'row'}}}):null,",
    "   h('div',{id:'travel',style:{height:'420px'},'aria-hidden':'true'})",
    ' ));',
    '}',
    "createRoot(document.querySelector('#app')).render(h(App));"
].join('\n');

const awaitFrames = (page) =>
    page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });

const screenshotRoot = process.env.MANTLE_TEST_SCREENSHOTS;
if (screenshotRoot) {
    await mkdir(screenshotRoot, { recursive: true });
}

const rows = await runPackedAuraBrowser({
    fixture,
    useInstalledPackage: process.env.MANTLE_TEST_V10_STATIC !== '1',
    name: 'datascroller-doc-states',
    v10CssPath: process.env.MANTLE_TEST_V10_CSS_PATH,
    pageOptions: { viewport: { width: 980, height: 810 } },
    async verify(page, url, mode, scheme, theme) {
        const dark = theme === 'aura' ? scheme === 'dark' : /dark|^(arya|luna|vela)-/.test(theme);
        await page.addInitScript(
            (colors) => {
                window.auditPalette = colors;
            },
            { canvas: dark ? '#191c24' : '#f6f8fb', ink: dark ? '#f0f3f8' : '#222c39', scheme: dark ? 'dark' : 'light' }
        );
        const errors = [];
        const warnings = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        page.on('console', (message) => {
            if (message.type() === 'warning' || message.type() === 'error') {
                warnings.push(message.text());
            }
        });
        await page.goto(url);
        const manual = page.locator('#manual');
        const list = manual.getByRole('list', { name: 'Product results' });
        const load = manual.getByRole('button', { name: 'Load products' });
        const maxWait = { timeout: 7000 };
        const shots = {};
        const states = {};
        const checks = [];

        const capture = async (label, selector = '#manual') => {
            await page.mouse.move(960, 805);
            await awaitFrames(page);
            const el = page.locator(selector);
            const view = await el.evaluate((root) => {
                const selectors = [':scope', 'header', 'strong', '.p-datascroller-header', '.p-datascroller-content', 'ul', 'ul > li', 'ul > li > div', '.p-datascroller-footer', '[role=status]'];
                return Object.fromEntries(
                    selectors.map((selector) => {
                        const n = selector === ':scope' ? root : root.querySelector(selector);
                        if (!n) {
                            return [selector, null];
                        }
                        const s = getComputedStyle(n),
                            b = n.getBoundingClientRect();
                        return [
                            selector,
                            {
                                paint: [s.backgroundColor, s.color, s.border, s.padding, s.gap, s.overflow, s.fontFamily, s.fontSize, s.listStyleType, s.maxHeight],
                                size: [b.width, b.height],
                                relative: [b.left - root.getBoundingClientRect().left, b.top - root.getBoundingClientRect().top]
                            }
                        ];
                    })
                );
            });
            const path = screenshotRoot ? join(screenshotRoot, [theme, scheme, mode, label].join('-') + '.png') : undefined;
            const image = await el.screenshot({ path, animations: 'disabled' });
            shots[label] = { file: path, sha256: createHash('sha256').update(image).digest('hex') };
            states[label] = view;
        };
        const items = () =>
            list
                .getByRole('listitem')
                .locator('span')
                .evaluateAll((nodes) => nodes.filter((n) => /^Product |^Replacement /.test(n.textContent)).map((n) => n.textContent));
        const countUntil = async (selector, n) => page.waitForFunction(({ selector, n }) => document.querySelectorAll(selector).length === n, { selector, n }, maxWait);

        await countUntil('#manual [data-audit-row]', 3);
        assert.equal(await manual.getAttribute('data-screen'), 'docs-loader');
        assert.equal(await manual.getAttribute('data-audit-root'), 'yes');
        assert.equal(await page.locator('#manual-title').textContent(), 'Product list');
        assert.equal(await manual.locator('[data-audit-footer]').count(), 1);
        assert.equal(await list.evaluate((el) => el.tagName), 'UL');
        assert.equal(
            await list
                .getByRole('listitem')
                .first()
                .evaluate((el) => el.tagName),
            'LI'
        );
        await page.getByRole('button', { name: 'Read public ref' }).click();
        assert.equal(await page.locator('#last-ref').textContent(), 'true');
        await page.locator('#manual-content').hover();
        await page.mouse.wheel(0, 170);
        await page.waitForFunction(() => document.querySelector('#manual-content').scrollTop > 0);
        assert.deepEqual(await items(), ['Product 1', 'Product 2', 'Product 3']);
        assert.equal(await page.locator('#manual-content').evaluate((el) => getComputedStyle(el).maxHeight), '192px');
        await page.locator('#manual-content').evaluate((el) => {
            el.scrollTop = 0;
        });
        await capture('initial-manual');
        checks.push('Semantic UL/LI, region label, all named slots, HTML props, getElement, actual inline scroll without auto-loading while loader is supplied');

        assert.equal(await manual.getByRole('button', { name: 'Add Product 2' }).isDisabled(), true);
        await manual.getByRole('button', { name: 'Add Product 1' }).focus();
        await page.keyboard.press('Tab');
        assert.ok(await manual.getByRole('button', { name: 'Add Product 3' }).evaluate((el) => document.activeElement === el));
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('#last-action').textContent(), 'Product 3');
        assert.equal((await items()).length, 3);
        await capture('row-template-keyboard');
        checks.push('Interactive/disabled row content remains keyboard-operable, tab skips disabled, no accidental batch request');

        await load.focus();
        await page.keyboard.press('Space');
        await countUntil('#manual [data-audit-row]', 6);
        await capture('manual-intermediate');
        await load.click();
        await countUntil('#manual [data-audit-row]', 7);
        await load.click();
        assert.deepEqual(
            await items(),
            Array.from({ length: 7 }, (_, i) => 'Product ' + (i + 1))
        );
        assert.equal(await load.isEnabled(), true, 'Footer button is app-owned, not disabled by DataScroller at the boundary');
        await capture('manual-last-page');
        checks.push('Documented app footer + ref load by Space/click, partial final batch and no duplicates after exhaustion');

        await page.getByRole('button', { name: 'Clear products' }).click();
        await manual.getByRole('status').waitFor();
        assert.equal(await manual.getByRole('status').textContent(), 'Available: 0');
        assert.equal(await manual.locator('[data-audit-empty]').evaluate((el) => el.tagName), 'LI');
        assert.equal(await manual.locator('[data-audit-row]').count(), 0);
        const defaultEmpty = await page.locator('#empty-default [data-default-empty]').textContent();
        assert.equal(defaultEmpty, 'No available options');
        await capture('empty-template');
        checks.push('Empty renderer receives data props and returns an accessible child; localized default empty remains semantic');

        await page.getByRole('button', { name: 'New source and size' }).click();
        await countUntil('#manual [data-audit-row]', 2);
        assert.deepEqual(await items(), ['Replacement 1', 'Replacement 2']);
        await load.press('Enter');
        await countUntil('#manual [data-audit-row]', 4);
        assert.deepEqual(
            await items(),
            Array.from({ length: 4 }, (_, i) => 'Replacement ' + (i + 1))
        );
        await capture('new-source-and-page-size');
        checks.push('Non-lazy replacement restarts at first row; next load respects changed row count and appends exactly');

        const raw = page.locator('#unstyled');
        assert.deepEqual(await raw.getByRole('listitem').allTextContents(), ['Raw first', 'Raw second']);
        assert.equal(await raw.evaluate((el) => el.classList.contains('p-datascroller')), false);
        assert.equal(await raw.locator('[data-unstyled=row]').count(), 2);
        await capture('unstyled', '#unstyled');
        checks.push('Unstyled default text values, native list and PT remain without styling classes');

        const findings = { defaultEmpty, dataScrollerInlineStyle: await manual.evaluate((el) => el.style.borderRadius), docsListPropsLabel: await page.locator('#docs-claim ul').getAttribute('aria-label') };
        if (mode !== 'v10-static') {
            const getGaps = () =>
                manual.evaluate((el) => {
                    const ul = el.querySelector('ul');
                    const li = ul.querySelector('li');
                    const style = getComputedStyle(el);
                    const list = getComputedStyle(ul);
                    const row = getComputedStyle(li);
                    return { border: style.borderTopColor, gap: list.gap, ink: row.color, padding: row.paddingTop, flag: li.getAttribute('data-pc-section') };
                });
            const stockPaint = await getGaps();
            await page.getByRole('button', { name: 'Apply authored theme' }).click();
            const author = await getGaps();
            assert.deepEqual(author, { border: 'rgb(183, 77, 113)', gap: '11px', ink: 'rgb(55, 114, 75)', padding: '4px', flag: 'item' });
            assert.notDeepEqual(author, stockPaint);
            assert.equal((await page.locator('#empty-default').evaluate((el) => getComputedStyle(el).borderTopColor)) === author.border, false);
            await capture('authored-css-or-dt');
            await page.getByRole('button', { name: 'Clear products' }).click();
            const emptyCell = manual.locator('[data-audit-empty]');
            await emptyCell.waitFor();
            const emptyStyled = await emptyCell.evaluate((el) => {
                const s = getComputedStyle(el);

                return { ink: s.color, padding: s.paddingTop, flag: el.getAttribute('data-pc-section') };
            });
            assert.deepEqual(emptyStyled, { ink: 'rgb(71, 58, 139)', padding: '6px', flag: 'emptymessage' });
            await capture('authored-empty');
            checks.push('Real CSS variables/DT alter frame, row text and spacing on one scoped instance only');
        }

        await page.getByRole('button', { name: 'Display Basic docs example' }).click();
        const basics = page.locator('#basic').getByRole('list', { name: 'Basic document-scrolled results' });
        await countUntil('#basic [data-basic]', 2);
        const type = await page.locator('#basic .p-datascroller-content').evaluate((el) => getComputedStyle(el).overflowY);
        assert.equal(type, 'visible');
        await page.mouse.move(961, 805);
        for (let i = 0; i < 8; i++) {
            if ((await basics.getByRole('listitem').count()) >= 10) {
                break;
            }
            await page.mouse.wheel(0, 2300);
            await page.waitForTimeout(60);
        }
        await countUntil('#basic [data-basic]', 10);
        assert.deepEqual(
            await basics.getByRole('listitem').allTextContents(),
            Array.from({ length: 10 }, (_, i) => 'Station ' + (i + 1))
        );
        assert.ok(await page.evaluate(() => window.scrollY > 0));
        await capture('basic-document-scroll', '#basic');
        checks.push('Basic non-lazy page scroll loads the ordered document-scrolled list through the end without duplicates');

        assert.deepEqual(errors, []);
        return { checks, states, shots, findings, warnings, errors };
    }
});
const groups = new Map();
for (const row of rows) {
    if (row.mode === 'v10-static') {
        continue;
    }
    const key = [row.theme, row.scheme].join('/');
    const group = groups.get(key) || {};
    group[row.mode] = row;
    groups.set(key, group);
}
const compare = [];
for (const [key, pair] of groups) {
    assert.ok(pair.static && pair.runtime, key);
    assert.deepEqual(pair.runtime.states, pair.static.states, key + ' paint and dimensions');
    for (const [phase, shot] of Object.entries(pair.static.shots)) {
        compare.push({ key, phase, equal: pair.runtime.shots[phase].sha256 === shot.sha256, static: shot.file, runtime: pair.runtime.shots[phase].file });
    }
}
if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify({ contexts: rows.length, checks: rows.reduce((n, r) => n + r.checks.length, 0), comparisons: compare, rows }, null, 2));
}
