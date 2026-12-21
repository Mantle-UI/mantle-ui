import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const [baseline, candidate] = process.argv.slice(2).map((value) => path.resolve(value));
assert.ok(baseline && candidate, 'Pass the extracted v10 and v11 package directories.');
const loadFrom = process.env.MANTLE_TEST_VITE_FROM || process.cwd();
const requireFromApp = createRequire(path.join(path.resolve(loadFrom), 'package.json'));
const { build } = await import(pathToFileURL(requireFromApp.resolve('vite')).href);
const tmp = await mkdtemp(path.join(process.cwd(), 'v11-theme-bench-'));
const externals = new Set(['react', 'react-dom', 'react/jsx-runtime', 'react-transition-group']);
const base = "export { Button } from '@mantle-ui/react';\nexport { MantleProvider } from '@mantle-ui/react/api';";
const dialog = "\nexport const loadDialog = () => import('@mantle-ui/react/dialog');";
const runtime = "\nimport { Aura, applyPreset } from '@mantle-ui/react/themes';\nexport const enableAura = () => applyPreset(Aura);";
const css = (theme) => "\nimport '@mantle-ui/react/resources/themes/" + theme + "/theme.css';";
const modes = {
    v10StaticLight: { pkg: baseline, source: css('aura-light-emerald'), flag: true },
    v10StaticDark: { pkg: baseline, source: css('aura-dark-emerald'), flag: true },
    v10Runtime: { pkg: baseline, source: runtime },
    v11Static: { pkg: candidate, source: "\nimport '@mantle-ui/react/themes/aura.css';" },
    v11PilotCss: { pkg: candidate, source: "\nimport '@mantle-ui/react/themes/aura-button-dialog.css';" },
    v11Runtime: { pkg: candidate, source: runtime },
    v11LegacyRuntime: { pkg: candidate, source: runtime.replace('Aura, ', '').replace('applyPreset(Aura)', 'applyPreset(LunaAmber)') + "\nimport { LunaAmber } from '@mantle-ui/react/themes/luna-amber';" }
};

const size = (outputs, data) =>
    outputs.reduce(
        (total, output) => {
            const bytes = data(output);

            return { min: total.min + Buffer.byteLength(bytes), gzip: total.gzip + gzipSync(bytes).length };
        },
        { min: 0, gzip: 0 }
    );

try {
    const report = {};
    for (const [fixture, app] of Object.entries({ button: base, lazyDialog: base + dialog })) {
        report[fixture] = {};
        for (const [name, { pkg, source, flag }] of Object.entries(modes)) {
            const entry = path.join(tmp, fixture + name + '.mjs');
            await writeFile(entry, app + source);
            const { output } = await build({
                configFile: false,
                root: tmp,
                css: { devSourcemap: false },
                logLevel: 'error',
                define: flag ? { __MANTLE_UI_RUNTIME_APPEARANCE__: 'false' } : {},
                resolve: { alias: [{ find: '@mantle-ui/react', replacement: pkg }] },
                build: { write: false, rollupOptions: { input: entry, preserveEntrySignatures: 'strict', external: (id) => externals.has(id) } }
            });
            const chunks = output.filter((item) => item.type === 'chunk');
            const styles = output.filter((item) => item.type === 'asset' && item.fileName.endsWith('.css'));
            const initial = new Set();
            const visit = (chunk) => {
                if (initial.has(chunk)) return;
                initial.add(chunk);
                chunk.imports.forEach((name) => {
                    const shared = chunks.find((candidate) => candidate.fileName === name);
                    if (shared) visit(shared);
                });
            };
            chunks.filter((item) => item.isEntry).forEach(visit);
            const initialCss = new Set([...initial].flatMap((chunk) => [...(chunk.viteMetadata?.importedCss ?? [])]));
            const moduleNames = chunks.flatMap((chunk) =>
                Object.entries(chunk.modules)
                    .filter(([, info]) => info.renderedLength > 0)
                    .map(([id]) => id.replaceAll('\\', '/'))
            );
            const hasRuntime = moduleNames.some((id) => /\/(?:themes\/themes\.|themeinternals\/|themeappearance\/)/.test(id));
            if (name.startsWith('v11')) assert.equal(hasRuntime, name.endsWith('Runtime'), name + ' runtime graph');
            if (name === 'v11LegacyRuntime') {
                const variants = new Set(moduleNames.map((id) => id.match(/\/themes\/([a-z0-9-]+)\/index\.[^/]+$/)?.[1]).filter(Boolean));
                assert.deepEqual([...variants], ['luna-amber'], 'Only the requested legacy preset may reach initial or lazy chunks');
            }
            if (name.includes('Static') || name === 'v11PilotCss') assert.ok(styles.length && initialCss.size, name + ' first paint CSS');
            const js = size([...initial], (chunk) => chunk.code);
            const css = size(
                styles.filter((asset) => initialCss.has(asset.fileName)),
                (asset) => asset.source
            );
            report[fixture][name] = {
                js,
                css,
                initialTotal: { min: js.min + css.min, gzip: js.gzip + css.gzip },
                allJs: size(chunks, (chunk) => chunk.code),
                allCss: size(styles, (asset) => asset.source),
                hasRuntime
            };
        }
    }
    console.log(JSON.stringify(report, null, 2));
} finally {
    await rm(tmp, { recursive: true, force: true });
}
