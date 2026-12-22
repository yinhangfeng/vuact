import { defineLibConfig } from '../../packages/build-tools';

export default defineLibConfig({
  nodejs: true,
  build: {
    lib: {
      entry: {
        index: './src/index.ts',
        client: './src/client.ts',
        server: './src/server.ts',
        'server.browser': './src/server.browser.ts',
        static: './src/static.ts',
        'static.browser': './src/static.browser.ts',
        'test-utils': './src/test-utils.ts',
        'register-dom-components': './src/register-dom-components.ts',
      },
    },
  },
  plugins: [],
});
