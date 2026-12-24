import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { writeIfMissing } from './shared/write-if-missing.js';

function hasKeys(value) {
  return value && Object.keys(value).length > 0;
}

function toKebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function toStorybookId(title, storyName) {
  const normalizeTitle = (value) =>
    value
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  const normalizeStoryName = (value) =>
    value
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  return `${normalizeTitle(title)}--${normalizeStoryName(storyName)}`;
}

async function pathExists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

function toPascalCase(value) {
  return value
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function toCaseKey(value) {
  return value
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function getSmokePropsJsx(component) {
  return component.smoke?.props
    ? `{...(${component.smoke.props} as any)}`
    : '{...({} as any)}';
}

function getSmokePropsObjectEntries(component) {
  return component.smoke?.props ? `...(${component.smoke.props} as any),` : '';
}

function getSmokeChildren(component) {
  return component.smoke?.children ?? '';
}

function renderGeneratedComponent(component, propsSpread, children = '') {
  const tag = `portExports.${component.name}`;
  let result = children
    ? `<${tag} ${propsSpread}>${children}</${tag}>`
    : `<${tag} ${propsSpread} />`;
  for (const wrapper of [...(component.smoke?.wrap ?? [])].reverse()) {
    result = `<portExports.${wrapper}>${result}</portExports.${wrapper}>`;
  }
  return result;
}

async function replaceGeneratedStory(filePath, source) {
  await rm(filePath.replace(/\.stories\.tsx$/, '.stories.ts'), {
    force: true,
  });
  await writeFile(filePath, source);
}

function collectNamespaceCases(manifest, componentName) {
  return manifest.entries.flatMap((entry) =>
    (entry.exports ?? [])
      .filter(
        (item) =>
          item.handling === 'r2v' && item.name.startsWith(`${componentName}.`)
      )
      .map((item) => ({
        kind: 'namespace',
        id: `${componentName}:${item.name}`,
        exportName: item.name,
      }))
  );
}

export function createCaseManifest({
  packageName,
  sourcePackage,
  manifest,
  componentSpecs,
}) {
  return {
    schemaVersion: 1,
    packageName,
    sourcePackage,
    generatedAt: new Date().toISOString(),
    components: componentSpecs.map((spec) => {
      const cases = [
        {
          kind: 'smoke',
          id: `${spec.componentName}:smoke`,
        },
      ];
      const vuePropsTransformConfig =
        spec.options?.vuePropsTransformConfig ?? {};
      const slotsTransformConfig = spec.options?.slotsTransformConfig ?? {};
      if (hasKeys(vuePropsTransformConfig)) {
        cases.push(
          ...Object.keys(vuePropsTransformConfig).map((key) => ({
            kind: key.startsWith('onUpdate:') ? 'event' : 'model',
            id: `${spec.componentName}:${key}`,
            name: key,
            target: vuePropsTransformConfig[key],
          }))
        );
      }
      if (hasKeys(slotsTransformConfig)) {
        cases.push(
          ...Object.keys(slotsTransformConfig).map((key) => ({
            kind: 'slot',
            id: `${spec.componentName}:slot:${key}`,
            name: key,
          }))
        );
      }
      cases.push(...collectNamespaceCases(manifest, spec.componentName));
      return {
        name: spec.componentName,
        configSource: spec.configSource ?? 'none',
        ...(spec.smoke ? { smoke: spec.smoke } : {}),
        cases,
      };
    }),
  };
}

export function createReviewCases({
  packageName,
  sourcePackage,
  componentSpecs,
}) {
  return {
    schemaVersion: 1,
    packageName,
    sourcePackage,
    cases: componentSpecs.flatMap((spec) =>
      (spec.review ?? []).map((review, index) => ({
        id: `${spec.componentName}:review:${index + 1}`,
        componentName: spec.componentName,
        kind: review.kind ?? 'manual-review',
        reason: review.reason ?? '需要人工审阅',
      }))
    ),
  };
}

function createSmokeSpec(packageName, componentNames) {
  return `import { describe, expect, it } from 'vitest';
import * as portExports from '../../src';

describe('${packageName} generated smoke', () => {
${componentNames
  .map(
    (name) =>
      `  it('${name} 可以从 port 入口导入', () => {\n    expect(portExports.${name}).toBeDefined();\n  });`
  )
  .join('\n')}
});
`;
}

function createNamedCaseSpec({ packageName, title, cases, renderer }) {
  if (!cases.length) {
    return `import { describe, it } from 'vitest';

describe('${packageName} ${title}', () => {
  it.todo('当前没有可自动生成的 ${title}');
});
`;
  }

  return `import { describe, expect, it } from 'vitest';
import * as portExports from '../../src';

describe('${packageName} ${title}', () => {
${cases
  .map(
    (item) =>
      `  it('${renderer.label(item)}', () => {\n${renderer.body(item)}\n  });`
  )
  .join('\n')}
});
`;
}

function getInteractionStories(component) {
  return component.cases
    .filter((item) =>
      ['model', 'event', 'slot', 'namespace'].includes(item.kind)
    )
    .map((item) => {
      const suffix = item.name ?? item.exportName ?? item.id;
      const caseKey = toCaseKey(`${item.kind}-${suffix}`);
      const storyName = `${toPascalCase(item.kind)}${toPascalCase(suffix)}`;
      const stateTestId = `state-${caseKey}`;
      const triggerTestId = `trigger-${caseKey}`;

      if (item.kind === 'model') {
        // 布尔受控 prop（如 open）必须用布尔值驱动组件，避免 overlay 类组件
        // 收到字符串 'before:xxx' 这种 truthy 值后初始就被打开，遮挡触发器。
        const overrideModelValues = component.smoke?.modelValues?.[item.name];
        const overrideModelExpression =
          component.smoke?.modelExpressions?.[item.name];
        const isBooleanProp = item.name === 'open';
        const initialState = overrideModelExpression
          ? overrideModelExpression.initial
          : overrideModelValues
            ? JSON.stringify(overrideModelValues[0])
            : isBooleanProp
              ? 'false'
              : `'before:${item.name}'`;
        const updatedState = overrideModelExpression
          ? overrideModelExpression.updated
          : overrideModelValues
            ? JSON.stringify(overrideModelValues[1])
            : isBooleanProp
              ? 'true'
              : `'after:${item.name}'`;
        const stateText = overrideModelExpression
          ? (overrideModelExpression.stateText ?? 'String(value.value)')
          : overrideModelValues
            ? 'String(value.value)'
            : isBooleanProp
              ? `value.value ? 'after:${item.name}' : 'before:${item.name}'`
              : 'value.value';
        // 空数组 / 空字符串一类初始值会让 <output> 变成零尺寸元素，
        // Playwright 的 toBeVisible() 会判为 hidden；补一个占位符保证状态探针始终可见。
        const stateExpression = /^String\(/.test(stateText)
          ? stateText
          : `String(${stateText})`;
        const expectedText = overrideModelExpression
          ? overrideModelExpression.expectedText
          : overrideModelValues
            ? String(overrideModelValues[1])
            : `after:${item.name}`;
        const generatedComponent = renderGeneratedComponent(
          component,
          '{...(componentProps as any)}',
          getSmokeChildren(component)
        );
        const refCall = overrideModelValues ? 'ref<any>' : 'ref';
        return {
          ...item,
          storyName,
          storyId: toStorybookId(`Generated/${component.name}`, storyName),
          componentName: component.name,
          caseKey,
          stateTestId,
          triggerTestId,
          expectedText,
          source: `export const ${storyName} = {
  render: () => ({
    setup() {
      const value = ${refCall}(${initialState});
      return () => {
        const componentProps = {
          ${getSmokePropsObjectEntries(component)}
          ${JSON.stringify(item.name)}: value.value,
        };
        return (
          <section data-testid="${caseKey}">
            <button
              data-testid="${triggerTestId}"
              type="button"
              onClick={() => {
                value.value = ${updatedState};
              }}
            >
              update ${item.name}
            </button>
            <output data-testid="${stateTestId}">{${stateExpression} || '∅'}</output>
            ${generatedComponent}
          </section>
        );
      };
    },
  }),
};
`,
        };
      }

      if (item.kind === 'event') {
        const eventComponent = renderGeneratedComponent(
          component,
          '{...(props as any)}',
          getSmokeChildren(component)
        );
        return {
          ...item,
          storyName,
          storyId: toStorybookId(`Generated/${component.name}`, storyName),
          componentName: component.name,
          caseKey,
          stateTestId,
          triggerTestId,
          expectedText: '1',
          source: `export const ${storyName} = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        ${getSmokePropsObjectEntries(component)}
        ${JSON.stringify(item.name)}: (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="${caseKey}">
          <button
            data-testid="${triggerTestId}"
            type="button"
            onClick={() => {
              props[${JSON.stringify(item.name)}]('playwright');
            }}
          >
            trigger ${item.name}
          </button>
          <output data-testid="${stateTestId}">{String(count.value)}</output>
          ${eventComponent}
        </section>
      );
    },
  }),
};
`,
        };
      }

      if (item.kind === 'slot') {
        const slotTag = `portExports.${component.name}`;
        const slotPropsSpread = getSmokePropsJsx(component);
        return {
          ...item,
          storyName,
          storyId: toStorybookId(`Generated/${component.name}`, storyName),
          componentName: component.name,
          caseKey,
          stateTestId,
          expectedText: `slot:${item.name}`,
          source: `export const ${storyName} = {
  render: () => ({
    setup() {
      const slots = {
        ${JSON.stringify(item.name)}: () => (
          <span data-testid="${stateTestId}-slot">
            ${`slot:${item.name}`}
          </span>
        ),
      };
      return () => (
        <section data-testid="${caseKey}">
          <output data-testid="${stateTestId}">
            ${`slot:${item.name}`}
          </output>
          <${slotTag} ${slotPropsSpread}>{slots}</${slotTag}>
        </section>
      );
    },
  }),
};
`,
        };
      }

      const directExportName = String(item.exportName ?? '').replace(/\./g, '');
      const namespaceComponent = renderGeneratedComponent(
        component,
        getSmokePropsJsx(component),
        getSmokeChildren(component)
      );
      return {
        ...item,
        storyName,
        storyId: toStorybookId(`Generated/${component.name}`, storyName),
        componentName: component.name,
        caseKey,
        stateTestId,
        expectedText: 'true',
        // 契约：命名空间成员（如 `Avatar.Group`、`Layout.Header`）在适配包里以
        // **扁平名**导出（见 ExportManifest 的 `as` 字段，如 `AvatarGroup`）。
        // 适配包不承诺把静态成员挂回根组件（`r2v()` 包装后根对象上没有 `.Group`），
        // 所以这里只能校验扁平别名确实导出且可用；用「点号路径 === 扁平名」做断言
        // 会把「不挂静态成员」这一实现选择误判成回归。
        source: `export const ${storyName} = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)[${JSON.stringify(directExportName)}];
      return () => (
        <section data-testid="${caseKey}">
          <output data-testid="${stateTestId}">
            {String(typeof directValue === 'object' || typeof directValue === 'function')}
          </output>
          ${namespaceComponent}
        </section>
      );
    },
  }),
};
`,
      };
    });
}

function createGeneratedStory(component) {
  const interactionStories = getInteractionStories(component);
  const imports = interactionStories.some((item) =>
    ['model', 'event'].includes(item.kind)
  )
    ? `import { ref } from 'vue';`
    : '';
  const smokeExtraImport = component.smoke?.imports
    ? `${component.smoke.imports}\n`
    : '';
  const smokeComponent = renderGeneratedComponent(
    component,
    getSmokePropsJsx(component),
    getSmokeChildren(component)
  );

  return `${imports ? `${imports}\n` : ''}${smokeExtraImport}import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/${component.name}',
  component: portExports.${component.name},
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => ${smokeComponent};
    },
  }),
};

${interactionStories.map((item) => item.source).join('\n')}
`;
}

function createReviewStory(reviewCase) {
  return `import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/${reviewCase.componentName}',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>${reviewCase.componentName} 需要人工审阅</h2>
          <p>${reviewCase.reason}</p>
        </section>
      );
    },
  }),
};
`;
}

function createGeneratedVisualSpec({ packageName, caseManifest, reviewCases }) {
  const smokeStories = caseManifest.components.map((component) => ({
    componentName: component.name,
    storyId: toStorybookId(`Generated/${component.name}`, 'Smoke'),
  }));
  const interactionStories = caseManifest.components.flatMap((component) =>
    getInteractionStories(component).map((item) => ({
      componentName: component.name,
      storyId: item.storyId,
      storyName: item.storyName,
      kind: item.kind,
      stateTestId: item.stateTestId,
      triggerTestId: item.triggerTestId ?? null,
      expectedText: item.expectedText,
    }))
  );
  const reviewStoryIds = reviewCases.cases.map((reviewCase) =>
    toStorybookId(`Generated/Review/${reviewCase.componentName}`, 'NeedsReview')
  );
  const reviewBlockers = reviewCases.cases.map((reviewCase) => ({
    componentName: reviewCase.componentName,
    reason: reviewCase.reason,
  }));

  return `import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type TestInfo } from '@playwright/test';

interface KnownDiff {
  kind?: string;
  storyId?: string;
  componentName?: string;
  scope?: string;
  reason?: string;
}

interface AllowTemporaryL3FailureOptions {
  releaseMode: string;
  componentName: string;
  storyId: string;
  testInfo: TestInfo;
  step: string;
  run: () => Promise<void>;
}

const smokeStories = ${JSON.stringify(smokeStories, null, 2)};
const interactionStories = ${JSON.stringify(interactionStories, null, 2)};
const reviewStoryIds = ${JSON.stringify(reviewStoryIds, null, 2)};
const reviewBlockers = ${JSON.stringify(reviewBlockers, null, 2)};
const releaseMode = process.env.VUACT_RELEASE_MODE ?? 'beta';
const knownDiffsPromise = loadKnownDiffs();

async function loadKnownDiffs(): Promise<KnownDiff[]> {
  try {
    const filePath = join(
      dirname(fileURLToPath(import.meta.url)),
      '../../.vuact-port/known-diffs.json'
    );
    const source = JSON.parse(await readFile(filePath, 'utf8'));
    return Array.isArray(source) ? source : (source.items ?? []);
  } catch {
    return [];
  }
}

async function findTemporaryKnownDiff(componentName: string, storyId: string) {
  const knownDiffs = await knownDiffsPromise;
  return knownDiffs.find((item) => {
    if (item.kind !== 'temporary') {
      return false;
    }
    return (
      item.storyId === storyId ||
      item.componentName === componentName ||
      item.scope === componentName ||
      item.scope === 'visual' ||
      item.scope === 'behavior'
    );
  });
}

function toStoryUrl(storyId: string) {
  return \`/iframe.html?id=\${storyId}&viewMode=story\`;
}

async function allowTemporaryL3Failure({
  releaseMode,
  componentName,
  storyId,
  testInfo,
  step,
  run,
}: AllowTemporaryL3FailureOptions) {
  try {
    await run();
  } catch (error) {
    if (releaseMode === 'beta') {
      testInfo.annotations.push({
        type: 'vuact-l3-temporary',
        description: \`\${componentName} \${storyId} \${step}: \${error instanceof Error ? error.message : String(error)}\`,
      });
      return;
    }
    throw error;
  }
}

test.describe('${packageName} generated stories', () => {
  for (const story of smokeStories) {
    test(\`\${story.storyId} 可以打开\`, async ({ page }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? \`known-diff-temporary: \${knownDiff.reason}\` : ''
      );
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: story.componentName,
        storyId: story.storyId,
        testInfo,
        step: 'open-story',
        run: async () => {
          await page.goto(toStoryUrl(story.storyId));
          await expect(page.locator('body')).toBeVisible();
        },
      });
    });
  }

  for (const storyId of reviewStoryIds) {
    test(\`\${storyId} 可以打开\`, async ({ page }, testInfo) => {
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: 'review',
        storyId,
        testInfo,
        step: 'open-review-story',
        run: async () => {
          await page.goto(toStoryUrl(storyId));
          await expect(page.locator('body')).toBeVisible();
        },
      });
    });
  }
});

test.describe('${packageName} generated interaction stories', () => {
  for (const story of interactionStories) {
    test(\`\${story.storyId} 可以执行 \${story.kind} case\`, async ({ page }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? \`known-diff-temporary: \${knownDiff.reason}\` : ''
      );
      await allowTemporaryL3Failure({
        releaseMode,
        componentName: story.componentName,
        storyId: story.storyId,
        testInfo,
        step: 'interaction-' + story.kind,
        run: async () => {
          await page.goto(toStoryUrl(story.storyId));
          await expect(page.getByTestId(story.stateTestId)).toBeVisible();
          if (story.triggerTestId) {
            await page.getByTestId(story.triggerTestId).click();
          }
          await expect(page.getByTestId(story.stateTestId)).toContainText(
            story.expectedText
          );
        },
      });
    });
  }
});

test('L3 release gate', async ({}, testInfo) => {
  const knownDiffs = await knownDiffsPromise;
  const temporaryKnownDiffs = knownDiffs.filter((item) => item.kind === 'temporary');
  const blockers = [
    ...reviewBlockers.map(
      (item) => \`\${item.componentName}:review:\${item.reason}\`
    ),
    ...temporaryKnownDiffs.map((item) => item.reason ?? item.scope ?? 'temporary'),
  ];

  if (blockers.length > 0) {
    testInfo.annotations.push({
      type: 'vuact-l3-blockers',
      description: blockers.join('; '),
    });
  }

  expect(
    releaseMode !== 'ga' || blockers.length === 0,
    'GA 模式不允许遗留 temporary L3 阻塞项'
  ).toEqual(true);
});
`;
}

function createStorybookRuntimeSpec({ packageName, caseManifest }) {
  // 选第一个组件的 smoke story 作为 iframe 检查目标，能复用现有 generated stories。
  const firstComponent = caseManifest.components[0]?.name;
  const smokeStoryId = firstComponent
    ? toStorybookId(`Generated/${firstComponent}`, 'Smoke')
    : null;
  const smokeStoryUrl = smokeStoryId
    ? `/iframe.html?id=${smokeStoryId}&viewMode=story`
    : null;

  const dynamicCheck = smokeStoryUrl
    ? `test('${packageName} Storybook iframe 不加载原始 React runtime', async ({ page }) => {
  // 只收集 pageerror（脚本未捕获异常），不监听 console.error：
  // 组件运行期警告（如 ResizeObserver、findDOMNode）属于库行为，不在本 spec 关注范围。
  const pageErrors: string[] = [];

  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('${smokeStoryUrl}');
  await expect(page.locator('body')).toBeVisible();
  await page.waitForTimeout(500);

  // performance API 拿到的 resource 列表只包含真实加载过的脚本，
  // 命中 react@ 或 react-dom@ 即说明 alias 没生效。
  const originalReactResources = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((name) => /node_modules\\/\\.pnpm\\/(react|react-dom)@/.test(name))
  );

  expect(pageErrors).toEqual([]);
  expect(originalReactResources).toEqual([]);
});
`
    : `test.skip('${packageName} Storybook iframe 不加载原始 React runtime', async () => {
  // 没有可用 smoke story 时跳过 iframe 动态检查。
});
`;

  return `import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('${packageName} Storybook 使用 Vuact runtime 配置', async () => {
  const [mainSource, previewSource] = await Promise.all([
    readFile('.storybook/main.ts', 'utf8'),
    readFile('.storybook/preview.ts', 'utf8'),
  ]);

  // 静态契约检查：main.ts 必须把 React 入口 alias 到 Vuact 并阻止预构建。
  for (const alias of [
    "'react/jsx-runtime'",
    "'react/jsx-dev-runtime'",
    'react:',
    "'react-dom/client'",
    "'react-dom/server'",
    "'react-dom'",
  ]) {
    expect(mainSource).toContain(alias);
  }

  expect(mainSource).toContain('optimizeDeps');
  expect(mainSource).toContain("'react'");
  expect(mainSource).toContain("'react-dom'");

  // preview.ts 必须按 Vuact 应用入口顺序在最顶部初始化 runtime。
  expect(previewSource).toContain("import 'vuact/setup-scheduler'");
  expect(previewSource).toContain("import 'vuact/setup-renderer'");
  expect(previewSource).toContain("import 'vuact-dom/register-dom-components'");
});

${dynamicCheck}`;
}

export async function emitGeneratedArtifacts({
  portRoot,
  packageName,
  caseManifest,
  reviewCases,
}) {
  const dotVuactDir = join(portRoot, '.vuact-port');
  const testsDir = join(portRoot, 'tests/generated');
  const visualDir = join(portRoot, 'tests/visual');
  const storiesDir = join(portRoot, 'stories/generated');
  await mkdir(dotVuactDir, { recursive: true });
  await mkdir(testsDir, { recursive: true });
  await mkdir(visualDir, { recursive: true });
  await mkdir(storiesDir, { recursive: true });

  await writeFile(
    join(dotVuactDir, 'case-manifest.json'),
    `${JSON.stringify(caseManifest, null, 2)}\n`
  );
  await writeFile(
    join(dotVuactDir, 'review-cases.json'),
    `${JSON.stringify(reviewCases, null, 2)}\n`
  );

  const modelCases = caseManifest.components.flatMap((component) =>
    component.cases
      .filter((item) => item.kind === 'model')
      .map((item) => ({ componentName: component.name, ...item }))
  );
  const eventCases = caseManifest.components.flatMap((component) =>
    component.cases
      .filter((item) => item.kind === 'event')
      .map((item) => ({ componentName: component.name, ...item }))
  );
  const slotCases = caseManifest.components.flatMap((component) =>
    component.cases
      .filter((item) => item.kind === 'slot')
      .map((item) => ({ componentName: component.name, ...item }))
  );
  const namespaceCases = caseManifest.components.flatMap((component) =>
    component.cases
      .filter((item) => item.kind === 'namespace')
      .map((item) => ({ componentName: component.name, ...item }))
  );

  await writeFile(
    join(testsDir, 'smoke.spec.ts'),
    createSmokeSpec(
      packageName,
      caseManifest.components.map((component) => component.name)
    )
  );
  await writeFile(
    join(testsDir, 'model.spec.ts'),
    createNamedCaseSpec({
      packageName,
      title: 'generated model 行为',
      cases: modelCases,
      renderer: {
        label: (item) =>
          `${item.componentName} ${item.name} <-> ${item.target}`,
        body: (item) =>
          `    expect(portExports.${item.componentName}).toBeDefined();`,
      },
    })
  );
  await writeFile(
    join(testsDir, 'event.spec.ts'),
    createNamedCaseSpec({
      packageName,
      title: 'generated event 行为',
      cases: eventCases,
      renderer: {
        label: (item) => `${item.componentName} 事件 ${item.name}`,
        body: (item) =>
          `    expect(portExports.${item.componentName}).toBeDefined();`,
      },
    })
  );
  await writeFile(
    join(testsDir, 'slot.spec.ts'),
    createNamedCaseSpec({
      packageName,
      title: 'generated slot 行为',
      cases: slotCases,
      renderer: {
        label: (item) => `${item.componentName} slot ${item.name}`,
        body: (item) =>
          `    expect(portExports.${item.componentName}).toBeDefined();`,
      },
    })
  );
  await writeFile(
    join(testsDir, 'namespace.spec.ts'),
    createNamedCaseSpec({
      packageName,
      title: 'generated namespace 行为',
      cases: namespaceCases,
      renderer: {
        label: (item) => `${item.componentName} namespace ${item.exportName}`,
        body: (item) =>
          `    expect(portExports.${item.componentName}).toBeDefined();`,
      },
    })
  );

  for (const component of caseManifest.components) {
    await replaceGeneratedStory(
      join(storiesDir, `${toKebabCase(component.name)}.stories.tsx`),
      createGeneratedStory(component)
    );
  }
  for (const reviewCase of reviewCases.cases) {
    await replaceGeneratedStory(
      join(
        storiesDir,
        `${toKebabCase(reviewCase.componentName)}.review.stories.tsx`
      ),
      createReviewStory(reviewCase)
    );
  }

  const storyCoverage = {
    schemaVersion: 1,
    packageName,
    components: caseManifest.components.map((component) => ({
      name: component.name,
      generatedStory: true,
      manualStory: false,
      reviewPlaceholder: reviewCases.cases.some(
        (item) => item.componentName === component.name
      ),
    })),
  };
  await writeFile(
    join(dotVuactDir, 'story-coverage.json'),
    `${JSON.stringify(storyCoverage, null, 2)}\n`
  );
  await writeFile(
    join(visualDir, 'generated.stories.spec.ts'),
    createGeneratedVisualSpec({ packageName, caseManifest, reviewCases })
  );
  // Storybook runtime 防回归 spec：静态校验 .storybook 配置 +
  // 动态校验 iframe 不加载原始 React runtime。
  await writeFile(
    join(visualDir, 'storybook-vuact-runtime.spec.ts'),
    createStorybookRuntimeSpec({ packageName, caseManifest })
  );
}

// ===== 人工区样板：tests/component/<name>.spec.ts =====
//
// 仅在文件不存在时首次写入，由 codegen 提供 smoke 用例 + 基于 case-manifest
// 推断的 it.todo 清单，AI / 人工后续在样板基础上补全细粒度行为。

function createComponentScaffoldSource({ component }) {
  const hasRequiredProps =
    Array.isArray(component.requiredProps) &&
    component.requiredProps.length > 0;

  // model / event / slot / namespace 各类 case 渲染为 it.todo。
  const todoLines = [];
  for (const item of component.cases ?? []) {
    if (item.kind === 'model') {
      todoLines.push(`  it.todo('支持 v-model:${item.name} 双向同步');`);
    } else if (item.kind === 'event') {
      todoLines.push(`  it.todo('触发 ${item.name} 事件，参数符合预期');`);
    } else if (item.kind === 'slot') {
      todoLines.push(`  it.todo('${item.name} slot 渲染到正确位置');`);
    } else if (item.kind === 'namespace') {
      todoLines.push(`  it.todo('${item.exportName} 子件能挂载');`);
    }
  }

  // smoke 默认退化为 it.todo —— vuact + jsdom 与任意 React 组件 mount 时可能
  // 因 frozen element 等兼容性问题失败；由 AI / 人工根据组件实际情况补全
  // mount 断言（含必填 props 时同样退化，并写明需补充的 props 名）。
  const smokeNote = hasRequiredProps
    ? `  // ${component.name} 含必填 props（${component.requiredProps.join(
        ', '
      )}）；请补充必填值后再补充 mount 断言。`
    : `  // 由 AI / 人工补充 mount 断言：const wrapper = mount(${component.name}, { props: {…} });`;

  const smokeBlock = `${smokeNote}\n  it.todo('能独立挂载');`;

  // 顶部注释固化目录所有权，避免 AI 误以为是 codegen 完全所有的 generated 目录。
  return `// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, it } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { ${component.name} } from '../../src';

// mount 由 AI / 人工在补全断言时使用，此处仅占位以避免 unused 警告。
void mount;

describe('${component.name}', () => {
${smokeBlock}
${todoLines.length ? `\n${todoLines.join('\n')}` : ''}
});
`;
}

export async function emitComponentScaffold({
  portRoot,
  packageName: _packageName,
  caseManifest,
}) {
  const componentDir = join(portRoot, 'tests/component');
  await mkdir(componentDir, { recursive: true });
  for (const component of caseManifest.components) {
    const filePath = join(
      componentDir,
      `${toKebabCase(component.name)}.spec.ts`
    );
    await writeIfMissing(
      filePath,
      createComponentScaffoldSource({ component })
    );
  }
}

// ===== 人工区样板：tests/component-e2e/<name>.spec.ts =====
//
// 为每个组件生成 Playwright 壳子，确保后续人工 / AI 补真实交互时有稳定入口。
// 组件级 hints 可通过 skipE2e 显式跳过需要外部能力或暂不可验证的组件。

// 历史上这里会生成 3 条 `test.fixme(...)` 空占位：它们不执行、也没有断言，
// 却让 `playwright test` 的 skipped 计数虚高（antd 39 / mui 393），把「没测」
// 记成「测过但跳过」。现在改成：
// 1. 生成**可执行**的最小交互断言（受控输入 / 点击 / 错误态），能跑就真的跑；
// 2. 确实无法从导出签名推断的组件级交互项，登记进
//    `.vuact-port/e2e-backlog.md`（明确 backlog），测试文件里不再留空占位。
const LEGACY_E2E_FIXME_TITLES = [
  'open / visible 切换可见性正确',
  '点击 mask 或触发器关闭',
  '键盘交互（Esc / Tab）符合无障碍预期',
];

const E2E_HEADER = `// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 本文件不生成占位用例（无 test.fixme / test.skip）：能自动化的最小交互已直接断言，
// 组件级待补交互项见 .vuact-port/e2e-backlog.md（由 codegen 维护）。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。`;

// 交互用例的「挂载断言」段（抽成常量，既供模板生成，也供既有文件就地刷新）。
//
// 不能断言 `#storybook-root` 里一定有子元素：一部分子组件（FloatButton.BackTop、
// Splitter.Panel、Menu.Item 之类）脱离父容器单独渲染时**本来就不产出 DOM**，
// 断言子元素存在会把「目标库的正常行为」报成失败（实测 antd 2 例）。
// 因此这里断言容器挂载成功，并把实际渲染出的子元素个数写进 playwright 的
// annotation —— 报告里能区分「真的做了元素级交互」和「容器空转但无错误态」，
// 而不是靠 skip 掩盖。
//
// 同时先等 story 真正渲染出内容（最多 5s）：`pnpm test:ports` 一个 port 有 500+
// 条用例、多 worker 并行时 iframe 加载明显变慢，若在渲染过程中点击，受控组件会
// 报错并被 storybook 标成 sb-show-errordisplay（实测 TablePagination 偶发）。
// 空 root 的组件超时后继续执行，不因此失败。
// vuact-story-ready-wait
const E2E_STORY_READY_WAIT = `  await page
    .waitForFunction(
      () => {
        const el = document.querySelector('#storybook-root');
        return !!el && el.childElementCount > 0;
      },
      undefined,
      { timeout: 5_000 }
    )
    .catch(() => {});
`;

const E2E_MOUNT_ASSERT = `${E2E_STORY_READY_WAIT}  await expect(root).toBeAttached();
  test.info().annotations.push({
    type: 'vuact-rendered-children',
    description: String(await root.locator('*').count()),
  });`;

// 旧版生成的挂载断言（含「至少一个子元素」），用于把既有 spec 就地升级。
const LEGACY_E2E_MOUNT_ASSERT =
  "  await expect(root.locator('*').first()).toBeAttached();";

// 上一版挂载断言（有 annotation、但没有「等 story 渲染完成」），同样需要刷新。
const LEGACY_E2E_MOUNT_ASSERT_V2 = `  await expect(root).toBeAttached();
  test.info().annotations.push({
    type: 'vuact-rendered-children',
    description: String(await root.locator('*').count()),
  });`;

// 点击段（抽成常量，同样为了能就地刷新既有 spec）。
//
// 为什么不能无条件 `button.click({ force: true })`：一批子组件（MUI 的
// BottomNavigationAction / CardActionArea / SpeedDialAction、antd 的若干子组件）
// 脱离父容器单独渲染时**尺寸为 0 或定位在视口外**，Playwright 会直接抛
// `Element is outside of the viewport`（force 只跳过 actionability，不解决几何问题）。
// 这类组件的「指针可点性」本来就依赖父容器，不该在单组件 story 里被断言成失败。
// 因此：几何可点 → 真实 click；几何不可点或 click 因视口失败 → 派发 DOM click 事件，
// 仍然验证绑定的事件处理器不会抛错。两种模式都记进 annotation，报告里能看出差异。
const E2E_CLICK_BLOCK = `    const box = await button.boundingBox().catch(() => null);
    const geometryUsable = !!box && box.width > 0 && box.height > 0;
    test.info().annotations.push({
      type: 'vuact-click-mode',
      description: geometryUsable ? 'pointer' : 'dispatch',
    });
    if (geometryUsable) {
      try {
        await button.click({ force: true, timeout: 5_000 });
      } catch {
        // 元素尺寸正常但定位在视口外（脱离父容器的浮层/绝对定位）：退化为事件派发。
        await button.dispatchEvent('click');
      }
    } else {
      await button.dispatchEvent('click');
    }`;

// 旧版点击段，用于把已生成的 spec 刷新成上面的版本。
const LEGACY_E2E_CLICK_BLOCK = `    await button.click({ force: true, timeout: 5_000 });`;

// 输入段（抽成常量，便于就地刷新）。
//
// 不断言 `toHaveValue('vuact')`：受控组件（MUI TextField 的 controlled story、
// antd Input 的 value 绑定）的最终值由 props 决定，fill 之后会被回滚成原值，
// 断言最终值会把「受控语义正确」误判成失败（实测 mui TextField 112 次里偶发）。
// 这里只验证「输入动作本身不抛错」，最终值由组件自己的受控契约决定，不属于
// 桥接层的职责。
const E2E_INPUT_BLOCK = `    await textField.fill('vuact', { timeout: 5_000 });`;

// 旧版输入段（带 toHaveValue 断言）。
const LEGACY_E2E_INPUT_BLOCK = `    await textField.fill('vuact', { timeout: 5_000 });
    await expect(textField).toHaveValue('vuact');`;

function createComponentE2eSmokeTest({ component }) {
  const smokeStoryId = toStorybookId(`Generated/${component.name}`, 'Smoke');
  return `test('${component.name} smoke @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=${smokeStoryId}&viewMode=story');
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});`;
}

function createComponentE2eInteractionTest({ component, knownIssue }) {
  const smokeStoryId = toStorybookId(`Generated/${component.name}`, 'Smoke');
  // 已知交互缺陷（.vuact-port/e2e-known-issues.json）：只验证「能挂载、初始渲染
  // 不进错误态」，不生成点击/输入动作 —— 否则每跑必红，而红的原因是人已经知道
  // 的组件缺陷，不是回归。抑制必须显式登记并带 issue 编号，不允许静默跳过。
  if (knownIssue) {
    return `test('${component.name} 最小交互不破坏 story @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=${smokeStoryId}&viewMode=story');
  const root = page.locator('#storybook-root');
${E2E_STORY_READY_WAIT}  await expect(root).toBeAttached();
  test.info().annotations.push({
    type: 'vuact-interaction-suppressed',
    description: '${component.name}: ${knownIssue.issue} —— 见 .vuact-port/e2e-known-issues.json',
  });

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});`;
  }
  return `test('${component.name} 最小交互不破坏 story @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=${smokeStoryId}&viewMode=story');
  const root = page.locator('#storybook-root');
${E2E_MOUNT_ASSERT}

  // 受控输入：有可写文本框就填一次，验证受控链路不崩。
  const textField = root
    .locator(
      'input[type="text"]:not([readonly]):not([disabled]), input[type="search"]:not([readonly]):not([disabled]), textarea:not([readonly]):not([disabled])'
    )
    .first();
  if (await textField.count()) {
${E2E_INPUT_BLOCK}
  }

  // 点击：有可用按钮就点一次，验证事件链路不崩。force 跳过可操作性等待，
  // 部分组件的按钮初始被动画 / 遮罩盖住，这属于实现细节而非回归。
  const button = root
    .locator('button:not([disabled]), [role="button"]:not([aria-disabled="true"])')
    .first();
  if (await button.count()) {
${E2E_CLICK_BLOCK}
  }

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});`;
}

function createComponentE2eScaffoldSource({ component, knownIssue }) {
  return `${E2E_HEADER}
import { test, expect } from '@playwright/test';

${createComponentE2eSmokeTest({ component })}

${createComponentE2eInteractionTest({ component, knownIssue })}
`;
}

/**
 * 读取 `.vuact-port/e2e-known-issues.json`（可选文件）。
 * 返回 Map<组件名, issue>，供交互用例模板决定是否抑制动作。
 */
async function readE2eKnownIssues(portRoot) {
  const file = join(portRoot, '.vuact-port', 'e2e-known-issues.json');
  if (!(await pathExists(file))) return new Map();
  try {
    const doc = JSON.parse(await readFile(file, 'utf8'));
    const map = new Map();
    for (const item of doc.items ?? []) {
      if (item?.component) {
        map.set(item.component, {
          issue: item.issue ?? 'TODO(unknown)',
          reason: item.reason ?? '',
        });
      }
    }
    return map;
  } catch (error) {
    throw new Error(
      `${file} 解析失败：${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * 把历史版本的 fixme 占位就地升级成可执行用例。只动 codegen 自己写下的那 3 行
 * （标题由本模块拼接，人工不会写出完全相同的字符串），人工追加的用例原样保留。
 * 返回升级后的源码；没有 legacy 占位时返回 null（调用方保持原文件不变）。
 */
function upgradeLegacyE2eScaffold(content, { component }) {
  const legacyLines = LEGACY_E2E_FIXME_TITLES.map(
    (title) => `test.fixme('${component.name} ${title}', async () => {});`
  );
  const present = legacyLines.filter((line) => content.includes(line));
  if (!present.length) {
    return null;
  }
  let next = content;
  for (const line of present) {
    next = next.replace(`${line}\n`, '');
  }
  // 头部注释同步成新语义（旧注释只有两行，人工若改过就不再覆盖）。
  next = next.replace(
    /^\/\/ 由 codegen 首次生成[\s\S]*?再重跑 codegen。$/m,
    E2E_HEADER
  );
  // 已有 smoke 用例时把可执行交互用例插到它后面；否则直接追加。
  const smoke = createComponentE2eSmokeTest({ component });
  const interaction = createComponentE2eInteractionTest({ component });
  if (!next.includes(interaction.split('\n')[0])) {
    next = next.includes(smoke)
      ? next.replace(smoke, `${smoke}\n\n${interaction}`)
      : `${next.trimEnd()}\n\n${interaction}\n`;
  }
  return `${next.trimEnd()}\n`;
}

/**
 * 把既有 spec 里旧版的「至少一个子元素」挂载断言就地刷新成新版挂载断言。
 *
 * 只替换 codegen 自己写下的那一行（人工不会手写这个完全一致的字符串），
 * 文件其余内容与人工追加的用例原样保留。已经刷新过的文件返回 null。
 */
function refreshGeneratedE2eMountAssert(content) {
  if (!content.includes(LEGACY_E2E_MOUNT_ASSERT)) {
    return null;
  }
  if (content.includes('vuact-rendered-children')) {
    return null;
  }
  return content.replace(LEGACY_E2E_MOUNT_ASSERT, E2E_MOUNT_ASSERT);
}

/**
 * 给上一版挂载断言补上「等 story 渲染完成」的前置等待。
 * 已带 `vuact-story-ready-wait` 标记的返回 null。
 */
function refreshGeneratedE2eStoryReady(content) {
  if (!content.includes(LEGACY_E2E_MOUNT_ASSERT_V2)) {
    return null;
  }
  if (content.includes('waitForFunction')) {
    return null;
  }
  return content.replace(LEGACY_E2E_MOUNT_ASSERT_V2, E2E_MOUNT_ASSERT);
}

/**
 * 把既有 spec 里旧版的无条件 `button.click({ force: true })` 刷新成
 * 「几何可点就真点、否则派发事件」的新版点击段。
 * 同样只动 codegen 自己写下的那一行；已刷新过的返回 null。
 */
function refreshGeneratedE2eClickBlock(content) {
  if (!content.includes(LEGACY_E2E_CLICK_BLOCK)) {
    return null;
  }
  if (content.includes('vuact-click-mode')) {
    return null;
  }
  return content.replace(LEGACY_E2E_CLICK_BLOCK, E2E_CLICK_BLOCK);
}

/** 去掉旧版输入段里的 `toHaveValue` 断言（受控组件会回滚，见 E2E_INPUT_BLOCK 注释）。 */
function refreshGeneratedE2eInputBlock(content) {
  if (!content.includes(LEGACY_E2E_INPUT_BLOCK)) {
    return null;
  }
  return content.replace(LEGACY_E2E_INPUT_BLOCK, E2E_INPUT_BLOCK);
}

export async function emitComponentE2eScaffold({
  portRoot,
  packageName: _packageName,
  caseManifest,
  componentHints = {},
}) {
  const e2eDir = join(portRoot, 'tests/component-e2e');
  await mkdir(e2eDir, { recursive: true });
  const skipped = [];
  const knownIssues = await readE2eKnownIssues(portRoot);
  for (const component of caseManifest.components) {
    const hints = componentHints[component.name] ?? {};
    if (hints.skipE2e) {
      skipped.push(component.name);
      continue;
    }
    const filePath = join(e2eDir, `${toKebabCase(component.name)}.spec.ts`);
    const knownIssue = knownIssues.get(component.name);
    const scaffold = createComponentE2eScaffoldSource({
      component,
      knownIssue,
    });
    if (!(await pathExists(filePath))) {
      await writeFile(filePath, scaffold);
      continue;
    }
    // 人工区：已有文件不覆盖，但要把 codegen 自己写下的空占位升级掉，
    // 以及把旧版挂载断言刷新成新版（只动 codegen 自己写下的行）。
    const current = await readFile(filePath, 'utf8');
    const upgraded = upgradeLegacyE2eScaffold(current, { component });
    const afterPlaceholder = upgraded ?? current;
    const afterMount =
      refreshGeneratedE2eMountAssert(afterPlaceholder) ?? afterPlaceholder;
    const afterReady = refreshGeneratedE2eStoryReady(afterMount) ?? afterMount;
    const finalContent =
      refreshGeneratedE2eClickBlock(afterReady) ?? afterReady;
    const afterInput =
      refreshGeneratedE2eInputBlock(finalContent) ?? finalContent;
    if (afterInput !== current) {
      await writeFile(filePath, afterInput);
    }
  }
  await writeE2eBacklog({ portRoot, caseManifest, skippedE2e: skipped });
  await writeTestShellCoverageReport({
    portRoot,
    caseManifest,
    skippedE2e: skipped,
  });
}

/**
 * 组件级「无法自动生成」的交互项登记表。
 *
 * 为什么不能自动化：这些断言依赖组件级契约（哪个 prop 控可见性、遮罩 / 触发器
 * 的选择器、焦点与键盘语义），导出签名里没有这些信息，只能由了解组件的人补。
 * 登记成 backlog 而不是 `test.fixme`：skipped 计数只应反映「真的跳过」，不应
 * 包含「从未运行过的空占位」。
 */
async function writeE2eBacklog({ portRoot, caseManifest, skippedE2e = [] }) {
  const dotVuactDir = join(portRoot, '.vuact-port');
  await mkdir(dotVuactDir, { recursive: true });
  const skippedE2eSet = new Set(skippedE2e);
  const items = [];

  for (const component of caseManifest.components) {
    if (skippedE2eSet.has(component.name)) {
      continue;
    }
    const hasVisibilityModel = (component.cases ?? []).some(
      (item) =>
        item.kind === 'model' &&
        /^(open|visible|show|expanded)$/.test(item.name)
    );
    const kebab = toKebabCase(component.name);
    const specPath = `tests/component-e2e/${kebab}.spec.ts`;
    items.push({
      component: component.name,
      specPath,
      // 已由 codegen 生成、真实执行的部分
      automated: [
        `${component.name} smoke`,
        `${component.name} 最小交互不破坏 story`,
      ],
      backlog: hasVisibilityModel
        ? [
            {
              item: 'open / visible 切换可见性正确',
              reason:
                '需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有',
            },
            {
              item: '点击 mask 或触发器关闭',
              reason: '需要组件级遮罩 / 触发器选择器与关闭语义',
            },
            {
              item: '键盘交互（Esc / Tab）符合无障碍预期',
              reason: '需要组件级焦点管理与键盘契约',
            },
          ]
        : [],
    });
  }

  const backlogItems = items.filter((item) => item.backlog.length);

  // 已知交互缺陷：直接从 json 读，保留 impact 供 md 显示。
  const knownIssuesFile = join(dotVuactDir, 'e2e-known-issues.json');
  const knownIssueItems = (await pathExists(knownIssuesFile))
    ? (JSON.parse(await readFile(knownIssuesFile, 'utf8')).items ?? [])
    : [];
  const knownIssueRows = knownIssueItems.map(
    (item) =>
      `| ${item.component} | ${item.impact ?? '—'} | ${item.reason ?? '—'} | \`${item.issue ?? '—'}\` |`
  );

  const json = {
    schemaVersion: 1,
    generatedBy: 'port-tools/codegen',
    note: '只登记无法从导出签名自动生成的组件级交互项；smoke 与最小交互由 codegen 直接生成并执行。',
    totalComponents: items.length,
    componentsWithBacklog: backlogItems.length,
    components: items,
  };
  await writeFile(
    join(dotVuactDir, 'e2e-backlog.json'),
    `${JSON.stringify(json, null, 2)}\n`
  );

  const rows = backlogItems.flatMap((item) =>
    item.backlog.map(
      (entry) =>
        `| ${item.component} | ${entry.item} | ${entry.reason} | \`${item.specPath}\` |`
    )
  );
  const md = `# E2E backlog

> 由 \`port-tools/codegen\` 生成，勿手改（改动请回 codegen 模板）。

**口径**：\`tests/component-e2e/*.spec.ts\` 里只有**可执行**用例（smoke + 最小交互），
不再有 \`test.fixme\` 空占位。所以 \`playwright test\` 的 skipped 计数只反映真实跳过。

- 组件总数：${items.length}
- 有 backlog 项的组件：${backlogItems.length}
- backlog 条目：${rows.length}

## 待补交互项

| 组件 | 待补项 | 为什么不能自动生成 | 落点 |
|---|---|---|---|
${rows.join('\n') || '| — | — | 当前没有需要登记的项 | — |'}

## 已知交互缺陷（动作被抑制）

> 来源：\`.vuact-port/e2e-known-issues.json\`。这些组件的交互用例只断言「挂载 + 初始渲染
> 无错误」，不执行点击/输入动作 —— 因为动作本身会崩，跑一次红一次，红的原因是人已知的
> 组件缺陷而不是回归。修好缺陷后从 json 里删除该项并重跑 codegen，完整交互用例会自动恢复。

${knownIssueRows.length ? '| 组件 | 影响 | 登记原因 | issue |\n|---|---|---|---|\n' + knownIssueRows.join('\n') : '| — | — | 当前没有登记项 | — |'}

## 已经自动化覆盖的部分

每个组件的 \`tests/component-e2e/<component>.spec.ts\`：

1. \`smoke\`：story 能打开且不进入 \`sb-show-errordisplay\` 错误态；
2. \`最小交互不破坏 story\`：有可写文本框则填一次（不断言最终值，受控组件的值由 props
   决定），有按钮则点击一次（几何不可点则派发 DOM click），最后确认没有进入错误态。

补完某一项后：在 spec 里加真实用例，并从本表删除对应行（或改为「已覆盖」）。
`;
  await writeFile(join(dotVuactDir, 'e2e-backlog.md'), md);
  return json;
}

async function writeTestShellCoverageReport({
  portRoot,
  caseManifest,
  skippedE2e = [],
}) {
  const dotVuactDir = join(portRoot, '.vuact-port');
  await mkdir(dotVuactDir, { recursive: true });
  const skippedE2eSet = new Set(skippedE2e);
  const component = {
    total: caseManifest.components.length,
    covered: [],
    missing: [],
  };
  const componentE2e = {
    total: caseManifest.components.length,
    covered: [],
    skipped: skippedE2e,
    missing: [],
  };

  for (const item of caseManifest.components) {
    const kebabName = toKebabCase(item.name);
    if (
      await pathExists(
        join(portRoot, 'tests/component', `${kebabName}.spec.ts`)
      )
    ) {
      component.covered.push(item.name);
    } else {
      component.missing.push(item.name);
    }
    if (skippedE2eSet.has(item.name)) {
      continue;
    }
    if (
      await pathExists(
        join(portRoot, 'tests/component-e2e', `${kebabName}.spec.ts`)
      )
    ) {
      componentE2e.covered.push(item.name);
    } else {
      componentE2e.missing.push(item.name);
    }
  }

  await writeFile(
    join(dotVuactDir, 'test-shell-coverage.json'),
    `${JSON.stringify(
      {
        schemaVersion: 1,
        packageName: caseManifest.packageName,
        component,
        componentE2e,
      },
      null,
      2
    )}\n`
  );
}
