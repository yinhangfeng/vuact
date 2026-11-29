import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Breadcrumb } from '../../src';

const meta: Meta = {
  title: 'Manual/Breadcrumb',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="breadcrumb-manual-story">
        <p data-testid="breadcrumb-story-marker">Breadcrumb manual coverage</p>
        <Breadcrumb items={[{ title: '首页' }, { title: '工作台' }]} />
      </section>
    ),
  }),
};

export const ItemLinks: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="breadcrumb-links-story">
        <Breadcrumb
          items={[
            { title: 'Home' },
            { title: 'Application Center', href: '#' },
            { title: 'Application List', href: '#' },
            { title: 'An Application' },
          ]}
        />
      </section>
    ),
  }),
};

export const CustomSeparator: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="breadcrumb-separator-story">
        <Breadcrumb
          separator=">"
          items={[
            { title: 'Home' },
            { title: 'Application Center', href: '#' },
            { title: 'Application List', href: '#' },
            { title: 'An Application' },
          ]}
        />
      </section>
    ),
  }),
};

export const IconItems: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="breadcrumb-icon-story">
        <Breadcrumb
          items={[
            { href: '#', title: '⌂ Home' },
            { href: '#', title: 'User Application List' },
            { title: 'Application' },
          ]}
        />
      </section>
    ),
  }),
};

export const MenuItems: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="breadcrumb-menu-story">
        <Breadcrumb
          items={[
            { title: 'Ant Design' },
            { title: 'Component', href: '#' },
            {
              title: 'General',
              href: '#',
              menu: {
                items: [
                  { key: '1', label: 'General' },
                  { key: '2', label: 'Layout' },
                  { key: '3', label: 'Navigation' },
                ],
              },
            },
            { title: 'Button' },
          ]}
        />
      </section>
    ),
  }),
};
