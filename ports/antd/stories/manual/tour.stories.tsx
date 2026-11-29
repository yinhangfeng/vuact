// @ts-nocheck
import { h, ref } from 'vue';
import { Button, Tour } from '../../src';

const meta = {
  title: 'Manual/Tour',
};

export default meta;

// Tour 的 target 接受 () => HTMLElement | null，因此使用 Vue 模板 ref
// 拿到原生 DOM；trigger / 锚点全部使用 Vue 原生 button。

export const Basic = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const ref1 = ref(null);
      const ref2 = ref(null);
      const ref3 = ref(null);

      const steps = [
        {
          title: 'Upload File',
          description: 'Put your files here.',
          target: () => ref1.value,
        },
        {
          title: 'Save',
          description: 'Save your changes.',
          target: () => ref2.value,
        },
        {
          title: 'Other Actions',
          description: 'Click to see other actions.',
          target: () => ref3.value,
        },
      ];

      return () =>
        h(
          'section',
          {
            'data-testid': 'tour-basic-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h(Button, {
              type: 'primary',
              onClick: () => {
                open.value = true;
              },
              children: 'Begin Tour',
            }),
            h('div', { style: { display: 'flex', gap: '8px' } }, [
              h(
                'button',
                { type: 'button', ref: (el) => (ref1.value = el) },
                'Upload'
              ),
              h(
                'button',
                {
                  type: 'button',
                  ref: (el) => (ref2.value = el),
                },
                'Save'
              ),
              h(
                'button',
                { type: 'button', ref: (el) => (ref3.value = el) },
                'More'
              ),
            ]),
            h(Tour, {
              open: open.value,
              'onUpdate:open': (next) => {
                open.value = !!next;
              },
              steps,
            }),
          ]
        );
    },
  }),
};

export const ToggleSteps = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const anchor = ref(null);

      const steps = [
        {
          title: 'Welcome',
          description: 'Take the tour.',
          target: () => anchor.value,
        },
      ];

      return () =>
        h(
          'section',
          {
            'data-testid': 'tour-toggle-steps-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h('p', { 'data-testid': 'tour-state' }, `open: ${open.value}`),
            h(
              'button',
              { type: 'button', ref: (el) => (anchor.value = el) },
              'Anchor'
            ),
            h(Button, {
              type: 'primary',
              onClick: () => {
                open.value = true;
              },
              children: 'Begin Tour',
            }),
            h(Tour, {
              open: open.value,
              'onUpdate:open': (next) => {
                open.value = !!next;
              },
              steps,
            }),
          ]
        );
    },
  }),
};
