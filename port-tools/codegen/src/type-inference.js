import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const CONTROLLED_PATTERNS = [
  {
    prop: 'value',
    event: 'onChange',
    vueProp: 'modelValue',
    vueEvent: 'onUpdate:modelValue',
  },
  {
    prop: 'checked',
    event: 'onChange',
    vueProp: 'checked',
    vueEvent: 'onUpdate:checked',
  },
  {
    prop: 'open',
    event: 'onOpenChange',
    vueProp: 'open',
    vueEvent: 'onUpdate:open',
  },
  {
    prop: 'visible',
    event: 'onVisibleChange',
    vueProp: 'visible',
    vueEvent: 'onUpdate:visible',
  },
  {
    prop: 'activeKey',
    event: 'onChange',
    vueProp: 'activeKey',
    vueEvent: 'onUpdate:activeKey',
  },
  {
    prop: 'current',
    event: 'onChange',
    vueProp: 'current',
    vueEvent: 'onUpdate:current',
  },
  {
    prop: 'fileList',
    event: 'onChange',
    vueProp: 'fileList',
    vueEvent: 'onUpdate:fileList',
  },
];

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

function findTypesEntry(packageRoot, packageJson = {}) {
  const candidates = [
    packageJson.types,
    packageJson.typings,
    packageJson.exports?.['.']?.types,
    typeof packageJson.exports?.['.'] === 'string'
      ? packageJson.exports['.']
      : undefined,
  ].filter(Boolean);
  for (const candidate of candidates) {
    const filePath = resolve(packageRoot, candidate);
    if (existsSync(filePath)) {
      return filePath;
    }
  }
  const fallback = join(packageRoot, 'index.d.ts');
  return existsSync(fallback) ? fallback : undefined;
}

