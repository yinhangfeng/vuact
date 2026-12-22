import { resolve } from 'path';
import { defineConfig, configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';
import commonjs from 'vite-plugin-commonjs';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export const REACT_18_TEST_INCLUDE = [
  'packages/vuact/src/__tests__/react-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
  'packages/vuact/src/__tests__/react-reconciler-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
  'packages/vuact-dom/src/__tests__/react-dom-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
];

export const VUACT_TEST_EXCLUDE = [
  ...configDefaults.exclude,
  './scripts/temp',
  './playground',
  'packages/vuact/src/__tests__/react-18/**',
  'packages/vuact/src/__tests__/react-reconciler-18/**',
  'packages/vuact-dom/src/__tests__/react-dom-18/**',
  'packages/vuact/src/__tests__/react-19/**',
  'packages/vuact/src/__tests__/react-reconciler-19/**',
  'packages/vuact-dom/src/__tests__/react-dom-19/**',
];

export default defineConfig(() => {
  return {
    test: {
      projects: [
        {
          test: {
            name: 'vuact',
            globals: true,
            environment: 'jsdom',
            setupFiles: ['./test/setup-environment.ts', './test/setup.ts'],
            coverage: {
              provider: 'istanbul' as const, // or 'v8'
            },
            include: [
              // ...configDefaults.include,
              'packages/**/__tests__/**/*test?(.internal).?(c|m)[jt]s?(x)',
              // '**/__tests__/react-18/**/*-test?(.internal).?(c|m)[jt]s?(x)',
              // '**/__tests__/react-dom-19/**/*-test?(.internal).?(c|m)[jt]s?(x)',
              // '**/__tests__/react-reconciler-19/**/*-test?(.internal).?(c|m)[jt]s?(x)',
              // '**/__tests__/react-reconciler-19/ReactUse-test.*',
            ],
            exclude: VUACT_TEST_EXCLUDE,
            deps: {
              optimizer: {
                web: {
                  enabled: false,
                },
              },
            },
            testTimeout: 4000,
          },
          plugins: createVuactTestPlugins(),
          resolve: {
            alias: createVuactTestAliases(),
          },
        },
        {
          test: {
            name: 'react18',
            globals: true,
            environment: 'jsdom',
            setupFiles: ['./test/setup-environment.ts', './test/setup.ts'],
            coverage: {
              provider: 'istanbul' as const,
            },
            include: REACT_18_TEST_INCLUDE,
            exclude: [
              ...configDefaults.exclude,
              './scripts/temp',
              './playground',
            ],
            deps: {
              optimizer: {
                web: {
                  enabled: false,
                },
              },
            },
            testTimeout: 4000,
          },
          plugins: createVuactTestPlugins(),
          resolve: {
            alias: createVuactTestAliases(),
          },
        },
        {
          test: {
            name: 'react19',
            globals: true,
            environment: 'jsdom',
            setupFiles: ['./test/setup-environment.ts', './test/setup.ts'],
            coverage: {
              provider: 'istanbul' as const,
            },
            include: [
              'packages/vuact/src/__tests__/react-19/**/*test?(.internal).?(c|m)[jt]s?(x)',
              'packages/vuact/src/__tests__/react-reconciler-19/**/*test?(.internal).?(c|m)[jt]s?(x)',
              'packages/vuact-dom/src/__tests__/react-dom-19/**/*test?(.internal).?(c|m)[jt]s?(x)',
              'test/react-19-test-utils.test.ts',
            ],
            exclude: [
              ...configDefaults.exclude,
              './scripts/temp',
              './playground',
            ],
            deps: {
              optimizer: {
                web: {
                  enabled: false,
                },
              },
            },
            testTimeout: 4000,
          },
          plugins: createVuactTestPlugins(),
          resolve: {
            alias: createVuactTestAliases(),
          },
        },
        {
          test: {
            name: 'tools',
            globals: true,
            environment: 'node',
            coverage: {
              provider: 'istanbul' as const, // or 'v8'
            },
            include: [
              'scripts/__tests__/**/*.{test,spec}.?(c|m)[jt]s?(x)',
              'port-tools/**/*.{test,spec}.?(c|m)[jt]s?(x)',
            ],
            exclude: [
              ...configDefaults.exclude,
              './scripts/temp',
              './playground',
            ],
            testTimeout: 4000,
          },
        },
        'ports/*/vitest.config.ts',
      ],
    },
  };
});

function createVuactTestPlugins() {
  return [
    nodePolyfills({
      include: ['stream', 'util'],
    }),
    commonjs(),
    testAliasPlugin(),
    // XXX 需要 NODE_ENV=production，否则 @babel/plugin-transform-react-jsx-self
    // 会导致部分 element 比对用例失败。
    react({
      jsxImportSource: 'react',
      jsxRuntime: 'classic',
    }),
  ];
}

function createVuactTestAliases() {
  return {
    'react-test-renderer': resolve(__dirname, 'packages/vuact-test-renderer'),
    'react-noop-renderer': resolve(__dirname, 'packages/vuact-noop-renderer'),
    'jest-react': resolve(__dirname, 'test/jest-react-mock'),
    'internal-test-utils': resolve(__dirname, 'test/react-19-test-utils.ts'),
  };
}

function testAliasPlugin() {
  const alias: Record<string, string> = {
    'react/jsx-runtime': resolve(
      __dirname,
      'packages/vuact/src/jsx-runtime.ts'
    ),
    'react/jsx-dev-runtime': resolve(
      __dirname,
      'packages/vuact/src/jsx-dev-runtime.ts'
    ),
    'react/compiler-runtime': resolve(
      __dirname,
      'packages/vuact/src/compiler-runtime.ts'
    ),
    react: resolve(__dirname, 'packages/vuact/src/index.ts'),
    'react-dom/test-utils': resolve(
      __dirname,
      'packages/vuact-dom/src/test-utils.ts'
    ),
    'react-dom/client': resolve(__dirname, 'packages/vuact-dom/src/client.ts'),
    'react-dom/server': resolve(__dirname, 'packages/vuact-dom/src/server.ts'),
    'react-dom/server.browser': resolve(
      __dirname,
      'packages/vuact-dom/src/server.browser.ts'
    ),
    'react-dom/server.edge': resolve(
      __dirname,
      'packages/vuact-dom/src/server.browser.ts'
    ),
    'react-dom/static': resolve(__dirname, 'packages/vuact-dom/src/static.ts'),
    'react-dom/static.browser': resolve(
      __dirname,
      'packages/vuact-dom/src/static.browser.ts'
    ),
    'react-dom/static.edge': resolve(
      __dirname,
      'packages/vuact-dom/src/static.browser.ts'
    ),
    'react-dom': resolve(__dirname, 'packages/vuact-dom/src/index.ts'),
    'shared/ReactFeatureFlags': resolve(
      __dirname,
      'packages/vuact-shared/src/ReactFeatureFlags.ts'
    ),
    // 'internal-test-utils': resolve(
    //   __dirname,
    //   'test/react-internal-test-utils'
    // ),
    // 'react-test-renderer': resolve(
    //   __dirname,
    //   'packages/vuact-test-renderer/src/index.ts'
    // ),
    // 'react-noop-renderer': resolve(
    //   __dirname,
    //   'packages/vuact-noop-renderer/index.ts'
    // ),
    // 'jest-react': resolve(__dirname, 'test/jest-react-mock.ts'),
    'scheduler/unstable_mock': resolve(__dirname, 'test/scheduler-mock.ts'),
    scheduler: resolve(__dirname, 'test/scheduler-mock.ts'),
  };

  return {
    name: 'vuact-test-alias',
    enforce: 'pre',
    resolveId(source: string, importer?: string) {
      const target = alias[source];
      if (target) {
        // __tests__ 目录中 react- 开头的文件才将 react 替换成 vuact
        // XXX 依赖包内的 react 依赖没法 alias 比如 react-cache
        if (importer?.includes('__tests__/react-')) {
          return target;
        }
      }
      return null;
    },
  };
}
