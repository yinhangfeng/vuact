import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { vNodeToElement } from 'vuact';
import { Masonry } from '../../src';

const meta: Meta = {
  title: 'Manual/Masonry',
};

export default meta;

type Story = StoryObj;

const basicHeights = [
  150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80,
];

const reactNode = (node: any) => vNodeToElement(node);

const createCard = (label: string, height: number, extraChildren: any = null) =>
  reactNode(
    <article
      style={{
        minHeight: `${height}px`,
        border: '1px solid #f0f0f0',
        borderRadius: '8px',
        boxSizing: 'border-box',
        padding: '12px',
        background: '#fff',
      }}
    >
      <strong>{label}</strong>
      {extraChildren}
    </article>
  );

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const items = basicHeights.map((height, index) => ({
        key: `item-${index}`,
        data: height,
        children:
          index === 4
            ? createCard("I'm Special", height, <p>Let's have a meal</p>)
            : createCard(`Item ${index + 1}`, height),
      }));

      return () => (
        <section data-testid="masonry-basic-story">
          <Masonry columns={4} gutter={16} items={items} />
        </section>
      );
    },
  }),
};

export const DynamicItems: Story = {
  render: () => ({
    setup: () => {
      const removeItem = (key: number) => {
        items.value = items.value.filter((item) => item.key !== key);
      };
      const createDynamicCard = (key: number, height: number) =>
        createCard(
          `Item ${key + 1}`,
          height,
          <button
            type="button"
            onClick={() => removeItem(key)}
            style={{
              display: 'block',
              marginTop: '12px',
            }}
          >
            Remove {key + 1}
          </button>
        );
      const items = ref(
        basicHeights.map((height, index) => ({
          key: index,
          data: height,
          children: createDynamicCard(index, height),
        }))
      );

      const addItem = () => {
        const nextKey = items.value.length
          ? Math.max(...items.value.map((item) => item.key)) + 1
          : 0;
        items.value = [
          ...items.value,
          {
            key: nextKey,
            data: 90,
            children: createDynamicCard(nextKey, 90),
          },
        ];
      };

      return () => (
        <section data-testid="masonry-dynamic-story">
          <p data-testid="masonry-dynamic-count">Items: {items.value.length}</p>
          <Masonry columns={4} gutter={16} items={items.value} />
          <button
            type="button"
            onClick={addItem}
            style={{
              width: '100%',
              marginTop: '16px',
            }}
          >
            Add Item
          </button>
        </section>
      );
    },
  }),
};

export const ResponsiveColumns: Story = {
  render: () => ({
    setup: () => {
      const items = basicHeights.map((height, index) => ({
        key: `responsive-${index}`,
        data: height,
        index,
        children: createCard(`Card ${index + 1}`, height),
      }));

      return () => (
        <section data-testid="masonry-responsive-story">
          <Masonry
            columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
            gutter={{ xs: 8, sm: 12, md: 16 }}
            items={items}
          />
        </section>
      );
    },
  }),
};
