import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const outDir = path.resolve(
  process.env.PAGES_OUT_DIR || path.join(rootDir, 'pages-dist')
);
const examplesDir = path.join(rootDir, 'examples/dist');
const portsDir = path.join(rootDir, 'ports');

const PORT_TITLES = {
  antd: 'Ant Design',
  mui: 'MUI',
};

const CSS = `
:root {
  color-scheme: light dark;
  --bg: #f6f7f9;
  --panel: #ffffff;
  --text: #1f2328;
  --muted: #656d76;
  --border: #d8dee4;
  --accent: #0969da;
  --shadow: 0 1px 2px rgba(31, 35, 40, 0.06);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0d1117;
    --panel: #161b22;
    --text: #e6edf3;
    --muted: #8b949e;
    --border: #30363d;
    --accent: #58a6ff;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  line-height: 1.65;
}
.landing { max-width: 760px; margin: 0 auto; padding: 72px 24px; }
h1 { font-size: 32px; margin: 0 0 6px; }
.subtitle { color: var(--muted); margin: 0 0 28px; }
.site-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
.site-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text);
  box-shadow: var(--shadow);
  text-decoration: none;
}
.site-item:hover { border-color: var(--accent); }
.site-item-title { font-size: 18px; font-weight: 700; }
.site-item-desc { font-size: 13px; color: var(--muted); margin-top: 2px; }
.site-item-arrow { color: var(--muted); font-size: 20px; }
.tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 400;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--muted);
  vertical-align: middle;
}
`;

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const readJson = (filePath, fallback) => {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const loadPorts = () => {
  const ports = [];
  for (const entry of fs.readdirSync(portsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const portRoot = path.join(portsDir, entry.name);
    const config = readJson(
      path.join(portRoot, '.vuact-port/config.json'),
      null
    );
    if (!config) continue;
    if (String(config.sourcePackage || '').startsWith('@vuact-fixture')) {
      continue;
    }
    const portName = config.portName || entry.name;
    const storybookDir = path.join(portRoot, 'storybook-static');
    if (!fs.existsSync(path.join(storybookDir, 'index.html'))) {
      throw new Error(
        `Missing Storybook build for ${portName} at ${storybookDir}/index.html. Run pnpm --dir ports/${portName} storybook:build first.`
      );
    }
    const indexJson = readJson(path.join(storybookDir, 'index.json'), {});
    const entries = indexJson.entries ? Object.values(indexJson.entries) : [];
    const storyCount = entries.filter(
      (item) => !item.type || item.type === 'story'
    ).length;
    ports.push({
      id: portName,
      title: PORT_TITLES[portName] || portName,
      packageName: config.packageName || `@vuact/${portName}`,
      storybookDir,
      storyCount,
    });
  }
  return ports.sort((a, b) => a.id.localeCompare(b.id));
};

const renderLanding = (ports) => {
  const items = [
    {
      href: './examples/',
      title: 'Examples',
      desc: 'Vue / React 互操作示例与在线 REPL',
      tag: 'Demo',
    },
    ...ports.map((port) => ({
      href: `./${port.id}/`,
      title: port.title,
      desc: `${port.packageName} Storybook · ${port.storyCount} stories`,
      tag: 'Storybook',
    })),
  ];
  const list = items
    .map(
      (item) => `<li>
        <a class="site-item" href="${item.href}">
          <span>
            <span class="site-item-title">${escapeHtml(item.title)} <span class="tag">${escapeHtml(item.tag)}</span></span>
            <span class="site-item-desc">${escapeHtml(item.desc)}</span>
          </span>
          <span class="site-item-arrow">→</span>
        </a>
      </li>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Vuact Demos & Docs</title>
  <meta name="description" content="Vuact examples 与 port Storybook 文档站点列表" />
  <style>${CSS}</style>
</head>
<body>
  <main class="landing">
    <h1>Vuact Demos &amp; Docs</h1>
    <p class="subtitle">选择要查看的站点：</p>
    <ul class="site-list">
      ${list}
    </ul>
  </main>
</body>
</html>
`;
};

const build = () => {
  const exampleIndex = path.join(examplesDir, 'index.html');
  if (!fs.existsSync(exampleIndex)) {
    throw new Error(
      `Missing examples build at ${exampleIndex}. Run pnpm --filter examples examples:build first.`
    );
  }

  const ports = loadPorts();
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  fs.cpSync(examplesDir, path.join(outDir, 'examples'), { recursive: true });
  for (const port of ports) {
    const portOut = path.join(outDir, port.id);
    fs.cpSync(port.storybookDir, portOut, { recursive: true });
    console.log(
      `[pages-site] ${port.id}: ${port.storyCount} stories -> /${port.id}/`
    );
  }
  fs.writeFileSync(path.join(outDir, 'index.html'), renderLanding(ports));
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
  console.log(
    `[pages-site] built ${outDir}: examples + ${ports
      .map((port) => port.id)
      .join(', ')}`
  );
};

build();
