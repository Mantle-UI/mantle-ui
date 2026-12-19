'use strict';

const { copyFile, mkdir, readFile, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { minify } = require('terser');

async function buildMigrationCli(outputDirectory) {
    const directory = path.resolve(outputDirectory, 'bin');
    const cliSource = await readFile(path.resolve(__dirname, '../bin/mantle-ui-migrate.cjs'), 'utf8');
    const parserModule = require.resolve('@babel/parser');
    const parserPackage = path.dirname(require.resolve('@babel/parser/package.json'));
    const parserSource = await readFile(parserModule, 'utf8');
    const { code } = await minify(parserSource, { format: { comments: false } });
    const cli = cliSource.replace("require('@babel/parser')", "require('./migration-parser.cjs')");

    if (cli === cliSource || !code) {
        throw new Error('Could not build the standalone migration CLI parser');
    }

    await mkdir(directory, { recursive: true });
    await Promise.all([
        writeFile(path.join(directory, 'mantle-ui-migrate.cjs'), cli, { mode: 0o755 }),
        writeFile(path.join(directory, 'migration-parser.cjs'), '// @babel/parser, MIT. See migration-parser.LICENSE.\n' + code + '\n'),
        copyFile(path.join(parserPackage, 'LICENSE'), path.join(directory, 'migration-parser.LICENSE'))
    ]);
}

module.exports = { buildMigrationCli };
