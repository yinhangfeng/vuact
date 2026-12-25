import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { toPortRelativePath } from '../../shared/src/port-paths.js';

export async function writeMeta(metaPath, meta) {
  await mkdir(dirname(metaPath), { recursive: true });
  await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
}

export function createMeta({
  portRoot,
  sourcePackage,
  manifest,
  components,
  reexports,
}) {
  return {
    sourcePackage,
    generatedAt: new Date().toISOString(),
    components: components.map((item) => ({
      name: item.componentName,
      filePath: toPortRelativePath(portRoot, item.filePath),
      configSource: item.configSource ?? 'none',
      ...(item.inferred?.length ? { inferred: item.inferred } : {}),
      ...(item.review?.length ? { review: item.review } : {}),
    })),
    reexports: reexports.map((item) => ({
      sourcePath: item.sourcePath,
      filePath: toPortRelativePath(portRoot, item.filePath),
    })),
    needsManualReview: [
      ...manifest.entries
        .filter(
          (entry) =>
            entry.kind === 'mixed' || entry.kind.startsWith('unsupported')
        )
        .map((entry) => ({
          sourcePath: entry.sourcePath,
          kind: entry.kind,
          reason: entry.reason ?? '需要人工确认导出分类或支持策略',
        })),
      ...components.flatMap((item) =>
        (item.review ?? []).map((review) => ({
          componentName: item.componentName,
          kind: review.kind ?? 'manual-review',
          reason: review.reason ?? '需要人工确认组件语义',
        }))
      ),
    ],
  };
}
