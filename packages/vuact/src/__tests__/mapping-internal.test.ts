import { describe, expect, it, vi } from 'vitest';
import { domComponentsRegistry } from '../dom-components';
import {
  createEventProxy,
  normalizeEventPropKey,
  processEventProp,
} from '../event';
import getAttributeAlias from '../get-attribute-alias';
import { reactStyleToVueStyle, vueStyleToReactStyle } from '../style';

describe('mapping internals', () => {
  it('normalizes React style values for Vue props', () => {
    const style = {
      height: 12,
      lineHeight: 1.5,
      opacity: 0.5,
      marginTop: ' 4px ',
      float: 'left',
      '--gap': 8,
      display: false,
    };

    expect(reactStyleToVueStyle(style)).toEqual({
      height: '12px',
      lineHeight: 1.5,
      opacity: 0.5,
      marginTop: '4px',
      cssFloat: 'left',
      '--gap': 8,
      display: '',
    });
    expect(vueStyleToReactStyle(style)).toBe(style);
  });

  it('normalizes event names and reuses synthetic event proxies', () => {
    const listener = vi.fn();
    const proxy = createEventProxy(listener);
    const reused = createEventProxy(listener);
    const event = new Event('mousedown');

    expect(normalizeEventPropKey('onMouseDown')).toBe('onMousedown');
    expect(normalizeEventPropKey('onMouseDownCapture')).toBe(
      'onMousedownCapture'
    );
    expect(normalizeEventPropKey('onClick')).toBe('onClick');
    expect(reused).toBe(proxy);

    proxy(event);

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        nativeEvent: event,
        persist: expect.any(Function),
        isDefaultPrevented: expect.any(Function),
        isPropagationStopped: expect.any(Function),
      })
    );
  });

  it('adds input fallback when processing change events for form controls', () => {
    const props: Record<string, any> = {};
    const onChange = vi.fn() as any;

    processEventProp('onChange', onChange, props, 'input');

    expect(props.onChange).toBe(onChange._$proxy);
    expect(props.onInput).toBeInstanceOf(Function);
  });

  it('keeps attribute aliases and DOM component registry stable', () => {
    const custom = {};

    domComponentsRegistry['x-test'] = custom;

    expect(getAttributeAlias('htmlFor')).toBe('for');
    expect(getAttributeAlias('strokeWidth')).toBe('stroke-width');
    expect(getAttributeAlias('data-id')).toBe('data-id');
    expect(domComponentsRegistry['x-test']).toBe(custom);

    delete domComponentsRegistry['x-test'];
  });
});
