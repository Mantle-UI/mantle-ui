/* Compare Carousel controlled intent, prop-only changes and manual autoplay handoff. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Carousel} from '@mantle-ui/react/carousel';
import {MantleProvider} from '@mantle-ui/react/api';
IMPORT_PRESET
const cards=['First','Second','Third','Fourth'];
const card=name=>h('p',null,name);
window.pages={regular:[],auto:[]};
function Case({id,auto=false}){
  const [page,setPage]=useState(0);
  return h('section',{id},
    h('button',{onClick:()=>setPage(3)},'Select fourth externally'),
    h(Carousel,{value:cards,numVisible:1,numScroll:1,page,autoplayInterval:auto?350:0,
      onPageChange:event=>{window.pages[id].push(event.page);setPage(event.page);},itemTemplate:card}),
    h('output',null,String(page)));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Case,location.hash==='#auto'?{id:'auto',auto:true}:{id:'regular'})));
`;

async function verify(page, url, mode, scheme) {
    await page.goto(url);
    const regular = page.locator('#regular');
    const indicator = (root) => root.locator('[aria-current="page"]').evaluateAll((found) => found[0]?.getAttribute('aria-label') ?? null);
    const events = (id) => page.evaluate((key) => window.pages[key].splice(0), id);
    const centered = (id, name) =>
        page.waitForFunction(
            ({ id, name }) => {
                const viewport = document.querySelector('#' + id + ' .p-carousel-items-content').getBoundingClientRect();
                const midpoint = viewport.left + viewport.width / 2;
                return [...document.querySelectorAll('#' + id + ' .p-carousel-item')].some((item) => {
                    const rect = item.getBoundingClientRect();
                    return item.textContent === name && Math.abs(rect.left + rect.width / 2 - midpoint) < 3;
                });
            },
            { id, name }
        );
    await regular.locator('.p-carousel-next').click();
    const click = { events: await events('regular'), indicator: await indicator(regular) };
    await regular.getByRole('button', { name: 'Select fourth externally' }).click();
    const external = { events: await events('regular'), indicator: await indicator(regular) };
    if (process.env.MANTLE_TEST_CAROUSEL_OBSERVE !== '1') await centered('regular', 'Fourth');
    await page.goto('about:blank');
    await page.goto(url + '#auto');
    const auto = page.locator('#auto');
    await page.waitForFunction(() => window.pages.auto.includes(3));
    // Observe the last settled indicator and dispatch in the same browser task to avoid racing the next tick.
    const step = await page.waitForFunction(() => {
        const atLast = document.querySelector('#auto [aria-current="page"]')?.getAttribute('aria-label');
        if (atLast !== 'Page 4') return null;
        const before = window.pages.auto.splice(0);
        document.querySelector('#auto .p-carousel-next').click();
        return { atLast, before, manual: window.pages.auto.slice() };
    });
    const { atLast, before, manual } = await step.jsonValue();
    await page.waitForTimeout(100);
    const manualSettled = { events: await events('auto'), indicator: await indicator(auto) };
    await page.waitForTimeout(700);
    const later = { events: await events('auto'), indicator: await indicator(auto) };
    const observation = { click, external, atLast, before, manual, manualSettled, later };
    if (process.env.MANTLE_TEST_CAROUSEL_OBSERVE !== '1') {
        assert.deepEqual(click, { events: [1], indicator: 'Page 2' });
        assert.deepEqual(external, { events: [], indicator: 'Page 4' });
        assert.equal(atLast, 'Page 4');
        assert.deepEqual(manualSettled, { events: [0], indicator: 'Page 1' });
        assert.deepEqual(later, { events: [], indicator: 'Page 1' });
        await centered('auto', 'First');
    }
    return { mode, scheme, observation };
}
await runPackedAuraBrowser({ fixture, verify, name: 'carousel-controlled-state' });
