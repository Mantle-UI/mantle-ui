import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
await mkdir(output, { recursive: true });
const fixture = `
import {createElement as h,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Paginator} from '@mantle-ui/react/paginator';
import {Card} from '@mantle-ui/react/card';
IMPORT_PRESET
const totalRecords=25730;
const n=()=>Math.min(2573,Math.max(1,Number(new URLSearchParams(location.hash.slice(1)).get('page'))||1));
const push=(p)=>{const u=new URL(location.href);u.hash='page='+p;history.pushState(null,'',u);};
window.results=[];
function Scene(){
 const [page,setPage]=useState(n);
 useEffect(()=>{const back=()=>setPage(n());addEventListener('popstate',back);return()=>removeEventListener('popstate',back)},[]);
 const onPageChange=e=>{const p=e.page+1;window.results.push(p);setPage(p);push(p);};
 const state={first:(page-1)*10,rows:10,totalRecords,onPageChange};
 const standard={layout:'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport JumpToPageInput'};
 const custom={layout:'PrevPageLink PageLinks CurrentPageReport NextPageLink',PageLinks:o=>h('button',{type:'button',className:o.className,onClick:o.onClick,'aria-current':o.ariaCurrent,'aria-label':o.ariaLabel},'P'+(o.page+1))};
 return h(Card,{id:'canvas'},
   h('section',{id:'standard'},h(Paginator,{...state,template:standard,pageLinkSize:7,currentPageReportTemplate:'{currentPage} of {totalPages}'})),
   h('section',{id:'custom'},h(Paginator,{...state,template:custom,pageLinkSize:5})),
   h('output',{'data-page':page},String(page)));
}
document.body.style.cssText='margin:0;font:15px system-ui';
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Scene)));
`;
const report = await runPackedAuraBrowser({
    name: 'paginator-history-responsive',
    fixture,
    pageOptions: { viewport: { width: 1080, height: 850 } },
    verify: async (page, url, mode, scheme, theme) => {
        const findings = [],
            inspections = {},
            errors = [];
        const check = (name, condition, data) => {
            inspections[name] = data;
            if (!condition) findings.push({ name, data });
        };
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(url + '#page=1200');
        const standard = page.locator('#standard .p-paginator'),
            custom = page.locator('#custom .p-paginator');
        const active = standard.locator('.p-paginator-page[aria-current=true]');
        const customActive = custom.locator('.p-paginator-page[aria-current=true]');
        const read = () => page.locator('output[data-page]').textContent();
        const wait = async (s) => page.locator('output[data-page="' + s + '"]').waitFor();
        await wait(1200);
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.p-paginator')).getPropertyValue('--mantle-primary-color').trim());
        const src = await standard.evaluate((el) => getComputedStyle(el).getPropertyValue('--mantle-surface-ground'));
        await page.evaluate((c) => {
            document.body.style.background = c || '#888';
        }, src);
        check('initial-deep-link', (await active.textContent()) === '1200' && (await customActive.textContent()) === 'P1200', await read());
        for (const width of [320, 360, 412, 768]) {
            await page.setViewportSize({ width, height: 850 });
            for (const [kind, root] of [
                ['default', standard],
                ['custom', custom]
            ]) {
                const data = await root.evaluate((el) => {
                    const host = el.getBoundingClientRect();
                    const elements = [...el.querySelectorAll('button,input')].filter((n) => n.offsetWidth);
                    const boxes = elements.map((e) => {
                        const r = e.getBoundingClientRect();
                        return { left: r.left, right: r.right, width: r.width, top: r.top, bottom: r.bottom };
                    });
                    const fit = boxes.every((b) => b.left >= host.left - 1 && b.right <= host.right + 1 && b.left >= -1 && b.right <= innerWidth + 1);
                    const overlap = boxes.some((a, i) => boxes.slice(i + 1).some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1));
                    const links = [...el.querySelectorAll('.p-paginator-page')].map((e) => {
                        const r = e.getBoundingClientRect();
                        const range = document.createRange();
                        range.selectNodeContents(e);
                        const t = range.getBoundingClientRect();
                        return t.left >= r.left - 1 && t.right <= r.right + 1;
                    });
                    return { fit, overlap, linksFit: links.every(Boolean), count: boxes.length, documentWidth: document.documentElement.scrollWidth, inner: innerWidth };
                });
                check(kind + '-' + width, data.fit && !data.overlap && data.linksFit && data.documentWidth <= width + 1 && data.count > 5, data);
            }
            await page.locator('#canvas').screenshot({ path: join(output, [theme, mode, scheme, width].join('-') + '.png') });
        }
        await standard.locator('.p-paginator-next').press('Enter');
        await wait(1201);
        await custom.getByRole('button', { name: 'Page 1202' }).click();
        await wait(1202);
        check('two-native-interactions', JSON.stringify(await page.evaluate(() => window.results)) === '[1201,1202]', await read());
        await page.goBack();
        await wait(1201);
        await page.goBack();
        await wait(1200);
        await page.goForward();
        await wait(1201);
        check('back-forward-no-extra-event', (await page.evaluate(() => window.results.length)) === 2 && new URLSearchParams(new URL(page.url()).hash.slice(1)).get('page') === '1201', await read());
        await page.reload();
        await wait(1201);
        check('deep-link-survives-hard-reload', (await active.textContent()) === '1201' && (await customActive.textContent()) === 'P1201', await read());
        check('browser-errors', errors.length === 0, errors);
        return { findings, inspections };
    }
});
assert.equal(report.flatMap((x) => x.findings).length, 0);
