// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Dropdown } from '../../src';

const meta = {
  title: 'Manual/Dropdown',
};

export default meta;

const menuItems = [
  { key: '1', label: '1st menu item' },
  { key: '2', label: '2nd menu item', disabled: true },
  { key: '3', label: '3rd menu item', disabled: true },
  { key: '4', label: 'a danger item', danger: true },
];

const dropdownButton = (label) =>
  createElement(
    'button',
    {
      type: 'button',
    },
    label
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'dropdown-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'dropdown-story-marker' },
          'Dropdown manual coverage'
        ),
        h(Dropdown, {
          menu: {
            items: [
              { key: 'edit', label: '编辑' },
              { key: 'delete', label: '删除' },
            ],
          },
          open: true,
          children: dropdownButton('更多操作'),
        }),
      ]),
  }),
};

export const MenuItems = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'dropdown-menu-story' }, [
        h(Dropdown, {
          open: true,
          menu: { items: menuItems },
          children: dropdownButton('Hover me'),
        }),
      ]),
  }),
};

export const ArrowPlacements = {
  render: () => ({
    setup: () => {
      const openPlacement = ref('bottom');

      return () =>
        h('section', { 'data-testid': 'dropdown-arrow-story' }, [
          h(
            'div',
            {
              style: {
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
              },
            },
            [
              'bottomLeft',
              'bottom',
              'bottomRight',
              'topLeft',
              'top',
              'topRight',
            ].map((placement) =>
              h(Dropdown, {
                key: placement,
                open: openPlacement.value === placement,
                arrow: true,
                placement,
                menu: { items: menuItems.slice(0, 3) },
                children: createElement(
                  'button',
                  {
                    type: 'button',
                    onClick: () => {
                      openPlacement.value = placement;
                    },
                  },
                  placement
                ),
              })
            )
          ),
        ]);
    },
  }),
};

export const ControlledOpen = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'dropdown-controlled-story' }, [
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                open.value = !open.value;
              },
            },
            'Toggle Dropdown'
          ),
          h(
            'p',
            { 'data-testid': 'dropdown-open-state' },
            open.value ? 'open' : 'closed'
          ),
          h(Dropdown, {
            open: open.value,
            'onUpdate:open': (value) => {
              open.value = value;
            },
            menu: { items: menuItems },
            children: dropdownButton('Controlled Trigger'),
          }),
        ]);
    },
  }),
};
