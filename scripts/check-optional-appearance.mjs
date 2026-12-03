import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

// Run against an extracted npm tarball or a production dist directory. Accept
// a Vite install from a consumer app to avoid a dev dependency in the library.
const [baselinePath, candidatePath] = process.argv.slice(2);
assert.ok(baselinePath && candidatePath, 'Pass the baseline and candidate package directories.');
const loadFrom = process.env.MANTLE_TEST_VITE_FROM || process.cwd();
const requireFromApp = createRequire(path.join(path.resolve(loadFrom), 'package.json'));
const { build } = await import(pathToFileURL(requireFromApp.resolve('vite')).href);
const tmp = await mkdtemp(path.join(tmpdir(), 'mantle-optional-appearance-'));
const moduleId = '@mantle-ui/react';
const externals = new Set(['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group']);
const base = "export { Button } from '@mantle-ui/react/button';";
const withProvider = base + "export { MantleProvider } from '@mantle-ui/react/api';";
const withOverlay = withProvider + "export const loadPanel = () => import('@mantle-ui/react/overlaypanel');";
const fixtures = {
    plain: base,
    provider: withOverlay,
    aura: withOverlay + "export { Aura } from '@mantle-ui/react/themes';"
};

const buildFixture = async (label, source, pkg, disabled) => {
    const entry = path.join(tmp, label + '.mjs');
    await writeFile(entry, source);
    const result = await build({
        configFile: false,
        logLevel: 'error',
        root: tmp,
        define: disabled ? { __MANTLE_UI_RUNTIME_APPEARANCE__: 'false' } : {},
        resolve: { alias: [{ find: moduleId, replacement: pkg }] },
        build: {
            write: false,
            minify: true,
            rollupOptions: {
                input: entry,
                preserveEntrySignatures: 'strict',
                external: (id) => externals.has(id)
            }
        }
    });
    const chunks = new Map(result.output.filter((item) => item.type === 'chunk').map((item) => [item.fileName, item]));
    const staticChunks = new Set();
    function visit(chunk) {
        if (staticChunks.has(chunk)) return;
        staticChunks.add(chunk);
        chunk.imports.forEach((name) => {
            if (chunks.has(name)) visit(chunks.get(name));
        });
    }
    [...chunks.values()].filter((item) => item.isEntry).forEach(visit);
    const fragmentCount = (chunkList) =>
        new Set(
            [...chunkList].flatMap((chunk) =>
                Object.entries(chunk.modules)
                    .filter(([id, info]) => /[\\/]themeappearance[\\/]/.test(id) && info.renderedLength > 0)
                    .map(([id]) => id)
            )
        ).size;
    return {
        initialJs: [...staticChunks].reduce((bytes, chunk) => bytes + Buffer.byteLength(chunk.code), 0),
        initialGzip: [...staticChunks].reduce((bytes, chunk) => bytes + gzipSync(chunk.code).length, 0),
        initialFragments: fragmentCount(staticChunks),
        allFragments: fragmentCount(chunks.values())
    };
};

try {
    const report = {};
    for (const [label, fixture] of Object.entries(fixtures)) {
        const baseline = await buildFixture('baseline-' + label, fixture, path.resolve(baselinePath), false);
        const defaultOn = await buildFixture('default-' + label, fixture, path.resolve(candidatePath), false);
        const optedOut = await buildFixture('no-runtime-' + label, fixture, path.resolve(candidatePath), true);
        report[label] = { baseline, defaultOn, optedOut };
        assert.ok(baseline.initialFragments > 0 && defaultOn.initialFragments > 0, label + ' fixture must exercise the default appearance.');
        assert.equal(optedOut.initialFragments, 0, label + ' opt-out retained reachable appearance fragments.');
        assert.equal(optedOut.allFragments, 0, label + ' opt-out retained appearance fragments even in lazy chunks.');
        assert.ok(defaultOn.initialFragments < 50, label + ' default must not ship the entire set of appearance records.');
        if (label !== 'aura') {
            assert.ok(optedOut.initialJs < baseline.initialJs);
            assert.ok(optedOut.initialGzip < baseline.initialGzip);
        }
    }
    console.log(JSON.stringify(report, null, 2));
} finally {
    await rm(tmp, { recursive: true, force: true });
}
