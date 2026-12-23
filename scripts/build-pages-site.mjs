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

const SITE_CSS = `
:root {
  color-scheme: light dark;
  --bg: #f6f7f9;
  --panel: #ffffff;
  --text: #1f2328;
  --muted: #656d76;
  --border: #d8dee4;
  --accent: #0969da;
  --code-bg: #f0f2f4;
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
    --code-bg: #21262d;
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
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
code {
  background: var(--code-bg);
  border-radius: 4px;
  padding: 0.1em 0.35em;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}
pre {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 14px;
  overflow-x: auto;
}
pre code { background: transparent; padding: 0; }
.layout { display: grid; grid-template-columns: 240px minmax(0, 1fr); min-height: 100vh; }
.sidebar {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
  overflow-y: auto;
  padding: 20px 16px;
  background: var(--panel);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.brand { font-size: 16px; font-weight: 700; }
.brand small { display: block; font-size: 12px; font-weight: 400; color: var(--muted); }
.nav { display: flex; flex-direction: column; gap: 4px; }
.nav a {
  display: block;
  color: var(--text);
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 14px;
}
.nav a:hover { background: var(--code-bg); text-decoration: none; }
.nav a.active { background: var(--code-bg); color: var(--accent); font-weight: 600; }
.nav a.back { color: var(--muted); margin-bottom: 8px; }
.main { width: 100%; max-width: 1000px; margin: 0 auto; padding: 32px 28px 64px; }
.page-title { margin: 0 0 4px; font-size: 28px; }
.page-desc { margin: 0 0 24px; color: var(--muted); }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin: 20px 0 28px; }
.stat {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px 16px;
  box-shadow: var(--shadow);
}
.stat-value { font-size: 22px; font-weight: 700; line-height: 1.2; }
.stat-label { font-size: 12px; color: var(--muted); margin-top: 4px; }
.section {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px 24px;
  margin: 18px 0;
  box-shadow: var(--shadow);
}
.section > h1:first-child, .section > h2:first-child, .section > h3:first-child { margin-top: 0; }
.section h1 { font-size: 24px; }
.section h2 { font-size: 20px; margin-top: 28px; padding-bottom: 6px; border-bottom: 1px solid var(--border); }
.section h3 { font-size: 16px; margin-top: 22px; }
.section table { border-collapse: collapse; width: 100%; margin: 14px 0; font-size: 14px; }
.section th, .section td { border: 1px solid var(--border); padding: 8px 10px; text-align: left; vertical-align: top; }
.section th { background: var(--code-bg); }
.section blockquote { margin: 14px 0; padding: 8px 14px; border-left: 3px solid var(--accent); color: var(--muted); }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0 6px; }
.button {
  display: inline-block;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 12px;
  background: var(--panel);
  color: var(--text);
  font-size: 14px;
}
.button:hover { border-color: var(--accent); text-decoration: none; }
.toolbar { display: flex; gap: 12px; align-items: center; margin: 16px 0; }
.toolbar input {
  flex: 1;
  max-width: 360px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--panel);
  color: var(--text);
  font: inherit;
}
.muted { color: var(--muted); }
.component-list { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
.component-item { border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; background: var(--panel); }
.component-name { font-weight: 600; overflow-wrap: anywhere; }
.tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.tag { font-size: 11px; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--border); color: var(--muted); }
.tag.good { color: #1a7f37; border-color: #1a7f37; }
.tag.warn { color: #9a6700; border-color: #9a6700; }
.known-list, .review-list { padding-left: 20px; }
.known-item, .review-item { margin: 10px 0; }
.known-item strong, .review-item strong { margin-right: 6px; }
.landing { max-width: 760px; margin: 0 auto; padding: 72px 24px; }
.landing h1 { font-size: 32px; margin: 0 0 6px; }
.landing .subtitle { color: var(--muted); margin: 0 0 28px; }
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
}
.site-item:hover { border-color: var(--accent); text-decoration: none; }
.site-item-title { font-size: 18px; font-weight: 700; }
.site-item-desc { font-size: 13px; color: var(--muted); margin-top: 2px; }
.site-item-arrow { color: var(--muted); font-size: 20px; }
@media (max-width: 720px) {
  .layout { display: block; }
  .sidebar { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--border); }
  .nav { flex-direction: row; flex-wrap: wrap; }
  .main { padding: 22px 16px 48px; }
  .section { padding: 16px; }
}
`;

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const renderInline = (value) => {
  const text = String(value);
  return text
    .split(/(`[^`]+`)/g)
    .map((part) => {
      if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      }
      return escapeHtml(part)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
    })
    .join('');
};

const isTableSeparator = (line) =>
  /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);

const splitTableRow = (line) => {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
};

const isBlockStart = (line) => {
  const trimmed = line.trim();
  return (
    !trimmed ||
    trimmed.startsWith('```') ||
    /^#{1,6}\s/.test(trimmed) ||
    /^[-*]\s+/.test(trimmed) ||
    /^\d+\.\s+/.test(trimmed) ||
    /^>\s?/.test(trimmed) ||
    /^-{3,}$/.test(trimmed) ||
    (trimmed.includes('|') && trimmed.split('|').length >= 2)
  );
};

