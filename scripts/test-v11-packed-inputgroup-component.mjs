import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const captures = process.env.MANTLE_TEST_SCREENSHOTS;

if (captures) {
    await mkdir(captures, { recursive: true });
}

const fixture = [
    "import { createElement as h, useState } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Button } from '@mantle-ui/react/button';",
    "import { Card } from '@mantle-ui/react/card';",
    "import { InputGroup, InputGroupAddon } from '@mantle-ui/react/inputgroup';",
    "import { InputNumber } from '@mantle-ui/react/inputnumber';",
    "import { InputText } from '@mantle-ui/react/inputtext';",
    "import { applyPreset, definePreset } from '@mantle-ui/react/themes';",
    'IMPORT_PRESET',
    'const config=PRESET, themeConfig=config;',
    'const selector={theme:themeConfig,ripple:false,cssTransition:false};',
    'const calls=window.audit={events:{},global:()=>applyPreset(themeConfig.preset)};',
    "const styles=document.createElement('style'); styles.textContent='body{margin:0}.board{padding:24px;width:870px;display:grid;grid-template-columns:repeat(2, 370px);gap:10px}.field{width:320px;margin:6px;max-width:100%;font:14px Arial,sans-serif;font-feature-settings:normal;font-variation-settings:normal}.host.p-card .p-card-body,.host.p-card .p-card-content{padding:0}';document.head.append(styles);",
    'function Groups({name,legacy=false,dt}){',
    "  const [text,setText]=useState(''),[number,setNumber]=useState(null);",
    "  const Root=legacy?'div':InputGroup;",
    "  const addon=(id,value,isLegacy)=>isLegacy?h('span',{id,className:'p-inputgroup-addon'},value):h(InputGroupAddon,{id},value);",
    "  const group=(id,parts)=>h(Root,{id,className:legacy?'field p-inputgroup':'field',...(!legacy&&dt?{dt}:{})},...parts);",
    '  const record=()=>calls.events[name]=(calls.events[name]??0)+1;',
    "  return h('section',{id:name+'-cases'},",
    "    group(name+'-number-group',[addon(name+'-start','USD',legacy),h(InputNumber,{inputId:name+'-number','aria-label':name+' price',value:number,onValueChange:e=>setNumber(e.value),useGrouping:false,locale:'en-US'}),addon(name+'-end','per item',true)]),",
    "    group(name+'-text-group',[h(InputText,{id:name+'-text','aria-label':name+' text',value:text,onChange:e=>setText(e.target.value)}),h(Button,{id:name+'-apply',label:'Apply',onClick:record})]),",
    "    group(name+'-multiple-group',[addon(name+'-multiple-start','A',legacy),addon(name+'-multiple-next','B',legacy),h(InputNumber,{inputId:name+'-multiple-number','aria-label':name+' multiple price'}),addon(name+'-multiple-end','$',legacy),addon(name+'-multiple-last','.00',legacy)]),",
    "    h('output',{id:name+'-summary'},[text,number??''].join('|')));",
    '}',
    "const nested=themeConfig&&{...selector,theme:{preset:definePreset(themeConfig.preset,{components:{inputgroup:{addon:{background:'#17456a',color:'#ffffff'}}}})}};",
    "createRoot(document.getElementById('app')).render(h('div',{className:'board'},",
    "  h(MantleProvider,{themeMode:'controlled',value:selector},h(Groups,{name:'new'}),h(Card,{className:'host'},h(Groups,{name:'legacy',legacy:true})),",
    "      nested&&h(Groups,{name:'local',dt:{addon:{background:'#674125',color:'#ffffff'}}}),",
    "      nested&&h(MantleProvider,{themeMode:'controlled',value:nested},h(Groups,{name:'nested'}))),",
    "  h(Groups,{name:'bare',legacy:true}), h(InputGroup,{unstyled:true,id:'unstyled'},h(InputGroupAddon,{unstyled:true,id:'unstyled-addon'},'Plain'))));"
].join('\n');

