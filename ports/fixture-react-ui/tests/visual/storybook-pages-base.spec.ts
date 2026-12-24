import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/**
 * GitHub Pages 用嵌套 base 发布 Storybook（`/vuact/fixture-react-ui/`），而 L3 其余用例都
 * 以 `/iframe.html?id=...` 这类根路径访问，所以这里单独起一个挂在
 * `/vuact/fixture-react-ui/` 下的静态服务，验证「发布形态」真的能加载 story。
 *
 * 同时兜住一类回归：如果构建产物里的资源引用被改成绝对路径（`/assets/...`），
 * 根路径服务仍然能跑通，但 Pages 上的嵌套路径会整站 404 —— 这个用例会失败。
 *
 * 服务用 `--port 0`（内核分配空闲端口）再从启动日志里取实际端口：固定端口在
 * `fullyParallel` 下会撞车（两个用例落到不同 worker，各自 spawn 一个服务抢同一
 * 端口 → EADDRINUSE → 「did not become ready」）。
 */
const BASE = '/vuact/fixture-react-ui/';
const SERVER = new URL(
  '../../../../port-tools/test/src/static-server.mjs',
  import.meta.url
).pathname;

// 共用同一个静态服务，两个用例必须在同一 worker 内串行，beforeAll/afterAll 才各跑一次。
test.describe.configure({ mode: 'serial' });

let server: ChildProcess | null = null;
let origin = '';

const startStaticServer = () =>
  new Promise<string>((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [
        SERVER,
        '--dir',
        'storybook-static',
        '--host',
        '127.0.0.1',
        '--port',
        '0',
        '--base',
        BASE,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    server = child;

    let output = '';
    let settled = false;
    const settle = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn();
    };
    const timer = setTimeout(() => {
      settle(() =>
        reject(
          new Error(`static server for ${BASE} did not report a port in 20s`)
        )
      );
    }, 20_000);

    child.stdout?.on('data', (chunk: Buffer) => {
      output += String(chunk);
      const matched = output.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (matched) {
        settle(() => resolve(`http://127.0.0.1:${matched[1]}`));
      }
    });
    child.stderr?.on('data', (chunk: Buffer) => {
      output += String(chunk);
    });
    child.on('error', (error) =>
      settle(() => reject(new Error(`static server failed: ${error.message}`)))
    );
    child.on('exit', (code) =>
      settle(() =>
        reject(
          new Error(`static server exited with code ${code}: ${output.trim()}`)
        )
      )
    );
  });

test.beforeAll(async () => {
  expect(existsSync('storybook-static/index.html')).toBe(true);
  origin = await startStaticServer();
});

test.afterAll(() => {
  server?.kill('SIGTERM');
  server = null;
});

test('Storybook 静态产物可以挂在 GitHub Pages 嵌套 base 下加载 story', async ({
  page,
}) => {
  const response = await page.goto(
    `${origin}${BASE}iframe.html?id=generated-button--smoke&viewMode=story`
  );
  expect(response?.status()).toBe(200);
  // 资源（js/css）如果被写成绝对路径，这里会因为 404 而拿不到 story 内容。
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.locator('#storybook-root')).toBeAttached();
  // story chunk 是异步加载的，用 poll 等待真正渲染出内容。
  await expect
    .poll(
      async () =>
        page.evaluate(
          () => document.querySelectorAll('#storybook-root *').length
        ),
      { timeout: 15_000 }
    )
    .toBeGreaterThan(0);
});

test('静态产物的资源引用保持相对路径（Pages 嵌套部署前提）', async ({
  page,
}) => {
  await page.goto(`${origin}${BASE}index.html`);
  const assetUrls = await page.evaluate(() =>
    Array.from(document.querySelectorAll('script[src], link[href]'))
      .map((el) => el.getAttribute('src') ?? el.getAttribute('href') ?? '')
      .filter(Boolean)
  );
  expect(assetUrls.length).toBeGreaterThan(0);
  const absolute = assetUrls.filter((url) => url.startsWith('/'));
  expect(absolute).toEqual([]);
});
