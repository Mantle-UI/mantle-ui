import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS for visual evidence');
await mkdir(directory, { recursive: true });

const fixture = `
import {createElement as h} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Galleria} from '@mantle-ui/react/galleria';
IMPORT_PRESET
const surface=document.createElement('style');surface.textContent='body{margin:0;background:#f1f3f5;color:#182032;font:16px system-ui}.grid{padding:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}article{min-width:0}h2{font-size:15px;margin:0 0 6px}.photo{display:block;width:244px;height:112px}.thumb{display:block;width:90px;padding:5px;text-align:center}.custom{display:inline-block;background:#5646a1;color:#fff;padding:6px;border-radius:4px}';document.head.append(surface);
const values=['Saffron','Teal','Plum','Coral'];
const colors=['#c0702b','#227a72','#794c94','#c25c61'];
const samples=[
 ['native',true,false,false],
 ['custom',true,false,true],
 ['thumbs',false,true,false],
 ['both',true,true,true],
 ['plain',false,false,false],
 ['plain-unstyled',false,false,false,true]
];
const rendered=new Map();
window.rendered=rendered;
function Gallery({kind,indicators,thumbnails,custom,unstyled}) {
 const photo=(label)=>{
  const prior=rendered.get(kind)||[];rendered.set(kind,[...prior,label]);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="244" height="112"><rect width="244" height="112" fill="'+colors[values.indexOf(label)]+'"/><text x="122" y="61" text-anchor="middle" fill="white" font-size="24">'+label+'</text></svg>';
  return h('img',{src:'data:image/svg+xml,'+encodeURIComponent(svg),alt:label,className:'photo'});
 };
 return h('article',{'data-case':kind},h('h2',null,kind),h(Galleria,{
  id:'gallery-'+kind,value:values,item:photo,thumbnail:label=>h('span',{'aria-hidden':true,className:'thumb','data-thumb':label},label),showIndicators:indicators,showThumbnails:thumbnails,numVisible:2,unstyled,
  indicator:custom?index=>h('span',{'aria-hidden':true,className:'custom'},values[index]):undefined
 }));
}
createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h('main',{className:'grid'},...samples.map(([kind,indicators,thumbnails,custom,unstyled])=>h(Gallery,{key:kind,kind,indicators,thumbnails,custom,unstyled})))));
`;

async function verify(page, url, mode, scheme, theme) {
    const findings = [];
    const images = [];
    const results = [];
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const check = async (label, fn) => {
        try {
            await fn();
            results.push(label);
        } catch (error) {
            findings.push({ label, message: error.message });
        }
    };
    const screen = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';
        await page.screenshot({ path: join(directory, name), scale: 'css', animations: 'disabled' });
        images.push(name);
    };
    await page.goto(url);
    await page.getByRole('heading', { name: 'plain-unstyled', exact: true }).waitFor();
    await screen('initial');
    for (const kind of ['native', 'custom', 'thumbs', 'both']) {
        const sample = page.locator('[data-case="' + kind + '"]');
        const target = kind === 'thumbs' ? '_thumbnail_' : '_indicator_';
        const expectedLists = kind === 'both' ? 2 : 1;
        const inspect = async (index, label) => {
            const facts = await sample.evaluate((article) => {
                const controls = [...article.querySelectorAll('[role=tab]')].map((tab) => ({
                    id: tab.id,
                    selected: tab.getAttribute('aria-selected') === 'true',
                    target: tab.getAttribute('aria-controls')
                }));
                const panels = [...article.querySelectorAll('[role=tabpanel]')].map((panel) => ({
                    id: panel.id,
                    label: panel.getAttribute('aria-labelledby'),
                    hidden: panel.hidden,
                    trulyHidden: getComputedStyle(panel).display === 'none',
                    contentCount: panel.childElementCount
                }));

                return {
                    controls,
                    panels,
                    tablistCount: article.querySelectorAll('[role=tablist]').length,
                    imageCount: article.querySelectorAll('img.photo').length,
                    rendered: window.rendered.get(article.dataset.case) || []
                };
            });
            assert.equal(facts.tablistCount, expectedLists);
            assert.equal(facts.imageCount, 1);
            assert.deepEqual([...new Set(facts.rendered)], index ? ['Saffron', 'Teal'] : ['Saffron']);
            assert.equal(facts.controls.length, 4 * expectedLists);
            assert.equal(facts.controls.filter((c) => c.selected).length, expectedLists);
            assert.equal(facts.panels.length, 4);
            for (const control of facts.controls) {
                assert.ok(control.id && facts.panels.some(({ id }) => id === control.target), JSON.stringify(control));
                const panel = facts.panels.find(({ id }) => id === control.target);
                assert.equal(panel.hidden, !control.selected);
            }

            const panel = facts.panels.find((p) => !p.hidden);
            assert.equal(panel.label, 'gallery-' + kind + target + index);
            assert.ok(facts.controls.some((c) => c.id === panel.label && c.selected));
            assert.equal(panel.contentCount, 1);
            assert.ok(facts.panels.filter((p) => p.hidden).every((p) => p.trulyHidden && p.contentCount === 0 && facts.controls.some((c) => c.id === p.label && c.target === p.id)));
            await sample.getByRole('tabpanel', { name: /page/i }).getByRole('img', { name: label, exact: true }).waitFor();
        };
        await check(kind + ' starts with unique live refs, labelled active slide, inactive shells only', () => inspect(0, 'Saffron'));
        await check(kind + ' activates next slide without mounting inactive images', async () => {
            if (kind === 'thumbs' || kind === 'both') {
                await sample.locator('[data-thumb=Teal]').click();
            } else {
                const current = sample.getByRole('tab', { selected: true });
                await current.press('ArrowRight');
                await page.keyboard.press('Enter');
            }

            await sample.getByRole('img', { name: 'Teal', exact: true }).waitFor();
            await inspect(1, 'Teal');
        });
    }

    for (const kind of ['plain', 'plain-unstyled']) {
        await check(kind + ' retains its original slide group and role description', async () => {
            const sample = page.locator('[data-case="' + kind + '"]');
            const group = sample.getByRole('group');
            assert.ok(await group.getAttribute('aria-roledescription'));
            assert.ok(await group.getAttribute('aria-label'));
            assert.equal(await sample.getByRole('tab').count(), 0);
            assert.equal(await sample.getByRole('tabpanel', { includeHidden: true }).count(), 0);
        });
    }

    await check('no duplicate IDs or page errors', async () => {
        const ids = await page.locator('article [id]').evaluateAll((nodes) => nodes.map((el) => el.id));
        assert.equal(new Set(ids).size, ids.length);
        assert.deepEqual(errors, []);
    });
    await screen('after-navigation');

    return { observations: { results }, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'galleria-slide-picker-semantics', pageOptions: { viewport: { width: 900, height: 980 } } });
if (report.some(({ findings }) => findings.length)) {
    process.exitCode = 1;
}
