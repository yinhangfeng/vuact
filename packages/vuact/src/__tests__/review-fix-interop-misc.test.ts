import { describe, expect, it } from 'vitest';
import { resolveComponentName } from '../error-info';
import { isUnitlessNumber, isUnitlessProperty } from '../css-property';

/**
 * M-A9: 共享组件名解析工具（error-info / capture-owner-stack 复用同一规则）。
 */
describe('M-A9 resolveComponentName 共享解析', () => {
  it('prefers displayName over name', () => {
    expect(
      resolveComponentName({ displayName: 'Custom', name: 'Anonymous' })
    ).toBe('Custom');
  });

  it('falls back to the function name', () => {
    function MyComponent() {}
    expect(resolveComponentName(MyComponent)).toBe('MyComponent');
  });

  it('reads displayName/name from .type and .render wrappers', () => {
    expect(resolveComponentName({ type: { displayName: 'Memoized' } })).toBe(
      'Memoized'
    );
    expect(resolveComponentName({ render: { name: 'Forwarded' } })).toBe(
      'Forwarded'
    );
  });

  it('returns null for empty, root component, or falsy types', () => {
    expect(resolveComponentName(null)).toBeNull();
    expect(resolveComponentName(undefined)).toBeNull();
    expect(resolveComponentName({})).toBeNull();
    expect(resolveComponentName({ name: 'VuactRootComponent' })).toBeNull();
  });

  it('keeps plain string types as-is', () => {
    expect(resolveComponentName('div')).toBe('div');
  });
});

/**
 * M-A11: css-property 单一数据源可复用导出。
 */
describe('M-A11 css-property 复用导出', () => {
  it('exposes the unitless map and a predicate', () => {
    expect(isUnitlessNumber.fontWeight).toBe(true);
    expect(isUnitlessProperty('fontWeight')).toBe(true);
    expect(isUnitlessProperty('flexGrow')).toBe(true);
    expect(isUnitlessProperty('width')).toBe(false);
    expect(isUnitlessProperty('height')).toBe(false);
  });

  it('supports vendor-prefixed unitless properties', () => {
    expect(isUnitlessProperty('WebkitFlexGrow')).toBe(true);
    expect(isUnitlessProperty('msFlexGrow')).toBe(true);
  });
});
