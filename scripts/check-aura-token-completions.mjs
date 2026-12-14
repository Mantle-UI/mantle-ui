import assert from 'node:assert/strict';
import path from 'node:path';
import ts from 'typescript';

const entrypoint = process.env.MANTLE_TYPE_PACKAGE || '../components/lib/mantle-ui-react.all';
const buttonEntrypoint = process.env.MANTLE_TYPE_PACKAGE ? entrypoint + '/button' : '../components/lib/button/button';
const themesEntrypoint = process.env.MANTLE_TYPE_PACKAGE ? entrypoint + '/themes' : '../components/lib/themes/themes';
const imports = ["import { Aura, definePreset, $dt } from '" + entrypoint + "';", "import { Button } from '" + buttonEntrypoint + "';", "import { $dt as subpathDt } from '" + themesEntrypoint + "';"].join('\n');

const scenarios = [
    ['preset primitive', 'definePreset(Aura, { primitive: { /*cursor*/ } });', ['emerald', 'borderRadius']],
    ['preset semantic', 'definePreset(Aura, { semantic: { colorScheme: { dark: { /*cursor*/ } } } });', ['primary', 'surface']],
    ['preset component names', 'definePreset(Aura, { components: { /*cursor*/ } });', ['button', 'dropdown', 'toggleButton']],
    ['preset component keys', 'definePreset(Aura, { components: { button: { root: { /*cursor*/ } } } });', ['paddingX', 'background']],
    ['instance dt', '<Button dt={{ root: { /*cursor*/ } }} />;', ['paddingX', 'background']],
    ['instance color scheme dt', '<Button dt={{ colorScheme: { dark: { root: { /*cursor*/ } } } }} />;', ['paddingX']],
    ['CSS callback token path', "definePreset(Aura, { css: ({ dt }) => dt('/*cursor*/') });", ['button.root.paddingX']],
    ['$dt token path', "$dt('/*cursor*/');", ['button.root.paddingX', 'primary.color']],
    ['themes subpath $dt', "subpathDt('/*cursor*/');", ['button.root.paddingX']]
];

const valid = [
    'const preset = definePreset(Aura, {',
    '    extend: { brand: { radius: "12px" } },',
    '    components: { button: { root: { borderRadius: "{brand.radius}" } } }',
    '});',
    '<Button dt={{ root: { paddingX: 16 }, extend: { localRadius: "10px" }, css: ({ dt }) => dt("localRadius") }} />;',
    '$dt("brand.radius");',
    'subpathDt(["brand", "radius"].join("."));'
].join('\n');

const options = {
    strict: true,
    noEmit: true,
    allowJs: true,
    checkJs: true,
    skipLibCheck: false,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX
};

const testSnippets = (extension) => {
    const file = path.join(import.meta.dirname, 'aura-completion-consumer.' + extension).replaceAll('\\', '/');
    let source = '';
    let revision = 0;
    const service = ts.createLanguageService({
        getScriptFileNames: () => [file],
        getScriptVersion: (name) => (name === file ? String(revision) : '0'),
        getScriptSnapshot: (name) => {
            const text = name === file ? source : ts.sys.readFile(name);

            return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
        },
        getCurrentDirectory: () => import.meta.dirname,
        getCompilationSettings: () => options,
        getDefaultLibFileName: (config) => ts.getDefaultLibFilePath(config),
        fileExists: ts.sys.fileExists,
        readFile: ts.sys.readFile,
        readDirectory: ts.sys.readDirectory
    });

    try {
        for (const [label, snippet, keys] of scenarios) {
            const code = imports + '\n' + snippet;
            const position = code.indexOf('/*cursor*/');

            source = code.replace('/*cursor*/', '');
            revision++;

            const names = new Set(service.getCompletionsAtPosition(file, position, {})?.entries.map((entry) => entry.name));

            for (const key of keys) {
                assert.ok(names.has(key), extension + ': ' + label + ' should suggest ' + key);
            }
        }

        source = imports + '\n' + valid;
        revision++;

        const diagnostics = [...service.getSyntacticDiagnostics(file), ...service.getSemanticDiagnostics(file)];

        assert.equal(
            diagnostics.length,
            0,
            ts.formatDiagnosticsWithColorAndContext(diagnostics, {
                getCanonicalFileName: (name) => name,
                getCurrentDirectory: () => import.meta.dirname,
                getNewLine: () => '\n'
            })
        );
    } finally {
        service.dispose();
    }
};

testSnippets('tsx');
testSnippets('jsx');
console.log('Aura token completion and custom-token compatibility passed in TSX and JSX.');
