// Run from a fresh React 17 consumer that installed the exact npm tarball.
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const load = createRequire(path.join(path.resolve(process.argv[2]), 'package.json'));
const React = load('react');
const { renderToString } = load('react-dom/server');
const { MantleProvider } = load('@mantle-ui/react/api');
const { InputSwitch } = load('@mantle-ui/react/inputswitch');
const { TriStateCheckbox } = load('@mantle-ui/react/tristatecheckbox');
const { Aura } = load('@mantle-ui/react/themes');

assert.equal(React.version, '17.0.2');
assert.equal(typeof globalThis.document, 'undefined');
const h = React.createElement;
const warnings = [];
const savedError = console.error;
console.error = (...parts) => warnings.push(parts.join(' '));
try {
    for (const [mode, theme] of [
        ['static', undefined],
        ['runtime', { preset: Aura }]
    ]) {
        const html = renderToString(
            h(
                MantleProvider,
                { themeMode: 'controlled', value: { theme } },
                h('main', null, h('label', { htmlFor: 'old-sw' }, 'Old switch'), h(InputSwitch, { inputId: 'old-sw', checked: false }), h('label', { htmlFor: 'old-tri' }, 'Old tri-state'), h(TriStateCheckbox, { inputId: 'old-tri', value: true }))
            )
        );
        assert.equal((html.match(/role="switch"/g) || []).length, 1);
        assert.equal((html.match(/role="checkbox"/g) || []).length, 1);
        assert.ok(html.includes('aria-checked="true"'));
        assert.ok(html.includes('id="old-sw"') && html.includes('id="old-tri"'));
        console.log('React 17 ' + mode + ' native roles and label targets');
    }
} finally {
    console.error = savedError;
}
assert.deepEqual(warnings, []);
