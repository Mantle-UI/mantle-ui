/** @jest-environment node */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildMigrationCli } from '../../scripts/build-migration-cli.cjs';

const cli = path.resolve(__dirname, '../../bin/mantle-ui-migrate.cjs');

describe('mantleui migrate', () => {
    let project;

    beforeEach(() => {
        project = mkdtempSync(path.join(tmpdir(), 'mantle-cli-test-'));
    });

    afterEach(() => {
        rmSync(project, { recursive: true, force: true });
    });

    const write = (file, content) => writeFileSync(path.join(project, file), content);
    const read = (file) => readFileSync(path.join(project, file), 'utf8');
    const migrate = (...flags) => spawnSync(process.execPath, [cli, 'migrate', '--dir', project, ...flags], { encoding: 'utf8' });

    test('changes real module specifiers and stylesheet imports only, without modifying dry runs', () => {
        const source = [
            'import { Button } from "primereact/button";',
            "import 'primereact/resources/primereact.min.css';",
            "import '@mantle-ui/react/resources/primereact.css';",
            "import { InputText } from '@mantle-ui/react/inputtext';",
            'export { Column } from "primereact/column";',
            'export * from "primereact/api";',
            "const dialog = import(\n    'primereact/dialog'\n);",
            "const root = require('primereact');",
            "const theme = require.resolve('primereact/resources/themes/lara-light-blue/theme.css');",
            "const appLayer = 'primereact';",
            'const label = <span title="primereact/button" />;',
            'const docs = `import "primereact/button"`;',
            'const pattern = /require\\("primereact"\\)/;',
            "// import 'primereact/resources/primereact.min.css';",
            'obj.require("primereact");'
        ].join('\n');
        const expectedSource = [
            'import { Button } from "@mantle-ui/react/button";',
            "import '@mantle-ui/react/resources/mantle-ui-react.min.css';",
            "import '@mantle-ui/react/resources/mantle-ui-react.css';",
            "import { InputText } from '@mantle-ui/react/inputtext';",
            'export { Column } from "@mantle-ui/react/column";',
            'export * from "@mantle-ui/react/api";',
            "const dialog = import(\n    '@mantle-ui/react/dialog'\n);",
            "const root = require('@mantle-ui/react');",
            "const theme = require.resolve('@mantle-ui/react/resources/themes/lara-light-blue/theme.css');",
            ...source.split('\n').slice(-6)
        ].join('\n');
        const style = [
            '@layer reset, primereact, mantle;',
            '/* @import "primereact/resources/primereact.css"; */',
            '@import /* comment */ url( "primereact/resources/primereact.css" ) layer(primereact);',
            '@import url(primereact/resources/primereact.min.css) layer(primereact);',
            "@import\n'primereact/resources/themes/lara-light-blue/theme.css' screen;",
            '@import "primeicons/primeicons.css" layer(primereact);',
            '.demo::before { content: \'@import "primereact/resources/primereact.css";\'; }'
        ].join('\r\n');
        const expectedStyle = style
            .replace('url( "primereact/resources/primereact.css" )', 'url( "@mantle-ui/react/resources/mantle-ui-react.css" )')
            .replace('url(primereact/resources/primereact.min.css)', 'url(@mantle-ui/react/resources/mantle-ui-react.min.css)')
            .replace("'primereact/resources/themes/lara-light-blue/theme.css'", "'@mantle-ui/react/resources/themes/lara-light-blue/theme.css'");
        const types = 'import type { ButtonProps } from "primereact/button";\ntype Dialog = import("primereact/dialog").Dialog;';
        const expectedTypes = 'import type { ButtonProps } from "@mantle-ui/react/button";\ntype Dialog = import("@mantle-ui/react/dialog").Dialog;';
        const unchanged = 'const layer = "primereact";\nexport { layer };';

        write('page.tsx', source);
        write('global.css', style);
        write('types.d.ts', types);
        write('already-migrated.js', unchanged);
        mkdirSync(path.join(project, 'node_modules'));
        write('node_modules/some-package.js', source);

        expect(migrate('--dry-run')).toMatchObject({ status: 0, stdout: 'Would rewrite imports in 3 file(s).\n', stderr: '' });
        expect(read('page.tsx')).toBe(source);
        expect(read('global.css')).toBe(style);
        expect(read('types.d.ts')).toBe(types);

        expect(migrate()).toMatchObject({ status: 0, stdout: 'Rewrote imports in 3 file(s).\n', stderr: '' });
        expect(read('page.tsx')).toBe(expectedSource);
        expect(read('global.css')).toBe(expectedStyle);
        expect(read('types.d.ts')).toBe(expectedTypes);
        expect(read('already-migrated.js')).toBe(unchanged);
        expect(read('node_modules/some-package.js')).toBe(source);
        expect(migrate()).toMatchObject({ status: 0, stdout: 'Rewrote imports in 0 file(s).\n', stderr: '' });
    });

    test('runs the distributed CLI without a project parser dependency', async () => {
        const output = path.join(project, 'dist');

        await buildMigrationCli(output);

        const generated = path.join(output, 'bin', 'mantle-ui-migrate.cjs');
        const result = () => spawnSync(process.execPath, [generated, '--dir', project], { encoding: 'utf8', env: { ...process.env, NODE_PATH: '' } });

        write('entry.js', "import 'primereact/resources/primereact.min.css';");

        expect(result()).toMatchObject({ status: 0, stdout: 'Rewrote imports in 1 file(s).\n', stderr: '' });
        expect(read('entry.js')).toBe("import '@mantle-ui/react/resources/mantle-ui-react.min.css';");
        expect(read('dist/bin/migration-parser.LICENSE')).toBe(readFileSync(require.resolve('@babel/parser/package.json').replace(/package\.json$/, 'LICENSE'), 'utf8'));
    });

    test('reports unsupported syntax instead of corrupting the source or silently claiming success', () => {
        const source = 'import { Button from "primereact/button";';

        write('broken.js', source);

        const result = migrate();

        expect(result.status).toBe(1);
        expect(result.stderr).toMatch(/Skipped broken\.js:/);
        expect(read('broken.js')).toBe(source);
    });
});
