import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Collapse } from '../../src';

const meta: Meta = {
  title: 'Manual/Collapse',
};

export default meta;

type Story = StoryObj;

const text =
  'A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households across the world.';

const baseItems = [
  {
    key: '1',
    label: 'This is panel header 1',
    children: text,
  },
  {
    key: '2',
    label: 'This is panel header 2',
    children: text,
  },
  {
    key: '3',
    label: 'This is panel header 3',
    children: text,
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="collapse-manual-story">
        <p data-testid="collapse-story-marker">Collapse manual coverage</p>
        <Collapse
          items={[{ key: '1', label: '折叠面板', children: '面板内容' }]}
          defaultActiveKey={['1']}
        />
      </section>
    ),
  }),
};

export const MultiplePanels: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="collapse-panels-story">
        <Collapse items={baseItems} defaultActiveKey={['1']} />
      </section>
    ),
  }),
};

export const AccordionPanels: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="collapse-accordion-story">
        <p>accordion enabled</p>
        <Collapse accordion items={baseItems} />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="collapse-size-story">
        <Collapse
          items={[
            {
              key: 'medium',
              label: 'This is medium size panel header',
              children: text,
            },
          ]}
        />
        <Collapse
          size="small"
          items={[
            {
              key: 'small',
              label: 'This is small size panel header',
              children: text,
            },
          ]}
        />
        <Collapse
          size="large"
          items={[
            {
              key: 'large',
              label: 'This is large size panel header',
              children: text,
            },
          ]}
        />
      </section>
    ),
  }),
};

export const ExpandIconPlacement: Story = {
  render: () => ({
    setup: () => {
      const placement = ref<'start' | 'end'>('start');

      return () => (
        <section data-testid="collapse-placement-story">
          <button
            type="button"
            onClick={() => {
              placement.value = 'end';
            }}
          >
            Use end placement
          </button>
          <p data-testid="collapse-placement-state">
            placement: {placement.value}
          </p>
          <Collapse
            defaultActiveKey={['1']}
            expandIconPlacement={placement.value}
            items={baseItems.map((item) => ({
              ...item,
              extra: '*',
            }))}
          />
        </section>
      );
    },
  }),
};
