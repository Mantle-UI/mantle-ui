import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

async function listDirectory(directory) {
    try {
        return await readdir(directory, { withFileTypes: true });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

// Build the route table from the archive before listening. The HTTP handler can
// only select an existing asset; incoming URLs never become filesystem paths.
export async function loadPackagedFonts(packageRoot) {
    const themeRoot = path.join(packageRoot, 'resources', 'themes');
    const assets = new Map();

    for (const theme of await listDirectory(themeRoot)) {
        if (!theme.isDirectory() || !/^[a-z0-9-]+$/.test(theme.name)) continue;

        const directory = path.join(themeRoot, theme.name, 'fonts');

        for (const file of await listDirectory(directory)) {
            if (!file.isFile() || !/^[A-Za-z0-9_.-]+\.woff2?$/i.test(file.name)) continue;

            const url = '/resources/themes/' + theme.name + '/fonts/' + file.name;
            const contentType = file.name.toLowerCase().endsWith('.woff2') ? 'font/woff2' : 'font/woff';

            assets.set(url, { content: await readFile(path.join(directory, file.name)), contentType });
        }
    }

    return assets;
}
