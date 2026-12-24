import { isUnitlessNumber } from './css-property';
import { hasOwn } from './utils/utils';

/**
 * 将 react style 转为 vue style
 * 主要是将类似 { height: 1 } 转为 { height: '1px' }
 * TODO 如果是 vueStyleToReactStyle 转过来的不需要再次转换
 */
export function reactStyleToVueStyle(style: any) {
  if (__DEV__) {
    (globalThis as any).__VUACT_BENCH_RECORD__?.('style.toVue.calls');
  }

  if (!style) {
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('style.toVue.reused');
    }
    return;
  }

  const result: Record<string, any> = {};
  let updated = false;
  let hasValue = false;
  for (let styleName in style) {
    if (!hasOwn(style, styleName)) {
      continue;
    }
    const isCustomProperty = styleName.startsWith('--');

    let styleValue = style[styleName];
    if (styleValue == null) {
      updated = true;
      continue;
    }
    if (
      !isCustomProperty &&
      typeof styleValue === 'number' &&
      styleValue !== 0 &&
      !isUnitlessNumber[styleName]
    ) {
      styleValue = styleValue + 'px'; // Presumes implicit 'px' suffix for unitless numbers
      updated = true;
    } else if (typeof styleValue === 'string') {
      const temp = styleValue.trim();
      if (styleValue !== temp) {
        styleValue = temp;
        updated = true;
      }
    } else if (typeof styleValue === 'boolean') {
      styleValue = '';
      updated = true;
    }
    if (styleName === 'float') {
      styleName = 'cssFloat';
      updated = true;
    }
    result[styleName] = styleValue;
    hasValue = true;
  }
  if (!hasValue) return null;
  if (updated) {
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.('style.toVue.created');
    }
    return result;
  }

  if (__DEV__) {
    (globalThis as any).__VUACT_BENCH_RECORD__?.('style.toVue.reused');
  }
  return style;
}

/**
 * 将 vue style 转为 react style
 */
export function vueStyleToReactStyle(style: any) {
  // 不需要转换，但可以标记一下，后续转回 vue style 时可以跳过
  return style;
}

const VENDOR_PREFIX_RE = /^(webkit|moz|ms|o)-/;

function hyphenateStyleName(name: string) {
  return name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
}

/**
 * SSR 专用的 style 转换。
 *
 * React 把 `msTransition` / `MozTransition` 序列化成 `-ms-transition` / `-moz-transition`
 * （补前导 `-`）。vue 3.6 的 `stringifyStyle` 才做这件事，3.5 只 hyphenate、不加 `-`，
 * 于是 `<div style={{ msTransition: 'none' }} />` 在 3.5 上会渲染成 `ms-transition:none`，
 * 和 React 不一致（react18 上游用例 `CSSPropertyOperations > should create
 * vendor-prefixed markup correctly` 就钉这一点）。
 *
 * 这里在 SSR 分支把 vendor prefix 的 key 直接换成带 `-` 的连字符形式；vue 的
 * `hyphenate` 对已经没有大写字母的 key 不会再改动，所以 3.5 / 3.6 输出一致。
 * 客户端不能用这种 key（`el.style['-ms-transition']` 赋不上值），所以只给 SSR 用。
 */
export function reactStyleToVueStyleForSSR(style: any) {
  const result = reactStyleToVueStyle(style);
  if (!result) {
    return result;
  }
  let needsPrefix = false;
  for (const key in result) {
    if (
      !key.startsWith('--') &&
      VENDOR_PREFIX_RE.test(hyphenateStyleName(key))
    ) {
      needsPrefix = true;
      break;
    }
  }
  if (!needsPrefix) {
    return result;
  }
  const normalized: Record<string, any> = {};
  for (const key in result) {
    if (key.startsWith('--')) {
      normalized[key] = result[key];
      continue;
    }
    const hyphenated = hyphenateStyleName(key);
    normalized[VENDOR_PREFIX_RE.test(hyphenated) ? '-' + hyphenated : key] =
      result[key];
  }
  return normalized;
}
