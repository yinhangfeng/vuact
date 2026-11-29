import { cp, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { JfbReport, ModuleContribution } from './types';

export interface PublishInput {
  outputDir: string;
  report: JfbReport;
  rawFiles: Array<{ source: string; name: string }>;
}

export function renderJfbMarkdown(report: JfbReport) {
  const lines = [
    '# JS Framework Benchmark Size Report',
    '',
    `Created: ${report.createdAt}`,
    `Vuact commit: \`${escapeMarkdown(report.config.vuactCommit)}\``,
    `Upstream commit: \`${escapeMarkdown(report.config.upstreamCommit)}\``,
    '',
    '## Transfer size',
    '',
    '| Metric | Vuact | React | Delta | Vuact / React |',
    '| --- | ---: | ---: | ---: | ---: |',
    row('Raw', report, 'rawBytes', 'rawRatio'),
    row('Gzip', report, 'gzipBytes', 'gzipRatio'),
    row('Brotli', report, 'brotliBytes', 'brotliRatio'),
    '',
    '## Official page metrics',
    '',
    '| Metric | Vuact | React | Vuact / React |',
    '| --- | ---: | ---: | ---: |',
    officialRow('41_size-uncompressed', report),
    officialRow('42_size-compressed', report),
    officialRow('43_first-paint', report),
    '',
    'Official page totals remain authoritative. Module gzip and Brotli values below are isolated-slice estimates.',
    '',
    ...frameworkMarkdown('Vuact', report.frameworks.vuact.modules),
    ...frameworkMarkdown('React', report.frameworks.react.modules),
  ];
  return `${lines.join('\n')}\n`;
}

export function renderTreemapHtml(report: JfbReport) {
  const data = JSON.stringify(report).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Bundle composition</title>
<style>body{font:14px system-ui;margin:24px;color:#18212f}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}.map{display:flex;height:320px;border:1px solid #ccd}.box{min-width:2px;overflow:hidden;padding:8px;box-sizing:border-box;border-right:1px solid white}.vuact{background:#58b883}.vuact-dom{background:#3f8fc5}.vue-runtime{background:#91c788}.benchmark-app{background:#efb366}.other{background:#aaa}table{border-collapse:collapse;width:100%;margin-top:24px}td,th{border:1px solid #ccd;padding:6px;text-align:left}</style>
<h1>Bundle composition</h1><main id="maps"></main><table><thead><tr><th>Framework</th><th>Module</th><th>Group</th><th>Raw bytes</th></tr></thead><tbody id="rows"></tbody></table>
<script type="application/json" id="data">${data}</script>
<script>const report=JSON.parse(document.getElementById('data').textContent);const maps=document.getElementById('maps');const rows=document.getElementById('rows');for(const name of ['vuact','react']){const item=report.frameworks[name];const section=document.createElement('section');const title=document.createElement('h2');title.textContent=name;const map=document.createElement('div');map.className='map';for(const mod of item.modules){const box=document.createElement('div');box.className='box '+mod.group;box.style.flex=String(mod.rawBytes);box.title=mod.id+' '+mod.rawBytes+' bytes';box.textContent=mod.id.split('/').pop();map.append(box);const tr=document.createElement('tr');for(const value of [name,mod.id,mod.group,mod.rawBytes]){const td=document.createElement('td');td.textContent=String(value);tr.append(td)}rows.append(tr)}section.append(title,map);maps.append(section)}</script></html>\n`;
}

export async function publishReportAtomically(input: PublishInput) {
  const parent = dirname(input.outputDir);
  const staging = `${input.outputDir}.staging-${process.pid}`;
  const backup = `${input.outputDir}.backup-${process.pid}`;
  await mkdir(parent, { recursive: true });
  await rm(staging, { recursive: true, force: true });
  await rm(backup, { recursive: true, force: true });
  await mkdir(join(staging, 'raw'), { recursive: true });

  try {
    await Promise.all([
      writeFile(
        join(staging, 'latest.json'),
        `${JSON.stringify(input.report, null, 2)}\n`
      ),
      writeFile(join(staging, 'latest.md'), renderJfbMarkdown(input.report)),
      writeFile(join(staging, 'treemap.html'), renderTreemapHtml(input.report)),
    ]);
    for (const file of input.rawFiles) {
      const destination = join(staging, 'raw', file.name);
      await mkdir(dirname(destination), { recursive: true });
      await cp(file.source, destination);
    }

    let hadPrevious = false;
    try {
      await rename(input.outputDir, backup);
      hadPrevious = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    try {
      await rename(staging, input.outputDir);
      await rm(backup, { recursive: true, force: true });
    } catch (error) {
      if (hadPrevious) await rename(backup, input.outputDir);
      throw error;
    }
  } catch (error) {
    await rm(staging, { recursive: true, force: true });
    throw error;
  }
}

function row(
  label: string,
  report: JfbReport,
  size: 'rawBytes' | 'gzipBytes' | 'brotliBytes',
  ratio: 'rawRatio' | 'gzipRatio' | 'brotliRatio'
) {
  return `| ${label} | ${formatBytes(report.frameworks.vuact.assets[size])} | ${formatBytes(report.frameworks.react.assets[size])} | ${formatSignedBytes(report.comparison[size])} | ${formatRatio(report.comparison[ratio])} |`;
}

function frameworkMarkdown(label: string, modules: ModuleContribution[]) {
  return [
    `## ${label} top modules`,
    '',
    '| Module | Group | Raw | Gzip estimate | Brotli estimate |',
    '| --- | --- | ---: | ---: | ---: |',
    ...modules
      .slice(0, 20)
      .map(
        (module) =>
          `| ${escapeMarkdown(module.id)} | ${module.group} | ${formatBytes(module.rawBytes)} | ${formatBytes(module.gzipBytes)} | ${formatBytes(module.brotliBytes)} |`
      ),
    '',
  ];
}

function officialRow(id: string, report: JfbReport) {
  const vuact = report.frameworks.vuact.official[id]?.median;
  const react = report.frameworks.react.official[id]?.median;
  const ratio =
    vuact != null && react != null && react !== 0 ? vuact / react : null;
  return `| ${id} | ${formatMetric(vuact)} | ${formatMetric(react)} | ${formatRatio(ratio)} |`;
}

function escapeMarkdown(value: string) {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('|', '\\|')
    .replaceAll('`', '\\`');
}

function formatBytes(value: number) {
  return `${(value / 1024).toFixed(1)} KiB`;
}

function formatSignedBytes(value: number) {
  return `${value >= 0 ? '+' : ''}${formatBytes(value)}`;
}

function formatRatio(value: number | null) {
  return value == null ? 'n/a' : `${value.toFixed(2)}x`;
}

function formatMetric(value: number | undefined) {
  return value == null ? 'n/a' : value.toFixed(1);
}
