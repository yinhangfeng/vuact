import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // tests/generated 与 tests/component 都属于 vitest L2 范围；
    // tests/visual 与 tests/component-e2e 由 Playwright 接管。
    include: ['tests/generated/**/*.spec.ts', 'tests/component/**/*.spec.ts'],
    css: true,
    setupFiles: ['../../test/setup-environment.ts'],
  },
});
