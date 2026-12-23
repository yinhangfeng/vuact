import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { vNodeToElement } from 'vuact';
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

// CustomIcons 复刻 upstream demo/icon.tsx（使用内联 SVG 避免额外图标依赖）
export const CustomIcons: Story = {
  render: () => {
    const labelWithIcon = (kind: string) =>
      vNodeToElement(
        <span
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            {kind === 'smile' ? (
              <>
                <circle cx="12" cy="12" r="9" />
                <path d="M8 14c1.2 1.3 2.6 2 4 2s2.8-.7 4-2" />
                <path d="M9 9h.01M15 9h.01" />
              </>
            ) : (
              <>
                <path d="M3 3v18h18" />
                <path d="M7 14l4-4 3 3 5-6" />
              </>
            )}
          </svg>
          {kind === 'smile'
            ? 'Panel with an Ant Design style icon'
            : 'Panel with a third-party SVG icon'}
        </span>
      );
    const items = [
      { key: '1', label: labelWithIcon('smile'), children: text },
      { key: '2', label: labelWithIcon('chart'), children: text },
    ];
    return {
      setup: () => () => (
        <section data-testid="collapse-icon-story">
          <Collapse defaultActiveKey={['1']} items={items} />
        </section>
      ),
    };
  },
};
