import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const out = process.env.MANTLE_TEST_SCREENSHOTS;
await mkdir(out, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Paginator} from '@mantle-ui/react/paginator';
IMPORT_PRESET
const layout='FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport JumpToPageInput RowsPerPageDropdown';
const common={totalRecords:86,pageLinkSize:5,rowsPerPageOptions:[5,10,20],template:layout,currentPageReportTemplate:'{currentPage} / {totalPages} | {first}-{last} / {totalRecords}'};
window.events=[];
function Scene(){
    const [page,setPage]=useState({first:20,rows:10});
    const onPageChange=e=>{window.events.push(e);setPage(e)};
    const navigate=(id, first)=>h('button',{id,type:'button',onClick:()=>setPage({first,rows:10})},id);
    const attrs=/runtime/.test(location.hash)?{dt:{root:{background:'rgb(11, 55, 87)'}}}:{style:{'--mantle-paginator-root-background':'rgb(11, 55, 87)'}};
    return h('main',{id:'fixture'}, h('style',null,'body{margin:0}#fixture{padding:16px;font-family:var(--shot-font);color:var(--shot-fg);background:var(--shot-bg)} section{padding:12px} #keys{position:absolute;left:2px;top:2px;max-width:1px;height:1px;opacity:0;}'),
       h('div',{id:'controls'},navigate('middle',20),navigate('start',0),navigate('end',80)),
       h('section',{id:'primary'},h('button',{id:'keys',type:'button'},'keyboard test start'),h(Paginator,{...common,...page,onPageChange})),
       h('section',{id:'rtl',dir:'rtl'},h(Paginator,{...common,...page,onPageChange})),
       h('section',{id:'empty'},h(Paginator,{...common,first:0,rows:10,totalRecords:0,onPageChange})),
       h('section',{id:'hidden'},h(Paginator,{...common,first:0,rows:10,totalRecords:1,alwaysShow:false,onPageChange})),
       h('section',{id:'local'},h(Paginator,{...common,...page,onPageChange,...attrs})),
       h('output',{id:'state','data-first':page.first,'data-rows':page.rows},JSON.stringify(page)));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;

const names = { first: '.p-paginator-first', previous: '.p-paginator-prev', next: '.p-paginator-next', last: '.p-paginator-last', current: '.p-paginator-page[aria-current="true"]', other: '.p-paginator-page[aria-label="Page 4"]' };
const report = await runPackedAuraBrowser({
    name: 'paginator-states-local',
    fixture,
    useInstalledPackage: true,
    pageOptions: { viewport: { width: 950, height: 890 } },
    verify: async (page, url, mode, scheme, theme) => {
        const errors = [],
            failures = [],
            photos = {},
            measurements = {};
        let assertions = 0;
        page.on('pageerror', (e) => errors.push(e.message));
        const check = (name, value) => {
            assertions++;
            if (!value) failures.push(name);
        };
        const doCase = async (name, fn) => {
            try {
                await fn();
            } catch (e) {
                failures.push(name + ': ' + e.message);
            }
        };
        await page.goto(url + '#' + mode);
        const root = page.locator('#primary .p-paginator'),
            rtl = page.locator('#rtl .p-paginator');
        const empty = page.locator('#empty .p-paginator'),
            local = page.locator('#local .p-paginator');
        const dropdown = root.getByRole('combobox'),
            jump = root.getByRole('spinbutton');
        const actual = (which) => root.locator(names[which]);
        await root.waitFor();
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#primary .p-paginator')).getPropertyValue('--mantle-primary-color').trim());
        await page.evaluate(async () => {
            const src = getComputedStyle(document.querySelector('#primary .p-paginator'));
            const host = document.querySelector('#fixture');
            for (const [key, token] of Object.entries({ bg: 'surface-ground', fg: 'text-color', font: 'typography-font-family' })) host.style.setProperty('--shot-' + key, src.getPropertyValue('--mantle-' + token).trim());
            document.documentElement.style.backgroundColor = 'rgb(130, 130, 130)';
            await document.fonts.ready;
        });
        const rec = async (key, crop = root) => {
            const file = join(out, [theme, mode, scheme, key].join('--') + '.png');
            const buffer = await crop.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
            photos[key] = { file, sha: createHash('sha256').update(buffer).digest('hex') };
        };
        const capture = async (key, locator) => {
            measurements[key] = await locator.evaluate((el) => {
                const s = getComputedStyle(el),
                    r = el.getBoundingClientRect();
                return [s.color, s.backgroundColor, s.borderColor, s.boxShadow, s.outlineColor, s.outlineStyle, s.outlineWidth, s.borderRadius, s.opacity, s.fontFamily, r.width, r.height];
            });
        };
        const neutral = async () => {
            await page.mouse.move(930, 10);
            await page.evaluate(() => document.activeElement?.blur());
        };
        const waitState = async (f, r = 10) => page.locator('#state[data-first="' + f + '"][data-rows="' + r + '"]').waitFor();
        await waitState(20);
        await rec('center');
        await doCase('overrides', async () => {
            check('local background override', (await local.evaluate((el) => getComputedStyle(el).backgroundColor)) === 'rgb(11, 55, 87)');
            check('stock paginator isolated', (await root.evaluate((el) => getComputedStyle(el).backgroundColor)) !== 'rgb(11, 55, 87)');
            await rec('local', local);
        });
        for (const key of Object.keys(names)) {
            await doCase(key, async () => {
                await neutral();
                const target = actual(key);
                await capture(key + '-rest', target);
                await target.hover();
                await capture(key + '-hover', target);
                await rec(key + '-hover', target);
                const count = await page.evaluate(() => window.events.length);
                await page.mouse.down();
                try {
                    check(key + ' physical pressed state', await target.evaluate((el) => el.matches(':active')));
                    check(key + ' does not activate before release', (await page.evaluate(() => window.events.length)) === count);
                    await capture(key + '-pressed', target);
                    await rec(key + '-pressed', target);
                } finally {
                    await page.mouse.move(930, 10);
                    await page.mouse.up();
                }
            });
        }
        await doCase('keyboard states', async () => {
            await neutral();
            await page.locator('#keys').focus();
            const order = [actual('first'), actual('previous'), ...(await root.locator('.p-paginator-page').all()), actual('next'), actual('last'), jump, dropdown];
            for (const [index, item] of order.entries()) {
                await page.keyboard.press('Tab');
                check('native focus order ' + index, await item.evaluate((el) => el === document.activeElement || el.contains(document.activeElement)));
                await capture('keyboard-' + index, item);
                // Keep the outside edge of the focused control in frame.
                await rec('keyboard-' + index);
            }
            await page.keyboard.press('Space');
            const panel = page.getByRole('listbox');
            await panel.waitFor();
            check('rows menu has selected row count', (await panel.getByRole('option', { name: '10', exact: true }).getAttribute('aria-selected')) === 'true');
            await rec('rows-menu', panel);
            await panel.getByRole('option', { name: '20', exact: true }).click();
            await waitState(0, 20);
            const event = await page.evaluate(() => window.events.at(-1));
            check('rows event contract', event.rows === 20 && event.totalPages === 5 && event.first === 0 && event.page === 0);
        });
        await doCase('boundaries and navigation', async () => {
            await neutral();
            await page.locator('#start').click();
            await waitState(0);
            check('first+prev disabled', (await actual('first').isDisabled()) && (await actual('previous').isDisabled()));
            check('next+last enabled', (await actual('next').isEnabled()) && (await actual('last').isEnabled()));
            await capture('disabled-first', actual('first'));
            await rec('first-boundary');
            await actual('next').press('Enter');
            await waitState(10);
            await actual('previous').press('Space');
            await waitState(0);
            await actual('last').click();
            await waitState(80);
            await neutral();
            check('next+last disabled', (await actual('next').isDisabled()) && (await actual('last').isDisabled()));
            await capture('disabled-last', actual('last'));
            await rec('last-boundary');
            await actual('first').click();
            await waitState(0);
            await root.getByRole('button', { name: 'Page 3' }).click();
            await waitState(20);
            check('page3 report', (await root.locator('.p-paginator-current').innerText()).includes('3 / 9'));
            await jump.press('Control+A');
            await jump.press('4');
            await jump.press('Tab');
            await waitState(30);
            check('current-page ARIA', (await actual('current').getAttribute('aria-label')) === 'Page 4');
            check('empty disables all navigation', (await empty.locator('button:disabled').count()) === 4 && (await empty.getByRole('spinbutton').isDisabled()));
            check('one page hidden when alwaysShow=false', (await page.locator('#hidden .p-paginator').count()) === 0);
            await rec('empty', empty);
        });
        await doCase('rtl and terminal render', async () => {
            await page.locator('#middle').click();
            await neutral();
            check(
                'RTL arrow flip',
                (await rtl
                    .locator('[data-p-paginator-directional-icon]')
                    .first()
                    .evaluate((el) => getComputedStyle(el).transform)) === 'matrix(-1, 0, 0, 1, 0, 0)'
            );
            await rec('rtl', rtl);
        });
        check('no page errors', errors.length === 0);
        return { failures, errors, assertions, measurements, photos };
    }
});
const pairs = [];
const deltas = [];
for (const group of Map.groupBy(report, (r) => r.theme + '|' + r.scheme).values()) {
    const [a, b] = group,
        label = a.theme + '|' + a.scheme;
    assert.equal(group.length, 2);
    for (const id of new Set([...Object.keys(a.photos), ...Object.keys(b.photos)])) {
        const first = a.photos[id],
            second = b.photos[id];
        if (!first || !second) {
            deltas.push({ label, id, reason: 'missing screen' });
            continue;
        }
        pairs.push({ id, label, files: [first.file, second.file], exact: first.sha === second.sha });
    }
    for (const id of new Set([...Object.keys(a.measurements), ...Object.keys(b.measurements)])) {
        if (JSON.stringify(a.measurements[id]) !== JSON.stringify(b.measurements[id])) deltas.push({ label, id, first: a.measurements[id], second: b.measurements[id] });
    }
}
const summary = {
    runs: report.length,
    assertions: report.reduce((a, row) => a + row.assertions, 0),
    failures: report.filter((row) => row.failures.length).map(({ theme, mode, scheme, failures }) => ({ theme, mode, scheme, failures })),
    deltas,
    pictures: pairs
};
await writeFile(join(out, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ runs: summary.runs, checks: summary.assertions, failures: summary.failures, deltas: summary.deltas.length, images: pairs.length, exact: pairs.filter((p) => p.exact).length }));
assert.equal(summary.failures.length, 0);
