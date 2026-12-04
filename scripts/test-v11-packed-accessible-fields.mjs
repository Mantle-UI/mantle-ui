/* Observe inherited defects and assert the repaired consumer archive without relying on source imports. */
import assert from 'node:assert/strict';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {FloatLabel} from '@mantle-ui/react/floatlabel';
import {InputText} from '@mantle-ui/react/inputtext';
import {InputTextarea} from '@mantle-ui/react/inputtextarea';
import {Mention} from '@mantle-ui/react/mention';
import {Tooltip} from '@mantle-ui/react/tooltip';
IMPORT_PRESET
const wrap=(children)=>h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},children);
const person={name:'Alice Person',tag:'wrong-person-field'};
const team={name:'Wrong Team Field',tag:'ops-room'};
function Editor({seeded=false}){
 const [results,setResults]=useState(seeded?[person]:[]);
 const [calls,setCalls]=useState([]);
 return h('section',null,
  h(Mention,{inputId:'mention-input',trigger:['@','#'],field:['name','tag'],autoHighlight:true,delay:0,suggestions:results,
    onSearch:({trigger,query})=>{setCalls(prev=>[...prev,{trigger,query}]);setResults(trigger==='@'?[person]:[team]);},
    onSelect:({suggestion})=>setCalls(prev=>[...prev,{selected:suggestion===person?'person':'team'}])}),
  h('output',null,JSON.stringify(calls))
 );
}
function App(){
 const [tipId,setTipId]=useState('provided-tip');
 const [tipMounted,setTipMounted]=useState(true);
 const mountEditor=(seeded)=>{const container=document.getElementById('editor-host'); window.editorRoot ??= createRoot(container); window.editorRoot.render(wrap(h(Editor,{seeded,key:seeded?'seeded':'live'})));};
 return h('main',null,
  h('div',{style:{display:'flex',gap:'25px'}},
   h(FloatLabel,null,h(InputText,{id:'float-text',placeholder:'Username example'}),h('label',{htmlFor:'float-text'},'Username')),
   h(FloatLabel,null,h(InputTextarea,{id:'float-textarea',placeholder:'Message example'}),h('label',{htmlFor:'float-textarea'},'Message')),
   h(InputText,{id:'plain-field',placeholder:'Always visible'})),
  h('p',{id:'hint-one'},'Persistent description one'),
  h('p',{id:'hint-two'},'Persistent description two'),
  h('p',{id:'external'},'Later description'),
  h('button',{id:'described-target','aria-describedby':'hint-one hint-two',onKeyDown:e=>{if(e.key==='F2')setTipId('updated-tip');if(e.key==='F3')setTipMounted(false);}},'Tooltip target'),
  h('button',{id:'generated-target'},'Generated tooltip target'),
  h('button',{id:'borrowed-target','aria-describedby':'borrowed-tip hint-one'},'Borrowed tooltip target'),
  h('button',{id:'unrelated'},'Unrelated button'),
  tipMounted && h(Tooltip,{id:tipId,target:'#described-target',content:'Transient help',event:'focus',closeOnEscape:true,showDelay:0,hideDelay:0}),
  h(Tooltip,{target:'#generated-target',content:'Generated help',event:'focus',showDelay:0,hideDelay:0}),
  h(Tooltip,{id:'borrowed-tip',target:'#borrowed-target',content:'Borrowed help',event:'focus',showDelay:0,hideDelay:0}),
  h('button',{id:'open-mention',onClick:()=>mountEditor(false)},'Open mention'),
  h('button',{id:'seed-mention',onClick:()=>mountEditor(true)},'Seed mention'),
  h('div',{id:'editor-host'})
 );
}
createRoot(document.getElementById('app')).render(wrap(h(App)));
`;

const opacity = (locator) => locator.evaluate((el) => Number(getComputedStyle(el, '::placeholder').opacity));
const tokens = async (target) => (await target.getAttribute('aria-describedby'))?.trim().split(/\s+/) || [];
const wait = (page) => page.waitForTimeout(70);
async function verify(page, url, mode, scheme) {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const text = page.locator('#float-text');
    const textarea = page.locator('#float-textarea');
    const plain = page.locator('#plain-field');
    await text.waitFor();
    const float = { idle: [await opacity(text), await opacity(textarea)], plain: await opacity(plain), focused: [], afterBlur: [] };
    for (const field of [text, textarea]) {
        await field.focus();
        float.focused.push(await opacity(field));
        await plain.focus();
        float.afterBlur.push(await opacity(field));
    }

    const target = page.locator('#described-target');
    const tooltip = page.locator('.p-tooltip');
    await target.focus();
    await tooltip.waitFor();
    const before = { id: await tooltip.getAttribute('id'), tokens: await tokens(target), accessible: await page.getByRole('tooltip').count() };
    await page.keyboard.press('F2');
    await tooltip.and(page.locator('#updated-tip')).waitFor();
    await wait(page);
    const afterIdChange = await tokens(target);
    await target.evaluate((el) => el.setAttribute('aria-describedby', (el.getAttribute('aria-describedby') || '') + ' external'));
    await page.keyboard.press('Escape');
    await tooltip.waitFor({ state: 'hidden' });
    const afterEscape = await tokens(target);
    const focusKept = await target.evaluate((el) => document.activeElement === el);
    await page.locator('#unrelated').focus();
    await target.focus();
    await tooltip.waitFor();
    await page.keyboard.press('F3');
    await tooltip.waitFor({ state: 'hidden' });
    const afterUnmount = await tokens(target);
    const generated = page.locator('#generated-target');
    await generated.focus();
    await tooltip.waitFor();
    const newId = await tooltip.getAttribute('id');
    const generatedWhileOpen = await tokens(generated);
    await page.locator('#unrelated').focus();
    await tooltip.waitFor({ state: 'hidden' });
    const generatedAfterBlur = await tokens(generated);
    const borrowed = page.locator('#borrowed-target');
    await borrowed.focus();
    await tooltip.waitFor();
    const borrowedWhileOpen = await tokens(borrowed);
    await page.locator('#unrelated').focus();
    await tooltip.waitFor({ state: 'hidden' });
    const borrowedAfterBlur = await tokens(borrowed);

    const aria = { before, afterIdChange, afterEscape, focusKept, afterUnmount, newId, generatedWhileOpen, generatedAfterBlur, borrowedWhileOpen, borrowedAfterBlur };
    const beforeMentionErrors = errors.slice();
    assert.deepEqual(beforeMentionErrors, [], 'no unrelated browser errors before Mention');
    await page.locator('#open-mention').click();
    const editor = page.locator('#editor-host textarea');
    await editor.waitFor();
    await editor.pressSequentially('@a', { delay: 30 });
    await page.getByText('Alice Person', { exact: true }).click();
    await wait(page);
    const mention = { first: (await editor.count()) ? await editor.inputValue() : null, second: null, calls: [] };
    if (mention.first === '@AlicePerson ') {
        await editor.pressSequentially('#o', { delay: 30 });
        const team = page.getByText('ops-room', { exact: true });
        mention.teamVisible = await team.waitFor({ timeout: 1000 }).then(
            () => true,
            () => false
        );
        mention.beforeTeam = { value: await editor.inputValue(), calls: JSON.parse(await page.locator('#editor-host output').textContent()) };
        if (mention.teamVisible) {
            mention.teamHighlighted = (await team.getAttribute('data-p-highlight')) === 'true';
            await page.keyboard.press('Enter');
        }
        await wait(page);
        mention.second = (await editor.count()) ? await editor.inputValue() : null;
        if (await editor.count()) mention.calls = JSON.parse(await page.locator('#editor-host output').textContent());
    }

    if (mention.second === '@AlicePerson #ops-room ') {
        await page.locator('#seed-mention').click();
        await editor.waitFor();
        mention.seededStartsClean = (await editor.inputValue()) === '' && !(await page.getByText('Alice Person', { exact: true }).isVisible());
    }

    if (mode !== 'v10-static' && process.env.MANTLE_TEST_ACCESSIBLE_FIELDS_STRICT === '1') {
        assert.ok(mention.seededStartsClean, 'preloaded suggestion records render safely before a trigger');
        assert.deepEqual(float.idle, [0, 0]);
        assert.deepEqual(float.afterBlur, [0, 0]);
        assert.deepEqual(float.focused, [1, 1]);
        assert.equal(float.plain, 1);
        assert.equal(before.accessible, 1);
        assert.deepEqual(before.tokens, ['hint-one', 'hint-two', 'provided-tip']);
        assert.deepEqual(afterIdChange, ['hint-one', 'hint-two', 'updated-tip']);
        assert.deepEqual(afterEscape, ['hint-one', 'hint-two', 'external']);
        assert.deepEqual(afterUnmount, afterEscape);
        assert.ok(focusKept);
        assert.match(newId, /^mantle_tooltip_/);
        assert.deepEqual(generatedWhileOpen, [newId]);
        assert.deepEqual(generatedAfterBlur, []);
        assert.deepEqual(borrowedWhileOpen, ['borrowed-tip', 'hint-one']);
        assert.deepEqual(borrowedAfterBlur, borrowedWhileOpen);
        assert.equal(mention.first, '@AlicePerson ');
        assert.equal(mention.second, '@AlicePerson #ops-room ');
        assert.ok(mention.teamHighlighted, 'autoHighlight survives the asynchronous results refresh while the list is already open');
        assert.ok(mention.calls.some((item) => item.trigger === '@' && item.query === 'a') && mention.calls.some((item) => item.trigger === '#' && item.query === 'o'));
        assert.deepEqual(
            mention.calls.filter((item) => item.selected).map((item) => item.selected),
            ['person', 'team']
        );
        assert.deepEqual(errors, []);
    }
    return { mode, scheme, float, aria, mention, errors };
}
await runPackedAuraBrowser({ fixture, verify, name: 'accessible-fields' });
