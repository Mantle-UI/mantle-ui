#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');
const PACKAGE_NAME = '@mantle-ui/react';
const FILE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts', '.d.ts', '.css']);
const IGNORED_DIRECTORIES = new Set(['.git', '.hg', '.next', '.turbo', '.yarn', 'coverage', 'dist', 'build', 'out', 'node_modules']);

function parseArgs(argv) {
    const normalizedArgv = argv[0] === 'migrate' ? argv.slice(1) : argv;
    const args = {
        cwd: process.cwd(),
        dryRun: false
    };

    for (let i = 0; i < normalizedArgv.length; i++) {
        const arg = normalizedArgv[i];

        if (arg === '--dir') {
            args.cwd = path.resolve(normalizedArgv[++i]);
        } else if (arg === '--dry-run') {
            args.dryRun = true;
        } else if (arg === '--help' || arg === '-h') {
            printHelp();
            process.exit(0);
        } else {
            console.error(`Unknown argument: ${arg}`);
            printHelp();
            process.exit(1);
        }
    }

    return args;
}

function printHelp() {
    console.log(`mantle-ui-migrate

Rewrites PrimeReact module and CSS imports to Mantle UI.

Usage:
  mantleui migrate [--dir <path>] [--dry-run]
  mantle-ui-migrate [--dir <path>] [--dry-run]

Options:
  --dir <path>    Target project directory. Defaults to current working directory.
  --dry-run       Show what would change without writing files.
  --help, -h      Show this help message.
`);
}

function shouldProcessFile(filePath) {
    if (filePath.endsWith('.d.ts')) {
        return true;
    }

    return FILE_EXTENSIONS.has(path.extname(filePath));
}

function walk(directory, files) {
    const entries = fs.readdirSync(directory, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            if (!IGNORED_DIRECTORIES.has(entry.name)) {
                walk(fullPath, files);
            }

            continue;
        }

        if (entry.isFile() && shouldProcessFile(fullPath)) {
            files.push(fullPath);
        }
    }
}

function rewriteSpecifier(specifier) {
    if (specifier.startsWith(PACKAGE_NAME + '/resources/')) {
        return specifier.replace(/\/resources\/primereact(\.min)?\.css$/, '/resources/mantle-ui-react$1.css');
    }

    if (specifier === 'primereact') {
        return PACKAGE_NAME;
    }

    return specifier.replace(/^primereact\/resources\/primereact(\.min)?\.css$/, 'primereact/resources/mantle-ui-react$1.css').replace(/^primereact\//, PACKAGE_NAME + '/');
}

function getModuleSpecifier(node) {
    switch (node.type) {
        case 'ImportDeclaration':
        case 'ExportNamedDeclaration':
        case 'ExportAllDeclaration':
        case 'ImportExpression':
            return node.source;
        case 'TSModuleDeclaration':
            return node.id;
        case 'TSImportType':
            return node.argument;
        case 'TSExternalModuleReference':
            return node.expression;
        case 'CallExpression': {
            const { callee } = node;
            const isRequire = callee.type === 'Identifier' && callee.name === 'require';
            const isRequireResolve = callee.type === 'MemberExpression' && !callee.computed && callee.object.type === 'Identifier' && callee.object.name === 'require' && callee.property.name === 'resolve';

            return isRequire || isRequireResolve ? node.arguments[0] : null;
        }
        default:
            return null;
    }
}

function rewriteJavaScriptImports(source, filePath) {
    const extension = path.extname(filePath);
    const isTypeScript = /\.(?:tsx?|mts|cts)$/.test(extension);
    const plugins = ['decorators-legacy'];

    if (isTypeScript) {
        plugins.push(['typescript', { dts: filePath.endsWith('.d.ts') }]);
    }

    if (!isTypeScript || extension === '.tsx') {
        plugins.push('jsx');
    }

    const { program } = parse(source, { sourceType: 'unambiguous', createImportExpressions: true, plugins });
    const edits = [];
    const nodes = [program];

    while (nodes.length) {
        const node = nodes.pop();
        const specifier = getModuleSpecifier(node);

        if (specifier?.type === 'StringLiteral') {
            const value = rewriteSpecifier(specifier.value);

            if (value !== specifier.value) {
                edits.push({ start: specifier.start + 1, end: specifier.end - 1, value });
            }
        }

        for (const child of Object.values(node)) {
            if (Array.isArray(child)) {
                for (const entry of child) {
                    if (entry?.type) {
                        nodes.push(entry);
                    }
                }
            } else if (child?.type) {
                nodes.push(child);
            }
        }
    }

    return edits.sort((left, right) => right.start - left.start).reduce((updated, { start, end, value }) => updated.slice(0, start) + value + updated.slice(end), source);
}

// Only the first value of @import is a module reference. Skip comments and
// quoted text everywhere else, and leave the original import conditions intact.
function rewriteCssImports(source) {
    const tokens = /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|(?<rule>@import\b(?![-\w]))/gi;
    const target = /^((?:\s|\/\*[\s\S]*?\*\/)*(?:(?<url>url\()(?:\s|\/\*[\s\S]*?\*\/)*)?)(?:"(?<double>[^"\\]*)"|'(?<single>[^'\\]*)'|(?<bare>[^;()\s"'\\]+))/i;
    let cursor = 0;
    let updated = '';

    for (const match of source.matchAll(tokens)) {
        if (!match.groups.rule) {
            continue;
        }

        const importStart = match.index + match[0].length;
        const specifier = source.slice(importStart).match(target);

        if (!specifier || (specifier.groups.bare && !specifier.groups.url)) {
            continue;
        }

        const { double, single, bare } = specifier.groups;
        const value = double ?? single ?? bare;
        const replacement = rewriteSpecifier(value);

        if (replacement !== value) {
            const start = importStart + specifier[1].length + (bare ? 0 : 1);

            updated += source.slice(cursor, start) + replacement;
            cursor = start + value.length;
        }
    }

    return updated + source.slice(cursor);
}

function updateSourceFiles(cwd, dryRun) {
    const files = [];

    walk(cwd, files);

    let changedFiles = 0;
    let skippedFiles = 0;

    for (const filePath of files) {
        const original = fs.readFileSync(filePath, 'utf8');
        if (!original.includes('primereact')) {
            continue;
        }

        let updated;

        try {
            updated = path.extname(filePath) === '.css' ? rewriteCssImports(original) : rewriteJavaScriptImports(original, filePath);
        } catch (error) {
            console.error('Skipped ' + path.relative(cwd, filePath) + ': ' + error.message);
            skippedFiles++;
            continue;
        }

        if (updated !== original) {
            changedFiles++;

            if (!dryRun) {
                fs.writeFileSync(filePath, updated, 'utf8');
            }
        }
    }

    return { changedFiles, skippedFiles };
}

function run(argv = process.argv.slice(2)) {
    const args = parseArgs(argv);

    if (!fs.existsSync(args.cwd)) {
        console.error(`Directory does not exist: ${args.cwd}`);
        process.exit(1);
    }

    const { changedFiles, skippedFiles } = updateSourceFiles(args.cwd, args.dryRun);

    console.log((args.dryRun ? 'Would rewrite' : 'Rewrote') + ' imports in ' + changedFiles + ' file(s).');

    if (skippedFiles) {
        process.exitCode = 1;
    }
}

function main() {
    run();
}

module.exports = {
    main,
    run
};

if (require.main === module) {
    main();
}
