import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8')
);
const excluded = new Set(['vuact', 'vuact-dom', 'vue', 'react', 'react-dom']);
const dependencyAliases = Object.fromEntries(
  Object.keys(manifest.dependencies ?? {})
    .filter((name) => !excluded.has(name))
    .map((name) => [name, resolve(root, 'node_modules', name)])
);

export default defineConfig({
  base: '/frameworks/keyed/vuact-hooks-use-transition/dist/',
  plugins: [
    vue(),
    {
      name: 'vuact-bundle-metadata',
      generateBundle(_options, bundle) {
        const chunks = Object.values(bundle)
          .filter((item) => item.type === 'chunk')
          .map((chunk) => ({
            fileName: chunk.fileName,
            modules: Object.fromEntries(
              Object.entries(chunk.modules).map(([id, module]) => [
                id,
                {
                  renderedLength: module.renderedLength,
                  originalLength: module.originalLength,
                },
              ])
            ),
          }));
        this.emitFile({
          type: 'asset',
          fileName: 'bundle-meta.json',
          source: JSON.stringify({ chunks }, null, 2),
        });
      },
    },
  ],
  resolve: {
    alias: {
      'react/jsx-runtime': resolve(root, 'node_modules/vuact/jsx-runtime'),
      'react/jsx-dev-runtime': resolve(
        root,
        'node_modules/vuact/jsx-dev-runtime'
      ),
      react: resolve(root, 'node_modules/vuact'),
      'react-dom/client': resolve(root, 'node_modules/vuact-dom/client'),
      'react-dom/server': resolve(root, 'node_modules/vuact-dom/server'),
      'react-dom': resolve(root, 'node_modules/vuact-dom'),
      ...dependencyAliases,
    },
  },
  optimizeDeps: { exclude: ['react', 'react-dom'] },
  esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
  build: { sourcemap: true },
});
