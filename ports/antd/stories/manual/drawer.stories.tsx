// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Drawer } from '../../src';

const meta = {
  title: 'Manual/Drawer',
};

export default meta;

const drawerParagraphs = () => [
  h('p', 'Some contents...'),
  h('p', 'Some contents...'),
  h('p', 'Some contents...'),
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'drawer-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'drawer-story-marker' },
          'Drawer manual coverage'
        ),
        h(Drawer, {
          open: true,
          title: '抽屉标题',
          getContainer: false,
          children: '抽屉内容',
        }),
      ]),
  }),
};

export const ControlledOpen = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'drawer-controlled-story' }, [
          h(
            Button,
            {
              type: 'primary',
              onClick: () => {
                open.value = true;
              },
              children: 'Open',
            },
            {}
          ),
          h(
            'p',
            { 'data-testid': 'drawer-open-state' },
            open.value ? 'open' : 'closed'
          ),
          h(Drawer, {
            title: 'Basic Drawer',
            open: open.value,
            getContainer: false,
            closable: { 'aria-label': 'Close Button' },
            'onUpdate:open': (value) => {
              open.value = value;
            },
            extra: createElement(
              'button',
              {
                type: 'button',
                onClick: () => {
                  open.value = false;
                },
              },
              'Close Drawer'
            ),
            children: drawerParagraphs(),
          }),
        ]);
    },
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const size = ref('default');

      return () =>
        h('section', { 'data-testid': 'drawer-size-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            ['default', 'large', '500px'].map((value) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  onClick: () => {
                    size.value = value;
                  },
                },
                value
              )
            )
          ),
          h('p', { 'data-testid': 'drawer-size-state' }, size.value),
          h(Button, {
            type: 'primary',
            onClick: () => {
              open.value = true;
            },
            children: 'Open Drawer',
          }),
          h(Drawer, {
            title: `${size.value} Drawer`,
            placement: 'right',
            size: size.value === 'default' ? undefined : size.value,
            open: open.value,
            getContainer: false,
            'onUpdate:open': (value) => {
              open.value = value;
            },
            extra: createElement(
              'button',
              {
                type: 'button',
                onClick: () => {
                  open.value = false;
                },
              },
              'Close Size Drawer'
            ),
            children: drawerParagraphs(),
          }),
        ]);
    },
  }),
};

export const ClosablePlacement = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'drawer-closable-story' }, [
          h(Button, {
            type: 'primary',
            onClick: () => {
              open.value = true;
            },
            children: 'Open Closable Drawer',
          }),
          h(Drawer, {
            title: 'Drawer Closable Placement',
            open: open.value,
            getContainer: false,
            closable: { placement: 'end' },
            'onUpdate:open': (value) => {
              open.value = value;
            },
            children: [
              h('p', 'Some contents...'),
              h('p', 'Some contents...'),
              h('p', 'Take a look at the top-right corner...'),
            ],
          }),
        ]);
    },
  }),
};
