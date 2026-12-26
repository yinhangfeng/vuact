// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { act, createElement } from 'vuact';
import { createRoot } from 'vuact-dom/client';

/**
 * `autoFocus` 的 react-dom 语义回归：
 * - 不落 DOM 属性（React 从来不会渲染 autofocus 属性，只调 el.focus()）
 * - true 时挂载后聚焦
 * - false 时既不加属性也不抢焦点
 * - 只有 button/input/select/textarea 会被聚焦（React 的 commitMount 白名单），
 *   带 tabIndex 的 div 之类拿到 autoFocus 也不会被聚焦
 */

async function mount(element: any) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(() => root.render(element));
  return { container, root };
}

describe('autoFocus', () => {
  it('autoFocus={false} 不写 autofocus 属性也不聚焦', async () => {
    const other = document.createElement('input');
    document.body.appendChild(other);
    other.focus();
    expect(document.activeElement).toBe(other);

    const { container, root } = await mount(
      createElement('div', null, [
        createElement('input', { key: 'a', autoFocus: false }),
        createElement('input', { key: 'b' }),
      ])
    );
    const inputs = container.querySelectorAll('input');
    expect(inputs).toHaveLength(2);
    for (const input of Array.from(inputs)) {
      expect(input.hasAttribute('autofocus')).toBe(false);
    }
    expect(document.activeElement).toBe(other);

    root.unmount();
    other.remove();
    container.remove();
  });

  it('autoFocus 为 true 时挂载后聚焦且不留属性', async () => {
    const { container, root } = await mount(
      createElement('div', null, [
        createElement('input', { key: 'a' }),
        createElement('input', { key: 'b', autoFocus: true }),
      ])
    );
    const [first, second] = Array.from(container.querySelectorAll('input'));
    expect(second.hasAttribute('autofocus')).toBe(false);
    expect(document.activeElement).toBe(second);
    expect(document.activeElement).not.toBe(first);

    root.unmount();
    container.remove();
  });

  it('多个 autoFocus 时最后挂载的那个生效', async () => {
    const { container, root } = await mount(
      createElement('div', null, [
        createElement('input', { key: 'a', autoFocus: true }),
        createElement('input', { key: 'b', autoFocus: true }),
      ])
    );
    const [first, second] = Array.from(container.querySelectorAll('input'));
    expect(document.activeElement).toBe(second);
    expect(document.activeElement).not.toBe(first);

    root.unmount();
    container.remove();
  });

  it('非白名单标签（带 tabIndex 的 div）即使 autoFocus 也不聚焦', async () => {
    const { container, root } = await mount(
      createElement('div', { autoFocus: true, tabIndex: 0 }, 'box')
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box.hasAttribute('autofocus')).toBe(false);
    expect(document.activeElement).not.toBe(box);

    root.unmount();
    container.remove();
  });

  it('更新阶段把 autoFocus 从 false 改成 true 不会重新聚焦（与 React 一致）', async () => {
    const { container, root } = await mount(
      createElement('input', { autoFocus: false })
    );
    const input = container.querySelector('input')!;
    expect(input).not.toBeNull();
    input.blur();
    expect(document.activeElement).not.toBe(input);

    await act(() => root.render(createElement('input', { autoFocus: true })));
    expect(document.activeElement).not.toBe(input);
    expect(input.hasAttribute('autofocus')).toBe(false);

    root.unmount();
    container.remove();
  });
});
