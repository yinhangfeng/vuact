import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'vuact';
import { hydrateRoot } from '../root';
import {
  isHydrationDiagnosticsEnabled,
  captureHydrationSnapshot,
  captureVNodeHydrationArtifacts,
  captureVNodeHydrationSnapshots,
  reportHydrationMismatches,
  type SuppressedHostArtifact,
} from '../hydration-diagnostics';

describe('review fixes: hydration diagnostics', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('M-D1: vnode style serialization appends px for sized props and keeps unitless/custom props unitless', () => {
    const vnode = {
      type: 'div',
      props: {
        style: {
          width: 100,
          height: 0,
          opacity: 0.5,
          lineHeight: 2,
          fontWeight: 400,
          '--gap': 4,
        },
      },
      children: [],
    };

    const [snapshot] = captureVNodeHydrationSnapshots(vnode);
    expect(snapshot.kind).toBe('element');
    const style = (snapshot as { attrs: Record<string, string> }).attrs.style;

    // Sized numeric props get a px suffix, matching the server normalizer.
    expect(style).toContain('width: 100px');
    // Zero is preserved without a px suffix.
    expect(style).toContain('height: 0');
    // Unitless props are not suffixed with px.
    expect(style).toContain('opacity: 0.5');
    expect(style).toContain('line-height: 2');
    expect(style).toContain('font-weight: 400');
    expect(style).not.toContain('line-height: 2px');
    expect(style).not.toContain('font-weight: 400px');
    // CSS custom properties keep their raw value.
    expect(style).toContain('--gap: 4');
  });

  it('M-D2: reportHydrationMismatches short-circuits in production and logs nothing', () => {
    const container = document.createElement('div');
    container.innerHTML = '<div>server</div>';
    document.body.appendChild(container);
    const serverSnapshot = captureHydrationSnapshot(container);

    const originalDev = (globalThis as any).__DEV__;
    (globalThis as any).__DEV__ = false;
    try {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const result = reportHydrationMismatches(
        serverSnapshot,
        container,
        undefined,
        undefined,
        false,
        undefined
      );
      expect(result).toBe(false);
      expect(spy).not.toHaveBeenCalled();
    } finally {
      (globalThis as any).__DEV__ = originalDev;
      container.remove();
    }
  });

  it('M-D7: Teleport branch passes suppressedHosts through to its children', () => {
    const child = {
      type: 'div',
      props: {},
      __vuactReactProps: { suppressHydrationWarning: true },
      children: [],
    };
    const teleport = {
      type: Symbol('Teleport'),
      children: [child],
    };

    const suppressed: SuppressedHostArtifact[] = [];
    const artifacts = captureVNodeHydrationArtifacts(teleport, suppressed);

    expect(suppressed).toHaveLength(1);
    expect(suppressed[0].snapshot.tag).toBe('div');
    expect(suppressed[0].snapshot.suppressHydrationWarning).toBe(true);
    expect(artifacts.snapshots).toHaveLength(1);
  });
});

describe('B1: hydration diagnostics default to development only', () => {
  // The runtime reads `globalThis.process.env` (browsers have no `process`), so
  // the tests must mutate that object rather than the module-scoped shim.
  const env = ((globalThis as any).process as any).env as Record<
    string,
    string | undefined
  >;
  const saved = {
    NODE_ENV: env.NODE_ENV,
    on: env.VUACT_HYDRATION_DIAGNOSTICS,
    off: env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS,
  };

  function restoreEnv() {
    if (saved.NODE_ENV === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = saved.NODE_ENV;
    if (saved.on === undefined) delete env.VUACT_HYDRATION_DIAGNOSTICS;
    else env.VUACT_HYDRATION_DIAGNOSTICS = saved.on;
    if (saved.off === undefined) delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
    else env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS = saved.off;
  }

  afterEach(() => {
    restoreEnv();
    vi.restoreAllMocks();
  });

  it('defaults to off in production', () => {
    env.NODE_ENV = 'production';
    delete env.VUACT_HYDRATION_DIAGNOSTICS;
    delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
    expect(isHydrationDiagnosticsEnabled()).toBe(false);
  });

  it('defaults to on in development', () => {
    env.NODE_ENV = 'development';
    delete env.VUACT_HYDRATION_DIAGNOSTICS;
    delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
    expect(isHydrationDiagnosticsEnabled()).toBe(true);
  });

  it('explicit VUACT_HYDRATION_DIAGNOSTICS=1 forces diagnostics on in production', () => {
    env.NODE_ENV = 'production';
    delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;
    env.VUACT_HYDRATION_DIAGNOSTICS = '1';
    expect(isHydrationDiagnosticsEnabled()).toBe(true);
  });

  it('VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1 wins over the opt-in', () => {
    env.NODE_ENV = 'production';
    env.VUACT_HYDRATION_DIAGNOSTICS = '1';
    env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS = '1';
    expect(isHydrationDiagnosticsEnabled()).toBe(false);
  });

  async function hydrateSample() {
    const container = document.createElement('div');
    container.innerHTML = '<div class="server"><span>hello</span></div>';
    document.body.appendChild(container);
    const root = hydrateRoot(
      container,
      createElement(
        'div',
        { className: 'server' },
        createElement('span', null, 'hello')
      )
    );
    await act(() => {
      root.render(
        createElement(
          'div',
          { className: 'server' },
          createElement('span', null, 'hello')
        )
      );
    });
    return { container, root };
  }

  it('skips the per-element _$vuact marking pass when diagnostics are off', async () => {
    env.NODE_ENV = 'production';
    delete env.VUACT_HYDRATION_DIAGNOSTICS;
    delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;

    const { container, root } = await hydrateSample();
    try {
      const elements = [
        container,
        ...Array.from(container.querySelectorAll('*')),
      ];
      for (const element of elements) {
        expect(Object.prototype.hasOwnProperty.call(element, '_$vuact')).toBe(
          false
        );
      }
    } finally {
      root.unmount();
      container.remove();
    }
  });

  it('marks hydrated elements when diagnostics are on', async () => {
    env.NODE_ENV = 'production';
    env.VUACT_HYDRATION_DIAGNOSTICS = '1';
    delete env.VUACT_DISABLE_HYDRATION_DIAGNOSTICS;

    const { container, root } = await hydrateSample();
    try {
      const elements = [
        container,
        ...Array.from(container.querySelectorAll('*')),
      ];
      for (const element of elements) {
        expect(Object.prototype.hasOwnProperty.call(element, '_$vuact')).toBe(
          true
        );
      }
    } finally {
      root.unmount();
      container.remove();
    }
  });
});
