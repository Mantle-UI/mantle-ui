import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { writePackageEntrypoints } from './write-package-entrypoints.mjs';

test('preserves legacy main, module, types and direct assets alongside selective entries', async () => {
    const temporary = await mkdtemp(path.join(tmpdir(), 'mantle-package-entrypoints-'));
    const dist = path.join(temporary, 'node_modules', '@mantle-ui', 'react');
    const write = async (relative, contents) => {
        const file = path.join(dist, relative);

        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, typeof contents === 'string' ? contents : JSON.stringify(contents));
    };
    const legacy = { main: './index.cjs.js', module: './index.esm.js', types: './index.d.ts' };
    const selective = {
        './static/aura/button': {
            types: './static/aura/button.d.ts',
            'react-server': './static/aura/button.browser.mjs',
            browser: './static/aura/button.browser.mjs',
            node: { import: './static/aura/button.node.mjs', require: './static/aura/button.cjs' },
            default: './static/aura/button.node.mjs'
        }
    };

    try {
        for (const prefix of ['', 'button/', 'themes/lara-dark-cyan/', 'icons/check/']) {
            await write(prefix + 'package.json', { ...legacy, ...(prefix ? {} : { name: '@mantle-ui/react', sideEffects: ['**/*.css', 'themes/*.js'] }) });
            await write(prefix + 'index.cjs.js', 'module.exports = ' + JSON.stringify(prefix));
            await write(prefix + 'index.d.ts', 'export {};');
            await write(prefix + 'index.esm.js', 'export {};');
        }

        await write('menuitem/package.json', { types: './menuitem.d.ts' });
        await write('menuitem/menuitem.d.ts', 'export {};');
        await write('themes/aura.css', '.example {}');
        await write('themes/selective/exports.json', {});
        await write('static/aura/button.d.ts', 'export {};');
        await write('static/aura/button.node.mjs', 'export {};');
        await write('static/aura/button.browser.mjs', 'export {};');
        await write('static/aura/button.cjs', 'module.exports = 42;');

        const exports = await writePackageEntrypoints(dist, [selective]);
        const require = createRequire(path.join(temporary, 'consumer.cjs'));
        const final = JSON.parse(await readFile(path.join(dist, 'package.json'), 'utf8'));

        assert.equal(require('@mantle-ui/react'), '');
        assert.equal(require('@mantle-ui/react/package').name, '@mantle-ui/react');
        assert.equal(require('@mantle-ui/react/button'), 'button/');
        assert.equal(require('@mantle-ui/react/button/index.cjs'), 'button/');
        assert.equal(require('@mantle-ui/react/icons/check'), 'icons/check/');
        assert.equal(require('@mantle-ui/react/themes/lara-dark-cyan'), 'themes/lara-dark-cyan/');
        assert.equal(require('@mantle-ui/react/static/aura/button'), 42);
        assert.equal(require.resolve('@mantle-ui/react/themes/aura.css'), path.join(dist, 'themes', 'aura.css'));
        assert.equal(exports['./button'].browser, './button/index.esm.js');
        assert.equal(Object.hasOwn(exports, './themes/selective/exports'), false);
        assert.equal(exports['./menuitem'].types, './menuitem/menuitem.d.ts');
        assert.deepEqual(Object.keys(exports['./static/aura/button']).slice(0, 3), ['types', 'react-server', 'browser']);
        assert.deepEqual(final.sideEffects, ['**/*.css', 'themes/*.js', './static/**/*.browser.mjs', 'themeselective/*.js', 'themecompiler/*.js']);

        await assert.rejects(() => writePackageEntrypoints(dist, [{ './button': './index.esm.js' }]), /Duplicate/);
        await assert.rejects(() => writePackageEntrypoints(dist, [{ './absent': './absent.css' }]), /Invalid Mantle/);
    } finally {
        await rm(temporary, { recursive: true, force: true });
    }
});
