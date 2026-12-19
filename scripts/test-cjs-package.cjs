process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');
const { JSDOM } = createRequire(require.resolve('jest-environment-jsdom'))('jsdom');

const packageDir = path.resolve(process.argv[2] || 'dist');
const consumerDir = fs.mkdtempSync(path.join(process.cwd(), '.cjs-consumer-'));
const dom = new JSDOM('<div id="root"></div><button id="trigger">Open overlay</button>');

function click(selector) {
    const trigger = document.querySelector(selector);

    assert.ok(trigger, `Missing trigger: ${selector}`);
    trigger.click();
}

try {
    const scope = path.join(consumerDir, 'node_modules', '@mantle-ui');

    fs.mkdirSync(scope, { recursive: true });
    fs.symlinkSync(packageDir, path.join(scope, 'react'), 'junction');
    global.window = dom.window;
    global.document = dom.window.document;
    Object.defineProperty(global, 'navigator', { configurable: true, value: dom.window.navigator });
    global.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
    global.IS_REACT_ACT_ENVIRONMENT = true;

    const requirePackage = createRequire(path.join(consumerDir, 'consumer.cjs'));
    const { act, createElement: h, createRef } = requirePackage('react');
    const { createRoot } = requirePackage('react-dom/client');
    const { default: config, locale, addLocale } = requirePackage('@mantle-ui/react/api');
    const { Column } = requirePackage('@mantle-ui/react/column');
    const { DataTable } = requirePackage('@mantle-ui/react/datatable');
    const { Dialog } = requirePackage('@mantle-ui/react/dialog');
    const { Dropdown } = requirePackage('@mantle-ui/react/dropdown');
    const { OverlayPanel } = requirePackage('@mantle-ui/react/overlaypanel');
    const overlay = createRef();

    assert.equal(typeof locale, 'function');
    assert.equal(typeof addLocale, 'function');

    const scenarios = [
        {
            name: 'Dropdown',
            element: h(Dropdown, { options: ['CommonJS option'] }),
            open: () => click('.p-dropdown-trigger'),
            panel: '.p-dropdown-panel',
            zIndex: 'overlay',
            verify: (panel) => assert.equal(panel.querySelector('[role="option"]')?.textContent, 'CommonJS option')
        },
        {
            name: 'Dialog',
            element: h(Dialog, { visible: true, header: 'CommonJS dialog', onHide: () => {} }),
            panel: '.p-dialog-mask',
            zIndex: 'modal',
            verify: (panel) => assert.ok(panel.querySelector('[role="dialog"]')?.textContent.includes('CommonJS dialog'))
        },
        {
            name: 'DataTable filter menu',
            element: h(DataTable, { value: [{ name: 'Ada' }], filterDisplay: 'menu' }, h(Column, { field: 'name', header: 'Name', filter: true })),
            open: () => click('thead button[aria-haspopup]'),
            panel: '.p-column-filter-overlay',
            zIndex: 'overlay',
            verify: (panel) => assert.ok(panel.querySelector('input'))
        },
        {
            name: 'OverlayPanel',
            element: h(OverlayPanel, { ref: overlay }, 'CommonJS overlay'),
            open: () => overlay.current.show(null, document.querySelector('#trigger')),
            panel: '.p-overlaypanel',
            zIndex: 'overlay',
            verify: (panel) => assert.equal(panel.textContent, 'CommonJS overlay')
        }
    ];

    for (const scenario of scenarios) {
        const root = createRoot(document.querySelector('#root'));

        try {
            act(() => root.render(scenario.element));

            if (scenario.open) {
                act(scenario.open);
            }

            const panel = document.querySelector(scenario.panel);
            const baseZIndex = config.zIndex[scenario.zIndex];

            assert.ok(panel, `${scenario.name} should open without MantleProvider`);
            assert.equal(typeof baseZIndex, 'number');
            assert.ok(Number(panel.style.zIndex) >= baseZIndex, `${scenario.name} should use the default z-index`);
            scenario.verify(panel);
        } catch (cause) {
            throw new Error(`${scenario.name} failed in the CommonJS consumer`, { cause });
        } finally {
            act(() => root.unmount());
        }
    }
} finally {
    dom.window.close();
    fs.rmSync(consumerDir, { recursive: true, force: true });
}
