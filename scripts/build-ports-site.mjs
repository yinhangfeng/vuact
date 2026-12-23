import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, process.argv[2] ?? 'examples/dist/ports');
const portsDir = path.join(root, 'ports');

const PORT_TITLES = {
  antd: 'Ant Design',
  mui: 'MUI',
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function discoverPorts() {
  const ports = [];

  for (const entry of fs.readdirSync(portsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const portRoot = path.join(portsDir, entry.name);
    const configPath = path.join(portRoot, '.vuact-port', 'config.json');
    const storybookDir = path.join(portRoot, 'storybook-static');

    if (!fs.existsSync(configPath)) continue;

    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (String(config.sourcePackage).startsWith('@vuact-fixture')) continue;
    if (!fs.existsSync(path.join(storybookDir, 'index.html'))) {
      console.warn(
        `[ports-site] skip ${entry.name}: missing storybook-static/index.html`
      );
      continue;
    }

    const storybookIndex = JSON.parse(
      fs.readFileSync(path.join(storybookDir, 'index.json'), 'utf8')
    );
    const stories = Object.keys(storybookIndex.entries ?? {}).length;

    ports.push({
      id: entry.name,
      title: PORT_TITLES[entry.name] ?? config.sourcePackage ?? entry.name,
      packageName: config.packageName,
      sourcePackage: config.sourcePackage,
      stories,
    });
  }

  return ports.sort((left, right) => left.id.localeCompare(right.id));
}

function renderIndex(ports) {
  const items = ports
    .map(
      (port) => `      <li>
        <a class="port-link" href="./${escapeHtml(port.id)}/">
          <span class="port-info">
            <span class="port-title">${escapeHtml(port.title)}</span>
            <span class="port-description">${escapeHtml(port.sourcePackage)} → ${escapeHtml(port.packageName)}</span>
          </span>
          <span class="port-meta">
            <span class="port-stories">${port.stories} stories</span>
            <span class="port-arrow" aria-hidden="true">→</span>
          </span>
        </a>
      </li>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vuact Ports</title>
    <style>
      :root {
        color-scheme: light dark;
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
          'Segoe UI', sans-serif;
        background: #f6f7fb;
        color: #111827;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background:
          radial-gradient(circle at top left, #dbeafe 0, transparent 34rem),
          #f6f7fb;
      }

      main {
        width: min(880px, calc(100% - 40px));
        margin: 0 auto;
        padding: 88px 0 64px;
      }

      .eyebrow {
        margin: 0 0 12px;
        color: #2563eb;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0 0 14px;
        font-size: clamp(36px, 7vw, 56px);
        letter-spacing: -0.04em;
        line-height: 1.05;
      }

      .lead {
        max-width: 600px;
        margin: 0 0 40px;
        color: #4b5563;
        font-size: 17px;
        line-height: 1.6;
      }

      .port-list {
        display: grid;
        gap: 16px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .port-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        padding: 24px 26px;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.9);
        color: inherit;
        text-decoration: none;
        box-shadow: 0 1px 2px rgb(15 23 42 / 4%);
        transition:
          border-color 160ms ease,
          box-shadow 160ms ease,
          transform 160ms ease;
      }

      .port-link:hover,
      .port-link:focus-visible {
        border-color: #93c5fd;
        box-shadow: 0 10px 30px rgb(37 99 235 / 12%);
        outline: none;
        transform: translateY(-1px);
      }

      .port-info,
      .port-meta {
        display: flex;
        flex-direction: column;
      }

      .port-info {
        gap: 6px;
        min-width: 0;
      }

      .port-title {
        font-size: 23px;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .port-description {
        overflow: hidden;
        color: #6b7280;
        font-size: 14px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .port-meta {
        flex-shrink: 0;
        align-items: flex-end;
        gap: 10px;
      }

      .port-stories {
        padding: 5px 10px;
        border-radius: 999px;
        background: #eff6ff;
        color: #1d4ed8;
        font-size: 12px;
        font-weight: 600;
      }

      .port-arrow {
        color: #2563eb;
        font-size: 22px;
      }

      footer {
        margin-top: 36px;
        color: #6b7280;
        font-size: 14px;
      }

      footer a {
        color: inherit;
      }

      @media (max-width: 560px) {
        main {
          padding-top: 56px;
        }

        .port-link {
          align-items: flex-start;
          flex-direction: column;
          gap: 18px;
        }

        .port-meta {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }
      }

      @media (prefers-color-scheme: dark) {
        :root {
          background: #0b1120;
          color: #f8fafc;
        }

        body {
          background:
            radial-gradient(circle at top left, #1e3a8a 0, transparent 34rem),
            #0b1120;
        }

        .lead,
        .port-description,
        footer {
          color: #94a3b8;
        }

        .port-link {
          border-color: #1e293b;
          background: rgba(15, 23, 42, 0.88);
        }

        .port-link:hover,
        .port-link:focus-visible {
          border-color: #3b82f6;
        }

        .port-stories {
          background: #172554;
          color: #bfdbfe;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <header>
        <p class="eyebrow">Vuact</p>
        <h1>Ports</h1>
        <p class="lead">
          React UI libraries running on Vuact. Select a port to open its
          interactive Storybook demo.
        </p>
      </header>
      <ul class="port-list">
${items}
      </ul>
      <footer>
        <a href="../">← Back to examples</a>
      </footer>
    </main>
  </body>
</html>
`;
}

const ports = discoverPorts();
if (ports.length === 0) {
  throw new Error(
    'No built port Storybooks found under ports/*/storybook-static'
  );
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const port of ports) {
  fs.cpSync(
    path.join(portsDir, port.id, 'storybook-static'),
    path.join(outDir, port.id),
    { recursive: true }
  );
}

fs.writeFileSync(path.join(outDir, 'index.html'), renderIndex(ports));

console.log(`[ports-site] wrote ${path.relative(root, outDir)}`);
for (const port of ports) {
  console.log(`- ${port.id}: ${port.title} (${port.stories} stories)`);
}
