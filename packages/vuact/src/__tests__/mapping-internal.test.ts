import { describe, expect, it, vi } from 'vitest';
import { rendererOptions } from 'vue';
import { setupRenderer } from '../renderer';
import { domComponentsRegistry } from '../dom-components';
import {
  createEventProxy,
  createSyntheticEvent,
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

  it('removes React style entries with nullish values', () => {
    expect(
      reactStyleToVueStyle({
        backgroundColor: null,
        display: undefined,
      })
    ).toBeNull();
    expect(
      reactStyleToVueStyle({
        color: null,
        height: 12,
      })
    ).toEqual({ height: '12px' });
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
    expect(normalizeEventPropKey('onDoubleClick')).toBe('onDblclick');
    expect(normalizeEventPropKey('onDoubleClickCapture')).toBe(
      'onDblclickCapture'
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

  it('keeps native event APIs usable when an input library clones the synthetic event', () => {
    const input = document.createElement('input');
    const nativeEvent = new Event('change', {
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(nativeEvent);

    const syntheticEvent = createSyntheticEvent(nativeEvent);
    expect(createSyntheticEvent(syntheticEvent)).toBe(syntheticEvent);

    const clonedTarget = input.cloneNode(true);
    const clonedEvent = Object.create(syntheticEvent, {
      target: { value: clonedTarget },
      currentTarget: { value: clonedTarget },
    });

    expect(clonedEvent.constructor).toBe(Event);
    expect(clonedEvent.type).toBe('change');
    expect(clonedEvent.nativeEvent).toBe(nativeEvent);
    expect(clonedEvent.target).toBe(clonedTarget);
    expect(clonedEvent.isPropagationStopped()).toBe(false);

    clonedEvent.preventDefault();

    expect(clonedEvent.isDefaultPrevented()).toBe(true);
  });

  it('keeps attribute aliases and DOM component registry stable', () => {
    const custom = {};

    domComponentsRegistry['x-test'] = custom;

    expect(getAttributeAlias('htmlFor')).toBe('for');
    expect(getAttributeAlias('strokeWidth')).toBe('stroke-width');
    expect(getAttributeAlias('xlinkHref')).toBe('xlink:href');
    expect(getAttributeAlias('data-id')).toBe('data-id');
    expect(domComponentsRegistry['x-test']).toBe(custom);

    delete domComponentsRegistry['x-test'];
  });

  it('sets React xlink aliases with the SVG namespace', () => {
    setupRenderer();
    const image = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'image'
    );

    Object.defineProperty(image, '_$vuact', { value: true });
    rendererOptions.patchProp(
      image,
      'xlinkHref',
      null,
      'about:blank',
      'svg',
      null
    );

    expect(image.getAttributeNS('http://www.w3.org/1999/xlink', 'href')).toBe(
      'about:blank'
    );
  });
});
