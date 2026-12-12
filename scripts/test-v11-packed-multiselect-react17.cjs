/* Smoke test without browser globals in a real React 17 consumer of the tarball. */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');

assert.ok(process.argv[2], 'Pass the directory of the isolated npm consumer');
const consumer = resolve(process.argv[2]);
const requireConsumer = createRequire(resolve(consumer, 'package.json'));
const React = requireConsumer('react');
const { renderToString } = requireConsumer('react-dom/server');
const { MultiSelect } = requireConsumer('@mantle-ui/react/multiselect');
const { MantleProvider } = requireConsumer('@mantle-ui/react/api');
const { Aura } = requireConsumer('@mantle-ui/react/themes');
assert.ok(requireConsumer.resolve('@mantle-ui/react/multiselect').startsWith(resolve(consumer, 'node_modules')));
assert.match(React.version, /^17\./);
assert.equal(typeof document, 'undefined');

const native = (config) => renderToString(React.createElement(MultiSelect, { options: ['First', 'Second'], value: ['First'], ...config }));
const diagnostics = [];
const originalError = console.error;
let collapsed;
let generatedInline;
let explicitInline;
let tokenized;

try {
    console.error = (...args) => diagnostics.push(args.map(String).join(' '));
    collapsed = native({});
    generatedInline = native({ inline: true });
    explicitInline = native({ inline: true, id: 'authored-wrapper', inputId: 'authored-input' });
    tokenized = renderToString(React.createElement(MantleProvider, { value: { theme: { preset: Aura } } }, React.createElement(MultiSelect, { inline: true, inputId: 'tokenized-input', options: ['First'] })));
} finally {
    console.error = originalError;
}

assert.deepEqual(diagnostics, []);
assert.match(collapsed, /role="combobox"/);
assert.doesNotMatch(collapsed, /aria-controls/);
assert.match(generatedInline, /role="listbox"/);
assert.doesNotMatch(generatedInline, /aria-controls|undefined-multi-selectbox/);
assert.match(explicitInline, /id="authored-wrapper"/);
assert.match(explicitInline, /<input[^>]+id="authored-input"[^>]+aria-controls="authored-input-multi-selectbox"/);
assert.match(explicitInline, /<ul[^>]+role="listbox"[^>]+id="authored-input-multi-selectbox"/);
assert.match(tokenized, /<input[^>]+id="tokenized-input"[^>]+aria-controls="tokenized-input-multi-selectbox"/);
assert.match(tokenized, /<ul[^>]+role="listbox"[^>]+id="tokenized-input-multi-selectbox"/);
console.log('Packed MultiSelect renders implicit and authored IDs safely in React ' + React.version);
