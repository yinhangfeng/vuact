#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { dirname, join, resolve } from 'node:path';
import {
  loadComponentHints,
  validateComponentHints,
} from './component-hints.js';
import { loadExportHints, validateExportHints } from './hints-loader.js';
import {
  createExportManifest,
  resolvePackageJson,
  writeExportManifest,
} from './manifest.js';
import { emitComponentWrappers } from './emit-components.js';
import { emitReexports } from './emit-reexports.js';
import { emitMainEntry, updatePackageExports } from './emit-entries.js';
import { createMeta, writeMeta } from './meta.js';
import { createComponentSpecs, mergeComponentSpecs } from './component-spec.js';
import { inferComponentSpecsFromPackage } from './type-inference.js';
import {
  createCaseManifest,
  createReviewCases,
  emitGeneratedArtifacts,
  emitComponentScaffold,
  emitComponentE2eScaffold,
} from './generated-artifacts.js';

const DEFAULT_PORT_PATHS = {
  hints: 'src/hints.ts',
  exportHints: '.vuact-port/export-hints.ts',
  out: 'src',
  manifest: '.vuact-port/export-manifest.json',
};

function parseRawCliArgs() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(process.argv[2] === '--' ? 3 : 2),
    allowPositionals: true,
    options: {
      port: {
        type: 'string',
      },
      source: {
        type: 'string',
      },
      'export-hints': {
        type: 'string',
      },
      hints: {
        type: 'string',
      },
      manifest: {
        type: 'string',
      },
      out: {
        type: 'string',
      },
    },
  });
  return {
    ...values,
    port: values.port ?? positionals[0],
  };
}

async function loadPortConfig(portName) {
  const portRoot = resolve('ports', portName);
  const configPath = join(portRoot, '.vuact-port/config.json');
  if (!existsSync(configPath)) {
    throw new Error(
      `缺少 ${configPath}，请先运行 scaffold 或补充配置后再使用 --port ${portName}`
    );
  }

  const config = JSON.parse(await readFile(configPath, 'utf8'));
  if (config.schemaVersion !== 1) {
    throw new Error(`${configPath} 的 schemaVersion 必须为 1`);
  }
  for (const field of ['portName', 'packageName', 'sourcePackage']) {
    if (typeof config[field] !== 'string' || !config[field]) {
      throw new Error(`${configPath} 缺少必填字段：${field}`);
    }
  }
  const paths = config.paths;
  if (!paths || typeof paths !== 'object' || Array.isArray(paths)) {
    throw new Error(`${configPath} 缺少必填字段：paths`);
  }
  for (const field of ['hints', 'exportHints', 'out', 'manifest']) {
    if (paths[field] != null && typeof paths[field] !== 'string') {
      throw new Error(`${configPath} 的 paths.${field} 必须是字符串`);
    }
  }

  return {
    configPath,
    portRoot,
    config,
  };
}

function resolvePortPath(portRoot, relativePath) {
  return resolve(portRoot, relativePath);
}

async function parseCliArgs() {
  const values = parseRawCliArgs();
  if (!values.port) {
    if (!values.source) {
      throw new Error('缺少必填参数：--source <package>');
    }
    if (!values['export-hints'] && !values.out && !values.manifest) {
      throw new Error(
        '必须提供 --export-hints、--out 或 --manifest 之一，用于定位 manifest 输出目录'
      );
    }
    return values;
  }

  const { portRoot, config } = await loadPortConfig(values.port);
  const configPaths = {
    ...DEFAULT_PORT_PATHS,
    ...(config.paths ?? {}),
  };
  const resolved = {
    ...values,
    source: values.source ?? config.sourcePackage,
    hints: values.hints ?? resolvePortPath(portRoot, configPaths.hints),
    'export-hints':
      values['export-hints'] ??
      resolvePortPath(portRoot, configPaths.exportHints),
    out: values.out ?? resolvePortPath(portRoot, configPaths.out),
    manifest:
      values.manifest ?? resolvePortPath(portRoot, configPaths.manifest),
    packageRoot: portRoot,
  };

  if (!resolved.source) {
    throw new Error('缺少必填参数：--source <package>');
  }
  if (!resolved['export-hints'] && !resolved.out && !resolved.manifest) {
    throw new Error(
      '必须提供 --export-hints、--out 或 --manifest 之一，用于定位 manifest 输出目录'
    );
  }

  return resolved;
}

