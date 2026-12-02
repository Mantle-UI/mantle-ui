import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const babel = require('@babel/core');
const projectRoot = path.resolve(import.meta.dirname, '..');

const loadModule = (filePath) => {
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

const { Aura } = loadModule(path.join(projectRoot, 'components/lib/themes/Aura.js'));
const { createThemeCss } = loadModule(path.join(projectRoot, 'components/lib/themes/Theme.js'));
const { createComponentStyles } = loadModule(path.join(projectRoot, 'components/lib/componentbase/appearance/ComponentStyles.js'));
const header = '/* Generated Mantle Aura standalone theme. Do not edit directly. */\n';

const writeTheme = (colorScheme) => {
    const filePath = path.join(projectRoot, `public/themes/aura-${colorScheme}-emerald/theme.css`);
    const componentCss = createComponentStyles();
    const css = `${header}${createThemeCss(Aura, { colorScheme })}\n\n${componentCss}`;

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, css);
};

writeTheme('light');
writeTheme('dark');
