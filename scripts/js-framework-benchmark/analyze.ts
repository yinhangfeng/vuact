import { brotliCompressSync, gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import {
  SourceMapConsumer,
  SourceNode,
  type RawSourceMap,
} from 'source-map-js';
import type {
  AssetSize,
  FrameworkName,
  FrameworkSizeReport,
  ModuleContribution,
  ModuleGroup,
  OfficialFrameworkResult,
  SizeComparison,
} from './types';

export interface AnalyzeInput {
  framework: FrameworkName;
  frameworkDir: string;
  entryHtml: string;
  official: OfficialFrameworkResult;
}

export function measureContent(content: Buffer | string): AssetSize {
  const buffer = Buffer.isBuffer(content) ? content : Buffer.from(content);
  return {
    rawBytes: buffer.byteLength,
    gzipBytes: gzipSync(buffer).byteLength,
    brotliBytes: brotliCompressSync(buffer).byteLength,
  };
}

export function classifyModule(id: string): ModuleGroup {
  const normalized = id.replaceAll('\\', '/');
  if (normalized.includes('/vuact-dom/')) return 'vuact-dom';
  if (normalized.includes('/vuact/')) return 'vuact';
  if (
    normalized.includes('/@vue/') ||
    normalized.includes('/vue/dist/') ||
    normalized.includes('/@vuact/runtime-dom/')
  ) {
    return 'vue-runtime';
  }
  if (
    normalized.includes('/frameworks/') ||
    normalized.includes('/src/main.')
  ) {
    return 'benchmark-app';
  }
  return 'other';
}

export async function analyzeBundleText(
  code: string,
  rawSourceMap: RawSourceMap
): Promise<ModuleContribution[]> {
  const consumer = new SourceMapConsumer(rawSourceMap);
  const node = SourceNode.fromStringWithSourceMap(code, consumer);
  const chunks = new Map<string, string[]>();
  node.walk((chunk, mapping) => {
    const id = mapping.source ?? '<generated>';
    const values = chunks.get(id) ?? [];
    values.push(chunk);
    chunks.set(id, values);
  });
  return [...chunks.entries()]
    .map(([id, values]) => ({
      id,
      group: classifyModule(id),
      ...measureContent(values.join('')),
    }))
    .sort((a, b) => b.rawBytes - a.rawBytes || a.id.localeCompare(b.id));
}

export async function analyzeFrameworkBundle(
  input: AnalyzeInput
): Promise<FrameworkSizeReport> {
  const entryHtml = await readFile(input.entryHtml, 'utf8');
  const assetPaths = [
    input.entryHtml,
    ...extractAssetReferences(entryHtml)
      .map((reference) => resolveAssetReference(reference, input.frameworkDir))
      .filter((file): file is string => file != null),
  ];
  const contents = await Promise.all(assetPaths.map((file) => readFile(file)));
  const assets = sumSizes(contents.map(measureContent));
  const modules: ModuleContribution[] = [];

  for (const file of assetPaths.filter((path) => path.endsWith('.js'))) {
    const mapPath = `${file}.map`;
    let code: string;
    let map: string;
    try {
      [code, map] = await Promise.all([
        readFile(file, 'utf8'),
        readFile(mapPath, 'utf8'),
      ]);
    } catch {
      throw new Error(
        `Missing source map for ${relative(input.frameworkDir, file)}`
      );
    }
    modules.push(...(await analyzeBundleText(code, JSON.parse(map))));
  }

  const mergedModules = mergeModules(modules);
  return {
    framework: input.framework,
    official: Object.fromEntries(
      input.official.results.map((result) => {
        const metric = result.values.total ?? result.values.DEFAULT;
        if (!metric)
          throw new Error(`Invalid official result ${result.benchmark}`);
        return [
          result.benchmark,
          {
            id: result.benchmark,
            median: metric.median,
            samples: metric.values,
          },
        ];
      })
    ),
    assets,
    modules: mergedModules,
    groups: groupModules(mergedModules),
  };
}

export function compareFrameworkSizes(
  vuact: FrameworkSizeReport,
  react: FrameworkSizeReport
): SizeComparison {
  return {
    rawBytes: vuact.assets.rawBytes - react.assets.rawBytes,
    gzipBytes: vuact.assets.gzipBytes - react.assets.gzipBytes,
    brotliBytes: vuact.assets.brotliBytes - react.assets.brotliBytes,
    rawRatio: ratio(vuact.assets.rawBytes, react.assets.rawBytes),
    gzipRatio: ratio(vuact.assets.gzipBytes, react.assets.gzipBytes),
    brotliRatio: ratio(vuact.assets.brotliBytes, react.assets.brotliBytes),
  };
}

function mergeModules(modules: ModuleContribution[]) {
  const merged = new Map<string, ModuleContribution>();
  for (const module of modules) {
    const current = merged.get(module.id);
    if (!current) {
      merged.set(module.id, { ...module });
      continue;
    }
    current.rawBytes += module.rawBytes;
    current.gzipBytes += module.gzipBytes;
    current.brotliBytes += module.brotliBytes;
  }
  return [...merged.values()].sort(
    (a, b) => b.rawBytes - a.rawBytes || a.id.localeCompare(b.id)
  );
}

function groupModules(modules: ModuleContribution[]) {
  const groups = Object.fromEntries(
    ['vuact-dom', 'vuact', 'vue-runtime', 'benchmark-app', 'other'].map(
      (group) => [group, { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 }]
    )
  ) as Record<ModuleGroup, AssetSize>;
  for (const module of modules) {
    const target = groups[module.group];
    target.rawBytes += module.rawBytes;
    target.gzipBytes += module.gzipBytes;
    target.brotliBytes += module.brotliBytes;
  }
  return groups;
}

function sumSizes(sizes: AssetSize[]) {
  return sizes.reduce<AssetSize>(
    (sum, size) => ({
      rawBytes: sum.rawBytes + size.rawBytes,
      gzipBytes: sum.gzipBytes + size.gzipBytes,
      brotliBytes: sum.brotliBytes + size.brotliBytes,
    }),
    { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 }
  );
}

function ratio(value: number, baseline: number) {
  return baseline === 0 ? null : value / baseline;
}

function extractAssetReferences(html: string) {
  return [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(
    (match) => match[1]!
  );
}

function resolveAssetReference(reference: string, frameworkDir: string) {
  const clean = reference.split(/[?#]/, 1)[0]!;
  if (!/\.(?:js|css)$/.test(clean)) return undefined;
  if (clean.startsWith('/css/')) return undefined;
  const marker = `/frameworks/`;
  if (clean.startsWith(marker)) {
    const parts = clean.slice(marker.length).split('/');
    return join(frameworkDir, ...parts.slice(2));
  }
  return join(frameworkDir, clean);
}
