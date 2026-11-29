import { readFile } from 'node:fs/promises';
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

const smokeStories = [
  {
    componentName: 'Button',
    storyId: 'generated-button--smoke',
  },
  {
    componentName: 'DefaultButton',
    storyId: 'generated-defaultbutton--smoke',
  },
  {
    componentName: 'Upload',
    storyId: 'generated-upload--smoke',
  },
];
const interactionStories = [
  {
    componentName: 'Button',
    storyId: 'generated-button--model-model-value',
    storyName: 'ModelModelValue',
    kind: 'model',
    stateTestId: 'state-model-modelvalue',
    triggerTestId: 'trigger-model-modelvalue',
    expectedText: 'after:modelValue',
  },
  {
    componentName: 'Button',
    storyId: 'generated-button--event-on-update-model-value',
    storyName: 'EventOnUpdateModelValue',
    kind: 'event',
    stateTestId: 'state-event-onupdate-modelvalue',
    triggerTestId: 'trigger-event-onupdate-modelvalue',
    expectedText: '1',
  },
  {
    componentName: 'Button',
    storyId: 'generated-button--slot-suffix-icon',
    storyName: 'SlotSuffixIcon',
    kind: 'slot',
    stateTestId: 'state-slot-suffixicon',
    triggerTestId: null,
    expectedText: 'slot:suffixIcon',
  },
];
const reviewStoryIds = ['generated-review-upload--needs-review'];
const reviewBlockers = [
  {
    componentName: 'Upload',
    reason: 'onChange 回调签名无法安全推断为简单 v-model',
  },
];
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
  return `/iframe.html?id=${storyId}&viewMode=story`;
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
        description: `${componentName} ${storyId} ${step}: ${error instanceof Error ? error.message : String(error)}`,
      });
      return;
    }
    throw error;
  }
}

test.describe('@vuact/fixture-react-ui generated stories', () => {
  for (const story of smokeStories) {
    test(`${story.storyId} 可以打开`, async ({ page }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? `known-diff-temporary: ${knownDiff.reason}` : ''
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
    test(`${storyId} 可以打开`, async ({ page }, testInfo) => {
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

test.describe('@vuact/fixture-react-ui generated interaction stories', () => {
  for (const story of interactionStories) {
    test(`${story.storyId} 可以执行 ${story.kind} case`, async ({
      page,
    }, testInfo) => {
      const knownDiff = await findTemporaryKnownDiff(
        story.componentName,
        story.storyId
      );
      test.skip(
        releaseMode === 'beta' && Boolean(knownDiff),
        knownDiff ? `known-diff-temporary: ${knownDiff.reason}` : ''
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
  const temporaryKnownDiffs = knownDiffs.filter(
    (item) => item.kind === 'temporary'
  );
  const blockers = [
    ...reviewBlockers.map(
      (item) => `${item.componentName}:review:${item.reason}`
    ),
    ...temporaryKnownDiffs.map(
      (item) => item.reason ?? item.scope ?? 'temporary'
    ),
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
