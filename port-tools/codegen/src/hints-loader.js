import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const ALLOWED_KINDS = new Set([
  'component',
  'reexport',
  'mixed',
  'asset',
  'unsupported',
  'unsupported-temporary',
  'unsupported-by-design',
]);

export async function loadExportHints(filePath) {
  if (!filePath || !existsSync(filePath)) {
    return {};
  }

  const source = await readFile(filePath, 'utf8');
  const objectSource = source
    .replace(/^\s*export\s+default\s+/m, 'return ')
    .replace(/\s+as\s+const\s*;?\s*$/m, ';');

  try {
    // hints 是仓库内可 review 的本地配置文件，MVP 阶段用受控求值支持 .ts 对象字面量。
    return Function(objectSource)();
  } catch (error) {
    throw new Error(
      `无法加载 export hints: ${filePath}\n${error instanceof Error ? error.message : String(error)}`
    );
  }
}

export function validateExportHints(hints) {
  const entries = hints.entries ?? {};
  for (const [sourcePath, entry] of Object.entries(entries)) {
    if (entry.kind && !ALLOWED_KINDS.has(entry.kind)) {
      throw new Error(
        `export-hints 中 ${sourcePath} 使用了未知 kind: ${entry.kind}`
      );
    }
    if (entry.kind?.startsWith('unsupported') && !entry.reason) {
      throw new Error(
        `export-hints 中 ${sourcePath} 标记为 ${entry.kind} 时必须提供 reason`
      );
    }
  }
}
