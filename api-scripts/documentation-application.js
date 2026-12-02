const path = require('node:path');
const TypeDoc = require('typedoc');
const ts = require('typescript');

const libraryDirectory = path.resolve(__dirname, '../components/lib');

async function createDocumentationApplication(options) {
    const app = await TypeDoc.Application.bootstrap({ ...options, tsconfig: path.resolve(__dirname, 'tsconfig.json') }, [new TypeDoc.TSConfigReader(), new TypeDoc.TypeDocReader()]);

    // TypeDoc 0.28's glob discovery calls matchOne(), which minimatch 11 no longer exposes.
    // Use the files already found by the TypeScript config, keeping TypeDoc's normal conversion and diagnostics.
    app.getEntryPoints = () => {
        const rootNames = app.options.getFileNames();
        const program = ts.createProgram({
            rootNames,
            options: app.options.getCompilerOptions(app.logger),
            projectReferences: app.options.getProjectReferences()
        });
        const entryPoints = rootNames
            .map((file) => ({ file, relativePath: path.relative(libraryDirectory, file).split(path.sep).join('/') }))
            .filter(({ relativePath }) => !relativePath.startsWith('../') && !path.isAbsolute(relativePath) && relativePath.endsWith('.d.ts'))
            .sort((left, right) => (left.relativePath < right.relativePath ? -1 : Number(left.relativePath > right.relativePath)))
            .map(({ file, relativePath }) => {
                const sourceFile = program.getSourceFile(file);

                if (!sourceFile) {
                    throw new Error(`Missing TypeScript source for documentation entry point: ${relativePath}`);
                }

                return { displayName: relativePath.replace(/(\/index)?\.d\.ts$/, ''), sourceFile, program };
            });

        if (!entryPoints.length) {
            throw new Error('No component declarations found for API documentation');
        }

        return entryPoints;
    };

    return app;
}

module.exports = { createDocumentationApplication };
