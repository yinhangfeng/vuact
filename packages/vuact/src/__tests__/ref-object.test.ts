import { describe, expect, it } from 'vitest';
import { createVueCompatRef, unwrapVueElement } from '../ref-object';

describe('createVueCompatRef', () => {
  it('bridges Vue .value writes to React .current reads', () => {
    const ref = createVueCompatRef<string | null>(null);

    expect(ref.__v_isRef).toBe(true);
    expect(ref.current).toBeNull();

    ref.value = 'mounted';
    expect(ref.current).toBe('mounted');

    ref.current = 'updated';
    expect(ref.value).toBe('updated');
  });

  it('preserves an explicit undefined initial value', () => {
    const ref = createVueCompatRef<string | undefined>(undefined);
    expect(ref.current).toBeUndefined();
    expect(ref.value).toBeUndefined();
  });

  it('unwraps a Vue component instance to its first DOM element on .value writes', () => {
    const rootEl = { nodeType: 1, tagName: 'DIV' };
    const instance = {
      subTree: {
        el: null,
        component: {
          subTree: {
            el: null,
            children: [{ el: rootEl }],
          },
        },
      },
    };
    const hostEl = { nodeType: 1, tagName: 'SPAN' };

    const ref = createVueCompatRef<any>(null);
    ref.value = { $el: hostEl };
    expect(ref.current).toBe(hostEl);

    ref.value = { $el: { nodeType: 8 }, $: instance };
    expect(ref.current).toBe(rootEl);
  });
});

describe('unwrapVueElement', () => {
  it('returns non-instance values and DOM elements as-is', () => {
    const el = { nodeType: 1 };
    expect(unwrapVueElement(el)).toBe(el);
    expect(unwrapVueElement('value')).toBe('value');
    expect(unwrapVueElement(null)).toBeNull();
  });

  it('resolves an anchorless fragment root through component subtree', () => {
    const rootEl = { nodeType: 1 };
    const value = {
      $el: null,
      $: {
        subTree: {
          el: { nodeType: 8 },
          children: [{ el: [{ nodeType: 8 }, rootEl] }],
        },
      },
    };
    expect(unwrapVueElement(value)).toBe(rootEl);
  });

  it('returns null for a comment-only component root', () => {
    const value = {
      $el: { nodeType: 8 },
      $: { subTree: { el: { nodeType: 8 } } },
    };
    expect(unwrapVueElement(value)).toBeNull();
  });
});

/**
 * A3 复核：`Object.freeze(ref)` 之后写 `.value` / `.current` 抛 TypeError。
 *
 * 这是 `ref-object.ts`（`vueCompatRefProto` 上方注释）里记录的「与原访问器
 * 实现的行为差异」，且是**有意保留**的：
 * - 现状 `current` 是实例 own 数据属性（5ns/个），freeze 后按 JS 语义不可写；
 * - 要让它 freeze 后仍可写，只能把状态搬进闭包/WeakMap（退回 738ns/个），
 *   或把 `current` 也做成 own accessor（同样要逐实例 defineProperty）。
 * - 而 React 自己的 `{ current }` 对象 freeze 后写 `current` 在严格模式下同样
 *   抛 TypeError，所以现状反而比原实现更贴近 React 语义。
 *
 * 本用例钉住该行为，避免以后有人为了「兼容」把热路径改回慢实现而不自知。
 */
describe('createVueCompatRef 与 Object.freeze（A3 by-design 差异）', () => {
  it('冻结后写 .value 抛 TypeError，已写入的值保持不变', () => {
    const ref = createVueCompatRef<string | null>(null);
    ref.value = 'mounted';
    Object.freeze(ref);

    // 冻结不破坏读路径：own 数据属性与原型访问器都还能读。
    expect(ref.current).toBe('mounted');
    expect(ref.value).toBe('mounted');
    expect(ref.__v_isRef).toBe(true);

    // 原型 setter 仍存在，但它要写的 own `current` 已只读 → 严格模式抛 TypeError。
    expect(() => {
      ref.value = 'after-freeze';
    }).toThrow(TypeError);
    expect(ref.current).toBe('mounted');
  });

  it('冻结后直接写 .current 抛 TypeError（与 React ref 冻结后的行为一致）', () => {
    const ref = createVueCompatRef<string | null>('initial');
    Object.freeze(ref);

    expect(() => {
      ref.current = 'after-freeze';
    }).toThrow(TypeError);
    expect(ref.current).toBe('initial');
  });
});
