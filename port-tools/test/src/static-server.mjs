#!/usr/bin/env node
/**
 * L3 用的零依赖静态文件服务。
 *
 * 为什么不用 `storybook dev`：
 * - `storybook dev` 是开发态产物，和 `storybook build` 产出的静态站点并不等价，
 *   L3 里 `storybook:build` 出来的东西从来没被真正加载过；
 * - 开发态服务启动慢、内存高，在 CI / 并行场景下容易被 OOM 或提前退出，
 *   表现为整片 `net::ERR_CONNECTION_REFUSED`（历史事故），与用例本身无关。
 *
 * `--base` 用来复刻 GitHub Pages 的嵌套路径（`/vuact/antd/`、`/vuact/mui/`），
 * 保证静态产物在子路径下也能正确加载（storybook 产物里的资源都是相对路径）。
 *
 * 用法：
 *   node port-tools/test/src/static-server.mjs \
 *     --dir storybook-static --port 6016 --base /vuact/mui/ [--host 127.0.0.1]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const MIME = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.gif', 'image/gif'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
  ['.ttf', 'font/ttf'],
  ['.otf', 'font/otf'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.mdx', 'text/plain; charset=utf-8'],
  ['.wasm', 'application/wasm'],
]);

const parseArgs = (argv) => {
  const options = {
    dir: 'storybook-static',
    port: 6006,
    host: '127.0.0.1',
    base: '/',
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (flag === '--dir' && value) {
      options.dir = value;
      i++;
    } else if (flag === '--port' && value) {
      options.port = Number(value);
      i++;
    } else if (flag === '--host' && value) {
      options.host = value;
      i++;
    } else if (flag === '--base' && value) {
      options.base = value;
      i++;
    }
  }
  const base = `/${options.base.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  options.base = base === '/' ? '/' : `${base}/`;
  return options;
};

const { dir, port, host, base } = parseArgs(process.argv.slice(2));
const root = path.resolve(dir);

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(
    `[static-server] missing ${path.join(root, 'index.html')}; run "pnpm storybook:build" first`
  );
  process.exit(1);
}

const resolveFile = (pathname) => {
  let relative = pathname;
  if (base !== '/') {
    if (!relative.startsWith(base)) {
      return null;
    }
    relative = relative.slice(base.length);
  } else {
    relative = relative.replace(/^\/+/, '');
  }
  if (relative === '' || relative.endsWith('/')) {
    relative += 'index.html';
  }
  const filePath = path.join(root, relative);
  // 目录穿越保护
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    return null;
  }
  return filePath;
};

const server = http.createServer((request, response) => {
  let pathname = '/';
  try {
    pathname = decodeURIComponent(
      new URL(request.url ?? '/', 'http://localhost').pathname
    );
  } catch {
    response.writeHead(400).end('bad request');
    return;
  }

  const filePath = resolveFile(pathname);
  if (!filePath) {
    response
      .writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      .end('not found');
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response
        .writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        .end('not found');
      return;
    }
    response.writeHead(200, {
      'content-type':
        MIME.get(path.extname(filePath).toLowerCase()) ??
        'application/octet-stream',
      'content-length': stats.size,
      // 静态产物每次构建都会变，禁止缓存，避免拿到上一轮构建的 chunk。
      'cache-control': 'no-store',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    fs.createReadStream(filePath).pipe(response);
  });
});

server.listen(port, host, () => {
  // `--port 0` 时由内核分配空闲端口，日志必须打印真实端口，
  // 调用方（测试）靠它拿到实际地址，避免固定端口在并行下撞车。
  const address = server.address();
  const actualPort =
    address && typeof address === 'object' ? address.port : port;
  console.log(
    `[static-server] serving ${root} at http://${host}:${actualPort}${base}`
  );
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