async function appearance(target) {
    return target.evaluate((node) => {
        const c = getComputedStyle(node);
        const box = node.getBoundingClientRect();

        return {
            display: c.display,
            width: box.width,
            height: box.height,
            text: c.color,
            background: c.backgroundColor,
            borderColor: c.borderTopColor,
            borderWidth: c.borderTopWidth,
            startRadius: c.borderStartStartRadius,
            endRadius: c.borderStartEndRadius,
            padding: c.paddingInlineStart,
            shadow: c.boxShadow,
            zIndex: c.zIndex
        };
    });
}

const rows = await runPackedAuraBrowser({
    fixture,
    useInstalledPackage: true,
    name: 'inputgroup-component',
    pageOptions: { viewport: { width: 1060, height: 900 } },
    async verify(page, url, mode, scheme, theme) {
        const errors = [];

        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto(url);

        const byId = (id) => page.locator('#' + id);
        const number = (name) => byId(name + '-number');
        const text = (name) => byId(name + '-text');
        const button = (name) => byId(name + '-apply');
        const output = (name) => byId(name + '-summary');

        await number('new').waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(
            () => getComputedStyle(document.getElementById('new-number-group')).display === 'flex' && Boolean(getComputedStyle(document.getElementById('new-start')).getPropertyValue('--mantle-inputgroup-addon-background').trim())
        );

        const sample = async (name) => ({
            group: await byId(name + '-number-group').evaluate((node) => ({ display: getComputedStyle(node).display, width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height })),
            start: await appearance(byId(name + '-start')),
            input: await appearance(number(name)),
            end: await appearance(byId(name + '-end'))
        });
        const base = await sample('new');
        const legacy = await sample('legacy');

        assert.equal(base.group.display, 'flex');
        assert.equal(base.input.startRadius, '0px');
        assert.equal(base.input.endRadius, '0px');
        assert.ok(base.start.width > 0 && base.start.height > 0);
        assert.deepEqual(base, legacy, 'Legacy markup under a Mantle host has the same paint and layout as new components.');
        assert.deepEqual(await byId('new-number-group').evaluate((node) => [...node.children].map((element) => element.tagName)), ['SPAN', 'SPAN', 'SPAN'], 'The wrapper and add-on add no extra levels.');
        assert.equal(await byId('unstyled').evaluate((node) => node.classList.contains('p-inputgroup')), false);
        assert.equal(await byId('unstyled-addon').evaluate((node) => node.classList.contains('p-inputgroup-addon')), false);

        if (mode === 'runtime') {
            assert.equal((await appearance(byId('bare-start'))).background, 'rgba(0, 0, 0, 0)', 'Provider must not style unrelated legacy markup outside its scope.');
            const parentScope = await byId('new-number-group').getAttribute('data-mantle-theme-scope');
            const nestedScope = await byId('nested-number-group').getAttribute('data-mantle-theme-scope');

            assert.ok(parentScope && nestedScope && parentScope !== nestedScope);
            assert.equal((await appearance(byId('nested-start'))).background, 'rgb(23, 69, 106)');
            assert.equal((await appearance(byId('nested-end'))).background, 'rgb(23, 69, 106)');
            assert.equal((await appearance(byId('local-start'))).background, 'rgb(103, 65, 37)');
            assert.equal((await appearance(byId('local-end'))).background, 'rgb(103, 65, 37)');
            assert.deepEqual(await sample('new'), base, 'Nested and per-group overrides do not leak.');
            await page.evaluate(() => window.audit.global());
            await page.waitForFunction(() => Boolean(getComputedStyle(document.getElementById('bare-start')).getPropertyValue('--mantle-inputgroup-addon-background').trim()));
        }

        assert.deepEqual(await sample('bare'), base, 'Legacy markup still works with a document stylesheet or document-wide preset.');

        const multiple = {};

        for (const name of ['new', 'legacy', 'bare']) {
            const g = byId(name + '-multiple-group');
            const input = byId(name + '-multiple-number');
            const seams = await g.evaluate((node) =>
                [...node.querySelectorAll(':scope > .p-inputgroup-addon')].map((addon) => {
                    const style = getComputedStyle(addon);

                    return [style.borderInlineStartWidth, style.borderInlineEndWidth];
                })
            );
            const width = seams[0][0];

            assert.notEqual(width, '0px', 'Add-on edge must be visible.');
            assert.deepEqual(
                seams,
                [
                    [width, '0px'],
                    [width, '0px'],
                    ['0px', '0px'],
                    [width, width]
                ],
                'Keep a divider between add-ons without doubling the input border.'
            );
            await input.click();
            assert.equal((await appearance(input)).zIndex, '1');
            multiple[name] = seams;
        }

        const focus = {};
        const images = {};

        for (const name of ['new', 'legacy', 'bare']) {
            await text(name).click();
            await page.keyboard.type('Test');
            assert.equal(await text(name).inputValue(), 'Test');
            assert.equal((await appearance(text(name))).zIndex, '1');
            await page.keyboard.press('Tab');
            assert.equal(await button(name).evaluate((node) => node === document.activeElement), true);
            await page.keyboard.press('Enter');
            await button(name).click();
            assert.equal(await page.evaluate((id) => window.audit.events[id], name), 2);

            await number(name).click();
            await page.keyboard.type('123');
            const field = await appearance(number(name));

            assert.equal(field.zIndex, '1', 'Keep the focused input above its adjacent add-ons.');
            focus[name] = { border: field.borderColor, shadow: field.shadow, zIndex: field.zIndex };
            if (captures) {
                const image = await byId(name + '-number-group').screenshot({ path: join(captures, [theme, scheme, mode, name + '-number-focus'].join('-') + '.png') });

                images[name] = createHash('sha256').update(image).digest('hex');
            }
            await page.keyboard.press('Tab');
            assert.equal(await number(name).inputValue(), '123');
            assert.equal(await output(name).textContent(), 'Test|123');
        }

        assert.deepEqual(focus.new, focus.legacy);
        assert.deepEqual(focus.new, focus.bare);
        assert.deepEqual(errors, []);

        return { appearance: base, focus, images, multiple };
    }
});

