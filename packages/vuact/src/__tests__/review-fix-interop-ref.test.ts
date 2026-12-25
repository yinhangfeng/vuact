import { describe, expect, it } from 'vitest';
import {
  createVueCompatRef,
  isVueComponentInstanceValue,
  unwrapVueElement,
} from '../ref-object';
import { setRef } from '../ref';

/**
 * H1 / A3：ref 归一化职责与对象形状。
 *
 * - `.value` 是 Vue 侧写入路径，setter 内做 Vue 实例 -> 根 DOM 归一化。
 * - `.current` 是对象自身的可枚举数据属性（React `{ current }` 形状），
 *   归一化由唯一写入方 `setRef` 负责，避免 setter 与 setRef 重复 unwrap。
 * - `value` / `__v_isRef` 挂在共享原型上，`Object.keys(ref)` 只有 `['current']`。
 */
describe('H1/A3 ref unwrap 统一与形状', () => {
  function makeInstanceHost() {
    const rootEl = { nodeType: 1, tagName: 'DIV' };
    const instance = {
      subTree: {
        el: null,
        children: [{ el: rootEl }],
      },
    };
    return { host: { $el: { nodeType: 8 }, $: instance }, rootEl };
  }

  it('exposes only `current` as an own enumerable key', () => {
    const ref = createVueCompatRef<any>(null);
    expect(Object.keys(ref)).toEqual(['current']);
    expect(Object.prototype.hasOwnProperty.call(ref, 'value')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(ref, '__v_isRef')).toBe(false);
    // Vue 侧仍然识别为 ref
    expect(ref.__v_isRef).toBe(true);
    expect('value' in ref).toBe(true);
    // 与 React ref 对象深相等（ReactElementClone 期望）
    expect(ref).toEqual({ current: null });
  });

  it('.value setter unwraps a Vue instance and .current reads the same value', () => {
    const { host, rootEl } = makeInstanceHost();
    const ref = createVueCompatRef<any>(null);

    ref.value = host;
    expect(ref.current).toBe(rootEl);
    expect(ref.value).toBe(rootEl);
  });

  it('.current is a plain data property: direct writes are not re-normalized', () => {
    const { host } = makeInstanceHost();
    const ref = createVueCompatRef<any>(null);
    ref.current = host;
    // 归一化只在 setRef / .value 写入点做一次
    expect(ref.current).toBe(host);
  });

  it('setRef object ref unwraps a Vue instance to its root DOM node', () => {
    const { host, rootEl } = makeInstanceHost();
    const ref: any = { current: null };

    setRef(ref, host);
    expect(ref.current).toBe(rootEl);
  });

  it('setRef unwraps only once per write', () => {
    const { host, rootEl } = makeInstanceHost();
    const ref = createVueCompatRef<any>(null);
    setRef(ref, host as any);
    expect(ref.current).toBe(rootEl);
    // 已归一化的值再写入保持稳定
    setRef(ref, ref.current as any);
    expect(ref.current).toBe(rootEl);
  });

  it('setRef passes the raw value through to callback refs (React convention)', () => {
    const { host } = makeInstanceHost();
    const values: any[] = [];
    const callbackRef = (value: any) => {
      values.push(value);
    };

    setRef(callbackRef, host);
    expect(values).toEqual([host]);
  });

  it('setRef detaches with null without unwrapping to something else', () => {
    const ref: any = { current: 'mounted' };
    setRef(ref, null);
    expect(ref.current).toBeNull();
  });

  it('unwrapVueElement keeps plain values and DOM elements as-is', () => {
    const el = { nodeType: 1 };
    expect(unwrapVueElement(el)).toBe(el);
    expect(unwrapVueElement('text')).toBe('text');
    expect(unwrapVueElement(123)).toBe(123);
    expect(unwrapVueElement(null)).toBeNull();
    expect(unwrapVueElement(undefined)).toBeUndefined();
  });

  it('caches the resolved root per instance and re-resolves when subTree changes', () => {
    const first = { nodeType: 1, tagName: 'DIV' };
    const second = { nodeType: 1, tagName: 'SECTION' };
    const instance: any = { subTree: { el: [first] } };
    const host: any = { $el: { nodeType: 8 }, $: instance };

    expect(unwrapVueElement(host)).toBe(first);
    // 同一 subTree 命中缓存
    expect(unwrapVueElement(host)).toBe(first);

    // Vue 重渲染会替换 subTree：缓存必须失效并重新解析
    instance.subTree = { el: [second] };
    expect(unwrapVueElement(host)).toBe(second);
  });

  it('setRef does not mangle React-side values that happen to carry `$el`', () => {
    // React class 实例 / imperative handle / fragment instance 都会经 setRef 写入，
    // 它们不是 Vue 实例，不能被当成 $el 结构解包。
    const innerEl = { nodeType: 1, tagName: 'SPAN' };
    const classInstance: any = { $el: innerEl, props: {}, state: {} };
    const imperativeHandle: any = { $el: innerEl, focus: () => {} };
    const fragmentInstance: any = { addEventListener: () => {}, $el: innerEl };

    expect(isVueComponentInstanceValue(classInstance)).toBe(false);
    expect(isVueComponentInstanceValue(imperativeHandle)).toBe(false);
    expect(isVueComponentInstanceValue(fragmentInstance)).toBe(false);

    const ref = createVueCompatRef<any>(null);
    setRef(ref, classInstance);
    expect(ref.current).toBe(classInstance);
    setRef(ref, imperativeHandle);
    expect(ref.current).toBe(imperativeHandle);
    setRef(ref, fragmentInstance);
    expect(ref.current).toBe(fragmentInstance);
  });

  it('isVueComponentInstanceValue accepts Vue public instances only', () => {
    const { host } = makeInstanceHost();
    expect(isVueComponentInstanceValue(host)).toBe(true);
    expect(isVueComponentInstanceValue({ nodeType: 1 })).toBe(false);
    expect(isVueComponentInstanceValue(null)).toBe(false);
    expect(isVueComponentInstanceValue({ $: {} })).toBe(false);
  });

  it('re-resolves when a nested descendant swaps its root while subTree is unchanged', () => {
    // 祖先没有重渲染（外层 subTree 对象引用不变），但后代组件因自身状态换了根节点：
    // 后代 instance.subTree 被原地替换，缓存必须回退重算，不能返回已游离的旧节点。
    const oldRoot: any = {
      nodeType: 1,
      tagName: 'A',
      isConnected: true,
    };
    const newRoot: any = {
      nodeType: 1,
      tagName: 'B',
      isConnected: true,
    };
    const childInstance: any = { subTree: { el: oldRoot } };
    const outerSubTree: any = { el: [], component: childInstance };
    const outerInstance: any = { subTree: outerSubTree };
    const host: any = { $el: { nodeType: 8 }, $: outerInstance };

    expect(unwrapVueElement(host)).toBe(oldRoot);

    // 后代换根：旧节点游离，新节点接管
    oldRoot.isConnected = false;
    childInstance.subTree = { el: newRoot };
    expect(unwrapVueElement(host)).toBe(newRoot);
    // 缓存已更新，后续命中稳定
    expect(unwrapVueElement(host)).toBe(newRoot);
  });

  it('keeps a detached-but-stable result cached (no repeated walks)', () => {
    const detached: any = { nodeType: 1, tagName: 'I', isConnected: false };
    const instance: any = { subTree: { el: [detached] } };
    const host: any = { $el: { nodeType: 8 }, $: instance };
    expect(unwrapVueElement(host)).toBe(detached);
    expect(unwrapVueElement(host)).toBe(detached);
  });
});
