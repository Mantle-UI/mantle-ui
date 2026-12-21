/* Browser reproduction for #152: autoHighlight must select a real, enabled option in a group. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const directory = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(directory, 'Set MANTLE_TEST_SCREENSHOTS to capture focused AutoComplete states');
await mkdir(directory, { recursive: true });

const fixture = [
    "import {createElement as h,useState} from 'react';",
    "import {createRoot} from 'react-dom/client';",
    "import {MantleProvider} from '@mantle-ui/react/api';",
    "import {AutoComplete} from '@mantle-ui/react/autocomplete';",
    'IMPORT_PRESET',
    "const grouped=(first)=>[{label:'First group',entries:first},{label:'Second group',entries:[{label:'Third station'}]}];",
    "const normal=grouped([{label:'First station'},{label:'Second station'}]);",
    "const disabledFirst=grouped([{label:'Disabled first',disabled:true},{label:'Second station'}]);",
    "const disabledGroup=grouped([{label:'Disabled first',disabled:true},{label:'Disabled second',disabled:true}]);",
    "const allDisabled=[{label:'Disabled group',entries:[{label:'Disabled first',disabled:true}]}];",
    "const plain=[{label:'Plain first'},{label:'Plain second'}];",
    'window.selections={};',
    "const sheet=document.createElement('style'); sheet.textContent='body{margin:0;font:15px system-ui}main{padding:18px}section{margin:15px 0;display:grid;gap:4px}'; document.head.append(sheet);",
    "function Sample({name,data,isGrouped=true,autoHighlight=true}){const [value,setValue]=useState(null);const [suggestions,setSuggestions]=useState([]);return h('section',null,h('label',{htmlFor:name},name),h(AutoComplete,{inputId:name,value,suggestions,field:'label',optionGroupLabel:isGrouped?'label':undefined,optionGroupChildren:isGrouped?'entries':undefined,autoHighlight,delay:0,completeMethod:()=>setSuggestions(data),onChange:e=>setValue(e.value),onSelect:e=>(window.selections[name] ||= []).push(e.value.label)}));}",
    "createRoot(document.querySelector('#app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},h(Sample,{name:'grouped',data:normal}),h(Sample,{name:'disabled-first',data:disabledFirst}),h(Sample,{name:'disabled-group',data:disabledGroup}),h(Sample,{name:'disabled-all',data:allDisabled}),h(Sample,{name:'plain',data:plain,isGrouped:false}),h(Sample,{name:'manual',data:normal,autoHighlight:false})));"
].join('\n');

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    const images = [];
    const observations = {};
    const equal = (key, actual, expected) => {
        observations[key] = actual;

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            findings.push({ key, actual, expected });
        }
    };
    const plan = [
        ['grouped', 'First station', true],
        ['disabled-first', 'Second station', true],
        ['disabled-group', 'Third station', true],
        ['disabled-all', null, false],
        ['plain', 'Plain first', true],
        ['manual', 'First station', false]
    ];

    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);

    for (const [name, selected, automatic] of plan) {
        const field = page.locator('#' + name);
        const panel = page.locator('.p-autocomplete-panel:visible').last();

        await field.fill('stat');
        await panel.getByRole('option').first().waitFor();
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

        const currentHighlight = async () => await panel.locator('[data-p-highlight="true"]').evaluateAll((nodes) => nodes.map((node) => [node.textContent, node.getAttribute('role')]));

        equal(name + '-automatic-highlight', await currentHighlight(), automatic ? [[selected, 'option']] : []);

        if (automatic) {
            const fullyVisible = await panel.evaluate((node) => {
                const highlight = node.querySelector('[data-p-highlight="true"]');
                const viewport = node.firstElementChild.getBoundingClientRect();
                const row = highlight?.getBoundingClientRect();

                return !!row && row.top >= viewport.top - 1 && row.bottom <= viewport.bottom + 1;
            });

            equal(name + '-automatic-highlight-fully-visible', fullyVisible, true);
        }

        if (name === 'manual') {
            await field.press('ArrowDown');
            equal(name + '-first-arrow-highlight', await currentHighlight(), [[selected, 'option']]);
        }

        const image = [theme, mode, scheme, name].join('-') + '.png';

        await panel.screenshot({ path: join(directory, image) });
        images.push(image);
        await field.press('Enter');
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

        const model = await page.evaluate((id) => window.selections[id] || [], name);

        equal(name + '-enter-selection', model, selected ? [selected] : []);
        equal(name + '-errors', errors.splice(0), []);
        equal(name + '-focus-remains-on-input', await field.evaluate((input) => input.ownerDocument.activeElement === input), true);

        if ((await field.getAttribute('aria-expanded')) === 'true') {
            await field.press('Escape');
            await panel.waitFor({ state: 'hidden' });
        }
    }

    return { observations, findings, images };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'autocomplete-grouped-autohighlight', pageOptions: { viewport: { width: 980, height: 850 } } });

if (process.env.MANTLE_TEST_AUTOCOMPLETE_OBSERVE !== '1') {
    assert.deepEqual(
        report.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...finding }))),
        []
    );
}
