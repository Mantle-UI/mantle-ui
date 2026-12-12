import { spawnSync } from 'node:child_process';
import { watch } from 'rollup';

process.env.ROLLUP_WATCH = 'true';
process.env.NODE_ENV ??= 'production';
process.env.INPUT_DIR ??= 'components/lib/';
process.env.OUTPUT_DIR ??= 'dist/';

const { default: entries } = await import('../rollup.config.js');
const watcher = watch(entries);
let buildFailed = false;

watcher.on('event', (event) => {
    switch (event.code) {
        case 'START':
            buildFailed = false;
            break;
        case 'BUNDLE_END':
            return event.result.close();
        case 'ERROR':
            buildFailed = true;
            process.exitCode = 1;
            console.error(event.error);
            break;
        case 'END':
            if (!buildFailed && process.env.NPM_LINK !== 'true') {
                for (const [script, ...args] of [['build-static-token-entrypoints.mjs'], ['generate-selective-runtime-presets.mjs'], ['write-package-entrypoints.mjs', 'static/exports.json', 'themes/selective/exports.json']]) {
                    const result = spawnSync(process.execPath, ['scripts/' + script, ...args], { stdio: 'inherit' });

                    if (result.status !== 0) {
                        console.error(result.error || 'Package watch step failed: ' + script);
                        process.exitCode = 1;
                        return;
                    }
                }

                process.exitCode = 0;
                console.log('Mantle package watch build is ready.');
            }
            break;
    }
});
