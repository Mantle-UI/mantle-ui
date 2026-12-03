import { spawnSync } from 'node:child_process';
import path from 'node:path';

for (const mode of ['provider', 'global', 'static']) {
    for (const scheme of ['light', 'dark']) {
        const env = { ...process.env, MANTLE_TEST_GROUP: scheme };
        delete env.MANTLE_TEST_GLOBAL_THEME;

        if (mode === 'global') {
            env.MANTLE_TEST_GLOBAL_THEME = 'true';
        }

        if (mode === 'static') {
            env.MANTLE_TEST_STATIC_THEME = scheme;
        } else {
            delete env.MANTLE_TEST_STATIC_THEME;
        }

        const run = spawnSync(process.execPath, [path.join(import.meta.dirname, 'test-portal-theming.mjs'), process.argv[2] || 'standalone-aura.jsx'], { env, encoding: 'utf8', windowsHide: true });

        if (run.error) {
            throw run.error;
        }

        if (run.status !== 0) {
            process.stderr.write(run.stderr + run.stdout);
            process.exitCode = 1;
        } else {
            const report = JSON.parse(run.stdout);

            process.stdout.write(mode + ' / ' + scheme + ': ' + report.assertions.length + ' passed\n');
        }
    }
}
