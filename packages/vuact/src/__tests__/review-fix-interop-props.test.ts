import { describe, expect, it } from 'vitest';
import { vuePropsToReactProps, vNodeToElement } from '../vnode-to-element';

/**
 * M-A6: vuePropsToReactProps 跳过内部键（key/ref/children），
 * 并把 innerHTML 映射为 dangerouslySetInnerHTML。
 */
describe('M-A6 vuePropsToReactProps 内部键与 innerHTML 映射', () => {
  it('skips internal keys and maps class/style/innerHTML', () => {
    const props = vuePropsToReactProps({
      class: 'btn',
      style: { color: 'red' },
      innerHTML: '<b>raw</b>',
      key: 'k',
      ref: 'r',
      children: 'legacy-children',
      id: 'main',
    });

    expect(props.className).toBe('btn');
    expect(props.style).toMatchObject({ color: 'red' });
    expect(props.dangerouslySetInnerHTML).toEqual({ __html: '<b>raw</b>' });
    expect(props.id).toBe('main');
    expect(props).not.toHaveProperty('key');
    expect(props).not.toHaveProperty('ref');
    // children 必须保留：Vue vnode props 上的 slot children 由下游消费。
    expect(props.children).toBe('legacy-children');
  });
});

/**
 * M-A2: render-prop slot arity 误判兜底 —— 无参调用 slot 因解构 undefined
 * 抛 TypeError 时，退化为 render-prop 函数（与 componentToElement 兜底一致）。
 */
describe('M-A2 applyVNodeChildren render-prop 兜底', () => {
  it('falls back to a render-prop function when the zero-arg slot call throws', () => {
    // rest 参数使 slot.length === 0；无参调用时 props 为 undefined，解构抛 TypeError
    const slot = (...args: any[]) => {
      const props = args[0];
      const { label } = props;
      return { type: 'div', children: label };
    };

    const vnode = {
      type: { name: 'Panel' },
      props: {},
      children: { default: slot },
      ref: null,
      key: null,
    };

    const element = vNodeToElement(vnode);
    expect(typeof element.props.children).toBe('function');

    const rendered = element.props.children({ label: 'hello' });
    expect(rendered.type).toBe('div');
    expect(rendered.props.children).toBe('hello');
  });
});
