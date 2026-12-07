/* Browser visuals and public navigation state transitions on the packed release.
 * Set MANTLE_TEST_SCREENSHOTS to save per-state PNGs and MANTLE_TEST_THEMES for a matrix.
 */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const fixture = `
import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MantleProvider} from '@mantle-ui/react/api';
import {TabView, TabPanel} from '@mantle-ui/react/tabview';
import {Accordion, AccordionTab} from '@mantle-ui/react/accordion';
import {PanelMenu} from '@mantle-ui/react/panelmenu';
IMPORT_PRESET
const shim = document.createElement('style');
shim.textContent = 'body{margin:0} .fixture{max-width:760px;margin:auto;padding:20px} .fixture section{padding:10px;margin-bottom:10px} #tabs,#short-tabs{width:335px;max-width:100%} #menus{max-width:415px}';
document.head.append(shim);
function App() {
    const [active, setActive] = useState(0);
    const [command, setCommand] = useState('');
    const tabNames = ['Summary report','Unavailable report','Details report','Billing report','Support report','Security report','Archive report'];
    return h('div',{className:'fixture'},
        h('section',{id:'tabs','aria-label':'Scrollable tabs'},
            h(TabView, {scrollable:true, activeIndex:active, onTabChange:event=>setActive(event.index)},
                ...tabNames.map((name,index)=>h(TabPanel,{key:name,header:name,disabled:index===1},h('p',null,name+' panel'))))),
        h('section',{id:'short-tabs','aria-label':'Non-overflowing scrollable tabs'},
            h(TabView,{scrollable:true},h(TabPanel,{header:'First'},'First panel'),h(TabPanel,{header:'Last'},'Last panel'))),
        h('section',{id:'accordions','aria-label':'Nested accordions'},
            h(Accordion,{activeIndex:0,id:'outer'},
                h(AccordionTab,{headerTemplate:()=>h('span',{'data-custom-heading':''},'Account notices')},
                    h(Accordion,{id:'inner'},
                        h(AccordionTab,{header:'Delivery'},'Delivery notices'),
                        h(AccordionTab,{header:'Locked',disabled:true},'Never shown'),
                        h(AccordionTab,{header:'History'},'Notification history'))),
                h(AccordionTab,{header:'Preferences'},'Preference defaults'))),
        h('section',{id:'menus','aria-label':'Single expansion menu'},
            h(PanelMenu,{model:[
                {label:'Workspace',items:[{label:'Open Files',command:()=>setCommand('Open Files')}]},
                {label:'Restricted',disabled:true,items:[{label:'Secret'}]},
                {label:'Reports',items:[{label:'Export report',command:()=>setCommand('Export report')}]}
            ]}),
            h('output',{'aria-label':'Last action'},command))
    );
}
createRoot(document.getElementById('app')).render(h(MantleProvider,{themeMode:'controlled',value:{theme:PRESET,cssTransition:false}},h(App)));
`;

async function checkFocused(control) {
    assert.ok(await control.evaluate((element) => element === document.activeElement || element.contains(document.activeElement)), 'Expected keyboard focus on ' + (await control.textContent()));
}

async function examineScrolledTab(area, tab) {
    const areaBounds = await area.boundingBox();
    const geometry = await tab.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element.querySelector('.p-tabview-title') ?? element);
        const title = range.getBoundingClientRect();
        const header = element.getBoundingClientRect();
        const viewport = element.closest('.p-tabview-nav-content');
        const nav = viewport.querySelector('.p-tabview-nav');
        const probes = [title.left - 5, title.right + 5].filter((x) => x > header.left + 3 && x < header.right - 3 && element.contains(document.elementFromPoint(x, title.y + title.height / 2)));

        return {
            probes: probes.map((x) => ({ x, y: title.y + title.height / 2 })),
            color: getComputedStyle(element).color,
            navBackground: getComputedStyle(viewport.parentElement).backgroundColor,
            navWidth: nav.getBoundingClientRect().width,
            scrollWidth: viewport.scrollWidth,
            scrollLeft: viewport.scrollLeft
        };
    });
    assert.ok(geometry.probes.length > 0, 'Expected visible sampling space beside the selected tab glyphs');
    const png = await area.screenshot({ animations: 'disabled' });
    return area.evaluate(
        async (_, { encoded, bounds, geometry }) => {
            const img = new Image();
            img.src = 'data:image/png;base64,' + encoded;
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);
            const pixels = geometry.probes.map(({ x, y }) => [...ctx.getImageData(Math.round(x - bounds.x), Math.round(y - bounds.y), 1, 1).data]);
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = geometry.color;
            ctx.fillRect(0, 0, 1, 1);
            const foreground = [...ctx.getImageData(0, 0, 1, 1).data];
            const luminance = (rgb) =>
                rgb
                    .slice(0, 3)
                    .map((value) => value / 255)
                    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
                    .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
            const contrast = Math.min(
                ...pixels.map((background) => {
                    const alpha = foreground[3] / 255;
                    const fg = luminance(foreground.slice(0, 3).map((value, i) => value * alpha + background[i] * (1 - alpha)));
                    const bg = luminance(background);
                    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
                })
            );
            return { ...geometry, pixels, contrast };
        },
        { encoded: png.toString('base64'), bounds: areaBounds, geometry }
    );
}

