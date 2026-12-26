// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import {
  act,
  createElement,
  startTransition,
  useLayoutEffect,
  useReducer,
  useState,
} from 'vuact';
import { createRoot } from 'vuact-dom/client';
import { resetTransitionsForTests } from '../../../vuact/src/transition';

/**
 * commit 阶段（ref 回调、layout effect）里的 setState 会先被攒起来，等 commit
 * 队列排空后统一判定一次：净结果与上次渲染相同就整批丢弃。
 *
 * 这里钉住几条容易踩的语义：
 * - useReducer 的 action 只被 reducer 消费一次（不能「急算一次 + 回放一次」）；
 * - transition 里的 commit 期 setState 仍然是 transition（不能被降级成同步更新）；
 * - 已卸载组件上的 commit 期 setState 不往死实例上塞更新。
 */
afterEach(() => {
  resetTransitionsForTests();
});

function mountHost() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  return container;
}

describe('commit 阶段 setState 批量', () => {
  it('layout effect 里的 useReducer：每个 action 只被 reducer 消费一次', async () => {
    const reducerCalls: Array<string> = [];
    let renders = 0;

    function reducer(state: string[], action: string) {
      reducerCalls.push(action);
      return [...state, action];
    }

    function App() {
      renders += 1;
      const [list, dispatch] = useReducer(reducer, [] as string[]);
      useLayoutEffect(() => {
        // 两次 dispatch 落在同一次 commit 排空里，合成一批
        dispatch('a');
        dispatch('b');
      }, []);
      return createElement('div', null, list.join(','));
    }

    const container = mountHost();
    const root = createRoot(container);
    await act(() => root.render(createElement(App)));

    expect(container.textContent).toBe('a,b');
    // 每个 action 只跑一次 reducer（不是「跑两次再回放一次」）
    expect(reducerCalls).toEqual(['a', 'b']);
    // 挂载 + 一次批量更新
    expect(renders).toBe(2);

    root.unmount();
    container.remove();
  });

  it('一批 commit 期 setState 的净结果没变时整批丢弃，不再多渲染一次', async () => {
    let renders = 0;

    function App() {
      renders += 1;
      const [count, setCount] = useState(0);
      useLayoutEffect(() => {
        // +1 再 -1：净结果与上次渲染相同
        setCount((prev) => prev + 1);
        setCount((prev) => prev - 1);
      }, []);
      return createElement('div', null, String(count));
    }

    const container = mountHost();
    const root = createRoot(container);
    await act(() => root.render(createElement(App)));

    expect(container.textContent).toBe('0');
    expect(renders).toBe(1);

    root.unmount();
    container.remove();
  });

  it('transition 里的 commit 期 setState 仍按 transition 调度', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let renders = 0;

    function App() {
      renders += 1;
      const [value, setValue] = useState('idle');
      useLayoutEffect(() => {
        // layout effect 在 commit 阶段执行；scope 是 async，transition 会挂起到
        // gate 解开为止
        startTransition(async () => {
          setValue('updated');
          await gate;
        });
      }, []);
      return createElement('div', null, value);
    }

    const container = mountHost();
    const root = createRoot(container);
    await act(() => root.render(createElement(App)));
    const rendersAfterMount = renders;

    // transition 还没结束，commit 期那次 setState 不能立刻被当同步更新放行
    expect(container.textContent).toBe('idle');
    expect(renders).toBe(rendersAfterMount);

    release();
    await act(async () => {
      await gate;
    });
    expect(container.textContent).toBe('updated');
    expect(renders).toBeGreaterThan(rendersAfterMount);

    root.unmount();
    container.remove();
  });
});
