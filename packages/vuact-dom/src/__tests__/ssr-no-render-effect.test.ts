import { describe, expect, it } from 'vitest';
import { createSSRApp, defineComponent, getCurrentInstance, h } from 'vue';
import { renderToString } from '@vue/server-renderer';

/**
 * vuact 的 enableSyncUpdated 靠「setup 时登记待挂载实例 + ReactiveEffect.prototype.run
 * 认领」在挂载那一刻包装组件 effect（见 packages/vuact/src/sync-updated.ts）。
 *
 * 服务端根本不创建组件 effect，所以 SSR 下不能登记：登记表是模块级强引用，会顺着
 * `vInstance.parent` / `subTree` 留住整棵页面。这条用例守的就是这个前提本身
 * —— 它依赖 vue 内部行为（私有字段 + SSR 渲染管线），升级 vue 时要复查。
 *
 * 放在 vuact-dom 是因为 `@vue/server-renderer` 是这个包的 devDependency。
 */
describe('vue private api (ssr)', () => {
  it('服务端不创建组件 effect，instance.effect 恒为 null', async () => {
    let instance: any = null;
    const Child = defineComponent({
      name: 'Child',
      setup() {
        instance = getCurrentInstance();
        return () => h('div', 'x');
      },
    });

    const html = await renderToString(
      createSSRApp({ render: () => h('div', null, [h(Child), h(Child)]) })
    );
    expect(html).toBe('<div><div>x</div><div>x</div></div>');
    expect(instance).not.toBeNull();

    // vue 的组件实例在创建时就带 effect 字段（所以它不能被重定义成访问器），
    // 但 SSR 渲染管线从头到尾不会给它赋值：没有 effect 就没有 run，
    // 挂载期登记在服务端永远不会被消费
    expect(Object.prototype.hasOwnProperty.call(instance, 'effect')).toBe(true);
    expect(instance.effect).toBeNull();
  });
});