async function examineArrowPaint(button) {
    const png = await button.screenshot({ animations: 'disabled' });

    return button.evaluate(async (element, encoded) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + encoded;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        const background = [...ctx.getImageData(7, Math.floor(image.height / 2), 1, 1).data];
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = getComputedStyle(element).color;
        ctx.fillRect(0, 0, 1, 1);
        const foreground = [...ctx.getImageData(0, 0, 1, 1).data];
        const luminance = (rgb) =>
            rgb
                .slice(0, 3)
                .map((value) => value / 255)
                .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
                .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
        const fg = luminance(foreground);
        const bg = luminance(background);
        return { foreground, background, contrast: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05) };
    }, png.toString('base64'));
}

async function checkTabLabelVisible(page, label) {
    await page.waitForFunction((name) => {
        const scroller = document.querySelector('#tabs .p-tabview-nav-content');
        const text = [...scroller.querySelectorAll('.p-tabview-title')].find((item) => item.textContent === name);
        const box = text?.getBoundingClientRect();
        const viewport = scroller.getBoundingClientRect();

        return box && box.left >= viewport.left - 1 && box.right <= viewport.right + 1;
    }, label);
}

async function verifyScrollButtons({ scroller, next, previous, direction, portrait, tabs, theme, scheme }) {
    const sign = direction === 'rtl' ? -1 : 1;
    const position = () => scroller.evaluate((element) => ({ raw: element.scrollLeft, extent: element.scrollWidth - element.clientWidth }));
    const readControls = () =>
        scroller.evaluate((element) => {
            const { left, right } = element.getBoundingClientRect();
            const root = element.parentElement;
            const rect = (selector) => {
                const box = root.querySelector(selector)?.getBoundingClientRect();
                return box && { left: box.left, right: box.right };
            };
            return { left, right, previous: rect('.p-tabview-nav-prev'), next: rect('.p-tabview-nav-next') };
        });
    const checkPlacement = async () => {
        const controls = await readControls();
        if (controls.previous) {
            assert.ok(direction === 'rtl' ? controls.previous.left >= controls.right - 1 : controls.previous.right <= controls.left + 1, JSON.stringify(controls));
        }
        if (controls.next) {
            assert.ok(direction === 'rtl' ? controls.next.right <= controls.left + 1 : controls.next.left >= controls.right - 1, JSON.stringify(controls));
        }
    };
    const settle = () =>
        scroller.evaluate(
            (element) =>
                new Promise((resolve) => {
                    let latest = element.scrollLeft;
                    let stable = 0;
                    function frame() {
                        const current = element.scrollLeft;
                        stable = Math.abs(current - latest) < 0.1 ? stable + 1 : 0;
                        latest = current;
                        if (stable >= 6) {
                            resolve();
                        } else {
                            requestAnimationFrame(frame);
                        }
                    }
                    requestAnimationFrame(frame);
                })
        );
    async function move(button, forwards) {
        const before = await position();
        await button.click();
        await scroller.page().waitForFunction(
            ({ before, sign, forwards }) => {
                const offset = (document.querySelector('#tabs .p-tabview-nav-content').scrollLeft - before) * sign;
                return forwards ? offset > 3 : offset < -3;
            },
            { before: before.raw, sign, forwards }
        );
        await settle();
        await checkPlacement();
        return position();
    }

    assert.equal(await previous.count(), 0, 'Previous is hidden at the logical start');
    await checkPlacement();
    const middle = await move(next, true);
    assert.ok(middle.raw * sign > 0 && middle.raw * sign < middle.extent - 1);
    await previous.waitFor();
    await next.hover();
    const hoveredArrow = await examineArrowPaint(next);
    if ((theme === 'aura' && scheme === 'dark') || theme === 'lara-dark-cyan') {
        assert.ok(hoveredArrow.contrast >= 3, 'Hovered scroll arrow must stay readable: ' + JSON.stringify(hoveredArrow));
    }
    await portrait('tabs-pointer-overflow-middle', tabs, [previous, next]);
    let end = middle;
    for (let attempt = 0; attempt < 12 && (await next.count()); attempt++) {
        end = await move(next, true);
    }
    await next.waitFor({ state: 'hidden' });
    assert.ok(end.raw * sign >= end.extent - 2, JSON.stringify(end));
    await portrait('tabs-pointer-overflow-end', tabs, [previous]);

    const returning = await move(previous, false);
    assert.ok(returning.raw * sign < end.raw * sign - 3 && returning.raw * sign > 0);
    await next.waitFor();
    let start = returning;
    for (let attempt = 0; attempt < 12 && (await previous.count()); attempt++) {
        start = await move(previous, false);
    }
    await previous.waitFor({ state: 'hidden' });
    assert.ok(Math.abs(start.raw) <= 1, JSON.stringify(start));
    await next.waitFor();
    await portrait('tabs-pointer-returned-start', tabs, [next]);
    return { middle, end, returning, start, hoveredArrow };
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const snapshots = {};
    let frames = 0;
    page.on('pageerror', (error) => errors.push(error.message));
    const direction = process.env.MANTLE_TEST_DIRECTION ?? 'ltr';
    assert.ok(['ltr', 'rtl'].includes(direction));
    await page.goto(url);
    await page.evaluate((dir) => {
        document.documentElement.dir = dir;
    }, direction);

    const portrait = async (label, area, targets) => {
        await page.evaluate(() => document.fonts.ready);
        snapshots[label] = await Promise.all(
            targets.map((target) =>
                target.evaluate((element) => {
                    const style = getComputedStyle(element);
                    const { width, height } = element.getBoundingClientRect();
                    const parent = getComputedStyle(element.parentElement);
                    return {
                        color: style.color,
                        background: style.backgroundColor,
                        border: [style.borderBottomWidth, style.borderBottomColor, style.borderBottomStyle],
                        outline: [style.outlineWidth, style.outlineColor, style.outlineStyle],
                        shadow: style.boxShadow,
                        opacity: style.opacity,
                        size: [Math.round(width), Math.round(height)],
                        parentBackground: parent.backgroundColor
                    };
                })
            )
        );
        if (process.env.MANTLE_TEST_SCREENSHOTS) {
            const folder = process.env.MANTLE_TEST_SCREENSHOTS;
            await mkdir(folder, { recursive: true });
            await area.screenshot({ path: join(folder, [theme, scheme, mode, direction, label].join('-') + '.png'), animations: 'disabled' });
            frames++;
        }
    };

    const tabs = page.locator('#tabs');
    const tab = (name) => tabs.getByRole('tab', { name, exact: true });
    const first = tab('Summary report');
    const disabled = tab('Unavailable report');
    const final = tab('Archive report');
    const tabScroller = tabs.locator('.p-tabview-nav-content');
    const next = tabs.getByRole('button', { name: 'Next Page', exact: false });
    const previous = tabs.getByRole('button', { name: 'Previous Page', exact: false });
    await first.waitFor();
    await tabs.evaluate((area) => {
        const tabView = area.querySelector('.p-tabview');
        const nav = area.querySelector('.p-tabview-nav-container');

        // Transparent legacy presets intentionally let the application surface show.
        // Match that surface only for transparent presets, never hide missing opaque paint.
        if (getComputedStyle(nav).backgroundColor === 'rgba(0, 0, 0, 0)') {
            area.style.backgroundColor = getComputedStyle(tabView).getPropertyValue('--mantle-surface-ground').trim();
        }
    });
    assert.equal(await first.getAttribute('aria-selected'), 'true');
    assert.equal(await disabled.getAttribute('aria-disabled'), 'true');
    await next.waitFor();
    assert.ok(await tabScroller.evaluate((element) => element.scrollWidth > element.clientWidth), 'Tab strip must actually overflow');
    await portrait('tabs-initial-overflow', tabs, [first, disabled, next]);
    const scrollProof = await verifyScrollButtons({ scroller: tabScroller, next, previous, direction, portrait, tabs, theme, scheme });
    await first.focus();
    await page.keyboard.press('End');
    await checkFocused(final);
    await checkTabLabelVisible(page, 'Archive report');
    await portrait('tabs-end-focused', tabs, [final, tabScroller]);
    await page.keyboard.press('Enter');
    assert.equal(await final.getAttribute('aria-selected'), 'true');
    await tabs.getByText('Archive report panel', { exact: true }).waitFor();
    await portrait('tabs-end-selected', tabs, [final, tabs.getByText('Archive report panel', { exact: true })]);
    const scrolledTab = await examineScrolledTab(tabs, final);
    if (process.env.MANTLE_TEST_TABVIEW_PAINT_OBSERVE !== '1') {
        assert.ok(scrolledTab.navWidth + 2 >= scrolledTab.scrollWidth, 'Navigation must span the scrolled content: ' + JSON.stringify(scrolledTab));
    }
    if (process.env.MANTLE_TEST_TABVIEW_PAINT_OBSERVE !== '1' && ((theme === 'aura' && scheme === 'dark') || theme === 'lara-dark-cyan')) {
        assert.ok(scrolledTab.contrast >= 4.5, 'Selected overflow tab must remain readable: ' + JSON.stringify(scrolledTab));
    }
    await page.keyboard.press('Home');
    await checkFocused(first);
    await checkTabLabelVisible(page, 'Summary report');

    const shortTabs = page.locator('#short-tabs');
    const shortGeometry = await shortTabs.locator('.p-tabview-nav-content').evaluate((element) => {
        const headers = [...element.querySelectorAll('[role=tab]')].map((tab) => tab.getBoundingClientRect().top);
        return { overflow: element.scrollWidth - element.clientWidth, headerOffset: Math.abs(headers[0] - headers[1]) };
    });
    assert.ok(shortGeometry.overflow <= 1 && shortGeometry.headerOffset <= 1, 'The same scrollable component should not create overflow or wrap short content: ' + JSON.stringify(shortGeometry));

    const accordions = page.locator('#accordions');
    const account = accordions.getByRole('button', { name: 'Account notices', exact: true });
    const history = accordions.getByRole('button', { name: 'History', exact: true });
    const delivery = accordions.getByRole('button', { name: 'Delivery', exact: true });
    const locked = accordions.getByRole('button', { name: 'Locked', exact: true });
    assert.equal(await account.getAttribute('aria-expanded'), 'true');
    await account.locator('[data-custom-heading]').waitFor();
    await delivery.focus();
    await page.keyboard.press('End');
    await checkFocused(history);
    await page.keyboard.press('Space');
    assert.equal(await history.getAttribute('aria-expanded'), 'true');
    assert.equal(await account.getAttribute('aria-expanded'), 'true');
    assert.equal(await locked.getAttribute('aria-expanded'), 'false');
    await portrait('accordion-nested-expanded', accordions, [account, locked, history]);
    await page.keyboard.press('Home');
    await checkFocused(delivery);
    await page.keyboard.press('Enter');
    await accordions.getByText('Delivery notices', { exact: true }).waitFor();
    assert.equal(await history.getAttribute('aria-expanded'), 'false');
    await account.click();
    await accordions.getByText('Delivery notices', { exact: true }).waitFor({ state: 'hidden' });
    await portrait('accordion-custom-header-closed', accordions, [account]);
    await account.click();
    await delivery.waitFor();
    assert.equal(await delivery.getAttribute('aria-expanded'), 'false', 'Nested content remounts in its initial state');
    await portrait('accordion-nested-remounted', accordions, [account, delivery]);

    const menus = page.locator('#menus');
    const workspace = menus.getByRole('button', { name: 'Workspace', exact: true });
    const reports = menus.getByRole('button', { name: 'Reports', exact: true });
    const restricted = menus.getByRole('button', { name: 'Restricted', exact: true });
    await workspace.press('Enter');
    await menus.getByText('Open Files', { exact: true }).waitFor();
    await portrait('menu-first-expanded', menus, [workspace, restricted, reports]);
    await workspace.focus();
    await page.keyboard.press('End');
    await checkFocused(reports);
    await page.keyboard.press('Space');
    await menus.getByText('Open Files', { exact: true }).waitFor({ state: 'hidden' });
    const exportReport = menus.getByText('Export report', { exact: true });
    await exportReport.waitFor();
    assert.equal(await restricted.getAttribute('aria-expanded'), 'false');
    await exportReport.hover();
    await portrait('menu-next-expanded-hover', menus, [workspace, reports, exportReport]);
    await exportReport.click();
    await menus.getByText('Export report', { exact: true }).last().waitFor();
    assert.equal(await menus.locator('output').textContent(), 'Export report');
    assert.deepEqual(errors, []);
    return {
        mode,
        scheme,
        direction,
        frames,
        scrolledTab,
        scrollProof,
        shortGeometry,
        checks: [
            'Scrollable TabView real buttons progress through both logical edges without covering labels, End/Home, activation and disabled tab',
            'Nested Accordion custom heading, Home/End, mutually exclusive inner panels and child remount to initial state',
            'Keyboard and pointer PanelMenu single expansion, disabled branch and command'
        ],
        snapshots
    };
}

await runPackedAuraBrowser({ fixture, verify, name: 'visual-navigation', pageOptions: { viewport: { width: 980, height: 850 } } });
