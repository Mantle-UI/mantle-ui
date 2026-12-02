import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const babel = require('@babel/core');

export const loadModule = (filePath) => {
    const { code } = babel.transformFileSync(filePath, {
        babelrc: false,
        presets: [['@babel/preset-env', { targets: { node: 'current' } }]]
    });
    const module = { exports: {} };
    const localRequire = (request) => {
        if (!request.startsWith('.')) {
            return require(request);
        }

        const resolvedPath = path.resolve(path.dirname(filePath), request.endsWith('.js') ? request : `${request}.js`);

        return loadModule(resolvedPath);
    };

    new Function('exports', 'module', 'require', code)(module.exports, module, localRequire);

    return module.exports;
};
