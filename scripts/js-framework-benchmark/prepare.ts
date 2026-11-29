import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  CACHE_ROOT,
  REACT_FRAMEWORK,
  VUACT_FRAMEWORK,
  VUACT_RUNTIME_DOM,
  VUE_VERSION,
} from './constants';
import { runCommand } from './process';
import type {
  CompatibilityPatch,
  JfbMode,
  LocalPackageInfo,
  PreparedBenchmark,
} from './types';

type PackageManifest = Record<string, unknown> & {
  dependencies?: Record<string, string>;
  overrides?: Record<string, string>;
};

export interface PrepareInput {
  workspaceRoot: string;
  upstreamRoot: string;
  mode: JfbMode;
  env?: NodeJS.ProcessEnv;
  onOutput?: (chunk: string) => void;
}

export interface PatchInput {
  root: string;
  mode: JfbMode;
}

export function createVuactManifest(
  original: unknown,
  local: LocalPackageInfo
): PackageManifest {
  if (!original || typeof original !== 'object') {
    throw new Error('Invalid Vuact benchmark package.json');
  }
  const manifest = structuredClone(original) as PackageManifest;
  manifest.dependencies = {
    ...(manifest.dependencies ?? {}),
    vuact: asFileDependency(local.vuactTarball),
    'vuact-dom': asFileDependency(local.vuactDomTarball),
    vue: VUE_VERSION,
  };
  manifest.overrides = {
    ...(manifest.overrides ?? {}),
    '@vue/reactivity': VUE_VERSION,
    '@vue/runtime-dom': VUACT_RUNTIME_DOM,
    '@vue/server-renderer': VUE_VERSION,
  };
  return manifest;
}

export async function patchOfficialRunner(
  input: PatchInput
): Promise<CompatibilityPatch[]> {
  const patches: CompatibilityPatch[] = [];
  await replaceInFile(
    join(input.root, 'server/index.ts'),
    'const PORT = 8080;',
    'const PORT = Number(process.env.PORT ?? 8080);',
    'make the official server port configurable'
  );
  patches.push({
    file: 'server/index.ts',
    description: 'read server port from PORT',
  });

  await replaceInFile(
    join(input.root, 'webdriver-ts/src/benchmarkRunner.ts'),
    '    port: 8080,',
    '    port: Number(process.env.PORT ?? 8080),',
    'make the official runner port configurable'
  );
  patches.push({
    file: 'webdriver-ts/src/benchmarkRunner.ts',
    description: 'read runner port from PORT',
  });

  if (input.mode === 'full') {
    await replaceInFile(
      join(input.root, 'webdriver-ts/src/common.ts'),
      '  ALLOW_BATCHING: true,',
      '  ALLOW_BATCHING: false,',
      'disable trace batching for Chrome compatibility'
    );
    patches.push({
      file: 'webdriver-ts/src/common.ts',
      description: 'disable runner batching',
    });
  }
  return patches;
}

export async function prepareBenchmark(
  input: PrepareInput
): Promise<PreparedBenchmark> {
  const packages = await packWorkspacePackages(input);
  const vuactDir = join(input.upstreamRoot, 'frameworks', VUACT_FRAMEWORK);
  const reactDir = join(input.upstreamRoot, 'frameworks', REACT_FRAMEWORK);
  const manifestPath = join(vuactDir, 'package.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  await writeFile(
    manifestPath,
    `${JSON.stringify(createVuactManifest(manifest, packages), null, 2)}\n`
  );
  await cp(
    join(
      input.workspaceRoot,
      'scripts/js-framework-benchmark/fixtures/vuact-vite.config.mjs'
    ),
    join(vuactDir, 'vite.config.js')
  );
  await enableReactSourceMaps(join(reactDir, 'webpack.config.js'));
  const patches = await patchOfficialRunner({
    root: input.upstreamRoot,
    mode: input.mode,
  });

  const commandOptions = {
    env: input.env,
    onStdout: input.onOutput,
    onStderr: input.onOutput,
  };
  for (const cwd of [
    input.upstreamRoot,
    join(input.upstreamRoot, 'server'),
    join(input.upstreamRoot, 'webdriver-ts'),
  ]) {
    await runCommand('npm', ['ci', '--ignore-scripts', '--legacy-peer-deps'], {
      ...commandOptions,
      cwd,
    });
  }
  for (const cwd of [vuactDir, reactDir]) {
    await runCommand('npm', ['install', '--ignore-scripts'], {
      ...commandOptions,
      cwd,
    });
    await runCommand('npm', ['run', 'build-prod'], {
      ...commandOptions,
      cwd,
    });
  }
  await runCommand('npm', ['run', 'compile'], {
    ...commandOptions,
    cwd: join(input.upstreamRoot, 'webdriver-ts'),
  });
  await assertLocalRuntimeResolved(vuactDir, packages);

  return {
    root: input.upstreamRoot,
    vuactDir,
    reactDir,
    webdriverDir: join(input.upstreamRoot, 'webdriver-ts'),
    serverDir: join(input.upstreamRoot, 'server'),
    packages,
    patches,
  };
}

