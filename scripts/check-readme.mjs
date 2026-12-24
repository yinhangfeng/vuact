#!/usr/bin/env node
/**
 * README 守卫。
 *
 * 只校验「结构」，不校验内容数字与版本号：
 * - 版本号每次发版都变，写死会让这道门禁变成噪音源，所以这里刻意不检查；
 * - 组件数 / re-export 数 / it.fails 条数同理，README 里也不应出现（要靠 codegen 生成而非手写）。
 *
 * 校验项：
 * 1. README.md 与 README.zh-CN.md 的标题层级序列（深度 + 顺序）完全一致；
 * 2. 根 README 必须含 Ports / Development / Documentation 三个 h2 小节（中英各一份）；
 * 3. 两个 port README 必须含 安装 / 用法 / 当前限制 / 版本与发布 四个 h2 小节，且提到 `@alpha`。
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** 根 README 的中英成对文件，以及各自必须出现的 h2 小节。 */
const ROOT_README = {
  files: ['README.md', 'README.zh-CN.md'],
  required: {
    'README.md': ['Ports', 'Development', 'Documentation'],
    'README.zh-CN.md': ['Ports（适配包）', '开发', '文档索引'],
  },
};

/** port README 与必须出现的 h2 小节；两个包结构必须一致。 */
const PORT_READMES = ['ports/antd/README.md', 'ports/mui/README.md'];
const PORT_REQUIRED = ['安装', '用法', '当前限制', '版本与发布'];
const PORT_MARKER = '@alpha';

/**
 * 提取标题。围栏代码块里的 `#` 是 shell/YAML 注释而不是标题，必须跳过——
 * 否则 `# Release gate: …` 这种行会被误算成 h1，把层级序列彻底打乱。
 */
export function extractHeadings(markdown) {
  const headings = [];
  let fence = null;
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (fence === null) fence = marker;
      else if (fence === marker) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) headings.push({ level: match[1].length, text: match[2].trim() });
  }
  return headings;
}

export function headingLevels(headings) {
  return headings.map((heading) => heading.level);
}

export function formatLevels(levels) {
  return levels.length === 0 ? '(无标题)' : levels.join(',');
}

/** 两个文件的标题层级序列必须逐项相等（数量不等也算失败）。 */
export function compareHeadingStructure(headingsByFile) {
  const [firstFile, ...rest] = Object.keys(headingsByFile);
  const reference = headingLevels(headingsByFile[firstFile]);
  const errors = [];
  for (const file of rest) {
    const levels = headingLevels(headingsByFile[file]);
    if (levels.length !== reference.length) {
      errors.push(
        `${file} 的标题数量是 ${levels.length}，${firstFile} 是 ${reference.length}：` +
          `中英结构必须一一对应（层级 ${formatLevels(levels)} vs ${formatLevels(reference)}）`
      );
      continue;
    }
    const mismatchAt = levels.findIndex(
      (level, index) => level !== reference[index]
    );
    if (mismatchAt !== -1) {
      errors.push(
        `${file} 第 ${mismatchAt + 1} 个标题层级是 h${levels[mismatchAt]}（${headingsByFile[file][mismatchAt].text}），` +
          `${firstFile} 同位置是 h${reference[mismatchAt]}（${headingsByFile[firstFile][mismatchAt].text}）`
      );
    }
  }
  return errors;
}

/** 必须存在指定文本的 h2 小节。 */
export function findMissingSections(headings, required) {
  const level2Texts = headings
    .filter((heading) => heading.level === 2)
    .map((heading) => heading.text);
  return required.filter(
    (text) =>
      !level2Texts.some(
        (headingText) => headingText === text || headingText.startsWith(text)
      )
  );
}

/**
 * @param {(path: string) => string | null} read 读取仓库相对路径，缺失返回 null；测试可注入。
 * @returns {string[]} 错误列表，空数组表示通过。
 */
export function checkReadmes(read) {
  const errors = [];
  const headingsByFile = {};

  for (const file of ROOT_README.files) {
    const content = read(file);
    if (content === null) {
      errors.push(`缺少 ${file}`);
      continue;
    }
    const headings = extractHeadings(content);
    headingsByFile[file] = headings;
    const missing = findMissingSections(headings, ROOT_README.required[file]);
    if (missing.length > 0) {
      errors.push(`${file} 缺少 h2 小节：${missing.join('、')}`);
    }
  }

  errors.push(...compareHeadingStructure(headingsByFile));

  for (const file of PORT_READMES) {
    const content = read(file);
    if (content === null) {
      errors.push(`缺少 ${file}`);
      continue;
    }
    const headings = extractHeadings(content);
    const missing = findMissingSections(headings, PORT_REQUIRED);
    if (missing.length > 0) {
      errors.push(`${file} 缺少 h2 小节：${missing.join('、')}`);
    }
    if (!content.includes(PORT_MARKER)) {
      errors.push(
        `${file} 没有出现 ${PORT_MARKER}：必须明确写出 alpha 通道（\`pnpm add @vuact/<pkg>@alpha\`）`
      );
    }
  }

  return errors;
}

function defaultRead(relativePath) {
  try {
    return readFileSync(resolve(root, relativePath), 'utf8');
  } catch {
    return null;
  }
}

function main() {
  const errors = checkReadmes(defaultRead);
  if (errors.length > 0) {
    console.error('[check-readme] README 结构校验失败：');
    for (const error of errors) console.error(`  - ${error}`);
    console.error(
      '\n提示：根 README 中英两份必须逐节对应；port README 需保留 安装 / 用法 / 当前限制 / 版本与发布。'
    );
    process.exit(1);
  }
  console.log(
    `[check-readme] 通过：${ROOT_README.files.join(' 与 ')} 标题结构一致（${
      headingLevels(extractHeadings(defaultRead('README.md') ?? '')).length
    } 个标题），${PORT_READMES.length} 个 port README 小节齐全且标明了 @alpha 通道`
  );
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  main();
}
