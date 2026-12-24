/**
 * `preview-server.mjs` 的类型声明（L3 Playwright 配置复用）。
 */
export interface PreviewWebServerOptions {
  /** 监听端口，默认 6006；可被 VUACT_L3_PORT 覆盖 */
  port?: number;
  /** 静态站点挂载路径，默认 `/`（GitHub Pages 场景用 `/vuact/<port>/`） */
  base?: string;
  /** 默认 127.0.0.1 */
  host?: string;
  /** 相对 cwd 的静态目录，默认 `storybook-static` */
  dir?: string;
  /** 显式 cwd（用于解析 dir） */
  cwd?: string;
  /** webServer 就绪超时，默认 60s */
  timeout?: number;
}

export interface PreviewWebServerConfig {
  command: string;
  url: string;
  reuseExistingServer: false;
  timeout: number;
  stdout: 'pipe';
  stderr: 'pipe';
}

export function createPreviewWebServer(
  options?: PreviewWebServerOptions
): PreviewWebServerConfig;

export function createPreviewBaseURL(options?: {
  port?: number;
  host?: string;
}): string;
