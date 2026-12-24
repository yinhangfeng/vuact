import { describe, expect, it, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createContext, readContext } from '../context';
import { setCurrentRenderingInstance } from '../render-context';
import {
  REACT_CONSUMER_TYPE,
  REACT_CONTEXT_TYPE,
  REACT_PROVIDER_TYPE,
} from '../symbols';

/**
 * M-A1: context 回退语义统一为 React 语义 —— 只有“不存在 Provider”时
 * 才使用 defaultValue；Provider 显式提供 null/undefined 时应透传该值。
 * M-A7: Context.Provider 恢复 REACT_PROVIDER_TYPE / _context 兼容标记。
 * M-A8: 缺 value 告警按 context 实例去重，而不是全进程只告一次。
 */
describe('M-A1 context 回退语义', () => {
  afterEach(() => {
    setCurrentRenderingInstance(undefined);
  });

  function readWith(providers: Record<string, any>, context: any) {
    setCurrentRenderingInstance({ globalContext: { providers } } as any);
    return readContext(context);
  }

  it('falls back to defaultValue when there is no provider', () => {
    const Theme = createContext('light');
    expect(readWith({}, Theme)).toBe('light');
  });

  it('uses the provider value when a provider is present', () => {
    const Theme = createContext('light');
    expect(readWith({ [(Theme as any)._id]: { value: 'dark' } }, Theme)).toBe(
      'dark'
    );
  });

  it('does NOT fall back to defaultValue when provider value is null', () => {
    const Theme = createContext('light');
    expect(
      readWith({ [(Theme as any)._id]: { value: null } }, Theme)
    ).toBeNull();
  });

  it('does NOT fall back to defaultValue when provider value is undefined', () => {
    const Theme = createContext('light');
    expect(
      readWith({ [(Theme as any)._id]: { value: undefined } }, Theme)
    ).toBeUndefined();
  });
});

describe('M-A7 Provider/Consumer 兼容标记', () => {
  it('attaches React provider/consumer markers and _context references', () => {
    const Theme = createContext('light');

    expect((Theme as any).$$typeof).toBe(REACT_CONTEXT_TYPE);
    expect(Theme.Provider).toBe(Theme);
    expect((Theme.Provider as any)._context).toBe(Theme);
    expect((Theme.Consumer as any).$$typeof).toBe(REACT_CONSUMER_TYPE);
    expect((Theme.Consumer as any)._context).toBe(Theme);
  });
});

describe('M-A8 缺 value 告警按实例去重', () => {
  it('warns once per context instance; independent contexts each warn', () => {
    // 告警本身是 DEV-only；测试在 production 模式下运行，临时打开 __DEV__ 验证行为
    const globalScope = globalThis as any;
    const prevDev = globalScope.__DEV__;
    globalScope.__DEV__ = true;
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const ThemeA = createContext('a');
      const ThemeB = createContext('b');

      mount(ThemeA.Provider, { slots: { default: () => 'a' } });
      mount(ThemeB.Provider, { slots: { default: () => 'b' } });

      // 两个不同 context 实例都应当告一次；若是全进程共享的单次开关，
      // 第二个 Provider 就不会再告警。
      expect(errorSpy).toHaveBeenCalledTimes(2);
      expect(errorSpy.mock.calls[0][0]).toContain(
        'The `value` prop is required'
      );
      expect(errorSpy.mock.calls[1][0]).toContain(
        'The `value` prop is required'
      );
    } finally {
      globalScope.__DEV__ = prevDev;
      errorSpy.mockRestore();
    }
  });
});