const pairs = rows
    .filter((entry) => entry.mode === 'static')
    .map((entry) => {
        const peer = rows.find((candidate) => candidate.mode === 'runtime' && candidate.theme === entry.theme && candidate.scheme === entry.scheme);

        if (peer) {
            assert.deepEqual(entry.appearance, peer.appearance, entry.theme + ' paint differs by delivery path');
            assert.deepEqual(entry.focus, peer.focus, entry.theme + ' focus differs by delivery path');
            assert.deepEqual(entry.multiple, peer.multiple, entry.theme + ' add-on seams differ by delivery path');
        }

        return peer;
    })
    .filter(Boolean);

const visualPairs = pairs.flatMap((runtime) => {
    const css = rows.find((entry) => entry.mode === 'static' && entry.theme === runtime.theme && entry.scheme === runtime.scheme);

    return Object.entries(css.images).map(([field, hash]) => ({ theme: css.theme, scheme: css.scheme, field, identical: hash === runtime.images[field] }));
});
const summary = {
    scenes: rows.length,
    equivalentPairs: pairs.length,
    visualPairs: visualPairs.length,
    identicalVisualPairs: visualPairs.filter((pair) => pair.identical).length,
    visualDifferences: visualPairs.filter((pair) => !pair.identical),
    assertionsPerScene: 'legacy/new paint, native inputs, pointer and keyboard Button activation, focus and provider scoping'
};

if (process.env.MANTLE_TEST_OUTPUT) {
    await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
}
process.stdout.write(JSON.stringify(summary) + '\n');
