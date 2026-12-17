process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createRequire } = require('node:module');
const path = require('node:path');
const { JSDOM } = createRequire(require.resolve('jest-environment-jsdom'))('jsdom');

const packageDir = path.resolve(process.argv[2] || 'dist');
const consumerDir = fs.mkdtempSync(path.join(process.cwd(), '.cjs-consumer-'));
const dom = new JSDOM('<div id="root"></div><button id="trigger">Open overlay</button>');
let root;
let act;

try {
    const scope = path.join(consumerDir, 'node_modules', '@mantle-ui');

    fs.mkdirSync(scope, { recursive: true });
    fs.symlinkSync(packageDir, path.join(scope, 'react'), 'junction');
    global.window = dom.window;
    global.document = dom.window.document;
    global.IS_REACT_ACT_ENVIRONMENT = true;

    const requirePackage = createRequire(path.join(consumerDir, 'consumer.cjs'));
    const React = requirePackage('react');
    const { createRoot } = requirePackage('react-dom/client');
    const { default: config, locale, addLocale } = requirePackage('@mantle-ui/react/api');
    const { OverlayPanel } = requirePackage('@mantle-ui/react/overlaypanel');
    const overlay = React.createRef();

    act = React.act;
    assert.equal(typeof locale, 'function');
    assert.equal(typeof addLocale, 'function');
    assert.equal(typeof config.zIndex.overlay, 'number');

    root = createRoot(document.querySelector('#root'));
    act(() => {
        root.render(React.createElement(OverlayPanel, { ref: overlay }, 'CommonJS overlay'));
    });
    act(() => {
        overlay.current.show(null, document.querySelector('#trigger'));
    });

    const panel = document.querySelector('.p-overlaypanel');

    assert.ok(panel, 'OverlayPanel should open without MantleProvider');
    assert.equal(panel.textContent, 'CommonJS overlay');
    assert.ok(Number(panel.style.zIndex) >= config.zIndex.overlay);
} finally {
    try {
        if (root) {
            act(() => root.unmount());
        }
    } finally {
        dom.window.close();
        fs.rmSync(consumerDir, { recursive: true, force: true });
    }
}
