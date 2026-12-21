/* Run in an isolated npm consumer with React 17 and the Mantle tarball installed. */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');

assert.ok(process.argv[2], 'Pass the directory of the isolated npm consumer');
const consumer = resolve(process.argv[2]);
const requireConsumer = createRequire(resolve(consumer, 'package.json'));
const React = requireConsumer('react');
const { renderToString } = requireConsumer('react-dom/server');
const { Galleria } = requireConsumer('@mantle-ui/react/galleria');
assert.ok(requireConsumer.resolve('@mantle-ui/react/galleria').startsWith(resolve(consumer, 'node_modules')));
assert.match(React.version, /^17\./);
const html = renderToString(
    React.createElement(Galleria, {
        value: ['First', 'Second'],
        showIndicators: true,
        showThumbnails: false,
        item: (name) => React.createElement('span', null, name)
    })
);
assert.match(html, /role="tablist"/);
assert.match(html, /role="tab"[^>]+aria-selected="true"/);
assert.match(html, /aria-controls="[^"]+_item_0"/);
console.log('Packed Galleria renders its selected tab under React ' + React.version);
