import { existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function collectLeafTargets(value) {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectLeafTargets(item));
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((item) => collectLeafTargets(item));
  }
  return [];
}

function expandWildcardExportPaths(packageRoot, sourcePath, exportValue) {
  const targets = collectLeafTargets(exportValue).filter((item) =>
    item.includes('*')
  );
  if (!targets.length) {
    return [sourcePath];
  }
  const resolved = new Set();
  for (const target of targets) {
    const [prefix, suffix] = target.split('*');
    const baseDir = join(packageRoot, prefix.replace(/^\.\//, ''));
    if (!existsSync(baseDir)) {
      continue;
    }
    const candidates = suffix
      ? readdirSync(baseDir, { withFileTypes: true }).flatMap((entry) => {
          const childPath = join(baseDir, entry.name);
          if (entry.isDirectory()) {
            return readdirSync(childPath, { withFileTypes: true })
              .filter((child) => child.isFile())
              .map(
                (child) =>
                  `./${join(prefix.replace(/^\.\//, ''), entry.name, child.name).replace(/\\/g, '/')}`
              );
          }
          return `./${join(prefix.replace(/^\.\//, ''), entry.name).replace(/\\/g, '/')}`;
        })
      : readdirSync(baseDir, { withFileTypes: true }).map(
          (entry) =>
            `./${join(prefix.replace(/^\.\//, ''), entry.name).replace(/\\/g, '/')}`
        );
    const matcher = new RegExp(
      `^${escapeRegExp(prefix)}([^/]+?)${escapeRegExp(suffix)}$`
    );
    for (const candidate of candidates) {
      const match = candidate.match(matcher);
      if (!match) {
        continue;
      }
      resolved.add(
        sourcePath.replace(
          '*',
          match[1].replace(/\.(d\.)?[cm]?tsx?$/i, '').replace(/\.[^.]+$/g, '')
        )
      );
    }
  }
  return resolved.size ? [...resolved].sort() : [sourcePath];
}

export function getPublicExportPaths(packageJson, packageRoot) {
  const exportsField = packageJson.exports;
  if (
    !exportsField ||
    typeof exportsField === 'string' ||
    Array.isArray(exportsField)
  ) {
    return ['.'];
  }
  return Object.entries(exportsField)
    .filter(([key]) => key !== './package.json')
    .flatMap(([sourcePath, exportValue]) =>
      sourcePath.includes('*')
        ? expandWildcardExportPaths(packageRoot, sourcePath, exportValue)
        : [sourcePath]
    )
    .sort()
    .filter((value, index, array) => array.indexOf(value) === index);
}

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
