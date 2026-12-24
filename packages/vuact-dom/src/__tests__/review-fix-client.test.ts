import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, createElement, nextTick, useState } from 'vuact';
import { createRoot, hydrateRoot } from '../root';
import { installRootErrorHandler } from '../render';
import { createDOMFragmentInstance } from '../fragment-instance';
import { useFormStatus } from '../components/form/use-form-status';

describe('review-fix: root app context reuse (M-C6)', () => {
  it('reuses one shared app context across roots', () => {
    const c1 = document.createElement('div');
    const c2 = document.createElement('div');
    const root1 = createRoot(c1);
    const root2 = createRoot(c2);
    const appContext1 = (root1 as any).__vuactRootVNode.appContext;
    const appContext2 = (root2 as any).__vuactRootVNode.appContext;
    expect(appContext1).toBe(appContext2);
    root1.unmount();
    root2.unmount();
  });
});

describe('review-fix: document root unmount (M-C3 / H5)', () => {
  it('preserves the document element and clears stale content on unmount', async () => {
    const doc = document.implementation.createHTMLDocument('');
    doc.open();
    doc.write(
      '<html><head><meta charset="utf-8"></head><body><div>stale</div></body></html>'
    );
    doc.close();

    const root = createRoot(doc as any, {});
    await act(() => {
      root.render(
        createElement(
          'html',
          null,
          createElement('head'),
          createElement('body', null, 'ok')
        )
      );
    });

    const documentElement = doc.documentElement;
    expect(documentElement).toBeTruthy();

    root.unmount();

    // The document element is retained (only detached when this root owned it),
    // and singleton head/body elements stay in place per React DOM semantics.
    expect(doc.documentElement).toBe(documentElement);
    expect(doc.documentElement.querySelector('body')).toBeTruthy();
    expect(doc.body.textContent).toBe('');
    // The detached render container reference is released.
    expect((doc as any).__vuactDocumentRenderContainer).toBeUndefined();
  });
});

describe('review-fix: fragment dispatchEvent with Document parent (M-C7)', () => {
  const host = {
    getSubTree: () => [],
    getVInstance: () => ({ parent: null }),
  };

  it('fires the listener without inserting a temp node into the Document', () => {
    const inst: any = createDOMFragmentInstance(host as any);
    // The fragment's host parent is the Document itself.
    inst._getParentNode = () => document;
    let fired = 0;
    inst.addEventListener('click', () => {
      fired++;
    });

    expect(() => {
      inst.dispatchEvent(new Event('click', { bubbles: true }));
    }).not.toThrow();
    expect(fired).toBe(1);
  });
});

describe('review-fix: fragment listener de-duplication (M-C10)', () => {
  const host = {
    getSubTree: () => [],
    getVInstance: () => ({ parent: null }),
  };

  function newInstance(): any {
    return createDOMFragmentInstance(host as any);
  }

  it('deduplicates identical listeners', () => {
    const inst = newInstance();
    const handler = () => {};
    inst.addEventListener('click', handler, { passive: true });
    inst.addEventListener('click', handler, { passive: true });
    expect(inst._eventListeners).toHaveLength(1);
  });

  it('treats listeners differing only in passive option as the same listener', () => {
    // DOM spec: listener identity is (type, callback, capture).
    const inst = newInstance();
    const handler = () => {};
    inst.addEventListener('click', handler, { passive: true });
    inst.addEventListener('click', handler, { passive: false });
    expect(inst._eventListeners).toHaveLength(1);
  });

  it('treats listeners differing only in once option as the same listener', () => {
    const inst = newInstance();
    const handler = () => {};
    inst.addEventListener('click', handler, { once: true });
    inst.addEventListener('click', handler, { once: false });
    expect(inst._eventListeners).toHaveLength(1);
  });

  it('treats listeners with different signals as the same listener identity', () => {
    const inst = newInstance();
    const handler = () => {};
    const signal1 = new AbortController().signal;
    const signal2 = new AbortController().signal;
    inst.addEventListener('click', handler, { signal: signal1 });
    inst.addEventListener('click', handler, { signal: signal2 });
    expect(inst._eventListeners).toHaveLength(1);
  });
});

describe('review-fix: root error handler wiring (M-C8)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stamps root options on the root vnode and installs the handler', async () => {
    const onUncaughtError = vi.fn();
    const container = document.createElement('div');
    const root = createRoot(container, { onUncaughtError });
    await act(() => {
      root.render(createElement('p', null, 'x'));
    });

    const rootVNode = (root as any).__vuactRootVNode;
    expect(rootVNode.__vuactRootOptions).toBeDefined();
    expect(rootVNode.__vuactRootOptions.onUncaughtError).toBe(onUncaughtError);
    expect(rootVNode.appContext.config.__vuactErrorHandlerInstalled).toBe(true);
    root.unmount();
  });

  it('resolves per-root options and invokes onUncaughtError without leaking across roots', () => {
    const calls: string[] = [];
    const firstHandler = () => calls.push('first');
    const secondHandler = () => calls.push('second');
    const firstOptions = { onUncaughtError: firstHandler };
    const secondOptions = { onUncaughtError: secondHandler };

    const appContext: any = { config: {} };
    installRootErrorHandler(appContext, firstOptions);
    // A second root shares the app context; the handler must resolve the
    // current root's own stamped options rather than a previous root's.
    installRootErrorHandler(appContext, secondOptions);

    const exposedInstance: any = {
      root: { vnode: { __vuactRootOptions: secondOptions } },
    };
    const error = new Error('escaped');
    appContext.config.errorHandler(error, exposedInstance, 'render');

    expect(calls).toEqual(['second']);
  });
});

describe('review-fix: form status subscription (M-C1)', () => {
  it('re-renders consumers from pending back to idle', async () => {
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

    container
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await nextTick();

    expect(renders).toEqual(['pending:initial', 'idle:updated']);
    root.unmount();
  });
});

describe('review-fix: production hydration diagnostics gate (M-D2)', () => {
  it('can disable hydration diagnostics explicitly via env opt-out', async () => {
    const prev = (globalThis as any).process?.env
      ?.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
    if ((globalThis as any).process?.env) {
      (globalThis as any).process.env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS = '1';
    }
    try {
      const container = document.createElement('div');
      container.innerHTML = '<div>server markup</div>';
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const root = hydrateRoot(container, createElement('div', null, 'client'));
      await act(() => {
        root.render(createElement('div', null, 'client'));
      });

      // 显式关闭后：**结构化**诊断报告不再产出（这是性能 opt-out 的本意，
      // 抓快照/打标记/全树 diff 三件重活都跳过），但 Vue 自己的泛化告警必须
      // 保留 —— 否则生产构建/显式关闭场景下水合失败会完全静默。
      // 见 render.ts 的 console.error 拦截分支与 docs/hydration-diagnostics.md。
      const calls = errorSpy.mock.calls.map((args) => String(args[0]));
      expect(calls).toEqual(['Hydration completed but contains mismatches.']);
      // 关键：没有任何结构化报告前缀（那是 diagnostics 开启时才有的输出）。
      expect(calls.some((line) => /hydration mismatch/i.test(line))).toBe(
        false
      );
      root.unmount();
    } finally {
      if ((globalThis as any).process?.env) {
        if (prev === undefined) {
          delete (globalThis as any).process.env
            .VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
        } else {
          (globalThis as any).process.env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS =
            prev;
        }
      }
    }
  });
});
