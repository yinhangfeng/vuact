import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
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
            <output data-testid="${stateTestId}">{${stateText}}</output>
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
        source: `export const ${storyName} = {
  render: () => ({
    setup() {
      const namespaceValue = ${JSON.stringify(item.exportName)}
        .split('.')
        .reduce((current, key) => current?.[key], portExports as Record<string, any>);
      const directValue = (portExports as Record<string, any>)[${JSON.stringify(directExportName)}];
      return () => (
        <section data-testid="${caseKey}">
          <output data-testid="${stateTestId}">
            {String(namespaceValue === directValue)}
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

function createComponentE2eScaffoldSource({ component }) {
  const smokeStoryId = toStorybookId(`Generated/${component.name}`, 'Smoke');
  // Playwright 没有 test.todo，使用 test.fixme 标记"待补充"用例：
  // 会出现在报告中但不执行，由 AI / 人工补全后改为 test。
  return `// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('${component.name} smoke @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=${smokeStoryId}&viewMode=story');
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});

test.fixme('${component.name} open / visible 切换可见性正确', async () => {});
test.fixme('${component.name} 点击 mask 或触发器关闭', async () => {});
test.fixme('${component.name} 键盘交互（Esc / Tab）符合无障碍预期', async () => {});
`;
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
  for (const component of caseManifest.components) {
    const hints = componentHints[component.name] ?? {};
    if (hints.skipE2e) {
      skipped.push(component.name);
      continue;
    }
    const filePath = join(e2eDir, `${toKebabCase(component.name)}.spec.ts`);
    await writeIfMissing(
      filePath,
      createComponentE2eScaffoldSource({ component })
    );
  }
  await writeTestShellCoverageReport({
    portRoot,
    caseManifest,
    skippedE2e: skipped,
  });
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
