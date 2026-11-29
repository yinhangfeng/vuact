import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createVNode,
  defineComponent,
  Fragment,
  h,
  isVNode,
  render,
} from 'vue';
import {
  Component,
  createElement,
  forwardRef,
  isValidElement,
  lazy,
  memo,
  r2v,
  useMemo,
} from 'vuact';
import {
  applyVueInteropSlots,
  toReactComponent,
  toReactNode,
  toVueNode,
  transformByPaths,
  wrapVueCallback,
} from '../vue-interop';

describe('Vue interop nodes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes object-shaped upstream forwardRef components in r2v', () => {
    const UpstreamForwardRef = {
      $$typeof: Symbol.for('react.forward_ref'),
      render: (props: { label: string }) =>
        createElement('strong', null, props.label),
    };
    const Wrapped = r2v(UpstreamForwardRef as any);
    const container = document.createElement('div');

    expect(() =>
      render(createVNode(Wrapped, { label: 'upstream' }), container)
    ).not.toThrow();
    expect(container.textContent).toBe('upstream');
  });

  it('caches object-shaped upstream forwardRef wrappers', () => {
    const UpstreamForwardRef = {
      $$typeof: Symbol.for('react.forward_ref'),
      render: () => null,
    };

    expect(r2v(UpstreamForwardRef as any)).toBe(r2v(UpstreamForwardRef as any));
  });

  it('preserves the original object-shaped forwardRef on the Vue wrapper', () => {
    const UpstreamForwardRef = {
      $$typeof: Symbol.for('react.forward_ref'),
      render: () => null,
    };

    const Wrapped = r2v(UpstreamForwardRef as any) as any;

    expect(Wrapped._$origin_react_component).toBe(UpstreamForwardRef);
  });

  it('preserves object-shaped forwardRef hook state across parent updates', () => {
    const memoValues: object[] = [];
    const UpstreamForwardRef = {
      $$typeof: Symbol.for('react.forward_ref'),
      render: (props: { label: string }) => {
        memoValues.push(useMemo(() => ({}), []));
        return createElement('span', null, props.label);
      },
    };
    const Parent = (props: { label: string }) =>
      createElement(UpstreamForwardRef as any, props);
    const WrappedParent = r2v(Parent);
    const container = document.createElement('div');

    render(createVNode(WrappedParent, { label: 'before' }), container);
    render(createVNode(WrappedParent, { label: 'after' }), container);

    expect(container.textContent).toBe('after');
    expect(memoValues).toHaveLength(2);
    expect(memoValues[1]).toBe(memoValues[0]);
  });

  it('does not normalize non-forwardRef exotic objects with render methods', () => {
    const ExoticComponent = {
      $$typeof: Symbol.for('react.memo'),
      render: () => null,
      type: () => null,
    };

    const Wrapped = r2v(ExoticComponent as any) as any;

    expect(Wrapped._$origin_react_component).toBe(ExoticComponent);
  });

  it('converts declared Vue components while preserving identifiable React components', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const VueRow = defineComponent(() => () => h('tr'));
    const VueFunctional = () => h('td');
    const VueOptions = defineComponent({
      render() {
        return h('tbody');
      },
    });
    const VueOptionsObject = {
      render() {
        return h('thead');
      },
    };
    const inheritedRenderPrototype = {
      render() {
        return h('tfoot');
      },
    };
    const inheritedRenderObject = Object.create(inheritedRenderPrototype);
    class ReactRow extends Component {
      render() {
        return null;
      }
    }
    const MemoRow = memo(() => null);
    const ForwardRow = forwardRef((_props, _ref) => null);
    const LazyRow = lazy(() =>
      Promise.resolve({
        default: (() => null) as any,
      })
    );
    const WrappedReactRow = r2v(ReactRow);

    expect((toReactComponent(VueRow) as any)._$origin_vue_component).toBe(
      VueRow
    );
    expect(
      (toReactComponent(VueFunctional) as any)._$origin_vue_component
    ).toBe(VueFunctional);
    expect((toReactComponent(VueOptions) as any)._$origin_vue_component).toBe(
      VueOptions
    );
    expect(
      (toReactComponent(VueOptionsObject) as any)._$origin_vue_component
    ).toBe(VueOptionsObject);
    expect(toReactComponent(inheritedRenderObject)).toBe(inheritedRenderObject);
    expect(warnSpy).toHaveBeenCalledTimes(__DEV__ ? 1 : 0);
    expect(toReactComponent(ReactRow)).toBe(ReactRow);
    expect(toReactComponent(WrappedReactRow)).toBe(ReactRow);
    expect(toReactComponent(MemoRow)).toBe(MemoRow);
    expect(toReactComponent(ForwardRow)).toBe(ForwardRow);
    expect(toReactComponent(LazyRow)).toBe(LazyRow);
    expect(toReactComponent(VueRow)).toBe(toReactComponent(VueRow));
  });

  it('returns invalid non-component values unchanged', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const plain = { foo: 1 };

    expect(toReactComponent(plain)).toBe(plain);
    expect(toReactComponent(1)).toBe(1);
    expect(toReactComponent('text')).toBe('text');
    expect(toReactComponent(null)).toBe(null);
    expect(toReactComponent(undefined)).toBe(undefined);

    expect(warnSpy).toHaveBeenCalledTimes(__DEV__ ? 3 : 0);
  });

  it('warns for invalid non-null component-path values in dev mode', () => {
    if (!__DEV__) {
      return;
    }

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const invalid = { foo: 1 };

    expect(toReactComponent(invalid)).toBe(invalid);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      '[vuact] component path expected a Vue component but received:',
      invalid
    );
  });

  it('converts only explicitly declared component fields', () => {
    const VueCell = defineComponent(() => () => h('td', 'vue'));
    const ReactCell = memo(() => null);
    const config = {
      cell: VueCell,
      stable: ReactCell,
      nested: {
        child: () => h('div', 'functional'),
      },
    };

    const result = transformByPaths(config, [
      { path: ['cell'], component: 'vue-component' },
      { path: ['nested', 'child'], component: 'vue-component' },
    ]);

    expect(result).not.toBe(config);
    expect((result.cell as any)._$origin_vue_component).toBe(VueCell);
    expect(result.stable).toBe(ReactCell);
    expect(result.nested).not.toBe(config.nested);
    expect((result.nested.child as any)._$origin_vue_component).toBe(
      config.nested.child
    );
  });

  it('converts Vue VNodes and arrays while preserving primitives', () => {
    const vnode = h('strong', { class: 'name' }, 'Ada');
    const result = toReactNode([vnode, 'text', 1, null]) as any[];

    expect(isValidElement(result[0])).toBe(true);
    expect(result[0].type).toBe('strong');
    expect(result[0].props.className).toBe('name');
    expect(result.slice(1)).toEqual(['text', 1, null]);
  });

  it('preserves React elements and restores Vue VNodes', () => {
    const element = createElement('em', { className: 'legacy' }, 'old');
    expect(toReactNode(element)).toBe(element);
    expect(isVNode(toVueNode(element))).toBe(true);
  });

  it('round-trips Vue fragments without changing child order', () => {
    const fragment = h(Fragment, null, [h('i', 'A'), false, h('b', 'B')]);
    const restored = toVueNode(toReactNode(fragment)) as any;
    expect(isVNode(restored)).toBe(true);
    expect(restored.type).toBe(Fragment);
  });

  it('converts declared arguments and Vue VNode returns', () => {
    const origin = createElement('span', null, 'origin');
    const receiver = { prefix: 'value:' };
    const callback = function (
      this: typeof receiver,
      value: string,
      node: any
    ) {
      expect(isVNode(node)).toBe(true);
      return h('a', null, this.prefix + value);
    };
    const rule = { args: { 1: 'react-node' }, returns: 'vue-node' } as const;
    const wrapped = wrapVueCallback(callback, rule);
    const result = wrapped.call(receiver, 'A', origin) as any;

    expect(isValidElement(result)).toBe(true);
    expect(result.props.children).toBe('value:A');
    expect(wrapVueCallback(callback, rule)).toBe(wrapped);
  });

  it('converts nested originNode without cloning unrelated fields', () => {
    const originNode = createElement('button', null, 'origin');
    const info = { originNode, stable: { id: 1 } };
    const wrapped = wrapVueCallback(
      (_date: string, value: typeof info) => {
        expect(isVNode(value.originNode)).toBe(true);
        expect(value.stable).toBe(info.stable);
        return value.originNode;
      },
      { args: { '1.originNode': 'react-node' }, returns: 'vue-node' }
    );

    expect(wrapped('today', info)).toBe(originNode);
    expect(info.originNode).toBe(originNode);
  });

  it('transforms recursive columns with structural sharing', () => {
    const stable = { sorter: (a: any, b: any) => a.id - b.id };
    const childRender = (value: string) => h('b', value);
    const columns = [
      { title: 'Group', stable, children: [{ render: childRender }] },
      { dataIndex: 'age' },
    ];
    const rules = [
      { path: ['*', 'render'], callback: { returns: 'vue-node' } },
      { path: ['*', 'children'], recurse: true },
    ] as const;

    const result = transformByPaths(columns, rules);

    expect(result).not.toBe(columns);
    expect(result[0]!.stable).toBe(stable);
    expect(result[1]).toBe(columns[1]);
    expect(result[0]!.children![0]!.render).not.toBe(childRender);
    expect(isValidElement(result[0]!.children![0]!.render('Ada'))).toBe(true);
    expect(columns[0]!.children![0]!.render).toBe(childRender);
  });

  it('converts only declared callback return fields', () => {
    const render = wrapVueCallback(
      () => ({ children: h('mark', 'A'), props: { colSpan: 2 } }),
      { returnNested: [{ path: ['children'], value: 'vue-node' }] }
    );

    const result = render();

    expect(isValidElement(result.children)).toBe(true);
    expect(result.props).toEqual({ colSpan: 2 });
  });

  it('skips returnNested when callback returns a Vue VNode', () => {
    const vnode = h('mark', 'A');
    const render = wrapVueCallback(() => vnode, {
      returnNested: [{ path: ['children'], value: 'vue-node' }],
    });

    expect(render()).toBe(vnode);
  });

  it('skips returnNested when callback returns a direct React element', () => {
    const element = createElement('mark', { className: 'direct' }, 'A');
    const render = wrapVueCallback(() => element, {
      returnNested: [{ path: ['props', 'children'], value: 'vue-node' }],
    });

    const result = render();

    expect(result).toBe(element);
    expect(isValidElement(result)).toBe(true);
    expect(result.props.className).toBe('direct');
    expect((result as any).props.children).toBe('A');
  });

  it('does not match inherited Object prototype fields on explicit object paths', () => {
    const column = { title: 'plain-object' };

    const result = transformByPaths(column, [
      { path: ['constructor'], callback: { returns: 'vue-node' } },
    ]);

    expect(result).toBe(column);
    expect(Object.hasOwn(result, 'constructor')).toBe(false);
  });

  it('applies object wildcard copy-on-write only to changed own fields', () => {
    const cell = { render: (value: string) => h('strong', value) };
    const stable = { tag: 'stable' };
    const config = { cell, stable, count: 1 };

    const result = transformByPaths(config, [
      { path: ['*', 'render'], callback: { returns: 'vue-node' } },
    ]);

    expect(result).not.toBe(config);
    expect(result.cell).not.toBe(cell);
    expect(result.cell.render).not.toBe(cell.render);
    expect(isValidElement(result.cell.render('Ada'))).toBe(true);
    expect(result.stable).toBe(stable);
    expect(result.count).toBe(1);
  });

  it('recurse only follows the declared child field', () => {
    const nestedRender = (value: string) => h('b', value);
    const config = {
      children: [{ render: nestedRender }],
      extras: [{ render: nestedRender }],
    };

    const result = transformByPaths(config, [
      { path: ['*', 'render'], callback: { returns: 'vue-node' } },
      { path: ['children'], recurse: true },
    ]);

    expect(result).not.toBe(config);
    expect(result.children).not.toBe(config.children);
    expect(result.children[0]!.render).not.toBe(nestedRender);
    expect(isValidElement(result.children[0]!.render('Ada'))).toBe(true);
    expect(result.extras).toBe(config.extras);
    expect(result.extras[0]!.render).toBe(nestedRender);
  });

  it('returns the original root when no path matches', () => {
    const value = { title: 'plain', nested: { count: 1 } };

    const result = transformByPaths(value, [
      { path: ['missing', 'render'], callback: { returns: 'vue-node' } },
    ]);

    expect(result).toBe(value);
    expect(result.nested).toBe(value.nested);
  });

  it('prefers explicit prop interop over declared scoped slots in r2v', () => {
    const Probe = (props: { render: (value: string) => any }) =>
      createElement('section', null, props.render('Ada'));
    const VueProbe = r2v(Probe, {
      vueInterop: {
        props: {
          render: {
            callback: { returns: 'vue-node' },
          },
        },
        slots: {
          render: {
            target: 'render',
            scope: ['value'],
            callback: { returns: 'vue-node' },
          },
        },
      },
    });
    const container = document.createElement('div');

    render(
      createVNode(
        VueProbe,
        {
          render: (value: string) => h('b', `prop:${value}`),
        },
        {
          render: ({ value }: { value: string }) => h('i', `slot:${value}`),
        }
      ),
      container
    );

    expect(container.innerHTML).toBe('<section><b>prop:Ada</b></section>');
  });

  it('maps declared scoped slots into explicit callback props in r2v', () => {
    const scopes: Array<{ value: string }> = [];
    const Probe = (props: { render: (value: string) => any }) =>
      createElement('section', null, props.render('Ada'));
    const VueProbe = r2v(Probe, {
      vueInterop: {
        slots: {
          render: {
            target: 'render',
            scope: ['value'],
            callback: { returns: 'vue-node' },
          },
        },
      },
    });
    const container = document.createElement('div');

    render(
      createVNode(
        VueProbe,
        {},
        {
          render: (scope: { value: string }) => {
            scopes.push(scope);
            return h('i', `slot:${scope.value}`);
          },
        }
      ),
      container
    );

    expect(container.innerHTML).toBe('<section><i>slot:Ada</i></section>');
    expect(scopes).toEqual([{ value: 'Ada' }]);
  });

  it('keeps declared slot bridge identity stable across repeated applications', () => {
    const slot = ({ value }: { value: string }) => h('i', `slot:${value}`);
    const vueInterop = {
      slots: {
        render: {
          target: 'render',
          scope: ['value'],
          callback: { returns: 'vue-node' },
        },
      },
    } as const;

    const first = applyVueInteropSlots({}, { render: slot }, vueInterop);
    const second = applyVueInteropSlots({}, { render: slot }, vueInterop);

    expect(first.props.render).toBe(second.props.render);
  });

  it('treats own undefined explicit props as higher priority than declared slots', () => {
    const slotSpy = vi.fn(() => h('i', 'slot'));
    const vueInterop = {
      slots: {
        render: {
          target: 'render',
          scope: ['value'],
          callback: { returns: 'vue-node' },
        },
      },
    } as const;
    const props = Object.assign(Object.create(null), {
      render: undefined,
    });

    const result = applyVueInteropSlots(props, { render: slotSpy }, vueInterop);

    expect(result.props.render).toBeUndefined();
    expect(slotSpy).not.toHaveBeenCalled();
  });

  it('maps default and named declared slots to their default targets', () => {
    const defaultSlot = vi.fn(() => h('em', 'default'));
    const titleSlot = vi.fn(() => h('strong', 'title'));
    const vueInterop = {
      slots: {
        default: {
          scope: ['label'],
          callback: { returns: 'vue-node' },
        },
        title: {
          callback: { returns: 'vue-node' },
        },
      },
    } as const;

    const result = applyVueInteropSlots(
      {},
      { default: defaultSlot, title: titleSlot },
      vueInterop
    );

    expect(typeof result.props.children).toBe('function');
    expect(typeof result.props.title).toBe('function');
    expect(isValidElement(result.props.children('Ada'))).toBe(true);
    expect(isValidElement(result.props.title())).toBe(true);
    expect(defaultSlot).toHaveBeenCalledWith({ label: 'Ada' });
    expect(titleSlot).toHaveBeenCalledWith();
  });

  it('writes nested declared slot targets with structural sharing', () => {
    const stable = { sorter: 'keep' };
    const options = { renderers: { stable } };
    const props = { config: options, untouched: { id: 1 } };
    const slot = ({ value }: { value: string }) => h('i', `slot:${value}`);
    const vueInterop = {
      slots: {
        render: {
          target: ['config', 'renderers', 'render'],
          scope: ['value'],
          callback: { returns: 'vue-node' },
        },
      },
    } as const;

    const result = applyVueInteropSlots(props, { render: slot }, vueInterop);

    expect(result.props).not.toBe(props);
    expect(result.props.config).not.toBe(options);
    expect(result.props.config.renderers).not.toBe(options.renderers);
    expect(result.props.config.renderers.stable).toBe(stable);
    expect(result.props.untouched).toBe(props.untouched);
    expect(props.config.renderers).not.toHaveProperty('render');
    expect(isValidElement(result.props.config.renderers.render('Ada'))).toBe(
      true
    );
  });

  it('converts declared slot callback args to Vue scope and back to React nodes', () => {
    const seenScopes: any[] = [];
    const reactChild = createElement('span', { className: 'react-child' }, 'A');
    const vueInterop = {
      slots: {
        cell: {
          scope: ['label', 'node'],
          callback: {
            args: { 1: 'react-node' },
            returns: 'vue-node',
          },
        },
      },
    } as const;

    const result = applyVueInteropSlots(
      {},
      {
        cell: (scope: { label: string; node: any }) => {
          seenScopes.push(scope);
          expect(isVNode(scope.node)).toBe(true);
          return h('div', [h('span', scope.label), scope.node]);
        },
      },
      vueInterop
    );

    const rendered = result.props.cell('Ada', reactChild) as any;

    expect(seenScopes).toHaveLength(1);
    expect(seenScopes[0]).toMatchObject({ label: 'Ada' });
    expect(isValidElement(rendered)).toBe(true);
    expect(rendered.type).toBe('div');
  });

  it('keeps undeclared slots legacy and executes declared slots only once per callback', () => {
    const declaredSpy = vi.fn(({ value }: { value: string }) => h('i', value));
    const legacySpy = vi.fn(() => h('b', 'legacy'));
    const vueInterop = {
      slots: {
        render: {
          target: 'render',
          scope: ['value'],
          callback: { returns: 'vue-node' },
        },
      },
    } as const;

    const result = applyVueInteropSlots(
      {},
      { render: declaredSpy, extra: legacySpy },
      vueInterop
    );

    expect(result.handledSlots.has('render')).toBe(true);
    expect(result.handledSlots.has('extra')).toBe(false);
    expect(typeof result.props.render).toBe('function');
    expect(result.props.extra).toBeUndefined();
    const rendered = result.props.render('Ada');
    expect(isValidElement(rendered)).toBe(true);
    expect(declaredSpy).toHaveBeenCalledTimes(1);
    expect(declaredSpy).toHaveBeenCalledWith({ value: 'Ada' });
    expect(legacySpy).not.toHaveBeenCalled();
  });
});
