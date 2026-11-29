import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

export async function loadComponentHints(filePath) {
  if (!filePath || !existsSync(filePath)) {
    return {};
  }

  const source = await readFile(filePath, 'utf8');
  const objectSource = source
    .replace(/^\s*export\s+default\s+/m, 'return ')
    .replace(/\s+as\s+const\s*;?\s*$/m, ';');

  try {
    // hints 是本地可 review 配置，MVP 阶段只支持对象字面量形式。
    return Function(objectSource)();
  } catch (error) {
    throw new Error(
      `无法加载 component hints: ${filePath}\n${error instanceof Error ? error.message : String(error)}`
    );
  }
}

export function validateComponentHints(hints) {
  for (const [componentName, hint] of Object.entries(hints)) {
    if (hint == null || typeof hint !== 'object' || Array.isArray(hint)) {
      throw new Error(`component hints 中 ${componentName} 必须是对象`);
    }
    if (
      hint.vuePropsTransformConfig &&
      (typeof hint.vuePropsTransformConfig !== 'object' ||
        Array.isArray(hint.vuePropsTransformConfig))
    ) {
      throw new Error(`${componentName}.vuePropsTransformConfig 必须是对象`);
    }
    if (
      hint.slotsTransformConfig &&
      (typeof hint.slotsTransformConfig !== 'object' ||
        Array.isArray(hint.slotsTransformConfig))
    ) {
      throw new Error(`${componentName}.slotsTransformConfig 必须是对象`);
    }
  }
}

export function mergeComponentHints(inferredHints, manualHints) {
  const result = { ...inferredHints };
  for (const [componentName, manualHint] of Object.entries(manualHints)) {
    const inferredHint = result[componentName] ?? {};
    result[componentName] = {
      ...inferredHint,
      ...manualHint,
      slotsTransformConfig: {
        ...(inferredHint.slotsTransformConfig ?? {}),
        ...(manualHint.slotsTransformConfig ?? {}),
      },
      vuePropsTransformConfig: {
        ...(inferredHint.vuePropsTransformConfig ?? {}),
        ...(manualHint.vuePropsTransformConfig ?? {}),
      },
    };
  }
  return result;
}
