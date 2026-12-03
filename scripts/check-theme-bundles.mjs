import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { rollup } from 'rollup';
import { minify } from 'terser';

const packageRoot = path.resolve(process.argv[2] || 'dist');
const prefix = '@mantle-ui/react';
const fixture = '\0mantle-theme-bundle-fixture';
const externals = new Set(['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group']);
const cases = {
    button: "export { Button } from '@mantle-ui/react/button';",
    provider: "export { Button } from '@mantle-ui/react/button'; export { MantleProvider } from '@mantle-ui/react/api';",
    aura: "export { Button } from '@mantle-ui/react/button'; export { MantleProvider } from '@mantle-ui/react/api'; export { Aura } from '@mantle-ui/react/themes';"
};

const build = async (source) => {
    const bundle = await rollup({
        input: fixture,
        external: (id) => externals.has(id),
        onwarn(warning, warn) {
            if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') {
                warn(warning);
            }
        },
        plugins: [
            {
                name: 'built-mantle-package',
                async resolveId(id) {
                    if (id === fixture) {
                        return id;
                    }

                    if (id === prefix || id.startsWith(prefix + '/')) {
                        const folder = path.join(packageRoot, id.slice(prefix.length + 1));
                        const metadata = JSON.parse(await readFile(path.join(folder, 'package.json'), 'utf8'));

                        return { id: path.join(folder, metadata.module), moduleSideEffects: metadata.sideEffects !== false };
                    }

                    return null;
                },
                load(id) {
                    return id === fixture ? source : null;
                }
            }
        ],
        onLog(level, log, handler) {
            if (log.code === 'UNRESOLVED_IMPORT') {
                handler('error', log);
                return;
            }

            handler(level, log);
        }
    });

    try {
        const { output } = await bundle.generate({ format: 'es' });
        const chunks = new Map(output.filter((file) => file.type === 'chunk').map((file) => [file.fileName, file]));
        const initial = new Set();
        const include = (chunk) => {
            if (!initial.has(chunk)) {
                initial.add(chunk);
                chunk.imports.forEach((name) => {
                    if (chunks.has(name)) {
                        include(chunks.get(name));
                    }
                });
            }
        };

        [...chunks.values()].filter((chunk) => chunk.isEntry).forEach(include);

        const compiled = await Promise.all([...initial].map(async (chunk) => (await minify(chunk.code, { module: true })).code));

        return {
            min: compiled.reduce((total, chunk) => total + Buffer.byteLength(chunk), 0),
            gzip: compiled.reduce((total, chunk) => total + gzipSync(chunk).length, 0),
            includesFullAppearance: compiled.some((code) => code.includes('mantle-runtime-template-selector')),
            includesAppearance: [...initial].some((chunk) => Object.entries(chunk.modules).some(([id, info]) => /[\\/]themes[\\/]themes\.esm/.test(id) && info.renderedLength > 0))
        };
    } finally {
        await bundle.close();
    }
};

const result = Object.fromEntries(await Promise.all(Object.entries(cases).map(async ([name, source]) => [name, await build(source)])));

console.log(JSON.stringify(result, null, 2));
assert.equal(result.button.includesAppearance, false, 'A plain component should not include the appearance runtime in its initial bundle.');
assert.equal(result.provider.includesAppearance, false, 'A provider without a theme should not include the appearance runtime in its initial bundle.');
assert.equal(result.aura.includesAppearance, true, 'An explicit Aura import should include the appearance runtime.');
assert.equal(result.aura.includesFullAppearance, false, 'A styled component import should not ship the whole stylesheet.');
assert.ok(result.aura.min < 300_000, 'Keep the minified Aura Button fixture within 300 kB.');
assert.ok(result.aura.gzip < 56_000, 'Keep the gzip Aura Button fixture within 56 kB.');
