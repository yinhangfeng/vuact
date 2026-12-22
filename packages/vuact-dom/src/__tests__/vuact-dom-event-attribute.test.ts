import { describe, expect, it, vi } from 'vitest';
import { createElement, nextTick, useState } from 'vuact';
import { createRoot } from '../root';
import { normalizeFormAction } from '../components/form/form';
import { useFormStatus } from '../components/form/use-form-status';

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

  it('routes React onDoubleClick through the native dblclick event', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const onClick = vi.fn();
    const onDoubleClick = vi.fn();

    root.render(createElement('button', { onClick, onDoubleClick }, 'Reset'));
    await nextTick();

    const button = container.querySelector('button')!;
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    button.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDoubleClick).toHaveBeenCalledTimes(1);
    expect(onDoubleClick.mock.calls[0][0]).toMatchObject({
      type: 'dblclick',
      nativeEvent: expect.any(MouseEvent),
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

  it('normalizes unsupported formAction values to null', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);

    root.render(createElement('button', { formAction: Symbol('action') }));
    await nextTick();

    const button = container.querySelector('button') as any;
    expect(button._$formAction).toBeNull();
    expect(button.hasAttribute('formaction')).toBe(false);
  });

  it('normalizes boolean formAction values to null and preserves objects for trusted types', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const action = { toString: () => 'stringified action' };

    root.render(createElement('button', { formAction: true }));
    await nextTick();
    const button = container.querySelector('button') as any;
    expect(button._$formAction).toBeNull();

    root.render(createElement('button', { formAction: action }));
    await nextTick();
    expect(button._$formAction).toBe(action);
  });

  it('normalizes form action values before exposing form status', () => {
    const action = vi.fn();

    expect(normalizeFormAction(Symbol('action'))).toBeNull();
    expect(normalizeFormAction(true)).toBeNull();
    expect(normalizeFormAction(action)).toBe(action);
    const objectAction = { toString: () => 'stringified action' };
    expect(normalizeFormAction(objectAction)).toBe(objectAction);
  });

  it('commits pending form status before invoking a synchronous action', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    const renders: string[] = [];

    function Status({ value }: { value: string }) {
      const text = `${useFormStatus().pending ? 'pending' : 'idle'}:${value}`;
      renders.push(text);
      return text;
    }

    function App() {
      const [value, setValue] = useState('initial');
      return createElement(
        'form',
        {
          action: () => {
            setValue('updated');
          },
        },
        createElement(Status, { value })
      );
    }

    root.render(createElement(App));
    await nextTick();
    expect(renders).toEqual(['idle:initial']);
    renders.length = 0;

    container.querySelector('form')!.dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true,
      })
    );
    await nextTick();

    expect(renders).toEqual(['pending:initial', 'idle:updated']);
  });
});
