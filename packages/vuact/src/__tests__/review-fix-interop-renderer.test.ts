import { describe, expect, it } from 'vitest';
import { rendererOptions } from 'vue';
import { setupRenderer } from '../renderer';

/**
 * M-A5: formAction 非字符串、非函数的值统一归一化为字符串，
 * 避免对象/数字被静默透传。
 */
describe('M-A5 renderer formAction 归一化', () => {
  setupRenderer();

  function patchFormAction(nextValue: any) {
    const el = document.createElement('button');
    Object.defineProperty(el, '_$vuact', { value: true });
    rendererOptions.patchProp(
      el,
      'formAction',
      undefined,
      nextValue,
      null as any,
      null
    );
    return el;
  }

  it('coerces a number to its string form', () => {
    expect((patchFormAction(123) as any)._$formAction).toBe('123');
  });

  it('preserves objects for Trusted Types integration', () => {
    const trusted = { foo: 1 };
    expect((patchFormAction(trusted) as any)._$formAction).toBe(trusted);
  });

  it('keeps a function action as-is', () => {
    const fn = () => {};
    expect((patchFormAction(fn) as any)._$formAction).toBe(fn);
  });

  it('normalizes symbol and boolean to null', () => {
    expect((patchFormAction(true) as any)._$formAction).toBeNull();
    expect((patchFormAction(Symbol('x')) as any)._$formAction).toBeNull();
  });
});
