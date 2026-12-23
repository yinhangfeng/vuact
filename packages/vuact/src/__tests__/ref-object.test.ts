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
