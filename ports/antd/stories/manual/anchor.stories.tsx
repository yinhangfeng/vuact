import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Anchor } from '../../src';

const meta: Meta = {
  title: 'Manual/Anchor',
};

export default meta;

type Story = StoryObj;

const sectionStyle = (background: string) => ({
  minHeight: '160px',
  padding: '16px',
  background,
});

const basicItems = [
  { key: 'part-1', href: '#part-1', title: 'Part 1' },
  { key: 'part-2', href: '#part-2', title: 'Part 2' },
  { key: 'part-3', href: '#part-3', title: 'Part 3' },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="anchor-manual-story">
        <p data-testid="anchor-story-marker">Anchor manual coverage</p>
        <Anchor
          items={[{ key: 'overview', href: '#overview', title: '概览锚点' }]}
        />
        <div id="overview" style={sectionStyle('rgba(22, 119, 255, 0.04)')}>
          概览锚点内容
        </div>
      </section>
    ),
  }),
};

export const SectionLinks: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="anchor-section-story">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 2fr) minmax(180px, 1fr)',
            gap: '24px',
          }}
        >
          <div>
            <div id="part-1" style={sectionStyle('rgba(255,0,0,0.04)')}>
              Part 1 section
            </div>
            <div id="part-2" style={sectionStyle('rgba(0,255,0,0.04)')}>
              Part 2 section
            </div>
            <div
              id="part-3"
              data-testid="anchor-part-3"
              style={sectionStyle('rgba(0,0,255,0.04)')}
            >
              Part 3 section
            </div>
          </div>
          <Anchor items={basicItems} />
        </div>
      </section>
    ),
  }),
};

export const HorizontalLinks: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="anchor-horizontal-story">
        <Anchor direction="horizontal" items={basicItems} />
        <div id="part-1" style={sectionStyle('rgba(255,0,0,0.04)')}>
          Part 1 section
        </div>
        <div id="part-2" style={sectionStyle('rgba(0,255,0,0.04)')}>
          Part 2 section
        </div>
        <div id="part-3" style={sectionStyle('rgba(0,0,255,0.04)')}>
          Part 3 section
        </div>
      </section>
    ),
  }),
};

export const StaticNestedLinks: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="anchor-static-story">
        <Anchor
          affix={false}
          items={[
            { key: '1', href: '#anchor-demo-basic', title: 'Basic demo' },
            { key: '2', href: '#anchor-demo-static', title: 'Static demo' },
            {
              key: '3',
              href: '#api',
              title: 'API',
              children: [
                { key: '4', href: '#anchor-props', title: 'Anchor Props' },
                { key: '5', href: '#link-props', title: 'Link Props' },
              ],
            },
          ]}
        />
        <div id="anchor-demo-basic" style={sectionStyle('rgba(255,0,0,0.04)')}>
          Basic demo section
        </div>
        <div id="anchor-demo-static" style={sectionStyle('rgba(0,255,0,0.04)')}>
          Static demo section
        </div>
        <div id="api" style={sectionStyle('rgba(0,0,255,0.04)')}>
          API section
        </div>
      </section>
    ),
  }),
};
