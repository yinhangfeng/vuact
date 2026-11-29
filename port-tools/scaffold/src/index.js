import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import ejs from 'ejs';

const scaffoldDir = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const rootDir = join(scaffoldDir, '..', '..');
const templateDir = join(scaffoldDir, 'template/files');

function parseCliArgs() {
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
      'source-repo': {
        type: 'string',
      },
      'skip-install': {
        type: 'boolean',
      },
    },
  });
  return {
    port: values.port ?? positionals[0],
    source: values.source ?? positionals[1] ?? positionals[0],
    sourceRepository: values['source-repo'],
    skipInstall: values['skip-install'] ?? false,
  };
}

function normalizePortName(name) {
  return name
    .replace(/^@/, '')
    .replace(/^vuact\//, '')
    .replace(/^@?vuact\//, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function toIdentifier(name) {
  const identifier = name
    .replace(/^@/, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .replace(/\s+([a-zA-Z0-9])/g, (_, char) => char.toUpperCase())
    .replace(/^[^a-zA-Z_$]+/, '');
  return identifier || 'SourcePackage';
}

async function writeText(filePath, content) {
  if (existsSync(filePath)) {
    return;
  }
  await writeFile(filePath, content);
}

async function renderTemplateFile(sourcePath, targetPath, context) {
  const content = await readFile(sourcePath, 'utf8');
  const rendered = basename(sourcePath).endsWith('.ejs')
    ? ejs.render(content, context, {
        filename: sourcePath,
      })
    : content;
  await mkdir(dirname(targetPath), { recursive: true });
  await writeText(targetPath, rendered);
}

async function renderTemplateDirectory(sourceDir, targetDir, context) {
  const entries = await readdir(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name);
    const outputName = entry.name.endsWith('.ejs')
      ? entry.name.slice(0, -'.ejs'.length)
      : entry.name;
    const targetPath = join(
      targetDir,
      relative(sourceDir, join(sourceDir, outputName))
    );
    if (entry.isDirectory()) {
      await renderTemplateDirectory(
        sourcePath,
        join(targetDir, entry.name),
        context
      );
      continue;
    }
    await renderTemplateFile(sourcePath, targetPath, context);
  }
}

async function main() {
  const args = parseCliArgs();
  if (!args.port || !args.source) {
    throw new Error(
      '用法：pnpm port:scaffold -- --port <name> --source <package> --source-repo <git-url>'
    );
  }
  if (!args.sourceRepository) {
    throw new Error('创建 port 必须显式提供 --source-repo <git-url>');
  }

  const portName = normalizePortName(args.port);
  if (!portName) {
    throw new Error(`无法从 "${args.port}" 推导出有效的 port 名称`);
  }

  const sourcePackage = args.source.startsWith('@vuact/')
    ? args.source.slice('@vuact/'.length)
    : args.source;
  const portDir = join(rootDir, 'ports', portName);
  await renderTemplateDirectory(templateDir, portDir, {
    portName,
    packageName: `@vuact/${portName}`,
    sourcePackage,
    sourceRepository: args.sourceRepository,
    sourcePackageVar: toIdentifier(sourcePackage),
  });

  console.log(`已创建 port 包骨架：ports/${portName}`);

  if (!args.skipInstall) {
    console.log('正在同步 workspace 依赖：pnpm install');
    const result = spawnSync('pnpm', ['install'], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    if (result.status !== 0) {
      process.exitCode = result.status ?? 1;
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
