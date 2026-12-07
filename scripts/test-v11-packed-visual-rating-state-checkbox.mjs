/* Packed browser state and visual checks for Rating and multi/tri-state selection. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {Rating} from '@mantle-ui/react/rating';
import {TriStateCheckbox} from '@mantle-ui/react/tristatecheckbox';
IMPORT_PRESET
const shim=document.createElement('style');
shim.textContent='.scenario{padding:24px 32px;font:16px system-ui}.scenario h1{margin-top:0}.grid{display:grid;grid-template-columns:repeat(2,340px);gap:24px 56px}.row{display:grid;justify-items:start;gap:7px;min-height:80px;margin:12px 0}.row output{font-size:13px}.glyph{display:inline-block;width:25px;height:25px}';
document.head.append(shim);
function Icon({kind,className}){
 return h('svg',{viewBox:'0 0 24 24',width:25,height:25,fill:'none',stroke:'currentColor',strokeWidth:1.75,className:className||'glyph','data-icon':kind,'aria-hidden':'true'},
  h('path',{d:kind==='on'?'M12 2l9 10-9 10-9-10z':kind==='off'?'M6 6h12v12H6z':'M6 6l12 12M18 6L6 18'}));
}
function Field({id,label,Component,initial=null,options}){
 const [value,setValue]=useState(initial);
 const [changes,setChanges]=useState(0);
 return h('div',{className:'row',id:id+'-row'},h('span',{id:id+'-label'},label),
  h(Component,{id,value,...options,'aria-labelledby':id+'-label',onChange:event=>{setChanges(n=>n+1);setValue(event.value);}}),
  h('output',{'data-changes':changes},JSON.stringify(value)));
}
const customRating={onIcon:h(Icon,{kind:'on'}),offIcon:h(Icon,{kind:'off'}),cancelIcon:h(Icon,{kind:'cancel'})};
function Scene(){
 return h('main',{className:'scenario'},h('h1',null,'Review settings'),h('div',{className:'grid'},
   h('section',null,h('h2',null,'Ratings'),
    h('button',{id:'before',type:'button'},'Before ratings'),
    h(Field,{id:'rating',label:'Review score',Component:Rating,initial:2,options:{stars:4,cancel:false}}),
    h(Field,{id:'custom',label:'Custom review score',Component:Rating,initial:1,options:{stars:3,...customRating,pt:{item:{'data-custom-star':'yes'},cancelItem:{'data-custom-clear':'yes'},group:{'data-custom-group':'yes'}}}}),
    h(Field,{id:'disabled-rating',label:'Locked review score',Component:Rating,initial:2,options:{disabled:true}}),
    h(Field,{id:'readonly-rating',label:'Read-only review score',Component:Rating,initial:2,options:{readOnly:true}}),
    h('button',{id:'after',type:'button'},'After ratings')),
   h('section',null,h('h2',null,'Approval state'),
    h(Field,{id:'rtl-rating',label:'Right-to-left review',Component:Rating,options:{dir:'rtl',stars:4,cancel:false}}),
    h(Field,{id:'tri',label:'Approval confirmation',Component:TriStateCheckbox,options:{inputId:'tri-native',invalid:true,style:{'--mantle-tristatecheckbox-root-invalid-border-color':'rgb(202, 41, 106)'},pt:{box:{'data-brand-box':'yes'},input:{'data-brand-input':'yes'}},checkIcon:h(Icon,{kind:'on'}),uncheckIcon:h(Icon,{kind:'cancel'})}},
    ),
    h(Field,{id:'normal-tri',label:'Optional approval confirmation',Component:TriStateCheckbox,options:{inputId:'normal-tri-native'}}),
    h(Field,{id:'partial-rating',label:'Partial review score',Component:Rating,initial:2.5,options:{stars:4,cancel:false}}))));
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(Scene)));
`;

const paintProperties = ['backgroundColor', 'color', 'borderTopColor', 'borderTopWidth', 'borderTopLeftRadius', 'outlineStyle', 'outlineColor', 'boxShadow', 'fontSize', 'opacity'];

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const images = {};
    const checks = [];
    const failures = [];
    const observed = {};
    let frames = 0;

    page.on('pageerror', (error) => errors.push(error.message));
    const row = (id) => page.locator('#' + id + '-row');
    const root = (id) => page.locator('#' + id);
    const output = (id) => row(id).locator('output');
    const value = async (id) => JSON.parse(await output(id).textContent());
    const changes = async (id) => Number(await output(id).getAttribute('data-changes'));
    const stars = (id) => root(id).locator('.p-rating-item:not(.p-rating-cancel-item)');
    const checkbox = (id) => row(id).getByRole('checkbox');
    const box = (id) => root(id).locator('.p-checkbox-box').first();
    const focused = (locator) => locator.and(page.locator(':focus')).or(locator.locator(':focus')).count();
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });

    const check = async (name, action) => {
        try {
            await action();
            checks.push(name);
        } catch (error) {
            failures.push({ name, message: error.message });
        }
    };

    const snapshot = async (name, targets) => {
        await settle();
        images[name] = Object.fromEntries(
            await Promise.all(
                Object.entries(targets).map(async ([label, locator]) => [
                    label,
                    await locator.evaluate((element, properties) => {
                        const style = getComputedStyle(element);

                        return Object.fromEntries(properties.map((property) => [property, style[property]]));
                    }, paintProperties)
                ])
            )
        );
        const folder = process.env.MANTLE_TEST_SCREENSHOTS;

        if (folder) {
            await mkdir(folder, { recursive: true });
            await page.screenshot({ path: join(folder, [theme, scheme, mode, name].join('-') + '.png'), animations: 'disabled', caret: 'hide' });
            frames++;
        }
    };

    await page.goto(url);
    await page.addStyleTag({ content: dark ? 'body{background:#121215;color:#f1f1f4}' : 'body{background:#f7f7f9;color:#202024}' });
    await root('rating').waitFor();
    await settle();

    await check('rating-keyboard-arrow-and-space', async () => {
        const id = 'rating';
        const items = stars(id);

        await page.locator('#before').focus();
        await page.keyboard.press('Tab');
        await snapshot('rating-keyboard-entry', { item: items.nth(1) });
        const initialSecondFocused = (await focused(items.nth(1))) === 1;

        await page.keyboard.press('ArrowRight');
        const arrowNext = { value: await value(id), focusMoved: (await focused(items.nth(2))) === 1 };

        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        const wrap = { value: await value(id), focusMoved: (await focused(items.first())) === 1 };
        const target = items.nth(2);

        await ((await target.locator('input').count()) ? target.locator('input') : target).focus();
        await page.keyboard.press('Space');
        const spaceSelection = await value(id);

        observed.ratingKeyboard = { initialSecondFocused, arrowNext, wrap, spaceSelection };
        await snapshot('rating-keyboard-selected', { item: items.nth(2) });
        assert.deepEqual(observed.ratingKeyboard, { initialSecondFocused: true, arrowNext: { value: 3, focusMoved: true }, wrap: { value: 1, focusMoved: true }, spaceSelection: 3 });
    });

    await check('rating-accessible-radio-no-cancel', async () => {
        const group = row('rating').getByRole('radiogroup', { name: 'Review score' });

        observed.ratingRoles = { groups: await group.count(), radios: await row('rating').getByRole('radio').count() };
        assert.equal(await root('rating').locator('.p-rating-cancel-item').count(), 0);
        assert.equal(observed.ratingRoles.groups, 1);
        assert.equal(observed.ratingRoles.radios, 4);
        const names = await Promise.all([1, 2, 3, 4].map((n) => group.getByRole('radio', { name: new RegExp('^' + n + ' stars?$', 'i') }).count()));

        assert.deepEqual(names, [1, 1, 1, 1]);
    });

    await check('rating-custom-icons-and-disabled', async () => {
        await stars('custom').nth(2).click();
        assert.equal(await value('custom'), 3);
        assert.equal(await root('custom').locator('svg[data-icon="on"]').count(), 3);
        const cancel = root('custom').locator('.p-rating-cancel-item');

        await snapshot('rating-custom-selected', { selected: stars('custom').first(), cancel });
        await cancel.click();
        assert.equal(await value('custom'), null);
        assert.equal(await root('custom').locator('svg[data-icon="off"]').count(), 3);
        await stars('custom').last().click();
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('#after').and(page.locator(':focus')).count(), 1, 'Disabled Rating is skipped during tab navigation.');
        const locked = stars('disabled-rating').last();
        const bounds = await locked.boundingBox();

        await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        assert.equal(await value('disabled-rating'), 2);
        assert.equal(await changes('disabled-rating'), 0);

        if (mode !== 'v10-static' && (await row('disabled-rating').getByRole('radiogroup').count())) {
            assert.equal(await row('disabled-rating').getByRole('radiogroup').getAttribute('aria-disabled'), 'true');
        }

        await snapshot('rating-custom-and-disabled', { off: stars('custom').last(), locked });

        const geometry = async (target) => {
            const { x, y, width, height } = await target.boundingBox();

            return [x, y, width, height];
        };

        observed.ratingGeometry = { main: await geometry(root('custom')), first: await geometry(stars('custom').first()), last: await geometry(stars('custom').last()), cancel: await geometry(cancel) };
    });

    await check('rating-clear-and-reverse-tab', async () => {
        const id = 'custom';
        const group = row(id).getByRole('radiogroup', { name: 'Custom review score' });
        const clear = row(id).getByRole('button', { name: 'Clear' });

        assert.equal(await group.count(), 1);
        assert.equal(await group.getAttribute('data-custom-group'), 'yes');
        assert.equal(await clear.getAttribute('data-custom-clear'), 'yes');
        assert.equal(await group.getByRole('button').count(), 0, 'Clear remains outside the radio group.');
        assert.equal(await group.locator('[data-custom-star="yes"]').count(), 3);
        await row('rating').getByRole('radio', { checked: true }).focus();
        await page.keyboard.press('Tab');
        assert.equal(await focused(clear), 1);
        await page.keyboard.press('Tab');
        assert.equal(await focused(group.getByRole('radio', { checked: true })), 1);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await focused(clear), 1);
        const beforeClear = await changes(id);

        await page.keyboard.press('Space');
        assert.equal(await value(id), null);
        assert.equal(await changes(id), beforeClear + 1);
        const firstStar = group.getByRole('radio', { name: '1 star' });

        assert.equal(await focused(firstStar), 1);
        assert.equal(await group.getByRole('radio', { checked: true }).count(), 0);
        await snapshot('rating-cleared-from-keyboard', { firstStar, clear });
        await page.keyboard.press('Space');
        assert.equal(await value(id), 1);
        assert.equal(await changes(id), beforeClear + 2);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await focused(clear), 1);
        await page.keyboard.press('Enter');
        assert.equal(await changes(id), beforeClear + 3);
        assert.equal(await value(id), null);
        assert.equal(await focused(firstStar), 1);
    });

    await check('rating-rtl-empty-and-readonly', async () => {
        const id = 'rtl-rating';
        const items = stars(id);
        const group = row(id).getByRole('radiogroup', { name: 'Right-to-left review' });
        const beforeCount = await changes(id);

        await page.locator('#after').focus();
        await page.keyboard.press('Tab');
        assert.equal(await focused(items.first()), 1);
        assert.equal(await group.getByRole('radio', { checked: true }).count(), 0);
        const geometry = await Promise.all([items.nth(0).boundingBox(), items.nth(1).boundingBox()]);

        assert.ok(geometry[0].x > geometry[1].x);
        await page.keyboard.press('ArrowLeft');
        assert.equal(await focused(items.nth(1)), 1);
        assert.equal(await value(id), 2);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');
        assert.equal(await focused(items.last()), 1);
        assert.equal(await value(id), 4);
        assert.equal(await changes(id), beforeCount + 3);
        const readonly = row('readonly-rating').getByRole('radiogroup', { name: 'Read-only review score' });

        assert.equal(await readonly.getAttribute('aria-readonly'), 'true');
        assert.equal(await readonly.locator('[tabindex="0"]').count(), 0);
        const target = stars('readonly-rating').last();
        const bounds = await target.boundingBox();

        await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        assert.equal(await value('readonly-rating'), 2);
        assert.equal(await changes('readonly-rating'), 0);
        await snapshot('rating-rtl-and-readonly', { rtl: items.last(), readonly: target });
        const partial = row('partial-rating').getByRole('radiogroup', { name: 'Partial review score' });
        const second = partial.getByRole('radio', { name: '2 stars' });

        assert.equal(await partial.locator('.p-rating-item-active').count(), 2);
        assert.equal(await partial.getByRole('radio', { checked: true }).count(), 0);
        await checkbox('normal-tri').focus();
        await page.keyboard.press('Tab');
        assert.equal(await focused(second), 1);
        await snapshot('rating-fractional-tab-stop', { selectedLook: second });
    });

    await check('tri-checkbox-invalid-brand-and-pt', async () => {
        const id = 'tri';
        const control = checkbox(id);

        assert.equal(await control.getAttribute('aria-invalid'), 'true');
        assert.equal(await control.getAttribute('data-brand-input'), 'yes');
        assert.equal(await box(id).getAttribute('data-brand-box'), 'yes');
        assert.equal(await root(id).getByRole('checkbox').count(), 1);
        const color = (locator) => locator.evaluate((element) => getComputedStyle(element).borderTopColor);
        const custom = await color(box(id));
        const normal = await color(box('normal-tri'));

        observed.triBorder = { custom, normal };
        await snapshot('tricheckbox-invalid-brand', { invalid: box(id), regular: box('normal-tri') });
        await control.focus();
        await page.keyboard.press('Space');
        assert.equal(await value(id), true);
        assert.equal(await box(id).locator('[data-icon="on"]').count(), 1);
        await page.keyboard.press('Space');
        assert.equal(await value(id), false);
        assert.equal(await box(id).locator('[data-icon="cancel"]').count(), 1);
        await snapshot('tricheckbox-invalid-false', { invalid: box(id), regular: box('normal-tri') });

        if (mode !== 'v10-static') {
            assert.equal(custom, 'rgb(202, 41, 106)');
            assert.notEqual(normal, custom, 'The brand override remains local.');
        }
    });

    return { mode, scheme, checks, failures, errors, images, frames, observed };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'visual-rating-state-checkbox', v10CssPath: 'resources/themes/lara-light-indigo/theme.css', pageOptions: { viewport: { width: 900, height: 640 } } });
const pairs = report
    .filter(({ mode }) => mode === 'static')
    .map((base) => {
        const runtime = report.find(({ mode, theme, scheme }) => mode === 'runtime' && theme === base.theme && scheme === base.scheme);
        const differences = [];

        for (const state of new Set([...Object.keys(base.images), ...Object.keys(runtime?.images || {})])) {
            const a = base.images[state];
            const b = runtime?.images[state];

            if (!a || !b) {
                differences.push({ state, missingIn: a ? 'runtime' : 'static' });
                continue;
            }

            for (const [target, sample] of Object.entries(a)) {
                for (const [property, staticValue] of Object.entries(sample)) {
                    if (b[target][property] !== staticValue) differences.push({ state, target, property, staticValue, runtimeValue: b[target][property] });
                }
            }
        }

        return { theme: base.theme, scheme: base.scheme, differences };
    });
const summary = {
    contexts: report.length,
    journeysAttempted: report.length * 6,
    journeysPassed: report.reduce((total, row) => total + row.checks.length, 0),
    browserErrors: report.reduce((total, row) => total + row.errors.length, 0),
    screenshots: report.reduce((total, row) => total + row.frames, 0),
    matchingPairs: pairs.filter(({ differences }) => !differences.length).length,
    pairs,
    failures: report.filter(({ failures }) => failures.length).map(({ theme, mode, scheme, failures, observed }) => ({ theme, mode, scheme, failures, observed }))
};

if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
process.stdout.write(JSON.stringify({ ...summary, pairs: undefined, failures: undefined }) + '\n');
assert.equal(summary.journeysPassed, summary.journeysAttempted);
assert.equal(summary.browserErrors, 0);
assert.equal(summary.matchingPairs, pairs.length);
