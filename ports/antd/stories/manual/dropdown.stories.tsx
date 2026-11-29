import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Dropdown } from '../../src';

const meta: Meta = {
  title: 'Manual/Dropdown',
};

export default meta;

type Story = StoryObj;

const menuItems = [
  { key: '1', label: '1st menu item' },
  { key: '2', label: '2nd menu item', disabled: true },
  { key: '3', label: '3rd menu item', disabled: true },
  { key: '4', label: 'a danger item', danger: true },
];

const triggerButton = (label: string, onClick?: () => void) => (
  <button type="button" onClick={onClick}>
    {label}
  </button>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="dropdown-manual-story">
        <p data-testid="dropdown-story-marker">Dropdown manual coverage</p>
        <Dropdown
          menu={{
            items: [
              { key: 'edit', label: '编辑' },
              { key: 'delete', label: '删除' },
            ],
          }}
          open
          v-slots={{
            default: () => triggerButton('更多操作'),
          }}
        />
      </section>
    ),
  }),
};

export const MenuItems: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="dropdown-menu-story">
        <Dropdown
          open
          menu={{ items: menuItems }}
          v-slots={{
            default: () => triggerButton('Hover me'),
          }}
        />
      </section>
    ),
  }),
};

export const ArrowPlacements: Story = {
  render: () => ({
    setup: () => {
      const openPlacement = ref('bottom');

      return () => (
        <section data-testid="dropdown-arrow-story">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
            }}
          >
            {(
              [
                'bottomLeft',
                'bottom',
                'bottomRight',
                'topLeft',
                'top',
                'topRight',
              ] as const
            ).map((placement) => (
              <Dropdown
                key={placement}
                open={openPlacement.value === placement}
                arrow
                placement={placement}
                menu={{ items: menuItems.slice(0, 3) }}
                v-slots={{
                  default: () =>
                    triggerButton(placement, () => {
                      openPlacement.value = placement;
                    }),
                }}
              />
            ))}
          </div>
        </section>
      );
    },
  }),
};

export const ControlledOpen: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="dropdown-controlled-story">
          <button
            type="button"
            onClick={() => {
              open.value = !open.value;
            }}
          >
            Toggle Dropdown
          </button>
          <p data-testid="dropdown-open-state">
            {open.value ? 'open' : 'closed'}
          </p>
          <Dropdown
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
            menu={{ items: menuItems }}
            v-slots={{
              default: () => triggerButton('Controlled Trigger'),
            }}
          />
        </section>
      );
    },
  }),
};
