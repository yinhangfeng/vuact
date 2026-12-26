// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { act, createElement } from 'vuact';
import { createRoot } from 'vuact-dom/client';

/**
 * 文本类控件的 React `onChange` 必须由 `input` 事件驱动，不能挂在原生
 * `change` 上：浏览器在「聚焦 → 改值 → 失焦」时会补发一次 change，React 的
 * onChange 从来不会因此触发；多触发一次会让 MUI Autocomplete 之类组件把已经
 * 关掉的下拉重新打开，同级选择器互相串台。
 *
 * 名单必须与 react-dom 的 `supportedInputTypes` 一致（见 event.ts 的
 * INPUT_CHANGE_EVENT_TYPES），下面按矩阵逐项钉住。
 */

function mount(element: any) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  if (element) {
    root.render(element);
  }
  return { container, root };
}

function fire(target: HTMLElement, type: string) {
  return act(() => {
    target.dispatchEvent(new Event(type, { bubbles: true }));
  });
}

/** 每个 type 用一个合法值，避免 jsdom 的 value sanitization 把值吃掉 */
const TEXT_LIKE_CASES: Array<[string, string]> = [
  ['text', 'ab'],
  ['search', 'ab'],
  ['email', 'a@b.co'],
  ['url', 'https://example.com'],
  ['tel', '123456'],
  ['password', 'secret'],
  ['number', '42'],
  ['range', '50'],
  ['date', '2026-12-26'],
  ['time', '10:30'],
  ['month', '2026-12'],
  ['week', '2026-W52'],
  ['datetime-local', '2026-12-26T10:30'],
  ['color', '#00ff00'],
];

describe('onChange 事件来源', () => {
  it('文本输入：input 触发 onChange，失焦补发的 change 不重复触发', async () => {
    const calls: string[] = [];
    function App() {
      return createElement('input', {
        onChange: (e: any) => {
          calls.push(`change:${e.target.value}`);
        },
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));

    const input = container.querySelector('input')!;
    input.value = 'ab';
    await fire(input, 'input');
    expect(calls).toEqual(['change:ab']);

    // 浏览器在值变过后失焦会补发 change，React 不会因此再触发 onChange
    await fire(input, 'change');
    expect(calls).toEqual(['change:ab']);

    root.unmount();
    container.remove();
  });

  it('textarea 同样由 input 驱动', async () => {
    const calls: string[] = [];
    function App() {
      return createElement('textarea', {
        onChange: (e: any) => {
          calls.push(`change:${e.target.value}`);
        },
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));
    const area = container.querySelector('textarea')!;
    area.value = 'x';
    await fire(area, 'input');
    await fire(area, 'change');
    expect(calls).toEqual(['change:x']);
    root.unmount();
    container.remove();
  });

  it.each(TEXT_LIKE_CASES)(
    'input[type=%s] 的 onChange 由 input 驱动',
    async (type, value) => {
      const calls: string[] = [];
      function App() {
        return createElement('input', {
          type,
          onChange: (e: any) => {
            calls.push(e.type);
          },
        });
      }
      const { container, root } = mount(null);
      await act(() => root.render(createElement(App)));
      const input = container.querySelector('input')!;
      input.value = value;
      await fire(input, 'input');
      expect(calls).toHaveLength(1);
      // 事件源是 input，但报给 handler 的 type 与 React 一致是 change
      expect(calls[0]).toBe('change');

      // 提交时的原生 change 不再额外触发
      await fire(input, 'change');
      expect(calls).toHaveLength(1);

      root.unmount();
      container.remove();
    }
  );

  it.each([['checkbox'], ['radio'], ['file']])(
    'input[type=%s] 仍走原生 change',
    async (type) => {
      const calls: string[] = [];
      function App() {
        return createElement('input', {
          type,
          onChange: () => {
            calls.push('change');
          },
        });
      }
      const { container, root } = mount(null);
      await act(() => root.render(createElement(App)));
      const input = container.querySelector('input')!;
      await fire(input, 'input');
      expect(calls).toEqual([]);
      await fire(input, 'change');
      expect(calls).toEqual(['change']);
      root.unmount();
      container.remove();
    }
  );

  it('select 一次选择只触发一次 onChange', async () => {
    const calls: string[] = [];
    function App() {
      return createElement(
        'select',
        {
          onChange: (e: any) => {
            calls.push(`${e.type}:${e.target.value}`);
          },
        },
        [
          createElement('option', { key: 'a', value: 'a' }, 'a'),
          createElement('option', { key: 'b', value: 'b' }, 'b'),
        ]
      );
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));
    const select = container.querySelector('select')!;
    select.value = 'b';
    // 真实浏览器 select 会先发 input 再发 change
    await fire(select, 'input');
    await fire(select, 'change');
    expect(calls).toEqual(['change:b']);
    root.unmount();
    container.remove();
  });

  it('onChange 与 onInput 同时传时两个 handler 都会跑到', async () => {
    const calls: string[] = [];
    function App() {
      return createElement('input', {
        onChange: (e: any) => calls.push(`change:${e.target.value}`),
        onInput: (e: any) => calls.push(`input:${e.target.value}`),
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));
    const input = container.querySelector('input')!;
    input.value = 'v';
    await fire(input, 'input');
    expect(calls.sort()).toEqual(['change:v', 'input:v']);
    root.unmount();
    container.remove();
  });

  it('onChangeCapture 同样由 input 驱动', async () => {
    const calls: string[] = [];
    function App() {
      return createElement('div', {
        onChangeCapture: () => calls.push('capture'),
        children: createElement('input', null),
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));
    const input = container.querySelector('input')!;
    await fire(input, 'input');
    expect(calls).toEqual(['capture']);
    root.unmount();
    container.remove();
  });

  it('事件对象：type 为 change，nativeEvent.type 为 input', async () => {
    let seen: any;
    function App() {
      return createElement('input', {
        onChange: (e: any) => {
          seen = {
            type: e.type,
            native: e.nativeEvent.type,
            value: e.target.value,
            persist: typeof e.persist,
          };
        },
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App)));
    const input = container.querySelector('input')!;
    input.value = 'hello';
    await fire(input, 'input');
    expect(seen).toEqual({
      type: 'change',
      native: 'input',
      value: 'hello',
      persist: 'function',
    });
    root.unmount();
    container.remove();
  });

  it('input 的 type 在更新期变化后，onChange 跟着换原生事件且不重复触发', async () => {
    const calls: string[] = [];
    function App({ type }: { type: string }) {
      return createElement('input', {
        type,
        onChange: (e: any) => calls.push(`${type}:${e.type}`),
      });
    }
    const { container, root } = mount(null);
    await act(() => root.render(createElement(App, { type: 'text' })));
    const input = container.querySelector('input')!;

    input.value = 'x';
    await fire(input, 'input');
    expect(calls).toEqual(['text:change']);

    // text → checkbox：监听要搬到原生 change 上，input 不再触发
    await act(() => root.render(createElement(App, { type: 'checkbox' })));
    expect(input.type).toBe('checkbox');
    calls.length = 0;
    await fire(input, 'input');
    expect(calls).toEqual([]);
    await fire(input, 'change');
    expect(calls).toEqual(['checkbox:change']);

    // checkbox → text：搬回来，change 不再触发，且没有残留的重复监听
    await act(() => root.render(createElement(App, { type: 'text' })));
    calls.length = 0;
    await fire(input, 'change');
    expect(calls).toEqual([]);
    await fire(input, 'input');
    expect(calls).toEqual(['text:change']);

    root.unmount();
    container.remove();
  });
});
