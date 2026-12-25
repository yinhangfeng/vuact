import { existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import {
  assertNoIssues,
  findWorkspaceRoot,
  makeIssue,
  readPortFiles,
} from './utils.js';
import { resolveRecordedPath } from '../../shared/src/port-paths.js';

function listGeneratedWrappers(dir) {
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(dir, entry.name);
    if (entry.isDirectory()) {
      return listGeneratedWrappers(filePath);
    }
    return entry.isFile() && /\.(ts|tsx)$/.test(entry.name) ? [filePath] : [];
  });
}

function importsRuntimeHints(source) {
  return (
    /from\s+['"][^'"]*(?:\.\.\/hints|src\/hints|\/hints)['"]/.test(source) ||
    /import\s+[^;]+['"][^'"]*(?:\.\.\/hints|src\/hints|\/hints)['"]/.test(
      source
    )
  );
}

function usesRuntimeHintsAsOptions(source) {
  return /r2v\s*\([\s\S]*,\s*(?:componentHints|hints\b|[A-Za-z0-9_$]*Hints\s*\[)/.test(
    source
  );
}

function hasInlineR2VOptions(source) {
  return /r2v\s*\([^,]+,\s*\{/.test(source);
}

function hasR2VSecondArg(source) {
  return /r2v\s*\([^,]+,/.test(source);
}

export async function runL1({ portRoot }) {
  const { meta } = await readPortFiles(portRoot);
  // meta 记录的是相对端口根目录的路径；历史 meta 写的是本机绝对路径，这里兼容解析。
  const workspaceRoot = findWorkspaceRoot(portRoot);
  const resolveMetaPath = (filePath) => resolveRecordedPath(portRoot, filePath);
  const toDisplayPath = (filePath) => relative(workspaceRoot, filePath);
  const issues = [];
  const seenFiles = new Map();
  const recordedFiles = new Set();

  for (const component of meta.components ?? []) {
    const componentFilePath = component.filePath
      ? resolveMetaPath(component.filePath)
      : undefined;
    if (!componentFilePath || !existsSync(componentFilePath)) {
      issues.push(
        makeIssue(
          `组件 wrapper 文件不存在`,
          component.filePath
            ? `${component.name}（meta 记录：${component.filePath}）`
            : component.name
        )
      );
      continue;
    }

    const filePath = componentFilePath;
    recordedFiles.add(filePath);
    const duplicatedBy = seenFiles.get(filePath);
    if (duplicatedBy) {
      issues.push(
        makeIssue(
          `组件 wrapper 文件重复登记`,
          `${component.name} 与 ${duplicatedBy}`
        )
      );
    } else {
      seenFiles.set(filePath, component.name);
    }

    const source = await readFile(filePath, 'utf8');
    if (!source.includes('r2v(')) {
      issues.push(
        makeIssue(`组件 wrapper 未调用 r2v`, toDisplayPath(filePath))
      );
    }
    if (!source.includes('vuact')) {
      issues.push(
        makeIssue(
          `组件 wrapper 未从 vuact 引入桥接能力`,
          toDisplayPath(filePath)
        )
      );
    }
    if (importsRuntimeHints(source)) {
      issues.push(
        makeIssue(`组件 wrapper 不得运行时导入 hints`, toDisplayPath(filePath))
      );
    }
    if (usesRuntimeHintsAsOptions(source)) {
      issues.push(
        makeIssue(
          `组件 wrapper 的 r2v 第二参数不得来自运行时 hints 表`,
          toDisplayPath(filePath)
        )
      );
    }

    const configSource = component.configSource ?? 'none';
    if (configSource === 'none' && hasR2VSecondArg(source)) {
      issues.push(
        makeIssue(
          `configSource 为 none 的组件应使用最小 r2v 调用`,
          component.name
        )
      );
    }
    if (
      ['inferred', 'manual', 'mixed'].includes(configSource) &&
      !hasInlineR2VOptions(source)
    ) {
      issues.push(
        makeIssue(
          `有配置来源的组件应内联 R2VOptions`,
          `${component.name} (${configSource})`
        )
      );
    }
    if (
      configSource === 'manual-review' &&
      !(component.review ?? []).some((item) => item.reason)
    ) {
      issues.push(makeIssue(`manual-review 组件缺少原因`, component.name));
    }
  }

  for (const reexport of meta.reexports ?? []) {
    const reexportPath = reexport.filePath
      ? resolveMetaPath(reexport.filePath)
      : undefined;
    if (!reexportPath || !existsSync(reexportPath)) {
      issues.push(makeIssue(`re-export 文件不存在`, reexport.sourcePath));
    }
  }

  for (const filePath of listGeneratedWrappers(
    join(portRoot, 'src/components')
  )) {
    if (recordedFiles.has(resolve(filePath))) {
      continue;
    }
    const source = await readFile(filePath, 'utf8');
    if (source.includes('该文件由 vuact codegen 生成')) {
      issues.push(
        makeIssue(
          `存在 meta 未记录的陈旧 generated wrapper`,
          toDisplayPath(filePath)
        )
      );
    }
  }

  for (const review of meta.needsManualReview ?? []) {
    if (!review.reason) {
      issues.push(
        makeIssue(
          `人工审阅项缺少原因`,
          review.componentName ?? review.sourcePath ?? 'unknown'
        )
      );
    }
  }

  assertNoIssues('L1 包装契约校验', issues);
  return {
    name: 'L1',
    passed: true,
    components: meta.components?.length ?? 0,
    reexports: meta.reexports?.length ?? 0,
  };
}
