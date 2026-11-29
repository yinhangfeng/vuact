import { describe, expect, it, vi } from 'vitest';
import { createElement, nextTick } from 'vuact';
import { createRoot } from '../root';

describe('vuact-dom event and attribute compatibility', () => {
  it('patches React DOM attributes and marks Vuact-managed elements', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);

    root.render(
      createElement('label', {
        className: 'field',
        htmlFor: 'name',
        style: { height: 10 },
      })
    );
    await nextTick();

    const label = container.querySelector('label') as any;
    expect(label._$vuact).toBe(true);
    expect(label.className).toBe('field');
    expect(label.getAttribute('for')).toBe('name');
    expect(label.getAttribute('style')).toBe('height: 10px;');
  });

  it('routes input events through React onChange compatibility', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const onChange = vi.fn();

    root.render(createElement('input', { onChange }));
    await nextTick();

    const input = container.querySelector('input')!;
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toMatchObject({
      nativeEvent: expect.any(Event),
    });
  });

  it('stores function formAction on the DOM element without serializing it', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const formAction = vi.fn();

    root.render(createElement('button', { formAction }, 'Submit'));
    await nextTick();

    const button = container.querySelector('button') as any;
    expect(button._$formAction).toBe(formAction);
    expect(button.hasAttribute('formaction')).toBe(false);
  });
});
