import { describe, expect, it } from 'vitest';
import {
  ANCHORLESS_FRAGMENT_TYPE,
  createAnchorlessFragment,
} from '../anchorless-fragment';

/**
 * M-A4: anchorless fragment 对 Symbol / 普通对象子节点做守卫，
 * 与 React 一致抛出明确错误，而不是静默渲染成 "[object Object]" / Symbol 字符串。
 */
describe('M-A4 anchorless-fragment 非法子节点守卫', () => {
  function normalize(children: any) {
    const vnode = createAnchorlessFragment(children);
    ANCHORLESS_FRAGMENT_TYPE.normalize(vnode);
    return vnode.children;
  }

  it('throws a clear error for Symbol children', () => {
    expect(() => normalize([Symbol('badge')])).toThrow(
      /Objects are not valid as a Vuact\/React child \(found: symbol\)/
    );
  });

  it('throws a clear error for plain object children', () => {
    expect(() => normalize([{ foo: 1 }])).toThrow(
      /Objects are not valid as a Vuact\/React child \(found: object with keys foo\)/
    );
  });

  it('keeps null/boolean/string/number children without throwing', () => {
    const children = normalize([null, false, 'text', 42]) as any[];
    // null/boolean 在遍历阶段被过滤；string/number 归一化为 Text vnode
    expect(children).toHaveLength(2);
    expect(children[0].children).toBe('text');
    expect(children[1].children).toBe('42');
  });
});
