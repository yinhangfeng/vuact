import { existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { getPublicExportPaths } from '../../shared/src/public-exports.js';

const require = createRequire(import.meta.url);

export function findWorkspaceRoot(startDir = process.cwd()) {
  let current = resolve(startDir);
  while (current !== dirname(current)) {
    if (existsSync(join(current, 'pnpm-workspace.yaml'))) {
      return current;
    }
    current = dirname(current);
  }
  return resolve(startDir);
}

export async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

export function resolvePortRoot(port) {
  if (!port) {
    throw new Error('缺少必填参数：--port <ports/name>');
  }
  return resolve(port);
}

export async function readPortFiles(portRoot) {
  return {
    portRoot,
    packageJson: await readJson(join(portRoot, 'package.json')),
    manifest: await readJson(
      join(portRoot, '.vuact-port/export-manifest.json')
    ),
    meta: await readJson(join(portRoot, '.vuact-port/meta.json')),
    readme: existsSync(join(portRoot, 'README.md'))
      ? await readFile(join(portRoot, 'README.md'), 'utf8')
      : '',
  };
}

export function findWorkspacePackageJson(
  packageName,
  cwd = findWorkspaceRoot()
) {
  for (const workspaceDir of ['fixtures', 'packages', 'ports', 'tools']) {
    const root = join(cwd, workspaceDir);
    if (!existsSync(root)) {
      continue;
    }
    for (const child of readdirSync(root, { withFileTypes: true })) {
      if (!child.isDirectory()) {
        continue;
      }
      const packageJsonPath = join(root, child.name, 'package.json');
      if (!existsSync(packageJsonPath)) {
        continue;
      }
      const packageJson = require(packageJsonPath);
      if (packageJson.name === packageName) {
        return { path: packageJsonPath, value: packageJson };
      }
    }
  }
  return undefined;
}

export function resolveSourcePackageJson(
  packageName,
  cwd = findWorkspaceRoot()
) {
  const workspacePackage = findWorkspacePackageJson(packageName, cwd);
  if (workspacePackage) {
    return workspacePackage;
  }
  const packageJsonPath = require.resolve(`${packageName}/package.json`, {
    paths: [cwd],
  });
  return {
    path: packageJsonPath,
    value: require(packageJsonPath),
  };
}

export { getPublicExportPaths };

export function sourcePathToEntryFile(portRoot, sourcePath) {
  if (sourcePath === '.') {
    return join(portRoot, 'src/index.ts');
  }
  return join(portRoot, `src/${sourcePath.replace(/^\.\//, '')}.ts`);
}

export function isUnsupportedKind(kind) {
  return (
    kind === 'unsupported' ||
    kind === 'unsupported-temporary' ||
    kind === 'unsupported-by-design'
  );
}

export function isSupportedEntry(entry) {
  return !isUnsupportedKind(entry.kind) && entry.kind !== 'asset';
}

export function makeIssue(message, detail) {
  return detail ? `${message}: ${detail}` : message;
}

export function assertNoIssues(title, issues) {
  if (issues.length) {
    throw new Error(`${title} 失败\n- ${issues.join('\n- ')}`);
  }
}

export function toRelativePath(filePath) {
  return filePath.replace(`${process.cwd()}/`, '');
}
