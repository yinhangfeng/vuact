import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('@vuact/fixture-react-ui Storybook 使用 Vuact runtime 配置', async () => {
  const [mainSource, previewSource] = await Promise.all([
    readFile('.storybook/main.ts', 'utf8'),
    readFile('.storybook/preview.ts', 'utf8'),
  ]);

  // 静态契约检查：main.ts 必须把 React 入口 alias 到 Vuact 并阻止预构建。
  for (const alias of [
    "'react/jsx-runtime'",
    "'react/jsx-dev-runtime'",
    'react:',
    "'react-dom/client'",
    "'react-dom/server'",
    "'react-dom'",
  ]) {
    expect(mainSource).toContain(alias);
  }

  expect(mainSource).toContain('optimizeDeps');
  expect(mainSource).toContain("'react'");
  expect(mainSource).toContain("'react-dom'");

  // preview.ts 必须按 Vuact 应用入口顺序在最顶部初始化 runtime。
  expect(previewSource).toContain("import 'vuact/setup-scheduler'");
  expect(previewSource).toContain("import 'vuact/setup-renderer'");
  expect(previewSource).toContain("import 'vuact-dom/register-dom-components'");
});

test('@vuact/fixture-react-ui Storybook iframe 不加载原始 React runtime', async ({
  page,
}) => {
  // 只收集 pageerror（脚本未捕获异常），不监听 console.error：
  // 组件运行期警告（如 ResizeObserver、findDOMNode）属于库行为，不在本 spec 关注范围。
  const pageErrors: string[] = [];

  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('/iframe.html?id=generated-button--smoke&viewMode=story');
  await expect(page.locator('body')).toBeVisible();
  await page.waitForTimeout(500);

  // performance API 拿到的 resource 列表只包含真实加载过的脚本，
  // 命中 react@ 或 react-dom@ 即说明 alias 没生效。
  const originalReactResources = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((name) => /node_modules\/\.pnpm\/(react|react-dom)@/.test(name))
  );

  expect(pageErrors).toEqual([]);
  expect(originalReactResources).toEqual([]);
});