function inferManifestPath(args) {
  if (args.manifest) {
    return resolve(args.manifest);
  }
  if (args['export-hints']) {
    return resolve(dirname(args['export-hints']), 'export-manifest.json');
  }
  return resolve(args.out, '..', '.vuact-port', 'export-manifest.json');
}

function inferPackageRoot(args) {
  if (args.packageRoot) {
    return resolve(args.packageRoot);
  }
  if (args.out) {
    return resolve(args.out, '..');
  }
  if (args['export-hints']) {
    return resolve(dirname(args['export-hints']), '..');
  }
  if (args.manifest) {
    return resolve(dirname(args.manifest), '..');
  }
  return process.cwd();
}

async function loadPortPackageName(packageRoot) {
  const packageJsonPath = join(packageRoot, 'package.json');
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8'));
  return packageJson.name;
}

async function main() {
  const args = await parseCliArgs();
  const sourcePackage = args.source;
  const exportHintsPath = args['export-hints']
    ? resolve(args['export-hints'])
    : undefined;
  const componentHintsPath = args.hints ? resolve(args.hints) : undefined;
  const exportHints = await loadExportHints(exportHintsPath);
  const componentHints = await loadComponentHints(componentHintsPath);
  validateExportHints(exportHints);
  validateComponentHints(componentHints);

  const { path: packageJsonPath, value: packageJson } =
    await resolvePackageJson(sourcePackage, inferPackageRoot(args));
  const importSource = packageJson.name ?? sourcePackage;
  const manifest = await createExportManifest({
    sourcePackage: importSource,
    packageRoot: dirname(packageJsonPath),
    packageJson,
    exportHints,
  });
  const manifestPath = inferManifestPath(args);

  await writeExportManifest(manifestPath, manifest);
  if (args.out) {
    const outDir = resolve(args.out);
    const baseComponentSpecs = createComponentSpecs({
      sourcePackage: importSource,
      manifest,
    });
    const inferredHints = await inferComponentSpecsFromPackage({
      packageJsonPath,
      packageJson,
      componentNames: baseComponentSpecs.map((spec) => spec.componentName),
    });
    const componentSpecs = mergeComponentSpecs({
      componentSpecs: baseComponentSpecs,
      inferredHints,
      manualHints: componentHints,
    });
    const components = await emitComponentWrappers({
      outDir,
      sourcePackage: importSource,
      manifest,
      componentSpecs,
    });
    const reexports = await emitReexports({
      outDir,
      sourcePackage: importSource,
      manifest,
    });
    await emitMainEntry({ outDir, components, reexports });
    await updatePackageExports({
      packageRoot: resolve(outDir, '..'),
      manifest,
    });
    const packageRoot = resolve(outDir, '..');
    await writeMeta(
      resolve(packageRoot, '.vuact-port', 'meta.json'),
      createMeta({
        portRoot: packageRoot,
        sourcePackage: importSource,
        manifest,
        components,
        reexports,
      })
    );
    const portPackageName = await loadPortPackageName(packageRoot);
    const caseManifest = createCaseManifest({
      packageName: portPackageName,
      sourcePackage: importSource,
      manifest,
      componentSpecs,
    });
    const reviewCases = createReviewCases({
      packageName: portPackageName,
      sourcePackage: importSource,
      componentSpecs,
    });
    await emitGeneratedArtifacts({
      portRoot: packageRoot,
      packageName: portPackageName,
      caseManifest,
      reviewCases,
    });
    // 人工区样板：tests/component/<name>.spec.ts，仅在缺失时首次写入。
    await emitComponentScaffold({
      portRoot: packageRoot,
      packageName: portPackageName,
      caseManifest,
    });
    // 人工区样板：tests/component-e2e/<name>.spec.ts，仅 overlay 类组件生成。
    // componentHints 透传给 needsE2e，支持 forceE2e / skipE2e 覆盖启发式。
    await emitComponentE2eScaffold({
      portRoot: packageRoot,
      packageName: portPackageName,
      caseManifest,
      componentHints,
    });
    if (components.length) {
      console.log(`已生成组件 wrapper：${components.length} 个`);
    }
    if (reexports.length) {
      console.log(`已生成 re-export：${reexports.length} 个`);
    }
  }
  console.log(`已生成 ExportManifest：${manifestPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
