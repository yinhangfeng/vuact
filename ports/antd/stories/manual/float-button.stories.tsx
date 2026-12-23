import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { FloatButton, FloatButtonBackTop } from '../../src';

const meta: Meta = {
  title: 'Manual/FloatButton',
};

export default meta;

type Story = StoryObj;

const iconNode = (label: string) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '20px',
      height: '20px',
      fontSize: '12px',
    }}
  >
    {label}
  </span>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="float-button-manual-story">
        <p data-testid="float-button-story-marker">
          FloatButton manual coverage
        </p>
        <FloatButton tooltip="快速操作" />
      </section>
    ),
  }),
};

export const TypeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="float-button-type-story">
        <p>primary</p>
        <p>default</p>
        <FloatButton
          type="primary"
          style={{ insetInlineEnd: 24 }}
          v-slots={{ icon: () => iconNode('?') }}
        />
        <FloatButton
          type="default"
          style={{ insetInlineEnd: 94 }}
          v-slots={{ icon: () => iconNode('?') }}
        />
      </section>
    ),
  }),
};

export const ShapeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="float-button-shape-story">
        <p>circle</p>
        <p>square</p>
        <FloatButton
          shape="circle"
          type="primary"
          style={{ insetInlineEnd: 94 }}
          v-slots={{ icon: () => iconNode('CS') }}
        />
        <FloatButton
          shape="square"
          type="primary"
          style={{ insetInlineEnd: 24 }}
          v-slots={{ icon: () => iconNode('CS') }}
        />
      </section>
    ),
  }),
};

export const TooltipVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="float-button-tooltip-story">
        <p>Documents</p>
        <FloatButton
          style={{ insetBlockEnd: 108 }}
          tooltip={{
            title: 'Since 5.25.0+',
            color: 'blue',
            placement: 'top',
          }}
        />
        <FloatButton tooltip="Documents" />
      </section>
    ),
  }),
};

export const BadgeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="float-button-badge-story">
        <p>dot</p>
        <p>5</p>
        <FloatButton shape="square" badge={{ dot: true }} />
        <FloatButton
          style={{ insetInlineEnd: 94 }}
          badge={{ count: 5, color: 'blue' }}
        />
      </section>
    ),
  }),
};

// ProgressRing 复刻 upstream demo/progress-ring.tsx
export const ProgressRing: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="float-button-progress-story"
        style={{
          height: '300px',
          overflow: 'auto',
          padding: '16px',
          border: '1px solid #f0f0f0',
        }}
      >
        <p>Progress ring BackTop is mounted in this scroll area.</p>
        <FloatButtonBackTop
          showProgress
          visibilityHeight={0}
          target={() => document.body}
          style={{ insetInlineEnd: 24 }}
          shape="circle"
        />
      </section>
    ),
  }),
};
