import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { BorderBeam } from '../../src';

const meta = {
  title: 'Manual/BorderBeam',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'border-beam-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'border-beam-story-marker' },
          'BorderBeam manual coverage'
        ),
        h(BorderBeam, { size: 120, duration: 8 }),
      ]),
  }),
};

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

const workspaceCard = () =>
  createElement(
    'article',
    { style: cardStyle },
    createElement('h3', null, 'Workspace overview'),
    createElement(
      'p',
      null,
      'Review task status, deployment health, and recent automation activity in one panel.'
    )
  );

export const WorkspaceOverview: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'border-beam-workspace-story' }, [
        h('div', { style: { width: '360px' } }, [
          h(BorderBeam, { children: workspaceCard() }),
        ]),
      ]),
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
        const card = createElement(
          'article',
          { style: cardStyle },
          createElement('h3', null, current.name),
          createElement('p', null, current.description),
          createElement('p', null, current.usage),
          createElement(
            'p',
            null,
            current.color
              .map((item) => `${item.color} · ${item.percent}%`)
              .join(' / ')
          ),
          createElement(
            'p',
            null,
            'Stop positions use the public 0-100 input range.'
          )
        );

        return h('section', { 'data-testid': 'border-beam-gradient-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '16px' } },
            presets.map((preset) =>
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    currentKey.value = preset.key;
                  },
                },
                preset.name
              )
            )
          ),
          h(
            'p',
            { 'data-testid': 'border-beam-current-preset' },
            `current: ${current.name}`
          ),
          h('div', { style: { width: '480px' } }, [
            h(BorderBeam, { color: current.color, children: card }),
          ]),
        ]);
      };
    },
  }),
};

export const NonUniformRadius: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'border-beam-radius-story' }, [
        h('div', { style: { width: '360px' } }, [
          h(BorderBeam, {
            outset: 0,
            children: createElement(
              'article',
              {
                style: {
                  ...cardStyle,
                  borderRadius: '20px 20px 0 0',
                  overflow: 'hidden',
                },
              },
              createElement('h3', null, 'Activity stream'),
              createElement(
                'p',
                null,
                'Use a multi-value borderRadius like 20px 20px 0 0 to keep the beam aligned with non-uniform corners.'
              ),
              createElement('strong', null, '12 running jobs'),
              createElement(
                'button',
                {
                  className: 'ant-btn ant-btn-primary',
                  type: 'button',
                  style: { marginLeft: '16px' },
                },
                'View queue'
              )
            ),
          }),
        ]),
      ]),
  }),
};
