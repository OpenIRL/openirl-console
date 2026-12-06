import {fileURLToPath} from 'node:url';

import {reactRouter} from '@react-router/dev/vite';
import {defineConfig} from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
    build: {
    // Vite inlines small assets as data: URLs, which the CSP (font-src falls
    // back to default-src 'self') blocks. Fonts always ship as files.
        assetsInlineLimit: (filePath) => (/\.(woff2?|ttf|otf)$/.test(filePath) ? false : undefined)
    },
    resolve: {
    // Plugins are linked into src/plugins/installed/. Keeping the link path
    // lets React Router recognise their route modules (and strip their server
    // code from the client) and lets typegen and the type check see them.
        preserveSymlinks: true,
        // ~/… for every file: tsconfigPaths() covers only the files tsconfig
        // includes, not plugins compiled to .js.
        alias: [{find: /^~\//, replacement: fileURLToPath(new URL('./src/', import.meta.url))}]
    },
    plugins: [reactRouter(), tsconfigPaths()]
});
