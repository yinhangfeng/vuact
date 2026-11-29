// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Tooltip } from '../../src';

const meta = {
  title: 'Manual/Tooltip',
};

export default meta;

// Tooltip 默认通过 portal 挂到 document.body，story 里用 React/native span/button
// 作为 trigger child，避免 Vue VNode 进入 React children 路径。

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'tooltip-basic-story' }, [
        h(Tooltip, {
          title: 'prompt text',
          children: createElement(
            'span',
            null,
            'Tooltip will show on mouse enter.'
          ),
        }),
      ]),
  }),
};

export const ArrowControls = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'tooltip-arrow-controls-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          h(Tooltip, {
            placement: 'topLeft',
            title: 'Edge tooltip',
            open: true,
            children: createElement('button', { type: 'button' }, 'Align edge'),
          }),
          h(Tooltip, {
            placement: 'topLeft',
            title: 'Center tooltip',
            arrow: { pointAtCenter: true },
            open: true,
            children: createElement(
              'button',
              { type: 'button' },
              'Arrow points to center'
            ),
          }),
        ]
      ),
  }),
};

export const ToggleDisabled = {
  render: () => ({
    setup: () => {
      const disabled = ref(true);
      return () =>
        h(
          'section',
          {
            'data-testid': 'tooltip-toggle-disabled-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h(Tooltip, {
              title: disabled.value ? null : 'prompt text',
              children: createElement(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    disabled.value = !disabled.value;
                  },
                },
                disabled.value ? 'Enable' : 'Disable'
              ),
            }),
          ]
        );
    },
  }),
};

// 保留 Button import 以避免 hints 告警；Tooltip story 实际使用原生 button。
void Button;
