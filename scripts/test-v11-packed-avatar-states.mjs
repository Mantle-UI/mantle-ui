/* Supplemental, screenshot-backed Avatar and AvatarGroup state coverage on the packed release. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { assertPackedFrames } from './fixtures/packed-browser-coverage.mjs';
import { runPackedAuraBrowser } from './fixtures/run-packed-aura-browser.mjs';

const folder = process.env.MANTLE_TEST_SCREENSHOTS;
assert.ok(folder, 'Set MANTLE_TEST_SCREENSHOTS to a local evidence directory');
const browser = process.env.MANTLE_TEST_BROWSER;
assert.ok(browser && existsSync(browser) && !/edge|msedge/i.test(browser), 'Set an explicit, non-Edge Chromium executable');
assert.match(process.env.MANTLE_TEST_ARCHIVE_SHA256 || '', /^[a-f0-9]{64}$/i);
await mkdir(folder, { recursive: true });

const fixture = [
    "import { createElement as h, useRef, useState, version } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import { version as domVersion } from 'react-dom';",
    "import { MantleProvider } from '@mantle-ui/react/api';",
    "import { Avatar } from '@mantle-ui/react/avatar';",
    "import { AvatarGroup } from '@mantle-ui/react/avatargroup';",
    'IMPORT_PRESET',
    String.raw`
const photo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#356ac5"/></svg>');
const broken = 'data:image/png;base64,NotARealImage';
const badFallback = 'data:image/png;base64,BadSecondaryImage';
const icon = h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true }, h('path', { fill: 'currentColor', d: 'M8 1a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 7c4 0 6 2 6 5H2c0-3 2-5 6-5Z' }));
const eventCounts = { callback: [], secondary: [] };
const style = document.createElement('style');
style.textContent = '#avatar-audit { width:660px; padding:24px; background:var(--audit-canvas); color:var(--audit-text); box-sizing:border-box;font:14px/1.5 system-ui } .audit-row { display:flex; align-items:center; min-height:80px; gap:20px } .audit-group { width:192px; min-height:72px; } .audit-box { min-height:72px; } .audit-plain-group { display:flex; gap:9px; min-height:36px } .audit-title { font-weight:600; } .audit-box button { appearance:none; color-scheme:light; background:#ececf0; color:#141418; font:inherit; border:1px solid #888; padding:4px 8px }';
document.head.append(style);
function Fixture() {
    const [stage, setStage] = useState(0);
    const [uses, setUses] = useState(0);
    const [callbackSrc, setCallbackSrc] = useState(broken);
    const [secondarySrc, setSecondarySrc] = useState(broken);
    const activate = () => setUses(count => count + 1);
    const groupRef = useRef(null);
    const plainRef = useRef(null);
    window.avatarGroupRefs = { styled: groupRef, unstyled: plainRef };
    const group = dir => h(AvatarGroup, { id: 'group-' + dir, dir, className: 'audit-group', ref: dir === 'ltr' ? groupRef : undefined, role: 'group', 'aria-label': 'Styled avatars ' + dir, ptOptions: { mergeSections: true, mergeProps: true }, pt: { root: () => ({ 'data-group-pt': 'styled', className: 'audit-pt-root' }) } },
        stage > 0 && h(Avatar, { id: dir + '-a', label: 'A', shape: 'circle' }),
        stage > 1 && h(Avatar, { id: dir + '-b', label: 'B', size: 'large', shape: 'circle' }),
        stage > 1 && h(Avatar, { id: dir + '-c', label: 'C', size: 'xlarge', shape: 'circle' })
    );
    return h('section', { id: 'avatar-audit', 'data-react': version, 'data-react-dom': domVersion },
        h('div', { className: 'audit-title' }, 'Avatar representations'),
        h('div', { className: 'audit-row' },
            h(Avatar, { id: 'plain-empty', label: '' }),
            h(Avatar, { id: 'icon-fallback', image: stage > 0 ? photo : broken, icon, imageAlt: 'Restored photo', shape: 'circle' }),
            h(Avatar, { id: 'label-fallback', image: broken, label: 'LF', icon, shape: 'circle' }),
            h(Avatar, { id: 'valid-fallback', image: broken, imageFallback: photo, imageAlt: 'Valid fallback', size: 'large' }),
            h(Avatar, { id: 'error-callback', image: callbackSrc, imageAlt: 'Callback recovery', label: 'Never auto-rendered', onImageError: event => {
                eventCounts.callback.push(event.target.getAttribute('src'));
                setCallbackSrc(photo);
            } }),
            h(Avatar, { id: 'bad-fallback', image: secondarySrc, imageFallback: badFallback, imageAlt: 'Secondary recovery', label: 'SF', onImageError: event => {
                // Capture requested URL after Avatar handles the event. Stop the fixture if it keeps reassigning the same bad fallback.
                eventCounts.secondary.push(event.target.getAttribute('src'));
                if (eventCounts.secondary.length >= 3) {
                    setSecondarySrc(photo);
                }
            } }),
            h(Avatar, { id: 'template', label: 'J', template: props => h('strong', { 'data-template': 'function' }, props.label + '!') }, h('span', { 'data-template-child': 'yes' }, '+')),
            h(Avatar, { id: 'node-template', template: h('strong', { 'data-template': 'node' }, 'N') }),
            h(Avatar, { id: 'avatar-action', label: 'A', role: 'button', tabIndex: 0, 'aria-label': 'Open profile', onClick: activate, onKeyDown: event => {
                if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
                if (event.key === 'Enter' && !event.repeat) event.currentTarget.click();
            }, onKeyUp: event => {
                if (event.key === ' ') event.currentTarget.click();
            } })
        ),
        h('div', { className: 'audit-row' }, group('ltr'), group('rtl')),
        h(AvatarGroup, { id: 'group-plain', ref: plainRef, unstyled: true, className: 'audit-plain-group', 'aria-label': 'Consumer-styled collection', pt: { root: { 'data-group-pt': 'unstyled' } } },
            h(Avatar, { unstyled: true, label: 'P' }), h(Avatar, { unstyled: true, label: 'Q' })
        ),
        h('div', { className: 'audit-box' },
            h('button', { id: 'stage', onClick: () => setStage(current => current + 1) }, 'Add group members'),
            h('button', { id: 'recover-secondary', onClick: () => setSecondarySrc(photo) }, 'Recover failed fallback'),
            h('output', { id: 'uses' }, String(uses))
        )
    );
}
window.avatarErrorCounts = eventCounts;
createRoot(document.querySelector('#app')).render(h(MantleProvider, { themeMode: 'controlled', value: { theme:PRESET, cssTransition:false } }, h(Fixture)));
`
].join('\n');

const frameNames = ['fallbacks-empty', 'keyboard-focus', 'recovered-single', 'mixed-stacking', 'focused-on-canvas'];
const px = value => Number.parseFloat(value) || 0;

async function groupGeometry(page, dir, count) {
    const group = page.locator('#group-' + dir);
    const children = group.locator(':scope > .p-avatar');
    assert.equal(await children.count(), count);
    return children.evaluateAll((elements, dir) => {
        const rects = elements.map(element => element.getBoundingClientRect());
        const pairs = rects.slice(1).map((current, index) => {
            const previous = rects[index];
            const overlap = dir === 'ltr' ? previous.right - current.left : current.right - previous.left;
            const x = (Math.max(previous.left, current.left) + Math.min(previous.right, current.right)) / 2;
            const y = Math.max(previous.top, current.top) + Math.min(previous.height, current.height) / 2;
            return { overlap, upper: document.elementFromPoint(x, y)?.closest('.p-avatar')?.id };
        });
        return { widths: rects.map(rect => rect.width), pairs };
    }, dir);
}

async function verify(page, url, mode, scheme, theme) {
    const errors = [];
    const findings = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const audit = page.locator('#avatar-audit');
    const action = page.getByRole('button', { name: 'Open profile' });
    await action.waitFor();
    assert.match(await audit.getAttribute('data-react'), /^19\./);
    assert.match(await audit.getAttribute('data-react-dom'), /^19\./);

    const canvas = await action.evaluate(element => {
        const source = getComputedStyle(element);
        const host = getComputedStyle(document.body);
        const token = name => source.getPropertyValue(name).trim();
        const colorScheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        const background = token('--mantle-surface-ground') || (colorScheme === 'dark' ? '#18181b' : '#f8fafc');
        const foreground = token('--mantle-text-color') || (colorScheme === 'dark' ? '#fafafa' : '#18181b');
        const canvas = document.querySelector('#avatar-audit');
        canvas.style.setProperty('--audit-canvas', background);
        canvas.style.setProperty('--audit-text', foreground);
        return { hostBackground: host.backgroundColor, hostColor: host.color, computed: getComputedStyle(canvas).backgroundColor, background, foreground };
    });
    const frames = {};
    const capture = async state => {
        const name = [theme, mode, scheme, state].join('-') + '.png';
        const image = await audit.screenshot({ animations: 'disabled', scale: 'css', path: join(folder, name) });
        frames[state] = { name, sha256: createHash('sha256').update(image).digest('hex') };
    };

    await page.locator('#icon-fallback svg').waitFor();
    assert.equal(await page.locator('#icon-fallback img').count(), 0);
    assert.equal(await page.locator('#plain-empty').textContent(), '');
    assert.equal(await page.locator('#label-fallback .p-avatar-text').textContent(), 'LF');
    assert.equal(await page.locator('#label-fallback svg').count(), 0);
    assert.equal(await page.locator('#template [data-template]').textContent(), 'J!');
    assert.equal(await page.locator('#template [data-template-child]').textContent(), '+');
    assert.equal(await page.locator('#node-template [data-template]').textContent(), 'N');
    await Promise.all(['Valid fallback', 'Callback recovery'].map(name => page.getByRole('img', { name }).evaluate(img => img.decode())));
    assert.equal(await page.evaluate(() => window.avatarErrorCounts.callback.length), 1);
    const empty = await Promise.all(['ltr', 'rtl'].map(dir => groupGeometry(page, dir, 0)));
    const groupApi = await page.evaluate(() => {
        const styled = document.querySelector('#group-ltr');
        const plain = document.querySelector('#group-plain');
        return {
            styledRef: window.avatarGroupRefs.styled.current.getElement() === styled,
            plainRef: window.avatarGroupRefs.unstyled.current.getElement() === plain,
            styledClassMerge: ['p-avatar-group', 'audit-group', 'audit-pt-root'].every(name => styled.classList.contains(name)),
            styledPt: styled.getAttribute('data-group-pt'),
            styledLabel: styled.getAttribute('aria-label'),
            plainClasses: Array.from(plain.classList),
            plainChildren: Array.from(plain.children, child => [child.textContent, child.classList.contains('p-avatar')]),
            plainPt: plain.getAttribute('data-group-pt'),
            plainGap: getComputedStyle(plain).columnGap
        };
    });
    assert.deepEqual(groupApi, {
        styledRef: true, plainRef: true, styledClassMerge: true, styledPt: 'styled', styledLabel: 'Styled avatars ltr',
        plainClasses: ['audit-plain-group'], plainChildren: [['P', false], ['Q', false]], plainPt: 'unstyled', plainGap: '9px'
    });
    await capture('fallbacks-empty');

    const ring = () => action.evaluate(el => {
        const css = getComputedStyle(el);
        return { focused: el.matches(':focus-visible'), outline: css.outlineStyle, width: css.outlineWidth, color: css.outlineColor, shadow: css.boxShadow, background: css.backgroundColor };
    });
    const rest = await ring();
    await page.keyboard.press('Tab');
    const focused = await ring();
    assert.equal(focused.focused, true);
    assert.notDeepEqual(focused, rest);
    const transparent = focused.color === 'rgba(0, 0, 0, 0)' || focused.color === 'transparent';
    const visibleOutline = px(focused.width) > 0 && !['none', 'hidden'].includes(focused.outline) && !transparent;
    const visibleShadow = focused.shadow !== 'none' && !focused.shadow.startsWith('rgba(0, 0, 0, 0)');
    if (!visibleOutline && !visibleShadow && focused.background === rest.background) findings.push({ kind: 'actionable-avatar-focus-not-painted', focused, rest });
    await capture('keyboard-focus');
    for (const key of ['Enter', 'Space']) await page.keyboard.press(key);
    await action.click();
    assert.equal(await page.locator('#uses').textContent(), '3');

    const beforeRecovery = await page.locator('#bad-fallback').evaluate(avatar => ({
        callbacks: window.avatarErrorCounts.secondary.length,
        finalLabel: avatar.querySelector('.p-avatar-text')?.textContent ?? null,
        imagePresent: Boolean(avatar.querySelector('img'))
    }));
    if (beforeRecovery.callbacks > 2) findings.push({ kind: 'avatar-invalid-secondary-retried', callbacks: beforeRecovery.callbacks });
    if (beforeRecovery.callbacks <= 2 && (beforeRecovery.callbacks !== 2 || beforeRecovery.finalLabel !== 'SF' || beforeRecovery.imagePresent)) {
        findings.push({ kind: 'avatar-invalid-secondary-not-degraded-to-label', ...beforeRecovery });
    }
    await page.locator('#recover-secondary').click();
    await page.getByRole('img', { name: 'Secondary recovery' }).evaluate(img => img.decode());
    const callbacks = await page.evaluate(() => window.avatarErrorCounts);

    const stage = page.locator('#stage');
    await stage.click();
    await page.getByRole('img', { name: 'Restored photo' }).evaluate(img => img.decode());
    assert.equal(await page.locator('#icon-fallback svg').count(), 0);
    const singles = await Promise.all(['ltr', 'rtl'].map(dir => groupGeometry(page, dir, 1)));
    assert.ok(singles.every(group => group.widths[0] > 0 && group.pairs.length === 0));
    await capture('recovered-single');

    await stage.click();
    const mixed = await Promise.all(['ltr', 'rtl'].map(dir => groupGeometry(page, dir, 3)));
    for (const [index, dir] of ['ltr', 'rtl'].entries()) {
        const { widths, pairs } = mixed[index];
        assert.ok(widths[0] < widths[1] && widths[1] < widths[2], 'Mixed Avatar sizes remain distinct');
        assert.ok(pairs[0].overlap > 0 && pairs[1].overlap > 0, 'Adjacent Avatars overlap in ' + dir);
        assert.deepEqual(pairs.map(pair => pair.upper), [dir + '-b', dir + '-c'], 'Later avatars paint over earlier peers in ' + dir);
    }
    await capture('mixed-stacking');
    await page.keyboard.press('Shift+Tab');
    assert.equal((await ring()).focused, true);
    await capture('focused-on-canvas');
    assert.deepEqual(errors, []);
    assert.ok(await page.locator('#group-ltr').evaluate(element => window.avatarGroupRefs.styled.current.getElement() === element), 'Group instance stays mounted when children change');
    return { canvas, frames, empty, singles, mixed, groupApi, rest, focused, errorEvents: { controlled: callbacks.callback.length, invalidSecondary: callbacks.secondary.length }, findings };
}

const report = await runPackedAuraBrowser({ fixture, verify, name: 'avatar-state-matrix', pageOptions: { viewport: { width: 850, height: 580 } } });
assertPackedFrames(report, frameNames, row => row.frames);
const parity = [];
for (const base of report.filter(row => row.mode === 'static')) {
    const runtime = report.find(row => row.mode === 'runtime' && row.theme === base.theme && row.scheme === base.scheme && row.engine === base.engine);
    assert.ok(runtime, 'Cannot pair ' + base.theme + ' ' + base.scheme);
    const differingImages = frameNames.filter(name => base.frames[name].sha256 !== runtime.frames[name].sha256);
    parity.push({
        theme: base.theme,
        scheme: base.scheme,
        sameCanvas: base.canvas.computed === runtime.canvas.computed,
        sameFocusPaint: JSON.stringify(base.focused) === JSON.stringify(runtime.focused),
        sameGeometry: JSON.stringify(base.mixed) === JSON.stringify(runtime.mixed),
        differingImages
    });
}
const findings = report.flatMap(({ theme, mode, scheme, findings }) => findings.map(finding => ({ theme, mode, scheme, ...finding })));
const summary = { contexts: report.length, screenshots: report.length * frameNames.length, parity, findings };
if (process.env.MANTLE_TEST_OUTPUT) await writeFile(process.env.MANTLE_TEST_OUTPUT + '.summary.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ contexts: summary.contexts, screenshots: summary.screenshots, differingPairs: parity.filter(row => row.differingImages.length).length, findings: findings.length }));
if (process.env.MANTLE_TEST_AVATAR_OBSERVE !== '1') {
    assert.equal(findings.length, 0, 'Avatar focus visibility or fallback lifecycle failures; see report');
    assert.ok(parity.every(row => row.sameCanvas && row.sameFocusPaint && row.sameGeometry && row.differingImages.length === 0), 'Avatar CSS/runtime evidence differs; see report');
}
