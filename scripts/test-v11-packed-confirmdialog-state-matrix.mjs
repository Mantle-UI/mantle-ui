/* Packed ConfirmDialog: default, declarative, headless, responsive, unstyled and RTL states. */
import assert from 'node:assert/strict';
import { mkdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
await access(chrome);
assert.equal(process.platform, 'win32');
process.env.MANTLE_TEST_BROWSER_ENGINE = 'chromium';
process.env.MANTLE_TEST_BROWSER = chrome;
const historical = process.env.MANTLE_TEST_V10_STATIC === '1';
const out = process.env.MANTLE_TEST_SCREENSHOTS;
await mkdir(out, { recursive: true });
const fixture = `
import {createElement as h,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ConfirmDialog,confirmDialog} from '@mantle-ui/react/confirmdialog';
import {MantleProvider} from '@mantle-ui/react/api';
import {Button} from '@mantle-ui/react/button';
IMPORT_PRESET
const owner = [];
const style = document.createElement('style');
style.textContent='body{margin:0}.stage{padding:18px;font:16px system-ui}.stage > button{margin:4px;padding:4px}.headless-fixture{padding:20px;min-width:220px;background:var(--mantle-dialog-background,var(--surface-overlay,#fff));color:var(--mantle-dialog-color,var(--text-color,#222))}';
document.head.append(style);
function Fixture() {
 const [visible, setVisible] = useState(false);
 const [pinned, setPinned] = useState(false);
 const [headless, setHeadless] = useState(false);
 const [unstyled, setUnstyled] = useState(false);
 const hooks = name => ({ accept: () => owner.push(name+':accept'), reject: () => owner.push(name+':reject'), onHide: state => owner.push(name+':hide:'+state) });
 const launch = (event, position='center') => {
  confirmDialog({group:'service',id:'service-dialog',target:event.currentTarget,position,header:'Service confirmation',message:'Proceed with this request?',acceptLabel:'Proceed',rejectLabel:'Decline', icon: 'mi mi-exclamation-triangle',defaultFocus:'accept',...hooks('service')});
 };
 const button = (identifier, text, click, attrs={}) => h('button',{id:identifier,onClick:click,...attrs},text);
 const pt = {root:{'data-pt':'root'},message:{'data-pt':'message'},rejectButton:{'data-pt':'reject'},acceptButton:{'data-pt':'accept'}};
 return h('section',{className:'stage'},
  button('before','Before',()=>owner.push('before')),
  button('service','Open service',e=>launch(e)),
  button('position','Open corner',e=>launch(e,'top-right')),
  button('controlled','Open controlled',()=>setVisible(true),{'aria-expanded':visible,'aria-controls':visible?'controlled-dialog':undefined}),
  button('pinned','Open nonmodal',()=>setPinned(true)),
  button('headless','Open headless',()=>setHeadless(true)),
  button('unstyled','Open unstyled',()=>setUnstyled(true)),
  button('after','Outside action',()=>owner.push('outside')),
  h(ConfirmDialog,{group:'service',id:'service-dialog',pt}),
  h(ConfirmDialog,{id:'controlled-dialog',group:'controlled',visible,header:'Controlled confirmation',message:'Controlled message',acceptLabel:'Save it',rejectLabel:'Skip it',defaultFocus:'reject',style:{width:'480px'},breakpoints:{'640px':'80vw'},...hooks('controlled'),onHide:reason=>{owner.push('controlled:hide:'+reason);setVisible(false);}}),
  h(ConfirmDialog,{id:'pinned-dialog',group:'pinned',header:'Nonmodal confirmation',message:'Keep working',visible:pinned,modal:false,closeOnEscape:false,closable:false,...hooks('pinned'),onHide:reason=>{owner.push('pinned:hide:'+reason);setPinned(false);}}),
  h(ConfirmDialog,{id:'headless-dialog',group:'headless',visible:headless,header:'Custom confirmation',message:'Provided message',onHide:reason=>{owner.push('headless:hide:'+reason);setHeadless(false);},content:({headerRef,contentRef,footerRef,hide,message})=>h('section',{className:'headless-fixture'},h('h2',{ref:headerRef},message.header),h('p',{ref:contentRef},message.message),h('footer',{ref:footerRef},h(Button,{label:'Custom accept',onClick:event=>{hide(event);owner.push('headless:custom-accept');}}),h(Button,{label:'Custom reject',outlined:true,onClick:event=>{hide(event);owner.push('headless:custom-reject');}})))}),
  h(ConfirmDialog,{id:'unstyled-dialog',group:'unstyled',unstyled:true,visible:unstyled,header:'Unstyled confirmation',message:'Native content',...hooks('unstyled'),onHide:reason=>{owner.push('unstyled:hide:'+reason);setUnstyled(false);},pt:{root:{'data-qa-unstyled':'yes'}}})
 );
}
window.getConfirmEvents=()=>owner;
const consumer = h('div',{dir:'ltr'},h(Fixture));
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false,ripple:false}},consumer));
`;
async function verify(page, url, mode, scheme, theme) {
    const findings = [],
        checks = [],
        images = [],
        observations = {},
        errors = [];
    const dark = theme === 'aura' ? scheme === 'dark' : /(^|-)dark(-|$)|^(arya|luna|vela)-/.test(theme);
    page.setDefaultTimeout(2800);
    page.on('pageerror', (e) => errors.push(e.message));
    const dialog = (id) => page.locator('#' + id + '-dialog');
    const open = async (id, trigger = id) => {
        await page.locator('#' + trigger).click();
        await dialog(id).waitFor();
        return dialog(id);
    };
    const elFocused = (el) => el.evaluate((n) => document.activeElement === n);
    const settle = () =>
        page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
    const snapshot = async (el, state) => {
        await settle();
        const file = theme + '-' + mode + '-' + scheme + '-' + state + '.png';
        await el.screenshot({ path: join(out, file), animations: 'disabled', caret: 'hide' });
        images.push(file);
    };
    const checksFor = async (name, test, { rtl = false, width = 900 } = {}) => {
        try {
            await page.setViewportSize({ width, height: 720 });
            await page.goto(url);
            if (rtl) await page.locator('#app > div').evaluate((e) => (e.dir = 'rtl'));
            await page.addStyleTag({ content: 'body{background:' + (dark ? '#121215;color:#f1f1f4' : '#f7f7f9;color:#202024') + '}' });
            await test();
            checks.push(name);
        } catch (e) {
            findings.push({ name, detail: e.message });
        }
    };
    const log = () => page.evaluate(() => window.getConfirmEvents());
    const hidden = (el) => el.waitFor({ state: 'hidden' });
    const sample = async (el) =>
        el.evaluate((e) => {
            const style = getComputedStyle(e),
                box = e.getBoundingClientRect();
            return { color: style.color, background: style.backgroundColor, direction: style.direction, font: style.fontFamily, border: style.borderRadius, size: [box.width, box.height] };
        });
    await checksFor('imperative default accept focus, tabindex cycle, Enter, and restore', async () => {
        const d = await open('service');
        const accept = d.getByRole('button', { name: 'Proceed' }),
            reject = d.getByRole('button', { name: 'Decline' });
        await settle();
        assert.ok(await elFocused(accept), 'Accept is the configured autofocus');
        observations.service = await sample(d);
        await snapshot(d, 'service-open');
        await page.keyboard.press('Tab');
        assert.ok(await d.evaluate((e) => e.contains(document.activeElement)), 'Tab stays within modal');
        await page.keyboard.press('Shift+Tab');
        assert.ok(await elFocused(accept), 'Reverse Tab reaches previously focused accept');
        await page.keyboard.press('Shift+Tab');
        assert.ok(await elFocused(reject), 'Reverse Tab reaches the reject button');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await hidden(d);
        assert.deepEqual(await log(), ['service:accept', 'service:hide:accept']);
        assert.ok(await elFocused(page.locator('#service')));
    });
    await checksFor('imperative escape and title close both cancel without either action and restore trigger', async () => {
        let d = await open('service');
        await settle();
        await page.keyboard.press('Escape');
        await hidden(d);
        assert.ok(await elFocused(page.locator('#service')));
        d = await open('service');
        const button = d.locator('.p-dialog-header-close, .p-dialog-close-button').first();
        await button.click();
        await hidden(d);
        assert.ok(await elFocused(page.locator('#service')));
        assert.deepEqual(await log(), ['service:hide:cancel', 'service:hide:cancel']);
    });
    await checksFor('modal accessibility name and PT; record historical imperative trigger relationship', async () => {
        const d = await open('service');
        const a = await d.evaluate((e) => {
            const t = document.getElementById('service'),
                id = e.getAttribute('aria-labelledby');
            return {
                role: e.getAttribute('role'),
                modal: e.getAttribute('aria-modal'),
                label: document.getElementById(id)?.textContent,
                trigger: [t.getAttribute('aria-expanded'), t.getAttribute('aria-controls')],
                pt: [e.dataset.pt, e.querySelector('[data-pt=message]')?.textContent, e.querySelector('[data-pt=accept]')?.textContent, e.querySelector('[data-pt=reject]')?.textContent]
            };
        });
        observations.a11y = a;
        assert.equal(a.modal, 'true');
        assert.equal(a.label, 'Service confirmation');
        assert.deepEqual(a.pt, ['root', 'Proceed with this request?', 'Proceed', 'Decline']);
        await d.getByRole('button', { name: 'Decline' }).click();
        await hidden(d);
        observations.closedTrigger = await page.locator('#service').evaluate((e) => [e.getAttribute('aria-expanded'), e.getAttribute('aria-controls')]);

        // Published v10 and v11 both use role=dialog and omit automatic imperative trigger attributes.
        // Record that known docs gap separately rather than weakening the modal/name/PT assertions.
        observations.knownAccessibilityGap = { role: a.role, openTrigger: a.trigger, closedTrigger: observations.closedTrigger };
    });
    await checksFor('controlled reject focus, Space/click, callback reasons, remount and trigger restoration', async () => {
        let d = await open('controlled');
        const reject = d.getByRole('button', { name: 'Skip it' });
        await settle();
        assert.ok(await elFocused(reject));
        assert.equal(await page.locator('#controlled').getAttribute('aria-expanded'), 'true');
        await snapshot(d, 'controlled-reject-focus');
        await page.keyboard.press('Space');
        await hidden(d);
        assert.equal(await page.locator('#controlled').getAttribute('aria-expanded'), 'false');
        assert.ok(await elFocused(page.locator('#controlled')));
        d = await open('controlled');
        await d.getByRole('button', { name: 'Save it' }).click();
        await hidden(d);
        assert.deepEqual(await log(), ['controlled:reject', 'controlled:hide:reject', 'controlled:accept', 'controlled:hide:accept']);
    });
    await checksFor('nonmodal pointer outside stays usable, close hidden and Escape opt-out', async () => {
        const d = await open('pinned');
        await settle();
        await snapshot(d, 'nonmodal');
        observations.nonmodal = await d.evaluate((e) => ({ aria: e.getAttribute('aria-modal'), roles: e.getAttribute('role'), parent: e.parentElement.className }));
        assert.equal(observations.nonmodal.aria, null);
        assert.equal(await d.locator('.p-dialog-header-close, .p-dialog-close-button').count(), 0);
        await page.keyboard.press('Escape');
        assert.ok(await d.isVisible());
        await page.locator('#after').click();
        assert.ok(await d.isVisible(), 'outside action does not dismiss a nonmodal confirmation by default');
        await d.getByRole('button', { name: 'Yes', exact: true }).click();
        await hidden(d);
        assert.deepEqual(await log(), ['outside', 'pinned:accept', 'pinned:hide:accept']);
    });
    await checksFor('headless message and manual action contracts', async () => {
        let d = await open('headless');
        assert.equal(await d.locator('h2').textContent(), 'Custom confirmation');
        assert.equal(await d.locator('p').textContent(), 'Provided message');
        await snapshot(d, 'headless');
        await d.getByRole('button', { name: 'Custom accept' }).click();
        await hidden(d);
        d = await open('headless');
        await d.getByRole('button', { name: 'Custom reject' }).click();
        await hidden(d);
        assert.deepEqual(await log(), ['headless:hide:cancel', 'headless:custom-accept', 'headless:hide:cancel', 'headless:custom-reject']);
    });
    await checksFor(
        'top-right placement from a subtree and default body portal attachment',
        async () => {
            const d = await open('service', 'position');
            const b = await d.boundingBox();
            observations.rtl = await d.evaluate((e) => ({
                dialog: getComputedStyle(e).direction,
                trigger: getComputedStyle(document.getElementById('position')).direction,
                body: document.body.contains(e),
                portaled: !document.getElementById('app').contains(e),
                acceptX: e.querySelector('.p-confirm-dialog-accept').getBoundingClientRect().x,
                rejectX: e.querySelector('.p-confirm-dialog-reject').getBoundingClientRect().x
            }));
            assert.ok(b && b.y < 35 && b.x + b.width > 865, 'Physical top-right placement uses viewport edges');
            await snapshot(d, 'positioned-scoped-rtl');
            assert.ok(observations.rtl.body && observations.rtl.portaled);
            assert.equal(observations.rtl.trigger, 'rtl');
            observations.scopedPortalRetainsDirection = observations.rtl.dialog === 'rtl';
        },
        { rtl: true }
    );
    await checksFor(
        'top-right placement follows supported document-level RTL in the body portal',
        async () => {
            await page.evaluate(() => (document.documentElement.dir = 'rtl'));
            const d = await open('service', 'position');
            const b = await d.boundingBox();
            observations.globalRTL = await d.evaluate((e) => ({
                dialog: getComputedStyle(e).direction,
                trigger: getComputedStyle(document.getElementById('position')).direction,
                body: document.body.contains(e),
                portaled: !document.getElementById('app').contains(e),
                acceptX: e.querySelector('.p-confirm-dialog-accept').getBoundingClientRect().x,
                rejectX: e.querySelector('.p-confirm-dialog-reject').getBoundingClientRect().x
            }));
            assert.ok(b && b.y < 35 && b.x < 35, 'Global RTL maps the named corner to the left inline edge');
            await snapshot(d, 'positioned-global-rtl');
            assert.ok(observations.globalRTL.body && observations.globalRTL.portaled);
            assert.equal(observations.globalRTL.trigger, 'rtl');
            assert.equal(observations.globalRTL.dialog, 'rtl');
            assert.ok(observations.globalRTL.acceptX < observations.globalRTL.rejectX, 'RTL reverses actual footer placement');
        },
        { rtl: true }
    );
    await checksFor(
        'breakpoints render narrow controlled width',
        async () => {
            const d = await open('controlled');
            const b = await d.boundingBox();
            observations.narrow = b?.width;
            assert.ok(b && Math.abs(b.width - 360) < 2, '450px at 80vw renders 360px, actual ' + b?.width);
            await snapshot(d, 'responsive-450');
        },
        { width: 450 }
    );
    await checksFor('unstyled opt-out still permits explicit PT and action callbacks', async () => {
        const d = await open('unstyled');
        observations.unstyled = await d.evaluate((e) => ({ pt: e.dataset.qaUnstyled, classes: e.className, button: e.querySelector('button').className }));
        await snapshot(d, 'unstyled');
        assert.equal(observations.unstyled.pt, 'yes');
        assert.ok(!observations.unstyled.classes.includes('p-dialog') && !observations.unstyled.classes.includes('p-confirm-dialog'));
        await d.getByRole('button', { name: 'No', exact: true }).click();
        await hidden(d);
        assert.deepEqual(await log(), ['unstyled:reject', 'unstyled:hide:reject']);
    });
    if (errors.length) findings.push({ name: 'browser errors', detail: errors.join('; ') });
    return { checks, images, findings, observations };
}
const report = await runPackedAuraBrowser({ fixture, verify, name: 'confirmdialog-api-matrix', useInstalledPackage: !historical, v10CssPath: process.env.MANTLE_TEST_PRIME_CSS, pageOptions: { viewport: { width: 900, height: 720 } } });
assert.deepEqual(
    report.flatMap((row) => row.findings.map((finding) => ({ theme: row.theme, mode: row.mode, scheme: row.scheme, ...finding }))),
    []
);
