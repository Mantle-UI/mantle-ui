import { existsSync } from 'node:fs';
import { readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const packagePath = (relativePath) => './' + relativePath.split(path.sep).join('/');

async function listFiles(directory, relativeDirectory = '') {
    const entries = await readdir(path.join(directory, relativeDirectory), { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const relative = path.join(relativeDirectory, entry.name);

        if (entry.isDirectory()) {
            files.push(...(await listFiles(directory, relative)));
        } else if (entry.isFile()) {
            files.push(relative);
        }
    }

    return files.sort();
}

function legacyEntry(directory, metadata, relativeDirectory) {
    const entry = {};
    const target = (field) => {
        const file = metadata[field];

        return file && existsSync(path.join(directory, relativeDirectory, file)) ? packagePath(path.join(relativeDirectory, file)) : undefined;
    };
    const types = target('types');
    const esm = target('module');
    const cjs = target('main');

    if (types) {
        entry.types = types;
    }

    if (esm) {
        entry.browser = esm;
    }

    if (cjs) {
        // Legacy package files end in .js and have no type:module. Node's old
        // directory resolver selected main, while bundlers preferred module.
        entry.node = cjs;
    }

    if (esm || cjs) {
        entry.import = esm || cjs;
        entry.default = cjs || esm;
    }

    return Object.keys(entry).length ? entry : null;
}

function verifyTargets(directory, targets) {
    if (typeof targets === 'string') {
        if (!targets.startsWith('./') || targets.split('/').includes('..') || !existsSync(path.join(directory, targets))) {
            throw new Error('Invalid Mantle package export target: ' + targets);
        }

        return;
    }

    for (const target of Object.values(targets)) {
        verifyTargets(directory, target);
    }
}

export async function writePackageEntrypoints(directory, additiveMaps) {
    const manifest = path.join(directory, 'package.json');
    const metadata = JSON.parse(await readFile(manifest, 'utf8'));
    const files = (await listFiles(directory)).filter((file) => file !== path.join('themes', 'selective', 'exports.json'));
    const exports = {};

    for (const file of files) {
        if (path.basename(file) !== 'package.json' || file.split(path.sep)[0] === 'static') {
            continue;
        }

        const relativeDirectory = path.dirname(file);
        const entry = legacyEntry(directory, file === 'package.json' ? metadata : JSON.parse(await readFile(path.join(directory, file), 'utf8')), relativeDirectory);

        if (entry) {
            exports[relativeDirectory === '.' ? '.' : packagePath(relativeDirectory)] = entry;
        }
    }

    // Before exports, deep CommonJS paths could also resolve .js or .json
    // without an extension. Preserve them in addition to full filenames.
    for (const extension of ['.js', '.json']) {
        for (const file of files) {
            if (file.endsWith(extension) && !file.split(path.sep).includes('static')) {
                const exact = packagePath(file);
                const withoutExtension = exact.slice(0, -extension.length);

                if (extension === '.js' || !Object.hasOwn(exports, withoutExtension)) {
                    exports[withoutExtension] = exact;
                }
            }
        }
    }

    for (const map of additiveMaps) {
        for (const [specifier, target] of Object.entries(map)) {
            if (!specifier.startsWith('./') || Object.hasOwn(exports, specifier)) {
                throw new Error('Duplicate or invalid Mantle package entry: ' + specifier);
            }

            verifyTargets(directory, target);
            exports[specifier] = target;
        }
    }

    exports['./*'] = './*';
    metadata.exports = exports;
    metadata.sideEffects = [...new Set([...(metadata.sideEffects || []), './static/**/*.browser.mjs', 'themeselective/*.js', 'themecompiler/*.js'])];
    await writeFile(manifest, JSON.stringify(metadata, null, 4) + '\n');

    return exports;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const directory = path.resolve(process.env.OUTPUT_DIR || 'dist');
    const maps = await Promise.all(process.argv.slice(2).map(async (relative) => JSON.parse(await readFile(path.join(directory, relative), 'utf8'))));

    await writePackageEntrypoints(directory, maps);

    // The runtime manifest is already represented by the root export map.
    if (process.argv.slice(2).includes('themes/selective/exports.json')) {
        await unlink(path.join(directory, 'themes/selective/exports.json'));
    }
}