export async function assertLocalRuntimeResolved(
  frameworkDir: string,
  expected: LocalPackageInfo
) {
  const vuact = JSON.parse(
    await readFile(
      join(frameworkDir, 'node_modules/vuact/package.json'),
      'utf8'
    )
  );
  const vuactDom = JSON.parse(
    await readFile(
      join(frameworkDir, 'node_modules/vuact-dom/package.json'),
      'utf8'
    )
  );
  if (
    vuact.version !== expected.vuactVersion ||
    vuactDom.version !== expected.vuactDomVersion
  ) {
    throw new Error(
      'Official fixture did not resolve the local Vuact tarballs'
    );
  }
  const vue = await import(
    `${pathToFileURL(join(frameworkDir, 'node_modules/vue/dist/vue.runtime.esm-bundler.js')).href}?jfb=${Date.now()}`
  );
  if (!vue.rendererOptions) {
    throw new Error('Vuact runtime-dom override is not active');
  }
}

async function packWorkspacePackages(input: PrepareInput) {
  const packs = join(CACHE_ROOT, 'packs');
  await rm(packs, { recursive: true, force: true });
  await mkdir(packs, { recursive: true });
  const commandOptions = {
    cwd: input.workspaceRoot,
    env: input.env,
    onStdout: input.onOutput,
    onStderr: input.onOutput,
  };
  await runCommand(
    'pnpm',
    ['--filter', 'vuact', '--filter', 'vuact-dom', 'build'],
    commandOptions
  );
  await runCommand(
    'pnpm',
    ['--filter', 'vuact', 'pack', '--pack-destination', packs],
    commandOptions
  );
  await runCommand(
    'pnpm',
    ['--filter', 'vuact-dom', 'pack', '--pack-destination', packs],
    commandOptions
  );
  const files = await readdir(packs);
  const vuactTarball = files.find((file) => /^vuact-[^-].*\.tgz$/.test(file));
  const vuactDomTarball = files.find((file) =>
    /^vuact-dom-.*\.tgz$/.test(file)
  );
  if (!vuactTarball || !vuactDomTarball) {
    throw new Error('Could not locate packed Vuact tarballs');
  }
  const [vuactVersion, vuactDomVersion] = await Promise.all([
    readPackageVersion(
      join(input.workspaceRoot, 'packages/vuact/package.json')
    ),
    readPackageVersion(
      join(input.workspaceRoot, 'packages/vuact-dom/package.json')
    ),
  ]);
  return {
    vuactTarball: join(packs, vuactTarball),
    vuactDomTarball: join(packs, vuactDomTarball),
    vuactVersion,
    vuactDomVersion,
  };
}

async function enableReactSourceMaps(path: string) {
  await replaceInFile(
    path,
    "\tmode: 'production',",
    "\tmode: 'production',\n\tdevtool: 'source-map',",
    'enable React source maps'
  );
}

async function replaceInFile(
  path: string,
  search: string,
  replacement: string,
  description: string
) {
  const source = await readFile(path, 'utf8');
  if (!source.includes(search)) {
    throw new Error(
      `unsupported upstream layout: cannot ${description} in ${path}`
    );
  }
  await writeFile(path, source.replace(search, replacement));
}

function asFileDependency(path: string) {
  return `file:${resolve(path)}`;
}

async function readPackageVersion(path: string) {
  return JSON.parse(await readFile(path, 'utf8')).version as string;
}