function parsePropsInterfaces(source) {
  const interfaces = new Map();
  const interfaceRe =
    /export\s+interface\s+([A-Za-z0-9_$]+)\s*(?:extends[^{]+)?\{/g;
  for (const match of source.matchAll(interfaceRe)) {
    const bodyStart = match.index + match[0].length;
    let depth = 1;
    let cursor = bodyStart;
    while (cursor < source.length && depth > 0) {
      const char = source[cursor];
      if (char === '{') {
        depth += 1;
      } else if (char === '}') {
        depth -= 1;
      }
      cursor += 1;
    }
    interfaces.set(match[1], parseProps(source.slice(bodyStart, cursor - 1)));
  }
  return interfaces;
}

function parseProps(body) {
  const props = {};
  let current = '';
  let angleDepth = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  let inFunctionReturn = false;
  for (const char of body) {
    if (char === '=' && current.endsWith('>')) {
      inFunctionReturn = true;
    }
    if (char === ',' && inFunctionReturn && parenDepth === 0) {
      current += char;
      continue;
    }
    if (char === '<') angleDepth += 1;
    if (char === '>') angleDepth = Math.max(0, angleDepth - 1);
    if (char === '{' && !inFunctionReturn) braceDepth += 1;
    if (char === '}' && !inFunctionReturn)
      braceDepth = Math.max(0, braceDepth - 1);
    if (char === '(') parenDepth += 1;
    if (char === ')') parenDepth = Math.max(0, parenDepth - 1);
    if (
      char === ';' &&
      angleDepth === 0 &&
      braceDepth === 0 &&
      parenDepth === 0
    ) {
      const match = current.match(/^\s*([A-Za-z0-9_$]+)\??:\s*([\s\S]+)$/);
      if (match) {
        props[match[1]] = match[2].trim();
      }
      current = '';
      inFunctionReturn = false;
      continue;
    }
    current += char;
  }
  return props;
}

function findComponentProps(source, componentName) {
  const escaped = componentName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const declarationRe = new RegExp(
    `export\\s+(?:declare\\s+)?function\\s+${escaped}\\s*\\(`,
    'm'
  );
  const match = declarationRe.exec(source);
  if (!match) {
    return undefined;
  }
  const start = match.index + match[0].length;
  let depth = 1;
  let cursor = start;
  while (cursor < source.length && depth > 0) {
    const char = source[cursor];
    if (char === '(') {
      depth += 1;
    } else if (char === ')') {
      depth -= 1;
    }
    cursor += 1;
  }
  const params = source.slice(start, cursor - 1);
  return params.match(/\bprops\s*:\s*([A-Za-z0-9_$]+)/)?.[1];
}

function parseFunctionParams(type) {
  const match = type.match(/\(([^)]*)\)\s*=>/);
  if (!match) {
    return undefined;
  }
  return match[1]
    .split(',')
    .map((param) => param.trim())
    .filter(Boolean);
}

function isObjectLikeParam(param) {
  return /\{|\b[A-Za-z0-9_$]*(Info|Event|Param|Args)\b/.test(param);
}

function isHighConfidenceCallback(type, expectedArgCount = 1) {
  const params = parseFunctionParams(type);
  if (!params) {
    return false;
  }
  if (params.length !== expectedArgCount) {
    return false;
  }
  return !isObjectLikeParam(params[0]);
}

function inferControlledProps(props) {
  const vuePropsTransformConfig = {};
  const inferred = [];
  const review = [];
  for (const pattern of CONTROLLED_PATTERNS) {
    const propType = props[pattern.prop];
    const eventType = props[pattern.event];
    if (!propType || !eventType) {
      continue;
    }
    if (!isHighConfidenceCallback(eventType)) {
      review.push({
        kind: 'unsafe-callback',
        prop: pattern.event,
        reason: `${pattern.event} 回调签名无法安全推断为简单 v-model`,
      });
      continue;
    }
    vuePropsTransformConfig[pattern.vueProp] = pattern.prop;
    vuePropsTransformConfig[pattern.vueEvent] = pattern.event;
    inferred.push({
      kind: 'controlled-prop',
      reason: `${pattern.prop}/${pattern.event} 推断为 Vue 模型`,
    });
  }
  return { vuePropsTransformConfig, inferred, review };
}

function inferSlots(props) {
  const slotsTransformConfig = {};
  const inferred = [];
  for (const [propName, type] of Object.entries(props)) {
    if (/React\.ReactNode|ReactNode/.test(type)) {
      slotsTransformConfig[propName] = { elementProp: true };
      inferred.push({
        kind: 'slot-prop',
        reason: `${propName} 是 ReactNode 风格 prop`,
      });
    }
  }
  return { slotsTransformConfig, inferred };
}

export async function inferComponentSpecsFromTypes({
  packageRoot,
  packageJson = {},
  componentNames,
}) {
  const typesEntry = findTypesEntry(packageRoot, packageJson);
  if (!typesEntry) {
    return {};
  }
  const source = stripComments(await readFile(typesEntry, 'utf8'));
  const propsInterfaces = parsePropsInterfaces(source);
  const hints = {};
  for (const componentName of componentNames) {
    const propsName = findComponentProps(source, componentName);
    const props = propsName ? propsInterfaces.get(propsName) : undefined;
    if (!props) {
      continue;
    }
    const controlled = inferControlledProps(props);
    const slots = inferSlots(props);
    const hint = {
      ...(Object.keys(controlled.vuePropsTransformConfig).length
        ? { vuePropsTransformConfig: controlled.vuePropsTransformConfig }
        : {}),
      ...(Object.keys(slots.slotsTransformConfig).length
        ? { slotsTransformConfig: slots.slotsTransformConfig }
        : {}),
      meta: {
        inferred: [...controlled.inferred, ...slots.inferred],
        review: controlled.review,
        ...(controlled.review.length ? { needsManualReview: true } : {}),
      },
    };
    if (
      hint.vuePropsTransformConfig ||
      hint.slotsTransformConfig ||
      hint.meta.review.length
    ) {
      hints[componentName] = hint;
    }
  }
  return hints;
}

export async function inferComponentSpecsFromPackage({
  packageJsonPath,
  packageJson,
  componentNames,
}) {
  return inferComponentSpecsFromTypes({
    packageRoot: dirname(packageJsonPath),
    packageJson,
    componentNames,
  });
}
