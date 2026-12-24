/**
 * L3（Playwright）用的 preview 服务配置工厂，供各适配包的
 * `playwright.config.ts` 复用。
 *
 * 设计约束（历史事故复盘）：
 * 1. **`reuseExistingServer` 必须为 false**：此前的配置是 `!process.env.CI`，
 *    本地会静默复用任何占着 6006 的进程。一旦那个进程是别的 port 的
 *    storybook、或者是上一轮遗留的孤儿 dev server 并在中途退出，
 *    几百条用例就会以 `net::ERR_CONNECTION_REFUSED` 集体失败，
 *    而失败信息完全不指向真正的原因。
 * 2. **跑静态构建产物而不是 dev server**：`test:l3` 里已经执行了
 *    `storybook:build`，用静态服务才能验证真正会发布到 GitHub Pages 的产物。
 * 3. **每个 port 独占端口**：端口可由 `VUACT_L3_PORT` 覆盖，默认值在各 port
 *    的配置里各自声明，避免多个 port 抢同一个 6006。
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverScript = fileURLToPath(
  new URL('./static-server.mjs', import.meta.url)
);

const normalizeBase = (base) => {
  const trimmed = `/${String(base ?? '/')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')}`;
  return trimmed === '/' ? '/' : `${trimmed}/`;
};

/**
 * @param {{ port?: number, base?: string, host?: string, dir?: string, cwd?: string, timeout?: number }} [options]
 */
export function createPreviewWebServer(options = {}) {
  const port = Number(process.env.VUACT_L3_PORT ?? options.port ?? 6006);
  const host = options.host ?? '127.0.0.1';
  const dir = options.dir ?? 'storybook-static';
  const base = normalizeBase(options.base ?? '/');
  const origin = `http://${host}:${port}`;
  const url = `${origin}${base}`;
  const cwd = options.cwd;

  return {
    command: `node ${JSON.stringify(serverScript)} --dir ${JSON.stringify(
      cwd ? path.resolve(cwd, dir) : dir
    )} --host ${host} --port ${port} --base ${base}`,
    url,
    // 复用会让「别的 port / 上一轮遗留进程」冒充本轮服务，必须关掉。
    reuseExistingServer: false,
    timeout: options.timeout ?? 60_000,
    stdout: 'pipe',
    stderr: 'pipe',
  };
}

/**
 * L3 的 baseURL：默认挂在根路径上（`iframe.html?id=...` 这类既有用例路径以 `/`
 * 开头，嵌套 base 会被 URL 解析吃掉）；GitHub Pages 的嵌套路径由
 * `tests/visual/storybook-pages-base.spec.ts` 单独做静态契约校验。
 */
export function createPreviewBaseURL(options = {}) {
  const port = Number(process.env.VUACT_L3_PORT ?? options.port ?? 6006);
  const host = options.host ?? '127.0.0.1';
  return `http://${host}:${port}`;
}
