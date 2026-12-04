/* Mantle port of the published StackBlitz for #185. Keep spinner and application filter failures separate. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState, StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Dropdown} from '@mantle-ui/react/dropdown';
IMPORT_PRESET
function App(){
 const [items,setItems]=useState(()=>Array.from({length:100000}));
 const [loading,setLoading]=useState(false),[selected,setSelected]=useState(null),[ranges,setRanges]=useState([]);
 const fetchRange=({first,last})=>{
   setLoading(true);
   const next=items.slice();
   for(let index=first;index<last;index++) next[index]={label:'Item #'+index,value:index};
   setItems(next);
   setRanges(previous=>[...previous,[first,last]]);
   setLoading(false);
 };
 const search=({filter})=>{
   setLoading(true);
   // Deliberately keep the reporter's unguarded sparse-array callback.
   setItems(items.filter(item=>item.label.includes(filter)));
   setLoading(false);
 };
 return h('main',null,h(Dropdown,{id:'select',placeholder:'Select Item',style:{width:224},value:selected,onChange:event=>setSelected(event.value),
  options:items, filter:true,onFilter:search,virtualScrollerOptions:{lazy:true,onLazyLoad:fetchRange,itemSize:38,items,showLoader:true,loading,delay:250}}),
  h('output',{'data-loading':loading},JSON.stringify(ranges)));
}
createRoot(document.querySelector('#app')).render(h(StrictMode,null,h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App))));
`;

async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#select').click();
    const viewport = page.locator('.p-dropdown-panel .p-virtualscroller');
    await viewport.getByText('Item #0', { exact: true }).waitFor();
    const initialRequestList = await page.locator('output').textContent();
    const loader = viewport.locator('.p-virtualscroller-loader');
    const box = await viewport.boundingBox();
    await page.mouse.move(box.x + 82, box.y + 75);
    await page.mouse.wheel(0, 760);
    await page.waitForFunction(() => document.querySelector('.p-dropdown-panel .p-virtualscroller').scrollTop > 0);
    const sawLoader = await loader.waitFor({ timeout: 800 }).then(
        () => true,
        () => false
    );
    const rangeAdvanced = await page
        .waitForFunction((initial) => document.querySelector('output').textContent !== initial, initialRequestList, { timeout: 1300 })
        .then(
            () => true,
            () => false
        );
    await page.waitForFunction(() => document.querySelector('output').dataset.loading === 'false');
    const cleared = await loader.waitFor({ state: 'hidden', timeout: 850 }).then(
        () => true,
        () => false
    );
    const ranges = JSON.parse(await page.locator('output').textContent());
    assert.deepEqual(errors, [], 'No application handler throws in the unfiltered spinner case.');
    if (mode !== 'v10-static' && process.env.MANTLE_TEST_DROPDOWN_185_OBSERVE !== '1') {
        // React batches this reporter's synchronous loading true/false writes. No spinner needs to paint.
        assert.ok(rangeAdvanced && cleared, JSON.stringify({ sawLoader, rangeAdvanced, cleared, ranges }));
        const fetched = await viewport.getByText('Item #20', { exact: true }).boundingBox();
        assert.ok(fetched && fetched.y < box.y + box.height && fetched.y + fetched.height > box.y, 'Fresh records are visible in the actual viewport');
    }

    // The sample's own filter callback assumes every unloaded slot has a label. This is not a library-spinner assertion.
    const filter = page.locator('.p-dropdown-filter');
    await filter.fill('Item #15');
    await page.waitForFunction(() => document.querySelector('output').dataset.loading === 'true');
    assert.ok(
        errors.some((error) => /undefined.*label|label.*undefined/.test(error)),
        JSON.stringify(errors)
    );

    return { mode, scheme, checks: [], spinner: { sawLoader, rangeAdvanced, cleared, ranges }, filter: { callbackErrors: errors, appLoading: await page.locator('output').getAttribute('data-loading') } };
}

await runPackedAuraBrowser({ fixture, verify, name: 'dropdown-185' });
