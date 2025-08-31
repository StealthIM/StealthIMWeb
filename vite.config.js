import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// element plus
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'


import { viteSingleFile } from 'vite-plugin-singlefile'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        vueDevTools(),
        viteSingleFile(),
        nodePolyfills({
            // To exclude specific polyfills, add them to this list.
            exclude: ['fs'],
            // Whether to polyfill `global`.
            global: true,
            // Whether to polyfill `process`.
            process: true,
            // Whether to polyfill `Buffer`.
            buffer: true,
            // Additional modules that should be polyfilled.
            protocolImports: true,
        }),
        AutoImport({
            resolvers: [ElementPlusResolver()],
        }),
        Components({
            resolvers: [ElementPlusResolver()],
        })
    ],
    resolve: {
        alias: [
            { find: 'vue-i18n', replacement: 'vue-i18n/dist/vue-i18n.esm-bundler.js' },
            { find: 'sqlite3', replacement: fileURLToPath(new URL('./src/mock-sqlite.js', import.meta.url)) },
            { find: /^fs(\/promises)?$/, replacement: fileURLToPath(new URL('./src/mock-fs.js', import.meta.url)) },
            { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
        ],
    },
    build: {
        outDir: 'dist',
        rollupOptions: {
            onwarn(warning, defaultHandler) {
                if (warning.code === 'EVAL') return;
                defaultHandler(warning);
            }
        }
    },
    define: {
        __VUE_I18N_FULL_INSTALL__: JSON.stringify(true),
        __VUE_I18N_LEGACY_API__: JSON.stringify(false),
        __INTLIFY_PROD_DEVTOOLS__: JSON.stringify(false)
    }
})
