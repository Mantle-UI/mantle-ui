import assert from 'node:assert/strict';
import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const output = process.env.MANTLE_TEST_SCREENSHOTS;
const legacyStatic = process.env.MANTLE_TEST_V10_STATIC === '1';
const crossControl = process.env.MANTLE_TEST_FLOATLABEL_CROSS_CONTROL === '1';

assert.equal(process.platform, 'win32');
await access(chrome);
assert.ok(output, 'Set MANTLE_TEST_SCREENSHOTS.');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
await mkdir(output, { recursive: true });

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {AutoComplete} from '@mantle-ui/react/autocomplete';
import {FloatLabel} from '@mantle-ui/react/floatlabel';
import {InputText} from '@mantle-ui/react/inputtext';
IMPORT_PRESET
const config=PRESET, enabled=location.hash.includes('component'), textOnly=location.hash.includes('text');
const css=document.createElement('style');
css.textContent='body{margin:0}.audit-scene{box-sizing:border-box;min-height:145px;width:460px;margin:20px auto;padding:36px 26px;font:15px system-ui}.audit-input{width:205px}.audit-wrap{width:100%}';
document.head.append(css);
function Field(){
 const [value,setValue]=useState('');
 const [suggestions,setSuggestions]=useState([]);
 const input=textOnly?h(InputText,{id:'query',className:'audit-input',invalid:true,variant:'filled',value,onChange:event=>setValue(event.target.value)}):h(AutoComplete,{
  id:'typed-ac',inputId:'query',inputClassName:'audit-input',invalid:true,variant:'filled',dropdown:true,dropdownAriaLabel:'Cities',
  value,suggestions,delay:0,completeMethod:({query})=>setSuggestions(query.toLowerCase().startsWith('a')?['Ada']:[]),
  onChange:event=>setValue(event.value)
 });
 const label=h('label',{htmlFor:'query'},'City');
 return enabled?h(FloatLabel,{className:'audit-wrap'},input,label):h('span',{className:'audit-wrap p-float-label'},input,label);
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:config,ripple:false,cssTransition:false}},
 h('section',{className:'audit-scene'},h(Field))));
`;

async function verify(page, url, mode, scheme, theme) {
    const checks = [];
    const images = [];
    const findings = [];
    const observations = {};
    const field = page.getByLabel('City');
    const scene = page.locator('.audit-scene');

    const capture = async (label) => {
        const name = [theme, mode, scheme, label].join('-') + '.png';

        await scene.screenshot({ path: join(output, name) });
        images.push(name);
    };

    const position = () =>
        scene.locator('label').evaluate((label) => {
            const component = label.parentElement.querySelector('.p-autocomplete, input');
            const rect = label.getBoundingClientRect();
            const fieldRect = component.getBoundingClientRect();
            const style = getComputedStyle(label);
            const invalidToken = style.getPropertyValue('--mantle-floatlabel-label-invalid-color').trim();
            const offsetToken = style.getPropertyValue('--mantle-floatlabel-label-offset-x').trim();

            return { x: rect.x - fieldRect.x, y: rect.y - fieldRect.y, left: style.left, color: style.color, invalidToken, offsetToken, inputWidth: fieldRect.width };
        });

    const init = async (component, textOnly) => {
        await page.goto('about:blank');
        await page.goto(url + '#' + (textOnly ? 'text-' : '') + (component ? 'component' : 'markup'));
        await field.waitFor();
        if (mode === 'runtime') await page.waitForFunction(() => Boolean(document.querySelector('style[data-mantle-theme]')));
        await scene.evaluate((node) => {
            const field = node.querySelector('input');
            const paint = getComputedStyle(field);
            const colors = getComputedStyle(field.closest('.p-autocomplete') || field);
            const background = colors.getPropertyValue('--mantle-surface-card').trim() || (paint.color === 'rgb(255, 255, 255)' ? '#202124' : '#fff');

            Object.assign(node.style, { color: paint.color, backgroundColor: background });
        });
    };

    const same = (name, actual, expected) => {
        checks.push(name);

        try {
            assert.deepEqual(actual, expected);
        } catch {
            findings.push({ name, actual, expected });
        }
    };

    const cases = [
        [false, 'documented-markup'],
        [true, 'floatlabel-component']
    ];

    if (crossControl) cases.push([false, 'inputtext-raw-markup', true], [true, 'inputtext-component', true]);

    for (const [component, id, textOnly] of cases) {
        await init(component, textOnly);

        const rest = await position();

        await capture(id + '-rest');
        await field.focus();

        const focused = await position();

        await capture(id + '-focused');
        await field.fill('Ada');
        await field.press('Escape');
        await field.blur();

        const filled = await position();

        await capture(id + '-filled');
        observations[id] = { rest, focused, filled };
        same(
            id + ' label stays near the leading inside edge',
            [rest, focused, filled].every(({ x, inputWidth }) => x >= 2 && x < 30 && x < inputWidth),
            true
        );
        same(id + ' focus and filled both float above empty rest position', [focused.y < rest.y - 2, filled.y < rest.y - 2], [true, true]);

        if (!legacyStatic) {
            same(id + ' uses scoped offset and invalid color tokens', [Boolean(focused.offsetToken), Boolean(focused.invalidToken)], [true, true]);
        }
    }

    return { checks, images, findings, observations };
}

const report = await runPackedAuraBrowser({
    fixture,
    verify,
    name: 'autocomplete-float-label-parity',
    useInstalledPackage: !legacyStatic,
    v10CssPath: process.env.MANTLE_TEST_V10_AUTOCOMPLETE_CSS,
    pageOptions: { viewport: { width: 900, height: 680 } }
});
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map((finding) => ({ theme, mode, scheme, ...finding })));

process.stdout.write(JSON.stringify({ cases: report.length, checks: report.reduce((total, row) => total + row.checks.length, 0), findings }) + '\n');
assert.equal(findings.length, 0, 'AutoComplete float-label parity findings');
