import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packageRoot = path.resolve(process.argv[2]);
const requireFromPackage = createRequire(path.join(packageRoot, 'package.json'));
const requireFromApp = createRequire(path.join(path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd()), 'package.json'));
const { build } = await import(pathToFileURL(requireFromApp.resolve('vite')).href);
const { chromium } = requireFromApp('playwright-core');
const Chrome = [process.env.MANTLE_TEST_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium'].find((file) => file && existsSync(file));
assert.ok(Chrome, 'Set MANTLE_TEST_BROWSER to an installed Chromium executable.');
const { createElement: h } = requireFromPackage('react');
const { renderToString } = requireFromPackage('react-dom/server');
const { Button } = requireFromPackage(path.join(packageRoot, 'button'));
const ssrContent = renderToString(h(Button, { id: 'ssr-button', label: 'Server button' }));
const stylesheets = new Map(
    await Promise.all(['aura', 'aura-button-dialog', 'components', 'lara-light-blue', 'lara-light-blue.fonts', 'fluent-light'].map(async (name) => ['/' + name + '.css', await readFile(path.join(packageRoot, 'themes', name + '.css'))]))
);
const temp = await mkdtemp(path.join(path.resolve(process.env.MANTLE_TEST_VITE_FROM || process.cwd()), 'v11-theme-browser-'));

const fixture = String.raw`
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@mantle-ui/react';
import { MantleProvider } from '@mantle-ui/react/api';
RUNTIME_IMPORT
const check = (condition, message) => { if (!condition) throw new Error(message); };
const color = (element) => getComputedStyle(element).backgroundColor;
const wait = (ms = 50) => new Promise(resolve => setTimeout(resolve, ms));
const eventually = async (predicate) => {
    for (let retry = 0; retry < 60; retry++) {
        if (predicate()) return true;
        await wait();
    }
    return false;
};
const opaque = (value) => !!value && !['transparent', 'rgba(0, 0, 0, 0)'].includes(value);
const rootContainer = document.querySelector('#app');
const root = createRoot(rootContainer);
(async () => {
    const first = document.body.dataset.firstPaint;
    INITIALIZE
    const [{ Dialog }, { Tree }, { TreeSelect }, { InputText }, { ListBox }, { DataTable }, { Column }] = await Promise.all([
        import('@mantle-ui/react/dialog'), import('@mantle-ui/react/tree'), import('@mantle-ui/react/treeselect'), import('@mantle-ui/react/inputtext'), import('@mantle-ui/react/listbox'),
        import('@mantle-ui/react/datatable'), import('@mantle-ui/react/column')
    ]);
    const listBoxOptions = Array.from({ length: 200 }, (_, index) => 'Item ' + index);
    function VirtualList() {
        const [value, setValue] = useState();
        return h('section', null,
            h(ListBox, {
                id: 'listbox-virtual-fixture', options: listBoxOptions, value, onChange: (event) => setValue(event.value),
                virtualScrollerOptions: { itemSize: 38, style: { height: '100%' } }, listStyle: { height: '250px' }
            }),
            h('output', { id: 'listbox-selected-value' }, value));

    }
    const nodes = [{ key: 'p', label: 'Parent', children: [{ key: 'c', label: 'Child' }] }];
    const tableRows = [{ id: 1, name: 'Apple' }, { id: 2, name: 'Mango' }, { id: 3, name: 'Banana' }];
    function MultipleTable({ cellSelection }) {
        const [selection, setSelection] = useState([]);
        return h('section', { id: cellSelection ? 'drag-cells' : 'drag-rows' },
            h(DataTable, { value: tableRows, dataKey: 'id', selection, onSelectionChange: (event) => setSelection(event.value), selectionMode: 'multiple', cellSelection, dragSelection: true },
                h(Column, { field: 'id', header: 'ID' }), h(Column, { field: 'name', header: 'Name' })),
            h('output', null, String(selection.length)));
    }
    function DialogFixture() {
        const [visible, setVisible] = useState(true);
        return h(Dialog, { visible, onHide: () => setVisible(false), header: 'Lazy Dialog', modal: true, focusOnShow: false }, 'Portaled content');
    }
    const render = (theme) => flushSync(() => root.render(h(MantleProvider, { themeMode: 'controlled', value: { cssTransition: false, theme } },
        h(Button, { id: 'fixture-button', label: 'Client button' }),
        h(DialogFixture),
        h(Tree, { value: nodes, expandedKeys: { p: true }, onToggle() {} }),
        h(TreeSelect, { options: nodes, expandedKeys: { p: true }, onToggle() {} }),
        h(VirtualList),
        h(MultipleTable, { cellSelection: false }),
        h(MultipleTable, { cellSelection: true }),
        h(InputText, { id: 'fluent-disabled', disabled: true, value: 'Disabled value' }),
        h(InputText, { id: 'fluent-readonly', readOnly: true, value: 'Read only value' }))));
    render(INITIAL_THEME);
    for (let retry = 0; retry < 20 && !document.querySelector('[role=dialog]'); retry++) await wait();
    const dialog = document.querySelector('[role=dialog]');
    const button = document.querySelector('#fixture-button');
    check(dialog && !rootContainer.contains(dialog), 'Dialog must render into a portal outside the React root');
    check(await eventually(() => opaque(color(dialog)) && opaque(color(button)) && color(button) !== 'rgb(240, 240, 240)'), 'Dialog and Button must have visibly painted theme backgrounds');
    button.focus();
    check(document.activeElement === button && button.matches(':focus-visible'), 'Button must be keyboard-focusable');
    const style = getComputedStyle(button);
    check(style.outlineStyle !== 'none' || style.boxShadow !== 'none', 'Button keyboard focus must be visible');
    document.body.dataset.buttonColor = color(button);
    document.body.dataset.dialogColor = color(dialog);
    if (!location.search.includes('subset')) {
        const rootStyle = getComputedStyle(button);
        const flex = rootStyle.getPropertyValue('--gray-900').trim();
        check(flex !== '' && rootStyle.getPropertyValue('--surface-hover').trim() !== '', 'Mantle Flex root variables must be restored');
        const tree = rootContainer.querySelector('.p-tree .p-treenode-children');
        check(tree && parseFloat(getComputedStyle(tree).paddingLeft) > 0, 'Tree child indentation must survive structural style injection');
        rootContainer.querySelector('.p-treeselect-trigger').click();
        for (let retry = 0; retry < 20 && !document.querySelector('.p-treeselect-panel .p-treenode-children'); retry++) await wait();
        const selectTree = document.querySelector('.p-treeselect-panel .p-treenode-children');
        if (selectTree) {
            check(parseFloat(getComputedStyle(selectTree).paddingLeft) > 0, 'TreeSelect child indentation must survive Tree structural style injection');
        } else {
            const toggler = document.querySelector('.p-treeselect-panel .p-tree-toggler');
            check(toggler, 'TreeSelect must open its portaled tree');
            toggler.click();
            await wait();
            const expanded = document.querySelector('.p-treeselect-panel .p-treenode-children');
            check(expanded && parseFloat(getComputedStyle(expanded).paddingLeft) > 0, 'Expanded TreeSelect subtree must have indentation');
        }
        rootContainer.querySelector('.p-treeselect-trigger').click();
        const virtualList = rootContainer.querySelector('#listbox-virtual-fixture .p-virtualscroller');
        const options = () => [...virtualList.querySelectorAll('[role=option]')];
        check(virtualList.clientHeight === 250 && options().length > 0 && options().length < 200, 'Documented ListBox viewport must render a virtual range');
        virtualList.scrollTop = 840;
        for (let retry = 0; retry < 20 && options()[0]?.textContent === 'Item 0'; retry++) await wait();
        const option = options()[0];
        check(option && Number(option.textContent.split(' ').at(-1)) > 0, 'ListBox scrolling must render options from the next range');
        check(virtualList.querySelector('.p-virtualscroller-content').style.transform !== '', 'Virtualized ListBox must translate its mounted content into the scrolling viewport');
        if (location.search.includes('fluent')) {
            const disabled = getComputedStyle(document.querySelector('#fluent-disabled'));
            const readonly = getComputedStyle(document.querySelector('#fluent-readonly'));
            const paint = () => [disabled.backgroundColor, disabled.borderTopColor, disabled.color, disabled.opacity].join('/');
            check(await eventually(() => paint() === 'rgb(243, 242, 241)/rgb(243, 242, 241)/rgb(161, 159, 157)/1'), 'Fluent disabled InputText paint: ' + paint());
            check(readonly.color !== disabled.color && readonly.backgroundColor !== disabled.backgroundColor, 'Fluent read-only InputText must keep regular paint');
        }
    }
    ASSERT_MODE
    document.body.dataset.result = 'passed';
})().catch((error) => { document.body.dataset.result = error.message; });
`;

const staticFixture = fixture
    .replace('RUNTIME_IMPORT', '')
    .replace('INITIALIZE', "check(opaque(first), 'SSR Button must be painted before app script');")
    .replace('INITIAL_THEME', 'undefined')
    .replace('ASSERT_MODE', "check(color(button) === first, 'Client paint must match SSR paint'); check(!document.querySelector('style[data-mantle-theme]'), 'Unexpected runtime theme stylesheet');");
const runtimeFixture = fixture
    .replace('RUNTIME_IMPORT', "import { Aura, definePreset } from '@mantle-ui/react/themes';")
    .replace('INITIALIZE', "const options = { darkModeSelector: '.pilot-dark' };")
    .replace('INITIAL_THEME', '{ preset: Aura, options }')
    .replace(
        'ASSERT_MODE',
        "button.blur(); const dialogBefore = color(dialog); document.body.classList.add('pilot-dark'); check(await eventually(() => dialogBefore !== color(dialog)), 'Dark mode must update portaled Dialog'); const Brand = definePreset(Aura, {components:{button:{root:{background:'#aa2244'}}}}); render({preset:Brand,options}); check(await eventually(() => color(button) === 'rgb(170, 34, 68)'), 'Switching preset must update Button');"
    );

const legacyRuntimeFixture = fixture
    .replace('RUNTIME_IMPORT', "import { LaraLightBlue } from '@mantle-ui/react/themes/lara-light-blue';")
    .replace('INITIALIZE', '')
    .replace('INITIAL_THEME', '{ preset: LaraLightBlue }')
    .replace('ASSERT_MODE', "check(!!document.querySelector('style[data-mantle-theme]'), 'Named entry must opt into runtime theming');");

const fluentRuntimeFixture = legacyRuntimeFixture.replaceAll('LaraLightBlue', 'FluentLight').replaceAll('lara-light-blue', 'fluent-light');

const runBrowser = async (browser, url, dark) => {
    const page = await browser.newPage({ colorScheme: dark ? 'dark' : 'light' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
        await page.goto(url);
        await page.waitForFunction(() => document.body.dataset.result);
        const result = await page.evaluate(() => ({ ...document.body.dataset }));
        assert.equal(result.result, 'passed', JSON.stringify({ result, errors }));

        if (!new URL(url).search.includes('subset')) {
            const dialog = page.getByRole('dialog');
            await dialog.getByRole('button', { name: /close/i }).click();
            await dialog.waitFor({ state: 'hidden' });

            const listbox = page.locator('#listbox-virtual-fixture .p-virtualscroller');
            await listbox.scrollIntoViewIfNeeded();
            const point = await listbox.evaluate((element) => {
                const viewport = element.getBoundingClientRect();
                const x = viewport.x + viewport.width / 2;
                const y = viewport.y + viewport.height / 2;
                const target = document.elementFromPoint(x, y)?.closest('[role=option]');

                return { x, y, name: target?.textContent?.trim() };
            });
            assert.ok(point.name && Number(point.name.split(' ').at(-1)) > 0, 'Scrolled virtual option must actually be visible under the pointer');
            await page.mouse.click(point.x, point.y);
            await page.waitForFunction((wanted) => document.querySelector('#listbox-selected-value')?.textContent === wanted, point.name, { timeout: 3500 });
            const options = listbox.getByRole('listbox');
            await options.focus();
            await options.press('Home');
            await options.press('Enter');
            await page.waitForFunction(() => document.querySelector('#listbox-selected-value')?.textContent === 'Item 0', undefined, { timeout: 3500 });

            for (const id of ['drag-rows', 'drag-cells']) {
                const table = page.locator('#' + id);
                const cell = table.locator('tbody tr:nth-child(-n+2) td:nth-child(2)');
                await table.evaluate((element) => element.scrollIntoView({ block: 'center' }));
                const start = await cell.first().boundingBox();
                const end = await cell.last().boundingBox();
                await page.mouse.move(start.x + 12, start.y + start.height / 2);
                await page.mouse.down();
                await page.mouse.move(end.x + 12, end.y + end.height / 2, { steps: 10 });
                const helper = page.locator('[p-datatable-drag-selection-helper]');
                assert.equal(await helper.evaluate((element) => getComputedStyle(element).pointerEvents), 'none');
                await page.mouse.up();
                await page.waitForFunction((id) => document.querySelector('#' + id + ' output')?.textContent === '2', id);
                assert.equal(await helper.count(), 0, 'Selection helper must be removed after dragging');
            }
        }

        return result;
    } catch (error) {
        if (errors.length) throw new Error(errors.join('\n'), { cause: error });
        throw error;
    } finally {
        await page.close();
    }
};

const browser = await chromium.launch({ executablePath: Chrome, headless: true });

try {
    const measurements = {};
    for (const [mode, source] of Object.entries({
        static: staticFixture,
        subset: staticFixture,
        runtime: runtimeFixture,
        'legacy-static': staticFixture,
        'legacy-runtime': legacyRuntimeFixture,
        'fluent-static': staticFixture,
        'fluent-runtime': fluentRuntimeFixture
    })) {
        const entry = path.join(temp, mode + '.mjs');
        await writeFile(entry, source);
        const { output } = await build({
            configFile: false,
            root: temp,
            logLevel: 'error',
            resolve: { dedupe: ['react', 'react-dom'], alias: [{ find: '@mantle-ui/react', replacement: packageRoot }] },
            build: { write: false, rollupOptions: { input: entry } }
        });
        const chunks = new Map(output.filter((item) => item.type === 'chunk').map((item) => ['/' + item.fileName, item.code]));
        const initialScript = output.find((item) => item.isEntry).fileName;
        const server = createServer(async (request, response) => {
            if (request.url.split('?')[0] === '/') {
                const style = { static: 'aura', subset: 'aura-button-dialog', 'legacy-static': 'lara-light-blue', 'fluent-static': 'fluent-light' }[mode];
                const css = style ? '<link rel="stylesheet" href="/' + style + '.css">' : '';
                response.setHeader('content-type', 'text/html');
                response.end(
                    '<!doctype html><html><head><style>*,*::before,*::after{transition:none!important;animation-duration:0s!important}</style>' +
                        css +
                        '</head><body><aside>' +
                        ssrContent +
                        '</aside><div id="app"></div><script>document.body.dataset.firstPaint=getComputedStyle(document.querySelector("#ssr-button")).backgroundColor</script><script type="module" src="/' +
                        initialScript +
                        '"></script></body></html>'
                );
            } else if (stylesheets.has(request.url)) {
                response.setHeader('content-type', 'text/css');
                response.end(stylesheets.get(request.url));
            } else if (/^\/resources\/themes\/[a-z0-9-]+\/fonts\/[\w.\-]+\.woff2?$/i.test(request.url)) {
                try {
                    const data = await readFile(path.join(packageRoot, request.url.slice(1)));
                    response.setHeader('content-type', 'font/woff2');
                    response.end(data);
                } catch {
                    response.writeHead(404).end();
                }
            } else if (chunks.has(request.url)) {
                response.setHeader('content-type', 'text/javascript');
                response.end(chunks.get(request.url));
            } else {
                response.writeHead(404).end();
            }
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        try {
            for (const dark of mode.includes('runtime') ? [false] : [false, true]) {
                const label = dark ? mode + '-dark' : mode;
                const result = await runBrowser(browser, 'http://127.0.0.1:' + server.address().port + '/?' + mode, dark);
                measurements[label] = result;
                console.log(label + ' packaged browser checks passed');
            }
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    }
    assert.notEqual(measurements.static.firstPaint, measurements['static-dark'].firstPaint, 'Light and dark must have distinct first-paint colors');
    assert.equal(measurements.static.firstPaint, measurements.subset.firstPaint);
    assert.equal(measurements['static-dark'].firstPaint, measurements['subset-dark'].firstPaint);
    assert.equal(measurements['legacy-static'].firstPaint, measurements['legacy-static-dark'].firstPaint, 'Fixed legacy light theme must remain light');
    assert.equal(measurements['legacy-static'].buttonColor, measurements['legacy-runtime'].buttonColor);
    assert.equal(measurements['legacy-static'].dialogColor, measurements['legacy-runtime'].dialogColor);
} finally {
    await browser.close();
    await rm(temp, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
}
