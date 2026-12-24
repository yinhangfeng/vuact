import { describe, expect, it } from 'vitest';
import {
  checkReadmes,
  compareHeadingStructure,
  extractHeadings,
  findMissingSections,
  headingLevels,
} from '../check-readme.mjs';

const ROOT_EN = [
  '# Vuact',
  '',
  '## Ports',
  '',
  '## Development',
  '',
  '## Documentation',
  '',
].join('\n');

const ROOT_ZH = [
  '# Vuact',
  '',
  '## Ports（适配包）',
  '',
  '## 开发',
  '',
  '## 文档索引',
  '',
].join('\n');

function portReadme(name: string) {
  return [
    `# @vuact/${name}`,
    '',
    '**TL;DR** — alpha only.',
    '',
    '## 安装',
    '',
    '```sh',
    `pnpm add @vuact/${name}@alpha`,
    '```',
    '',
    '## 用法',
    '',
    '## 当前限制',
    '',
    '## 版本与发布',
    '',
  ].join('\n');
}

const FIXTURES: Record<string, string> = {
  'README.md': ROOT_EN,
  'README.zh-CN.md': ROOT_ZH,
  'ports/antd/README.md': portReadme('antd'),
  'ports/mui/README.md': portReadme('mui'),
};

/** 用内存 fixture 替代真实磁盘读取，overrides 里显式给 undefined 表示文件缺失。 */
function reader(overrides: Record<string, string | undefined> = {}) {
  const files = { ...FIXTURES, ...overrides };
  return (path: string) => files[path] ?? null;
}

describe('check-readme 标题提取', () => {
  it('跳过围栏代码块内的 # 行（shell 注释不是标题）', () => {
    const markdown = [
      '# Title',
      '',
      '```sh',
      'pnpm i',
      '# Release gate: oxfmt + typecheck',
      'pnpm check',
      '```',
      '',
      '## Section',
    ].join('\n');
    const headings = extractHeadings(markdown);
    expect(headings.map((heading) => heading.text)).toEqual([
      'Title',
      'Section',
    ]);
    expect(headingLevels(headings)).toEqual([1, 2]);
  });

  it('围栏用 ``` 与 ~~~ 都不会污染层级序列', () => {
    const markdown = ['~~~md', '# not a heading', '~~~', '# Real'].join('\n');
    expect(headingLevels(extractHeadings(markdown))).toEqual([1]);
  });

  it('取不到任何标题时返回空数组，交由结构比对报错', () => {
    expect(headingLevels(extractHeadings('no headings here'))).toEqual([]);
  });
});

describe('check-readme 结构比对', () => {
  it('层级序列完全一致时无错误', () => {
    expect(
      compareHeadingStructure({
        'README.md': extractHeadings(ROOT_EN),
        'README.zh-CN.md': extractHeadings(ROOT_ZH),
      })
    ).toEqual([]);
  });

  it('标题数量不同即报错（不只看前缀是否一致）', () => {
    const errors = compareHeadingStructure({
      'README.md': extractHeadings(ROOT_EN),
      'README.zh-CN.md': extractHeadings(`${ROOT_ZH}\n## 多出来的一节\n`),
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('标题数量');
  });

  it('数量相同但层级不同要指出第几个标题错位', () => {
    const errors = compareHeadingStructure({
      'README.md': extractHeadings(ROOT_EN),
      'README.zh-CN.md': extractHeadings(
        ROOT_ZH.replace('## 开发', '### 开发')
      ),
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('第 3 个标题');
  });

  it('前缀匹配允许中文标题带补充说明（Ports（适配包） 视为 Ports）', () => {
    const headings = extractHeadings(ROOT_ZH);
    expect(
      findMissingSections(headings, ['Ports', '开发', '文档索引'])
    ).toEqual([]);
    expect(findMissingSections(headings, ['开发', '缺失的一节'])).toEqual([
      '缺失的一节',
    ]);
  });
});

describe('check-readmes 整体门禁', () => {
  it('结构齐全时通过', () => {
    expect(checkReadmes(reader())).toEqual([]);
  });

  it('根 README 缺少 Ports 小节时报错', () => {
    const errors = checkReadmes(
      reader({ 'README.md': ROOT_EN.replace('## Ports\n', '') })
    );
    expect(
      errors.some(
        (error) =>
          error.includes('README.md 缺少 h2 小节') && error.includes('Ports')
      )
    ).toBe(true);
  });

  it('中英标题数量不一致时报错（新增小节只改了一边）', () => {
    const errors = checkReadmes(
      reader({ 'README.zh-CN.md': `${ROOT_ZH}\n## 只有中文有的一节\n` })
    );
    expect(errors.some((error) => error.includes('标题数量'))).toBe(true);
  });

  it('port README 缺少必需小节时报错', () => {
    const broken = portReadme('antd').replace('## 版本与发布\n', '');
    const errors = checkReadmes(reader({ 'ports/antd/README.md': broken }));
    expect(
      errors.some(
        (error) =>
          error.includes('ports/antd/README.md 缺少 h2 小节') &&
          error.includes('版本与发布')
      )
    ).toBe(true);
  });

  it('port README 没有写明 @alpha 时报错', () => {
    const broken = portReadme('mui').replace(/@alpha/g, '');
    const errors = checkReadmes(reader({ 'ports/mui/README.md': broken }));
    expect(errors.some((error) => error.includes('没有出现 @alpha'))).toBe(
      true
    );
  });

  it('文件缺失时直接报缺失而不是抛异常', () => {
    const errors = checkReadmes(reader({ 'ports/mui/README.md': undefined }));
    expect(errors).toContain('缺少 ports/mui/README.md');
  });
});
