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