const renderMarkdown = (markdown) => {
  const lines = String(markdown || '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  const out = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const code = [];
      index++;
      while (index < lines.length && !lines[index].trim().startsWith('```')) {
        code.push(lines[index]);
        index++;
      }
      if (index < lines.length) index++;
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      index++;
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      out.push('<hr />');
      index++;
      continue;
    }

    if (
      trimmed.includes('|') &&
      index + 1 < lines.length &&
      isTableSeparator(lines[index + 1])
    ) {
      const headers = splitTableRow(line);
      index += 2;
      const rows = [];
      while (
        index < lines.length &&
        lines[index].trim() &&
        lines[index].includes('|')
      ) {
        rows.push(splitTableRow(lines[index]));
        index++;
      }
      const head = headers
        .map((cell) => `<th>${renderInline(cell)}</th>`)
        .join('');
      const body = rows
        .map(
          (row) =>
            `<tr>${headers
              .map(
                (_, cellIndex) =>
                  `<td>${renderInline(row[cellIndex] || '')}</td>`
              )
              .join('')}</tr>`
        )
        .join('');
      out.push(
        `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(
          `<li>${renderInline(lines[index].replace(/^\s*[-*]\s+/, ''))}</li>`
        );
        index++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(
          `<li>${renderInline(lines[index].replace(/^\s*\d+\.\s+/, ''))}</li>`
        );
        index++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quote.push(lines[index].replace(/^>\s?/, ''));
        index++;
      }
      out.push(`<blockquote>${renderInline(quote.join(' '))}</blockquote>`);
      continue;
    }

    const paragraph = [trimmed];
    index++;
    while (index < lines.length && !isBlockStart(lines[index])) {
      paragraph.push(lines[index].trim());
      index++;
    }
    out.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
  }

  return out.join('\n');
};

const readText = (filePath) =>
  fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';

const readJson = (filePath, fallback) => {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const extractStat = (markdown, label, fallback) => {
  const match = markdown.match(new RegExp(`${label}[：:]\\s*(\\d+)`, 'm'));
  return match ? Number(match[1]) : fallback;
};

const loadPorts = () => {
  const ports = [];
  for (const entry of fs.readdirSync(portsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const portRoot = path.join(portsDir, entry.name);
    const metaDir = path.join(portRoot, '.vuact-port');
    const config = readJson(path.join(metaDir, 'config.json'), null);
    if (!config) continue;
    if (String(config.sourcePackage || '').startsWith('@vuact-fixture')) {
      continue;
    }

    const portName = config.portName || entry.name;
    const title = PORT_TITLES[portName] || portName;
    const pkg = readJson(path.join(portRoot, 'package.json'), {});
    const meta = readJson(path.join(metaDir, 'meta.json'), {});
    const storyCoverage = readJson(path.join(metaDir, 'story-coverage.json'), {
      components: [],
    });
    const manifest = readJson(path.join(metaDir, 'export-manifest.json'), {
      entries: [],
    });
    const knownDiffs = readJson(path.join(metaDir, 'known-diffs.json'), {
      items: [],
    });
    const reviewCases = readJson(path.join(metaDir, 'review-cases.json'), {
      cases: [],
    });
    const coverageReport = readText(path.join(metaDir, 'coverage-report.md'));
    const qualityReport = readText(
      path.join(metaDir, 'component-quality-report.md')
    );
    const readme = readText(path.join(portRoot, 'README.md'));

    const metaComponents = Array.isArray(meta.components)
      ? meta.components
      : [];
    const storyComponents = Array.isArray(storyCoverage.components)
      ? storyCoverage.components
      : [];
    const manualStoryDir = path.join(portRoot, 'stories/manual');
    const manualStoryFiles = fs.existsSync(manualStoryDir)
      ? fs
          .readdirSync(manualStoryDir)
          .filter((file) => /\.stories\.tsx?$/.test(file))
      : [];
    const manualStoryNames = new Set(
      manualStoryFiles.map((file) => file.replace(/\.stories\.tsx?$/, ''))
    );
    const toKebabCase = (name) =>
      String(name)
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .toLowerCase();
    const componentMap = new Map();
    for (const component of metaComponents) {
      componentMap.set(component.name, {
        name: component.name,
        configSource: component.configSource || 'none',
        generatedStory: false,
        manualStory: manualStoryNames.has(toKebabCase(component.name)),
        reviewPlaceholder: false,
      });
    }
    for (const story of storyComponents) {
      const current = componentMap.get(story.name) || {
        name: story.name,
        configSource: 'none',
      };
      componentMap.set(story.name, {
        ...current,
        generatedStory: Boolean(story.generatedStory),
        manualStory: Boolean(story.manualStory) || current.manualStory,
        reviewPlaceholder: Boolean(story.reviewPlaceholder),
      });
    }
    const components = [...componentMap.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    const publicEntries = Array.isArray(manifest.entries)
      ? manifest.entries.length
      : 0;
    const unsupportedEntries = Array.isArray(manifest.entries)
      ? manifest.entries.filter((item) => item.kind === 'unsupported-temporary')
          .length
      : 0;

    ports.push({
      id: portName,
      title,
      packageName: config.packageName || pkg.name || portName,
      sourcePackage: config.sourcePackage || '',
      sourceRepository: config.sourceRepository || '',
      description: `@vuact/${portName} 适配文档`,
      peerDependencies: pkg.peerDependencies || {},
      components,
      stats: {
        components: components.length,
        manualStories: manualStoryFiles.length,
        generatedStories: components.filter((item) => item.generatedStory)
          .length,
        publicEntries: extractStat(
          coverageReport,
          '总公开入口数',
          publicEntries
        ),
        supportedEntries: extractStat(
          coverageReport,
          '已支持入口数',
          publicEntries - unsupportedEntries
        ),
        unsupportedEntries: extractStat(
          coverageReport,
          'unsupported 项数',
          unsupportedEntries
        ),
        knownDiffs: extractStat(
          coverageReport,
          'known-diff 项数',
          knownDiffs.items?.length || 0
        ),
        reviewCases: reviewCases.cases?.length || 0,
      },
      knownDiffItems: knownDiffs.items || [],
      reviewCases: reviewCases.cases || [],
      coverageReport,
      qualityReport,
      readme,
    });
  }
  return ports.sort((a, b) => a.id.localeCompare(b.id));
};

const docShell = ({ port, active, title, description, content }) => {
  const navItems = [
    ['index', './', '概览'],
    ['components', './components.html', '组件'],
    ['reports', './reports.html', '兼容性与报告'],
  ];
  const nav = navItems
    .map(
      ([key, href, label]) =>
        `<a href="${href}"${key === active ? ' class="active"' : ''}>${label}</a>`
    )
    .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} · ${escapeHtml(port.title)} Docs</title>
  <meta name="description" content="${escapeHtml(description || port.description)}" />
  <style>${SITE_CSS}</style>
</head>
<body>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">${escapeHtml(port.title)}<small>${escapeHtml(port.packageName)}</small></div>
      <nav class="nav">
        <a class="back" href="../">← 全部站点</a>
        ${nav}
      </nav>
    </aside>
    <main class="main">
      <h1 class="page-title">${escapeHtml(title)}</h1>
      <p class="page-desc">${escapeHtml(descOrEmpty(description, port.description))}</p>
      ${content}
    </main>
  </div>
</body>
</html>
`;
};

const descOrEmpty = (description, fallback) => description || fallback || '';

const renderStatCards = (stats) => {
  const items = [
    ['组件', stats.components],
    ['Generated Stories', stats.generatedStories],
    ['Manual Stories', stats.manualStories],
    ['公开入口', stats.publicEntries],
    ['已支持入口', stats.supportedEntries],
    ['不支持入口', stats.unsupportedEntries],
    ['Known Diff', stats.knownDiffs],
    ['Review Case', stats.reviewCases],
  ];
  return `<div class="stats">${items
    .map(
      ([label, value]) =>
        `<div class="stat"><div class="stat-value">${escapeHtml(value)}</div><div class="stat-label">${escapeHtml(label)}</div></div>`
    )
    .join('')}</div>`;
};

const renderPortIndex = (port) => {
  const readme = port.readme.replace(/^# .*\n+/, '');
  const content = `
    ${renderStatCards(port.stats)}
    <div class="actions">
      <a class="button" href="./components.html">查看 ${port.stats.components} 个组件</a>
      <a class="button" href="./reports.html">覆盖率与已知差异</a>
    </div>
    <section class="section">
      <h2>文档</h2>
      ${readme ? renderMarkdown(readme) : '<p class="muted">暂无 README 内容。</p>'}
    </section>
  `;
  return docShell({
    port,
    active: 'index',
    title: `${port.title} 适配文档`,
    description: `${port.packageName} · 基于 ${port.sourcePackage} 的 Vuact 适配包。`,
    content,
  });
};

const renderPortComponents = (port) => {
  const items = port.components
    .map((component) => {
      const tags = [];
      if (component.manualStory) {
        tags.push('<span class="tag good">manual story</span>');
      }
      if (component.generatedStory) {
        tags.push('<span class="tag good">generated story</span>');
      }
      if (component.reviewPlaceholder) {
        tags.push('<span class="tag warn">review placeholder</span>');
      }
      if (component.configSource) {
        tags.push(
          `<span class="tag">config: ${escapeHtml(component.configSource)}</span>`
        );
      }
      return `<li class="component-item" data-name="${escapeHtml(component.name.toLowerCase())}">
        <div class="component-name">${escapeHtml(component.name)}</div>
        <div class="tags">${tags.join('')}</div>
      </li>`;
    })
    .join('\n');

  const content = `
    <div class="toolbar">
      <input id="component-filter" type="search" placeholder="搜索组件…" aria-label="搜索组件" />
      <span id="component-count" class="muted">${port.components.length} 个组件</span>
    </div>
    <ul class="component-list" id="component-list">
      ${items}
    </ul>
    <script>
      const filter = document.getElementById('component-filter');
      const count = document.getElementById('component-count');
      const items = Array.from(document.querySelectorAll('.component-item'));
      filter.addEventListener('input', () => {
        const query = filter.value.trim().toLowerCase();
        let visible = 0;
        for (const item of items) {
          const show = !query || item.dataset.name.includes(query);
          item.style.display = show ? '' : 'none';
          if (show) visible++;
        }
        count.textContent = visible + ' / ${port.components.length} 个组件';
      });
    </script>
  `;
  return docShell({
    port,
    active: 'components',
    title: '组件列表',
    description: `包含 ${port.packageName} 的 ${port.components.length} 个组件及 Story 覆盖信息。`,
    content,
  });
};

const renderPortReports = (port) => {
  const knownItems = port.knownDiffItems
    .map((item) => {
      const details = [
        item.kind
          ? `<span class="tag warn">${escapeHtml(item.kind)}</span>`
          : '',
        item.scope ? `<span class="tag">${escapeHtml(item.scope)}</span>` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const lines = [
        item.reason,
        item.impact,
        item.since ? `Since: ${item.since}` : '',
      ]
        .filter(Boolean)
        .map((line) => `<div>${renderInline(line)}</div>`)
        .join('');
      return `<li class="known-item">${details}<div>${lines}</div></li>`;
    })
    .join('');

  const reviewItems = port.reviewCases
    .map(
      (item) =>
        `<li class="review-item"><strong>${escapeHtml(item.componentName || item.id)}</strong>${item.kind ? `<span class="tag">${escapeHtml(item.kind)}</span>` : ''}<div>${renderInline(item.reason || '')}</div></li>`
    )
    .join('');

  const content = `
    ${renderStatCards(port.stats)}
    <section class="section">
      <h2>Known Diffs</h2>
      ${
        knownItems
          ? `<ul class="known-list">${knownItems}</ul>`
          : '<p class="muted">暂无 known diff。</p>'
      }
    </section>
    <section class="section">
      <h2>Review Cases</h2>
      ${
        reviewItems
          ? `<ul class="review-list">${reviewItems}</ul>`
          : '<p class="muted">暂无 review case。</p>'
      }
    </section>
    <section class="section">
      <h2>覆盖率报告</h2>
      ${
        port.coverageReport
          ? renderMarkdown(port.coverageReport.replace(/^# .*\n+/, ''))
          : '<p class="muted">暂无覆盖率报告。</p>'
      }
    </section>
    ${
      port.qualityReport
        ? `<section class="section"><h2>组件质量报告</h2>${renderMarkdown(
            port.qualityReport.replace(/^# .*\n+/, '')
          )}</section>`
        : ''
    }
  `;
  return docShell({
    port,
    active: 'reports',
    title: '兼容性与报告',
    description: '覆盖范围、暂时限制、已知差异与组件质量记录。',
    content,
  });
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
      desc: `${port.packageName} 适配文档 · ${port.stats.components} 个组件`,
      tag: 'Docs',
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
  <meta name="description" content="Vuact examples 与 port 文档站点列表" />
  <style>${SITE_CSS}</style>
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
  fs.writeFileSync(path.join(outDir, 'index.html'), renderLanding(ports));
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

  for (const port of ports) {
    const portOut = path.join(outDir, port.id);
    fs.mkdirSync(portOut, { recursive: true });
    fs.writeFileSync(path.join(portOut, 'index.html'), renderPortIndex(port));
    fs.writeFileSync(
      path.join(portOut, 'components.html'),
      renderPortComponents(port)
    );
    fs.writeFileSync(
      path.join(portOut, 'reports.html'),
      renderPortReports(port)
    );
    console.log(
      `[pages-site] ${port.id}: ${port.components.length} components, ${port.stats.manualStories} manual stories`
    );
  }

  console.log(
    `[pages-site] built ${outDir}: examples + ${ports
      .map((port) => port.id)
      .join(', ')}`
  );
};

build();
