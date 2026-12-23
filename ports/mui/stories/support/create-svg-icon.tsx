// @ts-nocheck -- 作为 MUI 官方 createSvgIcon demo 的 Vue 桥接层。
import { cloneVNode, defineComponent, h } from 'vue';
import { SvgIcon } from '../../src';

export function createSvgIcon(path: any, displayName: string) {
  return defineComponent({
    name: `${displayName}Icon`,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () =>
        h(
          SvgIcon,
          {
            ...attrs,
            'data-testid': `${displayName}Icon`,
            'data-mui-icon': displayName,
          },
          {
            default: () => {
              const extra = slots.default?.();
              const nodes = [cloneVNode(path)];
              if (Array.isArray(extra)) nodes.push(...extra);
              else if (extra != null) nodes.push(extra);
              return nodes;
            },
          }
        );
    },
  });
}
