import fs from 'node:fs';
import path from 'node:path';
import { format, resolveConfig } from 'prettier';
import { loadModule } from './load-theme-source.mjs';

const directory = path.resolve(import.meta.dirname, '../components/lib/themes');
const { Aura } = loadModule(path.join(directory, 'Aura.js'));
const { resolvePreset } = loadModule(path.join(directory, 'Theme.js'));
const output = path.join(directory, 'aura-tokens.d.ts');
const options = await resolveConfig(output);

const metadata = new Set(['css', 'extend']);
const toShape = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return 'true';
    }

    return (
        '{' +
        Object.entries(value)
            .filter(([key, token]) => !metadata.has(key) && token != null && typeof token !== 'function' && !Array.isArray(token))
            .map(([key, token]) => JSON.stringify(key) + ': ' + toShape(token) + ';')
            .join('\n') +
        '}'
    );
};

const paths = [...new Set(['light', 'dark'].flatMap((scheme) => Object.keys(resolvePreset(Aura, scheme))))].sort();
const declarations = [
    '// Generated from Aura by scripts/generate-aura-token-types.mjs. Do not edit directly.',
    'export type AuraPrimitiveShape = ' + toShape(Aura.primitive) + ';',
    'export type AuraSemanticShape = ' + toShape(Aura.semantic) + ';',
    'export type AuraComponentShapes = ' + toShape(Aura.components) + ';',
    'export type AuraTokenPath = ' + paths.map((tokenPath) => JSON.stringify(tokenPath)).join(' | ') + ';'
].join('\n');

fs.writeFileSync(output, await format(declarations, { ...options, parser: 'typescript' }));
