// @ts-nocheck
import { createElement } from 'react';
import {
  Button as ReactButton,
  Input as ReactInput,
  Radio as ReactRadio,
} from 'antd';
import { h, ref, computed } from 'vue';
import { ConfigProvider } from '../../src';

const meta = {
  title: 'Manual/ConfigProvider',
};

export default meta;

// Size 复刻 upstream demo/size.tsx：通过 Radio.Group 切换 componentSize
export const Size = {
  render: () => ({
    setup: () => {
      const componentSize = ref('small');

      return () =>
        h('section', { 'data-testid': 'config-provider-size-story' }, [
          h(ConfigProvider, {
            componentSize: componentSize.value,
            children: createElement(
              'div',
              null,
              createElement(
                ReactRadio.Group,
                {
                  value: componentSize.value,
                  onChange: (e) => {
                    componentSize.value = e.target.value;
                  },
                },
                createElement(
                  ReactRadio.Button,
                  { value: 'small', key: 'small' },
                  'Small'
                ),
                createElement(
                  ReactRadio.Button,
                  { value: 'middle', key: 'middle' },
                  'Middle'
                ),
                createElement(
                  ReactRadio.Button,
                  { value: 'large', key: 'large' },
                  'Large'
                )
              ),
              createElement(
                'div',
                { style: { marginTop: 16 }, key: 'controls' },
                createElement(ReactInput, {
                  defaultValue: 'demo input',
                  key: 'i',
                }),
                createElement(
                  ReactButton,
                  { key: 'b', style: { marginInlineStart: 8 } },
                  'Inner Button'
                )
              )
            ),
          }),
        ]);
    },
  }),
};

// Theme 复刻 upstream demo/theme.tsx 简化版：colorPrimary token + Button.colorPrimary
export const Theme = {
  render: () => ({
    setup: () => {
      const colorPrimary = ref('#00B96B');
      const summary = computed(() => `colorPrimary: ${colorPrimary.value}`);

      return () =>
        h('section', { 'data-testid': 'config-provider-theme-story' }, [
          h(
            'p',
            { 'data-testid': 'config-provider-theme-state' },
            summary.value
          ),
          h(ConfigProvider, {
            theme: {
              token: {
                colorPrimary: colorPrimary.value,
                borderRadius: 6,
              },
              components: {
                Button: { colorPrimary: colorPrimary.value },
              },
            },
            children: createElement(
              'div',
              null,
              createElement(ReactInput, {
                defaultValue: 'themed input',
                key: 'i',
              }),
              createElement(
                ReactButton,
                {
                  type: 'primary',
                  key: 'b',
                  style: { marginInlineStart: 8 },
                },
                'Button'
              )
            ),
          }),
        ]);
    },
  }),
};
