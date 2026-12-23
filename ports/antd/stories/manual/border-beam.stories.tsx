import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { BorderBeam } from '../../src';

const meta: Meta = {
  title: 'Manual/BorderBeam',
};

export default meta;

type Story = StoryObj;

const cardStyle = {
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
  padding: '16px',
  background: '#fff',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
};

const presets = [
  {
    key: 'ocean',
    name: 'Ocean',
    usage: 'Dashboard',
    description:
      'A calm blue-green accent that works well for data views and cloud tooling.',
    color: [
      { color: '#1677ff', percent: 0 },
      { color: '#36cfc9', percent: 52 },
      { color: '#95de64', percent: 100 },
    ],
  },
  {
    key: 'sunset',
    name: 'Sunset',
    usage: 'Upgrade',
    description:
      'A warm highlight for upgrade prompts, featured cards, and marketing blocks.',
    color: [
      { color: '#ff7a45', percent: 0 },
      { color: '#ff4d4f', percent: 49 },
      { color: '#ff85c0', percent: 100 },
    ],
  },
  {
    key: 'aurora',
    name: 'Aurora',
    usage: 'AI',
    description:
      'A vivid cool-toned beam suited for AI assistants, copilots, and automation panels.',
    color: [
      { color: '#7c3aed', percent: 0 },
      { color: '#06b6d4', percent: 57 },
      { color: '#67e8f9', percent: 100 },
    ],
  },
];

const workspaceCard = () => (
  <article style={cardStyle}>
    <h3>Workspace overview</h3>
    <p>
      Review task status, deployment health, and recent automation activity in
      one panel.
    </p>
  </article>
);

const presetCard = (current: (typeof presets)[number]) => (
  <article style={cardStyle}>
    <h3>{current.name}</h3>
    <p>{current.description}</p>
    <p>{current.usage}</p>
    <p>
      {current.color
        .map((item) => `${item.color} · ${item.percent}%`)
        .join(' / ')}
    </p>
    <p>Stop positions use the public 0-100 input range.</p>
  </article>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-manual-story">
        <p data-testid="border-beam-story-marker">BorderBeam manual coverage</p>
        <BorderBeam color="#1677ff" outset={4} />
      </section>
    ),
  }),
};

export const WorkspaceOverview: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-workspace-story">
        <div style={{ width: '360px' }}>
          <BorderBeam>{workspaceCard()}</BorderBeam>
        </div>
      </section>
    ),
  }),
};

export const GradientPresets: Story = {
  render: () => ({
    setup: () => {
      const currentKey = ref('ocean');

      return () => {
        const current =
          presets.find((preset) => preset.key === currentKey.value) ??
          presets[0];

        return (
          <section data-testid="border-beam-gradient-story">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              {presets.map((preset) => (
                <button
                  type="button"
                  onClick={() => {
                    currentKey.value = preset.key;
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
            <p data-testid="border-beam-current-preset">
              current: {current.name}
            </p>
            <div style={{ width: '480px' }}>
              <BorderBeam color={current.color}>
                {presetCard(current)}
              </BorderBeam>
            </div>
          </section>
        );
      };
    },
  }),
};

export const NonUniformRadius: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-radius-story">
        <div style={{ width: '360px' }}>
          <BorderBeam outset={0}>
            <article
              style={{
                ...cardStyle,
                borderRadius: '20px 20px 0 0',
                overflow: 'hidden',
              }}
            >
              <h3>Activity stream</h3>
              <p>
                Use a multi-value borderRadius like 20px 20px 0 0 to keep the
                beam aligned with non-uniform corners.
              </p>
              <strong>12 running jobs</strong>
              <button
                class="ant-btn ant-btn-primary"
                type="button"
                style={{ marginLeft: '16px' }}
              >
                View queue
              </button>
            </article>
          </BorderBeam>
        </div>
      </section>
    ),
  }),
};

// CountAndItems 复刻 upstream demo/count.tsx
export const CountAndItems: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-count-story">
        <div style={{ display: 'grid', gap: '24px', width: '480px' }}>
          <BorderBeam count={3}>
            <div style={cardStyle}>
              <h3>Multiple beams</h3>
              <p>
                Set count to distribute multiple beams evenly around the
                container border.
              </p>
            </div>
          </BorderBeam>
          <BorderBeam
            items={[
              { color: '#1677ff', size: 48 },
              { color: '#52c41a', size: 72 },
            ]}
          >
            <div style={cardStyle}>
              <h3>Configured beams</h3>
              <p>Use items to customize the color and size of each beam.</p>
            </div>
          </BorderBeam>
        </div>
      </section>
    ),
  }),
};

// CustomContainer 复刻 upstream demo/custom-container.tsx
export const CustomContainer: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-container-story">
        <BorderBeam>
          <div
            style={{
              position: 'relative',
              width: '420px',
              background: '#fff',
              border: '1px solid #f0f0f0',
              borderRadius: '8px',
            }}
          >
            <div
              style={{
                minHeight: '160px',
                padding: '24px',
                lineHeight: 1.5715,
              }}
            >
              Review task status, deployment health, and recent automation
              activity in one custom container.
            </div>
          </div>
        </BorderBeam>
      </section>
    ),
  }),
};

// Duration 复刻 upstream demo/duration.tsx
export const Duration: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="border-beam-duration-story"
        style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}
      >
        {[
          {
            name: 'Fast',
            seconds: 3,
            description: 'A quick loop for temporary highlights.',
          },
          {
            name: 'Default',
            seconds: 6,
            description: 'The original pacing for emphasized containers.',
          },
          {
            name: 'Slow',
            seconds: 12,
            description: 'A calmer loop for persistent panels.',
          },
        ].map((item) => (
          <div key={item.name} style={{ width: '220px' }}>
            <BorderBeam duration={item.seconds}>
              <div style={cardStyle}>
                <h3>
                  {item.name} · {item.seconds}s
                </h3>
                <p>{item.description}</p>
              </div>
            </BorderBeam>
          </div>
        ))}
      </section>
    ),
  }),
};

// LineWidth 复刻 upstream demo/line-width.tsx
export const LineWidth: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="border-beam-line-width-story">
        <div style={{ width: '360px' }}>
          <BorderBeam lineWidth={2}>
            <div style={{ ...cardStyle, borderWidth: 2 }}>
              <h3>Custom line width</h3>
              <p>Set lineWidth to match the border width of this container.</p>
            </div>
          </BorderBeam>
        </div>
      </section>
    ),
  }),
};

// Size 复刻 upstream demo/size.tsx
export const Sizes: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="border-beam-size-story"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '24px',
          maxWidth: '900px',
        }}
      >
        {[
          { name: 'Default', size: undefined, hint: '100px', spanFull: false },
          { name: 'Compact', size: 56, hint: '56px', spanFull: false },
          { name: 'Extended', size: 160, hint: '160px', spanFull: true },
        ].map((item) => (
          <div
            key={item.name}
            style={{ gridColumn: item.spanFull ? '1 / -1' : undefined }}
          >
            <BorderBeam size={item.size}>
              <div style={{ ...cardStyle, minHeight: '112px' }}>
                <strong>{item.name}</strong>
                <p>{item.hint} visible highlight segment.</p>
              </div>
            </BorderBeam>
          </div>
        ))}
      </section>
    ),
  }),
};
